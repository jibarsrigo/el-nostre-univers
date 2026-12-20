'use strict';
// Bosc de la finestra. The art, moving details and touch targets share the 1024 × 576 viewBox.
window.bibWindow=(()=>{
  function water(){
    // Follow the three lips of the stream, accelerating towards the plunge pool.
    const trails=[
      'M575 176 Q544 186 535 283','M586 174 Q549 187 539 291',
      'M590 173 Q558 183 546 277','M600 171 Q564 185 555 289',
      'M607 170 Q581 179 564 285','M616 168 Q581 179 574 283',
      'M621 166 Q597 176 584 293','M631 165 Q601 185 591 279',
      'M636 164 Q610 175 605 288','M641 164 Q616 185 612 282',
      'M648 163 Q624 175 620 288','M655 162 Q634 181 632 289',
      'M475 334 Q493 335 496 349','M499 335 Q510 337 510 350',
      'M541 334 Q522 337 521 348','M395 382 Q412 384 413 407',
      'M436 381 Q425 384 424 403','M458 381 Q441 383 439 400'
    ].map((d,i)=>`<path class="bf-current" d="${d}" stroke-width="${[1.3,2.4,1.8,1][i%4]}"
      style="animation-duration:${.59+(i%5)*.09}s;animation-delay:-${i*.23}s"/>`).join('');
    const spray=Array.from({length:19},(_,i)=>{
      const x=526+i*6,y=293+Math.sin(i*1.1)*3;
      return `<circle class="bf-drop" cx="${x}" cy="${y}" r="${.85+i%3*.42}"
        style="--dx:${i%2?-6:6}px;--dy:-${5+(i*7)%12}px;animation-delay:-${i*.31}s;animation-duration:${.64+(i%4)*.11}s"/>`;
    }).join('');
    const rings=[[560,303,28],[620,302,18],[513,354,20],[411,419,25],[308,469,19],[383,506,17],[229,538,13]].map(([x,y,r],i)=>
      `<ellipse class="bf-ripple" cx="${x}" cy="${y}" rx="${r}" ry="${r*.14}" style="animation-delay:-${i*.83}s"/>`).join('');
    return `<g stroke="#edffff" fill="none" stroke-linecap="round">${trails}${rings}</g><g fill="#fff">${spray}</g>`;
  }

  function cave(){
    // Match the native image and its centered cover crop, including on 4:3 tablets.
    const falls=[115,127,137,253,261,274,284,299,320,333,347,357,367,382,392,406,415,426,438,445].map((x,i)=>{
      const y=x<150?387:x<300?540:560;
      const top=x<150?0:x<300?53:x-260;
      return `<path d="M${x} ${top}q${i%2?7:-5} 120 2 ${y-top}" stroke-width="${[1.4,2.1,3.8,1.8][i%4]}"
        style="animation-duration:${.63+i%6*.09}s;animation-delay:-${i*.13}s"/>`;
    }).join('');
    const foam=Array.from({length:18},(_,i)=>
      `<circle class="bf-drop" cx="${315+i*10}" cy="${574-i*1.1}" r="${1.4+i%3*.7}"
        style="--dx:${i%2?14:-9}px;--dy:-${8+(i*7)%23}px;animation-delay:-${i*.27}s;animation-duration:${.58+i%4*.11}s"/>`
    ).join('');
    const drips=[[985,132,315,3.1],[1074,212,337,3.8],[929,201,300,4.2]].map(([x,y,end,period],i)=>
      `<g transform="translate(${x} ${y})" style="--fall:${end-y}px;--cycle:${period}s;--phase:-${i*1.22+.42}s">
        <g class="bc-bead">
          <path d="M0-10C-2-4-5 0-5 4a5 5 0 0 0 10 0Q5 0 0-10" fill="#6fe7ff" fill-opacity=".72" stroke="#dcffff" stroke-width="1.3"/>
          <ellipse cx="-2" cy="3" rx="1.3" ry="2.6" fill="white"/>
        </g>
        <g transform="translate(0 ${end-y})" fill="none" stroke="#cdffff">
          <ellipse class="bc-echo" rx="43" ry="6" stroke-width="1.8"/>
          <ellipse class="bc-echo bc-inner" rx="28" ry="4" stroke-width="2.2"/>
        </g>
      </g>`
    ).join('');
    const spray=Array.from({length:18},(_,i)=>{
      const side=i%2?1:-1;
      return `<circle class="bc-spray" cx="${side*(20+i%4*10)}" r="${1.4+i%4*.51}"
        style="--dx:${side*(12+(i*29)%86)}px;--dy:-${35+(i*23)%84}px;--lag:${(i%6)*.045}s"/>`;
    }).join('');
    return `<svg class="bc-cave" aria-hidden="true" focusable="false" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice">
      <g class="bc-falls" fill="none" stroke="#efffff" stroke-linecap="round">${falls}</g>
      <g fill="#efffff">${foam}</g>
      ${drips}
      <g transform="translate(1036 770)" stroke="#efffff">
        <g fill="#9befff" fill-opacity=".72" stroke-width="1.25">${spray}</g>
        <clipPath id="bc-waterline"><path d="M-218-54H-31V-7H31V-54H218V54H-218Z"/></clipPath>
        <g fill="none" stroke-width="2" clip-path="url(#bc-waterline)">
          ${[0,.34,.82].map(t=>`<ellipse class="bc-wave" rx="191" ry="45" style="--lag:${t}s"/>`).join('')}
        </g>
      </g>
    </svg>`;
  }

  // Three perches for each butterfly, away from the doors and possible key spots.
  const routes=[
    [[305,275],[174,310],[391,302]],
    [[715,224],[627,145],[783,151]],
    [[513,139],[359,149],[436,237]],
    [[838,327],[559,350],[692,313]]
  ];
  function butterflies(){
    const wing=`<path fill="url(#bf-gold)" stroke="#fff9af" stroke-width="1.5"
      d="M0 1C-5-3-7-17-20-19C-25-20-24-6-15-1C-26 5-15 17-8 12Q-2 9 0 1Z"/>
      <path d="M-1 1Q-6-5-18-14M-1 1Q-6 2-13 9M-2 0L-14-1" stroke="#fff9c1" fill="none" stroke-width="1.2"/>
      <circle cx="-19" cy="-10" r="1.8" fill="#fffde1"/><circle cx="-14" cy="5" r="1.2" fill="#fffde1"/>`;
    return `<defs>
      <radialGradient id="bf-light"><stop stop-color="#fffab4"/><stop offset=".48" stop-color="#ffce39" stop-opacity=".59"/><stop offset="1" stop-color="#ffbf18" stop-opacity="0"/></radialGradient>
      <linearGradient id="bf-gold" x2="0.8" y2="0.6"><stop stop-color="#fffef2"/><stop offset=".55" stop-color="#fff329"/><stop offset="1" stop-color="#ffc21b"/></linearGradient>
      <g id="bf-wing">${wing}</g></defs>`+
      [[.70,-18,9],[.96,27,12],[.62,22,10],[.72,-31,14]].map(([s,a,t],i)=>
      `<g class="bf-flyer" transform="translate(${routes[i][0].join(' ')})"><g transform="scale(${s})">
        <g class="bf-glide" style="--flight:${t}s;animation-direction:${i%2?'reverse':'normal'};animation-delay:-${i*1.3}s">
          <g transform="rotate(${a})" style="--beat:${.29+i*.045}s">
            <circle r="59" opacity="0" class="bf-aura" fill="url(#bf-light)"/>
            <circle r="37" fill="url(#bf-light)"/>
            <g class="bf-flap"><use href="#bf-wing"/><use href="#bf-wing" transform="scale(-1 1)"/></g>
            <path d="M0-5Q-1-11-6-12M0-5Q1-11 6-12" fill="none" stroke="#fff1a4" stroke-width="1.3"/>
            <ellipse cy="2" rx="1.65" ry="9" fill="#fffad0" stroke="#ab5f0d" stroke-width=".75"/>
          </g>
          <circle class="bf-touch" data-scale="${s}" r="32" role="button" tabindex="0"
            aria-label="Fes volar la papallona ${i+1}"/>
        </g>
      </g></g>`).join('');
  }

  const details=`<g class="bf-details"><g aria-hidden="true">${water()}</g>
    <g class="bf-trails" aria-hidden="true"></g>${butterflies()}</g>`;
  function bindFlights(svg){
    const glow=svg.querySelector('.bf-trails');
    svg.querySelectorAll('.bf-touch').forEach((touch,i)=>{
      const flyer=touch.closest('.bf-flyer');
      const route=routes[i];
      let perch=0,flight,aura,trail;
      function fly(){
        // If tapped again in flight, start from the current rendered position.
        const local=svg.getScreenCTM().inverse();
        const from=local.multiply(flyer.getScreenCTM());
        const center=local.multiply(touch.getScreenCTM());
        flight?.cancel();aura?.cancel();trail?.remove();
        perch=(perch+1)%route.length;
        const [x,y]=route[perch];
        flyer.setAttribute('transform',`translate(${x} ${y})`);
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
        const distance=Math.hypot(x-from.e,y-from.f);
        const duration=650+Math.min(650,distance*2.7);
        const bend=i===3?19:Math.min(from.f,y)<170?35:-32;
        const point=u=>{
          const t=1-(1-u)*(1-u);
          return [from.e+(x-from.e)*t,from.f+(y-from.f)*t+bend*Math.sin(t*Math.PI)];
        };
        const frames=Array.from({length:25},(_,j)=>{
          const [px,py]=point(j/24);
          return {transform:`translate(${px}px,${py}px)`};
        });
        flight=flyer.animate(frames,{duration});
        aura=touch.parentNode.querySelector('.bf-aura').animate(
          [{opacity:.8},{opacity:.55,offset:.7},{opacity:0}],{duration:duration+400});
        // Luminous motes follow the same arc, with a slight drift off the wings.
        trail=document.createElementNS(svg.namespaceURI,'g');
        glow.append(trail);
        const dust=trail;
        const count=Math.max(9,Math.ceil(distance/12));
        for(let j=0;j<count;j++){
          const t=1-Math.sqrt(1-j/count);
          const [px,py]=point(t);
          const cx=px+center.e-from.e,cy=py+center.f-from.f+Math.sin(j*2.4)*6;
          const mote=document.createElementNS(svg.namespaceURI,'g');
          mote.setAttribute('transform',`translate(${cx} ${cy}) scale(${j%3===0?1:.6})`);
          mote.innerHTML='<circle r="17" fill="url(#bf-light)"/><path fill="#fffddd" d="M0-8L2-2L7 0L2 2L0 8L-2 2L-7 0L-2-2Z"/>';
          dust.append(mote);
          const anim=mote.animate([{opacity:0},{opacity:1,offset:.13},{opacity:0}],
            {delay:duration*t,duration:670,fill:'both'});
          if(j===count-1)anim.onfinish=()=>{dust.remove();if(trail===dust)trail=null};
        }
      }
      touch.addEventListener('click',fly);
      touch.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)fly()}
      });
    });
  }
  // Read the expedition's preference without changing it. The window toggle is tab-local.
  let audio,quiet,active=false,suspended=false;
  // Match each halo, with a finger-sized minimum even when the picture shrinks.
  // Keep the entire key and its hit area inside the visible part of the landscape.
  let resize;
  function fitStage(){
    resize?.disconnect();resize=null;
    const svg=app.querySelector('.bib-forest-hit-layer');
    if(!svg)return;
    const key=svg.querySelector('.bib-forest-key-g');
    const spot=key?.querySelector('rect').getBBox();
    bindFlights(svg);
    function fit(){
      const w=svg.clientWidth,h=svg.clientHeight;
      if(!w||!h)return;
      const scale=Math.max(w/1024,h/576);
      for(const dot of svg.querySelectorAll('circle[data-bib-forest]')){
        dot.setAttribute('r',Math.max(12,22.5/scale));
      }
      for(const touch of svg.querySelectorAll('.bf-touch')){
        touch.setAttribute('r',Math.max(30,25/(scale*Number(touch.dataset.scale))));
      }
      if(!key)return;
      const dx=(1024-w/scale)/2+4,dy=(576-h/scale)/2+4;
      const x=Math.min(1024-dx-spot.width,Math.max(dx,spot.x));
      const y=Math.min(576-dy-spot.height,Math.max(dy,spot.y));
      key.setAttribute('transform',`translate(${x-spot.x} ${y-spot.y})`);
    }
    fit();
    resize=new ResizeObserver(fit);resize.observe(svg);
  }
  function paint(){
    const button=app.querySelector('.bf-sound');
    if(!button)return;
    const on=!!audio&&!audio.paused;
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',on?'Silencia l’aigua':'Activa el so de l’aigua');
  }
  let inCave=false,frogCall;
  function update(entering=false){
    const audible=active&&!suspended&&!document.hidden&&!quiet;
    if(frogCall&&(!audible||!inCave)){
      frogCall.pause();
      frogCall=null;
    }
    // Only the transition into the cave can start a call. Never queue a muted call.
    if(entering&&audible){
      frogCall=new Audio('audio/mapa-expedicions/granota.mp3');
      frogCall.volume=.55;
      frogCall.play().catch(()=>{});
    }
    if(!audible){
      if(audio&&!audio.paused)audio.pause();
      paint();return;
    }
    if(!audio){
      audio=new Audio('audio/mapa-expedicions/aigua-continu.mp3');
      audio.loop=true;
      audio.volume=.12;
      audio.addEventListener('play',paint);
      audio.addEventListener('pause',paint);
    }
    if(audio.paused)audio.play().catch(paint);
    paint();
  }
  function sync(){
    const entering=state.place==='bibForestWater'&&!inCave;
    inCave=state.place==='bibForestWater';
    const next=state.place==='libraryForest'||inCave;
    if(!next&&!active)return;
    active=next;fitStage();
    if(active){
      if(quiet===undefined){
        try{quiet=localStorage.getItem('nostre-grans-expedicions-so-v1')==='off'}catch{quiet=false}
      }
      const close=app.querySelector('.topbar .univers-nav-close');
      if(close&&!app.querySelector('.bf-sound')){
        const button=document.createElement('button');
        button.type='button';button.className='pill bf-sound';button.innerHTML=SOUND_ICON;
        button.addEventListener('click',()=>{quiet=!!audio&&!audio.paused;update()});
        close.before(button);
      }
    }
    update(entering);
  }
  document.addEventListener('visibilitychange',()=>{if(active)update()});
  window.addEventListener('pagehide',()=>{suspended=true;update()});
  window.addEventListener('pageshow',()=>{suspended=false;if(active)update()});
  return {details,cave,sync};
})();
