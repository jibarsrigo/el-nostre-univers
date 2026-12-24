'use strict';
// Cada partida construeix un graf dirigit. Les peces, la física i la pintura comparteixen la mateixa corba.
const $=id=>document.getElementById(id),stage=$('stage'),S=stage.width/1280;
const ctx=stage.getContext('2d',{alpha:false}), fons=document.createElement('canvas');
fons.width=stage.width; fons.height=stage.height;
let c=ctx;
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), dt=1/180;
const art={}, rails={}, controls=[], starts=[], anchors=[], cfg={};
let level,sim,drag,chosen,guide,issue,attempts=0,dirty=true,last=0,acc=0,clock=0,frame,closed=false;
const assets=['01-vein','01-shine','02-pilar','03-biga','03-tambor','04-boto','05-campana','05-estrella','05-copa','05-copa-front','06-balanci','06-barrera','06-roseta','06-tram','06-xarxa','06-ones','03-anella','01-wheel'];
function pic(key,x,y,w,h=w,angle=0,flip=false){
 const img=art[key];c.save();c.translate(x,y);
 if(angle)c.rotate(angle);
 if(flip)c.scale(-1,1);
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}
function alpha(a,fn){c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function path(d,col,w=2,dash=[]){
 c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;
 c.setLineDash(dash);c.stroke(typeof d==='string'?new Path2D(d):d);c.restore();
}
function disc(x,y,r,col,stroke,w=2){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function light(x,y,r,color='#fff389'){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');disc(x,y,r,g);
}
function glow(x,y,r=34){
 alpha(.58,()=>light(x,y,r*1.65));
 disc(x,y,r,'#ffffff0d','#fff3ad',2.2);
}
function flecha(x,y,angle,size=1,col='#ffec8c'){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 const p=new Path2D('M-16 -4 H2 V-11 L18 0 L2 11 V4 H-16 Z');
 c.fillStyle=col;c.fill(p);path(p,'#793407',1.8);c.restore();
}
function cord(a,b,r=3){
 const d='M'+a+'L'+b;path(d,'#542d16',r+2);path(d,'#e1a245',r);path(d,'#ffec9f',r*.5,[3,4]);
}
function base(x,y,w=98){
 pic('03-biga',x,y,w,18);for(const d of [-1,1])pic('06-roseta',x+d*(w/2-9),y,16);
}
function banc(x,y,w=146,riu=true){
 for(const i of [-1,1]){
  const xx=x+w*i*.36;
  pic('02-pilar',xx,y+13,17,34);
  if(riu)pic('06-ones',xx,y+30,52,10);
 }
 base(x,y,w);
}
// Les peces giren al voltant del mateix eix. Els cavalls de darrere són més petits.
function carousel(x,y,width,t,dir){
 const img=art['e-carrusel'];
 if(t<=0||reduced.matches){pic('e-carrusel',x,y,width,width*444/385);return}
 const a=t<.5?t*t*2.35:2.35*(t-.25);
 c.save();c.translate(x,y);c.scale(width/385,width/385);c.translate(-192.5,-222);
 c.drawImage(img,0,332,385,112,0,332,385,112);
 const horses=Array.from({length:5},(_,i)=>a+i*TAU/5).sort((a,b)=>Math.cos(a)-Math.cos(b));
 for(const k of horses){
  const z=Math.cos(k),u=192+132*Math.sin(k)*dir,v=260+z*13+7*Math.sin(3*k),f=.78+z*.16;
  c.save();c.translate(u,v);c.scale(f*dir,f);c.globalAlpha=.84+z*.16;
  pic('06-barrera',0,0,(188+z*15)/f,14,Math.PI/2);
  c.drawImage(img,129,201,133,132,-66,-66,133,132);
  c.restore();
 }
 c.drawImage(img,0,0,385,200,0,0,385,200);
 for(let i=0;i<9;i++){
  const h=i*TAU/9+a;
  if(Math.cos(h)>0)light(192+165*Math.sin(h)*dir,391,21);
 }
 c.restore();
}
function pillar(x,y,end=565){
 if(end<y+22)return;
 pic('02-pilar',x,(end+y)/2,26,end-y);
 pic('06-roseta',x,y+12,26);
}
function at(r,s){
 const v=clamp(s/r.len)*(r.p.length-1),i=Math.min(Math.floor(v),r.p.length-2),t=v-i;
 const a=r.p[i],b=r.p[i+1];return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
}
function rail(id,d,next,mat='wood',opts={}){
 const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('d',d);
 const len=el.getTotalLength(),n=Math.ceil(len/3),p=[];
 for(let i=0;i<=n;i++){const a=el.getPointAtLength(i*len/n);p.push([a.x,a.y])}
 const r=rails[id]={id,d,len,p,next,mat,...opts};
 r.first=p[0];r.end=p[n];r.mid=at(r,len/2);
 return r;
}
function start(id,mark=null){starts.push({id,mark})}
function slot(key,x,y,spot,img,w=102,h=45,angle=0){
 cfg[key]=0;controls.push({key,kind:'slot',home:[x,y],spot,img,w,h,angle,loc:()=>cfg[key]?spot:[x,y]});
}
function gap(id,d,next,home,mat='wood',net=65){
 const r=rail(id,d,next,mat,{gap:id,net});
 const [x,y]=r.mid,ang=Math.atan2(r.end[1]-r.first[1],r.end[0]-r.first[0]);
 slot(id,...home,[x,y+12],mat==='wood'?'06-tram':'03-llum',110,41,ang);
 return r;
}
function dial(key,x,y,n=2,icon='03-tambor',opts={}){
 cfg[key]=0;controls.push({key,kind:'dial',n,icon,loc:()=>[x,y],...opts});
}
function fork(key,x,y,a,b,opts={}){
 dial(key,x,y,2,'03-tambor',{angles:[a,b],...opts});
}
function slide(key,spots,opts={}){
 cfg[key]=0;controls.push({key,kind:'slide',spots,loc:()=>spots[cfg[key]],...opts});
}
function control(key){return controls.find(a=>a.key===key)}
function chosenRoute(key,a,b){
 const choose=()=>cfg[key]?b:a;choose.routes=[key,a,b];return choose;
}
function isOn(r){return (!r.gap||cfg[r.gap])&&(!r.active||r.active())}
// Perfils de fusta envernissada i vidre amb vores de llautó. El patró interior prové del balancí pintat.
function track(r,ghost=false){
 const glass=r.mat==='glass',d=new Path2D(r.d);
 c.save();c.translate(0,12);
 if(r.gap&&!cfg[r.gap]){
  path(d,'#4c251cbd',38);path(d,'#251935b0',31);
  path(d,'#ffe8a6',3,[7,9]);c.restore();return;
 }
 if(ghost)c.globalAlpha*=.53;
 c.save();c.translate(0,7);path(d,'#24132269',39);c.restore();
 path(d,'#4d200a',38);path(d,'#db8733',35);path(d,'#ffdf86',32);
 path(d,glass?'#266875':'#743309',28);
 path(d,glass?'#67c1c6':'#9e470e',24);
 if(glass){
  const x0=r.p?r.mid[0]:0,y0=r.p?r.mid[1]:0;
  const wash=c.createLinearGradient(x0-155,y0-42,x0+155,y0+42);
  ['#489eab','#8fd6d6','#ddfff3','#6fc3ca','#459ca4','#9ce9e7','#f2ffc8','#8bdcda','#469fa6'].forEach((col,i)=>wash.addColorStop(i/8,col));
  path(d,wash,20);
  c.save();c.translate(0,6);path(d,'#134c6166',6);c.restore();
  c.save();c.translate(0,-8);path(d,'#eeffffce',2.4,[17,5,8,7,48,38]);c.restore();
 }else path(d,'#5a200c',17);
 if(!glass){
  c.save();c.globalAlpha=.68;
  path(d,c.createPattern(art.grain,'repeat'),24);c.restore();
 }
 c.save();c.translate(0,-6);path(d,glass?'#ffffffb5':'#ffb25d35',4);c.restore();
 c.save();c.translate(0,11);path(d,glass?'#f0ffff':'#ffa839',2);c.restore();
 c.save();c.translate(0,16);path(d,'#fff2a1',2);c.restore();
 c.restore();
}
function joint(x,y,angle=0,w=12){
 pic('06-barrera',x,y+12,42,w,Math.PI/2+angle);
}
function net(x,y,w=116){pic('06-xarxa',x,y+24,w,54)}
function cup(x,y,w=75,front=false){pic(front?'05-copa-front':'05-copa',x,y+21,w,32)}
function paintStill(){
 c=fons.getContext('2d',{alpha:false});c.setTransform(S,0,0,S,0,0);
 pic(level.bg,640,360,1280,720);
 level.back?.();
 const order=Object.values(rails).filter(r=>r.mat!=='air').sort((a,b)=>(a.z||0)-(b.z||0));
 for(const r of order)if(r.gap&&!cfg[r.gap])net(r.mid[0],r.first[1]+r.net,Math.min(162,Math.max(108,Math.abs(r.end[0]-r.first[0])+24)));
 for(const r of order.filter(r=>!isOn(r)))track(r,true);
 for(const r of order.filter(isOn))track(r);
 for(const r of order)if(r.gap){
  for(const p of [r.first,r.end])joint(...p,control(r.id).angle);
  if(cfg[r.gap])pic('03-anella',r.mid[0],r.mid[1]+22,32,12,control(r.id).angle);
 }
 for(const a of anchors)joint(...a);
 level.still?.();c=ctx;dirty=false;
}
function stamp(name,x,y){sim.events.push({name,x,y,t:sim.time});sim.times[name]=sim.time}
function age(name){return name in sim.times?sim.time-sim.times[name]:-1}
function effect(name,x,y,sound='hit'){stamp(name,x,y);Pont.so(sound)}
function drop(b,key,x,y){
 b.mode='drop';b.fx=b.x;b.fy=b.y;b.gx=x;b.gy=y;b.age=0;b.problem=key;
}
function wrong(b,key,x=b.x,y=b.y){
 b.mode='stop';sim.fail??={key,x,y};effect('miss',x,y,'net');
}
function follow(b,id){
 if(!id){b.mode='stop';return}
 const r=rails[id];
 if(r.gap&&!cfg[r.gap]){drop(b,id,r.mid[0],r.first[1]+r.net);return}
 b.track=id;b.mode='run';b.s=0;b.x=r.first[0];b.y=r.first[1];b.visits.push(id);
}
function moveBall(b,x,y){
 const ds=Math.hypot(x-b.x,y-b.y);
 b.spin+=ds*(x<b.x?-1:1)/22;b.distance+=ds;b.x=x;b.y=y;
}
function roll(b){
  const r=rails[b.track],p=at(r,b.s+2.5);
  const slope=(p[1]-b.y)/Math.max(.01,Math.hypot(p[0]-b.x,p[1]-b.y));
  // Energia de rodolament, fregament i resistència al llarg de la tangent.
  b.v=Math.min(r.limit||425,Math.max(0,b.v+(660*slope-5-.00028*b.v*b.v)*dt));
  if(b.v<2)return false;
  b.s+=dt*b.v;
  moveBall(b,...at(r,b.s));
  return true;
}
function advance(b){
 if(b.mode==='drop'){
  b.age+=dt;const q=clamp(b.age/Math.sqrt(2*(b.gy-b.fy)/940));
  moveBall(b,b.fx+(b.gx-b.fx)*q,b.fy+(b.gy-b.fy)*q*q);
  if(q===1)wrong(b,b.problem);
 }else if(b.mode==='run'){
  const r=rails[b.track];
  if(!roll(b)){wrong(b,r.brake||b.track);return}
  if(b.s>=r.len){
   const next=typeof r.next==='function'?r.next(b):r.next;
   if(b.mode==='run')follow(b,next);
  }
 }else if(!['stop','hold'].includes(b.mode))level.step?.(b);
 if(!['stop','hold'].includes(b.mode)){
  if(!b.trail.length||dist(b.trail.at(-1),[b.x,b.y])>6)b.trail.push([b.x,b.y]);
  if(b.trail.length>20)b.trail.shift();
 }
}
function init(){
 sim={time:0,phase:'ready',events:[],times:{},fail:null,balls:starts.map(({id,mark},i)=>{
  const [x,y]=rails[id].first;
  return {x,y,id,i,mark,mode:'hold',spin:0,distance:0,v:175,visits:[],trail:[]};
 })};
 level.init?.();chosen=drag=guide=null;dirty=true;$('secondary').hidden=true;$('mission').hidden=false;
 message(level.goal);
}
function message(s){if($('mission-text').textContent!==s)$('mission-text').textContent=s}
function retry(){Pont.atura();issue=null;init()}
function launch(){
 issue=guide=chosen=null;sim.phase='go';attempts++;Pont.so('start');
 for(const b of sim.balls)if(!b.i||level.together)follow(b,b.id);
 $('mission').hidden=true;
}
function tick(){
 if(sim.phase==='ready')return;
 sim.time+=dt;
 if(sim.phase==='go'){
  for(const b of sim.balls)advance(b);
  level.tick?.();
  if(sim.balls.every(b=>b.mode==='stop'||b.mode==='hold')&&!level.busy?.()){
   sim.phase=level.won()?'encore':'miss';sim.end=sim.time;
   if(sim.phase==='miss'){
    const a=sim.fail||level.cause?.()||{key:level.help()[0],x:sim.balls[0].x,y:sim.balls[0].y};
    issue=a;
    message(level.help()[1]);$('mission').hidden=false;
   }
  }
 }else if(sim.phase==='miss'&&sim.time-sim.end>1.85){
  init();message(level.help()[1]);
 }else if(sim.phase==='encore'&&sim.time-sim.end>(level.encore||1.7)){
  sim.phase='done';$('secondary').hidden=false;
 }
}
function blip(key,x,y,ms=.48){
 const a=age(key);if(a<0||a>ms)return;
 const q=a/ms;
 alpha(1-q,()=>{light(x,y,75);disc(x,y,20+42*q,'transparent','#fff59b',4)});
}
function burst(x,y,t,img='05-estrella',n=16,w=135,drop=100){
 if(t<0||t>2.65)return;
 for(let i=0;i<n;i++){
  const q=(t-(i%6)*.085)/2.12;if(q<0||q>1)continue;
  const u=Math.sin(i*37.75+i*i)*w* Math.sin(Math.PI*q*.66);
  alpha(Math.min(1,5*(1-q)),()=>pic(img,x+u,y+drop*q*q-(55+55*(i%3))*Math.sin(q*Math.PI),10+(i%5)*3,15+4*(i%3),i*2+q*7));
 }
}
function marble(b){
 const {x,y}=b;
 if(b.mode==='hold'&&b.i===0&&sim.phase==='ready'){
  glow(x,y,33+(reduced.matches?0:3*Math.sin(clock*4)));
  if(!chosen)flecha(x-42,y,0,.7);
 }
 if(b.trail.length>2&&b.mode!=='stop')path('M'+b.trail.join('L'),b.i?'#83ffe881':'#ffe6ff8c',5);
 disc(x,y+5,23,'#27132470');
 pic(b.i?'green':'01-vein',x,y,46,46,b.spin);
 pic('01-shine',x,y,46);
 if(b.mark)pic(b.mark,x,y+1,25);
}
function dialArt(a){
 const [x,y]=a.loc(),v=cfg[a.key];
 if(a.paint){a.paint(x,y,v);return}
 const turn=a.editedAt===undefined?-1:clock-a.editedAt;
 const k=turn<0?1:smooth(turn/.22);
 pic(a.icon,x,y,63,63,(v+(k-1))*Math.PI*.5);
 if(a.angles){
  disc(x,y,21,'#663316','#ffdd8e',2);
  flecha(x,y,a.angles[v],.98);
 }
}
function turnMark(x,y,r=34,v=0){
 c.save();if(v%2){c.translate(x*2,0);c.scale(-1,1)}
 const q=new Path2D();q.arc(x,y,r,-2.8,-.52);
 path(q,'#75340c',6);path(q,'#fff1ae',3);flecha(x+.87*r,y-.5*r,.97,.42);c.restore();
}
function object(a,x,y){
 if(a.img==='03-llum'){
  c.save();c.translate(x,y);c.rotate(-.08);track({d:'M-48 -8 Q0 -29 48 -8',mat:'glass'});c.restore();
  pic('03-anella',x,y+10,33,12);
 }else pic(a.img,x,y,a.w,a.h);
}
function socket(x,y,r=17){
 disc(x,y,r+3,'#3c1d16bf','#ffd98c',2);
 path('M'+(x-8)+' '+y+'h16M'+x+' '+(y-8)+'v16','#ffefa1',4);
}
function toolsDraw(){
 for(const a of controls){
  const [x,y]=a.loc(),v=cfg[a.key];
  if(a.routes&&sim.phase==='ready'&&a.editedAt!==undefined&&!reduced.matches){
   const u=(clock-a.editedAt)/1.28,r=rails[a.routes[v]];
   if(u<1)for(let i=0;i<4;i++){
    const q=u-i*.042;
    if(q>0){
     const [xx,yy]=at(r,q*r.len);
     alpha((1-u)*.9,()=>light(xx,yy+11,21-i*3));
    }
   }
  }
  if(a.kind==='slot'){
   if(!v){
    if(drag?.a!==a||!drag.moved){
     alpha(.48,()=>light(x,y,55));object(a,x,y);
     pic('06-roseta',x,y+17,19);
     if(sim.phase==='ready'){
      const point=reduced.matches?0:Math.sin(clock*3+x);
      alpha(.72,()=>light(x-23,y-8,20+6*point));
      disc(x-23,y-8,4,'#fffde5');
     }
    }
    socket(...a.spot,chosen===a?22:14);
   }
   if(chosen===a){glow(x,y,39);disc(...(v?a.home:a.spot),37,'#fff4c322','#fff2ab',3)}
  }else if(a.kind==='dial')dialArt(a);
  else if(a.kind==="slide"){
   const moving=drag?.moved&&drag.a===a;
   if(moving){
    const bounds=a.spots;
    const px=clamp(drag.p[0],Math.min(...bounds.map(q=>q[0])),Math.max(...bounds.map(q=>q[0])));
    const py=clamp(drag.p[1],Math.min(...bounds.map(q=>q[1])),Math.max(...bounds.map(q=>q[1])));
    a.paint?.(px,py,v);
   }else a.paint?.(x,y,v);
   if(chosen===a)glow(x,y,40);
  }
  if(sim.phase==='ready'||sim.phase==='done'){
   if(a.kind==='dial'&&(a.editedAt===undefined||clock-a.editedAt>.2))turnMark(x,y,a.r||36,v);
   if(a.kind==='slide')for(const [tx,ty] of a.spots){
    if(tx!==x||ty!==y)flecha(tx,ty,Math.atan2(ty-y,tx-x),.73);
   }
  }
 }
 if(drag?.moved&&drag.a?.kind==='slot')object(drag.a,...drag.p);
 if(chosen?.kind==='prop')glow(...chosen.loc(),34);
 if(drag?.moved&&drag.a?.kind==='prop')pic(drag.a.img,...drag.p,66,67);
}
function render(){
 if(dirty)paintStill();
 c.setTransform(S,0,0,S,0,0);
 c.drawImage(fons,0,0,1280,720);
 level.behind?.();toolsDraw();
 for(const b of sim.balls)if(b.i||!level.over)marble(b);
 level.over?.();if(level.over)marble(sim.balls[0]);
 for(const b of sim.balls)if(b.mode==='run'){
  const r=rails[b.track];if(r.mat==='air')continue;
  // El llavi del canal queda davant de la part de baix de la canica.
  const a=at(r,b.s-16),z=at(r,b.s+16);
  if(Math.abs(a[1]-z[1])<16)path('M'+a[0]+','+(a[1]+21)+'L'+z[0]+','+(z[1]+21),'#ffdf86',3);
 }
 level.front?.();
 for(const ev of sim.events.slice(-5))if(ev.name!=='miss')blip(ev.name,ev.x,ev.y,.41);
 if(issue&&!guide){const {x,y}=issue;disc(x,y,29,'#ffe9b219','#fff19b',2.5)}
 if(guide){
  const a=guide.from,z=guide.to;
  if(z){
   path('M'+a+'L'+z,'#502f14a0',6);path('M'+a+'L'+z,'#fff5b4',4,[6,9]);glow(...z);
   const v=reduced.matches?.8:(clock*.76)%1;
   flecha(a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v,Math.atan2(z[1]-a[1],z[0]-a[0]),.85);
  }
  glow(...a,40+3*Math.sin(reduced.matches?0:clock*4));
  disc(...a,46,'#fffcad14','#fffde8',3);
 }
}
function loop(t){
 if(closed||document.hidden)return;
 const elapsed=last?Math.min(.10,(t-last)*.001):0;last=t;clock+=elapsed;
 if(sim.phase!=='ready'){acc+=elapsed;while(acc>=dt){acc-=dt;tick()}}
 render();frame=requestAnimationFrame(loop);
}
function hint(){
 if(sim.phase==='go'||sim.phase==='encore'||sim.phase==='done'||drag)return;
 if(sim.phase==='miss'){const mem=issue;init();issue=mem}
 const [key,txt,to]=level.help(),a=control(key);
 if(key==='go')chosen=null; // Una única indicació visual quan toca iniciar.
 if(issue&&!guide){guide={from:[issue.x,issue.y]}}
 else{
  const dest=to??(a?.kind==='slot'?a.spot:null);
  guide={from:a?a.loc():rails[starts[0].id].first,to:dest};
  if(a===chosen&&dest){guide.from=dest;guide.to=null}
 }
 message(txt);Pont.so('visible');
}
function pos(e){
 const b=stage.getBoundingClientRect();
 return [(e.clientX-b.x)*1280/b.width,(e.clientY-b.y)*720/b.height];
}
function find(p){
 let match,best=Infinity;
 for(const a of controls){
  const spots=a.kind==='slide'?a.spots:[a.loc()];
  for(const spot of spots){
   const dd=dist(spot,p);
   if(dd<best&&dd<=(a.touch||45)){best=dd;match=a}
  }
 }
 return match;
}
function cancel(){
 if(!drag)return;
 const id=drag.id;drag=null;
 if(stage.hasPointerCapture(id))stage.releasePointerCapture(id);
}
function changed(a,v){
 a.editedAt=clock;
 if(sim.phase==='done')init();
 cfg[a.key]=v;dirty=true;chosen=guide=issue=null;
 level.edited?.(a.key);Pont.so(a.kind==='dial'?'cam':'snap');message(level.goal);
}
// El taller lliure reutilitza la geometria, la rodadura i el dibuix, amb els seus propis gestos.
if (!stage.hasAttribute('data-invent')) {
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag||!['ready','done'].includes(sim.phase))return;
 const p=pos(e),a=find(p),dest=chosen?.kind==='slot'&&dist(p,chosen.spot)<59;
 const ball=dist(p,rails[starts[0].id].first)<44;
 if(!a&&!dest&&!ball&&!chosen)return;
 drag={a:dest?chosen:a,id:e.pointerId,p,down:p,dest,ball,moved:false};stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 drag.p=pos(e);if(dist(drag.p,drag.down)>10)drag.moved=true;
};
stage.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,p=pos(e),a=d.a;cancel();
 if(sim.phase==='done'){if(!a&&!d.ball)return;Pont.atura();init()}
 if(d.ball&&!d.moved&&dist(p,rails[starts[0].id].first)<44){
  // Tocar la canica inicia la prova, encara que una peça estigui seleccionada.
  launch();return;
 }
 if(!d.moved&&chosen?.kind==='prop'&&level.put(chosen,p))return;
 if(!a){chosen=guide=null;return}
 if(a.kind==='prop'){
  if(d.moved){level.put(a,p);return}
  chosen=chosen===a?null:a;guide=null;
  if(chosen)Pont.so('load');return;
 }
 if(a.kind==='slot'){
  if((d.moved||d.dest)&&dist(p,a.spot)<62)changed(a,1);
  else if(cfg[a.key]&&(!d.moved||dist(p,a.home)<65))changed(a,0);
  else if(!d.moved){chosen=chosen===a?null:a;guide=null;if(chosen)Pont.so('load')}
 }else if(a.kind==='dial'){
  if(dist(p,a.loc())<58)changed(a,(cfg[a.key]+1)%a.n);
 }else{
  const j=a.spots.indexOf(a.spots.reduce((t,q)=>dist(q,p)<dist(t,p)?q:t));
  if(dist(a.spots[j],p)<58){
   if(!d.moved&&j===cfg[a.key]){
    if(chosen===a){chosen=null;guide=null}
    else{chosen=a;guide=null;Pont.so('load')}
   }else changed(a,j);
  }
 }
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
$('retry').onclick=()=>{cancel();retry()};
$('hint').onclick=hint;
function leave(next){closed=true;cancel();cancelAnimationFrame(frame);if(parent===window){
  Pont.atura();
  const url=next?'../'+String(level.num+1).padStart(2,'0')+'/index.html?':'../index.html?menu=1&pagina=2&';
  location.replace(url+'so='+(Pont.silenci?'0':'1'));
 }else Pont.sortir(next)}
$('back').onclick=()=>leave(false);
$('secondary').onclick=()=>leave(level.num<12);
addEventListener('blur',cancel);addEventListener('resize',cancel);
document.addEventListener('visibilitychange',()=>{
 cancel();cancelAnimationFrame(frame);last=0;
 if(sim&&!closed&&!document.hidden)frame=requestAnimationFrame(loop);
});
window.report=()=>structuredClone({phase:sim.phase,time:sim.time,attempts,cfg,events:sim.events,balls:sim.balls,issue,chosen:chosen?.key,help:level.help(),guide});
}
async function build(spec){
 level=spec;
 for(const r of Object.values(rails)){
  if(r.next?.routes){const [key,a,b]=r.next.routes;control(key).routes=[a,b]}
 }
 level.bg=String(spec.num).padStart(2,'0')+'-fons';
 await loadPontArt([...spec.images,level.bg]);
 init();render();$('app').classList.add('loaded');frame=requestAnimationFrame(loop);
}
async function loadPontArt(extra){
 const files=[...new Set([...assets,...extra])];
 await Promise.all([...files.map(k=>[k,'../art/'+k+'.webp']),
 ...['ui-cartela-secundaria','ui-cartela-instruccio','ui-boto-lila','ui-cartela-titol'].map(k=>[k,'../../assets/'+k+'.webp'])].map(async([k,url])=>{
  const img=new Image();img.src=url;await img.decode();art[k]=img;
 }));
function bitmap(id,w,h,fn){
  const q=document.createElement('canvas');q.width=w;q.height=h;fn(q.getContext('2d'));art[id]=q;
 }
 bitmap('green',112,112,g=>{g.filter='hue-rotate(228deg)';g.drawImage(art['01-vein'],0,0,112,112)});
 bitmap('grain',236,28,g=>{const img=art['06-balanci'];g.drawImage(img,img.width*.11,img.height*.23,img.width*.77,img.height*.49,0,0,236,28)});
}
