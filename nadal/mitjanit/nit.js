'use strict';
(() => {
  const view = document.querySelector('#view'), status = document.querySelector('#status');
  const sound = document.querySelector('#sound'), back = document.querySelector('#back');
  const {rooms,trucs} = window.Pla||{};
  const host = parent !== window && new URLSearchParams(location.search).get('nostre')==='1' && /^https?:$/.test(location.protocol);
  const post = (type,extra={}) => {if(host) parent.postMessage({type:'nostre-nadal-'+type,...extra},location.origin)};
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art = id => '../art/nadal-'+id+'.webp'+(id==='final-familia'?'?v=toniet-musica01fix02':'');
  const image = (id,cls='',attrs='') => '<img alt="" draggable="false" class="'+cls+'" src="'+art(id)+'" '+attrs+'>';
  const position=(x,y,w,h)=>'style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;'+(h?'--h:'+h+'%;':'')+'"';
  const actor=(id,x,y,h,css='')=>image(id,'actor '+css,position(x,y,0,h));
  const btn=(act,label,content,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+act+'" aria-label="'+label+'" '+attrs+'>'+content+'</button>';
  const svg=(path,cls='')=>'<svg class="'+cls+'" viewBox="0 0 40 40"><path fill="currentColor" d="'+path+'"/></svg>';
  const arrow=svg('M8 3 Q7 1 11 2 L33 17 Q37 20 33 23 L11 38 Q7 39 8 35 L14 20 Z','next');
  const rewind=svg('M7 17A14 14 0 1 1 7 28L12 25A9 9 0 1 0 12 18L18 17 10 26 1 15Z');
  const fx = (key,level) => so.fx(key,level);
  const initial=()=>({page:'tree',first:'llamp',log:[],mix:[],reserve:null});
  let s=initial(),history=[],revision=0,controller,ready=false,loading=false,exitPanel=false,leaving=false;
  let cache=new Map(),gesture=null,stopFx=null,canPull=false,locked=false,failed=null;
  const first = () => s.log.length===1?other(s.first):s.first;
  const portrait = (id='curious') => image('nin-retrat-'+id,'portrait');
  function plate(text,next='',face='',extra='',cls='',attrs='') {
    const inner=(face?portrait(face):'')+'<span>'+text+'</span>'+extra+(next?arrow:'');
    return next?btn(next,text,inner,'plate go '+cls,attrs):'<div role="status" class="plate '+cls+'" '+attrs+'>'+inner+'</div>';
  }
  function speak(actorId,line,cmd) {
    const left=actorId==='llamp';
    return plate(line,cmd,'','','tell','style="--say:'+(left?39:61)+'%;--tip:'+(left?33:67)+'%"');
  }
  function light(x,y,w) {return '<i class="light" '+position(x,y,w)+'></i>'}
  function glints(points) {
    return points.map(([x,y,w],i)=>'<i class="bauble" style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'cqw;animation-delay:-'+i*.39+'s">✦</i>').join('');
  }
  function hotspot(id,label,x,y,w,h,body='') {
    return btn(id,label,body+'<i class="ring" style="--x:50%;--y:50%"></i>','pin',position(x,y,w,h));
  }
  function coin(id,label,stem,x,y,w=13,small=false,text='') {
    return btn(id,label,image(stem)+(text?'<span>'+text+'</span>':''),'choice'+(small?' small':''),position(x,y,0).replace('--w:0%','--w:'+w+'cqw'));
  }
  function path(d) {
    return '<svg class="drawing" viewBox="0 0 1600 1000"><path class="base" d="'+d+'"/><path class="track" d="'+d+'"/></svg>';
  }
  const flakes = '<canvas class="flakes" aria-hidden="true"></canvas>';
  function room(bg,content,track,keys=[],start=null) {
    return {bg,content,track,keys,start};
  }
  function scene() {
    const who=first(), p=Pla[who], r=rooms[s.place], left=who==='llamp';
    const treeLights=light(10.5,6.6,22)+light(11,38,33)+glints([[7,18,2],[13,13,1.8],[5,46,2],[10,32,1.7],[19,44,2],[9,56,2.4],[14,58,1.8],[3,32,2]]);
    const hero=(mood)=>actor('nin-'+mood,65,88,56);
    const talk=(id,pose,h)=>actor(id+'-'+pose,id==='llamp'?32:68,90,h,(id==='bunyol'?'mirror ':'')+(s.page===id?'':'listener'));
    const outdoor=()=>flakes+talk('llamp','normal',64)+talk('bunyol','golafre',52);
    switch(s.page){
      case 'tree':
        return room('sala-regals','<div class="shade"></div>'+hero('smile')+light(10.6,6.6,14)+hotspot('light','ENCÉN L’ARBRE',11,33,22,61)+
          plate('ENCÉN L’ARBRE DE NADAL!','','smile'),'story');
      case 'window':
        return room('sala-regals',treeLights+hero('worried')+'<div class="peek">'+actor('llamp-normal',33,225,199)+actor('bunyol-normal',78,183,148,'mirror')+'</div>'+
          hotspot('listen','MIRA PER LA FINESTRA',27,28,17,37)+plate('QUIN RENOU! MIRA PER LA FINESTRA.','','worried'),'story');
      case 'llamp':
        return room('casa-exterior',outdoor()+speak('llamp','A MITJANIT ROBARÉ L’ESTEL D’OR!','hear'),'burglars');
      case 'bunyol':
        return room('casa-exterior',outdoor()+speak('bunyol','I JO, TOTES LES GALETES!','plan'),'burglars');
      case 'plan':
        return room('sala-regals',treeLights+hero('curious')+plate('SALVEM L’ESTEL! ELS PARAREM TRAMPES.','pick','smile'),'story');
      case 'pick':
        return room('casa-exterior',flakes+btn('choose-llamp','EN LLAMP',image('llamp-normal'),'suspect',position(32,51,32,66))+
          btn('choose-bunyol','EN BUNYOL',image('bunyol-golafre'),'suspect right',position(68,56,32,56))+
          plate('A QUI ENGANAM PRIMER?','','curious'),'burglars');
      case 'bait':{
        const which=left?'normal':'golafre';
        return room('casa-exterior',flakes+actor(who+'-'+(s.miss?'sorpresa':which),29,85,left?60:52)+
          coin('lure-gift','UN REGAL','regal-violet',58,52,16)+coin('lure-food','GALETES','obj-cookies',81,52,16)+
          plate(s.miss?p.errada:p.pista,'','','','tell','style="--say:39%;--tip:29%"')+
          '<div class="prompt">AMB QUÈ ENGANAM '+p.nom+'?</div>',s.miss?'failure':'burglars');
      }
      case 'map':return planHouse();
      case 'find':return workshop();
      case 'armed':return places();
      case 'sneak':return where();
      case 'early':
        return room(r.fons,actor(s.target+'-sorpresa',s.side?72:28,84,s.target==='llamp'?56:47,s.side?'mirror':'')+
          (s.duo?actor(other(s.target)+'-normal',s.side?22:78,82,s.target==='llamp'?40:46,s.side?'':'mirror'):'')+
          plate('MASSA PREST! ESPERA QUE ARRIBI.','again','worried'),'failure');
      case 'impact':return impact();
      case 'call':return after();
      case 'leave-last':return leaveLast();
      case 'chase':
        return room('golfes',hero('worried')+plate('ARA EM PERSEGUEIXEN TOTS DOS!','escape','worried'),'escape');
      case 'escape':
        return room('jardi-darrere',flakes+'<svg class="drawing" viewBox="0 0 1600 1000"><path d="M320 288 Q885 508 1255 368" stroke="#63331f" stroke-width="12"/><path d="M320 285 Q885 505 1255 365" stroke="#f0be76" stroke-dasharray="9 3" stroke-width="6"/></svg>'+
          actor('nin-corda',21,61,32,'rope-child')+hotspot('slide','LA CABANA',80,26,29,39)+
          plate('FUGIM CAP A LA CABANA!','','curious'),'escape');
      case 'cabin':
        return room('cabana',hero('smile')+
          btn('whistle','EL TREN',image('obj-train')+'<span>EL TREN</span>','lastToy loco')+
          btn('ninot','EL NINOT',image('obj-snowman')+'<span>EL NINOT</span>','lastToy snowToy')+
          plate('QUIN TRUC FEIM?','','smile'),'recovery');
      case 'winter':
        return winter();
      case 'whistle':
        return room('jardi-darrere',flakes+actor('tren-llamp-0',28,80,40)+actor('bunyol-normal',53,76,34)+
          plate('ELS FARÉ PUJAR AL TREN!','rail','smile'),'escape',Fugida.assets());
      case 'rail':
        return room('jardi-darrere',flakes+actor('tren-llamp-0',28,80,40)+actor('bunyol-normal',53,76,34)+
          path('M475 759 Q941 941 1066 455 M475 759 Q329 826 172 633')+
          hotspot('end-pi','ELS PINS',67,44,16,31)+
          hotspot('end-neu','EL NINOT',10,63,18,39)+
          plate('CAP ON ENVIAM EL TREN?','','smile'),'escape',Fugida.assets());
      case 'run':
        return room('jardi-darrere',flakes+'<div class="fx"></div>','escape',Fugida.assets(),()=>{
          stopFx=Fugida.play(view.querySelector('.fx'),{end:s.end,art,fx,reduce:reduce(),done:()=>{
            if(s.page!=='run')return;
            view.querySelector('.scene').insertAdjacentHTML('beforeend',btn('ride','TORNA A VEURE EL TREN',rewind,'tiny')+
              plate(s.end==='pi'?'QUINA ALLAU!':'ARA SOM UN NINOT DE NEU!','police'));
          }});
        });
      case 'police':
        return room('casa-exterior',flakes+actor('cotxe-policia',33,87,38,'patrol')+
          actor('llamp-sorpresa',65,82,43,'mirror')+actor('bunyol-sorpresa',82,85,36,'mirror')+
          plate('LA POLICIA ELS HA ENXAMPAT!','saved','smile'),'recovery');
      case 'saved':
        return room('sala-regals',treeLights+hero('smile')+plate('L’ESTEL DEL PADRÍ ÉS A SALV!','family','smile'),'success');
      case 'family':
        return room('final-familia','<div class="end"><strong>BON NADAL, TONIET!</strong><div class="line">'+
          btn('leave','ACABAR','ACABAR','lilac')+btn('restart','TORNAM A JUGAR','TORNAM A JUGAR','gold')+'</div></div>','success');
      default: throw new Error('Escena desconeguda');
    }
  }


  // El pas es dibuixa en tres quarts. Sempre hi ha una cama contínua
  // amb calça i bota fins ben endins de l'abric. Cap tall al turmell.
  const smooth=u=>u*u*(3-2*u),cap=x=>Math.max(0,Math.min(1,x));
  const suit=[
    {ank:369,floor:934,top:610,pelvis:585,
     seam:new Path2D('M335 703 Q340 685 363 682 Q398 680 408 703 L410 736 L438 759 L555 781 V960 H306 V727 Q330 711 335 703 Z'),
     torso:new Path2D('M0 0 H640 V714 L415 702 L393 665 L403 540 Q375 555 355 562 Q321 597 303 641 Q255 637 240 646 L211 691 L0 692 Z'),
     wool:'#422134',surface:'#673819',dark:'#2e170e',bright:'#9b6634'},
    {ank:405,floor:939,top:729,pelvis:698,
     seam:new Path2D('M338 746 Q347 730 390 724 Q457 719 483 737 L483 747 L458 788 L593 824 V960 H310 V785 Q337 764 338 746 Z'),
     torso:new Path2D('M0 0 H640 V744 Q430 717 496 668 Q420 716 344 713 Q300 735 253 710 Q219 700 154 702 Q110 716 0 714 Z'),
     wool:'#433012',surface:'#914621',dark:'#4d2412',bright:'#b76c39'}
  ];
  const fibres=new WeakMap();
  function thread(c,im,bun){
    if(!fibres.has(im)){
      const tile=document.createElement('canvas');tile.width=tile.height=64;
      const z=tile.getContext('2d');
      for(const i of [1,-1])for(const j of [1,-1]){
        z.setTransform(i,0,0,j,32,32);
        z.drawImage(im,bun?391:346,bun?723:689,32,32,0,0,32,32);
      }
      fibres.set(im,c.createPattern(tile,'repeat'));
    }
    return fibres.get(im);
  }
  function walkLeg(a,b,h,id){
    const len=Math.hypot(b[0]-a[0],(b[1]-a[1])*.7);
    const n=Math.max(2,Math.round(len/(h*(id==='llamp'?.183:.17))));
    return {a,b,n,ms:n*(h<250?(id==='llamp'?131:117):(id==='llamp'?429:358)),dir:b[0]<a[0]?-1:1};
  }
  function drawWalk(c,id,h,L,ratio,tag=''){
    const {a,b,n,dir}=L,bun=id==='bunyol',im=cache.get(id+'-normal');
    const d=suit[+bun],unit=h/960, step=Math.min(n-1,Math.floor(ratio*n)),u=ratio*n-step;
    const flight=smooth(cap((u-.065)/.87)),rise=Math.sin(flight*Math.PI);
    const dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
    const q=step+u-.028*Math.sin(u*Math.PI*2);
    const X=a[0]+q*dx,Y=a[1]+q*dy;
    const scale=Math.abs(dx)/unit,stepSpan=Math.max(133,Math.min(bun?193:195,scale));
    const lift=rise*(bun?19:17);
    c.save();c.translate(X,Y);c.scale(dir*unit,unit);
    const shadow=c.createRadialGradient(0,0,0,0,0,359);
    shadow.addColorStop(0,'#28172aaa');shadow.addColorStop(1,'#27102200');
    c.save();c.scale(1,.118);c.fillStyle=shadow;c.fillRect(-380,-380,760,760);c.restore();
    const bob=-lift,tilt=(step%2?-1:1)*rise*.019;
    const y0=bob-960;
    // Incidència de l'abric per darrere. Les juntes queden sota la roba.
    c.save();c.translate(0,y0);c.beginPath();c.ellipse(0,bun?631:573,bun?192:132,bun?93:113,0,0,2*Math.PI);c.clip();
    const wool=c.createLinearGradient(-160,0,160,0);
    wool.addColorStop(0,d.wool);wool.addColorStop(.46,'#160f17');wool.addColorStop(1,d.wool);
    c.fillStyle=wool;c.fillRect(-270,499,545,270);c.restore();
    for(const i of [1,0]){
      const air=step%2===i;
      const base=step-(step%2),k=base+(air?2*flight:i===0?2:0);
      const z=i?0:13;
      const heelWorld=a[0]+dx*k+dir*unit*((i-.5)*stepSpan-17);
      const floorWorld=a[1]+dy*k-unit*(4+z+(air?(bun?52:72)*rise:0));
      const hx=(heelWorld-X)*dir/unit,hy=(floorWorld-Y)/unit;
      const hip=(i?1:-1)*(bun?58:40);
      const rot=air?(.30*(1-2*flight)+.035)*rise:0;
      const pivotY=d.floor-(bun?747:703);
      const kneeX=hx+pivotY*Math.sin(rot),kneeY=hy-pivotY*Math.cos(rot);
      c.save();
      // Camal, genoll i plecs, des de la cintura fins a la zona rígida.
      const seat=y0+d.pelvis, w=bun?73:37, liftK=air?rise*(bun?18:37):0;
      const mid=(kneeX+hip)*.5+liftK;
      c.save();c.translate(hx,hy);c.rotate(rot);c.translate(-d.ank,-d.floor);
      c.save();c.clip(d.seam);
      // Una única passada de textura de la cama sencera. La part
      // superior es fon amb la cuixa, mai amb una bota independent.
      c.drawImage(im,0,0,640,960);
      c.restore();c.restore();
      const ox=kneeX, oy=kneeY+9;
      const cloth=c.createLinearGradient(mid-w,0,mid+w,0);
      cloth.addColorStop(0,d.dark);cloth.addColorStop(.48,d.surface);cloth.addColorStop(.72,d.bright);cloth.addColorStop(1,d.dark);
      c.beginPath();c.moveTo(hip-w,seat-76);
      c.bezierCurveTo(hip-w-4,seat-23,mid-w-3,oy-33,ox-w+3,oy-10);
      c.bezierCurveTo(ox-w*.61,oy+16,ox+w*.47,oy+14,ox+w*.71,oy+2);
      c.quadraticCurveTo(ox+w+5,oy-4,ox+w-2,oy-22);
      c.bezierCurveTo(mid+w+4,oy-62,hip+w+8,seat-12,hip+w,seat-79);
      c.closePath();c.fillStyle=cloth;c.fill();
      c.save();c.clip();
      c.translate(ox,oy);
      c.fillStyle=thread(c,im,bun);c.globalAlpha=.33;c.fillRect(-295,-330,550,423);
      c.globalAlpha=.5;
      c.beginPath();c.moveTo(-w-1,-13);c.quadraticCurveTo(-w*.3,-22,w*.65,-6);c.quadraticCurveTo(0,-14,-w,-3);c.fillStyle=d.dark;c.fill();
      c.beginPath();c.moveTo(w*.9,-41);c.quadraticCurveTo(-2,-29,-w*.65,-7);c.quadraticCurveTo(1,-22,w*.65,-19);c.fillStyle=d.bright;c.fill();
      if(i){c.globalAlpha=.26;c.fillStyle='#250e0e';c.fillRect(-295,-330,550,423)}
      c.restore();c.restore();
      if(tag&&!air)c.canvas.dataset[tag]=[id,step,u.toFixed(3),i,heelWorld.toFixed(1),floorWorld.toFixed(1),X.toFixed(2)].join(',');
    }
    c.save();c.translate(0,y0+d.pelvis);c.rotate(tilt);c.translate(-320,-d.pelvis);
    c.clip(d.torso);c.drawImage(im,0,0,640,960);c.restore();c.restore();
  }

  const track=(who,h,points,wait=0)=>{
    const legs=points.slice(1).map((b,i)=>walkLeg(points[i],b,h,who));
    return {who,h,legs,wait,ms:legs.reduce((n,l)=>n+l.ms,wait)};
  };
  function animateSteps(moves,done){
    const el=view.querySelector('.steps'), c=el.getContext('2d');
    const duration=Math.max(...moves.map(m=>m.ms)),r=revision;
    let t=0,last=0, raf;
    function loop(now){
      if(r!==revision)return;
      if(!exitPanel&&!document.hidden)t+=last?Math.min(now-last,140):0;
      if(reduce())t=duration+200;
      last=now;c.clearRect(0,0,1600,1000);
      moves.forEach(({who,h,legs,wait},i)=>{
        let rest=Math.max(0,t-wait);
        for(const leg of legs){
          if(rest<=leg.ms||leg===legs.at(-1)){
            drawWalk(c,who,h,leg,cap(rest/leg.ms),'foot'+i);break;
          }
          rest-=leg.ms;
        }
      });
      if(t<duration+145||exitPanel||document.hidden)raf=requestAnimationFrame(loop);
      else done();
    }
    loop(performance.now());
    controller.signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});
  }
  const stepCanvas='<canvas class="steps" width="1600" height="1000"></canvas>';
  const allNormal=['llamp-normal','bunyol-normal'];

  function approach(){
    const partner=other(s.target);
    const known=id=>s.chain||(s.log.length===1&&s.duo&&id===s.first);
    const moves=[track(s.target,s.target==='llamp'?550:460,[[known(s.target)?375:128,840],[576,840]],known(s.target)?845:170)];
    if(s.duo)moves.push(track(partner,partner==='llamp'?465:398,[[known(partner)?1353:1490,817],[1232,817]],200));
    animateSteps(moves,()=>{
      canPull=true;
      view.querySelector('.floor').classList.add('lit');
      view.querySelector('.pull').classList.add('armed');
      view.querySelector('.pull span').textContent='ARA!';
      view.querySelector('.plate span').textContent='ESTIRA LA CAMPANA!';
    });
  }

  const other=id=>id==='llamp'?'bunyol':'llamp';
  const crew=()=>[s.first,other(s.first)];
  const slots={door:[800,819],cuina:[1290,829],escala:[1180,512],llit:[477,510],dalt:[795,266]};
  function origin(id){
    const prev=s.log.findLast(a=>a.ids.includes(id));
    const group=prev&&prev.ids.length>1;
    const [x,y]=slots[prev?.place||'door'];
    return [x+(group?(id===prev.ids[0]?-78:78):0),y];
  }
  function route(id,place,two){
    const [x,y]=slots[place],start=origin(id),to=[x+(two?(id===first()?72:-72):0),y];
    const below=start[1]>600;
    const via=[];
    if(below&&place!=='cuina'){
      if(start[0]>1000)via.push([890,820]);
      via.push([1001,671]);
      if(place!=='escala')via.push([1190,512]);
    }
    if(place==='dalt')via.push([989,373]);
    return [start,...via,to];
  }
  const responders=()=>s.log.length===2?crew():[first()];
  const labelWho=id=>Pla[id].nom;
  const together=place=>s.log.length===2||(s.log.length===1&&s.log[0].place===place);
  function planHouse(){
    const current=first(),visitors=responders(), dual=visitors.length===2,waiting=other(current);
    const opts=dual?['llit','dalt']:['cuina','escala'];
    let body='';
    for(const id of visitors){
      const [x,y]=origin(id);
      body+=actor(id+'-normal',x/16,y/10,id==='llamp'?20:17,'traveller')+
       btn('trace',labelWho(id),'','trace',position(x/16,y/10-8,11,22));
    }
    if(!dual){
      const [x,y]=origin(waiting);
      body+=s.log.length?actor(waiting+'-sorpresa',(x-141)/16,y/10,waiting==='llamp'?19:16,'staying'):
       actor(waiting+'-normal',39,84,waiting==='llamp'?15:13,'listener staying');
    }
    for(const dest of opts){
      const [a,b]=slots[dest],joined=together(dest);
      const label=!dual&&joined?'TOTS DOS!':rooms[dest].nom;
      const line=visitors.map(id=>path('M'+route(id,dest,dual).map(([x,y])=>x+' '+(y-45)).join(' L'))).join('');
      body+=line+coin('room-'+dest,label,dual?'regal-violet':Pla[current].vol,
          (a+(joined&&!dual?60:0))/16,(b-123)/10,8,true,label);
    }
    const text=dual?'ON DUIM TOTS DOS?':s.log.length?
        'ELS AJUNTAM O ELS SEPARAM?':'ON DUIM '+labelWho(current)+'?';
    return room('casa-seccio',body+plate(text,'','curious'),'planning',allNormal);
  }
  function leadTo(place){
    const visitors=responders(),pair=together(place),current=first(), stay=pair&&visitors.length===1;
    const scene=view.querySelector('.scene');
    locked=true;
    scene.querySelectorAll('.drawing,.trace,.traveller,.choice,.listener').forEach(el=>el.remove());
    scene.insertAdjacentHTML('beforeend',stepCanvas);
    view.querySelector('.plate span').textContent=pair?'TOTS DOS A '+rooms[place].nom+'!':labelWho(current)+' VA A '+rooms[place].nom+'!';
    const moves=visitors.map((id,i)=>{
      const points=route(id,place,visitors.length===2);
      if(stay)points.at(-1)[0]+=58;
      return track(id,id==='llamp'?188:161,points,340*i);
    });
    fx(current==='llamp'?'collect':'cookies');
    animateSteps(moves,()=>step('find',{place,duo:pair,cast:pair?[current,other(current)]:[current],mix:[],chain:false}));
  }
  const symbols=Object.keys(trucs);
  const objectKey=k=>trucs[k].a[0];
  const icon=k=>image(objectKey(k));
  const title=k=>trucs[k].a[4];
  const medallion=(id)=>'<i class="mug">'+image(id+'-normal')+'</i>';
  const bundle=items=>'<i class="bundle">'+items.map(icon).join('')+'</i>';

  const toyNames={
    cake:['PASTÍS VOLADOR','BIGOTI DE NATA'],
    bubble:['DINS LA BOMBOLLA','CARA DE BOMBOLLA'],
    pillows:['ALLAU DE COIXINS','ABRAÇADA TOVA'],
    hatspider:['ARANYA A LA GORRA','PESSIGOLLES'],
    ghost:['QUIN ENSURT!','UN FANTASMET'],
    noise:['UN BOT AMB PET','UN PETIT PET'],
    duckflight:['L’ÀNEC VOLA','ÀNEC AL CAP'],
    foot:['LA BOTA BOTA','BOTA PER CAPELL']
  };
  const explain=(k,i)=>toyNames[k][i===0?0:1];
  const exchange=svg('M4 9h20V3l12 9-12 9v-6H4zM36 31H16v6L4 28l12-9v6h20z');
  function boxReserve(inPlay=false){
    if(!s.reserve&&s.mix.length<2)return '';
    if(!s.reserve)return btn('save','DESA PER DESPRÉS',image('regal-violet')+'<strong>DESA PER<br>DESPRÉS</strong>','pocket');
    if(!inPlay&&s.mix.length)return '<div class="pocket has fixed">'+bundle(s.reserve)+'<strong>GUARDADA</strong></div>';
    const title=inPlay?'ARA, LA GUARDADA!':'FES LA GUARDADA';
    return btn(inPlay?'chain':'unpack',title,bundle(s.reserve)+'<strong>'+title+'</strong>','pocket has'+(inPlay?' chaining':''));
  }
  function demo(fromStart=false){
    const tray=view.querySelector('.smallPlay'),picture=tray?.querySelector('.sample');
    if(!picture||!s.mix.length)return;
    stopFx?.();const who=s.cast[0], partner=s.duo?s.cast[1]:null;
    const slots=Array.from(view.querySelectorAll('.recipe'));
    const labels=['PRIMER','DESPRÉS','AL FINAL'];
    const sign=tray.querySelector('.legend');
    stopFx=Accio.play(picture,{kind:s.mix[0],actor:who,partner,art,mixers:s.mix,reduce:reduce(),
      fx:()=>{},paused:()=>exitPanel||document.hidden,
      preview:true,whole:fromStart,
      showIndex(i){
        slots.forEach((slot,j)=>slot.classList.toggle('showMe',i===j));
        sign.innerHTML=labels[i]+' <em>·</em> '+(partner&&i===1?'TU TRIES A QUI VA':explain(s.mix[i],i));
      },
      done(){tray.classList.add('seen')}});
  }
  function workshop(){
    const n=s.mix.length, featured=rooms[s.place].opcions;
    const pool=[...featured,...symbols.filter(k=>!featured.includes(k))];
    const options=pool.map(k=>{
      const pos=s.mix.indexOf(k);
      return btn('item-'+k,title(k),icon(k)+(pos===-1?'':'<b>✓</b>'),'toy'+(pos<0?'':' chosen'),'aria-pressed="'+(pos!==-1)+'"');
    }).join('');
    const actions=['PRIMER','DESPRÉS','AL FINAL'];
    const info=['TRIA LA PRIMERA','TRIA LA SEGONA','SI VOLS, UNA MÉS'];
    const recipe=actions.map((label,i)=>{
      const k=s.mix[i],content='<i class="mini">'+(k?icon(k):'<span>'+(i===2?'?':'✦')+'</span>')+'</i>'+
        '<span><b>'+label+'</b><strong>'+(k?explain(k,i):info[i])+'</strong></span>';
      return k?btn('remove-'+i,'LLEVA '+title(k),content,'recipe full'):
        '<div class="recipe vacant'+(i===2?' optional':'')+'">'+content+'</div>';
    }).join('');
    const swap=(n>=2?btn('flip','CANVIA LA PRIMERA I LA SEGONA',exchange,'flip'):'')+(n===3?btn('last','CANVIA LA SEGONA I LA TERCERA',exchange,'flip finalSwap'):'');
    const still=actor(s.cast[0]+'-normal',s.duo?32:50,93,66)+(s.duo?actor(s.cast[1]+'-normal',73,93,58,'mirror'):'');
    const contents=image(rooms[s.place].fons,'stageBg')+
      (n?'<span class="sample"></span><i class="retrySample">'+rewind+'</i>':still)+
      '<span class="legend">'+(n?'MIRA LA BROMA':'TOTES ES PODEN MESCLAR!')+'</span>';
    const preview=n?btn('preview','TORNA A MIRAR LA BROMA',contents,'smallPlay'):'<div class="smallPlay">'+contents+'</div>';
    const line=n>=2?'PREPARA LA BROMA!':n===1?'TRIA’N UNA ALTRA.':'TRIA DUES O TRES JUGUETES.';
    return room(rooms[s.place].fons,preview+'<div class="ingredients">'+recipe+'</div>'+swap+
      '<div class="shelf">'+options+'</div>'+boxReserve()+plate(line,n>=2?'join':'',n>=2?'smile':'curious'),
      'planning',[],()=>demo(!!s.whole));
  }
  const glowSpot='<i class="halo"><i></i></i>';
  function places(){
    const targets=s.cast.map((id,i)=>{
      const x=i?64:36;
      return btn('spot-'+i,labelWho(id),glowSpot+(s.duo?medallion(id)+'<strong>'+labelWho(id)+'</strong>':''),
                 'dropZone'+(s.duo?' together':''),position(x,68,23,35));
    }).join('');
    return room(rooms[s.place].fons,'<div class="shade"></div>'+targets+
      btn('parcel','LA BROMA',bundle(s.mix),'parcel')+plate(s.duo?'QUI TROBARÀ LA BROMA PRIMER?':'POSA LA BROMA A LA LLUM.','','smile'),
      'traps',allNormal,()=>{
        if(reduce())return;
        const pack=view.querySelector('.parcel');
        const icon=pack.querySelector('img');
        icon.animate([{rotate:'0deg'},{rotate:'-7deg'},{rotate:'0deg'}],{duration:710});
      });
  }
  function where(){
    return room(rooms[s.place].fons,'<div class="blocking '+(s.side?'reflect':'')+'">'+
      '<div class="floor">'+glowSpot+'</div>'+stepCanvas+image(Pla[s.target].vol,'prize')+'</div>'+bell()+
      plate('VE '+labelWho(s.target)+'! ESPERA QUE ARRIBI.'),'traps',allNormal,approach);
  }
  let send=null,notice=null;
  function offer(x,y,fire){
    send=fire;
    const percent=u=>Math.max(15,Math.min(85,(s.side?1600-u:u)/16));
    let a=percent(x),b=percent(y);if(Math.abs(a-b)<29){const z=(a+b)/2,dir=a<b?-1:1;a=z+dir*14.5;b=z-dir*14.5}
    const make=(id,v,n)=>btn(id,labelWho(n),'<span>'+labelWho(n)+'</span>','bounceTarget',position(v,51,28,64));
    const k=s.mix[1],prop=k==='bubble'?'LA BOMBOLLA':k==='hatspider'?'L’ARANYA':title(k);
    const shell='<div class="which">'+make('same',a,s.target)+make('other',b,other(s.target))+
      '<div class="passBar">'+btn('pass','EL REBOT',icon(s.mix[1]),'rebound')+'<span>A QUI ENVIAM '+prop+'?</span></div>'+'</div>';
    view.querySelector('.scene').insertAdjacentHTML('beforeend',shell);
  }
  function delivery(target){
    const frame=view.querySelector('.scene');
    send=null;
    frame.querySelector('.which')?.remove();
    const msg=(id,k)=>'<div class="sent">'+icon(k)+'<span>➜</span>'+medallion(id)+'<b>'+labelWho(id)+'</b></div>';
    frame.insertAdjacentHTML('beforeend',msg(target,s.mix[1]));
    return i=>{
      if(i===2){
        frame.querySelector('.sent')?.remove();frame.insertAdjacentHTML('beforeend',msg(other(target),s.mix[2]));
      }
    };
  }

  function impact(){
    const target=s.target, kind=s.mix[0],partner=s.duo?other(target):null;
    const keys=[...new Set([...Accio.assets(kind,target),...Accio.plus(s.mix,partner)])];
    const line=trucs[kind].crit[target==='llamp'?0:1];
    return room(rooms[s.place].fons,'<div class="fx '+(s.side?'reflect':'')+'"></div>','traps',keys,()=>{
      stopFx=Accio.play(view.querySelector('.fx'),{kind,actor:target,partner,offer,showIndex:i=>notice?.(i),mixers:s.mix,art,fx,reduce:reduce(),
        paused:()=>exitPanel||document.hidden,done:()=>{
          if(s.page!=='impact')return;
          view.querySelector('.sent')?.remove();
          view.querySelector('.scene').insertAdjacentHTML('beforeend',plate(line,'move','','',s.reserve?'compact':'')+
           btn('repeat','TORNA A VEURE LA TRAMPA',rewind,'tiny')+(s.reserve?boxReserve(true):''));
        }});
    });
  }
  function leaveLast(){
    // Si la darrera broma ha estat al dormitori, es veu també per on en surten.
    const door=s.log.at(-1).place==='llit';
    return room('casa-seccio',stepCanvas+actor('nin-worried',door?33:29,28,16)+
      plate('FUGIM PER LES GOLFES!','','worried'),'escape',allNormal,()=>{
      const paths=crew().map((id,i)=>{
        const start=origin(id),end=door?[[1120+122*i,510],[940+100*i,378],[688+123*i,266]]:[[start[0]-119,266]];
        return track(id,id==='llamp'?182:154,[start,...end],i*190);
      });
      animateSteps(paths,()=>step('chase',{},null,false));
    });
  }
  function after(){
    const [a,b]=crew(),pos=origin(a);
    const firstCall=s.log.length===1;
    if(firstCall)return room('casa-seccio',
     actor(a+'-sorpresa',pos[0]/16,pos[1]/10,22)+actor(b+'-normal',50,83,b==='llamp'?24:21)+
     '<div class="call" style="left:'+pos[0]/16+'%;top:'+(pos[1]/10-27)+'%">'+icon(s.log[0].mix.at(-1))+'!</div>'+
     plate(labelWho(b)+' HO HA SENTIT!','bait-next','','','', ''),'burglars');
    return room('casa-seccio',crew().map(id=>{
      const [x,y]=origin(id);return actor(id+'-sorpresa',x/16,y/10,id==='llamp'?20:17);
    }).join('')+actor('nin-smile',48,27,21)+light(44,18,9)+
      plate('L’ESTEL ÉS A DALT! PUJARAN TOTS DOS!','up','worried'),'planning');
  }
  function r3play(a){
    if((a==='same'||a==='other')&&send){
      view.querySelector('.which')?.remove();
      const fire=send;notice=delivery(a==='same'?s.target:other(s.target));fx('collect');fire(a);
    }
    else if(a.startsWith('room-')&&s.page==='map')leadTo(a.slice(5));
    else if(a.startsWith('item-')&&s.page==='find'){
      const k=a.slice(5),has=s.mix.includes(k), mix=has?s.mix.filter(x=>x!==k):[...s.mix.slice(0,2),k];
      step('find',{mix},has?'collect':trucs[k].so);
    }
    else if(a.startsWith('remove-'))step('find',{mix:s.mix.filter((k,i)=>i!==+a.slice(7))},'collect');
    else if(a==='preview')demo(true);
    else if(a==='last'&&s.mix.length===3)step('find',{mix:[s.mix[0],s.mix[2],s.mix[1]],whole:true},'collect');
    else if(a==='flip'&&s.mix.length>=2)step('find',{mix:[s.mix[1],s.mix[0],...s.mix.slice(2)],whole:true},'collect');
    else if(a==='save')step('find',{reserve:s.mix,mix:[]},'create');
    else if(a==='unpack')step('find',{reserve:s.mix.length>=2?s.mix:null,mix:s.reserve,whole:true},'collect');
    else if(a==='join'&&s.mix.length>=2)step('armed',{},'create');
    else if(a.startsWith('spot-')){
      const side=+a.slice(5), target=s.cast[side]||s.cast[0];
      locked=true;
      const parcel=view.querySelector('.parcel');
      parcel.animate([{left:'50%',top:'24%'},{left:side?'64%':'36%',top:'73%',opacity:.5,scale:.28}],
        {duration:reduce()?1:365,fill:'forwards',easing:'ease-in'});
      fx('collect');delay(()=>step('sneak',{side,target}),reduce()?10:385);
    }
    else if(a==='again')step('sneak',{},null,false);
    else if(a==='pull')canPull?step('impact',{},'clock'):step('early',{},'noise-b',false);
    else if(a==='repeat')step('impact',{},null,false);
    else if(a==='chain')step('armed',{mix:s.reserve,reserve:null,chain:true,originMix:s.mix},'create');
    else if(a==='move'){
      const log=[...s.log,{place:s.place,ids:s.cast,target:s.target,mix:s.mix,prior:s.chain?s.originMix:null}];
      step(log.length<3?'call':'leave-last',{log,place:null,mix:[]},log.length<3?'user-toniet-riure':'clock');
    }
    else if(a==='bait-next')step('bait');
    else if(a==='up')step('map',{},'collect');
    else return false;
    return true;
  }

  function bell() {
    return btn('pull','ESTIRA LA CAMPANA','<svg viewBox="0 0 180 400" preserveAspectRatio="xMidYMax meet"><defs>'+
      '<linearGradient id="au"><stop stop-color="#874318"/><stop offset=".22" stop-color="#ffd979"/><stop offset=".37" stop-color="#fff5c3"/><stop offset=".55" stop-color="#ffc84b"/><stop offset=".87" stop-color="#c86720"/><stop offset="1" stop-color="#692c16"/></linearGradient></defs>'+
      '<path stroke="#53211f" stroke-width="17" d="M90 -60V258"/><path stroke="#b42531" stroke-width="12" d="M90 -60V258"/><path stroke="#ffcd75" stroke-width="10" stroke-dasharray="3 11" d="M90 -60V258"/>'+
      '<g fill="url(#au)" stroke="#6e2916" stroke-width="4"><circle cx="90" cy="363" r="19"/><circle cx="90" cy="240" r="19"/><path d="M17 348Q36 326 38 298Q42 247 90 247Q138 247 142 298Q144 326 163 348Q90 382 17 348Z"/><path d="M17 345Q90 373 163 345L169 356Q90 388 11 356Z"/></g>'+
      '<path d="M34 318Q90 340 146 318" fill="none" stroke="#a51f24" stroke-width="10"/><path d="M90 264 96 280 112 282 100 294 104 310 90 301 75 310 80 294 67 282 84 280Z" fill="#9d3219"/></svg><span>ESPERA…</span>','pull');
  }

  // L'esternut del ninot · una sola presa del jardí. Les dues branques
  // comparteixen l'anticipació, però la neu té dues trajectòries diferents.
  let winterUI=null;
  function winter(){
    const keys=['llamp-normal','llamp-sorpresa','llamp-fugida','bunyol-normal','bunyol-sorpresa','bunyol-peu','bunyol-golafre','regal-violet','obj-duck'];
    return room('jardi-darrere','<canvas class="wDraw" width="1600" height="1000" aria-hidden="true"></canvas><div class="wPlay"></div>','escape',keys,startWinter);
  }
  function startWinter(){
    const field=view.querySelector('.wDraw'), panel=view.querySelector('.wPlay');
    const c=field.getContext('2d'),pi=Math.PI,tau=pi*2,{sin,cos}=Math, reduced=reduce();
    const mix=(a,b,u)=>a+(b-a)*u, ramp=(u,a,b)=>smooth(cap((u-a)/(b-a)));
    const pine=()=>s.dir==='pi',ready=()=>s.stage==='ready',flying=()=>['blast','result'].includes(s.stage);
    let seed=170,rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
    let time=0,t=0,then=0,start=-10,raf,prev=0,first=0,sfx=0,drag=null,dir=s.dir?(pine()?-1:1):0;
    const draw=(k,x,y,h,mirror=false,a=0)=>{let im=cache.get(k),w=h*im.naturalWidth/im.naturalHeight;
      c.save();c.translate(x,y);c.rotate(a);if(mirror)c.scale(-1,1);c.drawImage(im,-w/2,-h,w,h);c.restore()};
    function disk(g,x,y,w,h,col,a=0){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()}
    function stroke(g,d,col,w){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))}
    function line(g,x,y,u,v,col,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineCap='round';g.lineWidth=w;g.stroke()}
    function halo(g,x,y,r,col='#ffe488',alpha=.7){
      const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,col);h.addColorStop(1,col+'00');g.save();g.globalAlpha*=alpha;disk(g,x,y,r,r,h);g.restore();
    }
    function star(g,x,y,r,col='#fff5ba',a=0){
      g.save();g.translate(x,y);g.rotate(a);g.fillStyle=col;g.beginPath();
      for(let i=0;i<8;i++){let b=i*pi/4,k=i%2?r*.24:r;g.lineTo(k*cos(b)*.77,k*sin(b))}g.closePath();g.fill();g.restore();
    }
    function layer(w,h,fn){let el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'));return el}
    const needles=layer(1600,320,g=>{
      // Una branca nevada, amb nusos reals per penjar-hi les dues bolles.
      for(const [w,col] of [[34,'#291523'],[22,'#74402c'],[7,'#bb7441']])stroke(g,'M1620 36Q1090 180 586 92',col,w);
      for(let j=0;j<62;j++){
        const x=566+18*j,y=94+30*sin((x-566)*.0036)-.00013*(x-850)**2+rand()*21;
        g.save();g.translate(x,y);g.rotate((j%2?1:-1)*(.18+rand()*.9));const L=95+rand()*82;
        line(g,0,0,-L,0,'#1b3429',9);
        for(let k=0;k<100;k++){
          const d=rand()*L,r=9+25*rand(),h=(k%2?-1:1)*r*(1-.45*d/L);
          line(g,-d,0,-d-r*.9,h,['#0d2f28','#164b37','#477042','#31563c','#8a9146','#427154'][k%6],1.15+rand()*2.35);
        }
        if(j%3===0)for(let k=0;k<16;k++){
          const v=rand()*L*.77;let y=-12+rand()*7;
          disk(g,-v,y,10,5+rand()*10,'#adb9d5ba');disk(g,-v,y-6,11,6+rand()*7,'#d7dff3c9');disk(g,-v,y-12,9,4+rand()*6,'#fff9f2cb');
        }
        g.restore()
      }
      for(let j=0;j<44;j++){
        const x=540+rand()*1060,y=57+rand()*72;
        for(let k=0;k<3;k++){let X=x+14*cos(k*2.1),Y=y+14*sin(k*2.1);
          disk(g,X,Y,9,10,'#711d22');disk(g,X-2,Y-3,7,7,'#c73326');disk(g,X-4,Y-6,2,2,'#ffcb97')}
      }
      for(let j=0;j<17;j++){
        let x=528+j*65,y=104+39*sin(j*.87);
        halo(g,x,y,64,'#ffb436',.76);disk(g,x,y,7,9,'#ffc951');disk(g,x,y,4,6,'#fff9d4')
      }
    });
    const quill=layer(240,240,g=>{
      // Ploma turquesa, la punta clara es mou cap al nas.
      for(let i=0;i<180;i++){
        let u=i/180,x=204-u*170,y=202-u*200+39*sin(u*pi),w=sin(u*pi)**.65;
        for(let j of [-1,1]){
          let z=w*(.87+.2*rand())*((i>60&&i<67||i>119&&i<124)&&j===1?.65:1);
          line(g,x,y,x+(j*45-24)*z,y-(50+j*13)*z,j===1?'#127c9a':'#1a5a8a',4);
          line(g,x,y,x+(j*45-24)*z,y-(50+j*13)*z,['#69f6f7','#fffcea','#45bcde','#9dfff1'][i%4],1+rand());
        }
      }
      stroke(g,'M219 229 Q179 128 109 131 Q72 102 34 2','#674544',7);
      stroke(g,'M219 229 Q179 128 109 131 Q72 102 34 2','#fff3bb',4);
    });
    const motes=Array.from({length:125},()=>[rand(),rand(),rand(),rand()]);
    const ring=(x,y,r,hot)=>{
      halo(c,x,y,r*1.65,'#ffce4d',hot?.94:.68);
      c.strokeStyle=hot?'#fff7ac':'#fff7cadd';c.lineWidth=hot?6:3;c.beginPath();c.arc(x,y,r+(hot?2:4)*sin(t*3),0,tau);c.stroke();
      for(let i=0;i<4;i++)star(c,x+cos(i*1.57+t*.5)*r,y+sin(i*1.57+t*.5)*r,8+4*sin(4*t+i),'#fff9c7')
    };
    function shadow(x,y,w,a=.45){
      c.save();c.translate(x,y);c.scale(1,.213);halo(c,0,0,w,'#301332',a);c.restore()
    }
    function bubble(x,y,r,red,who,turn,pose){
      const glass=c.createRadialGradient(x-r*.37,y-r*.33,7,x,y,r);
      [ [0,'#fffaeccc'],[.48,red?'#ffb161bf':'#8ff6e9bf'],[.85,red?'#c52d3cef':'#0c7289ef'],[.96,red?'#781833':'#093e57'],[1,'#ffda85'] ].forEach(([u,v])=>glass.addColorStop(u,v));
      disk(c,x,y,r,r,glass);
      if(who>=0){
        for(let n=0;n<40;n++){
          let a=n*2.45+t*.42,u=r*(.44+.43*motes[n][1]);disk(c,x+u*cos(a),y+u*sin(a),1+n%4,1+n%4,'#ffffffb3')
        }
        c.save();c.translate(x,y);c.rotate(turn);
        const foot=pose==='bunyol-peu',rh=foot?1.14:who?1.55:1.72;
        draw(pose,0,r*rh*.5,r*rh,!!who);
        c.restore();
      }else{
        star(c,x,y,r*.74,'#723021',.3);star(c,x,y,r*.66,'#ffec89',.3);
      }
      let gloss=c.createRadialGradient(x,y,r*.57,x,y,r);gloss.addColorStop(0,'#fff1cc00');gloss.addColorStop(.75,'#fff6c34c');gloss.addColorStop(1,'#e8fbff13');disk(c,x,y,r,r,gloss);
      disk(c,x-r*.47,y-r*.71,r*.17,r*.044,'#fffdf4dd',-.59);
      disk(c,x-r*.69,y-r*.50,r*.048,r*.048,'#fffdf4dd');star(c,x+r*.66,y+r*.55,r*.135);
      let cap=c.createLinearGradient(x-r*.2,y,x+r*.2,y);['#8f4621','#ffbf39','#fff4bd','#ca7016','#ffcf49'].forEach((v,i)=>cap.addColorStop(i*.25,v));
      c.fillStyle=cap;c.fillRect(x-r*.18,y-r*1.118,.36*r,r*.16);
      disk(c,x,y-r*1.115,r*.188,r*.038,'#ffde8b')
    }
    function wishes(){
      if(flying()&&(s.stage==='result'||time-start>.78))return;
      if(flying()){c.save();c.globalAlpha=1-ramp(time-start,.17,.78)}
      const pointing=drag?.to,hi=pointing==='pi'||!pointing&&pine(),lo=pointing==='regals'||!pointing&&s.dir==='regals';
      line(c,1432,97,1432,196,'#f5ce70',4);
      if(!flying())ring(1432,267,99,hi);
      bubble(1432,267,hi?82:70,true,-1,0);
      shadow(1430,760,144);
      if(!flying())ring(1430,649,112,lo);
      draw('regal-violet',1430,752,lo?201:177);
      if(flying())c.restore();
    }
    function wool(tipX,tipY,k){
      let nx=227,ny=521;
      const point=u=>[mix(nx,tipX,u),mix(ny,tipY,u*u*(2-u))+sin(pi*u)*(36+k*33+15*sin(7*u-t*4))];
      let coords=Array.from({length:28},(_,i)=>point(i/27));
      for(const [w,col,off] of [[54,'#31102749',6],[50,'#711623',0],[46,'#a81821',-1],[35,'#ca2f23',-4],[8,'#f87b4066',-16]]){
        c.beginPath();coords.forEach(([x,y])=>c.lineTo(x,y+off));c.lineWidth=w;c.strokeStyle=col;c.lineJoin=c.lineCap='round';c.stroke();
      }
      for(let j=1;j<=68;j++){
        const [x,y]=point(j/68),[a,b]=point((j-1)/68);
        const an=Math.atan2(y-b,x-a);
        c.save();c.translate(x,y);c.rotate(an);
        line(c,0,-18,0,19,j%8===1?'#ff9a5970':'#5c09242c',2);
        if(j>3&&j%12===0){for(let z=0;z<6;z++){c.rotate(pi/3);line(c,0,0,0,16,'#ffda8a',3);line(c,0,10,5,6,'#ffda8a',2)}}
        if(j>61&&j%3===1)line(c,0,-21,0,21,'#ffce63',5);
        if(j===68)for(let z=-3;z<=3;z++){
          const yy=z*8+sin(t*6+z)*9;
          line(c,0,z*7,36,yy,'#701223',7);line(c,0,z*7,36,yy-2,'#dd4136',4)
        }c.restore()
      }
      star(c,nx,ny,19,'#ffd471',.3);
    }
    function snowman(u){
      const wake=ready()||flying(),suck=ready()?(reduced?.7:.56+.44*cos(5.71*(time-woke-0.43))):u>=0?1-ramp(u,.35,.91):0;
      const blink=!wake||(!reduced&&(suck>.8||u>.11&&u<1.08||t%4.7>4.55));
      if(blink){
        [[268,406],[332,397]].forEach(([x,y],i)=>{
          const fill=c.createRadialGradient(x,y,15,x,y,27);
          fill.addColorStop(0,i?'#fff0cd':'#f6dfd6');fill.addColorStop(1,'#ffebda00');
          disk(c,x,y,28,28,fill);
          c.beginPath();c.moveTo(x-14,y-2);c.quadraticCurveTo(x,y+(wake?-17:15),x+14,y-5);c.lineWidth=5;c.strokeStyle='#411e2a';c.stroke()
        });
      }else{
        disk(c,273,402,3,3,'white');disk(c,336,393,3,3,'white');
        halo(c,231,445,29,'#ff402a',.68);halo(c,356,432,21,'#ff5634',.61)
      }
      if(suck>.01){
        // El ninot agafa aire abans de l'esternut.
        c.save();c.globalAlpha=cap(suck*2);
        for(const [x,y,side] of [[233,445,-1],[358,434,1]]){
          halo(c,x,y,18+suck*19,'#ff603e',.94);
          disk(c,x,y,8+suck*10,8+suck*8,'#f4867680');disk(c,x-4,y-5,5,2.5,'#ffdbc3',-.3)
        }
        disk(c,308,473,12+9*suck,6+13*suck,'#532438',-.14);
        disk(c,310,477+7*suck,9,3.6,'#d87776',-.15);
        c.restore();
        for(let n=0;n<16;n++){
          const q=(t*.9+n/16)%1,x=390+(1-q)*220,y=424+(1-q)*sin(9*n+t*3)*82;
          star(c,x,y,1+sin(q*pi)*9,'#fffcd8',t+q)
        }
      }
      if(flying()&&!reduced&&u>2.85&&u<3.24){
        const fill=c.createRadialGradient(267,405,15,267,405,27);
        fill.addColorStop(0,'#f6dfd6');fill.addColorStop(1,'#ffebda00');disk(c,267,405,28,28,fill);
        stroke(c,'M253 408Q267 392 281 405','#411e2a',5);
      }
      if(u>.09&&u<1.14&&!reduced){halo(c,390,424,59+21*sin(7*u),"#fff3b9",.85);star(c,388,423,23*sin((u-.09)*pi/1.05),"#fffed1",2*u)}
      if(!wake){
        for(let i=0;i<3;i++){
          let q=(t*.28+i/3)%1;c.save();c.globalAlpha=.16+.84*sin(q*pi);
          c.translate(287+q*81,334-q*133);c.rotate(-.19);c.font='bold '+(22+q*28)+'px serif';c.fillStyle='#fff9e1';c.strokeStyle='#3a2136';c.lineWidth=7;c.strokeText('Z',0,0);c.fillText('Z',0,0);c.restore()
        }
      }
      const active=drag?.k==='scarf';
      const tipX=active?Math.max(345,Math.min(705,drag.x)):502+sin(t*3)*7+suck*13;
      const tipY=active?Math.max(310,Math.min(742,drag.y)):555+dir*141+10*sin(4*t)+(u>0&&u<1.7&&!reduced?sin(u*18)*43*(1-u/1.7):0);
      if(s.stage==='aim'&&!drag)ring(527,552,66,false);
      if(s.dir&&!flying()&&!active){
        // Fils d'or darrere els personatges. El destí continua editable.
        for(let i=0;i<65;i++){
          const q=(i/65+t*.36)%1, x=mix(tipX,1431,q), y=mix(tipY,pine()?267:649,q)+sin(q*pi)*(pine()?-170:121)+sin(7*t+q*32)*6;
          if(i%7===0)star(c,x,y,11);else disk(c,x,y,i%3+1,i%3+1,'#fff8b2')
        }
      }
      wool(tipX,tipY,suck*.38);
      if(s.stage==='tickle'||ready()&&time-woke<.43&&!reduced){
        const here=drag?.k==='feather',move=ready()?ramp(time-woke,0,.29):0;
        const x=here?drag.x:mix(519+9*sin(t*5),345,move),y=here?drag.y:mix(289+8*sin(t*4),421,move);
        if(!ready())ring(384,421,48,!!here);
        halo(c,x,y,134,'#aaf3ff',.89);
        c.save();c.translate(x,y);c.rotate(2.1+.14*sin(t*5)+move*.3);c.drawImage(quill,-106,-113,211,211);c.restore();
        star(c,x-67,y+63,15);
      }
      if(ready()){
        for(let i=0;i<8;i++){
          let f=(i*.125+t*.76)%1;star(c,400+85*f,423+14*sin(7*i+t*4),2+9*f,'#fffee8')
        }
      }
    }
    // Cada regal té un darrere i una cara de paper. Les figures
    // senceres queden a dins del paquet, sense desmuntar el cos.
    function parcel(i,x,y,k,a,q,pose){
      const w=218,h=142;
      c.save();c.translate(x,y);c.rotate(a);
      const colors=i?['#173636','#3a9890','#176564','#0b3848']:['#4d1530','#c34368','#9c2542','#5b142e'];
      const sheet=c.createLinearGradient(-w*.5,0,w*.5,0);
      colors.forEach((v,j)=>sheet.addColorStop([0,.17,.72,1][j],v));
      const band=c.createLinearGradient(-22,0,22,0);
      ['#8d3712','#ffd24a','#fffaaf','#db7e15','#ffe071'].forEach((v,j)=>band.addColorStop(j/4,v));
      function box(x,y,w,h,bg,r=6){
        c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
      }
      c.save();c.scale(k,k);
      box(-109,-180,w,159,'#3f1722');box(-104,-183,w-10,59,'#80503a');
      c.restore();
      // La vora del regal amaga els peus. La joguina surt sencera de darrere el paper.
      c.save();c.beginPath();c.moveTo(-360,-650);c.lineTo(360,-650);c.lineTo(360,-153*k);c.lineTo(mix(360,104,k),-153*k);c.lineTo(mix(360,104,k),-12*k);c.lineTo(-mix(360,104,k),-12*k);c.lineTo(-mix(360,104,k),-153*k);c.lineTo(-360,-153*k);c.clip();
      const tall=mix(i?380:455,i?382:425,k);
      draw(pose,0,(1-q)*k*(tall-131),tall,!!i,.023*sin(t*5+i)*q);c.restore();
      c.save();c.scale(k,k);
      box(-109,-151,w,h,sheet);box(-108,-134,w-1,17,'#0000004d');
      for(let j=0;j<84;j++){const [d,e,r]=motes[j];disk(c,d*208-104,-121+e*107,.7+r,1+r,'#ffeca337')}
      box(-22,-153,44,h+3,band,1);
      for(let j=0;j<8;j++){let dx=j%2?1:-1;star(c,dx*(j%4<2?48:86),-37-(j%4<2?17:0)-44*Math.floor(j/4),8,'#ffd98e',.2)}
      box(-116,-161,w+14,31,sheet);box(-24,-161,48,32,band,2);
      box(-114,-159,w+9,3,'#ffe7858c',2);
      for(let j of [-1,1]){
        c.save();c.translate(0,-142);c.scale(j,1);
        stroke(c,'M2 4 Q40 -51 60 -29 Q88 0 0 3','#843116',16);
        stroke(c,'M2 4 Q40 -51 60 -29 Q88 0 0 3','#eda326',12);
        stroke(c,'M2 2 Q40 -52 60 -31 Q72 -12 47 -6','#fff9ae',4);
        stroke(c,'M0 2 Q39 15 49 51','#ffbb27',16);
        stroke(c,'M0 1 Q39 14 46 49','#fff190',4);c.restore()
      }
      disk(c,0,-142,16,15,band);
      c.restore();c.restore();
    }

    const mid=[902,1191], ground=[807,784],height=[447,382];
    const impact=[.79,1.13],join=2.02,punch=join+2.20;
    let woke=-2,kick=-8,from=-1,again=0,collision=false,reached=false,sent=false;
    const friend=i=>i?'bunyol':'llamp';
    const normal=i=>i?'bunyol-normal':'llamp-normal';
    function words(word,x,y,size,r,a=0){
      if(r<=0)return;
      c.save();c.translate(x,y);c.rotate(a);
      c.scale(r,r);c.textAlign='center';c.font='900 '+size+'px "Trebuchet MS",sans-serif';
      c.lineJoin='round';c.strokeStyle='#501d30';c.lineWidth=size*.16;c.fillStyle='#fff5af';
      c.strokeText(word,0,0);c.fillText(word,0,0);c.restore();
    }
    function sparks(x,y,q,gold=false){
      if(q<=0||q>=1)return;
      c.save();c.globalAlpha=1-ramp(q,.48,1);
      const col=gold?'#ffdc69':'#b1edff';
      halo(c,x,y,123*(1-q),col,.93);
      for(let i=0;i<22;i++){
        let a=motes[i][0]*tau,r=(1-(1-q)**3)*(55+108*motes[i][2]),Y=y+sin(a)*r+30*q*q;
        if(i%2)star(c,x+cos(a)*r,Y,6+10*motes[i][3],i%3?'#fffbe8':col,a+q);
        else line(c,x+cos(a)*r*.6,y+sin(a)*r*.6+30*q*q,x+cos(a)*r,Y,col,4);
      }
      c.restore();
    }
    // Una sola alenada surt del nas i passa per tots dos, en ordre.
    // Els instants de contacte són els mateixos que inicien les reaccions.
    function wind(u){
      if(u<.22||u>1.90||reduced)return;
      const high=pine(),sign=high?-1:1;
      const stop=high?290:668;
      function point(z){
        if(z<impact[0]){
          let p=cap((z-.22)/(impact[0]-.22));
          return [mix(386,mid[0],p),mix(422,high?413:675,p)+sign*85*sin(pi*p)];
        }
        if(z<impact[1]){
          let p=cap((z-impact[0])/(impact[1]-impact[0]));
          return [mix(mid[0],mid[1],p),mix(high?413:675,high?455:665,p)-sign*60*sin(pi*p)]
        }
        let p=cap((z-impact[1])/.38);
        return [mix(mid[1],1440,p),mix(high?455:665,stop,p)+44*sin(pi*p)];
      }
      const age=cap((u-.22)/.54),die=1-ramp(u,1.30,1.9),begin=Math.max(.22,u-.87),end=Math.min(u,1.51);
      c.save();
      for(const [w,col,alpha] of [[48,'#89dfff',.25],[27,'#cefaff',.6],[10,'#fffcec',.9],[3,'#fffacc',1]]){
        c.globalAlpha=alpha*die;
        c.beginPath();
        for(let i=0;i<42;i++){let z=mix(begin,end,i/41),[x,y]=point(z);
          c.lineTo(x,y+sin((z-u)*16)*5*age)}
        c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke();
      }
      for(let i=0;i<90;i++){
        const [a,b,d,r]=motes[i],z=u-.87*a;
        if(z<.22||z>1.51)continue;
        let [x,y]=point(z);
        let spread=7+42*ramp(z,.22,.82),A=z*27-u*13+b*tau;
        x+=cos(A)*spread*.36;y+=sin(A)*spread*d;
        c.globalAlpha=die*(1-.66*a);
        if(i%4===0)star(c,x,y,7+r*16,i%8?'#ffd567':'#ffffff',A*.35);
        else disk(c,x,y,2+6*r,2+6*r,b>.45?'#ecffff':'#8cdeff')
      }
      if(u<1.51){let [x,y]=point(u);c.globalAlpha=die;halo(c,x,y,92,'#ddfaff',.85);star(c,x,y,38,'#fff9bb',u*7)}
      c.restore()
    }
    function before(i,u){
      const x=mid[i],y=ground[i],h=height[i];
      const peep=ready()&&!reduced?Math.max(0,(i?-1:1)*sin((time-woke)*3.08)):0;
      // El primer s'amaga massa aviat. El segon pega un bot quan
      // la neu va cap amunt o s'acota quan passa arran de terra.
      const r=u>=0?ramp(u,.04,impact[i]-.08):0;
      const a=pine()?(i?-.26:.19):(i?.21:-.22);
      const lift=pine()&&i?85*r:!pine()&&!i?49*r:0;
      const angle=reduced?0:(.015*sin(2*t+i)-.108*peep+a*r);
      shadow(x,y,164,.5-lift*.002);
      let pose=friend(i)+'-normal';
      if(!pine()&&i&&s.dir)pose='bunyol-golafre';
      if(r>.2)pose=i?'bunyol-sorpresa':'llamp-fugida';
      draw(pose,x,y-lift,h+sin(2*t+i)*3-peep*14,pose!=='bunyol-golafre',angle);
      if(!reduced&&r>.38)words(i?'?':'!',x+78,y-lift-h-10,65,sin(r*pi*.82),i?.19:-.19);
    }
    // La bola conserva el volum. El personatge roda tot sencer a dins.
    const pinX=[780,1220],radius=175,length=370;
    function bauble(i,angle,q,leader){
      const x=pinX[i]+sin(angle)*length,y=120+cos(angle)*length;
      const contact=.86;
      const touched=leader===i;
      const previous=from===i?pi*(1-ramp(q,0,.52)):0;
      const turn=previous+(touched?0:(i?-1:1)*pi*(ramp(q,contact,1.49)+.086*sin(pi*ramp(q,1.33,1.8))));
      const pose=q<.27&&previous!==0||q>contact&&!touched?
        (i?'bunyol-peu':'llamp-sorpresa'):q<contact||q>1.52?normal(i):friend(i)+'-sorpresa';
      cord(x,y,i,radius,1);
      bubble(x,y,radius,!i,i,turn-angle*.66,pose);
      if(q>contact&&q<1.41&&touched)words('!',x+95,y-82,72,sin((q-contact)/.55*pi),.17);
      return [x,y];
    }
    function cord(x,y,i,r,op){
      c.save();c.globalAlpha=op;
      for(const [w,col] of [[10,'#4f2024'],[6,'#e9a241'],[2,'#fff6b8']])line(c,pinX[i],120,x,y-r*1.10,col,w);
      disk(c,pinX[i],120,9,9,'#dda749');disk(c,pinX[i]-2,117,4,4,'#ffeaa0');c.restore()
    }
    function clink(q,leader){
      const hit=.86,reach=Math.asin((220-radius)/length);
      for(let i=0;i<2;i++){
        const dir=i?1:-1,k=i===leader,far=k?.416:.107;
        let angle;
        if(q<.43)angle=far*ramp(q,0,.43);
        else if(q<hit)angle=mix(far,-reach,((q-.43)/(hit-.43))**1.65);
        else {
          const z=q-hit;
          angle=-reach*Math.cos(z*5.12)*Math.exp(-3*z)+(k?.18:.435)*sin(z*5.1)*Math.exp(-1.55*z);
          angle=Math.max(-reach,angle);
        }
        if(q>1.65)angle+=sin((q-1.65)*3.7+i)*.038*ramp(q,1.65,2.46);
        bauble(i,dir*angle,q,leader);
      }
      if(!reduced){
        sparks(1000,487,(q-hit)/.61,true);
        words('CLINC!',1000,246,65,ramp(q,.84,.99)*(1-ramp(q,1.36,1.59)),-.09)
      }
    }
    function gift(i,x,y,visible,tilt,jump,pose,scale=1){
      const a=1.18*scale;
      shadow(x,y,204,.52-jump*.0018);
      c.save();c.translate(x,y-jump);c.scale(a,a);
      parcel(i,0,0,1,tilt,visible,pose);c.restore()
    }
    const boxX=[844,1248],floorY=802;
    function toss(q,leader){
      // Un paquet s'obre i l'altre es tanca. L'aneguet canvia de cap.
      const initial=from===-1;
      const bounce=!initial&&leader!==from;
      const source=initial?leader:from,other=1-source,landing=bounce?source:other;
      const fly=ramp(q,.55,1.37),rise=ramp(q,0,.32);
      const flight=bounce?(q<.96?cap((q-.55)/.41):1-cap((q-.96)/.41)):fly;
      const dx=flight;
      const targetY=[325,370];
      for(let i=0;i<2;i++){
        const src=i===source;
        const emerge=bounce?ramp(q,1.22,1.65):ramp(q,.94,1.26);
        let v=src?(initial?rise:1)*(1-ramp(q,.58,.87)):initial?emerge:1-ramp(q,bounce?.34:.05,bounce?.69:.4)+emerge;
        if(src)v+=ramp(q,bounce?.99:1.52,bounce?1.29:1.91);
        const hit=i===landing?ramp(q,1.3,1.44)*(1-ramp(q,1.44,1.66)):0;
        const hop=src?sin(pi*ramp(q,.27,.75)):sin(pi*ramp(q,bounce?.94:.78,bounce?1.31:1.32));
        const jump=hop*(src?86:47)+sin(pi*ramp(q,1.38,1.74))*(i===landing?43:0);
        const pose=i===landing&&q>=1.28||src&&q<.75?friend(i)+'-sorpresa':normal(i);
        const shake=(src?-1:1)*.096*hop+(i?1:-1)*.06*(1-v)*sin(q*27);
        gift(i,boxX[i],floorY,v-.082*hit,shake,jump,pose)
      }
      const headY=i=>targetY[i];
      const D=mix(boxX[source],boxX[other],dx);
      const sourceJump=sin(pi*ramp(q,.27,.75))*86;
      const destJump=sin(pi*ramp(q,1.38,1.74))*43;
      const y=(bounce?mix(headY(source),578,flight)-212*sin(pi*flight):
        mix(headY(source),headY(other),dx)-119*sin(pi*fly))+
        (initial?(1-rise)*(577-headY(source)):0)-sourceJump-destJump+27*sin(pi*ramp(q,1.35,1.59));
      const h=initial?104*ramp(q,0,.33):104;
      if(h>1){
        c.save();c.translate(D,y);c.rotate(sin(pi*fly)*(source?-.36:.36)+.047*sin(t*5));
        halo(c,0,-h/2,h*.81,'#ffe891',.55);
        draw('obj-duck',0,0,h,bounce&&fly>.5?source===0:source===1);c.restore()
      }
      if(!reduced){
        if(bounce){sparks(boxX[other],578,(q-.96)/.36,true);words('BOING!',boxX[other],515,44,ramp(q,.93,1.04)*(1-ramp(q,1.1,1.26)),.08)}
        if(!bounce&&fly>0&&fly<1)for(let i=0;i<13;i++){
          const f=cap(fly-i*.015),w=bounce?sin(pi*f)*.82:f;
          star(c,mix(boxX[source],boxX[other],w),mix(headY(source),headY(other),w)-sin(pi*f)*119+9,8-i*.38)
        }
        sparks(boxX[landing],targetY[landing]-5,(q-1.34)/.5,true);
        words('QUAC!',boxX[landing]+(landing?-169:169),342,54,ramp(q,1.36,1.49)*(1-ramp(q,1.91,2.18)),landing?-.12:.09)
      }
    }
    function transform(i,u){
      const z=u-impact[i],x=mid[i],y=ground[i],h=height[i];
      if(z<0){before(i,u);return}
      const f=ramp(u,impact[i],join),pose=friend(i)+'-sorpresa';
      if(pine()){
        const cx=mix(x,pinX[i],f)+(i?1:-1)*63*sin(pi*f),cy=mix(y-h/2,490,f)-sin(pi*f)*126;
        const form=ramp(f,.13,.87),r=mix(i?232:248,radius,form);
        const a=(i?1:-1)*sin(pi*f)*.65;
        if(form<.98){
          c.save();c.globalAlpha=1-ramp(form,.41,.98);c.translate(cx,cy);c.rotate(a);
          const hh=mix(h,radius*(i?1.55:1.72),form);draw(pose,0,hh/2,hh,!!i);c.restore()
        }
        if(form>0){
          cord(cx,cy,i,r,ramp(form,.62,.97));
          c.save();c.globalAlpha=ramp(form,.32,.98);
          bubble(cx,cy,r,!i,i,a,form>.93?normal(i):pose);
          c.restore()
        }
      }else{
        const k=ramp(f,.13,.71),land=ramp(f,.36,.92);
        const X=mix(x,boxX[i],f),Y=mix(y,floorY,f);
        shadow(X,Y,176,.47-.25*sin(pi*f));c.save();c.translate(X,Y-114*sin(pi*f));c.scale(1+.18*k,1+.18*k);
        parcel(i,0,0,k,(i?1:-1)*.23*sin(pi*f),1-land,pose);c.restore()
      }
      sparks(x,y-h*.67,z/.58);
    }
    const owner=()=>1-first;
    function actors(u){
      if(u<join){
        transform(0,u);transform(1,u);
        wind(u);return
      }
      const q=reduced?2.25:kick>=0?time-kick:u-join;
      if(pine())clink(q,first);else toss(q,first);
      if(s.stage==='result'){
        const busy=q<2.15;
        if(field.dataset.gag!==(busy?'playing':'idle')){
          panel.querySelector('.encore').style.opacity=busy?'0':'1';
        }
        field.dataset.gag=busy?'playing':'idle';
        field.dataset.owner=friend(owner());
        if(!busy&&!reduced)for(let i=0;i<2;i++){
          const x=pine()?pinX[i]:boxX[i],y=pine()?699:798;
          const pulse=.5+.5*cos(t*4+pi*i);
          halo(c,x,y,42,'#ffd260',pulse*.62);star(c,x,y,11+9*pulse)
        }
      }
    }
    const choice=(a,title,x,y,on)=>btn(a,title,'<span>'+title+'</span>','wish'+(on?' active':''),position(x,y,16,24)+' aria-pressed="'+on+'"');
    const tool=(a,title,x,y,w,h)=>btn(a,title,'','wTool',position(x,y,w,h));
    function controls(){
      const state=s.stage;
      field.dataset.state=state;field.dataset.direction=s.dir;
      if(state==='result'){
        panel.innerHTML=btn('again5','TORNA A TRIAR',rewind+'TORNA A TRIAR','again5')+
        tool('enc0',pine()?'GRONXA EN LLAMP':'TOCA EL REGAL D’EN LLAMP',pine()?49:52.75,pine()?49:54,pine()?23:22,pine()?37:54)+
          tool('enc1',pine()?'GRONXA EN BUNYOL':'TOCA EL REGAL D’EN BUNYOL',pine()?76.25:78,pine()?49:54,pine()?23:22,pine()?37:54)+
          '<span class="encore">'+(pine()?'TOCA UNA BOLLA!':'TOCA UN REGAL!')+'</span>'+
          plate('SEGUIM!','saved','','','close6');
      }else if(state==='blast'){
        panel.innerHTML='<b class="puff now">ATXUM!</b>';
      }else {
        const feather=state==='tickle';
        panel.innerHTML=choice('pi5','AL PI',89.5,26.7,pine())+choice('gifts5','ALS REGALS',89.4,65,s.dir==='regals')+
          tool('scarf','GIRA LA BUFANDA',33.4,pine()?43:s.dir?69.6:55.5,14,15)+
          (feather?tool('feather','FES-LI PESSIGOLLES',32.8,28,16,15)+tool('wake','TOCA EL NAS',21,42,12,11):'')+
          (ready()?bell().replace('data-do="pull"','data-do="ding"').replace('ESPERA…','ARA!').replace('class="pull"','class="pull armed"')+'<b class="puff wait">AT… AT…</b>':'')+
          plate(ready()?'TOCA LA CAMPANA QUAN VULGUIS!':feather?'FES-LI PESSIGOLLES AL NAS!':'CAP ON GIRAM LA BUFANDA?','','smile');
      }
    }
    function update(stage,changes={},cue='',save=false){
      if(save)history.push(s);
      s={...s,stage,...changes};start=time;
      if(cue)fx(cue);
      controls();
    }
    function act(a){
      if((a==='enc0'||a==='enc1')&&s.stage==='result'){
        if(kick>=0&&time-kick<(reduced?.32:2.15))return true;
        from=owner();first=a==='enc0'?0:1;
        s={...s,lead:first};kick=time;again++;collision=false;reached=false;sent=false;
        field.dataset.round=String(again);
        fx(reduced?(pine()?'clock':'duck'):'collect',.72);
        return true;
      }
      if(a==='again5'&&s.stage==='result'){
        while(history.at(-1)?.page==='winter')history.pop();
        so.hush();step('winter',{stage:'aim',dir:''},'collect',false);return true;
      }
      if(['scarf','pi5','gifts5'].includes(a)&&!flying()){
        const aim=a==='pi5'||a==='scarf'&&!pine()?'pi':'regals';
        if(aim!==s.dir)update(ready()?'ready':'tickle',{dir:aim},'collect');
        return true;
      }
      if(['feather','wake'].includes(a)&&s.stage==='tickle'){woke=time;update('ready',{},'create',true);return true}
      if(a==='ding'&&ready()){
        first=sin((time-woke)*3.08)>=0?0:1;
        update('blast',{lead:first},'clock',true);return true;
      }
      return false;
    }
    function motion(g,e,done){
      const k=g.b.dataset.do;
      if(!['scarf','feather','ding'].includes(k))return false;
      const moved=Math.hypot(e.clientX-g.x,e.clientY-g.y)>10;
      if(!drag&&!moved)return false;
      let b=view.getBoundingClientRect(),x=(e.clientX-b.left)*1600/b.width,y=(e.clientY-b.top)*1000/b.height;
      if(done&&e.type!=='pointerup'){drag=null;panel.querySelectorAll('.here').forEach(a=>a.classList.remove('here'));return true}
      if(k==='ding'){
        if(!done)g.b.style.translate='0 '+Math.max(0,Math.min(e.clientY-g.y,b.height*.11))+'px';
        else if(e.clientY-g.y>15&&Math.abs(g.x-e.clientX)<b.width*.15){act(k);return true}
        return false;
      }
      const to=x>=0&&x<=1600&&y>0&&y<905&&x>330?(y<460?'pi':y>523?'regals':''):'';
      if(!done){
        drag={k,x,y,to:k==='scarf'?to:''};
        panel.querySelectorAll('.wish').forEach(el=>el.classList.toggle('here',k==='scarf'&&to!==''&&(el.dataset.do==='pi5')===(to==='pi')));
      }else{
        drag=null;panel.querySelectorAll('.here').forEach(a=>a.classList.remove('here'));
        if(k==='scarf'&&to)act(to==='pi'?'pi5':'gifts5');
        if(k==='feather'&&Math.hypot(x-361,y-421)<123)act('wake');
      }
      return true;
    }
    let reducedKey='';
    function frame(ms){
      if(document.hidden||exitPanel){then=ms;raf=requestAnimationFrame(frame);return}
      const dt=then?Math.min(.13,(ms-then)/1000):0;then=ms;time+=dt;t=reduced?0:time;
      let u=flying()?time-start:-1;
      if(s.stage==='blast'){
        const moments=reduced?[[.04,'snow']]:[[.27,'snow'],[.96,first?'user-bunyol-crit':'user-llamp-crit'],[1.95,'create']];
        if(sfx<moments.length&&u>=moments[sfx][0])fx(moments[sfx++][1],.86);
        if(u>(reduced?.48:punch))update('result',{lead:first});
      }
      if(s.stage==='result'){u=punch+time-start;first=s.lead||0}
      if(!reduced&&u>=join&&(s.stage==='blast'||kick>=0)){
        const q=kick>=0?time-kick:u-join;
        if(!sent&&q>.62&&!pine()){sent=true;fx('duckflight',.43)}
        if(!collision&&q>=(pine()?.86:1.36)){collision=true;fx(pine()?'clock':'duck',.81)}
        if(!reached&&q>=(pine()?1.47:1.98)){reached=true;fx(pine()?'bunyol-riure':'user-toniet-riure',.78)}
      }
      if(reduced&&flying())u=u<.18?-.1:punch;
      if(reduced){
        const key=[s.stage,s.dir,u>0,again,drag?.x,drag?.y].join('|');
        if(key===reducedKey){raf=requestAnimationFrame(frame);return}
        reducedKey=key;
      }
      const target=s.dir?(pine()?-1:1):0;
      dir=mix(dir,target,reduced?1:1-Math.exp(-10*dt));
      c.clearRect(0,0,1600,1000);c.drawImage(needles,0,0);
      for(let n=0;n<17;n++){const x=528+n*65,y=104+39*sin(n*.87);if(sin(2.3*t+n)>.36)star(c,x,y,14+6*sin(2*t+n))}
      wishes();snowman(u);actors(u);

      for(let i=0;i<79;i++){
        const [a,b,k,r]=motes[i],x=a*1600+14*sin(t+k*20),y=(b*1000+t*(22+32*k))%1000;
        disk(c,x,y,1+r*3,1+r*3,'#fff7e6b0')
      }
      raf=requestAnimationFrame(frame);
    }
    winterUI={act,drag:motion};controls();frame(performance.now());
    stopFx=()=>{cancelAnimationFrame(raf);drag=null;winterUI=null};
  }


  function delay(fn,ms){const id=setTimeout(fn,ms);controller.signal.addEventListener('abort',()=>clearTimeout(id),{once:true})}
  function cancel(){
    winterUI=null;send=null;notice=null;gesture?.line?.remove();
    controller?.abort();stopFx?.();stopFx=null;gesture=null;canPull=false;locked=false;
    controller=new AbortController();return ++revision;
  }
  function showError(){
    status.hidden=false;status.innerHTML='NO HEM POGUT CARREGAR LA IMATGE.'+btn('retry','TORNA-HO A PROVAR','TORNA-HO A PROVAR','gold');
    if(host&&!ready)post('error');
  }
  async function render() {
    const id=cancel();
    loading=true;failed=null;
    try{
      const data=scene(), {bg,content,track,keys,start}=data;
      const frame=document.createElement('section');
      frame.className='scene'+(view.dataset.bg===bg?'':' arrive');frame.dataset.page=s.page;
      frame.innerHTML=image(bg,'bg')+'<div class="vignette"></div>'+content;
      const images=[...frame.querySelectorAll('img')];
      const next=new Map();
      for(const key of keys){
        const el=cache.get(key)||new Image();
        if(!el.getAttribute('src'))el.src=art(key);
        next.set(key,el);
      }
      const show=setTimeout(()=>{if(id===revision){status.textContent='UN MOMENT…';status.hidden=false}},340);
      try {
        await Promise.all([...images,...next.values()].map(img=>img.decode()));
      } finally {clearTimeout(show)}
      if(id!==revision||leaving)return;
      cache=next;view.replaceChildren(frame);view.dataset.bg=bg;status.hidden=true;status.replaceChildren();
      loading=false;so.music(track);
      if(!ready){ready=true;post('ready')}
      if(!['tree','family','run','leave-last','escape'].includes(s.page)){
        frame.insertAdjacentHTML('beforeend',btn('quit','SORTIR',svg('M8 5H23V10H13V30H23V35H8ZM18 17H28L24 13 28 9 39 20 28 31 24 27 28 23H18Z'),'tiny quit'));
      }
      if(frame.querySelector('.flakes')&&!reduce())snow(frame.querySelector('.flakes'));
      start?.();
    }catch(error){
      if(id!==revision||leaving)return;
      loading=false;failed=error;showError();
    }
  }
  function snow(canvas) {
    const ctx=canvas.getContext('2d');canvas.width=960;canvas.height=600;
    const flakes=Array.from({length:85},()=>[Math.random()*1060,Math.random()*600,Math.random()*2.2+.65]);
    const start=performance.now();let handle;
    function frame(ms){
      const t=(ms-start)/1000;
      ctx.clearRect(0,0,960,600);ctx.fillStyle='#fffbecac';
      for(const [a,b,r] of flakes){
        const x=a-50+Math.sin(t*.8+r*2)*22,y=(b+t*(15+r*16))%603;
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
      handle=requestAnimationFrame(frame);
    }
    handle=requestAnimationFrame(frame);
    controller.signal.addEventListener('abort',()=>cancelAnimationFrame(handle),{once:true});
  }
  function step(page,change={},cue='',save=true){
    if(save)history.push(s);
    s={...s,page,miss:false,whole:false,...change};
    if(cue)fx(cue);render();
  }
  function play(action){
    if(leaving)return;
    so.unlock();
    if(action==='retry'&&failed){render();return}
    if(action==='leave'){exit();return}
    if(action==='stay'){closeExit();return}
    if(loading||exitPanel||failed||locked&&action!=='quit')return;
    const who=first();
    if(action==='ninot'&&s.page==='cabin'){step('winter',{stage:'aim',dir:''},'create');return}
    if(s.page==='winter'&&winterUI?.act(action))return;
    if(r3play(action))return;
    switch(action){
      case 'quit':askExit();break;
      case 'light':step('window',{},'create');break;
      case 'listen':step('llamp',{},'clock');break;
      case 'hear':step('bunyol',{},'bunyol-riure');break;
      case 'plan':step('plan');break;
      case 'pick':step('pick');break;
      case 'choose-bunyol':case 'choose-llamp':step('bait',{first:action.slice(7)});break;
      case 'lure-gift':case 'lure-food':{
        const right=(action==='lure-gift')===(who==='llamp');
        if(!right){step('bait',{miss:true},Pla[who].so,false);break}
        locked=true;
        const coin=view.querySelector('[data-do="'+action+'"]');
        const el=view.querySelector('.scene .actor');
        el.src=art(who+(who==='llamp'?'-normal':'-golafre'));
        view.querySelector('.tell span').textContent=who==='llamp'?'UN REGAL! ÉS PER A MI?':'MM... GALETES!';
        fx(who==='bunyol'?'user-galetes':'collect');
        if(!reduce()){
          coin.animate([{scale:1},{scale:1.21},{scale:1.03}],{duration:620,fill:'forwards'});
          el.animate([{rotate:'0deg'},{rotate:'7deg'},{rotate:'4deg'}],{duration:595,fill:'forwards'});
        }
        delay(()=>step('map'),reduce()?270:850);break;
      }

      case 'escape':step('escape');break;
      case 'slide':{
        locked=true;fx('rope');
        const child=view.querySelector('.rope-child');
        child.animate([{left:'21%',top:'61%'},{left:'47%',top:'68%'},{left:'77%',top:'67%'}],
          {duration:reduce()?1:1540,fill:'forwards',easing:'cubic-bezier(.36,0,.7,1)'});
        delay(()=>step('cabin'),reduce()?20:1620);break;
      }
      case 'whistle':step('whistle',{},'user-tren');break;
      case 'rail':step('rail',{},'train');break;
      case 'end-neu':case 'end-pi':step('run',{end:action.slice(4)});break;
      case 'ride':step('run',{},null,false);break;
      case 'police':step('police',{},'police');break;
      case 'saved':step('saved',{},'user-toniet-riure');break;
      case 'family':step('family');break;
      case 'restart':history=[];s=initial();so.hush();render();break;
    }
  }
  function exit(){
    cancel();so.stop();leaving=true;cache.clear();
    if(host)post('exit');else {leaving=false;location.reload()}
  }
  function closeExit(){
    if(!exitPanel)return;
    exitPanel=false;view.inert=false;status.hidden=true;so.pause(false);back.focus({preventScroll:true});
  }
  function goBack(){
    if(leaving)return;
    if(exitPanel){closeExit();return}
    if(!ready||!history.length){exit();return}
    if(s.page==='bait'&&locked){so.hush();render();return}
    if(s.page==='map'&&locked){so.hush();render();return}
    status.hidden=true;so.hush();s=history.pop();render();
  }
  function askExit(){
    if(leaving||loading||exitPanel||failed||locked&&s.page!=='map')return;
    view.inert=true;exitPanel=true;so.pause(true);status.hidden=false;
    status.innerHTML='VOLS TORNAR A LES AVENTURES?<div class="line">'+btn('stay','CONTINUAR','CONTINUAR','gold')+btn('leave','SORTIR','SORTIR','lilac')+'</div>';
  }
  function soundUI(){
    sound.setAttribute('aria-pressed',String(!so.muted));
    sound.innerHTML=svg('M3 15H10L21 6V34L10 25H3Z'+(so.muted?'M25 14L28 11 32 17 36 11 39 14 35 20 39 26 36 29 32 23 28 29 25 26 29 20Z':'M25 14Q32 20 25 26L28 29Q38 20 28 11ZM30 8Q44 20 30 32L33 35Q48 20 33 5Z'));
  }
  window.addEventListener('message',e=>{
    if(host&&e.source===parent&&e.origin===location.origin&&e.data?.type==='nostre-nadal-sound-init'&&typeof e.data.enabled==='boolean'){
      so.mute(!e.data.enabled);soundUI();
    }
  });
  sound.addEventListener('click',()=>{so.mute(!so.muted);soundUI();post('sound',{enabled:!so.muted})});
  back.addEventListener('click',goBack);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  // El gest pertany al botó on ha començat. Un altre dit no pot avançar l'escena.
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||gesture)return;
    const b=e.target.closest('button[data-do]');
    if(!b||loading||locked&&!exitPanel&&b.dataset.do!=='quit')return;
    so.unlock();
    gesture={id:e.pointerId,b,rev:revision,x:e.clientX,y:e.clientY};
    b.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
    if(winterUI?.drag(g,e,false))return;
    if(g.b.dataset.do==='trace'){
      const box=view.getBoundingClientRect();
      if(!g.line){
        view.insertAdjacentHTML('beforeend',path('M'+((g.x-box.left)*1600/box.width)+' '+((g.y-box.top)*1000/box.height)));
        g.line=view.lastElementChild;
      }
      const x=(e.clientX-box.left)*1600/box.width,y=(e.clientY-box.top)*1000/box.height;
      if(g.last && Math.hypot(x-g.last[0],y-g.last[1])<13)return;
      g.last=[x,y];
      for(const path of g.line.children)path.setAttribute('d',path.getAttribute('d')+' L'+Math.round(x)+' '+Math.round(y));
    }
    if(['pass','parcel'].includes(g.b.dataset.do)||g.b.dataset.do.startsWith('item-')){
      if(g.b.dataset.do==='pass'){
        view.querySelectorAll('.bounceTarget').forEach(to=>{
          const r=to.getBoundingClientRect();to.classList.toggle('over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
        });
      }
      g.b.style.zIndex=21;g.b.style.translate=(e.clientX-g.x)+'px '+(e.clientY-g.y)+'px';
    }
    if(g.b.dataset.do==='pull'){
      g.b.style.translate='0 '+Math.min(Math.max(0,e.clientY-g.y),view.clientHeight*.13)+'px';
    }
  });
  function finish(e){
    const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;
    view.querySelectorAll('.over').forEach(to=>to.classList.remove('over'));g.b.style.zIndex='';g.b.style.translate='';g.line?.remove();
    if(winterUI?.drag(g,e,true))return;
    if(e.type!=='pointerup'||revision!==g.rev||!g.b.isConnected)return;
    const r=g.b.getBoundingClientRect(),x=e.clientX,y=e.clientY;
    if(['trace','parcel','pass'].includes(g.b.dataset.do)){
      const sel={pass:'.bounceTarget',trace:'[data-do^="room-"]',parcel:'[data-do^="spot-"]'}[g.b.dataset.do];
      for(const to of view.querySelectorAll(sel)){
        const rect=to.getBoundingClientRect(),pad=g.b.dataset.do==="pass"?0:Math.min(rect.width*.24,32);
        if(x>rect.left-pad && x<rect.right+pad && y>rect.top-pad && y<rect.bottom+pad){
          play(to.dataset.do);return;
        }
      }
      return;
    }
    if(g.b.dataset.do.startsWith('item-')){
      const hit=document.elementFromPoint(x,y);
      if(hit&&hit.closest('.ingredients,.smallPlay')){play(g.b.dataset.do);return}
      const second=hit?.closest('.toy')?.dataset.do;
      if(second&&second!==g.b.dataset.do&&!s.mix.length){
        step('find',{mix:[g.b.dataset.do.slice(5),second.slice(5)]},'create');return;
      }
    }
    if(g.b.dataset.do==='pull'&&y-g.y>15&&Math.abs(x-g.x)<r.width){play('pull');return}
    if(x>=r.left-7&&x<=r.right+7&&y>=r.top-7&&y<=r.bottom+7)play(g.b.dataset.do);
  }
  document.addEventListener('pointerup',finish);
  document.addEventListener('pointercancel',finish);
  document.addEventListener('lostpointercapture',finish);
  document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(e.detail===0&&b)play(b.dataset.do)});
  if(!window.so||!window.Accio||!window.Pla||!window.Fugida||getComputedStyle(view).position!=='absolute'){
    post('error');status.textContent='NO HEM POGUT OBRIR LA CASA.';return;
  }
  soundUI();render();
})();
