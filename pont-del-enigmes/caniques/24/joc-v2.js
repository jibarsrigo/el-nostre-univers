if(!Circuit.copia){
/* EL BALL DE LES LLUERNES · model a escala 1280 × 720.
 * L'únic eix de la canal es comparteix amb el dibuix. Temps en segons.
 * La segona baixada comença a la cota a què la sínia ha aixecat la bola.
 */
(()=>{
 'use strict';
 const R=22,G=720,inside=58,heights=[291,225,143],tilts=[.251,0,-.335],bells=[451,384,306];
 const {sin,cos,hypot,sqrt,PI,atan2}=Math;
 const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
 const q=(x,y)=>({x,y});
 const at=t=>q(161+130*t+119*t*t,318-175*(1-t)**2);
 const param=y=>1-sqrt((318-y)/175);
 const starts=heights.map(y=>at(param(y))),axis=[],idx=[];
 for(let h=2;h>=0;h--){
  const a=param(heights[h]),b=h?param(heights[h-1]):1,n=Math.ceil((b-a)*320);
  idx[h]=axis.length;
  for(let i=0;i<n;i++)axis.push(at(mix(a,b,i/n)));
 }
 axis.push(at(1));
 const board=w=>[q(738,318),q(738+162*cos(tilts[w]),318+162*sin(tilts[w]))];
 const track=h=>axis.slice(idx[h]);
 const cup=q(592,449),pad={x:660,y:407,r:25},hub=q(236,339);
 const arm=q(hub.x-starts[2].x,hub.y-starts[2].y);
 const wheelR=hypot(arm.x,arm.y),wheelA=atan2(arm.y,arm.x);
 const wheelPoint=f=>({x:hub.x+wheelR*cos(wheelA+f*PI),y:hub.y+wheelR*sin(wheelA+f*PI)});
 const water=588-R;
 // Rodadura d'una esfera. Energia potencial, inèrcia de rotació i fregament.
 function roll(points,initial=0){
  const a=[{...points[0],s:0,v:initial,t:0}];
  for(let i=1;i<points.length;i++){
   const p=points[i],b=a[i-1],len=hypot(p.x-b.x,p.y-b.y);
   const v2=b.v*b.v+2*(G*5/7*(p.y-b.y)-6*len);
   if(v2<0||len<=0)throw Error('Tram sense impuls');
   const v=sqrt(v2); a.push({...p,v,s:b.s+len,t:b.t+2*len/(b.v+v)})
  }
  const end=a.at(-1),duration=end.t;
  function sample(t){
   t=Math.max(0,Math.min(duration,t));
   let i=0,j=a.length-1;
   while(j>i+1){const m=(i+j)>>1;if(a[m].t<=t)i=m;else j=m}
   const p=a[i],b=a[j],dt=t-p.t,v=mix(p.v,b.v,dt/(b.t-p.t));
   const ds=dt*(p.v+v)/2,ux=(b.x-p.x)/(b.s-p.s),uy=(b.y-p.y)/(b.s-p.s);
   return {x:p.x+ds*ux,y:p.y+ds*uy,vx:v*ux,vy:v*uy,v,angle:(p.s+ds)/R,air:false}
  }
  return {duration,end,sample}
 }
 function ballistic(p,t){
  const vx=p.vx,vy=p.vy+G*t;
  return {x:p.x+vx*t,y:p.y+p.vy*t+G*t*t/2,vx,vy,v:hypot(vx,vy),angle:p.angle+t*p.v/R,air:true}
 }
 const fall=(p,y)=>(sqrt(p.vy*p.vy+2*G*(y-p.y))-p.vy)/G;
 // Primer contacte continu. Es refina l'arrel per evitar salts d'un fotograma.
 function first(p,until,obs){
  const touch=t=>{const b=ballistic(p,t);return hypot(b.x-obs.x,b.y-obs.y)<=obs.r+R};
  for(let i=1;i<=Math.ceil(until*240);i++){
   let l=(i-1)/240,r=Math.min(until,i/240);
   if(!touch(r))continue;
   for(let j=0;j<28;j++){const m=(l+r)/2;if(touch(m))r=m;else l=m}
   return r
  }
  return null
 }
 function descend(h){
  const ramp=roll(track(h)),end=ramp.sample(ramp.duration);
  const strike=first(end,fall(end,cup.y),pad);
  let p=end,dt=0,hit=null;
  if(strike!==null){
   hit=ballistic(end,strike);
   const nx=(hit.x-pad.x)/(pad.r+R),ny=(hit.y-pad.y)/(pad.r+R);
   const impulse=1.28*(hit.vx*nx+hit.vy*ny);
   p={...hit,vx:hit.vx-impulse*nx,vy:hit.vy-impulse*ny};dt=strike
  }
  const meet=ballistic(p,fall(p,cup.y));
  const insideCup=Math.abs(meet.x-cup.x)<=54-R-4;
  const route=insideCup?(hit?'latch':'cup'):'water';
  const flight=dt+fall(p,insideCup?cup.y:water),duration=ramp.duration+flight;
  function sample(t){
   if(t<ramp.duration)return ramp.sample(t);
   const u=Math.min(duration,t)-ramp.duration;
   return u<dt?ballistic(end,u):ballistic(p,u-dt)
  }
  return {ramp,route,duration,sample,hit,hitAt:hit?ramp.duration+strike:null,landing:sample(duration)}
 }
 // La palanca gira al voltant del mateix eix que el tauler que es dibuixa.
 function cross(w,r){
  const lane=track(2).concat(board(w)),ramp=roll(lane),end=ramp.sample(ramp.duration);
  const target={x:1060,y:bells[r],r:20},waterAt=fall(end,water);
  const strike=first(end,waterAt,target);
  const passing=ballistic(end,(target.x-end.x)/end.vx);
  const outcome=strike!==null?'bell':passing.y>target.y?'under':'over';
  const duration=ramp.duration+(strike??waterAt);
  function sample(t){return t<ramp.duration?ramp.sample(t):ballistic(end,Math.min(t,duration)-ramp.duration)}
  const landing=sample(duration);
  return {ramp,outcome,duration,sample,landing,passing}
 }
 // La cassoleta baixa pel pes i bolca damunt la canal de retorn.
 const returnStart=q(486,516),returnEnd=wheelPoint(0);
 const back=roll([returnStart,returnEnd],171);
 function bowlState(t){
  const drop=ease(t/.48),pour=ease((t-.52)/.48),restore=ease((t-1.17)/.54);
  const a=-.79*pour*(1-restore),x=592-39*pour*(1-restore),y=449+34*drop*(1-restore);
  return {a,x,y,drop,pour,restore}
 }
 const swingTime=1.04,liftAt=swingTime+back.duration,liftTime=1.75,readyAt=liftAt+liftTime+.26;
 function turn(t){return ease((t-liftAt)/liftTime)}
 function bringBack(t,x0){
  if(t<swingTime){
   const b=bowlState(t),k=ease((t-.56)/.48);
   // Llavis mòbils. La tangent final coincideix amb l'entrada a la via de retorn.
   const u=clamp((t-.56)/.48), v0=back.sample(0);
   return {x:mix(x0,592,ease(t/.28))-106*k-.48*v0.vx*u**5*(1-u),y:b.y+4*ease(t/.18)+u**11*(29+(319-.48*v0.vy)*(1-u)),angle:-k*4,v:0,carried:true}
  }
  if(t<liftAt){const b=back.sample(t-swingTime);return {...b,angle:-4-b.angle}}
  const p=wheelPoint(turn(t));
  return {...p,angle:-4-back.end.s/R-turn(t)*PI,v:0,carried:true}
 }
 const approaches=[0,1,2].map(descend);
 const finals=tilts.map((_,w)=>bells.map((_,r)=>cross(w,r)));
 function journey(h,w,r,shortcut=false){
  if(![h,w,r].every(x=>Number.isInteger(x)&&x>=0&&x<=2))throw Error('Posició no vàlida');
  const start=approaches[h],reaches=start.route!=='water';
  if(shortcut&&!reaches)throw Error('Pont tancat');
  const finish=reaches?finals[w][r]:null,arrival=shortcut?-readyAt:start.duration;
  const launch=shortcut?0:reaches?arrival+readyAt:Infinity;
  const opening=!reaches?Infinity:shortcut?-readyAt:start.hitAt??(arrival+.08);
  const outcome=finish?.outcome??'water',contact=finish?launch+finish.duration:start.duration;
  const duration=contact+(outcome==='bell'?2.45:1.04);
  const pos=t=>t<arrival||!reaches?start.sample(t):t<launch?bringBack(t-arrival,start.landing.x):finish.sample(t-launch);
  return {start,finish,arrival,launch,opening,contact,duration,pos,outcome,route:start.route,shortcut}
 }
 globalThis.Fisica=Object.freeze({track,starts,heights,onSlope:y=>at(param(y)),inside,radius:R,board,tilts,bells,hub,wheelR,wheelA,wheelPoint,
  cup,pad,returnStart,returnEnd,bowlState,turn,swingTime,liftAt,liftTime,readyAt,journey,water,gravity:G});
})();

(async function joc(){
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),A={},F=Fisica,sfx=n=>Sons.fx(n);
const {PI,sin,cos,hypot,exp,min,max,abs}=Math,TAU=2*PI;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,f)=>a+(b-a)*f;
const m=$('mission-text');
let now=0,phase='ready',height=1,wedge=0,ropeIndex=1,open=false,shots=0,won=false,outcome=null,paused=false,sound=Circuit.so;
let dragging=null,shot=null,start=0,last=null,hint=null,move=null,moveW=null,moveR=null,ready=false,played=-1,again=-100,encores=0;
const run=()=>phase==='playing',elapsed=()=>now-start,since=()=>shot?elapsed()-shot.contact:-100;
const displayIndex=()=>open?2:height;
const offsetY=()=>dragging?.active&&dragging.id==='ball'?clamp(dragging.y,143,291):move?mix(move.from,F.heights[displayIndex()],ease((now-move.t)/.17)):F.heights[displayIndex()];
const dispAngle=()=>moveW?mix(moveW.from,F.tilts[wedge],ease((now-moveW.t)/.24)):F.tilts[wedge];
const dispY=()=>moveR?mix(moveR.from,F.bells[ropeIndex],ease((now-moveR.t)/.24)):F.bells[ropeIndex];
const spread=()=>shot?ease((elapsed()-shot.opening-.08)/.91):open?1:0;
const lamp=()=>shot?.outcome==='bell'?ease((since()-.735)/.36):0;
function ui(){
 Circuit.final(won);
 $('hint').disabled=run();$('retry').disabled=run();$('all').hidden=!shots||run();
 $('hint').setAttribute('aria-pressed',!!hint);
 const t=hint?.text||(outcome==='bell'?'TOCA LA LLUERNA!':outcome==='under'?'HA PASSAT PER DAVALL!':outcome==='over'?'HA PASSAT PER DAMUNT!':outcome==='water'?'XOF! NO HA ARRIBAT A LA COPA!':
   open?'FES SONAR LA CAMPANA!':'ENCÉN EL FANAL!');
 if(m.textContent!==t){m.textContent=t;m.classList.toggle('compact',t.length>28)}
}
function clearTrial(){
 shot=null;outcome=null;phase='ready';won=false;hint=null;again=-100;Sons.roll(0);
}
function resetAll(){
 height=1;wedge=0;ropeIndex=1;open=false;shots=0;encores=0;last=move=moveW=moveR=dragging=null;clearTrial();ui()
}
function place(h,y=offsetY()){
 const changed=h!==displayIndex();
 if(changed){
  clearTrial();height=h;open=false;last=null;sfx('height');ui();
 }
 move={t:now,from:y}
}
function setPart(id,n){
 if(id==='rope'){
  if(n===ropeIndex)return;
  moveR={t:now,from:dispY()};ropeIndex=n;sfx('rope')
 }else{
  if(n===wedge)return;
  moveW={t:now,from:dispAngle()};wedge=n;sfx('wedge')
 }
 clearTrial();ui();
}
function launch(all=false){
 if(run())return;
 clearTrial();move=moveW=moveR=null;
 if(all)open=false;
 shot=F.journey(height,wedge,ropeIndex,open);
 start=now;played=-1;phase='playing';shots++;ui();sfx('go')
}
function encore(){if(!won||now-again<1.6)return;hint=null;again=now;encores++;sfx('flight');ui()}
function showHint(){
 if(run())return;
 let h=null;
 if(!hint||hint.step===1){
  if(won)h={x:566,y:187,text:'TOCA LA LLUERNA!',radius:55};
  else if(outcome&&!hint){
   if(outcome==='water')h={...last.touch,text:'MIRA ON HA CAIGUT!',step:1};
   else h={...last.passing,text:outcome==='over'?'MIRA COM HA VOLAT!':'MIRA PER ON HA PASSAT!',step:1};
  }else if(outcome==='water')h={...F.starts[1],text:'PUJA UN POC LA CANICA.'};
  else if(outcome==='under'||outcome==='over'){
   const under=outcome==='under';
   if((under&&wedge===0)||(!under&&wedge===2))h={x:830,y:451,text:under?'PUJA LA PUNTA DEL PONT.':'BAIXA LA PUNTA DEL PONT.',radius:49};
   else h={x:1060,y:F.bells[ropeIndex],text:under?'ESTIRA LA CORDA CAP AVALL.':'PUJA LA BOLA DAURADA.'};
  }else h={...F.starts[displayIndex()],text:'TOCA LA CANICA!'};
 }
 hint=h?{step:2,...h}:null;sfx('hint');ui()
}
function tick(){
 if(!run())return;
 const t=elapsed(),a=since(),k=shot.outcome;
 function cross(time,name){if(played<time&&time<=t)sfx(name)}
 const p=shot.pos(t);
 Sons.roll(!p.air?p.v||0:0);
 if(!shot.shortcut){
  cross(shot.start.ramp.duration,'lip');
  if(shot.start.hit)cross(shot.start.hitAt,'latch');
  if(shot.finish){
   cross(shot.arrival,'basket');cross(shot.opening+.08,'bridge');
   cross(shot.arrival+.56,'rope');cross(shot.arrival+F.liftAt,'wheel');
   cross(shot.launch-.22,'unlock');
  }
 }
 if(shot.finish){
  if(t>=shot.opening+.99)open=true;
  cross(shot.launch+shot.finish.ramp.duration,'lip')
 }
 if(played<shot.contact&&a>=0){
  const job=shot.finish||shot.start;
  last={at:now,job,touch:job.landing,passing:job.passing};sfx(k==='bell'?'bell':'splash');
 }
 if(k==='bell'){cross(shot.contact+.41,'spark');cross(shot.contact+.86,'flight')}
 if(k==='water')cross(shot.contact+.28,'frog');
 if(t>=shot.duration){
  phase='result';outcome=k;won=k==='bell';open=!!shot.finish;Sons.roll(0);ui()
 }
 played=t
}
window.report=()=>({phase:ready?phase:'loading',height,wedge,rope:ropeIndex,starts:F.starts,shots,open,won,outcome,
  route:shot?.route??null,clapperY:F.bells[ropeIndex],shownClapper:dispY(),angle:dispAngle(),paused,sound,hint:hint?.step||0,
  hintText:hint?.text,elapsed:shot?elapsed():null,shortcut:shot?.shortcut??null,contact:shot?.contact,launch:shot?.launch,atCup:shot?.arrival,
  traceRestored:hint?.step===1,touch:last&&{x:last.touch.x,y:last.touch.y},lamp:lamp(),spread:spread(),encores,active:displayIndex(),
  ball:run()?shot.pos(elapsed()):F.onSlope(offsetY())});
try{
 await Promise.all(Object.entries(FONTS).map(async([k,url])=>{const im=new Image();im.src=url;await im.decode();A[k]=im}));
 await Promise.all([...document.images].map(i=>i.decode()));
}catch(e){Circuit.error(e);return}
let c=stage.getContext('2d',{alpha:false});
const scale=stage.width/1280;
function layer(width,height,fn){
 const saved=c,z=document.createElement('canvas');z.width=width*scale;z.height=height*scale;
 c=z.getContext('2d');setup();fn();c=saved;return z;
}
function setup(){c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high'}
setup();
function withC(f){c.save();f();c.restore()}
const at=(x,y,r,f,sx=1,sy=sx)=>withC(()=>{c.translate(x,y);if(r)c.rotate(r);c.scale(sx,sy);f()});
function shadow(d=4,b=6,color='#38100777'){c.shadowBlur=b*scale;c.shadowColor=color;c.shadowOffsetY=d*scale}
function fade(a,fn){if(a<=0)return;withC(()=>{c.globalAlpha*=clamp(a);fn()})}
function oval(x,y,rx,ry,col,l=0){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
 if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function line(col,w,pts){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++){let p=pts[i];if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p)}
 c.stroke()
}
function grad(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col='#fff16c',alpha=.7){
 fade(alpha,()=>oval(x,y,r,r,grad(c.createRadialGradient(x,y,0,x,y,r),[col,col+'76',col+'00'])));
}
function star(x,y,r,col='#fffad5'){
 if(r<=0)return;at(x,y,0,()=>{
  glow(0,0,r*1.35,'#ffd344');c.fillStyle=col;c.beginPath();c.moveTo(0,-r);
  for(let i=0;i<4;i++){c.quadraticCurveTo(r*.06,-r*.09,r*.73,0);c.rotate(PI/2);r*=i%2?1/.73:.73}
  c.fill();
 })
}
function draw(k,x,y,w,h=w*A[k].height/A[k].width){c.drawImage(A[k],x,y,w,h)}
function clip(x,y,w,h,fn){withC(()=>{c.beginPath();c.rect(x,y,w,h);c.clip();fn()})}
function crop(k,a,x,y,w,h=w*a[3]/a[2]){c.drawImage(A[k],...a,x,y,w,h)}
function pin(x,y,r=8){
 const g=grad(c.createRadialGradient(x-r*.28,y-r*.52,.1,x,y,r),['#ffffda','#ffdc5e','#f9951c','#98370c','#ffbe38']);
 oval(x,y+1,r+.9,r+.9,'#58250e');oval(x,y,r,r,g);
}
function rod(points,w=8){
 line('#642b11',w+2,points);line('#b65915',w,points);line('#ffbb35',w*.64,points);
 line('#fff0a0',w*.22,points.map(p=>p.map((v,i)=>i%2?v-w*.17:v)));
}
function rope(points,tension=0){
 line('#431802ad',6.9,points);line('#aa5617',5.35,points);line('#ffbd3c',3.65,points);
 line('#ffef98',1.8,points);withC(()=>{c.setLineDash([1.5,4.7]);line('#aa56166e',4.2,points)});
 if(tension)fade(tension,()=>line('#fff7ab',2,points));
}
function wheel(x,y,r,a){
 at(x,y,a,()=>draw('01-wheel',-r,-r,r*2,r*2));pin(x,y,r*.2)
}
function ball(x,y,angle=0,r=F.radius,spark=false){
 if(spark)glow(x,y,r+22,'#fff180',.65+.25*sin(4*now));
 at(x,y,angle,()=>{shadow(3,3);draw('01-vein',-r,-r,r*2,r*2)});
 draw('01-shine',x-r,y-r,r*2,r*2);
 if(spark)star(x-10,y-15,4+4*cos(4*now))
}
function light(x,y,w=37,h=37,col='#fff8c9',a=1){
 const pulse=.5+.5*cos(now*4);
 fade(a,()=>withC(()=>{shadow(0,8,'#ffb32a');oval(x,y,w+pulse*4,h+pulse*4,col,2.7);star(x+w*.71,y-h*.72,6+pulse*5)}));
}
function burst(x,y,t,k=1){
 if(t<0||t>1)return;
 fade(1-ease(t),()=>{for(let i=0;i<14;i++){const a=i*2.39,d=k*(15+(i*3%7+4)*11)*(1-(1-t)**3);
 star(x+cos(a)*d,y+sin(a)*d*.74-10*t,(3+i%6)*(1-t*.54))}})
}

// La canica, la veta de la fusta i les dues vores segueixen el mateix eix.
// La secció útil de 58 deixa 7 unitats a cada banda de la canica de 44.
const half=F.inside/2, shell=half+7;
function section(path,key){
 let len=0;
 return path.map(({x,y},i)=>{
   const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
   if(i)len+=hypot(x-a.x,y-a.y);
   const r=i===0&&key?0:i===path.length-1?(key==='curve'?-PI/6:0):Math.atan2(b.y-a.y,b.x-a.x);
   return {x,y,r,nx:-sin(r),ny:cos(r),s:len};
 });
}
const offset=(p,d)=>[p.x+p.nx*d,p.y+p.ny*d];
function profile(pts,r){
 const p=new Path2D();
 for(const a of pts)p.lineTo(...offset(a,-r));
 for(let i=pts.length-1;i>=0;i--)p.lineTo(...offset(pts[i],r));
 p.closePath();return p
}
// Material de fusta del pont. El mapa es calcula una vegada, a l'inici.
// Les coordenades són la distància recorreguda i la distància normal a l'eix.
const tex=(()=>{
 const z=document.createElement('canvas'),i=A['06-tram'];
 z.width=i.width;z.height=i.height;
 const g=z.getContext('2d');g.drawImage(i,0,0);
 return g.getImageData(0,0,z.width,z.height)
})();
function wood(pts){
 const x0=Math.floor(min(...pts.map(p=>p.x))-34),y0=Math.floor(min(...pts.map(p=>p.y))-34);
 const W=Math.ceil(max(...pts.map(p=>p.x))-x0+34),H=Math.ceil(max(...pts.map(p=>p.y))-y0+34);
 const z=document.createElement('canvas'),res=2;
 z.width=W*res;z.height=H*res;
 const g=z.getContext('2d'),buf=g.createImageData(z.width,z.height);
 for(let i=1;i<pts.length;i++){
  const p=pts[i-1],q=pts[i],n=Math.ceil((q.s-p.s+32*abs(q.r-p.r))*res*2.35);
  for(let j=0;j<=n;j++){
   const k=j/n, r=mix(p.r,q.r,k),x=mix(p.x,q.x,k)-x0,y=mix(p.y,q.y,k)-y0;
   const sn=-sin(r),cs=cos(r),s=mix(p.s,q.s,k);
   const u=38+Math.floor(470-abs(470-(s*1.52+60)%940));
   for(let d=-30;d<=30;d+=.22){
    const row=(d+half)/F.inside;
    const yTex=21+clamp(row)*68;
    const v=Math.floor(yTex);
    const col=(v>=78&&u>205&&u<350)?u+145:u;
    const read=4*(col+v*tex.width), at=4*(Math.floor((x+sn*d)*res)+Math.floor((y+cs*d)*res)*z.width);
    const light=1+.09*sin(s*.045)+.07*sin(s*.092)*row;
    for(let i=0;i<3;i++)buf.data[at+i]=tex.data[read+i]*light;
    buf.data[at+3]=255;
   }
  }
 }
 g.putImageData(buf,0,0);c.drawImage(z,x0,y0,W,H)
}
function channel(pts,key){
 const A=pts[0],Z=pts.at(-1),start=!key;
 const stripe=(d,w,col)=>line(col,w,pts.map(p=>offset(p,d)));
 const fill=(width,col)=>{c.fillStyle=col;c.fill(profile(pts,width))};
 withC(()=>{
  c.lineCap='butt';
  withC(()=>{
   shadow(5,6,'#220e078c');c.translate(0,3.8);fill(shell+1,'#54240c');
   if(start)oval(A.x,A.y,shell+1,shell+1,'#53210a')
  });
  if(start){
   oval(A.x,A.y,shell,shell,'#6a2808');
   oval(A.x,A.y,shell-1,shell-1,'#d58b23');
   oval(A.x,A.y,shell-3,shell-3,'#ffec9c',2.4);
   oval(A.x,A.y,30,30,grad(c.createLinearGradient(A.x-31,A.y,A.x+31,A.y),['#b95e1c','#87370d','#541600','#411104']));
  }
  fill(shell,'#652804');fill(half+1,'#702805');
  if(start){
   // La veta continua dins el capçal rodó. No hi ha cap junta damunt la sortida.
   const end={...A,x:A.x-32*cos(A.r),y:A.y-32*sin(A.r),s:-32};
   withC(()=>{
    const inner=profile(pts,half+1);
    inner.moveTo(A.x+half+1,A.y);inner.arc(A.x,A.y,half+1,0,TAU);
    c.clip(inner);
    wood([end,...pts]);
    const g=grad(c.createRadialGradient(A.x,A.y+9,13,A.x,A.y+9,44),['#3a100000','#39120820','#44100088','#240500f0']);
    c.fillStyle=g;c.beginPath();c.arc(A.x,A.y+9,44,PI,TAU);c.fill();
   })
  }else wood(pts);
  // Fondàries i reflexos daurats longitudinals. Cap travesser dins el pas.
  for(const [d,w,color] of [[-25,8,'#31090144'],[-28,2,'#260400ad'],[22,6,'#ffb0331e'],[28,2,'#682004ad']])stripe(d,w,color);
  for(const side of [-1,1]){
   const edge=(u,w,col)=>stripe(side*(half+u),w,col);
   edge(3.6,8,'#622500');edge(3.7,6.6,'#bd6c0a');edge(3.7,4.7,'#ffb822');
   edge(side<0?4.5:2.7,2.4,'#ffe785');edge(side<0?5.4:2.4,1.1,'#fffbdd');
   edge(.82,1.15,'#ffd472');edge(6.7,.74,'#a04c04')
  }
 });
 function ferrule(p,dir,width){
  at(p.x,p.y,p.r,()=>{
   const center=dir*width*.5;
   for(const side of [-1,1]){
    const cy=side*(half+3.45);
    const gold=grad(c.createLinearGradient(0,cy-5,0,cy+5),['#752b05','#ffd462','#fffbd3','#f9b428','#8d3308']);
    c.beginPath();c.roundRect(center-width*.5,cy-5,width,10,2.4);
    c.strokeStyle='#4b1a04';c.lineWidth=1.6;c.stroke();c.fillStyle=gold;c.fill();
    pin(center,cy,2.65)
   }
  })
 }
 if(key){
   ferrule(A,1,7.5);ferrule(Z,-1,12);
   at(Z.x,Z.y,Z.r,()=>{line('#431303',2.3,[[-1,-28],[-1,28]]);line('#d68332',1.1,[[-2,-28],[-2,28]])})
 }else ferrule(Z,-1,8);
}

// Textures de la màquina, ancorades sempre a la línia central del canal.
const tower=layer(437,391,()=>channel(section(F.track(2),null),null));
function segment(w){
 return layer(w+24,104,()=>channel(section([{x:12,y:49},{x:w+12,y:49}],'recta'),'recta'))
}
const plank=segment(162),leaves=segment(328),chute=segment(hypot(F.returnStart.x-F.returnEnd.x,F.returnStart.y-F.returnEnd.y));
const put=(img,x,y)=>c.drawImage(img,x-12,y-49,img.width/scale,img.height/scale);
function beam(x,y,bx,by,h=16){
 const d=hypot(bx-x,by-y);at(x,y,Math.atan2(by-y,bx-x),()=>draw('03-biga',-2,-h/2,d+4,h))
}
function nightRing(x,y,r,alpha=1){
 fade(alpha,()=>{oval(x,y,r,r*.154,'#04143a96',4);oval(x,y-2,r,r*.16,'#7ad8f282',1.8);oval(x,y+3,r*.78,r*.09,'#fced934e',1)})
}
function lily(x,y,w){
 crop('llum',[1025,509,504,426],x-w/2,y-w*.78,w,w*.847)
}
function insect(frame,x,y,w,a=0,flip=false){
 const boxes=[[65,10,380,409],[542,9,397,418],[1077,9,384,420]];
 at(x,y,a,()=>{
  if(c.canvas!==$('preview')){
   glow(-.125*w,.27*w,w*.61,'#ffb934',.63);glow(-.125*w,.27*w,w*.37,'#ffff94',.65);
  }else glow(-.134*w,.265*w,w*.242,'#ffff94',.55);
  crop('llum',boxes[frame],-w*.5,-w*.53,w,w*1.065);
 },flip?-1:1,1)
}
function lampArt(x,y,h,on){
 const w=h*.622;
 crop('llum',[97,455,317,514],x-w/2,y,w,h);
 if(on>0){
  glow(x,y+h*.61,h*.92,'#ffad17',.57*on);
  fade(on,()=>crop('llum',[609,455,317,514],x-w/2,y,w,h));
  glow(x,y+h*.616,h*.342,'#fff2a1',(.5+.1*sin(now*5))*on)
 }
}
function goldStar(x,y,r,lit=false){
 at(x,y,-.04,()=>{
  c.beginPath();
  for(let i=0;i<10;i++){let a=PI*i/5,r1=i%2?r*.48:r;c.lineTo(r1*sin(a),-r1*cos(a))}
  c.closePath();c.fillStyle=grad(c.createLinearGradient(0,-r,0,r),lit?['#ffffff','#fff28a','#ffbd27']:['#fff2a5','#ffc04d','#b15b0c']);
  c.lineWidth=1.6;c.strokeStyle='#7d3308';c.stroke();c.fill()
 })
}
function touchRing(x,y,r){
 const v=sin(3*now);
 fade(.82+.16*v,()=>{oval(x,y,r,r,'#4e290d86',3.9);oval(x,y,r,r,'#fff9e8',2.4);star(x+r*.71,y-r*.71,5+2*v)})
}
function startBall(){
 const y=offsetY(),p=F.onSlope(y);
 for(const q of F.starts){
  const d=hypot(q.x-p.x,q.y-p.y);
  if(d<15)continue;
  fade(clamp((d-15)/27),()=>{oval(q.x,q.y,21,21,'#39160caa',4);oval(q.x,q.y,21,21,'#fff9df',2.9);
   oval(q.x,q.y,18,18,'#fff5cd24');glow(q.x,q.y,11,'#fffddb',.52);oval(q.x,q.y,3.8,3.8,'#fffef7')})
 }
 if(!dragging&&shots===0)light(p.x,y,24,24,'#fff',.45+.32*cos(now*3.5));
 ball(p.x,p.y,0,F.radius,true)
}
function shimmer(x,y,t,k=1){
 if(t<0||t>1.55)return;
 for(let i=0;i<3;i++){const a=t-.14*i;if(a>0&&a<1.14)nightRing(x,y+i*3,11+75*a*k,1-a*.87)}
 for(let i=0;i<24;i++){
  const u=t*1.58;
  const dx=sin(i*13.8)*83*u,dy=(120+(i*31)%182)*u-287*u*u;
  if(dy<-6)continue;
  at(x+dx*k,y-dy*k,sin(i*13.8)*.55,()=>{const r=(2+(i*3)%5)*k;
   oval(0,0,r,r*1.45,'#0e5cc0');oval(0,-1,r*.97,r*1.35,'#83deff');oval(-r*.25,-r*.55,r*.38,r*.51,'#fff')})
 }
 if(t<.44)for(let i=-3;i<=3;i++)line('#ccfaff',3.7,[[x+i*4,y],[x+i*9,y-12,x+i*11,y-26*sin(t*PI/.44)*(1+i%2*.5)]])
}


function forest(){
 draw('24-fons',0,0,1280,720);
 for(const [x,y,w,h] of [[214,333,35,256],[324,328,28,186],[731,250,27,340],[908,474,30,113],[1171,82,33,470]]){
  draw('02-pilar',x,y,w,h);
 }
 for(const x of [231,746,922,1187]){nightRing(x,593,51,.76);nightRing(x+7,599,68,.4)}
 beam(701,341,793,463,20);beam(916,465,738,562,17);beam(732,568,909,478,13);
 draw('02-moll',649,243,152,84);
 draw('flors',750,207,54);
 beam(835,98,1199,98,19);beam(1190,200,1111,98,18);
 for(const x of [837,1113,1186])pin(x,98,6);
 draw('herbes',675,511,60);draw('flors',702,530,88);
 draw('herbes',903,526,51);
 beam(149,544,230,336,19);beam(312,550,230,336,19);
 beam(156,555,310,555,23);
 draw('herbes',109,492,110);draw('flors',142,519,110);
 draw('herbes',236,539,69);
 draw('flors',1159,506,105);
 draw('03-biga',713,469,220,32);
 for(const x of [725,917])pin(x,484,7);
 draw('nenufar',960,582,86);
 draw('nenufar',268,578,104);
}
const bg=layer(1280,720,forest);
const wheelImage=layer(454,454,()=>{
 draw('01-wheel',6,6,442,442);
 for(let i=0;i<8;i++){
  const a=PI*i/4;
  at(227,227,a,()=>{
   rod([[0,-179],[0,-203]],8);
   pin(0,-207,7.8);
   for(let j=1;j<5;j++){
    const u=j*PI/20;pin(204*sin(u),-204*cos(u),2.85)
   }
  })
 }
});
function ambiance(){
 c.drawImage(bg,0,0,1280,720);
 const f=lamp();
 if(f>0)for(let i=0;i<32;i++){
   const x=878+14*sin(i*.88+now),y=406+i*7+1.6*cos(i+now);
   const length=(6+i*.98)*(1.02+.8*cos(i*3+now*2));
   fade(f*(.16+.1*sin(i*2+now*2)),()=>line('#ffe385',2.4,[[x-length,y],[x+length,y]]));
 }
 for(let i=0;i<65;i++){
  const x=21+(i*137)%1222+9*sin(now*.74+i),y=195+(i*61)%481;
  const z=sin(now*1.72+i*3.35);
  if(z>0){
   line('rgba(192,225,255,'+z*.38+')',1.45,[[x-z*11,y],[x+z*11,y]]);if(i%5===0)star(x,y,z*4)
  }
 }
 for(let i=0;i<22;i++){
  const x=50+(i*233)%1181+19*cos(now*.5+i),y=152+(i*71)%406+24*sin(now*.64+i),a=.5+.4*cos(now*3+i);
  glow(x,y,7,'#ffec86',a);oval(x,y,1.8,1.8,'#fff9b4')
 }
}
function noria(u){
 const rot=F.turn(u),a=PI*rot;
 at(F.hub.x,F.hub.y,a+F.wheelA,()=>c.drawImage(wheelImage,-227,-227,454,454));
 for(let i=0;i<8;i++){
  const theta=F.wheelA+PI*i/4+a;
  const x=F.hub.x+F.wheelR*cos(theta),y=F.hub.y+F.wheelR*sin(theta);
  const loaded=!i&&u>=F.liftAt-.07&&u<F.readyAt;
  // Totes les cistelles pengen dretes del seu eix.
  if(loaded)glow(x,y,55,'#fff187',.84);
  const rocking=(i?.04:.075)*sin((u-F.liftAt)*9+i)*sin(rot*PI);
  at(x,y,rocking,()=>{
   if(loaded){rod([[-24,-2],[-25,12],[25,12],[24,-2]],3)}
   draw('01-bucket',-25,-11,50,37);
   pin(0,20,3);
  });
 }
 draw('06-roseta',F.hub.x-34,F.hub.y-34,68,68);
 if(rot>0&&rot<1){
  const q=F.wheelPoint(rot);star(q.x-20,q.y-19,9);glow(F.hub.x,F.hub.y,41,'#76fff5',.57)
 }
}
function helper(){
 const a=since(),smile=won||lamp()>.5,surprised=shot&&a>0&&a<1;
 const hop=smile?max(0,sin(a*7))*exp(-.31*a)*16:0;
 const kind=smile?'01-meli-riu':surprised||open?'01-meli-somriu':'01-meli';
 at(703,254-hop,-.023*sin(now*2),()=>{shadow(3,5);draw(kind,-54,-134,108,134)},1,1+.012*sin(now*4));
 const h=won||lamp()>.5;
 const pulse=sin(now*8);
 const dx=h?7*cos(now*2):15*cos(now*1.55),dy=5*pulse+sin(now*1.64)*9;
 const pose=h?2:sin(now*15)>.14?0:1;
 if(h)glow(565,190,84,'#ffdc6b',.65);
 insect(pose,566+dx,189+dy,h?96:84,.09*sin(now*4));
 if(won&&now-again>2.6){star(527+dx,154+dy,6+3*pulse);star(605+dx,186+dy,6-4*pulse)}
}
function waterFlowers(){
 for(const [i,x,y,w] of [[0,447,628,78],[1,665,624,90],[2,836,603,107],[3,1116,626,94]]){
  const z=sin(now*2+i*2),on=lamp();
  nightRing(x,y,w*.55+3*z,.69);
  if(on)glow(x,y-20,w,'#ff8b89',on*.6);
  lily(x,y+z*2,w*(.91+.08*on));
  if(on)glow(x,y-w*.39,28+4*z,'#ffed91',on*.9)
 }
 const t=shot?.outcome==='water'?since():-1;
 const hop=clamp((t-.05)/.86);
 const u=PI*hop;
 const x=331+120*sin(u),y=611-114*sin(u)+1.4*cos(now*3);
 at(x,y,.23*sin(u)*cos(u),()=>{shadow(2,3);draw(hop>0&&hop<1?'04-vol':'04-repos',-42,-74,86,75)});
}
function latch(t){
 const b=shot?.route==='latch'&&!shot.shortcut?max(0,t-shot.start.hitAt):0;
 const j=sin(b*14)*exp(-4*b);
 const lit=b>0||open&&height===2;
 if(lit)glow(660,407,45,'#ffd85a',.58+.14*cos(now*3));
 at(660+j*11,407+j*4,j*.48,()=>{
   oval(0,0,26,26,'#52250c');pin(0,0,25);oval(0,0,20,20,'#a13e25');goldStar(0,0,17,lit);if(lit)star(653,401,4+2*sin(now*5))
 });
 if(b>0&&b<1.2)burst(659,406,b,.72)
}
function cupMechanism(t,u,front=false){
 const b=F.bowlState(u);
 const left=b.x+53*cos(b.a),bottom=b.y+53*sin(b.a);
 if(!front){
  const pull=clamp(1-abs(u-.41)/.59);
  rope([[left,bottom],[691,421],[691,343],[710,343]],pull);
  wheel(691,421,14,pull*1.3);
  rod([[659,405],[691,421]],6);
  latch(t);
  pin(691,343,6);
  if(shot&&!shot.shortcut&&t>shot.opening)burst(691,345,t-shot.opening,.7);
 }
 at(b.x,b.y,b.a,()=>{
  if(!front)shadow(4,4);
  draw(front?'05-copa-front':'05-copa',-59,-7,118,50);
  if(!front){pin(54,0,4);pin(-54,0,3.8)}
 })
}
function bridge(){
 const deployed=spread(),left=700-290*deployed;
 // El pont es desplega des del cabrestant. El mateix extrem arriba a x=410.
 if(deployed>.005){
  const reach=738-left;
  for(let i=0;i<6;i++){
   const x0=738-(i+1)*reach/6,x1=x0+reach/6;
   const low=353+28*deployed;
   line('#723608',5,[[x0,347],[x1,low]]);line('#d79229',3,[[x0,347],[x1,low]]);
   line('#95521a',5,[[x1,347],[x0,low]]);line('#ffce67',2,[[x1,347],[x0,low]])
  }
  rope([[left,349],[left+reach*.46,354+64*deployed,738,349]],0);
  clip(left-1,264,738-left+1,108,()=>put(leaves,410,318));
  for(let i=0;i<=6;i++){
   const x=left+(738-left)*i/6;
   const a=clamp((since()-.86-(6-i)*.084)*5)*lamp();
   for(const y of [286,350]){
    pin(x,y,4.6);
    if(a>0){glow(x,y,20,'#ffd546',a);star(x,y,a*7)}
   }
  }
  if(deployed<1)glow(left,318,55,'#ffe479',.61);
 }else{
  for(let j=0;j<4;j++){
   const x=700+j*9;
   draw('02-pilar',x,282,13,73);pin(x+5,288,4);pin(x+5,348,4)
  }
  rod([[699,297],[733,339]],4);rod([[699,339],[733,297]],4);
  pin(715,318,6);
 }
 if(deployed<.98){
  rod([[left-5,285],[left-5,351]],8);pin(left-5,285,6);pin(left-5,351,6)
 }
}

function arrows(x,y,up=true,down=true){
 const s=1.6*sin(4*now);
 for(const d of [-1,1]){
  if((d===-1&&!up)||(d===1&&!down))continue;
  const j=y+d*(30+s);
  const a=[[x-8,j],[x,j+d*7],[x+8,j]];
  line('#6c2a15',5.2,a);line('#fff7d4',3.3,a)
 }
}
function lastBoard(){
 const preview=livePart('wedge'),a=preview===null?dispAngle():F.tilts[preview];
 const height=318+128*Math.tan(a)+33/cos(a);
 // Coixinet circular de la frontissa. El pivot queda fora del pas de la bola.
 if(spread()>.975)clip(738,278,15,80,()=>{
  oval(738,318,36,36,'#59280e');oval(738,318,33,33,'#f3bf52');
  oval(738,318,29.3,29.3,grad(c.createLinearGradient(0,289,0,347),['#46140a','#822904','#c95f14']));
 });
 draw('falca',747,height-6,129,472-height);
 beam(866,height+1,866,466,10);
 rod([[748,460],[873,460]],5);pin(866,height,7);
 at(738,318,a,()=>{put(plank,0,0)});
 for(const side of [-1,1]){
  const y=318+side*33;
  pin(738,y,7.8);pin(738,y,4.2)
 }
 // Puny de la falca. Tant es pot tocar com arrossegar.
 draw('06-roseta',800,430,60,60);
 if(!run()){
  touchRing(830,460,30);
  arrows(830,459,(preview??wedge)<2,(preview??wedge)>0)
 }
}
function bellAssembly(){
 const h=lamp(),a=since();
 const b=shot?.outcome==='bell'?max(0,a):0;
 const swing=-.19*sin(12*b)*exp(-1.9*b);
 const live=livePart('rope');
 const y=live===null?dispY():F.bells[live];
 const clapper=1060+31*sin(11*b)*exp(-2.2*b);
 const yy=y-6*abs(sin(11*b))*exp(-2.2*b);
 const by=101;
 rod([[1060,99],[1060,119]],6);pin(1060,97,5);
 rope([[1060,204],[clapper,yy]],h);
 at(1060,by,swing,()=>{
  shadow(3,5);
  draw('05-campana',-60,-2,120,130)
 });
 if(h>0){glow(1060,185,90,'#ffd651',.32*h);glow(clapper,yy,60,'#ffb626',.46*h)}
 if(!run()){
  for(const z of F.bells){
   if(abs(z-y)<24)continue;
   oval(1060,z,9,9,'#301b20a8');oval(1060,z,7,7,'#feb749',2.4);oval(1060,z,2.7,2.7,'#fff5b3');
  }
 }
 pin(clapper,yy,20);oval(clapper,yy,15,15,'#af4b0d44');star(clapper-5,yy-6,8);
 if(!run()){touchRing(1060,y,24);arrows(1060,y,(live??ropeIndex)!==2,(live??ropeIndex)!==0)}
 if(b>0){
  burst(1060,y,b,.86);
  for(let i=0;i<3;i++){const u=b-i*.14;if(u>0&&u<.65)fade(1-u/.65,()=>oval(1060,205,28+u*100,17+u*72,'#fff897',2.3))}
 }
 rod([[881,96],[881,119]],6);pin(881,96,6);
 at(881,108,.027*sin(now*1.6)+swing*.25,()=>{lampArt(0,0,137,h)});
 if(b>0)burst(881,183,b-.79,1.15)
}
function trail(){
 if(!last)return;
 const a=now-last.at,k=last.job;
 // Quan es modifica el salt, la traça anterior es pot comparar amb el vol nou.
 const compare=run()&&shot.shortcut&&since()<0&&shot.finish!==k&&k.outcome!=='bell';
 const opacity=hint?.step===1?.96:compare?.39:run()?.71*(1-ease(elapsed()/.71)):.71*(1-ease((a-4.1)/1.9));
 fade(opacity,()=>{
  for(let t=k.ramp.duration;t<k.duration;t+=.041){
   const b=k.sample(t);oval(b.x,b.y,2.35,2.35,compare?'#88efe7':'#fffad1')
  }
 })
}
function showBall(t,u){
 if(!run()){startBall();return}
 const a=t-shot.contact;
 if(a<0){
  const b=shot.pos(t);
  if(!b.carried){
   for(let i=1;i<=5;i++){
    const p=shot.pos(max(0,t-i*.021));
    if(hypot(p.x-b.x,p.y-b.y)>23)fade(.58-i*.085,()=>{glow(p.x,p.y,13,'#fff38b');oval(p.x,p.y,7-i,7-i,'#ffea92')})
   }
  }
  let angle=b.angle;
  if(u>=0&&u<F.readyAt&&shot.finish){
   angle+=shot.start.landing.angle;
   if(u>=F.liftAt+F.liftTime)angle=mix(angle,Math.round(angle/TAU)*TAU,ease((u-F.liftAt-F.liftTime)/.26));
  }
  ball(b.x,b.y,angle);
  if(u>=F.liftAt-.02&&u<F.readyAt-.25&&shot.finish){
   const p=F.wheelPoint(F.turn(u));
   clip(p.x-27,p.y+9,54,24,()=>draw('01-bucket',p.x-25,p.y-11,50,37))
  }
 }else{
  const p=shot.pos(t);
  if(shot.outcome==='bell'){
   // L'impacte fa oscil·lar el batall. La llum de la bola puja pel fil.
   if(a<.42){
    const f=ease(a/.42);
    ball(mix(p.x,1060,f),mix(p.y,205,f),p.angle+f*7,22-19*f);
    glow(mix(p.x,1060,f),mix(p.y,205,f),43,'#ffeaba',.68)
   }
   if(a>=.38&&a<.84){
    const f=ease((a-.38)/.46);star(1060-179*f,205-58*sin(f*PI)-16*f,14)
   }
  }else{
   if(a<.13)clip(0,0,1280,588,()=>ball(p.x+p.vx*a,p.y+p.vy*a+360*a*a,p.angle+14*a));
   shimmer(p.x,588,a)
  }
 }
}
function dance(){
 const a=since();
 if(!shot||shot.outcome!=='bell'||a<.82)return;
 const replay=now-again,elapsedDance=replay<4.2?replay:a-.82;
 const job=shot.finish;
 // Els insectes repassen l'eix físic del viatge que acaba d'encendre el fanal.
 for(let i=0;i<12;i++){
  const t=elapsedDance-i*.095;
  if(t<0)continue;
  const q=job.sample(job.duration*clamp(t/1.94));
  const leave=ease((t-1.94)/1.12);
  const u=i*TAU/12+now*.98,b=2.2*u;
  const x=mix(q.x,671+285*cos(u),leave);
  const y=mix(q.y,274+94*sin(2*u)+31*cos(u),leave)+6*sin(now*8+i);
  const r=16+5*sin(2*now+i);
  glow(x,y,r+5,'#ffdf67',.86);
  if(i%2===0)insect(sin(20*now+i)>0?0:1,x,y,33+12*leave,.09*cos(b),leave&&sin(u)>0);
  else{oval(x,y,3.8,3.7,'#fffadc');star(x,y,6+3*sin(now*4+i))}
 }
 if(replay<3)burst(566,191,replay,1.26);
 if(shot.route==='latch'){
  const t=now*1.8;
  for(let i=0;i<7;i++){
   const x=657+82*cos(t+i*.897),y=404+43*sin(t+i*.897);
   glow(x,y,15,'#74fff7');star(x,y,6,'#a8fff2')
  }
 }
}
function render(){
 const t=shot?elapsed():0;
 let u=shot?.finish?t-shot.arrival:open?F.readyAt+2:-2;
 ambiance();noria(u);
 const angle=Math.atan2(F.returnStart.y-F.returnEnd.y,F.returnStart.x-F.returnEnd.x);
 at(F.returnEnd.x,F.returnEnd.y,angle,()=>put(chute,0,0));
 helper();cupMechanism(t,u);
 bridge();
 c.drawImage(tower,0,0,437,391);
 lastBoard();bellAssembly();waterFlowers();
 trail();showBall(t,u);
 if(u>=-.18&&u<1.6)cupMechanism(t,u,true);
 dance();
 if(hint)light(hint.x,hint.y,hint.radius||34,hint.radius||34)
}


function distanceTo(h,q){const p=F.starts[h];return hypot(p.x-q.x,p.y-q.y)}
function closestH(q){return [0,1,2].sort((a,b)=>distanceTo(a,q)-distanceTo(b,q))[0]}
function target(q){
 const {x,y}=q;
 if(!ready||paused||run())return null;
 const h=closestH(q);
 if(distanceTo(h,q)<=43)return h===displayIndex()?'ball':'height';
 if(won&&hypot(x-566,y-188)<65)return 'fly';
 if(x>738&&x<945&&y>=249&&y<=514)return 'wedge';
 if(abs(x-1060)<55&&y>224&&y<510)return 'rope';
 if(abs(x-1060)<62&&y>=97&&y<=224)return 'rope';
 return null
}
function pos(e){
 const r=stage.getBoundingClientRect();return {x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height}
}
function cancel(){dragging=null;stage.style.cursor=''}
stage.oncontextmenu=e=>e.preventDefault();
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||dragging)return;
 const q=pos(e),id=target(q);if(!id)return;
 e.preventDefault();Sons.open();
 stage.setPointerCapture(e.pointerId);
 dragging={...q,id,from:q,pointer:e.pointerId,active:false};
});
function dragValue(d){
 const isR=d.id==='rope',origin=isR?ropeIndex:wedge;
 if(!d.active)return origin;
 const dy=d.from.y-d.y;
 const dx=d.x-d.from.x;
 if(isR){
  if(abs(d.from.y-F.bells[origin])>44)return [0,1,2].sort((a,b)=>abs(F.bells[a]-d.y)-abs(F.bells[b]-d.y))[0];
  return clamp(origin+Math.round(dy/68),0,2)
 }
 return clamp(origin+Math.round((abs(dx)>abs(dy)?dx:dy)/52),0,2)
}
function livePart(k){return dragging?.active&&dragging.id===k?dragValue(dragging):null}
stage.addEventListener('pointermove',e=>{
 const q=pos(e);
 if(!dragging){stage.style.cursor=target(q)?'pointer':'';return}
 if(dragging.pointer!==e.pointerId)return;
 const d=dragging;
 d.active=d.active||hypot(d.from.x-q.x,d.from.y-q.y)>12;
 Object.assign(d,q);
 if(d.active)stage.style.cursor='grabbing';
});
stage.addEventListener('pointerup',e=>{
 if(!dragging||e.pointerId!==dragging.pointer)return;
 const d=dragging,q=pos(e),to=target(q),y0=offsetY();cancel();
 if(paused||run()||q.x<0||q.x>1280||q.y<0||q.y>720)return;
 const dist=hypot(q.x-d.from.x,q.y-d.from.y);
 const moved=d.active||dist>13;
 if(moved&&(d.id==='ball'||d.id==='height')){
  const h=closestH(q);
  if(distanceTo(h,q)<=64||hypot(q.x-F.onSlope(clamp(q.y,143,291)).x,q.y-clamp(q.y,143,291))<45)place(h,y0);
  return
 }
 if(d.id==='rope'||d.id==='wedge'){
  const r=d.id==='rope',n=r?ropeIndex:wedge;
  if(moved){
   if(r?abs(q.x-1060)<121&&q.y>124&&q.y<559:q.x>675&&q.x<990&&q.y>208&&q.y<574)
    setPart(d.id,dragValue({...d,...q,active:true}));
  }else if(d.id===to){
   let value=(n+1)%3;
   const delta=(r?F.bells[n]:460)-q.y;
   const nearArrow=abs(q.x-(r?1060:830))<33&&abs(delta)>20&&abs(delta)<52;
   if(nearArrow)value=clamp(n+Math.sign(delta),0,2);
   else if(r&&q.y>267&&abs(q.y-F.bells[n])>=52){
    const l=[0,1,2].find(i=>abs(q.y-F.bells[i])<32);
    if(l!==undefined)value=l;
   }
   setPart(d.id,value);
  }
  return
 }
 if(to!==d.id||dist>=43)return;
 if(d.id==='ball')launch();
 else if(d.id==='height')place(closestH(q));
 else if(d.id==='fly')encore();
});

for(const event of ['pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{if(e.pointerId===dragging?.pointer)cancel()});
// En acabar un arrossegament, Chromium a vegades envia el contacte
// següent complet però omet el clic de compatibilitat. Un toc, una acció.
function bindButton(b,fn){
 // Evitem el clic de compatibilitat abans de retirar el document.
 b.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
 let id=null,fromTouch=false;
 const act=()=>{if(ready&&!dragging&&!b.disabled){Sons.open();fn()}};
 b.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   fromTouch=e.pointerType==='touch'||e.pointerType==='pen';
   id=fromTouch&&!dragging&&!b.disabled?e.pointerId:null
 });
 b.addEventListener('pointercancel',e=>{if(id===e.pointerId)id=null});
 b.addEventListener('pointerup',e=>{
   if(id!==e.pointerId)return;
   id=null;
   const box=b.getBoundingClientRect();
   if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom)act()
 });
 b.addEventListener('click',e=>{
   // Els clics de teclat i d'accessibilitat tenen detail zero.
   if(fromTouch&&e.detail>0)return;
   act()
 })
}
function button(key,fn){bindButton($(key),fn)}
button('hint',showHint);button('all',()=>launch(true));
button('retry',()=>{if(won){resetAll();sfx('pick');return}if(phase!=='playing'){clearTrial();sfx('pick');ui()}});
button('back',()=>Circuit.surt());
button('sound',()=>{sound=!sound;Circuit.soActiu(sound);if(sound)sfx('wood')});
button('next',()=>{if(won)Circuit.surt(true)});
document.addEventListener('keydown',e=>{
 if(e.repeat||!ready||dragging)return;
 if(e.key==='Escape'){Circuit.surt();return}
 if(paused||phase==='playing')return;
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){Sons.open();place(clamp(displayIndex()+(e.key==='ArrowUp'?1:-1),0,2))}
 if(e.key===' '&&document.activeElement?.tagName!=='BUTTON'){Sons.open();e.preventDefault();launch()}
});
let clock=0;
function frame(stamp){
 if(!Circuit.aturat&&!document.hidden){
   if(clock)now+=clamp((stamp-clock)/1000,0,.13);
   tick();render()
 }
 clock=stamp;requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{clock=0;cancel();Sons.pause(document.hidden||Circuit.aturat)});
window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);
Circuit.taller(()=>won&&!dragging,()=>{clock=0;cancel()});
render();ui();ready=true;Circuit.punt();requestAnimationFrame(frame);
})().catch(Circuit.error);
}
