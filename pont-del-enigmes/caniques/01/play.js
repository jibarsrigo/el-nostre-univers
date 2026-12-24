const $=id=>document.getElementById(id),stage=$('stage'),R=30,dt=1/240,g=850*5/7;
const transforms=new Map();
function transform(id,value){
 if(transforms.get(id)===value)return;
 transforms.set(id,value);$(id).setAttribute('transform',value);
}
const tr=(id,x,y)=>transform(id,`translate(${x} ${y})`);
const rotate=(id,a,x,y)=>transform(id,`rotate(${a} ${x} ${y})`);
function opacity(id,k){
 const style=$(id).style;
 if(style.opacity!==String(k))style.opacity=k;
}
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t));
const hypot=Math.hypot;
const paths={},data={};
const turn=Math.atan(5/3), ex=100*(1-Math.cos(turn)),ey=220+100*Math.sin(turn);
const ya=ey+.6*(195-ex),yb=ey+.6*(210-ex),ax=365+48*Math.cos(turn),ay=ya+48*(1+Math.sin(turn));
function path(id,d){
 const el=document.createElementNS(stage.namespaceURI,'path');el.setAttribute('d',d);
 const length=el.getTotalLength(),samples=[];
 for(let i=0;i<=Math.ceil(length);i++){
  const p=el.getPointAtLength(i);samples.push([p.x,p.y]);
 }
 const at=s=>{
  const z=Math.max(0,Math.min(length,s)),i=Math.min(samples.length-2,Math.floor(z));
  const f=(z-i)/Math.min(1,length-i);
  return samples[i].map((v,j)=>v+f*(samples[i+1][j]-v));
 };
 paths[id]={length,at};data[id]={d,length};
}
path('feed','M560 194V220');
for(const [id,k] of [['A',-1],['B',1]]){
 path(id,`M560 220 A100 100 0 0 ${k<0?1:0} ${560+k*ex} ${ey} L${k<0?365:770} ${k<0?ya:yb}`);
}
path('elbow',`M365 ${ya} A48 48 0 0 0 ${ax} ${ay} C545 ${ay} 820 502 940 502`);
path('camway',`M770 ${yb} C856 ${yb+51.6} 847 502 940 502`);
path('join','M940 502H1030');
path('back','M1030 170 C865 170 710 194 560 194');
let side='A',phase='ready',part='',s=0,v=0,t=0,x=560,y=194,spin=0,age=0,dir=-1;
let wheel=0,angle=0,events=[],outcome='',strike=null,shots=0,won=false,changed=false;
let last=0,acc=0,held=null,tip=0,ack=0;
const evt=name=>{events.push({name,t,x,y,v,side});Pont.so(name)};
function branch(k){
 const frame=Math.round(6*(k+1)),sign=k<0?-1:1;
 tr('diverter',-170*(frame%7),-134*Math.floor(frame/7));
 rotate('knob',k*29,560,405);
 transform('arrow',sign<0?'':'translate(1120 0) scale(-1 1)');
}
function init(){
 phase='ready';part='';s=v=t=spin=angle=age=tip=ack=acc=last=0;x=560;y=194;
 events=[];strike=null;outcome='';held=null;dir=side==='A'?-1:1;branch(dir);draw();
}
function launch(){
 phase='run';part='feed';s=v=t=age=acc=last=0;events=[];strike=null;outcome='';changed=false;shots++;evt('start');
}
// Segundos relativos al contacto. La animación y los eventos comparten reloj.
const cue={air:.09,hair:.18,snout:.46,sneeze:.70,laugh:1.04};
const reactions={A:Object.entries(cue).map(([name,delay])=>[delay,name]),B:[[.09,'floor'],[.24,'star'],[.26,'tips'],[.52,'rabbit']]};
function step(){
 t+=dt;tip=Math.max(0,tip-dt);ack=Math.max(0,ack-dt);
 if(phase==='switch'){
  age+=dt;
  if(age>=.36){side=side==='A'?'B':'A';dir=-dir;phase='ready';changed=true;branch(dir)}
  return;
 }
 if(phase!=='run')return;
 if(strike!==null){
  for(const [delay,name] of reactions[side]){
   if(t-strike>=delay&&t-strike-dt<delay){
    evt(name);
    if(name==='laugh'||name==='rabbit'){outcome=side;won=true}
   }
  }
 }
 if(part==='lift'){
  // Movimiento motorizado del cangilón. Velocidad tangencial de entrada y salida.
  v=Math.min(195,v+dt*320);
  angle=Math.min(Math.PI,angle+dt*v/166);
  x=1030+166*Math.sin(angle);y=336+166*Math.cos(angle);
  if(angle===Math.PI){wheel+=Math.PI;angle=0;part='back';s=0;evt('unload')}
  return;
 }
 const route=paths[part],left=route.length-s;
 const [xi,yi]=route.at(s-1),[xf,yf]=route.at(s+1);
 let a=g*(yf-yi)/hypot(xf-xi,yf-yi);
 if(part==='join')a=Math.min(0,(195**2-v*v)/(2*left));
 if(part==='back'&&left<=115)a=-v*v/(2*left);
 const ds=Math.min(left,Math.max(0,v*dt+a*dt*dt/2));
 s+=ds;v=Math.sqrt(Math.max(0,v*v+2*a*ds));[x,y]=route.at(s);
 spin+=ds/R*(part==='back'||part==='A'||part==='elbow'&&s<49?-1:1);
 if(left-ds>.002)return;
 [x,y]=route.at(route.length);s=0;
 if(part==='feed'){part=side;evt('pivot')}
 else if(part==='A'||part==='B'){
  strike=t;evt(side==='A'?'press':'cam');v*=side==='A'?.67:.68;evt('residual');part=side==='A'?'elbow':'camway';
 }else if(part==='elbow'||part==='camway'){part='join';evt('join')}
 else if(part==='join'){part='lift';evt('load')}
 else if(part==='back'){phase='ready';part='';v=0;evt('stop')}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const poses=[['tinet','tinet-aire','tinet-nas','tinet-esternut'],['meli','meli-somriu','meli-riu']];
const showing=[];
function pose(group,index){
 if(showing[group]===index)return;
 showing[group]=index;
 for(const [i,name] of poses[group].entries())$(name).style.display=i===index?'':'none';
}
// El reloj solo arranca en el contacto de B. El trazo queda bajo la capa de la bola.
const arc=$('arc'),distance=arc.getTotalLength();
function magic(z){
 const lit=z>0&&z<.60,still=reduced.matches;
 const u=ease((z-.09)/.15);
 const travel=lit&&!still&&z>=.09&&z<.36;
 opacity('wake',travel?1-ease((z-.24)/.12):0);
 if(travel){
  const tail=100*ease((z-.24)/.12);
  for(const path of [arc,$('thread')])path.setAttribute('stroke-dasharray',`0 ${tail} ${100*u-tail} 110`);
 }
 const glow=lit?ease(z/.055)*(1-ease((z-.215)/.025)):0;
 opacity('spark',glow);
 if(glow){
  const q=arc.getPointAtLength(still?0:distance*u);
  tr('spark',q.x,q.y);
 }
 opacity('flash',lit&&z>=.24?(1-ease((z-.31)/.29))*.95:0);
}
function draw(){
 if(phase==='switch')branch(dir*(1-2*ease(age/.36)));
 const z=strike===null?-1:t-strike;
 const push=ease(z/.09)*(1-ease((z-.16)/.27));
 const A=events[0]?.side==='A'&&z>=0,B=events[0]?.side==='B'&&z>=0;
 const squash=A?push:0;
 transform('bellows',`translate(0 ${449*.45*squash}) scale(1 ${1-.45*squash})`);
 tr('plate',0,15*squash);
 opacity('air',A&&z>=cue.air&&z<cue.snout?(reduced.matches?.55:1):0);
 opacity('sneeze',A&&z>=cue.sneeze&&z<cue.laugh&&!reduced.matches?1:0);
 pose(0,!A||z<cue.hair||z>=cue.laugh?0:z<cue.snout?1:z<cue.sneeze?2:3);
 pose(1,!A||z<cue.sneeze||z>=cue.laugh+1.12?0:z<cue.laugh||z>=cue.laugh+.82?1:2);
 const depression=B?ease(z/.09)*(1-ease((z-.43)/.23)):0;
 rotate('cam',8+23*depression,747,435);
 magic(B?z:-1);
 // Una única silueta. Primero se ven las puntas, después la cara y las patas.
 const rise=B?.30*ease((z-.24)/.065)+.70*ease((z-.345)/.175):0;
 opacity('base',rise>0?1:0);tr('base',0,-62*rise);
 opacity('ears',outcome==='A'&&phase==='ready'&&side==='A'?1:0);
 opacity('rabbit',rise>0?1:0);tr('rabbit',0,86*(1-rise));
 const theta=wheel+angle;
 rotate('wheel',-theta*180/Math.PI,1030,336);
 for(let i=0;i<2;i++){
  const bx=1030+(i?-1:1)*166*Math.sin(theta),by=336+(i?-1:1)*166*Math.cos(theta);
  const rear=bx<1029.99;
  if(rear&&$('bucket'+i).parentNode!==$('rear'))$('rear').append($('bucket'+i),$('lip'+i));
  if(!rear&&$('bucket'+i).parentNode===$('rear')){
   $('shadow').before($('bucket'+i));stage.append($('lip'+i));
  }
  // El cristal frontal aparece solo al entrar en la boca de la cubeta.
  opacity('lip'+i,rear?0:ease((68-hypot(x-bx,y-by))/32));
  tr('bucket'+i,bx,by);tr('lip'+i,bx,by);
 }
 tr('shadow',x,y+27);tr('ball',x,y);rotate('vein',spin*180/Math.PI,0,0);
 opacity('arrow',phase==='ready'?1:0);
 if($('secondary').hidden===won)$('secondary').hidden=!won;
 opacity('secondary',ack>0?.6:1);
 const label=changed?'I ARA, QUÈ PASSARÀ?':outcome?'MOU LA PALANCA!':'TOCA LA CANICA!';
 if($('mission-text').textContent!==label)$('mission-text').textContent=label;
 if(stage.dataset.phase!==phase){
  $('mission').style.visibility=phase==='ready'?'visible':'hidden';
  stage.dataset.phase=phase;
 }
 if(stage.dataset.part!==part)stage.dataset.part=part;
 $('lever').classList.toggle('hot',tip>0&&!!outcome&&!changed);
 $('ball').classList.toggle('hot',tip>0&&(!outcome||changed));
}
for(const id of ['bucket','lip']){
 const el=$(id),copy=el.cloneNode(true);el.id=id+'0';copy.id=id+'1';el.after(copy);
}
function tick(now){
 if(phase==='exit')return;
 if(last&&!document.hidden)acc+=Math.min(.1,(now-last)/1000);
 last=now;
 if(phase!=='ready'||tip||ack){
  while(acc>=dt){step();acc-=dt}draw();
 }else acc=0;
 requestAnimationFrame(tick);
}
function point(e){
 const p=stage.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(stage.getScreenCTM().inverse());
}
// El trazo de contacto hereda el mismo giro y reflejo que la flecha visible.
const arrowHit=$('arrowLine').cloneNode();
arrowHit.id='arrowHit';
arrowHit.setAttribute('stroke','transparent');
arrowHit.setAttribute('stroke-width',28);
arrowHit.style.cursor='pointer';
$('arrow').append(arrowHit);
function action(p){
 if(hypot(p.x-560,p.y-194)<=50)return 'ball';
 const local=p.matrixTransform($('arrow').getCTM().inverse().multiply(stage.getCTM()));
 if(hypot(p.x-560,p.y-388)<=50||arrowHit.isPointInStroke(local))return 'lever';
}
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button||held||phase!=='ready')return;
 held={id:e.pointerId,key:action(point(e))};stage.setPointerCapture(e.pointerId);
};
stage.onlostpointercapture=stage.onpointercancel=e=>{if(held?.id===e.pointerId)held=null};
stage.onpointerup=e=>{
 if(held?.id!==e.pointerId)return;
 const key=held.key;held=null;
 if(!key||key!==action(point(e))||phase!=='ready')return;
 tip=0;
 if(key==='ball')launch();
 else{phase='switch';age=0}
 draw();
};
$('hint').onclick=()=>{if(phase==='ready')tip=1.2};
$('retry').onclick=init;
$('secondary').onclick=()=>{if(won)Pont.sortir(true)};
$('back').onclick=()=>{phase='exit';held=null;Pont.sortir()};
document.addEventListener('visibilitychange',()=>{last=0;held=null});
window.report=()=>structuredClone({phase,side,shots,outcome,part,events,x,y,v,won});
window.geometry=data;
async function start(){
 const files=new Set([...stage.querySelectorAll('image')].map(el=>el.href.baseVal));
 await Promise.all([...files].map(async src=>{
  const img=new Image();img.src=src;await img.decode();
 }));
 init();$('app').classList.add('loaded');requestAnimationFrame(tick);
}
start().catch(Pont.error);
