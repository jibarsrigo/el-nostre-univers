/* FEIM ES BURRO! · La caseta obre directament el joc. */
(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage'), dad = $('#dad'), person = $('#person');
  const caption = $('#caption'), effect = $('#effect'), hint = $('#hint');
  const fly = $('#butterfly'), mute = $('#sound'), full = $('#full');
  const parts = document.querySelectorAll('.part');
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  const sprites = [], zones = {}, timers = [];
  let sound = new URLSearchParams(location.search).get('so') === '1';
  let playing = false, currentPose = 0, flies = 0, magicTurn = 0, noseTurn = 0;
  let tip = 0, streak = 0, lastTickle = 0;

  async function enter() {
    try {
      await Promise.all(Array.from({ length: 15 }, async (_, i) => {
        const image = new Image();
        image.src = String(i + 1).padStart(2, '0') + '.webp';
        await image.decode();
        sprites[i + 1] = image;
      }));
      playing = true;
      $('#play').hidden = false;
      pose(3);
      motion(person, [{translate:'0 28%',opacity:.2}, {translate:'0 0',opacity:1}], {
        duration:420, easing:'cubic-bezier(.16,.88,.36,1)'
      });
      later(580, rest);
    } catch {
      playing = false;
      $('#play').hidden = true;
      $('#error').hidden = false;
    } finally {
      window.frameElement?.dispatchEvent(new Event('papa-ready'));
    }
  }

  function exit() {
    playing = false;
    cancel();
    window.papaSound?.stop();
    if (window.frameElement) window.frameElement.dispatchEvent(new Event('papa-close'));
    else history.back();
  }

  function sfx(name) {
    if (sound && navigator.userActivation?.hasBeenActive !== false) window.papaSound?.play(name);
  }
  function motion(el, keyframes, options) {
    if (!less.matches) el.animate(keyframes, options);
  }
  function later(ms, fn) {
    timers.push(setTimeout(fn, ms));
  }
  function cancel() {
    timers.forEach(clearTimeout);
    timers.length = 0;
    $('#fx').replaceChildren();
    hint.style.opacity = 0;
    for (const el of [hint, effect, person, caption]) {
      el.getAnimations().forEach(a => a.cancel());
    }
    effect.className = '';
    effect.textContent = '';
    caption.textContent = '';
  }
  function say(text) {
    caption.textContent = text;
    if (text) motion(caption, [{opacity:.3,translate:'0 8px'}, {opacity:1,translate:'0 0'}], {
      duration:170, easing:'ease-out'
    });
  }

  // Nas, monyo i desplaçament de cada figura en un espai de 512 × 512.
  const faces = [null,
    [256,156,256,42,0], [270,153,222,42,0], [262,155,266,42,0], [242,167,281,42,0],
    [271,154,270,45,-14], [266,156,234,50,5], [271,158,270,45,-14], [239,159,285,54,2],
    [271,154,270,45,-14], [266,156,234,50,5], [272,169,255,54,-14], [226,174,257,50,6],
    [271,154,270,45,-14], [266,156,234,50,5], [246,163,216,58,-11]
  ];
  function setZone(el, x, y, w, h) {
    Object.assign(el.style, {
      left:x/5.12+'%', top:y/5.12+'%', width:w/5.12+'%', height:h/5.12+'%'
    });
  }
  function pose(id) {
    currentPose = id;
    dad.dataset.pose = id;
    effect.className = '';
    effect.textContent = '';
    const ctx = person.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    const [x,y,hx,hy,off] = faces[id];
    if (id < 5) {
      // Les quatre primeres figures vénen de la làmina de 256 px per casella.
      const scale = 1.97, origin = [0,141,130,123,111][id];
      ctx.drawImage(sprites[id], 256-origin*scale, -23, 256*scale, 256*scale);
    } else {
      ctx.drawImage(sprites[id], off, 0);
    }
    const cx = x + off;
    $('#realWand').hidden = id !== 14;
    Object.assign(zones, {
      wand:[124,167,70,201], hair:[hx+off,hy+20,139,112], nose:[cx,y,72,78],
      left:[cx-64,y-7,54,78], right:[cx+64,y-7,54,78],
      star:[257,277,169,148], belly:[255,420,242,138]
    });
    for (const part of parts) setZone(part, ...zones[part.dataset.zone]);
  }
  function anchor(k) {
    const r = dad.getBoundingClientRect(), [x,y] = zones[k];
    return [r.left+x*r.width/512, r.top+y*r.height/512];
  }

  function particles(x, y, kind='star', count=15, dist=1) {
    const colors = ['#ffda57','#fff8cd','#f56c85','#ae76ed','#78e5e3'];
    const scale = Math.min(stage.clientWidth,stage.clientHeight)/620;
    const bubble = kind === 'bubble', note = kind === 'note';
    const transform = (px,py,s,deg) => `translate(${px}px,${py}px) rotate(${deg}deg) scale(${s})`;
    for (let i=0; i<(less.matches ? 3 : count); i++) {
      const el = document.createElement('i');
      const size = (bubble ? 25+Math.random()*51 : 12+Math.random()*21)*Math.max(.7,scale);
      el.className = 'particle ' + kind;
      el.style.setProperty('--c', colors[i%colors.length]);
      Object.assign(el.style, {
        left:x-size/2+'px', top:y-size/2+'px', width:size+'px', fontSize:size*1.35+'px'
      });
      if (note) el.textContent = i%2 ? '♪' : '♫';
      $('#fx').append(el);
      const t = (i+Math.random()*.6)/count*2*Math.PI;
      const d = (60+Math.random()*135)*dist*scale;
      const px = Math.cos(t)*d, py = bubble||note ? -55-d*.88 : Math.sin(t)*d-20;
      if (less.matches) {
        el.style.transform = transform(px*.5,py*.5,1,0);
        setTimeout(() => el.remove(), 420);
        continue;
      }
      const ani = el.animate([
        {opacity:.95,transform:transform(0,0,.2,0)},
        {offset:.56,opacity:1,transform:transform(px*.78,py*.68,1,note?0:80)},
        {opacity:0,transform:transform(px,py+(bubble||note?-66:38),.7,note?-16:160)}
      ], {
        delay:Math.random()*120, duration:(bubble?1350:780)+Math.random()*400,
        easing:'ease-out', fill:'both'
      });
      ani.onfinish = () => el.remove();
    }
  }
  function pop(k, kind, count, d) {
    particles(...anchor(k), kind, count, d);
  }
  function bounce(k='up') {
    const shifts = {
      up:[0,-2,-.6,0], laugh:[0,-1.7,.1,-1.3,0,-1.2,0], nod:[0,1.8,-1,0], sneeze:[0,-2,3,1,0]
    };
    motion(person, shifts[k].map(d => ({transform:'translateY('+d+'%)'})), {
      duration:k==='laugh'?630:360, easing:'ease-in-out'
    });
  }
  function showHint(k) {
    const [x,y] = zones[k];
    setZone(hint,x,y,18,18);
    if (less.matches) {
      hint.style.opacity = .8;
      later(1800, () => hint.style.opacity = 0);
    } else {
      motion(hint, [{opacity:0,scale:.7},{opacity:1,scale:1.35},{opacity:0,scale:1}], {
        duration:980, iterations:2
      });
    }
  }
  function rest() {
    if (!playing) return;
    pose(5);
    say('');
    later(2500, () => showHint(['nose','belly','hair','left','star'][tip++%5]));
    later(7800, () => {
      pose(1);
      later(720, () => pose(3));
      later(1490, () => pose(5));
    });
    later(12100, () => {
      pose(7);
      later(1070, () => { pop('nose','bubble',7,.8); pose(5); });
    });
    later(17000, () => {
      pose(15);
      effect.className = 'zz';
      effect.textContent = 'Z z z';
      effect.style.left = '59%';
      effect.style.top = '12%';
      motion(effect,[{translate:'0 0',opacity:.93},{translate:'10px -21px',opacity:.2}], {
        duration:1900, direction:'alternate', iterations:Infinity
      });
      sfx('sleep');
    });
  }
  function finish(ms=2100) { later(ms,rest); }

  function honk() {
    setZone(effect, ...zones.nose.slice(0,2), 37, 37);
    effect.className = 'clown';
    motion(effect,[{scale:.1},{scale:1.25,offset:.58},{scale:1}],{duration:290});
    sfx('nose');
    pop('nose','note',6,.8);
  }
  function nose() {
    switch (noseTurn++ % 4) {
      case 0:
        pose(6); honk(); say('Mec, mec!');
        break;
      case 1:
        pose(7); sfx('bubbles'); pop('nose','bubble',14,1.22);
        later(530, () => { pose(5); say('Brrrr!'); });
        break;
      case 2:
        pose(13); sfx('nose'); say('Ara no pots!');
        later(1250, () => {
          pose(9); sfx('surprise'); bounce('sneeze'); pop('nose'); say('Atxum!');
        });
        return finish(2670);
      case 3:
        pose(12); say('Jo?'); sfx('hair');
        later(800, () => { pose(10); bounce('laugh'); sfx('tickle'); say('Ha, ha, ha!'); });
        break;
    }
    finish();
  }
  function tickle() {
    const now = performance.now();
    streak = lastTickle && now-lastTickle<2300 ? streak+1 : 1;
    lastTickle = now;
    pose(streak===1 ? 10 : 11);
    sfx('tickle'); bounce('laugh'); pop('belly','star',12,.8);
    say(streak===1 ? 'Hi, hi, hi!' : streak===2 ? 'Ai, ses pessigolles!' : 'Ha, ha, ha!');
    if (streak < 3) return finish();
    streak = 0;
    later(650, () => {
      sfx('hide');
      motion(person, [{translate:'0 0'},{translate:'0 105%'}], {
        duration:390, fill:'forwards', easing:'ease-in'
      });
    });
    later(1160, () => {
      person.getAnimations().forEach(a => a.cancel());
      pose(3); sfx('surprise'); say('Cucut!');
      motion(person,[{translate:'0 100%'},{translate:'0 0'}],{duration:370,easing:'ease-out'});
    });
    finish(2470);
  }
  function magic() {
    pose(4); sfx('open'); pop('star','star',10,.75);
    later(670, () => {
      pose(14); say('Abracadabra!'); sfx('magic');
      const r = dad.getBoundingClientRect();
      particles(r.x+.29*r.width, r.y+.21*r.height, 'star', 29, 1.42);
    });
    later(1570, () => {
      switch (magicTurn++ % 3) {
        case 0:
          pose(6); say('Ai, es nas!'); honk();
          break;
        case 1:
          pose(7); say('Bombolles!'); sfx('bubbles'); pop('belly','bubble',29,2.1);
          break;
        case 2:
          pose(9); pop('star','star',42,2.25); say('Ups!'); sfx('surprise');
          later(770, () => { pose(10); bounce('laugh'); });
          break;
      }
    });
    finish(3510);
  }
  function react(k) {
    if (!playing) return;
    cancel();
    fly.removeAttribute('style');
    if (currentPose===15) {
      pose(9); sfx('surprise'); bounce(); say('Ja estic despert!'); pop('hair');
      return finish(1500);
    }
    if (k!=='belly') streak = lastTickle = 0;
    if (k==='nose') return nose();
    if (k==='belly') return tickle();
    if (k==='star' || k==='wand') return magic();
    if (k==='hair') {
      pose(8); sfx('hair'); bounce('nod'); say('Què tenc aquí dalt?'); pop(k,'star',10,1.15);
      const [x,y] = anchor('hair');
      fly.style.left = Math.min(innerWidth*.82,x+dad.offsetWidth*.075)+'px';
      fly.style.top = Math.max(8,y-32)+'px';
      later(1820, () => { fly.removeAttribute('style'); pose(3); say(''); });
      return finish(2450);
    }
    if (k==='left' || k==='right') {
      const left = k==='left';
      pose(left ? 2 : 5); sfx('ears'); pop(k,'note',8,1.1);
      say(left ? 'Piu, piu!' : 'Cu-cut!');
      later(690, () => { pose(left ? 5 : 3); pop(left ? 'right' : 'left','note',6,.8); });
      finish();
    }
  }

  // Amb un toc o arrossegant fins a la figura. Les pessigolles es poden repetir.
  function bindToy(el,k) {
    let drag;
    function hit(x,y) {
      const r = dad.getBoundingClientRect();
      const xx = Math.abs((x-r.left)/r.width-.5), yy = (y-r.top)/r.height;
      return yy>.04 && yy<.985 && xx<(yy<.38 ? .162 : .32);
    }
    function end() {
      drag = null;
      el.style.removeProperty('translate');
      el.removeAttribute('data-drag');
    }
    el.addEventListener('pointerdown', e => {
      if (e.button!==0 || drag || !playing) return;
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,last:0,inside:false};
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (drag?.id!==e.pointerId) return;
      const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
      if (!drag.moved && Math.hypot(dx,dy)<6) return;
      el.dataset.drag = 'yes';
      drag.moved = true;
      el.style.translate = dx+'px '+dy+'px';
      const now = performance.now(), inside = hit(e.clientX,e.clientY);
      if (inside && (!drag.inside || k==='belly' && now-drag.last>590)) {
        react(k);
        drag.last = now;
      }
      drag.inside = inside;
    });
    el.addEventListener('pointerup', e => {
      if (drag?.id!==e.pointerId) return;
      if (!drag.moved || (!drag.inside && hit(e.clientX,e.clientY))) react(k);
      end();
    });
    for (const event of ['pointercancel','lostpointercapture']) {
      el.addEventListener(event, e => { if (e.pointerId===drag?.id) end(); });
    }
    el.addEventListener('click', e => { if (!e.detail) react(k); });
    window.addEventListener('blur',end);
  }

  for (let i=0; i<38; i++) {
    const sp = document.createElement('i');
    sp.className = 'speck';
    sp.style.setProperty('--t',1.6+Math.random()*4+'s');
    Object.assign(sp.style, {
      left:Math.random()*99+'%', top:5+Math.random()*91+'%', width:5+Math.random()*10+'px',
      aspectRatio:'1', animationDelay:-Math.random()*3+'s'
    });
    $('#fireflies').append(sp);
  }
  bindToy($('#wand'),'star');
  bindToy($('#feather'),'belly');
  for (const item of parts) item.addEventListener('click', () => react(item.dataset.zone));
  fly.addEventListener('click', () => {
    const r = fly.getBoundingClientRect();
    sfx('bubbles');
    particles(r.x+r.width/2,r.y,'bubble',7,.6);
    const [x,y] = [[19,32],[77,39],[25,71],[68,16]][flies++%4];
    fly.style.left = x+'%';
    fly.style.top = y+'%';
  });

  mute.setAttribute('aria-pressed',String(sound));
  mute.addEventListener('click', () => {
    sound = !sound;
    mute.setAttribute('aria-pressed',String(sound));
    if (sound) sfx('open');
    else window.papaSound?.stop();
    window.frameElement?.dispatchEvent(new CustomEvent('papa-sound', {detail:sound}));
  });
  full.hidden = !document.fullscreenEnabled;
  full.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      full.hidden = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    full.setAttribute('aria-pressed',String(!!document.fullscreenElement));
  });
  $('#back').addEventListener('click',exit);
  document.addEventListener('keydown', e => {
    if (e.key==='Escape' && !document.fullscreenElement) {
      e.preventDefault();
      exit();
    }
  });
  enter();
})();
