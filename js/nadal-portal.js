'use strict';
/* Explicit mount. No automatic navigation, storage, or host registration. */
(() => {
  let serial=0;
  window.nostreMountNadalPortal=(root,{image='art/nadal-bolla-neu.webp',musicSrc='nadal/audio/music-portal.ogg',soundEnabled=false,onEnter=(button,soundEnabled)=>window.nostreOpenNadal?.(button,{soundEnabled}),onBack}={})=>{
    if (!(root instanceof HTMLElement)||typeof onBack!=='function') throw new TypeError('NADAL portal requires a root and onBack');
    const id=++serial;
    const panel=document.createElement('section'); panel.className='nadal-portal';
    panel.innerHTML=`<header class="nadal-portal__top"><button type="button" class="nadal-portal__btn" data-np="back">← TORNAR</button><h2>LA BOLLA DE NEU MÀGICA</h2><button type="button" class="nadal-portal__btn nadal-portal__sound" data-np="sound" aria-pressed="false">♪ SO</button></header><div class="nadal-portal__stage"><button type="button" class="nadal-portal__globe" data-np="globe" aria-label="DESPERTA LA NEU" disabled><img alt="Una casa de Nadal i una cabana dins una bolla de neu" draggable="false"><svg class="nadal-portal__snow" viewBox="0 0 1318 1318" aria-hidden="true"><defs><clipPath id="np-snow-${id}"><ellipse cx="645" cy="520" rx="490" ry="459"/></clipPath></defs><g clip-path="url(#np-snow-${id})"></g></svg></button></div><div class="nadal-portal__bottom"><p class="nadal-portal__cartela" data-np="hint" role="status">PREPARAM SA BOLLA...</p></div>`;
    root.append(panel);
    const el=name=>panel.querySelector(`[data-np="${name}"]`),globe=el('globe'),hint=el('hint'),back=el('back'),soundBtn=el('sound'),img=globe.querySelector('img');
    let state='loading',timer=null,disposed=false,soundOn=!!soundEnabled,portalMusic=null,fadeTimer=0,inGame=false;
    const PORTAL_VOL=.25;
    function paintSound(){soundBtn.textContent=soundOn?'♫ SO':'♪ SO';soundBtn.setAttribute('aria-pressed',String(soundOn))}
    paintSound();
    function ensureMusic(){if(!portalMusic){portalMusic=document.createElement('audio');portalMusic.src=musicSrc;portalMusic.loop=true;portalMusic.preload='auto';portalMusic.volume=PORTAL_VOL;portalMusic.className='nadal-portal__music';portalMusic.setAttribute('aria-hidden','true');panel.append(portalMusic)}}
    function play(el){try{const p=el.play();p?.catch(()=>{});}catch{}}
    function startPortalMusic(){if(!soundOn||disposed||inGame||state==='entering'||document.hidden)return;ensureMusic();portalMusic.volume=PORTAL_VOL;if(portalMusic.paused)play(portalMusic)}
    function stopPortalMusic(hard){clearInterval(fadeTimer);if(!portalMusic)return;if(hard){portalMusic.pause();try{portalMusic.currentTime=0}catch{}}else portalMusic.pause()}
    function fadePortalMusic(done){clearInterval(fadeTimer);if(!portalMusic){done?.();return}const from=portalMusic.volume,steps=12;let n=0;fadeTimer=setInterval(()=>{n++;portalMusic.volume=Math.max(0,from*(1-n/steps));if(n>=steps){clearInterval(fadeTimer);stopPortalMusic(true);portalMusic.volume=PORTAL_VOL;done?.()}},40)}
    // Fixed positions, no layout measuring; same square transform for art and SVG.
    const g=panel.querySelector('svg g');
    for(let i=0;i<210;i++){
      const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','nadal-portal__flake'+(i>=95?' np-extra':''));c.setAttribute('cx',String(150+(i*137)%990));c.setAttribute('cy',String(80+(i*193)%900));c.setAttribute('r',String(3+(i*7)%7));c.setAttribute('fill','#fff9ec');c.setAttribute('opacity',String(.5+(i%5)*.1));c.style.setProperty('--dur',`${2.8+i%5*.5}s`);c.style.setProperty('--delay',`${-(i*.63)%8}s`);c.style.setProperty('--drift',`${(i%7-3)*20}px`);g.append(c);
    }
    function visibility(){if(document.hidden)stopPortalMusic(false);else startPortalMusic()}
    document.addEventListener('visibilitychange',visibility);
    function destroy(){if(disposed)return;disposed=true;clearTimeout(timer);stopPortalMusic(true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',destroy);img.onload=img.onerror=null;panel.remove();}
    window.addEventListener('pagehide',destroy);
    function touchGlobe(){if(disposed)return;
      if(state==='ready'){state='awake';panel.classList.add('is-awake');startPortalMusic();return;}
      if(state==='awake'){startPortalMusic();state='storm';panel.classList.add('is-storm');return;}
      if(state==='storm')launch();
    }
    function launch(){if(disposed||state!=='storm')return;state='entering';globe.disabled=true;panel.classList.add('is-entering');fadePortalMusic();
      const finish=()=>{timer=null;if(disposed||!panel.isConnected)return;stopPortalMusic(true);inGame=true;let accepted=false;try{accepted=onEnter(globe,soundOn)===true}catch{};panel.classList.remove('is-entering');state='storm';globe.disabled=false;if(!accepted){inGame=false;startPortalMusic();hint.textContent='NO HEM POGUT ENTRAR. TOCA SA BOLLA DE NEU!';}else hint.textContent='TOCA SA BOLLA DE NEU!';};
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else timer=setTimeout(finish,1450);
    }
    globe.addEventListener('click',touchGlobe);back.addEventListener('click',()=>{destroy();onBack()});
    soundBtn.addEventListener('click',()=>{soundOn=!soundOn;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)});
    img.onload=async()=>{try{await img.decode()}catch{if(!disposed){state='failed';hint.textContent='NO HEM POGUT CARREGAR SA BOLLA.';}return}if(disposed)return;state='ready';panel.classList.add('is-loaded');globe.disabled=false;hint.textContent='TOCA SA BOLLA DE NEU!';};
    img.onerror=()=>{if(disposed)return;state='failed';hint.textContent='NO HEM POGUT CARREGAR SA BOLLA.';};img.src=image;
    startPortalMusic();
    return {destroy,setSound:v=>{soundOn=!!v;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)},resumePortal:v=>{inGame=false;soundOn=!!v;paintSound();if(soundOn)startPortalMusic();else stopPortalMusic(true)}};
  };
})();