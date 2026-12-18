/* PD02 · El mirador. Recursos relatius al mòdul, sense dependències. */
(() => {
  'use strict';
  const base = document.currentScript.src;
  const film = new URL('entrada-03b.mp4',base).href;
  const view = new URL('mirador-03.webp',base).href;
  const endPicture = 537 / 24;
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  const image = new Image();
  image.alt = 'Es mirador des món diminut';
  image.fetchPriority = 'low';
  let active = false, quiet = false, scheduled = false;
  function prepare(){
    if(!image.src || (image.complete && !image.naturalWidth)){
      image.src = view;
      image.decode().catch(()=>{});
    }
    if(!video.src || video.error) video.src = film;
  }
  function onMap(){
    if(scheduled || video.src || navigator.connection?.saveData) return;
    const map = document.querySelector('#app .is-map .art img');
    if(!map) return;
    scheduled = true;
    map.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const run = ()=>{
        scheduled = false;
        if(!active && map.isConnected && !document.hidden && !navigator.connection?.saveData) prepare();
      };
      if(window.requestIdleCallback) requestIdleCallback(run,{timeout:1800});
      else setTimeout(run,350);
    })));
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) onMap()});
  document.addEventListener('click',event=>{
    if(event.target.closest?.('[data-action="music"]')) quiet = musicOn();
  },true);
  function open(){
    if(active) return;
    const map = document.querySelector('#app .is-map .art img');
    if(!map) return;
    active = true;
    const theme = document.getElementById('music');
    const resume = musicOn();
    if(resume) { quiet = false; theme.pause(); }
    const host = document.createElement('div');
    (document.fullscreenElement || document.body).append(host);
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `<style>
      dialog{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;
        margin:0;padding:0;border:none;background:#19190e;color:white;overflow:hidden;
        user-select:none;touch-action:manipulation}
      dialog::backdrop{background:#19190e}
      section{position:absolute;inset:0;margin:auto;width:min(100vw,177.7777778dvh);
        height:min(100dvh,56.25vw);overflow:hidden}
      img,video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
      .approach{transform-origin:76% 74%;animation:zoom .84s ease-in-out forwards}
      @keyframes zoom{to{transform:scale(3.6)}}
      .veil{transition:opacity .42s ease;z-index:1}
      .gone{opacity:0}
      button,output{position:absolute;z-index:3;font:700 clamp(15px,1.7vw,21px) system-ui;
        border:1px solid #e6c27f;border-radius:32px;background:#302219df;color:#fff4d2;
        min-width:46px;min-height:46px;cursor:pointer;top:3%;right:2%;padding:0 12px}
      .exit,.sound{font-size:25px}.sound{right:calc(2% + 54px)}
      .skip,.replay{top:auto;bottom:4%;right:3%;background:#fff1cf;color:#482a15;padding:0 21px}
      .replay{background:#352317cf;color:#fff4d2;font-size:26px;padding:0 12px}
      output{top:auto;bottom:16%;right:50%;transform:translateX(50%);padding:10px 18px;white-space:nowrap;min-height:0}
      @media(prefers-reduced-motion:reduce){.approach{animation:none}.veil{transition:none}}
    </style>
    <dialog aria-label="Es món diminut"><section>
      <img class="approach veil" alt="">
      <button class="exit" aria-label="TORNA AL MAPA">×</button>
      <button class="sound" aria-label="SO"></button>
      <button class="skip">BOTA</button>
      <button class="replay" aria-label="TORNA A VEURE S’ENTRADA" hidden>↻</button>
      <output hidden></output>
    </section></dialog>`;
    const q = s=>root.querySelector(s);
    const box=q('dialog'), stage=q('section'), cover=q('.approach'), skip=q('.skip'),
      sound=q('.sound'), replay=q('.replay'), info=q('output');
    const controller = new AbortController();
    const listen=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal});
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode='intro', running=false, zoomed=false, shouldResume=false, introTimer, waitTimer, frame;
    cover.src=map.currentSrc || map.src;
    stage.prepend(image,video);
    box.showModal();
    function paintSound(){
      video.muted=quiet;
      sound.textContent=quiet?'♩̸':'♫';
      sound.setAttribute('aria-pressed',String(!quiet));
    }
    function note(message){info.textContent=message;info.hidden=!message}
    function reveal(){
      if(mode==='intro' && zoomed && running){
        cover.classList.add('gone');note('');
      }
    }
    function showView(){
      if(mode!=='view') return;
      if(image.naturalWidth && image.complete){
        video.style.opacity='0';cover.classList.add('gone');note('');
      }else if(image.complete){
        note('TORNA-HO A PROVAR');
      }else note('UN MOMENT…');
    }
    function arrive(stop){
      if(mode!=='intro')return;
      mode='view';
      clearTimeout(introTimer);clearTimeout(waitTimer);cancelAnimationFrame(frame);
      if(stop){video.pause();shouldResume=false}
      skip.hidden=true;replay.hidden=false;
      showView();
    }
    function monitor(){
      if(mode!=='intro')return;
      if(video.currentTime>=endPicture) arrive(false);
      else frame=requestAnimationFrame(monitor);
    }
    function play(){
      video.play().catch(err=>{
        if(mode==='intro' && err.name!=='AbortError')arrive(true);
      });
    }
    function start(first){
      mode='intro';running=false;zoomed=!first||reduce;shouldResume=false;
      note('');skip.hidden=false;replay.hidden=true;
      prepare();paintSound();
      video.style.opacity='1';
      if(video.currentTime)video.currentTime=0;
      introTimer=setTimeout(()=>{zoomed=true;reveal()},zoomed?0:420);
      waitTimer=setTimeout(()=>{if(!running)note('UN MOMENT…')},1600);
      play();monitor();
    }
    function close(){
      if(mode==='closed')return;
      mode='closed';controller.abort();
      clearTimeout(introTimer);clearTimeout(waitTimer);cancelAnimationFrame(frame);
      video.pause();video.muted=true;
      if(video.readyState)video.currentTime=0;
      box.close();host.remove();video.remove();image.remove();active=false;
      if(resume&&!quiet&&!document.hidden)theme.play().catch(()=>{});
    }
    listen(video,'playing',()=>{running=true;reveal()});
    listen(video,'waiting',()=>{if(mode==='intro'&&running)note('UN MOMENT…')});
    listen(video,'ended',()=>arrive(false));
    listen(video,'error',()=>arrive(true));
    listen(image,'load',showView);listen(image,'error',showView);
    listen(document,'visibilitychange',()=>{
      if(document.hidden){shouldResume=!video.paused&&!video.ended;video.pause()}
      else if(shouldResume){shouldResume=false;play()}
    });
    listen(window,'pagehide',close);
    listen(box,'cancel',e=>{e.preventDefault();close()});
    q('.exit').onclick=close;
    skip.onclick=()=>arrive(true);
    replay.onclick=()=>start(false);
    sound.onclick=()=>{quiet=!quiet;paintSound()};
    start(true);
  }
  window.PD02Mirador={onMap,open};
})();
