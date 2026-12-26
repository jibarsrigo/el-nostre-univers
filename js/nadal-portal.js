'use strict';
/* Explicit mount. No automatic navigation, storage, or host registration. */
(() => {
  // All snow, including the foreground flakes, shares the illustration's coordinates.
  // Only one transparent canvas repaints, only while the globe is awake and visible.
  function snowfall(canvas, reduced) {
    const ctx = canvas.getContext('2d');
    const flakes = Array.from({length:360}, (_, i) => ({
      x: 118 + (i*971)%1054, y: (i*367)%940, r: 2 + i%6,
      speed: 110 + (i*59)%157, phase:i*.9
    }));
    let frame=0, last=0, time=0, strength=0;
    function draw(now) {
      frame=0;
      if (!strength || !ctx || document.hidden) return;
      if (!reduced.matches) frame=requestAnimationFrame(draw);
      if (last && now-last < 31) return;
      time+=last ? Math.min(60, now-last)*.001 : 0;
      last=now;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.save();
      const scale=canvas.width/1318;
      ctx.scale(scale,scale);
      ctx.beginPath();
      ctx.ellipse(645,520,490,459,0,0,Math.PI*2);
      ctx.clip();
      const count = strength===1 ? 156 : flakes.length;
      for(let i=0;i<count;i++){
        const f=flakes[i];
        const breeze=(strength===1 ? 32 : 85)*Math.sin(f.phase+time*1.7);
        const y=50+(f.y+time*f.speed)%940;
        ctx.fillStyle=i%4 ? '#fffcf4' : '#cceeff';
        ctx.globalAlpha=.6+(i%6)*.08;
        ctx.beginPath();
        ctx.arc(f.x+breeze,y,f.r,0,Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    }
    return value=>{
      strength=value;
      cancelAnimationFrame(frame);
      last=0;
      if (strength) draw(performance.now());
      else ctx?.clearRect(0,0,canvas.width,canvas.height);
    };
  }

  const clock = `<svg class="np-clock" viewBox="-110 -110 220 220" aria-hidden="true">
    <circle r="104" fill="#573440" stroke="#fdd07d" stroke-width="4"/>
    <circle r="96" fill="#ffefc0" stroke="#cd8840" stroke-width="6"/>
    <circle r="90" fill="none" stroke="#965327" stroke-width="1.5"/>
    <g fill="#603247" text-anchor="middle" font-family="Georgia, serif" font-size="24" font-weight="bold">
      <text y="-64">XII</text><text x="72" y="8">III</text><text y="81">VI</text><text x="-72" y="8">IX</text>
      ${[1,2,4,5,7,8,10,11].map(n=>`<path d="M0 -84l5 8 -5 9 -5 -9z" transform="rotate(${n*30})"/>`).join('')}
      <path d="M0 -58l5 14 -3 32 4 24 -6 9 -6 -9 4 -24 -3 -32Z"/>
      <circle r="8" fill="#ffd46f" stroke="#603247" stroke-width="4"/>
    </g>
  </svg>`;
  const posters = `<div class="nadal-portal__choices" data-np="choices" hidden>
    <button type="button" class="np-cover" data-np="enter">
      <span class="np-cover__scene">
        <img class="np-house" data-art="casa-exterior" alt="" draggable="false">
        <img class="np-toniet" data-art="nin-corda" alt="" draggable="false">
      </span>
      <span class="np-number">AVENTURA 1</span>
      <span class="np-title">TONIET, TENIM VISITA!</span>
    </button>
    <button type="button" class="np-cover" data-np="mitjanit">
      <span class="np-cover__scene">
        ${clock}
        <img class="np-llamp" data-art="llamp-sorpresa" alt="" draggable="false">
        <img class="np-bunyol" data-art="bunyol-sorpresa" alt="" draggable="false">
      </span>
      <span class="np-number">AVENTURA 2</span>
      <span class="np-title">EL COP DE MITJANIT</span>
    </button>
  </div>`;

  window.nostreMountNadalPortal=(root,{image='art/nadal-bolla-neu.webp',musicSrc='nadal/audio/music-portal.ogg',soundEnabled=false,onEnter=(button,soundEnabled)=>window.nostreOpenNadal?.(button,{soundEnabled}),onBack}={})=>{
    if (!(root instanceof HTMLElement)||typeof onBack!=='function') throw new TypeError('NADAL portal requires a root and onBack');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const panel=document.createElement('section'); panel.className='nadal-portal';
    panel.innerHTML=`<header class="nadal-portal__top">
        <button type="button" class="nadal-portal__btn" data-np="back">← TORNAR</button>
        <h2 data-np="title" aria-live="polite">LA BOLLA DE NEU MÀGICA</h2>
        <button type="button" class="nadal-portal__btn nadal-portal__sound" data-np="sound" aria-pressed="false">♪ SO</button>
      </header>
      <div class="nadal-portal__stage">
        <button type="button" class="nadal-portal__globe" data-np="globe" aria-label="TOCA LA BOLLA DE NEU" disabled>
          <img alt="Una casa de Nadal i una cabana dins una bolla de neu" draggable="false">
          <canvas width="840" height="840" class="nadal-portal__snow" aria-hidden="true"></canvas>
        </button>
        ${posters}
      </div>
      <div class="nadal-portal__bottom" data-np="bottom">
        <p class="nadal-portal__cartela" data-np="hint" role="status">PREPARAM LA BOLLA...</p>
      </div>`;
    root.append(panel);
    const el=name=>panel.querySelector(`[data-np="${name}"]`),globe=el('globe'),hint=el('hint'),back=el('back'),soundBtn=el('sound'),img=globe.querySelector('img');
    const choices=el('choices'),title=el('title'),bottom=el('bottom');
    const snow=snowfall(globe.querySelector('canvas'),reduced);
    let state='loading',timer=null,disposed=false,soundOn=!!soundEnabled,portalMusic=null,inGame=false;
    const PORTAL_VOL=.25;
    function paintSound(){soundBtn.textContent=soundOn?'♫ SO':'♪ SO';soundBtn.setAttribute('aria-pressed',String(soundOn))}
    paintSound();
    function ensureMusic(){if(!portalMusic){portalMusic=document.createElement('audio');portalMusic.src=musicSrc;portalMusic.loop=true;portalMusic.preload='auto';portalMusic.volume=PORTAL_VOL;portalMusic.className='nadal-portal__music';portalMusic.setAttribute('aria-hidden','true');panel.append(portalMusic)}}
    function play(el){try{const p=el.play();p?.catch(()=>{});}catch{}}
    function startPortalMusic(){if(!soundOn||disposed||inGame||document.hidden)return;ensureMusic();portalMusic.volume=PORTAL_VOL;if(portalMusic.paused)play(portalMusic)}
    function stopPortalMusic(hard){if(!portalMusic)return;portalMusic.pause();if(hard){try{portalMusic.currentTime=0}catch{}}}
    function visibility(){
      if(document.hidden)stopPortalMusic(false);else startPortalMusic();
      snow(state==='awake' ? 1 : state==='storm' || state==='entering' ? 2 : 0);
    }
    document.addEventListener('visibilitychange',visibility);
    function destroy(){
      if(disposed)return;
      disposed=true;clearTimeout(timer);snow(0);stopPortalMusic(true);
      document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',destroy);
      img.onload=img.onerror=null;panel.remove();
    }
    window.addEventListener('pagehide',destroy);
    function preloadCards(){
      // These previews are optional. A slow or missing illustration cannot lock a route.
      for(const art of choices.querySelectorAll('[data-art]')){
        if(art.hasAttribute('src'))continue;
        art.src=image.replace(/nadal-bolla-neu\.webp(?:\?.*)?$/, 'nadal-'+art.dataset.art+'.webp');
        art.decode().then(()=>{if(!disposed)art.classList.add('is-ready')}).catch(()=>{});
      }
    }
    function choose(){
      timer=null;
      if(disposed)return;
      snow(0);
      panel.classList.remove('is-entering');
      state='choices';
      globe.hidden=true;bottom.hidden=true;choices.hidden=false;
      title.textContent='TRIA UNA AVENTURA';
      el('enter').focus({preventScroll:true});
    }
    function touchGlobe(){
      if(disposed || inGame)return;
      startPortalMusic();
      if(state==='ready'){state='awake';snow(1);preloadCards();return;}
      if(state==='awake'){state='storm';snow(2);return;}
      if(state!=='storm')return;
      state='entering';globe.disabled=true;
      panel.classList.add('is-entering');
      // Block residual taps during the crossing, also with reduced motion.
      timer=setTimeout(choose,reduced.matches ? 220 : 540);
    }
    function launch(button){
      if(disposed || inGame || state!=='choices')return;
      inGame=true;
      stopPortalMusic(true);
      let accepted=false;
      try{accepted=onEnter(button,soundOn)===true}catch{}
      if(!accepted){
        inGame=false;
        title.textContent='TORNA-HO A PROVAR';
        startPortalMusic();
      }
    }
    for(const button of choices.querySelectorAll('button')){
      button.addEventListener('click',()=>launch(button));
    }
    globe.addEventListener('click',touchGlobe);
    back.addEventListener('click',()=>{
      if(inGame || disposed)return;
      if(state==='choices'||state==='entering'){
        clearTimeout(timer);snow(0);panel.classList.remove('is-entering');
        state='ready';
        choices.hidden=true;bottom.hidden=false;globe.hidden=false;globe.disabled=false;
        title.textContent='LA BOLLA DE NEU MÀGICA';
        globe.focus({preventScroll:true});
        return;
      }
      destroy();onBack();
    });
    soundBtn.addEventListener('click',()=>{soundOn=!soundOn;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)});
    img.onload=async()=>{try{await img.decode()}catch{if(!disposed){state='failed';hint.textContent='NO HEM POGUT CARREGAR LA BOLLA.';}return}if(disposed)return;state='ready';panel.classList.add('is-loaded');globe.disabled=false;hint.textContent='TOCA LA BOLLA DE NEU!';};
    img.onerror=()=>{if(disposed)return;state='failed';hint.textContent='NO HEM POGUT CARREGAR LA BOLLA.';};img.src=image;
    startPortalMusic();
    return {destroy,setSound:v=>{soundOn=!!v;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)},resumePortal:v=>{inGame=false;soundOn=!!v;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)}};
  };
})();
