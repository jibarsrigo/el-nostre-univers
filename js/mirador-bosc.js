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
  const hintRadius = 30;
  const tau = Math.PI * 2;
  // Boca, amplada, peu i desplaçament horitzontal de cada caiguda.
  const waterfalls = {
    day: [[1080,217,96,346,-48,32], [1185,249,42,343,-35,15]],
    night: [[1080,217,96,346,-48,32], [1185,249,42,343,-35,15]],
    deep: [[1049,78,109,137,-34,24], [995,145,124,249,-53,37], [1131,160,40,246,-54,16]]
  };
  const pondFish = [
    {x:645,y:503,travel:335,depth:43,size:130,phase:.1,speed:.48,tint:'none'},
    {x:818,y:573,travel:284,depth:29,size:93,phase:2.5,speed:.43,tint:'hue-rotate(308deg) saturate(.72)'},
    {x:594,y:405,travel:221,depth:23,size:72,phase:3.5,speed:.55,tint:'hue-rotate(26deg) saturate(.72)'}
  ];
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
    day:'bosc-hub', night:'bosc-hub-nit', deep:'estany-submari', frog:'granota', pad:'nenufar', hedgehog:'erico',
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
  let page='menu', previousPage, inspect, task=0, world, focus, hint='', hintTarget, result, credited=false;
  let clock=0, frame=0, field, ctx, sound=false, bird, effect, ready=false, nextBird=Infinity;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const photoCount=()=>album.size+free.length+secretPhotos.size;
  const snow=()=>world.rain && world.cold;
  const bow=()=>world.sun && world.rain && !world.cold;
  const butterflies=()=>world.wet && world.sun && !world.cold && !world.rain;
  const flying=()=>world.wind && !world.night;
  const jumping=()=>clock<world.jumpUntil;
  function stopAudio(){
    bird?.pause(); effect?.pause();
    bird=effect=null;
    nextBird=Infinity;
  }
  function play(name){
    if(!sound || document.hidden) return;
    const audio=new Audio('audio/mapa-expedicions/'+name+'.mp3');
    audio.volume=.48;
    effect?.pause();effect=audio;
    audio.play().catch(()=>{});
  }
  function scheduleBird(){
    nextBird=sound && !world.deep && !document.hidden ? clock+3+Math.random()*3 : Infinity;
  }
  function chirp(){
    if(document.hidden || clock<nextBird)return;
    nextBird=clock+19+Math.random()*15;
    if(bird && !bird.paused)return;
    bird=new Audio('audio/mapa-expedicions/bosc.mp3');
    bird.volume=.12;
    bird.play().catch(()=>{});
  }
  let endTrail;
  function stop(){
    endTrail?.();endTrail=null;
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
    world={sun:false,rain:false,cold:false,wind:false,night:false,deep:false,wet:false,lights:false,ball:false,eggs:0,jumpUntil:0,fishUntil:0,
      bubbles:[],pearls:[],line:[],fish:pondFish.map(fish=>({...fish,lift:0,riseUntil:0}))};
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
        ${!mission?button('dive',world.deep?'TORNAR A DALT':'SOTA L’AIGUA'):''}
        ${button('hint','PISTA') }${button('album','ÀLBUM')}
      </div>
      <div class="mmg-view">
        <canvas width="1280" height="720" aria-label="El bosc. Toca un animal o un indret per enfocar-lo."></canvas>
        <div class="mmg-focus" hidden></div>
        <div class="mmg-note" role="status">PREPARAM EL BOSC…</div>
      </div>
      <div class="mmg-tools">
        ${world.deep?'':weather.map(([id,icon,name])=>`<button data-action="mmg-${id}" aria-pressed="${world[id]}"><span>${icon}</span>${name}</button>`).join('')}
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
    hintTarget=null;
    app.querySelector('.mmg-mark')?.remove();
    const el=app.querySelector('.mmg-note');
    if(el){el.textContent=message;el.hidden=!message}
  }
  function giveHint(){
    if(world.deep && !reduced)return guide('FES UN CAMÍ LLARG PER REUNIR ELS TRES PEIXOS!');
    if(world.deep)return guide('TOCA L’AIGUA PER FER BOMBOLLES O PITJA FOTO.');
    guide(tasks[task]?.[2] || secretHint());
    const target=tasks[task]?.[0] || secrets.find((s,i)=>!secretPhotos.has(i))?.[0];
    if(!target || !field)return;
    const [x,y]=targets[target];
    const mark=document.createElement('button');
    mark.type='button';
    mark.className='mmg-mark';
    mark.setAttribute('aria-label',targets[target][2]);
    Object.assign(mark.style,{left:x/12.8+'%',top:y/7.2+'%',width:hintRadius/6.4+'%'});
    hintTarget=target;
    mark.addEventListener('click',e=>{
      // L'activació de teclat no té posició. El toc ha de quedar dins l'aro.
      if(e.detail===0)focusTarget(target);
      else touch(e);
    });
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

  function drawWaterfalls(landscape,t){
    if(reduced)return;
    const {sin,cos,min}=Math;
    const night=landscape==='night';
    ctx.save();
    ctx.lineCap='round';
    for(const [left,top,width,bottom,drift,threads] of waterfalls[landscape]){
      const span=bottom-top;
      const edge=p=>left+drift*(1-Math.exp(-4.3*p));
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(left,top+7);ctx.lineTo(left+width,top-5);
      ctx.quadraticCurveTo(left+width+drift*.88,top+span*.35,edge(1)+width+5,bottom);
      ctx.lineTo(edge(1)-4,bottom);
      ctx.quadraticCurveTo(left+drift*.85,top+span*.4,left,top+7);
      ctx.clip();
      // Mateixos fils descendents i esquitxos parabòlics que al mapa principal.
      for(let i=0;i<threads+9;i++){
        const p=(t*(.94+.23*sin(i))+i*.618+top*.013)%1;
        const end=min(1,p+.11+.12*cos(i)**2);
        const x=width*(.5+.47*sin(i*5));
        ctx.strokeStyle=night?'#cceeff':'#e3fcff';
        ctx.globalAlpha=.72*sin(Math.PI*p);
        ctx.lineWidth=1+i%4;
        ctx.beginPath();
        ctx.moveTo(edge(p)+x,top+span*p);
        ctx.lineTo(edge(end)+x,top+span*end);ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      const center=edge(1)+width*.52;
      glow(center,bottom-1,width*.34,'#ecfcff40');
      ctx.fillStyle=night?'#c8edff':'#efffff';
      for(let i=0;i<threads;i++){
        const p=(t*1.65+i*.618)%1;
        const x=center+width*.52*(.23+p)*sin(i*4);
        const y=bottom-4*p*(1-p)*min(26,width*.23)*(.35+.65*cos(i)**2);
        ctx.globalAlpha=.87*sin(Math.PI*p);
        ctx.beginPath();ctx.ellipse(x,y,1+i%3*.55,2,0,0,tau);ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function waterSurface(t){
    const {sin}=Math;
    if(!world.cold)drawWaterfalls(world.night?'night':'day',t);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(861,353);ctx.lineTo(1244,345);ctx.lineTo(1273,463);
    ctx.lineTo(1156,520);ctx.lineTo(1040,597);ctx.lineTo(1083,657);
    ctx.lineTo(884,684);ctx.lineTo(784,611);ctx.lineTo(856,540);
    ctx.lineTo(963,527);ctx.lineTo(998,464);ctx.lineTo(925,433);ctx.closePath();ctx.clip();
    ctx.lineCap='round';
    for(let i=0;i<31;i++){
      const y=355+(i*49)%325+5*sin(t*.8+i);
      const x=(world.night?1110:1042)+(i*169)%251-125+13*sin(t*.64+i);
      const width=10+i%6*5;
      ctx.strokeStyle=world.night?'#c3eeff':'#edfff1';
      ctx.globalAlpha=(world.cold?.09:.18)*(.6+.4*sin(t*1.6+i));
      ctx.lineWidth=1+(y-350)/195;
      ctx.beginPath();ctx.moveTo(x-width,y);
      ctx.quadraticCurveTo(x,y-2,x+width,y+.3);ctx.stroke();
    }
    ctx.restore();
  }

  function forestDetails(t){
    const {sin,cos}=Math;
    ctx.save();
    if(world.night){
      // Llums petites i fredes, lluny de les cuques del repte de la cova.
      for(let i=0;i<7;i++){
        const x=520+i*99+15*sin(t*.52+i),y=238+(i*113)%184+14*cos(t*.85+i);
        ctx.globalAlpha=.15+.47*(.5+.5*sin(t*1.8+i*2.7));
        glow(x,y,12,'#b3ffdb96');
        ctx.fillStyle='#cffff0';
        ctx.beginPath();ctx.arc(x,y,1.65,0,tau);ctx.fill();
      }
    }else{
      for(let i=0;i<8;i++){
        const p=(t*.09+i*.3819)%1;
        const x=(i%2?282:918)+65*sin(i*3.2+p*4.8),y=70+395*p;
        ctx.globalAlpha=.62*sin(Math.PI*p);
        ctx.fillStyle=i%3?'#ffc9e6':'#fff0c1';
        ctx.beginPath();ctx.ellipse(x,y,3.8,1.8,p*7+i,0,tau);ctx.fill();
      }
    }
    ctx.restore();
  }

  function fishPosition(fish,t){
    const {sin,cos}=Math;
    const phase=t*fish.speed+fish.phase;
    return {
      x:fish.x+sin(phase)*fish.travel,
      y:fish.y+cos(phase)*fish.depth+4*sin(phase*3)-fish.lift,
      bearing:cos(phase)
    };
  }
  // Joc lliure. Els punts del dit i la fotografia comparteixen coordenades.
  function trailControls(canvas){
    canvas.style.touchAction='none';
    const pond=world;
    let finger=null, first, moved=false, afterDrag=0;
    // Alguns navegadors descarten el primer clic després de dibuixar.
    const game=canvas.closest('.mmg-game');
    game.addEventListener('touchend',e=>{
      if(field!==canvas || afterDrag<performance.now() || !e.cancelable || e.touches.length)return;
      const btn=e.target.closest('button[data-action]');
      if(!btn)return;
      const t=e.changedTouches[0];
      afterDrag=0;
      e.preventDefault();
      if(btn.contains(document.elementFromPoint(t.clientX,t.clientY)))btn.click();
    },{passive:false});
    function local(e){
      const r=canvas.getBoundingClientRect();
      return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height};
    }
    function invite(f){
      if(f.guide)return;
      const a=fishPosition(f,clock);
      f.guide={...a,vx:a.bearing*f.travel*f.speed,vy:0,pitch:0,face:a.bearing<0?-1:1};
    }
    function bead(p){
      const line=world.line;
      const last=line.at(-1);
      if(last && Math.hypot(last.x-p.x,last.y-p.y)<19)return;
      const point={x:Math.max(66,Math.min(1214,p.x)),y:Math.max(375,Math.min(665,p.y)),at:clock};
      if(last){
        const dx=point.x-last.x;
        world.course=world.course*.79+dx;
        if(Math.abs(world.course)>34)world.sense=Math.sign(world.course);
        world.travel+=Math.hypot(point.x-last.x,point.y-last.y);
        if(!world.group && world.travel>=390){
          world.group=true;
          world.fish.forEach(invite);
        }
      }
      line.push(point);
      if(line.length>22)line.shift();
      world.pearls.push(point);
      if(world.pearls.length>48)world.pearls.shift();
      world.until=clock+(world.group?3.45:1.9);
    }
    function move(e){
      if(finger!==e.pointerId || field!==canvas)return;
      const p=local(e);
      if(!moved){
        if(Math.hypot(p.x-first.x,p.y-first.y)<14)return;
        moved=true;
        world.line=[];world.group=false;world.travel=0;world.course=0;world.sense=p.x>=first.x?1:-1;
        const dist=f=>{
          const pos=f.guide||fishPosition(f,clock);
          return Math.hypot(pos.x-first.x,pos.y-first.y);
        };
        const chosen=world.fish.reduce((a,b)=>dist(a)<dist(b)?a:b);
        world.lead=chosen;
        invite(chosen);
        bead(first);
      }
      bead(p);
    }
    function cancel(){
      finger=null;pond.line=[];pond.until=-1;pond.pearls=[];
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!ready||finger!==null||!e.isPrimary||e.button!==0)return;
      first=local(e);
      if(first.y<320)return;
      finger=e.pointerId;moved=false;
      canvas.setPointerCapture(finger);
    });
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerup',e=>{
      if(e.pointerId!==finger)return;
      move(e);finger=null;afterDrag=moved?performance.now()+550:0;
      if(!moved){releaseBubbles(first.x,first.y);draw()}
    });
    for(const type of ['lostpointercapture','pointercancel'])canvas.addEventListener(type,e=>{
      if(e.pointerId===finger)cancel();
    });
    const blur=()=>{if(document.hidden)cancel()};
    document.addEventListener('visibilitychange',blur);
    return ()=>{
      document.removeEventListener('visibilitychange',blur);
      cancel();
    };
  }
  function swimAfter(f,dt){
    const g=f.guide;
    if(!g)return;
    const home=fishPosition(f,clock);
    const following=(world.group || world.lead===f) && clock<world.until;
    const partner=following && f!==world.lead;
    const q=world.line;
    if(following && !partner)while(q.length>1 && (Math.hypot(q[0].x-g.x,q[0].y-g.y)<56 || clock-q[0].at>.52))q.shift();
    let target=following?q[0]:home;
    const last=q.at(-1);
    let direction=0;
    if(following && world.group){
      // Al final del traç deixen un espai per a la darrera bombolla.
      const cx=Math.max(203,Math.min(1077,last.x)),cy=Math.max(454,Math.min(558,last.y));
      const slot=world.fish.indexOf(f);
      const end={x:cx+world.sense*[-113,109,43][slot],y:cy+[9,53,-67][slot]};
      const phase=Math.min(1,Math.max(0,(clock-last.at-.1)/.48));
      const mix=phase*phase*(3-2*phase);
      if(partner){
        const from=world.lead.guide;
        const sign=(slot===0?-1:1)*world.sense;
        target={x:from.x+sign*130,y:from.y+(slot===2?-78:70)};
      }
      target={x:target.x*(1-mix)+end.x*mix,y:target.y*(1-mix)+(end.y+6*Math.sin(clock*3+f.phase))*mix};
      if(mix===1)direction=slot===0?world.sense:-world.sense;
    }
    const dx=target.x-g.x,dy=target.y-g.y,d=Math.hypot(dx,dy);
    const speed=Math.min(following?480:252,d*(following?6:4));
    const k=1-Math.exp(-dt*(following?10:5));
    g.vx+=((following?0:home.bearing*f.travel*f.speed)+speed*dx/(d||1)-g.vx)*k;
    g.vy+=(speed*dy/(d||1)-g.vy)*k;
    g.x=Math.max(65,Math.min(1215,g.x+g.vx*dt));
    g.y=Math.max(373,Math.min(667,g.y+g.vy*dt));
    if(direction && d<55)g.face=direction;
    else if(Math.abs(g.vx)>38)g.face=Math.sign(g.vx);
    g.bearing+=(g.face-g.bearing)*(1-Math.exp(-dt*7));
    g.pitch+=(Math.atan2(g.vy,Math.abs(g.vx)+110)*.67*g.bearing-g.pitch)*k;
    if(!following && Math.hypot(g.x-home.x,g.y-home.y)<9 && g.face*home.bearing>.24){
      const blend=Math.min(1,dt*9);
      g.pitch+=(-.16*Math.sin(clock*f.speed+f.phase)-g.pitch)*blend;
      if(Math.hypot(g.x-home.x,g.y-home.y)<6)f.guide=null;
    }
  }

  function updateFish(dt){
    world.pearls=world.pearls.filter(b=>clock-b.at<2.1);
    for(const fish of world.fish){
      const target=clock<fish.riseUntil ? fish.rise : 0;
      swimAfter(fish,dt);
      fish.lift+=(target-fish.lift)*(1-Math.exp(-(target?2.45:1.55)*dt));
    }
    world.bubbles=world.bubbles.filter(bubble=>clock-bubble.time<2.8);
  }
  function releaseBubbles(x,y){
    world.bubbles.push({x,y,time:clock});
    if(world.bubbles.length>8)world.bubbles.shift();
    if(reduced)return;
    const nearby=world.fish.map(fish=>{
      const p=fishPosition(fish,clock);
      return {fish,distance:Math.hypot((p.x-x)*.8,p.y-y),y:p.y};
    }).sort((a,b)=>a.distance-b.distance);
    for(const [i,{fish,distance,y}] of nearby.entries()){
      if(i && distance>210)continue;
      fish.rise=Math.min(Math.max(0,y+fish.lift-355),i?65:106);
      fish.riseUntil=Math.max(fish.riseUntil,clock+(i?1.45:1.85));
    }
  }
  function fishSide(fish,t,direction){
    const hinge=-fish.size*.21;
    ctx.save();
    ctx.scale(direction,1);
    ctx.save();
    ctx.beginPath();ctx.rect(hinge,-fish.size,fish.size,fish.size*2);ctx.clip();
    sprite('fish',0,0,fish.size);
    ctx.restore();
    ctx.translate(hinge,0);
    ctx.rotate(.13*Math.sin(t*13+fish.phase));
    ctx.beginPath();ctx.rect(-fish.size,-fish.size,fish.size+.65,fish.size*2);ctx.clip();
    sprite('fish',-hinge,0,fish.size);
    ctx.restore();
  }
  function swim(t){
    for(const fish of world.fish){
      const {x,y,bearing}=fish.guide||fishPosition(fish,t);
      const phase=t*fish.speed+fish.phase;
      const bank=Math.max(0,1-Math.abs(bearing)*3);
      const right=fish.guide ? Number(bearing>=0) : Math.max(0,Math.min(1,.5+bearing*4));
      const opacity=fish.guide ? .96 : fish.size<100?.77:.95;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(fish.guide?fish.guide.pitch:-.16*Math.sin(phase)-fish.lift*.0013*Math.sign(bearing));
      ctx.scale(fish.guide ? .5+.5*Math.min(1,Math.abs(bearing)*1.55) : 1-.12*bank,fish.guide ? 1-.04*bank : 1-.16*bank);
      ctx.filter=fish.tint;
      if(right>0){ctx.globalAlpha=opacity*right;fishSide(fish,t,1)}
      if(right<1){ctx.globalAlpha=opacity*(1-right);fishSide(fish,t,-1)}
      ctx.restore();
    }
  }

  function bubble(x,y,r,alpha){
    ctx.globalAlpha=alpha;
    ctx.fillStyle='#c9fff92b';
    ctx.strokeStyle='#c9fff9';
    ctx.lineWidth=Math.max(1.7,r*.13);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#f0ffff';
    ctx.beginPath();ctx.arc(x,y,r*.76,3.55,4.78);ctx.stroke();
  }

  function underwater(t){
    const {sin}=Math;
    ctx.drawImage(images.deep,0,0,1280,720);
    drawWaterfalls('deep',t);
    ctx.save();
    ctx.beginPath();ctx.rect(0,320,1280,400);ctx.clip();
    const light=ctx.createLinearGradient(0,340,0,710);
    light.addColorStop(0,'#e1fff66b');light.addColorStop(1,'#b4ffef00');
    for(let i=0;i<6;i++){
      const x=420+i*127+14*sin(t*.58+i);
      ctx.globalAlpha=.12+.08*sin(t*.85+i);
      ctx.fillStyle=light;
      ctx.beginPath();ctx.moveTo(x,322);ctx.lineTo(x-178,716);
      ctx.lineTo(x-93,716);ctx.lineTo(x+23,322);ctx.closePath();ctx.fill();
    }
    ctx.globalAlpha=1;
    for(const b of world.pearls){
      const age=clock-b.at;
      bubble(b.x+6*sin(age*5+b.x)*age,b.y-24*age*age,5+3*sin(b.x)+age*2,.95*(1-age/2.1));
    }
    if(world.group && world.line.length && clock<world.until){
      const last=world.line.at(-1);
      const age=clock-last.at;
      const x=Math.max(203,Math.min(1077,last.x)),y=Math.max(454,Math.min(558,last.y));
      const at=Math.min(1,age*2);
      bubble(last.x+(x-last.x)*at,last.y+(y-last.y)*at-6*sin(age*3),10+12*at,.9*Math.min(1,(world.until-clock)*3));
    }
    ctx.globalAlpha=1;
    swim(t);
    for(let i=0;i<18;i++){
      const p=(t*(.1+i%4*.012)+i*.3819)%1;
      const x=112+(i*251)%1060+11*sin(t*1.55+i),y=700-353*p;
      bubble(x,y,3+i%4*1.6,.47*sin(Math.PI*p));
    }
    for(const point of world.bubbles){
      const age=reduced?.28:t-point.time;
      for(let i=0;i<8;i++){
        const p=age-i*.075;
        if(p<-.05 || p>=2.2)continue;
        const rise=Math.max(0,p);
        const x=point.x+(i-3.5)*(5+9*rise)+8*sin(rise*5+i)*rise;
        const y=point.y-rise*(52+i%4*23)-i%3*10;
        bubble(x,y,8+i%4*3+rise*.7,.94*(1-rise/2.2));
      }
    }
    ctx.restore();
  }

  function draw(){
    const t=reduced?0:clock, sin=Math.sin;
    if(world.deep){underwater(t);return}
    ctx.drawImage(world.night?images.night:images.day,0,0,1280,720);
    waterSurface(t);
    forestDetails(t);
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
    if(world.deep){
      if(y>=320){releaseBubbles(x,y);draw()}
      return;
    }
    if(hintTarget){
      const [cx,cy]=targets[hintTarget];
      if(Math.hypot(x-cx,y-cy)<=hintRadius)focusTarget(hintTarget);
      return;
    }
    focusTarget(targetAt(x,y));
  }
  function focusTarget(target){
    focus=target;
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
    result={url:camera.toDataURL('image/jpeg',.9),label:goal?(task<3?targets[focus][2]:goal[1]):focus?targets[focus][2]:world.deep?'SOTA L’AIGUA':'EL BOSC MÀGIC'};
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
    hintTarget=null;
    field=app.querySelector('.mmg-view canvas');
    if(!field)return;
    const canvas=field;
    ready=false;
    ctx=field.getContext('2d');
    if(world.deep && !reduced)endTrail=trailControls(canvas);
    else field.addEventListener('click',touch);
    preload().then(()=>{
      if(field!==canvas)return;
      ready=true;frameTarget();draw();guide(hint || (!focus && task===0?'TOCA LA GRANOTA PER ENFOCAR-LA.':task<0 && !focus?'TOCA EL BOSC I FES FOTOS. PITJA PISTA PER DESCOBRIR SECRETS!':''));
      scheduleBird();
      let prev=performance.now();
      function tick(now){
        if(field!==canvas || !canvas.isConnected){stop();return}
        if(now-prev>=(reduced?160:32)){
          const before=jumping(), fish=clock<world.fishUntil;
          const dt=Math.min(.2,(now-prev)/1000);
          clock+=dt;prev=now;
          if(world.deep)updateFish(dt);
          chirp();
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
    else if(field && ready)scheduleBird();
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
      case 'dive':
        if(!ready || task>=0)return;
        world.deep=!world.deep;
        focus=null;
        hint=world.deep?(reduced?'TOCA L’AIGUA PER FER BOMBOLLES.':'DIBUIXA UN CAMÍ DE BOMBOLLES AMB EL DIT!'):'';
        return show('field');
      case 'hint':return giveHint();
      case 'sound':
        sound=!sound;
        app.querySelector('[data-action="mmg-sound"]').textContent=sound?'🔊 SO':'🔇 SO';
        if(sound)scheduleBird();else stopAudio();return;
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
