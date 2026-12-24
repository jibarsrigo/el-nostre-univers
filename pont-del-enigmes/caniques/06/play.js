'use strict';
// Coordenades locals de la màquina. L'escena i els tocs comparteixen la mateixa matriu.
const $=id=>document.getElementById(id), stage=$('stage'), world=$('world');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,k,v)=>{if($(id).getAttribute(k)!==String(v))$(id).setAttribute(k,v)};
const move=(id,x,y,a=0)=>set(id,'transform','translate('+x+' '+y+') rotate('+a+')');
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const pos=(x,y)=>({x,y}),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const tray=[pos(193,224),pos(927,224)],target=[pos(388,360.5),pos(732,360.5)];
const start=[pos(475,166),pos(645,166)], fitted=[false,false], freed=[false,false];
const balls=[],dt=1/240;
let phase,turn,age,tilt,selected,held,hint=-1,last=0,acc=0,frame,shaken=false;
function reset(){
 cancel(); Pont.atura();phase='ready';turn=0;age=tilt=0;last=acc=0;
 selected=hint=-1;shaken=false;
 for(let i=0;i<2;i++){balls[i]={...start[i],s:0};freed[i]=false}
 draw();
}
function launch(){
 phase='roll';age=0;hint=selected=-1;last=acc=0;Pont.so('start');
}
function advance(){
 const i=turn,b=balls[i],dir=i?1:-1;
 age+=dt;
 if(phase==='roll'){
  // Quadràtica del tub superior, coll vertical i rodolament als tres trams.
  const t=age,q=clamp(t/.63)**1.55;
  let x=475+85*q*q,y=166+70*q+2*q*q;
  if(t>.63){x=560;y=238+58*clamp((t-.63)/.23)}
  if(t>.86){
   const u=t-.86,s=160*u+106*u*u;
   x=560-s;
   if(s<=114)y=296+s*44/114;
   else{
    if(i===0){if(s>142&&!tilt)Pont.so('tilt');tilt=ease((s-142)/128)}
    if(fitted[i]){
     y=s<230?340+(s-114)*41/116:381+(s-230)*36/91;
     if(s>=321){
      x=239;y=417;freed[i]=true;phase='swim';age=0;Pont.so('hit');
     }
    }else{
     // La xarxa només rep bolles que han sortit de la vora d'aquest braç.
     const drop=(s-114)/320;
     x=446-260*drop;
     y=340+87*drop+620*drop*drop;
     if(y>=410){y=410;phase='miss';age=0;Pont.so('net')}
    }
   }
  }
  x=i?1120-x:x;
  b.s+=dir*Math.hypot(x-b.x,y-b.y);b.x=x;b.y=y;
 }else if(phase==='swim'||phase==='miss'){
  if(!i && tilt<1){if(!tilt)Pont.so('tilt');tilt=Math.min(1,tilt+dt*2.35)}
  if(phase==='swim' && age>=.21 && age-dt<.21)Pont.so('quac');
  if(phase==='swim'&&freed.every(Boolean)&&age>=1.48&&!shaken){shaken=true;Pont.so('bell')}
  if(age>=(phase==='miss'?.96:shaken?2.36:1.55)){
   if(!i){turn=1;phase='ready';tilt=1;age=0}
   else if(freed.every(Boolean)){phase='done';age=0}
   else{phase='recover';age=0}
  }
 }else if(phase==='recover'&&age>1.3){reset();hint=fitted.findIndex(f=>!f)}
}
// Durant la renovació de la memòria cau també pot arribar el dibuix anterior.
const teVora=$('beamFront')!==null;
function draw(){
 stage.dataset.phase=phase;
 move('beam',560,296,(2*tilt-1)*21.1);
 if(teVora)set('beamFront','transform',$('beam').getAttribute('transform'));
 set('arrow','transform',tilt>.5?'scale(-1 1)':'scale(1 1)');
 const rest=phase==='ready';
 for(let i=0;i<2;i++){
  const sign=i?1:-1,b=balls[i],active=rest&&turn===i;
  const drag=held?.i===i&&held.drag;
  const p=drag?held.p:fitted[i]?target[i]:tray[i];
  move('piece'+i,p.x,p.y,sign*19.47);
  $('piece'+i).classList.toggle('glow',selected===i||hint===i||!!drag);
  set('gap'+i,'opacity',fitted[i]?0:1);
  if(teVora){
   move('pieceFront'+i,388,360.5,-19.47);
   set('pieceFront'+i,'opacity',fitted[i]?1:0);
  }
  set('gap'+i,'stroke-width',hint===i||selected===i||drag?8:4);
  move('ball'+i,b.x,b.y);
  set('core'+i,'transform','rotate('+(b.s*180/Math.PI/27)+')');
  set('halo'+i,'opacity',active?hint===2?1:.62:0);
  $('ball'+i).classList.toggle('active',active);
  $('ball'+i).classList.toggle('launch',active);
  $('ball'+i).classList.toggle('wait',turn<i);
  set('stop'+i,'visibility',turn<i?'visible':'hidden');
  const t=freed[i]?turn===i&&phase==='swim'?age:4:0;
  if(teVora)move('lock'+i,244,506,92*ease(t/.36));
  else move('lock'+i,0,-66*ease(t/.32));
  const q=ease((t-.23)/1.18), wave=Math.sin(q*Math.PI);
  const a=shaken&&phase==='swim'?clamp((age-1.48)/.86):0;
  const shake=reduced.matches?0:Math.sin(6*Math.PI*a)*Math.sin(Math.PI*a);
  move('duck'+i,560+sign*(419-307*q),550+14*q-(reduced.matches?0:wave*(9+3*Math.sin(q*15))));
  move('pose'+i,0,-Math.abs(shake)*6,sign*shake*11);
  set('drops'+i,'opacity',Math.sin(Math.PI*a));
 }
 const guide=hint>=0&&hint<2?hint:selected;
 set('hintPath','d',rest&&hint===2?(turn?'M720 150H693L706 139M693 150L706 161':'M400 150H427L414 139M427 150L414 161'):guide>=0&&rest&&!fitted[guide]&&!held?.drag?
   (guide?'M868 253Q788 260 751 321':'M252 253Q332 260 369 321'):'');
 $('secondary').hidden=phase!=='done';
 $('retry').classList.toggle('glow',phase==='recover');
}
function tick(now){
 if(document.hidden){last=0;return}
 if(phase!=='ready'&&phase!=='done'){
  if(last)acc+=Math.min(.075,(now-last)/1000);
  while(acc>=dt){acc-=dt;advance()}
  draw();
 }
 last=now;frame=requestAnimationFrame(tick);
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(world.getScreenCTM().inverse())}
function cancel(){
 const d=held;held=null;
 if(d&&stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);
 if(balls.length)draw();
}
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button||held||phase!=='ready')return;
 const p=point(e);
 let i=tray.findIndex((v,i)=>!fitted[i]&&dist(p,v)<78&&(turn===0||turn===i));
 let kind=i>=0?'piece':dist(p,start[turn])<47?'ball':'';
 if(!kind && selected>=0 && dist(p,target[selected])<79){i=selected;kind='gap'}
 if(!kind)return;
 held={id:e.pointerId,i,kind,down:p,p};stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
 if(held?.id!==e.pointerId||held.kind!=='piece')return;
 held.p=point(e);
 if(dist(held.p,held.down)>10){held.drag=true;draw()}
};
stage.onpointerup=e=>{
 if(held?.id!==e.pointerId)return;
 const d=held,p=point(e),i=d.i;held=null;hint=-1;
 if(d.kind==='ball'&&dist(p,start[turn])<49)launch();
 else if(i>=0&&dist(p,target[i])<79){
  fitted[i]=true;selected=-1;Pont.so('snap');
 }else if(d.kind==='piece'&&!d.drag&&dist(p,tray[i])<78)selected=selected===i?-1:i;
 draw();
};
stage.onlostpointercapture=stage.onpointercancel=e=>{if(held?.id===e.pointerId)cancel()};
$('hint').onclick=()=>{
 if(phase!=='ready'||held)return;
 const j=fitted.findIndex((f,i)=>!f&&i>=turn);
 hint=selected>=0?selected:j<0?2:j;draw();
};
$('retry').onclick=reset;
$('back').onclick=()=>Pont.sortir();
$('secondary').onclick=()=>{
 if(phase!=='done')return;
 if(!$('secondary').querySelector('img')){Pont.sortir();return}
 if(parent!==window)Pont.sortir(true);
 else {Pont.atura();location.replace('../07/index.html?so='+(Pont.silenci?'0':'1'))}
};
addEventListener('blur',cancel);addEventListener('resize',cancel);
document.addEventListener('visibilitychange',()=>{
 cancelAnimationFrame(frame);last=acc=0;cancel();
 if(!document.hidden)frame=requestAnimationFrame(tick);
});
window.report=()=>structuredClone({phase,turn,tilt,fitted,freed,balls,selected,hint,shaken});
async function startGame(){
 const files=new Set([...stage.querySelectorAll('image')].map(img=>img.href.baseVal));
 await Promise.all([...files].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 reset();$('app').classList.add('loaded');frame=requestAnimationFrame(tick);
}
startGame().catch(Pont.error);
