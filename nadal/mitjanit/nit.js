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
  const initial=()=>({page:'tree',turn:0,first:'llamp',log:[]});
  let s=initial(),history=[],revision=0,controller,ready=false,loading=false,exitPanel=false,leaving=false;
  let cache=new Map(),gesture=null,stopFx=null,canPull=false,locked=false,failed=null;
  const first = () => s.turn<2 ? s.first : s.first==='llamp'?'bunyol':'llamp';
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
    const who=first(), p=Pla[who], r=rooms[s.place], t=trucs[s.kind], left=who==='llamp';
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
          '<div class="prompt">QUÈ SEGUIRÀ '+p.nom+'?</div>',s.miss?'failure':'burglars');
      }
      case 'map':{
        const high=s.turn%2, opts=high?['llit','dalt']:['cuina','escala'];
        const [x,y]=high?rooms[s.log.at(-1).place].xy:[50,75];
        const stamp=actor(who+'-normal',x,y+5,24)+btn('trace',p.nom,'','trace',position(x,y-5,16,24));
        const trails=opts.map(id=>{
          const [a,b]=rooms[id].xy;
          const d='M'+x*16+' '+y*10+' Q'+(a+x)*8+' '+(b*10+95)+' '+a*16+' '+b*10;
          return path(d)+coin('room-'+id,rooms[id].nom,p.vol,a,b,0,true,rooms[id].nom);
        }).join('');
        const info=high?'PUJA! ON POSAM LA SEGONA TRAMPA?':'ON DUIM '+p.nom+'? TRIA EL CAMÍ.';
        return room('casa-seccio',stamp+trails+plate(info,'','curious',image(p.vol,'goal')),'planning');
      }
      case 'find':{
        const used=r.opcions.find(k=>s.log.some(a=>a.kind===k));
        const choices=r.opcions.map(k=>piece(trucs[k].a,'item-'+k,k===used?'used':'can')).join('');
        return room(r.fons,choices+plate(used?'AQUESTA JA LA CONEIX. TRIA L’ALTRA!':'TRIA UNA COSA PER FER UNA TRAMPA.','','smile'),'planning');
      }
      case 'caught':
        return room(r.fons,actor(who+'-normal',35,85,left?55:48)+speak('llamp','AQUESTA JA ME LA SÉ!','try-another'),'failure');
      case 'pair':{
        const join=piece(t.a,'carry','held')+piece(t.b,'join','target can');
        return room(r.fons,join+plate(t.pista,'','curious',image(t.b[0],'goal')),'planning',
          Accio.assets(s.kind,who));
      }
      case 'armed':{
        const made=piece(t.a,'','fused')+piece(t.b,'','fused');
        const blend=light(50,50,148)+made+glints([[12,31,3],[84,69,3],[63,18,2.3],[23,81,3.8]]);
        return room(r.fons,'<div class="shade"></div>'+btn('set',t.nom,blend,'fusion')+
          path('M980 480 Q680 438 579 697')+
          btn('sneak','POSA LA TRAMPA A LA X','<svg viewBox="0 0 120 90"><ellipse cx="60" cy="45" rx="56" ry="36" fill="#822319c4" stroke="#ffe0a3" stroke-width="2.5"/><path d="M37 27 83 63M83 27 37 63" fill="none" stroke="#fff9d6" stroke-width="9" stroke-linecap="round"/></svg>','place-x')+
          plate('POSA LA TRAMPA A LA X.','','smile'),'traps',Accio.assets(s.kind,who));
      }
      case 'sneak':{
        return room(r.fons,'<svg viewBox="0 0 260 70" class="xmark"><ellipse cx="130" cy="35" rx="90" ry="25" fill="#6a182876" stroke="#ffe199" stroke-width="3" stroke-dasharray="6 7"/><path d="M92 21 168 49M168 21 92 49"/></svg>'+
          actor(who+'-normal',36,84,left?55:46,'target-actor')+
          image(p.vol,'treat',position(55,74,13))+bell()+
          plate('VE '+p.nom+'! ESPERA QUE PISI LA X.'),'traps',Accio.assets(s.kind,who),approach);
      }
      case 'early':
        return room(r.fons,actor(who+'-sorpresa',31,86,left?59:48)+image(p.vol,'treat',position(57,73,15))+
          plate('MASSA PREST! ESPERA QUE PISI LA X.','again','worried'),'failure',Accio.assets(s.kind,who));
      case 'impact':
        return room(r.fons,'<div class="fx"></div>','traps',Accio.assets(s.kind,who),()=>{
          stopFx=Accio.play(view.querySelector('.fx'),{kind:s.kind,actor:who,art,fx,reduce:reduce(),done:()=>{
            if(s.page!=='impact')return;
            view.querySelector('.scene').insertAdjacentHTML('beforeend',plate(t.crit[left?0:1],'move')+btn('repeat','TORNA A VEURE LA TRAMPA',rewind,'tiny'));
          }});
        });
      case 'chase':
        return room('golfes',hero('worried')+plate('ARA EM PERSEGUEIXEN TOTS DOS!','escape','worried'),'escape');
      case 'escape':
        return room('jardi-darrere',flakes+'<svg class="drawing" viewBox="0 0 1600 1000"><path d="M320 288 Q885 508 1255 368" stroke="#63331f" stroke-width="12"/><path d="M320 285 Q885 505 1255 365" stroke="#f0be76" stroke-dasharray="9 3" stroke-width="6"/></svg>'+
          actor('nin-corda',21,61,32,'rope-child')+hotspot('slide','LA CABANA',80,26,29,39)+
          plate('FUGIM CAP A LA CABANA!','','curious'),'escape');
      case 'cabin':
        return room('cabana',hero('smile')+btn('whistle','EL TREN',image('obj-train'),'object can',position(29,60,22,24))+
          plate('UN DARRER TRUC… ENGEGA EL TREN!','','smile'),'recovery');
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
  function piece([id,x,y,w,label],action,css) {
    const h=w*1.35;
    return action?btn(action,label,image(id)+(action==='carry'?'':'<i class="mark"></i>'),'object '+css,position(x,y,w,h)):
      '<div class="object '+css+'" '+position(x,y,w,h)+'>'+image(id)+'</div>';
  }
  function bell() {
    return btn('pull','ESTIRA LA CAMPANA','<svg viewBox="0 0 180 400" preserveAspectRatio="xMidYMax meet"><defs>'+
      '<linearGradient id="au"><stop stop-color="#874318"/><stop offset=".22" stop-color="#ffd979"/><stop offset=".37" stop-color="#fff5c3"/><stop offset=".55" stop-color="#ffc84b"/><stop offset=".87" stop-color="#c86720"/><stop offset="1" stop-color="#692c16"/></linearGradient></defs>'+
      '<path stroke="#53211f" stroke-width="17" d="M90 -60V258"/><path stroke="#b42531" stroke-width="12" d="M90 -60V258"/><path stroke="#ffcd75" stroke-width="10" stroke-dasharray="3 11" d="M90 -60V258"/>'+
      '<g fill="url(#au)" stroke="#6e2916" stroke-width="4"><circle cx="90" cy="363" r="19"/><circle cx="90" cy="240" r="19"/><path d="M17 348Q36 326 38 298Q42 247 90 247Q138 247 142 298Q144 326 163 348Q90 382 17 348Z"/><path d="M17 345Q90 373 163 345L169 356Q90 388 11 356Z"/></g>'+
      '<path d="M34 318Q90 340 146 318" fill="none" stroke="#a51f24" stroke-width="10"/><path d="M90 264 96 280 112 282 100 294 104 310 90 301 75 310 80 294 67 282 84 280Z" fill="#9d3219"/></svg><span>ESPERA…</span>','pull');
  }
  function approach() {
    canPull=false;
    const target=view.querySelector('.target-actor');
    const activate=()=>{
      if(s.page!=='sneak'||canPull||!target.isConnected)return;
      canPull=true;
      view.querySelector('.xmark').classList.add('ready');
      view.querySelector('.pull').classList.add('armed');
      view.querySelector('.pull span').textContent='ARA!';
      view.querySelector('.plate span').textContent='ESTIRA LA CAMPANA!';
    };
    target.classList.add('sneak');
    if(reduce())activate();
    else {
      target.addEventListener('animationend',activate,{once:true,signal:controller.signal});
      delay(activate,2960);
    }
  }
  function delay(fn,ms){const id=setTimeout(fn,ms);controller.signal.addEventListener('abort',()=>clearTimeout(id),{once:true})}
  function cancel(){
    gesture?.line?.remove();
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
      if(host && !['tree','window','llamp','bunyol','plan','bait','early','impact','run','sneak','caught','family'].includes(s.page)){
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
    s={...s,page,miss:false,...change};
    if(cue)fx(cue);render();
  }
  function play(action){
    if(leaving)return;
    so.unlock();
    if(action==='retry'&&failed){render();return}
    if(action==='leave'){exit();return}
    if(action==='stay'){closeExit();return}
    if(loading||exitPanel||failed||locked)return;
    const who=first();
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
        step('map',{},who==='bunyol'?'user-galetes':'collect');break;
      }
      case 'item-cake':case 'item-bubble':case 'item-foot':case 'item-duckflight':
      case 'item-hatspider':case 'item-pillows':case 'item-ghost':case 'item-noise':{
        const kind=action.slice(5);
        if(s.log.some(a=>a.kind===kind)){step('caught',{},who==='bunyol'?'bunyol-riure':'noise-b',false);break}
        step('pair',{kind},trucs[kind].so);break;
      }
      case 'try-another':step('find',{},null,false);break;
      case 'join':{
        locked=true;
        const el=view.querySelector('.held'),target=view.querySelector('.target');
        const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();
        const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
        el.animate([{translate:'0px 0px'},{translate:dx/2+'px '+(dy/2-60)+'px',rotate:'18deg'},{translate:dx+'px '+dy+'px',scale:.7}],
          {duration:reduce()?1:490,fill:'forwards',easing:'ease-in-out'});
        fx(s.kind==='hatspider'?'spider':s.kind==='noise'?'noise-b':'create');
        delay(()=>step('armed'),reduce()?20:530);break;
      }
      case 'set':case 'sneak':{
        locked=true;
        const el=view.querySelector('.fusion');
        el.animate([{left:'46%',top:'11%'},{left:'18%',top:'42%',scale:.22,opacity:.8}],{duration:reduce()?1:450,fill:'forwards',easing:'ease-in'});
        fx(s.kind==='noise'?'noise-a':'collect');
        delay(()=>step('sneak'),reduce()?20:460);break;
      }
      case 'again':step('sneak',{},null,false);break;
      case 'pull':
        if(!canPull){step('early',{},'noise-b',false);break}
        step('impact');break;
      case 'repeat':step('impact',{},null,false);break;
      case 'move':{
        const turn=s.turn+1,log=[...s.log,{place:s.place,kind:s.kind,who}];
        const page=turn===4?'chase':turn===2?'bait':'map';
        step(page,{turn,log,kind:null,place:null},turn===4?'clock':'user-toniet-riure');break;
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
      default:
        if(action.startsWith('room-')){
          const place=action.slice(5);
          const target=view.querySelector('[data-do="'+action+'"]');
          if(!target)return;
          locked=true;
          const el=view.querySelector('.actor');
          const [x,y]=rooms[place].xy;
          const startX=parseFloat(el.style.getPropertyValue('--x')),startY=parseFloat(el.style.getPropertyValue('--y'));
          el.animate([{left:startX+'%',top:startY+'%'},{left:((startX+x)/2)+'%',top:((startY+y)/2-2)+'%'},{left:x+'%',top:y+5+'%'}],{duration:reduce()?1:640,fill:'forwards',easing:'ease-in-out'});
          fx(who==='bunyol'?'cookies':'collect');
          delay(()=>step('find',{place}),reduce()?15:675);
        }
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
    status.hidden=true;so.hush();s=history.pop();render();
  }
  function askExit(){
    if(!host||leaving||loading||exitPanel||failed||locked||['sneak','impact','run'].includes(s.page))return;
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
    if(!b||loading||locked)return;
    so.unlock();
    gesture={id:e.pointerId,b,rev:revision,x:e.clientX,y:e.clientY};
    b.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    const g=gesture;
    if(!g||e.pointerId!==g.id)return;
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
    if(['set','carry'].includes(g.b.dataset.do)){
      g.b.style.translate=(e.clientX-g.x)+'px '+(e.clientY-g.y)+'px';
    }
    if(g.b.dataset.do==='pull'){
      g.b.style.translate='0 '+Math.min(Math.max(0,e.clientY-g.y),view.clientHeight*.13)+'px';
    }
  });
  function finish(e){
    const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;
    g.b.style.translate='';g.line?.remove();
    if(e.type!=='pointerup'||revision!==g.rev||!g.b.isConnected)return;
    const r=g.b.getBoundingClientRect(),x=e.clientX,y=e.clientY;
    if(['trace','carry','set'].includes(g.b.dataset.do)){
      const sel={trace:'[data-do^="room-"]',carry:'[data-do="join"]',set:'[data-do="sneak"]'}[g.b.dataset.do];
      for(const to of view.querySelectorAll(sel)){
        const rect=to.getBoundingClientRect(),pad=Math.min(rect.width*.55,50);
        if(x>rect.left-pad && x<rect.right+pad && y>rect.top-pad && y<rect.bottom+pad){
          play(to.dataset.do);return;
        }
      }
      if(g.b.dataset.do!=='set'||Math.hypot(x-g.x,y-g.y)>20)return;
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
