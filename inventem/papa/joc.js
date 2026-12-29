/* FEIM EL BURRO! · La caseta obre directament el joc. */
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
    duet.close();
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
      el.getAnimations().forEach(a => { if (a.animationName!=='ronca') a.cancel(); });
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
    if (duet.active) return duet.relax();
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
    say(streak===1 ? 'Hi, hi, hi!' : streak===2 ? 'Ai, les pessigolles!' : 'Ha, ha, ha!');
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
          pose(6); say('Ai, el nas!'); honk();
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
      if (e.button!==0 || drag || !playing || duet.active) return;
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
    el.addEventListener('click', e => { if (!e.detail && !duet.active) react(k); });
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
    const [x,y] = (duet.active ? [[16,14],[75,15],[48,57],[8,26]] : [[19,32],[77,39],[25,71],[68,16]])[flies++%4];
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
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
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

  // Feim el burro! · Un únic visitant, sense memòria fora de la caseta.
  const duet = (() => {
    const field=$('#play'), box=$('#guestBox'), guest=$('#guest'), art=$('#guestArt');
    const feather=$('#feather'), pillow=$('#pillow'), wand=$('#wand'), marks=$('#traces');
    const tools={guest:box,feather,pillow,wand};
    let active=false, look, spot='home', asleep=false, plume='', choice='', hand;
    const withdraw=$('#withdraw');
    let action=0, flight=false, lastReply;
    const tall=()=>innerWidth<innerHeight*.9;
    const rect=el=>el.getBoundingClientRect();
    const mid=el=>{const r=rect(el);return [r.x+r.width/2,r.y+r.height/2,r.width];};
    const px=x=>x+'px';
    const limit=(a,l,h)=>Math.max(l,Math.min(a,h));
    function pin(el,[x,y,w]){
      el.style.left=px(x);el.style.top=px(y);
      if(w)el.style.width=px(w);
    }
    function coords(u,v){
      const r=rect(dad);return [r.x+u*r.width,r.y+v*r.height];
    }
    const shoulder=()=>coords(.718,.465);
    const tummy=()=>coords(.508,.776);
    function guestAt(){
      const w=innerWidth,h=innerHeight,s=rect(dad).width;
      const unit=Math.min(s,w*.89), portrait=tall();
      const put=(x,y,d)=>[limit(x,d*.5,w-d*.5),limit(y,d*.48,h-d*.48),d];
      switch(spot){
        case 'belly':{
          const [x,y]=tummy();
          return put(x,y-.028*s,.37*unit);
        }
        case 'peek':{
          const [x,y]=coords(.341,.424);
          return put(x,y,.317*unit);
        }
        case 'seat':return put(portrait?w*.48:w*.36,h*(portrait?.326:.426),Math.min(unit*.78,h*.72));
        case 'bun':{
          const [x,y]=anchor('hair');
          return put(x,y-.123*unit,.354*unit);
        }
        case 'pillow':{
          const [x,y,p]=mid(pillow),d=Math.min(unit*.398,p*1.75);
          return put(x,y-.417*d,d);
        }
        default:return put(w*(portrait?.642:.717),h*(portrait?.723:.55),
          portrait?Math.min(w*.68,h*.389):Math.min(w*.439,h*.681));
      }
    }
    function restPose(){
      if(plume==='guard')return 13;
      if(plume==='return')return 9;
      if(asleep)return 15;
      return {belly:12,bun:8,peek:8,seat:5,pillow:4,home:5}[spot];
    }
    function body(){
      const s=rect(dad).width;
      const y=spot==='seat'?(tall()?innerHeight*.576:innerHeight-s*.209):
        spot==='bun'?Math.max(.194*s,innerHeight*(tall()?.101:.077)):
        innerHeight*(tall()?.05:.015);
      dad.style.top=px(y);
      field.style.setProperty('--breath',px(-.021*s));
      stage.dataset.place=spot;
      stage.toggleAttribute('data-nap',asleep);
      stage.toggleAttribute('data-return',plume==='return');
      $('#dadZ').hidden=!asleep;
      box.toggleAttribute('data-behind',spot==='peek');
      box.toggleAttribute('data-bow',spot==='belly'&&!asleep);
      guest.setAttribute('aria-label',({peek:'Cucut!',belly:asleep?'Desperta en Papà':'Bota!',bun:'Baixa pel nas',pillow:'Desperta la criatura',seat:'Cerca el monyo'})[spot]||(plume==='return'?'Bufa!':'Mou la criatura'));
    }
    function placeFeather(){
      withdraw.hidden=!plume;
      feather.setAttribute('aria-label',plume?'Retira la ploma':'Fes-li pessigolles');
      feather.toggleAttribute('data-point',!!plume);
      if(!plume){feather.removeAttribute('style');return;}
      const s=Math.max(46,Math.min(95,rect(dad).width*.135));
      const [x,y]=anchor('nose'),[gx,gy,gw]=mid(box);
      pin(feather,plume==='guard'?[x+.731*s,y+.10*s,s]:[gx-gw*.267,gy+.179*gw,s]);
      const angle=Math.atan2(y-gy-.179*gw,x-gx+.267*gw)*180/Math.PI+118;
      feather.style.setProperty('--angle',(plume==='guard'?-53:angle)+'deg');
    }
    function layout(){
      body();pose(restPose());pin(box,guestAt());placeFeather();syncSleep();
    }
    function syncSleep(){
      if(less.matches||!asleep||spot!=='belly')return;
      const breath=el=>el.getAnimations().find(a=>a.animationName==='ronca');
      const child=breath($('#guestLift')),parent=breath(person);
      if(child&&parent)child.currentTime=parent.currentTime||0;
    }
    function anim(el,frames,duration,easing='ease-in-out'){
      if(less.matches)return;
      return el.animate(frames,{duration,easing});
    }
    function tween(el,from,ms,lift=0,side=0){
      const [x,y,w]=mid(el),[a,b,d]=from;
      const step=(u,v,l)=>({left:px(u),top:px(v),width:px(l)});
      return anim(el,[step(a,b,d),{...step((a+x)/2+side,Math.max(.25*(d+w),(b+y)/2-lift),(d+w)/2),offset:.51},step(x,y,w)],ms);
    }
    function at(ms,fn){
      const id=action;
      const run=()=>{if(playing&&active&&action===id)fn();};
      if(less.matches)run();else later(ms,run);
    }
    function move(el,from,ms,fn,lift=0,side=0){
      const id=action, a=tween(el,from,ms,lift,side);
      const arrive=()=>{if(playing&&active&&action===id)fn();};
      if(a)a.finished.then(arrive,()=>{});else arrive();
    }
    function wings(){
      const side=mid(box)[0]<mid(dad)[0]?1:-1;
      for(const el of art.querySelectorAll('.iv-arm,.iv-wing,.iv-tentacle')){
        const sign=mid(el)[0]<mid(box)[0]?-1:1;
        if(sign!==side)continue;
        el.style.transformBox='fill-box';el.style.transformOrigin=(sign<0?'86%':'14%')+' 50%';
        anim(el,[0,sign*-22,sign*4,sign*-14,0].map(r=>({rotate:r+'deg'})),580);
      }
    }
    function greet(){
      const k=look.nature;
      const turns={curious:[0,-13,4,0],silly:[0,6,-14,0],dance:[0,-11,12,-9,0],calm:[0,-4,0]}[k];
      anim(art,turns.map((v,i)=>({rotate:v+'deg',translate:i&&i<turns.length-1?(k==='silly'?'0 -9%':'-3% -3%'):'0 0'})),k==='calm'?910:610);
      if(k!=='calm')wings();
    }
    function empty(){
      marks.replaceChildren();
      for(const el of Object.values(tools))el.removeAttribute('data-bright');
      stage.removeAttribute('data-select');choice='';
    }
    function interrupt(){
      flight=false;action++;cancel();empty();pillow.removeAttribute('style');
      fly.removeAttribute('style');
      for(const el of [box,feather,dad,pillow,wand,art]){
        for(const a of el.getAnimations({subtree:el===art||el===feather}))if(!a.animationName)a.cancel();
      }
      if(active)layout();
    }
    // Petites indicacions directament damunt el destinatari. El toc i el dit
    // comparteixen les mateixes coordenades.
    const hints={
      nose:'M-11 -5L-5 -1 M0 -11V-4 M10 -5L6 -1 M-6 5Q0 11 6 5',
      pillow:'M-8 -6H6L-7 7H8',dad:'M-8 -6H6L-7 7H8',
      guest:'M-12 3Q0 12 12 3 M-7 -6V-4 M7 -6V-4',
      hair:'M-11 0L-1 -8 11 0 M-10 8L0 1 10 8'
    };
    function targets(key){
      const s=rect(dad).width;
      const keys=key==='guest'?['belly','shoulder','nose','pillow']:
        key==='feather'?['nose','belly','guest']:key==='pillow'?['dad','guest']:['belly','guest'];
      return keys.map(k=>{
        const [x,y]=k==='nose'?anchor('nose'):k==='shoulder'?shoulder():k==='pillow'?mid(pillow):
          k==='guest'?mid(box):k==='dad'?coords(.54,.57):tummy();
        const r=Math.max(30,s*(k==='nose'?.106:k==='shoulder'?.137:.15));
        return {k,x,y,r};
      });
    }
    // El dibuix es manté mentre la decisió és de l'infant.
    const pictograms={
      belly:'<path d="M-12 7Q0 16 12 7" fill="none" stroke="#ffeaa9" stroke-width="3"/><path d="M-10 3L-13 -1M10 3L13 -1M0 -9V-15M-5 -12L0 -17 5 -12" fill="none" stroke="#fff" stroke-width="2.4"/><circle cy="-2" r="6.5" fill="#ffca56"/><path d="M-3 -1Q0 3 3 -1" fill="none" stroke="#602652" stroke-width="1.7"/>',
      shoulder:'<path d="M-12 5V-4Q-12 -13 -6 -10Q0 -15 6 -10Q12 -13 12 -4V5Z" fill="#e8a2df"/><circle cx="-5" cy="-3" r="5" fill="white"/><circle cx="5" cy="-3" r="5" fill="white"/><g fill="#39193e"><circle cx="-6" cy="-2" r="2.7"/><circle cx="4" cy="-2" r="2.7"/></g><path d="M-15 7Q-5 1 15 6" fill="none" stroke="#ffde86" stroke-width="4"/><path d="M-9 8V5 M9 8V5" stroke="#ffefe1" stroke-width="4"/>'
    };
    function touchHere(k,x,y){
      const el=document.createElement('span'),size=limit(rect(dad).width*.112,52,82);
      el.className='tap-sign';el.dataset.tap=k;
      const nose=k==='nose';
      pin(el,[x+(nose?-.36:.32)*size,y+.42*size,size]);
      el.innerHTML='<svg viewBox="0 0 80 80"><g '+(nose?'transform="translate(80 0) scale(-1 1)"':'')+'><circle class="wave" cx="15" cy="13" r="10" fill="none" stroke="#fff9b9" stroke-width="3"/><g class="finger" transform="rotate(-32 15 13)"><path d="M10 39V14Q10 7 15 7Q20 7 20 14V31V25Q24 21 28 24L29 30V26Q35 23 38 28L39 33Q46 28 48 35Q51 49 42 57V63H19L4 44Q-1 37 5 35Q7 34 10 39Z" fill="#fff2c6" stroke="#7a3c53" stroke-width="2.4" stroke-linejoin="round"/><path d="M19 58H42V65H19Z" fill="#e49755" stroke="#79385b" stroke-width="2.5"/></g></g></svg>';
      marks.append(el);
    }
    function stamp(k,x,y,r,near=false,quiet=false){
      const el=document.createElement('span');
      el.className='trail';el.dataset.target=k;
      el.toggleAttribute('data-near',near);el.toggleAttribute('data-quiet',quiet);
      pin(el,[x,y,r*2]);
      if(quiet){
        const left=x>innerWidth*.8?-1:1;
        pin(el,[x+left*r*1.09,y-.52*r,limit(.6*r,19,34)]);
        el.innerHTML='<svg viewBox="0 0 32 32"><use href="#gleam" transform="translate(13 17) scale(.87)"/><use href="#gleam" transform="translate(26 6) scale(.41)"/></svg>';
        marks.append(el);return;
      }
      const offset=k==='nose'?'156 49':k==='guest'?'101 15':'82 18';
      if(k==='nose')el.style.width=px(limit(rect(dad).width*.091,43,65));
      const pic=pictograms[k]||'<path d="'+hints[k]+'" fill="none" stroke="#fff8cb" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"/>';
      const icon='<g transform="translate('+offset+') scale('+(k==='nose'?1.56:1)+')"><circle r="'+(pictograms[k]?19:15)+'" fill="#72305d" stroke="#ffe8a2" stroke-width="2.4"/>'+pic+'</g>';
      el.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43" stroke="#fff5c4" stroke-width="'+(near?5:2.7)+'" stroke-linecap="round" stroke-dasharray="4 9" fill="'+(near?'#fffab61c':'none')+'"/><use href="#gleam" transform="translate(10 31) scale(.77)"/>'+icon+'</svg>';
      marks.append(el);
    }
    function nearest(key,x,y){
      // També compta el dibuix petit, encara que quedi fora de la rodona.
      if(key===choice)for(const badge of marks.querySelectorAll('.trail svg>g')){
        const r=rect(badge);
        if(x>=r.left-3&&x<=r.right+3&&y>=r.top-3&&y<=r.bottom+3)
          return badge.closest('.trail').dataset.target;
      }
      let best='',d=1;
      for(const p of targets(key)){
        const m=Math.hypot(x-p.x,y-p.y)/p.r;
        if(m<d){d=m;best=p.k;}
      }
      if(best)return best;
      if(key!=='guest'&&Math.hypot(x-mid(box)[0],y-mid(box)[1])<mid(box)[2]*.39)return 'guest';
      const r=rect(dad),u=(x-r.left)/r.width,v=(y-r.top)/r.height;
      if(u>.21&&u<.8&&v>.08&&v<.96){
        if(key==='pillow')return 'dad';
        if(key==='guest'&&v<.595&&Math.abs(u-.5)>.115)return 'shoulder';
        return v<.435?'nose':'belly';
      }
      return '';
    }
    function guide(key,near=''){
      marks.replaceChildren();choice=key;stage.dataset.select=key;
      tools[key].setAttribute('data-bright','');
      for(const p of targets(key)){
        stamp(p.k,p.x,p.y,limit(p.r*.75,24,56),near===p.k);
      }
    }
    function prompt(){
      marks.replaceChildren();
      if(plume==='guard'){
        touchHere('nose',...anchor('nose'));
        say('At… Toca el nas!');
      }else if(plume==='return'){
        const [x,y,d]=mid(box);
        touchHere('guest',x,y+.145*d);
        say('Ara jo! Toca’m!');
      }else if(spot==='seat'){
        stamp('hair',...anchor('hair'),limit(rect(dad).width*.082,24,49),false,true);
      }else if(spot!=='home'){
        const [x,y,d]=mid(box);
        stamp('guest',x,y+(spot==='peek'?-.07:.015)*d,limit(d*.30,23,71),false,true);
      }
    }
    function ready(line){
      flight=false;prompt();
      if(plume)return;
      say(line);
      if(line)later(2350,()=>say(''));
    }
    function relax(){
      if(active&&!hand&&!choice){layout();ready('');}
    }
    function settle(message=''){
      const prev=mid(box),y=rect(dad).y,old=mid(feather);
      spot='home';plume='';asleep=false;
      layout();
      tween(box,prev,420,22);tween(feather,old,300);
      anim(dad,[{top:px(y)},{top:dad.style.top}],420);
      ready(message);
    }

    function breath(from,to){
      if(less.matches)return;
      const [x,y]=from,[u,v]=to,d=Math.hypot(u-x,v-y);
      if(d<55)return;
      const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
      layer.setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight);
      layer.style.width='100%';layer.style.height='100%';
      const g=document.createElementNS(layer.namespaceURI,'g');
      g.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+') scale('+d/300+')');
      g.innerHTML='<g fill="none" stroke-linecap="round" stroke="#fffadc" stroke-width="3.3"><path d="M23 -4 Q80 -45 137 -32 T245 -39 q23 -15 8 -23 q-16 -5 -12 11"/><path d="M44 4 Q104 -28 153 -17 T221 -18"/><path d="M86 12 Q150 -6 196 3 T255 -6" stroke-width="1.8"/></g>';
      layer.append(g);marks.append(layer);
      anim(g.firstElementChild,[{strokeDasharray:'8 400',strokeDashoffset:'0',opacity:.4},{strokeDasharray:'125 400',strokeDashoffset:'-42',opacity:1},{strokeDasharray:'28 400',strokeDashoffset:'-256',opacity:0}],361);
      later(375,()=>layer.remove());
    }
    function puff(){
      const src=mid(feather);
      flight=true;plume='return';pose(9);bounce('sneeze');say('Atxum!');sfx('surprise');
      particles(...anchor('nose'),'star',8,.55);
      placeFeather();breath(src,mid(feather));
      move(feather,src,420,()=>{
        body();wings();sfx('tickle');
        anim(art,[0,-9,8,-7,5,0].map(v=>({rotate:v+'deg'})),580);
        particles(...mid(box).slice(0,2),'note',5,.58);
        ready();
      },.10*innerHeight);
    }
    // Un únic toc de resposta. Cada tarannà deixa una altra broma a mig fer.
    function reply(){
      const nature=look.nature, src=mid(feather), s=src[2];
      const soft=nature==='calm', spin=nature==='dance', near=nature==='curious';
      flight=true;
      stage.removeAttribute('data-return');
      pose(spin?8:near?12:soft?4:5);
      const [x,y]=soft?coords(.64,.413):spin?anchor('hair'):near?tummy():anchor('nose');
      const ms=soft?740:spin?665:near?570:416;
      if(near||soft){
        anim(art,[{translate:'0 0'},{translate:near?'-28% 7%':'-10% 2%',rotate:near?'-18deg':'-9deg',offset:.78},{translate:'0 0',rotate:'0deg'}],ms+245);
      }else{
        wings();
        anim(art,[{scale:'1.09 1.07'},{scale:'.92 1.04',rotate:'-8deg'},{scale:'1 1',rotate:'0deg'}],470);
      }
      say(soft?'Xxxt…':near?'Pessigolles!':'Fuuu!');sfx('hair');
      pin(feather,[x+s*.44,y+s*.44,s]);
      feather.style.setProperty('--angle','-17deg');
      const shaft=feather.querySelector('svg');
      anim(shaft,(spin?[0,360,720]:[0,21,-6,9,0]).map(d=>({rotate:d+'deg'})),ms);
      if(!near&&!soft)breath(src,mid(feather));
      move(feather,src,ms,()=>{
        const p=mid(feather);
        plume='';placeFeather();tween(feather,p,398,23);
        if(soft){
          asleep=true;layout();sfx('sleep');ready('Zzz…');
        }else if(spin){
          pop('hair','star',9,.67);bounceUp();
        }else if(near){
          pose(10);bounce('laugh');sfx('tickle');say('Ha, ha!');
          particles(x,y,'note',7,.53);
          at(325,()=>playGuest('belly',mid(box)));
        }else{
          pose(6);honk();bounce('sneeze');say('Mec!');
          at(395,()=>playGuest('shoulder',mid(box)));
        }
      },spin?.125*innerHeight:near?0:.052*innerHeight);
    }
    function tickle(dest,from){
      if(dest==='nose'&&!asleep){
        if(spot!=='home'){
          const old=mid(box);spot='home';layout();tween(box,old,330,12);
        }
        flight=true;plume='guard';pose(13);placeFeather();
        move(feather,from,385,()=>{
          sfx('hair');bounce('nod');wings();
          ready();
        },28);
        return;
      }
      const guestHit=dest==='guest';
      const [x,y]=guestHit?mid(box):dest==='nose'?anchor('nose'):tummy();
      const n=Math.max(49,Math.min(87,rect(dad).width*.127));
      plume='';pin(feather,[x+(guestHit?-1:1)*n*.44,y+.36*n,n]);
      feather.style.setProperty('--angle',guestHit?'90deg':'-18deg');
      move(feather,from,330,()=>{
        const wasSleeping=guestHit?spot==='pillow':asleep;
        if(guestHit&&wasSleeping)spot='home';else if(!guestHit)asleep=false;
        const prev=mid(box),p=mid(feather);
        layout();
        if(guestHit){wings();greet();tween(box,prev,465,35);}
        else{pose(wasSleeping?9:10);bounce(wasSleeping?'sneeze':'laugh');}
        particles(x,y,'star',10,.69);sfx('tickle');tween(feather,p,510,36);
        ready(wasSleeping?'Atxum!':'Hi, hi, hi!');later(1540,relax);
      },21);
    }
    function byNose(from){
      const previous=spot;

      const wasSleeping=asleep;
      const old=rect(dad).top;
      spot='home';plume='';asleep=false;body();pose(wasSleeping?15:5);placeFeather();
      anim(dad,[{top:px(old)},{top:dad.style.top}],370);
      const [x,y]=anchor('nose'),d=Math.max(81,Math.min(.284*rect(dad).width,innerWidth*.329));
      pin(box,[x+.205*d,y+.235*d,d]);
      move(box,from,410,()=>{
        const contact=mid(box);
        pose(wasSleeping?9:6);honk();bounce(wasSleeping?'sneeze':'up');
        say(wasSleeping?'Mec! Bon dia!':'Mec, mec!');
        const label=caption.textContent;
        pin(box,guestAt());wings();
        move(box,contact,530,()=>{ready(label);later(1200,relax);},innerHeight*.092);
      },0,previous==='bun'?0:innerWidth*.022);
    }
    function bounceUp(){
      const start=mid(box);
      pose(11);bounce('laugh');say('Ha, ha, ha!');sfx('tickle');
      const old=rect(dad).top;
      spot='bun';body();
      const dest=guestAt();
      pin(box,dest);
      anim(dad,[{top:px(old)},{top:dad.style.top}],545);
      const dir=innerWidth*.5>start[0]?1:-1;
      move(box,start,740,()=>{
        const before=mid(box);pose(8);pin(box,guestAt());tween(box,before,165);
        sfx('hair');pop('hair','star',8,.62);ready('I ara… cap avall!');
      },rect(dad).width*.164,dir*rect(dad).width*.275);
    }
    function hideDad(){
      const from=mid(box),y=rect(dad).y;
      pose(9);bounce();sfx('surprise');say('Cucut!');
      at(330,()=>{
        spot='seat';body();pose(5);pin(box,guestAt());
        anim(dad,[{top:px(y)},{top:dad.style.top}],510,'ease-in');
        sfx('hide');
        move(box,from,595,()=>{greet();ready('On és en Papà?');},19);
      });
    }
    function reappear(){
      const from=mid(box),y=rect(dad).y;
      spot='bun';layout();
      anim(dad,[{top:px(y)},{top:dad.style.top}],620,'cubic-bezier(.22,.74,.22,1.05)');
      sfx('surprise');
      move(box,from,645,()=>{
        pop('hair','star',13,.84);bounce('laugh');wings();ready('Som aquí!');
      },innerHeight*.09);
    }
    function playGuest(dest,from){
      const oldY=rect(dad).y;
      if(dest==='nose')return byNose(from);
      plume='';
      if(dest==='shoulder')asleep=false;
      spot=dest==='shoulder'?'peek':dest==='pillow'?'pillow':'belly';
      body();placeFeather();pose(asleep?15:5);pin(box,guestAt());
      if(Math.abs(oldY-rect(dad).y)>1)anim(dad,[{top:px(oldY)},{top:dad.style.top}],360);
      if(spot==='peek'){
        const [x,y]=shoulder(),d=guestAt()[2];
        box.removeAttribute('data-behind');
        pin(box,[x,y,d]);
        move(box,from,280,()=>{
          sfx('hide');pose(8);
          const entry=mid(box);
          body();pin(box,guestAt());
          anim(person,[{rotate:'0deg'},{rotate:'6deg'},{rotate:'-3deg'},{rotate:'0deg'}],820);
          move(box,entry,510,()=>{ready('On ets?');},-12);
        },12);
      }else move(box,from,492,()=>{
        if(spot==='pillow'){
          sfx('sleep');ready('Zzz…');
          if(!asleep){pose(9);at(570,()=>{pose(4);bounce('nod');});}
        }else if(asleep){
          syncSleep();sfx('sleep');ready('Amunt i avall…');
        }else{
          pose(12);bounce('nod');sfx('open');ready('Botam?');
        }
      },Math.min(47,innerHeight*.07));
    }
    function sleepOn(dest,from){
      if(dest==='guest'){
        if(spot==='pillow')return settle('Bon dia!');
        return playGuest('pillow',mid(box));
      }
      if(spot==='pillow'){
        // El coixí queda davall qui ja dorm.
        asleep=!asleep;layout();
        bounce('nod');sfx(asleep?'sleep':'surprise');
        ready(asleep?'Zzz…':'Bon dia!');
        return;
      }
      if(spot==='peek'||spot==='seat'||spot==='bun'){spot='home';pin(box,guestAt());}
      plume='';
      const target=coords(.63,.48),d=mid(pillow)[2];
      pin(pillow,[...target,d]);
      move(pillow,from,312,()=>{
        const prev=mid(pillow);
        pillow.removeAttribute('style');asleep=!asleep;layout();
        tween(pillow,prev,444,18);sfx(asleep?'sleep':'surprise');
        if(!asleep){pose(9);bounce();later(1410,relax);}
        ready(asleep?'Zzz…':'Bon dia!');
      });
    }

    function perform(key,dest,from){
      interrupt();
      if(!dest){
        if(key==='feather'&&plume){
          plume='';layout();tween(feather,from,350,12);ready('Uf!');
        }else if(key==='guest'&&spot!=='home')settle();
        else{tween(tools[key],from,265);prompt();}
        return;
      }
      if(key==='guest')return playGuest(dest,from);
      if(key==='feather')return tickle(dest,from);
      if(key==='pillow')return sleepOn(dest,from);
      if(key==='wand'){
        if(dest==='guest'){greet();particles(...mid(box).slice(0,2),'star',15);sfx('magic');ready('Abracadabra!');}
        else ordinary('star');
      }
    }
    function ordinary(k){
      if(asleep){
        asleep=false;body();pose(9);bounce();pop('hair');sfx('surprise');ready('Bon dia!');later(1380,relax);return;
      }
      if(spot==='belly')return bounceUp();
      if(spot==='peek')return hideDad();
      if(spot==='seat')return reappear();
      if(spot==='bun')return byNose(mid(box));
      react(k);
      if(spot==='home'&&k!=='nose')later(490,()=>{if(!hand&&!choice)greet();});
    }
    function tap(key,part,x,y){
      // Només descarta un doble toc al mateix lloc després de la rèplica.
      if(lastReply&&performance.now()-lastReply.when<300&&Math.hypot(x-lastReply.x,y-lastReply.y)<28
          &&(!key||key==='guest'))return;
      lastReply=null;
      if(key==='withdraw')return perform('feather','',mid(feather));
      if(flight&&(key==='guest'||part))return;
      if(plume&&key==='feather')return perform('feather','',mid(feather));
      if(choice){
        if(key===choice){interrupt();prompt();return;}
        const dest=key==='guest'?'guest':key==='pillow'&&choice==='guest'?'pillow':nearest(choice,x,y);
        if(dest){perform(choice,dest,mid(tools[choice]));return;}
        interrupt();prompt();return;
      }
      const prior=plume;
      if(prior==='return'&&part)return;
      interrupt();
      if(key==='wand'){if(prior){plume='';layout();}return ordinary('star');}
      if(key==='guest'){
        if(prior==='return'){lastReply={x,y,when:performance.now()};return reply();}
        if(spot==='belly')return asleep?byNose(mid(box)):bounceUp();
        if(spot==='bun')return byNose(mid(box));
        if(spot==='peek')return hideDad();
        if(spot==='seat')return reappear();
        if(spot==='pillow'){
          const prev=mid(box);spot='home';layout();tween(box,prev,484,31);greet();sfx('surprise');ready('Bon dia!');return;
        }
      }
      if(key){
        if(prior){plume='';layout();}
        guide(key);
        if(key==='guest')greet();
        say(key==='guest'?'On vaig?':key==='pillow'?'Qui té son?':'A qui feim pessigolles?');
        return;
      }
      const r=rect(dad);
      const onDad=part||Math.abs(x-r.x-r.width/2)<r.width*.323&&y>r.y&&y<r.bottom;
      if(onDad&&prior==='guard')return puff();
      if(onDad&&prior==='return')return prompt();
      if(onDad&&(part||spot!=='home'||asleep))return ordinary(part||'belly');
      if(spot!=='home'||asleep||plume)settle();
    }
    function nodeKey(node){
      const key=node.closest('button')?.id;
      return key==='withdraw'||Object.hasOwn(tools,key)?key:'';
    }
    function release(){
      if(!hand)return;
      const {id,key}=hand;hand=null;
      if(key&&tools[key]){
        tools[key].removeAttribute('data-held');
        if(key==='wand'||key==='pillow')tools[key].removeAttribute('style');
      }
      if(field.hasPointerCapture(id))field.releasePointerCapture(id);
    }
    function abort(){
      if(!active)return;
      release();interrupt();prompt();
    }
    field.addEventListener('pointerdown',e=>{
      if(!active||hand||!playing||e.button!==0||!e.isPrimary)return;
      const key=nodeKey(e.target);
      hand={id:e.pointerId,x:e.clientX,y:e.clientY,key,part:e.target.dataset.zone||'',drag:false};
      field.setPointerCapture(e.pointerId);
    },true);
    field.addEventListener('pointermove',e=>{
      if(!hand||hand.id!==e.pointerId||!hand.key||hand.key==='withdraw')return;
      const {key}=hand;
      if(!hand.drag){
        if(Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<8)return;
        hand.drag=true;interrupt();
        if(key==='guest'){box.removeAttribute('data-behind');box.removeAttribute('data-bow');}
        tools[key].dataset.held='true';
      }
      const width=key==='guest'?Math.min(rect(dad).width*.356,innerWidth*.40):null;
      const item=rect(tools[key]),hw=(width||item.width)*.5,hh=width?width*.47:item.height*.5;
      pin(tools[key],[limit(e.clientX,hw,innerWidth-hw),limit(e.clientY,hh,innerHeight-hh),width]);
      const dest=nearest(key,e.clientX,e.clientY);
      if(hand.dest!==dest){guide(key,dest);hand.dest=dest;}
    });
    field.addEventListener('pointerup',e=>{
      if(!hand||hand.id!==e.pointerId)return;
      const {key,part,drag}=hand;
      const from=drag?mid(tools[key]):null;
      release();
      if(drag)perform(key,nearest(key,e.clientX,e.clientY),from);
      else tap(key,part,e.clientX,e.clientY);
    });
    for(const k of ['pointercancel','lostpointercapture'])field.addEventListener(k,e=>{
      if(hand&&hand.id===e.pointerId)abort();
    });
    field.addEventListener('click',e=>{
      if(!active)return;
      e.preventDefault();e.stopPropagation();
      if(!e.detail&&!hand){const [x,y]=mid(e.target);tap(nodeKey(e.target),e.target.dataset.zone,x,y);}
    },true);
    document.addEventListener('papa-guest',e=>{
      if(!playing||!e.detail||!art.querySelector('.creature-art'))return;
      look=e.detail;box.hidden=false;
    },{once:true});
    guest.addEventListener('click',()=>{
      if(active||!playing)return;
      const start=mid(box),old=mid(dad);
      active=true;stage.classList.add('duet');interrupt();
      const dest=mid(dad);
      anim(dad,[{translate:px(old[0]-dest[0])+' '+px(old[1]-dest[1])},{translate:'0 0'}],480,'ease-out');
      tween(box,start,515,12);
      pillow.hidden=false;sfx('open');say('Jugam tots tres!');
      at(550,greet);
      later(2400,()=>{if(!hand&&!choice){say('');stamp('guest',...mid(box).slice(0,2),Math.min(mid(box)[2]*.255,84),false,true);}});
    });
    window.addEventListener('resize',abort);
    window.addEventListener('blur',abort);
    document.addEventListener('visibilitychange',()=>{if(document.hidden){abort();window.papaSound?.stop();}});
    function close(){
      lastReply=null;flight=false;action++;release();active=false;cancel();empty();art.replaceChildren();look=null;
    }
    window.addEventListener('pagehide',()=>{playing=false;close();window.papaSound?.stop();},{once:true});
    return {get active(){return active;},close,relax};
  })();

  enter();
})();
