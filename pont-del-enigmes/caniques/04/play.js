const $=id=>document.getElementById(id),stage=$('stage'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,k,v)=>{if($(id).getAttribute(k)!==String(v))$(id).setAttribute(k,v)};
const transform=(id,v)=>set(id,'transform',v);
const tr=(id,x,y)=>transform(id,'translate('+x+' '+y+')');
const offset=(p,r)=>[p.x-r*p.ty,p.y+r*p.tx];
function line(d,w,color,extra=''){
 return '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="none" '+extra+'/>';
}

let high=0,track=routes[0],b=track.newBall(),held=null,shots=0,previous=null,trace=[];
let help='',hintTime=0,nextHint=false,exited=false,ack=0,next=0,last=0,acc=0;
let moving=null,changed=false,queued=false;
let channel=-1,visiblePose='';
function ramp(h){
 const n=Math.round(12*h);
 if(n!==channel){
  for(const key of ['canal','vora']){
   if(channel>=0)set(key+channel,'display','none');
   set(key+n,'display','inline')
  }
  channel=n
 }
 transform('inici','translate(145 '+(280-120*h)+') rotate('+(90+Math.atan2(42-15*h,65)*180/Math.PI)+')');
 tr('lever',55,280-120*h);tr('vacant',55,160+120*h);
 transform('chevron',h<.5?'rotate(180)':'rotate(0)');
 if(b.phase==='ready')b.y=280-120*h
}
function ui(){
 for(const id of ['ball','selector','trail'])$(id).classList.toggle('lit',id===help);
 $('secondary').hidden=b.phase!=='done';
 $('secondary').style.opacity=ack>0?.6:1
}
$('drops').innerHTML=Array.from({length:11},(_,i)=>'<ellipse rx="'+(2+i%4)+'" ry="'+(4+i%5)+'"/>').join('');
function splash(){
 const wet=b.phase==='splash';
 set('splash','visibility',wet?'visible':'hidden');
 if(!wet)return;
 tr('splash',b.x,water);
 const t=b.age,k=clamp(t/.73,0,1);
 set('wave','rx',8+64*k);set('wave','ry',2+11*k);set('wave','opacity',1-k);
 const rise=Math.sin(Math.PI*clamp(t/.46,0,1))*(reduced.matches?16:37);
 set('foam','d','M-40 1Q-23 0 -29 '+(-rise)+'L-12 '+(-rise*.47)+'L-2 '+(-rise*1.35)+'L11 '+(-rise*.43)+'L25 '+(-rise*.96)+'Q22 0 42 1Q0 14 -40 1Z');
 set('foam','opacity',1-smooth((t-.24)/.28));
 for(const [i,e] of Array.from($('drops').children).entries()){
  const x=(i-5)*(1.6+22*t),y=425*t*t-(215+((i*71)%130))*t;
  e.setAttribute('transform','translate('+x+' '+y+') rotate('+(i-5)*8+')');
  e.setAttribute('opacity',!reduced.matches&&y<0?1-k:0)
 }
}
const ull = {repos:[17.3,-96.1], vol:[23.9,-100.1], arribada:[14.1,-86.6]};
function acting(state,reduce){
 const {phase,age:u}=state;
 let name='repos',dx=0,dy=0,angle=0;
 let k=1,c=0;
if (phase === 'jump') {
  name = u < .14 ? 'repos' : u < .74 ? 'vol' : 'arribada';
  const h = smooth(u);
  const X = 17.3 - 3.2*h + 17*Math.sin(Math.PI*u)**2;
  const Y = -96.1 + 9.5*h;
  angle = reduce ? 0 : name === 'vol' ? 22*smooth((u-.14)/.55)
        : name === 'arribada' ? 18*(1-smooth((u-.74)/.26)) : 0;
  const a = angle*Math.PI/180, [x,y] = ull[name];
  dx = X - x*Math.cos(a) + y*Math.sin(a);
  dy = Y - x*Math.sin(a) - y*Math.cos(a);
}
if (phase === 'leaf') {
  const t = smooth(u/.15) * (1-smooth((u-.15)/.13));
  name = 'repos';
  k = 1 - (reduce ? .05 : .10)*t;
  c = -(reduce ? .018 : .036)*t;
}
if (phase === 'land') {
  if (u < .06) name = 'arribada';
  else {
    name = 'repos';
    const t = 1-smooth((u-.15)/.23);
    k = 1-(9.5/96.1)*t;
    c = (3.2/96.1)*t;
  }
}
return {name,dx,dy,angle,k,c};
}
function drawFrog(f){
 const {name,dx,dy,angle,k,c}=acting(b,reduced.matches);
 tr('frog',f.x,f.y);
 if(name!==visiblePose){
  if(visiblePose)set(visiblePose,'display','none');
  set(name,'display','inline');visiblePose=name
 }
 transform(name, 'translate('+dx+' '+dy+') rotate('+angle+') matrix(1 0 '+c+' '+k+' 0 0)');
}
function draw(){
 const f=pose(b,reduced.matches),wet=b.phase==='splash';
 tr('first',0,f.a);tr('second',0,f.z);
 drawFrog(f);
 tr('feet',f.x,b.phase==='jump'?515:f.y);set('feet','opacity',b.phase==='jump'?.18:1);
 const sub=wet?smooth(b.age/.25):0;
 tr('ball',b.x,b.y+f.a+sub*41);
 transform('vein','rotate('+b.angle*180/Math.PI+')');
 set('ball','opacity',1-sub);
 let p=track.sample(b.s),[x,y]=offset(p,R);
 if(moving){x=145;y=b.y+R}
 const rolling=b.phase==='rail'||b.phase==='ready';
 transform('shadow',rolling?'translate('+x+' '+y+') rotate('+Math.atan2(p.ty,p.tx)*180/Math.PI+')':'translate('+b.x+' '+(water+f.a)+')');
 set('shadow','opacity',wet?0:b.phase==='air'?.14+.7*(b.y-380)/125:.92);
 splash();
 if(stage.dataset.phase!==b.phase){stage.dataset.phase=b.phase;ui()}
}
function clearHelp(){help='';hintTime=0}
function trail(){
 if(!previous)return;
 const pts=previous.trace.filter(p=>p.phase==='air'||p.phase==='splash');
 const d='M460 380L'+pts.map(q=>[q.x,q.y]).join(' L');
 const dots='stroke-linecap="round" stroke-dasharray=".1 17"';
 $('trail').innerHTML=line(d,10,'#623677',dots)+line(d,6,'#ffedaa',dots)+
  '<ellipse cx="'+bTrailX()+'" cy="535" rx="26" ry="7" stroke="#fff1cd" stroke-width="3" fill="none"/>';
 b.age=0
}
function bTrailX(){return previous.events.at(-1).x}
function cancel(){
 queued=false;
 if(exited)return;
 const d=held;held=null;
 if(d&&stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id)
}
function reset(){
 cancel();moving=null;queued=false;track=routes[high];b=track.newBall();b.age=0;previous=null;trace=[];
 last=acc=ack=0;clearHelp();nextHint=false;$('trail').replaceChildren();ramp(high);draw();ui()
}
function choose(to){
 if(high===to)return;
 const from=moving?moving.current:high;
 high=to;reset();changed=true;
 if(!reduced.matches){moving={from,current:from,t:0};ramp(from);draw()}
}
function launch(){
 reset();changed=false;shots++;b=shot(track);draw()
}
function tick(){
 if(hintTime>0&&(hintTime-=DT)<=0){clearHelp();ui()}
 if(ack>0&&(ack-=DT)<=0)ui();
 if(moving){
  moving.t+=DT;moving.current=moving.from+(high-moving.from)*smooth(moving.t/.32);
  return
 }
 if(b.phase==='ready'){
  if(previous&&b.age<=4){b.age+=DT;if(b.age>4)$('trail').replaceChildren()}
  return
 }
 if(b.phase==='done')return;
 advance(b,track);
 trace.push({x:b.x,y:b.y,t:b.t,phase:b.phase,s:b.s,angle:b.angle});
 if(b.phase==='splash'&&b.age>=.9){
  previous={trace,events:b.events};trace=[];b=track.newBall();nextHint=false;trail()
 }
}
function frame(now){
 if(exited)return;
 if(!document.hidden&&last&&(moving||hintTime>0||ack>0||previous&&b.age<=4||!['ready','done'].includes(b.phase))){
  acc+=Math.min(.1,(now-last)/1000);
  while(acc>=DT){tick();acc-=DT}
  if(moving){ramp(moving.current);if(moving.t>=.32){moving=null;if(queued)launch()}}
  draw()
 }
 last=now;requestAnimationFrame(frame)
}
function point(e){
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(stage.getScreenCTM().inverse());
 return {x:p.x,y:p.y}
}
const onLever=p=>p.x>=12&&p.x<=95&&p.y>=119&&p.y<=324;
const onBall=p=>Math.hypot(p.x-b.x,p.y-b.y)<=48||!!moving&&Math.hypot(p.x-145,p.y-track.start.y)<=48;
stage.onpointerdown=e=>{
 if(held||!e.isPrimary||e.button!==0||b.phase!=='ready')return;
 const p=point(e),kind=onLever(p)?'choose':onBall(p)?'launch':null;
 if(!kind)return;
 held={id:e.pointerId,kind,...p};stage.setPointerCapture(e.pointerId)
};
stage.onpointerup=e=>{
 if(e.pointerId!==held?.id)return;
 const d=held,p=point(e);held=null;
 if(d.kind==="launch"&&Math.hypot(p.x-d.x,p.y-d.y)<13){if(moving)queued=true;else launch()}
 else if(d.kind==='choose'&&onLever(p)){
  const to=Math.abs(p.y-d.y)>15?Number(p.y<220):1-high;
  choose(to)
 }
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(held?.id===e.pointerId)cancel()};
$('retry').onclick=reset;
function showHint(){
 if(b.phase!=='ready'||held)return;
 help=previous?(nextHint?'selector':'trail'):changed?(nextHint?'selector':'ball'):(nextHint?'ball':'selector');
 if(help==='trail')trail();
 nextHint=!nextHint;hintTime=2;ui()
}
// Tras arrastrar, Chromium puede entregar el toque completo sin generar click.
// Un toque real termina aquí. Ratón y teclado conservan el click del botón.
const hintButton=$('hint');
let hintTouch=null;
hintButton.onpointerdown=e=>{
 if(e.pointerType==='touch'&&e.isPrimary)hintTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
};
hintButton.onpointercancel=e=>{if(hintTouch?.id===e.pointerId)hintTouch=null};
hintButton.onpointerup=e=>{
 if(e.pointerId!==hintTouch?.id)return;
 const start=hintTouch;hintTouch=null;
 if(Math.hypot(start.x-e.clientX,start.y-e.clientY)>12)return;
 if(hintButton.contains(document.elementFromPoint(e.clientX,e.clientY)))showHint();
};
hintButton.onclick=e=>{
 if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)return;
 showHint();
};
$('secondary').onclick=()=>{if(b.phase==='done'&&!ack){Pont.sortir(true)}};
$('back').onclick=()=>{cancel();exited=true;Pont.sortir()};
document.addEventListener('visibilitychange',()=>{last=0;cancel()});
window.addEventListener('blur',cancel);
window.addEventListener('resize',cancel);
window.report=()=>structuredClone({high,moving:!!moving,shots,help,phase:exited?'exit':b.phase,events:b.events,previous,next});
async function startGame(){
 const files=['ui-boto-lila.webp','ui-cartela-instruccio.webp','ui-cartela-titol.webp','ui-cartela-secundaria.webp'];
 await Promise.all(files.map(src=>{const img=new Image();img.src='../../assets/'+src;return img.decode()}));
 const art=new Set(Array.from(stage.querySelectorAll('image'),el=>el.getAttribute('href')));
 await Promise.all([...art].map(src=>{const img=new Image();img.src=src;return img.decode()}));
 reset();$('app').classList.add('loaded');requestAnimationFrame(frame);
}
startGame().catch(Pont.error);
