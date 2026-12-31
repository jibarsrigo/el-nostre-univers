'use strict';
// El mapa conserva la seva geometria, els efectes de l'aigua i la navegació.
(() => {
  const root = document.getElementById('app');
  const lock = document.getElementById('restauracio');
  const music = document.getElementById('music');
  let visit = null, session = null;

  function available() {
    try { return !root.inert && lock.hidden && Restauracio.disponible(); }
    catch { return false; }
  }
  // Com al Mirador, distingim el final natural de la música d'un silenci triat.
  let quiet = false;
  document.addEventListener('click', e => {
    if (!visit && e.target.closest?.('[data-action="music"]')) quiet = musicOn();
  },true);

  function open(dot) {
    const world = dot.closest('.world.is-map');
    if (visit || !world || !dot.isConnected || world.inert || !available() || document.hidden ||
        document.querySelector('dialog[open]')) return;
    const life = new AbortController(), {signal} = life;
    const listen = (target,event,fn) => target.addEventListener(event,fn,{signal});
    const frame = document.createElement('iframe');
    const entry = new URL('sirenes/index.html?v=sm02',document.baseURI);
    frame.title = 'El Regne de les Sirenes';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:4000;background:#0a2b3c;visibility:hidden';
    const host = document.createElement('div');
    host.style.cssText='position:fixed;inset:0;z-index:4001;overflow:hidden;background:#0a2b3c;touch-action:manipulation';
    const shell=host.attachShadow({mode:'open'});
    shell.innerHTML=`<style>
      section{position:absolute;inset:0;margin:auto;width:min(100vw,177.77778dvh);height:min(100dvh,56.25vw);overflow:hidden}
      video,img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
      img{transform-origin:0 97.6%;object-fit:fill}
      button{position:absolute;top:clamp(8px,2vh,18px);border:2px solid #fff3b1;width:46px;height:46px;border-radius:50%;color:#522e28;background:linear-gradient(#fffbe4,#ffde98);box-shadow:inset 0 0 0 1px #bc7c3d,0 2px 6px #33151969;cursor:pointer;padding:7px;touch-action:manipulation}
      svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:2.7;stroke-linejoin:round;stroke-linecap:round}
      #back{left:1.6%}#skip{right:1.6%}#sound{right:calc(1.6% + 56px)}
      .recupera #sound,.recupera #skip{margin-right:54px}
      output{position:absolute;bottom:10%;left:50%;transform:translateX(-50%);background:#0a2b3cdd;color:white;border-radius:22px;font:700 16px system-ui;padding:9px 20px}
    </style><section><video playsinline muted disablepictureinpicture></video><img alt="">
    <button id="back" aria-label="Tornar al mapa"><svg viewBox="0 0 24 24"><path d="M11 5 4 12l7 7M5 12h10q5 0 5 6"/></svg></button>
    <button id="skip" aria-label="Saltar el vídeo"><svg viewBox="0 0 24 24"><path d="M3 5l8 7-8 7M12 5l8 7-8 7"/></svg></button>
    <button id="sound" aria-label="So"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-5v16l-5-5H4Z"/><path id="waves"/></svg></button>
    <output hidden>PREPARAM LA CALA…</output></section>`;
    const $=s=>shell.querySelector(s), film=$('video'), map=$('img'), song=new Audio();
    const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wasPlaying=musicOn();
    if(wasPlaying)quiet=false;
    let wanted=!quiet, restore=wasPlaying, ready=false, opening=true, shown=false;
    let timer, watchdog, fade, runGame, setVoice, interrupted=false, waiting=false, done=false;
    const valid=()=>!signal.aborted && available() && world.isConnected && state.place==='map';
    const audible=()=>wanted && !music.muted && music.volume>0;
    const release=el=>{el.pause();el.removeAttribute('src');el.load()};
    function close(normal=false) {
      if(signal.aborted)return;
      const back=normal && valid();
      life.abort();clearTimeout(timer);clearTimeout(watchdog);clearTimeout(fade);
      release(film);release(song);host.remove();
      try{
        const saved=frame.contentWindow?.sirenesDispose?.();
        if(back && shown && typeof saved==='string')session=saved;
      }catch{}finally{
        delete frame.sirenesPort;frame.remove();visit=null;world.inert=false;
        if(back){
          dot.focus({preventScroll:true});
          if(restore && !document.hidden && !music.muted && music.volume>0)music.play().catch(()=>{});
        }else session=null;
      }
    }
    function failed(){
      if(signal.aborted)return;
      close(true);
      if(available() && state.place==='map')notify('NO S’HA POGUT OBRIR LA CALA. TORNA-HO A PROVAR.');
    }
    function screen(){
      const full=window.nostrePantallaCompleta;
      const recover=!!full?.managed()&&!full.isFull();
      $('section').classList.toggle('recupera',recover);
      frame.contentDocument?.documentElement?.classList.toggle('recupera',recover);
    }
    function startSong(){
      if(!valid() || done || document.hidden || !song.paused || song.ended || song.error)return;
      waiting=false;
      song.play().catch(e=>{
        if(!signal.aborted && e.name==='NotAllowedError')waiting=true;
      });
    }
    function syncSound(){
      const on=audible();
      song.muted=!on; song.volume=music.volume;
      $('#sound').setAttribute('aria-pressed',on);
      $('#waves').setAttribute('d',on?'M17 9q3 3 0 6M20 6q6 6 0 12':'M17 10l5 5m0-5-5 5');
      setVoice?.(on);
    }
    function changeSound(on){
      wanted=on;quiet=!on;restore=on && wasPlaying;
      syncSound();if(audible())startSong();
    }
    function retry(){
      if(waiting && audible())startSong();
    }
    function reveal(){
      if(shown || opening || !ready || signal.aborted || document.hidden)return;
      if(!valid())return close();
      shown=true;screen();
      frame.style.visibility='visible';frame.focus({preventScroll:true});
      runGame();host.style.pointerEvents='none';host.inert=true;
      const finish=()=>{host.remove();release(film)};
      if(calm || !film.ended){finish();return}
      host.style.transition='opacity .14s linear';host.style.opacity=0;
      fade=setTimeout(finish,185);
    }
    function shore(){
      if(!opening || signal.aborted)return;
      opening=false;clearTimeout(watchdog);film.pause();
      $('#skip').hidden=true;
      if(!ready)$('output').hidden=false;
      reveal();
    }
    function guard(){
      clearTimeout(watchdog);
      if(!opening || document.hidden || signal.aborted)return;
      const at=film.currentTime;
      watchdog=setTimeout(()=>{if(film.currentTime<=at+.03)shore();else guard()},3200);
    }
    function playFilm(){
      if(!opening || document.hidden || !valid())return;
      guard();film.play().catch(e=>{if(e.name!=='AbortError')shore()});
    }
    frame.sirenesPort=Object.freeze({
      session,get sound(){return audible()},failed,
      get singing(){return !song.paused && !song.ended && !song.muted && !song.error},
      ready(run,voice){
        if(ready || signal.aborted)return;
        if(!valid())return close();
        if(typeof run!=='function')return failed();
        ready=true;clearTimeout(timer);runGame=run;setVoice=voice;syncSound();reveal();
      },
      retry,soundChanged:changeSound,leave(){close(true)}
    });
    visit={frame,close};world.inert=true;music.pause();
    host.dataset.sirenes='entrada';film.muted=true;
    map.src=world.querySelector('.art img').src;
    listen($('#back'),'click',()=>close(true));
    listen($('#skip'),'click',shore);
    listen($('#sound'),'click',()=>changeSound(!audible()));
    listen(host,'pointerdown',retry);
    listen(music,'play',()=>music.pause());
    listen(music,'volumechange',syncSound);
    listen(song,'ended',()=>{done=true});
    listen(film,'ended',shore);listen(film,'error',shore);
    film.addEventListener('playing',()=>{
      if(!opening)return;
      if(calm){map.hidden=true;return}
      map.animate([{transform:'scale(1)'},{transform:'scale(1.6328125)'}],{duration:385,easing:'ease-in-out',fill:'forwards'});
      map.animate([{opacity:1},{opacity:0}],{delay:375,duration:65,fill:'forwards'});
    },{once:true,signal});
    listen(window,'pagehide',()=>close());
    listen(document,'fullscreenchange',screen);listen(window,'resize',screen);
    listen(document,'visibilitychange',()=>{
      if(document.hidden){
        interrupted=!song.paused && !done;
        song.pause();film.pause();clearTimeout(watchdog);
      }else if(valid()){
        if(interrupted)startSong();
        if(opening)playFilm();else reveal();
      }else close();
    });
    listen(document,'keydown',e=>{
      if(e.key==='Escape' && !e.repeat){
        e.preventDefault();
        if(shown)frame.contentWindow.sirenesBack();else close(true);
      }
    });
    listen(frame,'load',()=>{
      try{if(frame.contentWindow.location.href!==entry.href || !frame.contentWindow.sirenesDispose)failed()}
      catch{failed()}
    });
    timer=setTimeout(failed,25000);
    frame.src=entry.href;
    root.append(frame,host);screen();$('#back').focus({preventScroll:true});
    song.src=new URL('canco-m01.flac',entry).href;
    film.src=new URL('entrada-m01.mp4',entry).href;
    syncSound();playFilm();startSong();
  }


  // Un únic observador de la pàgina. Les escoltes del punt pertanyen al seu SVG.
  function sync() {
    if (visit) {
      if (!visit.frame.isConnected || root.inert || !lock.hidden || state.place !== 'map') visit.close();
      return;
    }
    if (!lock.hidden) session = null;
    const svg = root.querySelector('.is-map .art > svg.hit-layer');
    if (!svg || svg.querySelector('[data-hotspot="sirenes"]')) return;
    const x = 808, y = 546;
    // El mateix cercle tàctil que ajusta enu-ambient-mapa, també en girar la tauleta.
    const r = svg.querySelector('circle.hit')?.getAttribute('r') || 32;
    svg.insertAdjacentHTML('beforeend',`
      <g aria-hidden="true" pointer-events="none" transform="translate(${x} ${y})">
        <ellipse cy="6" rx="56" ry="16" fill="none" stroke="#ffedba" stroke-width="2.5" opacity=".8"/>
        <path d="M-45 1 Q-25 32 28 15 Q-18 47 -45 1" fill="#fff9d9"/>
      </g>
      <circle role="button" tabindex="0" class="hit" data-hotspot="sirenes" aria-label="EL REGNE DE LES SIRENES" cx="${x}" cy="${y}" r="${r}"><title>EL REGNE DE LES SIRENES</title></circle>
      <g class="firefly" aria-hidden="true"><circle cx="${x}" cy="${y}" r="20"/><circle cx="${x}" cy="${y}" r="9"/></g>`);
    const dot = svg.querySelector('[data-hotspot="sirenes"]');
    dot.addEventListener('click', () => open(dot));
    dot.addEventListener('keydown', e => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(dot); }
    });
  }
  const observer = new MutationObserver(sync);
  observer.observe(root,{childList:true,attributes:true,attributeFilter:['inert']});
  observer.observe(lock,{attributes:true,attributeFilter:['hidden']});
  sync();
})();
