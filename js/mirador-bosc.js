'use strict';
// El Mirador Màgic. El visor i les fotografies comparteixen el mateix llenç.
// L’àlbum viu només en aquesta pestanya. No llegim ni escrivim la partida antiga.
(() => {
  const title = 'EL MIRADOR MÀGIC';
  const base = 'imagenes/mirador-bosc/mirador-';
  const fox = 'imagenes/personatges/personatge-guineu.webp';
  const levels = ['EXPLORADORA','OBSERVADORA','INVESTIGADORA','FOTÒGRAFA MÀGICA'];
  const weather = [['sun','☀️','SOL'],['rain','🌧️','PLUJA'],['wind','🍃','VENT'],['cold','❄️','FRED'],['night','🌙','NIT']];
  const targets = {
    frog:[814,573,'LA GRANOTA'], hedgehog:[290,590,'L’ERIÇÓ'],
    nest:[747,164,'EL NIU'], flower:[306,278,'LA PLANTA'], sky:[361,206,'EL CEL'],
    pond:[967,389,'L’ESTANY'], cave:[160,412,'LA COVA']
  };
  // Coordenades en un paisatge de 1280 × 720. Cada repte té una pista i una condició fotogràfica.
  const tasks = [
    ['frog','FES UNA FOTO A LA GRANOTA','TOCA LA GRANOTA DAMUNT EL NENÚFAR I DESPRÉS LA CÀMERA.',()=>true],
    ['hedgehog','ON ÉS L’ERIÇÓ?','MIRA EL CAMÍ, DEVORA ELS BOLETS.',()=>true],
    ['nest','FOTOGRAFIA EL NIU','CERCA EL NIU A LA BRANCA DE L’ARBRE GROS.',()=>true],
    ['frog','LA GRANOTA FA BOTS!','TOCA LA GRANOTA I FES LA FOTO MENTRE BOTA.',()=>jumping()],
    ['hedgehog','UN ERIÇÓ FET UNA BOLLA','TOCA L’ERIÇÓ PERQUÈ S’AMAGUI.',()=>world.ball],
    ['nest','ELS POLLETS HAN NASCUT!','TOCA EL NIU DUES VEGADES PER OBRIR ELS OUS.',()=>world.eggs===2],
    ['flower','UNA PAPALLONA ENTRE LES FLORS','FES PLOURE, ATURA LA PLUJA I ENCÉN EL SOL. TOCA LES FLORS.',()=>butterflies()],
    ['pond','NEVA DAMUNT L’ESTANY!','ENCÉN EL FRED I LA PLUJA. TOCA L’AIGUA DE LA CASCADA.',()=>snow()],
    ['cave','LLUMETES DINS LA COVA','FES QUE SIGUI DE NIT I TOCA LA COVA.',()=>world.night && world.lights],
    ['sky','UN ARC DE SANT MARTÍ','ENCÉN EL SOL I LA PLUJA SENSE FRED. TOCA ELS COLORS.',()=>bow()],
    ['nest','L’OCELL VOLA DAMUNT EL NIU','FES BUFAR EL VENT DE DIA I ENFOCA EL NIU.',()=>flying()],
    ['frog','UNA GRANOTA QUE BOTA SOTA LA NEU','AMB FRED I PLUJA, TOCA LA GRANOTA I FES LA FOTO.',()=>snow() && jumping()]
  ];
  const images = {};
  const assets = {
    day:'bosc-hub', night:'bosc-hub-nit', frog:'granota', pad:'nenufar', hedgehog:'erico',
    ball:'erico-bolla', eggs:'niu-ous', hatch:'niu-eclosio', chicks:'niu-pollets',
    bird:'ocell-volant', small:'planta-petita', buds:'planta-capolls', flower:'planta-florida',
    blue:'papallona-blava', orange:'papallona-taronja', bug:'cuca-llum', leaf:'fulla-amagatall',
    fish:'peix', moth:'arna', rosset:null
  };
  let loaded;
  function preload(){
    if(!loaded) loaded=Promise.all(Object.entries(assets).map(([id,name])=>{
      const img=images[id]=new Image();
      img.src=name?base+name+'.webp':fox;
      return img.decode();
    }));
    return loaded;
  }

  const secrets=[
    ['hedgehog','EN ROSSET AMB UN CAPELL DE FULLA','FES BUFAR EL VENT I TOCA L’ERIÇÓ. QUI S’AMAGA DARRERE ELL?',()=>world.wind && world.ball],
    ['flower','L’ARNA DE LA NIT','ENCÉN LA NIT I FOTOGRAFIA L’ARNA DEVORA LA PLANTA.',()=>world.night],
    ['pond','EL PEIX DE L’ARC DE SANT MARTÍ','MESCLA SOL I PLUJA SENSE FRED. TOCA L’ESTANY I FES LA FOTO!',()=>bow() && clock<world.fishUntil]
  ];
  const secretPhotos=new Map();
  const album = new Map();
  const free = [];
  let page='menu', previousPage, inspect, task=0, world, focus, hint='', result, credited=false;
  let clock=0, frame=0, field, ctx, sound=false, soundscape, effect, ready=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photoCount=()=>album.size+free.length+secretPhotos.size;
  const snow=()=>world.rain && world.cold;
  const bow=()=>world.sun && world.rain && !world.cold;
  const butterflies=()=>world.wet && world.sun && !world.cold && !world.rain;
  const flying=()=>world.wind && !world.night;
  const jumping=()=>clock<world.jumpUntil;
  function stopAudio(){
    soundscape?.pause(); effect?.pause();
    soundscape=effect=null;
  }
  function play(name,background=false){
    if(!sound || document.hidden) return;
    const audio=new Audio('audio/mapa-expedicions/'+name+'.mp3');
    audio.loop=background;
    audio.volume=background ? .2 : .48;
    if(background){soundscape?.pause();soundscape=audio}
    else {effect?.pause();effect=audio}
    audio.play().catch(()=>{});
  }
  function stop(){
    cancelAnimationFrame(frame);
    stopAudio();
    field=null;
  }
  const button=(id,label,cls='')=>`<button type="button" class="${cls}" data-action="mmg-${id}">${label}</button>`;
  function prep(){
    preload().catch(()=>{loaded=null});
    return access02Scene(title,'torre',
      `<div class="mmg-cover"><img src="${base}bosc-hub.webp" alt=""><span>📷</span></div>`,
      'CANVIA EL TEMPS, TOCA ELS ANIMALS I FES FOTOS DEL BOSC!', 'mb-prep-begin','mb-exit-tower');
  }
  const stars=n=>Array.from({length:3},(_,i)=>`<span class="${album.has(n*3+i)?'lit':''}">★</span>`).join('');
  function menu(){
    const choices=levels.map((name,n)=>button('level-'+n,
      `<img src="${base}${['erico','niu-pollets','papallona-blava','cuca-llum'][n]}.webp" alt="">
       <small>NIVELL ${n+1}</small>${name}<div class="mmg-stars">${stars(n)}</div>`,'mmg-level')).join('');
    return `<section class="mmg-panel">${universVidreCloseBtn('mb-exit-tower')}${universVidreHeading(title)}
      <div class="mmg-levels">${choices}</div>
      ${universNavGuide('TRIA UN NIVELL O EXPLORA EL BOSC AL TEU AIRE!')}
      <div class="mmg-row">${button('free','JOC LLIURE','gold')}${button('album','EL MEU ÀLBUM · '+photoCount())}</div></section>`;
  }
  function secretHint(){
    const clue=secrets.find((s,i)=>!secretPhotos.has(i));
    return clue?'FOTO SECRETA · '+clue[2]:'JA TENS LES TRES FOTOS SECRETES! ARA FES LES TEVES.';
  }
  function start(n){
    task=n;focus=null;hint='';result=null;clock=0;
    world={sun:false,rain:false,cold:false,wind:false,night:false,wet:false,lights:false,ball:false,eggs:0,jumpUntil:0,fishUntil:0};
    show('field');
  }
  function show(next){page=next;render()}
  function fieldHtml(){
    const mission=tasks[task];
    return `<div class="mmg-game">
      <div class="mmg-bar">
        ${button('menu','‹ MENÚ')}
        <div class="mmg-prompt"><img src="${fox}" alt=""><div><small>${mission?'NIVELL '+(1+Math.floor(task/3))+'   ·   FOTO '+(1+task%3)+'/3':'JOC LLIURE'}</small>
        ${mission?mission[1]:'QUÈ VOLS FOTOGRAFIAR?'}</div></div>
        ${button('hint','PISTA') }${button('album','ÀLBUM')}
      </div>
      <div class="mmg-view">
        <canvas width="1280" height="720" aria-label="El bosc. Toca un animal o un indret per enfocar-lo."></canvas>
        <div class="mmg-focus" hidden></div>
        <div class="mmg-note" role="status">PREPARAM EL BOSC…</div>
      </div>
      <div class="mmg-tools">
        ${weather.map(([id,icon,name])=>`<button data-action="mmg-${id}" aria-pressed="${world[id]}"><span>${icon}</span>${name}</button>`).join('')}
        ${button('sound',sound?'🔊 SO':'🔇 SO')}
        ${button('snap','📷 FOTO','gold')}
      </div></div>`;
  }
  function albumHtml(){
    const tiles=tasks.map((t,i)=>album.has(i)?thumb(album.get(i),i):`<div class="mmg-blank">☆ ${i+1}</div>`).join('');
    const badges=secrets.map((s,i)=>secretPhotos.has(i)?thumb(secretPhotos.get(i),24+i):button('secret-'+i,'✦  ?','mmg-mystery')).join('');
    return `<section class="mmg-panel mmg-album">${universVidreCloseBtn('mmg-return')}
      ${universVidreHeading('EL MEU ÀLBUM')}<p>${album.size} / 12 REPTES · LES FOTOS DUREN FINS QUE RECARREGUIS O TANQUIS LA PÀGINA.</p>
      <div class="mmg-scroll"><div class="mmg-grid">${tiles}</div>
      <h3>FOTOS SECRETES · ${secretPhotos.size} / 3</h3><div class="mmg-grid secrets">${badges}</div>
      ${free.length?`<h3>JOC LLIURE · DARRERES 12 FOTOS</h3><div class="mmg-grid">${free.map((p,i)=>thumb(p,12+i)).join('')}</div>`:''}</div></section>`;
  }
  function thumb(p,n){return button('pic-'+n,`<img src="${p.url}" alt="${p.label}">`,'mmg-thumb')}
  function printHtml(){
    const p=page==='inspect'?inspect:result;
    const last=task%3===2;
    const actions=page==='inspect'?'':button('again','UNA ALTRA FOTO')+(task<0?button('album','ÀLBUM','gold'):button('next',last?(task===11?'EL MEU ÀLBUM':'SEGÜENT NIVELL'):'SEGÜENT REPTE','gold'));
    return `<section class="mmg-panel mmg-print">${universVidreCloseBtn(page==='inspect'?'mmg-gallery':'mmg-menu')}
      <h2>${page==='inspect'?'EL MEU ÀLBUM':p.secret?'FOTO SECRETA!':task>=0 && last?'NIVELL SUPERAT!':'QUINA FOTO!'}</h2>
      <figure><img src="${p.url}" alt=""><figcaption>${p.label}</figcaption></figure>
      <div class="mmg-row">${actions}</div></section>`;
  }
  function hub(){
    const content=page==='menu'?menu():page==='field'?fieldHtml():page==='album'?albumHtml():printHtml();
    return `<div class="mmg" style="background-image:linear-gradient(#21133766,#21133788),url('${IMG('torre')}')">${content}</div>`;
  }

  // El visor se superpone al lienzo. Nunca se imprime en la fotografía.
  function rect(id){
    const [x,y]=targets[id];
    const w=id==='sky'?650:id==='cave'?356:448,h=w*.75;
    return [Math.max(0,Math.min(1280-w,x-w/2)),Math.max(0,Math.min(720-h,y-h/2)),w,h];
  }
  function guide(message){
    hint=message;
    app.querySelector('.mmg-mark')?.remove();
    const el=app.querySelector('.mmg-note');
    if(el){el.textContent=message;el.hidden=!message}
  }
  function giveHint(){
    guide(tasks[task]?.[2] || secretHint());
    const target=tasks[task]?.[0] || secrets.find((s,i)=>!secretPhotos.has(i))?.[0];
    if(!target || !field)return;
    const [x,y]=targets[target];
    const mark=document.createElement('span');
    mark.className='mmg-mark';
    mark.style.left=x/12.8+'%';
    mark.style.top=Math.min(84,y/7.2)+'%';
    field.parentElement.append(mark);
  }
  function frameTarget(){
    const el=app.querySelector('.mmg-focus');
    el.hidden=!focus;
    if(focus){
      const [x,y,w,h]=rect(focus);
      Object.assign(el.style,{left:x/12.8+'%',top:y/7.2+'%',width:w/12.8+'%',height:h/7.2+'%'});
    }
  }
  function splash(x,y,t){
    ctx.save();ctx.strokeStyle='#e3ffff';ctx.lineWidth=3;
    for(let i=0;i<3;i++){
      const p=(t*.63+i/3)%1;
      ctx.globalAlpha=.72*(1-p);
      ctx.beginPath();ctx.ellipse(x,y,18+p*115,4+p*21,0,0,2*Math.PI);ctx.stroke();
    }
    ctx.restore();
  }
  function sprite(id,x,y,width,angle=0){
    const a=images[id],h=width*a.naturalHeight/a.naturalWidth;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.drawImage(a,-width/2,-h/2,width,h);ctx.restore();
  }
  function glow(x,y,r,color){
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);gradient.addColorStop(1,'#ffec8100');
    ctx.fillStyle=gradient;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function draw(){
    const t=reduced?0:clock, sin=Math.sin;
    ctx.drawImage(world.night?images.night:images.day,0,0,1280,720);
    if(world.cold || world.rain){
      ctx.fillStyle=world.cold?'#baeaff44':'#29336644';ctx.fillRect(0,0,1280,720);
    }
    if(world.sun)glow(1165,52,450,'#fff7bdee');
    if(bow()){
      ctx.save();ctx.globalAlpha=.83;ctx.lineWidth=12;
      ['#f74b61','#ff9039','#ffe462','#6fec91','#71dfff','#7675ff','#e689ff'].forEach((color,i)=>{
        ctx.strokeStyle=color;ctx.beginPath();ctx.arc(362,312,246-i*11,Math.PI,2*Math.PI);ctx.stroke();
      });
      ctx.restore();
      glow(145,305,65,'#fffacd');glow(573,305,65,'#fffacd');
    }
    const turn=world.wind ? .18*sin(t*4):0;
    sprite(world.wet?(world.sun?'flower':'buds'):'small',270,298,148,turn);
    if(butterflies()){
      sprite('blue',213+26*sin(t*2),222+20*sin(t*3),88,.2*sin(t*4));
      sprite('orange',335+18*sin(t*2.7),243+21*sin(t*2.5),72,.3*sin(t*4));
    }
    if(world.night)sprite('moth',367+30*sin(t),274+32*sin(t*1.6),105,turn);
    if(world.night && world.lights){
      for(let i=0;i<9;i++){
        const x=161+104*sin(t*.8+i*2.3),y=432+64*sin(t*1.15+i*4);
        glow(x,y,31+7*sin(t*2+i),'#fffca4');sprite('bug',x,y,i===0?74:33,.3*sin(t+i));
      }
    }
    sprite(['eggs','hatch','chicks'][world.eggs],799,173,224);
    if(flying())sprite('bird',691+85*sin(t*2),83+16*sin(t*4),120,.18*sin(t*3));
    if(world.cold){
      ctx.fillStyle='#cdf6ff9a';ctx.beginPath();ctx.ellipse(978,419,155,42,-.08,0,Math.PI*2);ctx.fill();
    } else splash(967,417,t);
    if(clock<world.fishUntil){
      const arc=Math.abs(sin(t*2.7));
      if(bow()){
        glow(960,345,112,'#ffe273');
        ctx.save();ctx.globalAlpha=.78;ctx.lineWidth=7;
        ['#ff5157','#ffab49','#fff173','#68e4a5','#86adff','#c081ff'].forEach((color,i)=>{
          ctx.strokeStyle=color;ctx.beginPath();ctx.arc(967,392,142-i*6,Math.PI,Math.PI*2);ctx.stroke();
        });
        ctx.restore();
      }
      sprite('fish',981+38*sin(t*4),404-107*arc,120,.35*sin(t*6));
    }
    if(task<0 && world.ball && world.wind){
      sprite('rosset',400,532+6*sin(3*t),191);
      sprite('leaf',424,435+6*sin(3*t),81,1.3+turn);
    }
    sprite(world.ball?'ball':'hedgehog',290,577,world.ball?138:183,world.ball ? .10*sin(t*4):0);
    splash(824,645,t);
    sprite('pad',822,638,206);
    const jump=jumping()?(reduced?94:111*Math.abs(sin(t*3.1))):0;
    sprite('frog',780,540-jump+3*sin(t*3),214,jump*.001);
    if(world.wind){
      for(let i=0;i<12;i++){
        sprite('leaf',(i*367+240*t)%1430-70,55+(i*137)%602+42*sin(t*2+i),24+i*2,t*3+i);
      }
    }
    if(world.rain){
      ctx.fillStyle='white';ctx.strokeStyle='#d5efffbb';ctx.lineWidth=2;ctx.beginPath();
      for(let i=0;i<154;i++){
        const x=(i*173.7+t*(world.wind?330:20))%1320-20;
        const y=(i*271.3+t*(snow()?82+i%49:580))%750-15;
        if(snow()){ctx.moveTo(x,y);ctx.arc(x,y,2+i%4,0,Math.PI*2)}
        else {ctx.moveTo(x,y);ctx.lineTo(x+(world.wind?11:1),y+18)}
      }
      if(snow())ctx.fill();else ctx.stroke();
    }
  }
  function targetAt(x,y){
    if(jumping() && x>710 && x<907 && y>365)return 'frog';
    if(x>583 && x<1000 && y<285)return 'nest';
    if(y>=305 && y<500 && x>900)return 'pond';
    if(x>620 && y>421)return 'frog';
    if(x<536 && y>490)return 'hedgehog';
    if(x<283 && y>345)return 'cave';
    if(x<440 && y>188 && (!bow() || (x>204 && x<367 && y>228)))return 'flower';
    if(x>945 && y>220)return 'pond';
    return 'sky';
  }
  function touch(e){
    if(!ready)return;
    const box=field.getBoundingClientRect();
    const x=(e.clientX-box.x)*1280/box.width,y=(e.clientY-box.y)*720/box.height;
    focus=targetAt(x,y);
    let note='';
    switch(focus){
      case 'frog':if(task!==0)world.jumpUntil=clock+8;play('granota');break;
      case 'hedgehog':if(task!==1)world.ball=!world.ball;play('punxet');break;
      case 'nest':if(task!==2)world.eggs=Math.min(2,world.eggs+1);play(world.eggs===2?'pollets':'ocell');break;
      case 'cave':world.lights=true;if(!world.night)note='TORNA DE NIT I VEURÀS QUI HI VIU!';break;
      case 'pond':world.fishUntil=clock+5;play('aigua');break;
      case 'flower':play('papallona');if(!world.wet)note='AQUESTA PLANTA TÉ SET!';break;
    }
    frameTarget();draw();
    guide(task<0?(secrets.some(([id,,,test])=>focus===id && test())?'FOTO SECRETA! PITJA FOTO!':note):(tasks[task][0]===focus && tasks[task][3]()?'ARA! PITJA FOTO!':note));
  }
  function setWeather(id){
    world[id]=!world[id];
    if(world.sun && id==='sun')world.night=false;
    if(world.night && id==='night')world.sun=false;
    if(world.rain && !world.cold)world.wet=true;
    for(const [key] of weather)app.querySelector('[data-action="mmg-'+key+'"]').setAttribute('aria-pressed',String(world[key]));
    if(id==='rain' && world.rain)play('regar');
    if(id==='wind' && flying())play('ocell');
    guide(snow()?'NEVA!':bow()?'MIRA QUINS COLORS!':butterflies()?'HAN VENGUT LES PAPALLONES!':'');
    draw();
  }
  function snap(){
    if(!ready)return;
    const goal=tasks[task];
    if(goal && (!focus || focus!==goal[0] || !goal[3]())){
      giveHint();
      return;
    }
    const camera=document.createElement('canvas');
    const [x,y,w,h]=focus?rect(focus):[0,0,1280,720];
    camera.width=focus?600:896;camera.height=focus?450:504;
    camera.getContext('2d').drawImage(field,x,y,w,h,0,0,camera.width,camera.height);
    const secret=secrets.findIndex(([id,,,test])=>focus===id && test());
    result={url:camera.toDataURL('image/jpeg',.9),label:goal?(task<3?targets[focus][2]:goal[1]):focus?targets[focus][2]:'EL BOSC MÀGIC'};
    if(goal){
      album.set(task,result);
      if(!credited && album.size===4 && typeof activitatCompleta==='function'){
        credited=true;
        activitatCompleta('mirador-bosc',{sessionId:activitatsSessionId()});
      }
    } else if(secret>=0){
      const index=secret;
      result.label=secrets[index][1];
      result.secret=true;
      secretPhotos.set(index,result);
    } else {
      free.unshift(result);
      if(free.length>12)free.pop();
    }
    show('result');
  }
  function bind(){
    stop();
    field=app.querySelector('.mmg-view canvas');
    if(!field)return;
    const canvas=field;
    ready=false;
    ctx=field.getContext('2d');
    field.addEventListener('click',touch);
    preload().then(()=>{
      if(field!==canvas)return;
      ready=true;frameTarget();draw();guide(hint || (!focus && task===0?'TOCA LA GRANOTA PER ENFOCAR-LA.':task<0 && !focus?'TOCA EL BOSC I FES FOTOS. PITJA PISTA PER DESCOBRIR SECRETS!':''));
      play('bosc',true);
      let prev=performance.now();
      function tick(now){
        if(field!==canvas || !canvas.isConnected){stop();return}
        if(now-prev>=(reduced?160:32)){
          const before=jumping(), fish=clock<world.fishUntil;
          clock+=Math.min(.2,(now-prev)/1000);prev=now;
          if(before && !jumping() && focus==='frog' && [3,11].includes(task))guide('TOCA LA GRANOTA PER FER-LA BOTAR!');
          if(fish && clock>=world.fishUntil && task<0 && focus==='pond' && bow())guide('TOCA L’ESTANY PER VEURE EL PEIX!');
          draw();
        }
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    }).catch(()=>{loaded=null;if(canvas===field)guide('NO S’HA POGUT CARREGAR EL BOSC. TORNA AL MENÚ I PROVA-HO DE NOU.')});
  }
  window.addEventListener('pagehide',stopAudio);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopAudio();
    else if(field && ready)play('bosc',true);
  });
  SCENES.miradorBoscPrep=prep;
  SCENES.miradorBoscHub=hub;
  const oldHotspot=hotspot, oldRender=render,oldAction=action;
  hotspot=function(id){
    if(state.place==='tower' && id==='nest')return go('miradorBoscPrep');
    return oldHotspot(id);
  };
  render=function(){
    oldRender();
    if(state.place==='miradorBoscHub')bind();
    else if(field)stop();
  };
  action=function(id){
    if(id==='mb-prep-begin'){page='menu';return go('miradorBoscHub')}
    if(id==='mb-exit-tower')return leaveTo('tower');
    if(typeof id!=='string' || !id.startsWith('mmg-'))return oldAction(id);
    const key=id.slice(4);
    if(key.startsWith('level-')){
      const first=Number(key.slice(6))*3;
      return start([first,first+1,first+2].find(i=>!album.has(i)) ?? first);
    }
    if(key.startsWith('secret-')){
      start(-1);
      guide('FOTO SECRETA · '+secrets[Number(key.slice(7))][2]);
      return;
    }
    if(key.startsWith('pic-')){
      const n=Number(key.slice(4));
      inspect=n<12?album.get(n):n<24?free[n-12]:secretPhotos.get(n-24);return show('inspect');
    }
    switch(key){
      case 'menu':return show('menu');
      case 'free':return start(-1);
      case 'hint':return giveHint();
      case 'sound':
        sound=!sound;
        app.querySelector('[data-action="mmg-sound"]').textContent=sound?'🔊 SO':'🔇 SO';
        if(sound)play('bosc',true);else stopAudio();return;
      case 'album':previousPage=page;return show('album');
      case 'gallery':return show('album');
      case 'return':return show(previousPage);
      case 'again':hint='';return show('field');
      case 'next':
        if(task===11){previousPage='menu';return show('album')}
        return start(task+1);
      case 'snap':return snap();
      default:if(ready && weather.some(([id])=>id===key))setWeather(key);
    }
  };
})();
