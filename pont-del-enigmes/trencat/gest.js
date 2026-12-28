/* Gestos d'una mà. Tot arrossegament es previsualitza damunt una còpia. */
let pin=null,rampStart=null,moving=0;
function point(x,y){let b=stage.getBoundingClientRect();return {x:(x-b.left)*W/b.width,y:(y-b.top)*H/b.height}}
function startTouch(e,t){
 if(drag||!e.isPrimary||e.button!==0||!running||$('pop').open)return;
 demo=null;
 let p=point(e.clientX,e.clientY);
 if(voyage&&roadDown(e,t,p))return;
 if(trial){
  if(trial.playing||!trial.problem||t)return;
  const h=trial.problem,near=Math.hypot(p.x-h.x,p.y-h.y)<86;
  if(h.type==='post'&&near){editAfter();p={x:X(h.i),y:profile(m,X(h.i))+83}}
  else if(near){editAfter();hint();return}
  else return
 }
 if(t)select(t);
 else if(awaitTool){awaitTool=false;focusControl();teach(false)}
 else if(!trial)focusControl();
 const raw=p;
 if(!t)p=assistedPoint(p);
 let k=!t&&chapter(m).rings?ringNear(p.x,p.y):null;
 if(k!=null&&tool!=='goma'&&tool!=='llapis')select('corda',false);
 let original=!t&&['corda','pilar'].includes(tool)?anchorAt(m,p.x,p.y):null;
 if(original&&isRope(m.anchor[original])!==(tool==='corda'))original=null;
 let source=tool==='corda'?(k??(original?+m.anchor[original].at(-1):pin)):null;
 let handle=!t&&tool==='falca'&&m.last?m.last.findIndex(i=>Math.hypot(p.x-X(i),p.y-profile(m,X(i)))<37):-1;
 e.currentTarget.setPointerCapture(e.pointerId);
 drag={...p,raw,id:e.pointerId,fromTool:!!t,original,source,handle,t:tool,pts:[p],moved:false};
}
function preview(g){
 let {t,x,y,pts,handle}=g;
 if(g.skimming||g.fromTool||x<L-84||x>R+84||y<194||y>698||pts[0].x<L-84||pts[0].x>R+84)return null;
 let z=copy(m);
 if(t==='llapis'&&shapeStroke(z,pts))return z;
 if(t==='forma'&&pull(z,x,y))return z;
 if(t==='falca'&&ramp(z,pts[0],{x,y},handle))return z;
 return null
}
function moveTouch(e){
 if(!drag||drag.id!==e.pointerId)return;
 let p=point(e.clientX,e.clientY),start=drag.pts[0];
 drag.moved ||=Math.hypot(p.x-drag.raw.x,p.y-drag.raw.y)>15;
 if(!drag.moved)p=start;
 drag.x=p.x;drag.y=p.y;drag.pts.push(p);
 if(drag.moved)drag.preview=preview(drag)
}
function endTouch(e){
 if(!drag||drag.id!==e.pointerId)return;
 moveTouch(e);let g=drag;drag=null;
 if(voyage&&roadUp(g))return;
 let {x,y,t,pts,moved,fromTool,original,source}=g;
 if(fromTool&&!moved)return;
 if(!fromTool&&!moved){
  let y0=profile(m,L);
  if(x<=343&&x>=17&&y>=y0-166&&y<y0+38){
   if(x>179&&y<y0-57&&chapter(m).loadable)cargo();else startTrial([m.id===1?'ducks':'cart']);return
  }
  if((free||m.id===6)&&Math.abs(x-762)<70&&y>250&&y<432&&!(m.plank[cell(x)]&&Math.abs(profile(m,x)-y)<58)&&!(t==='corda'&&source!=null)&&t!=='falca'&&t!=='llapis'){
   startTrial(['boat']);return
  }
 }
 if(x<L-74||x>R+74||y<165||y>754)return;
 let z=copy(m),ok=false,note='';
 if(!fromTool&&!moved&&original){
  moving=moving===original?0:original;pin=moving?source:null;
  guide=moving?{x:X(moving),y:profile(m,X(moving))+(t==='pilar'?91:-20)}:null;
  message(moving?'ARA TOCA EL LLOC ON VOLS MOURE EL SUPORT.':toolsHelp[t]);return
 }
 if(g.preview){z=g.preview;ok=true}
 else if(t==='taula'||t==='curt'){
  let slot=plankSlot(z,x,t==='taula'?4:2);
  if(slot&&Math.abs(profile(z,x)-y)<120){
   z.plank.fill(++z.serial,slot.a,slot.b);ok=true
  }else if(!z.plank[cell(x)]&&missing(z)?.size===2){note='AQUÍ HI CAP EL TAULÓ CURT.'}
 }else if(t==='falca'){
  if(!attached(m,snap(x))){message('PRIMER POSA-HI FUSTA.');return}
  if(!moved&&!fromTool){
   if(!rampStart){
    rampStart={x,y,handle:g.handle};if(voyage)roadEndPoint();else guideEnd();return
   }
   ok=ramp(z,rampStart,{x,y},rampStart.handle??-1);rampStart=null;guide=null
  }else if(fromTool){
   if(Math.abs(y-profile(m,x))<95){rampStart={x:X(snap(x)),y:profile(m,X(snap(x))),handle:-1};if(voyage)roadEndPoint();else guideEnd();return}
   message('TOCA ON VOLS QUE COMENCI LA RAMPA.');return
  }
  if(!ok)note='TRIA DOS LLOCS DIFERENTS DAMUNT LA FUSTA.'
 }else if(t==='forma')ok=pull(z,x,y,5);
 else if(t==='llapis'&&!moved){
  if(free&&!attached(z,snap(x))){note='DIBUIXA UN CAMÍ AMB EL DIT O EL LLAPIS.'}
  else ok=pull(z,x,y,4)
 }else if(t==='pilar'||t==='corda'){
  if(t==='corda'){
   let r=ringNear(x,y);
   if(r!=null){pin=r;moving=0;if(voyage)roadTie(r);else guideRope(r);return}
   if(source==null){message('PRIMER TOCA UNA ANELLA DAURADA.');guide={...ring(m.anchor.includes('corda0')?1:0)};return}
  }
  ok=support(z,t,x,y,source,original||moving);
  if(!ok)note=t==='pilar'?'CERCA UNA ROCA AMB FUSTA AL DAMUNT.':'TRIA UN PUNT LLIURE DE LA FUSTA MÉS A PROP.'
 }else if(t==='goma'){
  ok=removePiece(z,x,y);
  if(!ok&&!free&&m.plank[cell(x)]&&m.plank[cell(x)]<4)note='AQUESTA PEÇA ÉS FIXA.'
 }
 if(ok){
  if(missing(z)){
   note=missing(z).size===2?'QUEDA UN BUIT PETIT. HI CAP EL CURT.':'ENCARA QUEDA UN BUIT.'
  }else if(voyage&&!roadReport(z)){note=z.part===voyage.doc.span.length-1?'PROVAM EL VIATGE SENCER?':'HO PROVAM O MIRAM EL TRAM SEGÜENT?'}
  else if(t==='falca')note='MOU ELS EXTREMS DAURATS O PREM PROVA!';
  else if(t==='corda'&&z.id===4&&z.anchor.filter(isRope).length===1)note='JA HI HA UNA CORDA. HO PROVAM?';
  else if(t==='goma')note='PEÇA LLEVADA. QUÈ HI POSAM?';
  else note='COM HA QUEDAT? PREM PROVA!';
 }
 if(!ok||!commit(z,note,x,profile(z,x)+15)){
  if(lesson>=0)teach(false);
  else message(!ok&&note?note:toolsHelp[t]);
 }else if(t!=='goma')fx(t==='pilar'?'base':t==='corda'?'fibra':'fusta',.17)
}
function bindSurface(el,t){
 el.addEventListener('touchstart',ev=>{if(ev.cancelable)ev.preventDefault()},{passive:false});
 el.addEventListener('pointerdown',e=>startTouch(e,t));el.addEventListener('pointermove',moveTouch);el.addEventListener('pointerup',endTouch);
 for(let ev of ['pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null});
 if(t)el.addEventListener('click',e=>{if(e.detail===0)select(t)})
}
