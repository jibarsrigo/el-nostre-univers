// Adaptación del muestreo y la rodadura de F1A v2. Lámina en px, tiempo en s.
const R=30,G=850,DT=1/240,loss=.03,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const pad={left:698,right:782,y:535},water=535;
const common=[[360,344],[399,367.5],[428,380],[460,380]];
function buildRail(high){
 const start={x:145,y:280-120*high};
 const curves=[[[145,start.y],[210,322-135*high],[282,297],[360,344]],common];
const rail=[];
let lengthS=0, joint;
for(const c of curves){
 for(let i=rail.length?1:0;i<=600;i++){
  const t=i/600,u=1-t;
  function axis(k){
   const [a,b,d,e]=c.map(p=>p[k]);
   return [u**3*a+3*u*u*t*b+3*u*t*t*d+t**3*e,
    3*(u*u*(b-a)+2*t*u*(d-b)+t*t*(e-d))];
  }
  const [x,dx]=axis(0),[y,dy]=axis(1),m=Math.hypot(dx,dy),prev=rail.at(-1);
  if(prev)lengthS+=Math.hypot(x-prev.x,y-prev.y);
  rail.push({x,y,tx:dx/m,ty:dy/m,s:lengthS});
 }
 joint??=lengthS;
}
function sample(s){
 let lo=0,hi=rail.length-1;
 while(hi-lo>1){let mid=(lo+hi)>>1;if(rail[mid].s<s)lo=mid;else hi=mid}
 const a=rail[lo],b=rail[hi],k=(s-a.s)/(b.s-a.s);
 const mix=n=>a[n]+k*(b[n]-a[n]);
 const x=mix('x'),y=mix('y'),tx=mix('tx'),ty=mix('ty'),m=Math.hypot(tx,ty);
 return {x,y,tx:tx/m,ty:ty/m};
}
function newBall(){
 return {...start,s:0,v:0,vx:0,vy:0,angle:0,t:0,phase:'ready',events:[]};
}
function mark(b,name){
 const {x,y,vx,vy,t}=b;
 b.events.push({name,x,y,vx,vy,t});Pont.so(name);
}
 return {start,curves,rail,lengthS,joint,sample,newBall,mark};
}
const routes=[buildRail(0),buildRail(1)];
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function shot(track){
 const b=track.newBall();b.age=0;b.phase='rail';track.mark(b,'start');return b
}
// Primer contacto descendente del polo inferior con la cara horizontal de la hoja
// o con el agua, que está al mismo nivel. El contorno frontal queda por debajo.
function crossing(b,dt){
 const h=water-R-b.y;
 const t=(Math.sqrt(b.vy*b.vy+2*G*Math.max(0,h))-b.vy)/G;
 if(t>dt||b.vy+G*t<=0||h<0)return null;
 const x=b.x+b.vx*t,eps=1e-9; // Redondeo acumulado en la frontera inclusiva.
 return {t,x,contact:x>=pad.left-eps&&x<=pad.right+eps?'leaf':'splash'}
}
function advance(b,track){
 const {start,lengthS,sample,joint,mark}=track;
 if(b.phase==='rail'){
  const prev=b.s,a=G*5/7*(1-loss)*sample(prev).ty;
  b.s=Math.min(lengthS,b.s+b.v*DT+a*DT*DT/2);
  const p=sample(b.s);
  b.v=Math.sqrt(Math.max(0,10/7*G*(1-loss)*(p.y-start.y)));
  Object.assign(b,{x:p.x,y:p.y,vx:p.tx*b.v,vy:p.ty*b.v,angle:b.s/R});
  b.t+=DT;
  if(prev<joint&&b.s>=joint)mark(b,'joint');
  if(b.s===lengthS){b.phase='air';b.omega=b.v/R;mark(b,'exit')}
  return
 }
 if(b.phase==='air'){
  const at=crossing(b,DT),dt=at?at.t:DT;
  b.x+=b.vx*dt;b.y+=b.vy*dt+G*dt*dt/2;b.vy+=G*dt;
  b.angle+=b.omega*dt;b.t+=dt;
  if(at){
   b.x=at.x;b.y=water-R;b.phase=at.contact;b.age=0;
   mark(b,b.phase);b.vx=b.vy=0
  }
  return
 }
 if(b.phase==='done')return;
 b.age+=DT;b.t+=DT;
 function go(phase){b.phase=phase;b.age=0;mark(b,phase)}
 if(b.phase==='leaf'&&b.age>=.28)go('jump');
 else if(b.phase==='jump'&&b.age>=1)go('land');
 else if(b.phase==='land'&&b.age>=.38)go('done');
}
// Posiciones del apoyo de las patas y de las hojas durante la recompensa.
function pose(b,reduced=false){
 const u=b.age||0,phase=b.phase;
 let a=0,z=0,x=850,y=509,angle=0,k=1;
 if(phase==='leaf'){
  a=14*smooth(u/.15)-4*smooth((u-.15)/.13);
  y+=a;k=1-.18*Math.sin(Math.PI*clamp(u/.28,0,1))
 }else if(phase==='jump'){
  a=10*(1-smooth(u/.24));
  x=850+190*u;y=519-7*u-4*137*u*(1-u);
  angle=-24*Math.sin(2*Math.PI*u);k=1+.09*Math.sin(Math.PI*u)
 }else if(phase==='land'||phase==='done'){
  const f=phase==='land'?clamp(u/.38,0,1):1;
  z=11*Math.sin(Math.PI*f);x=1040;y=512+z;k=1-.19*Math.sin(Math.PI*f)
 }
 return {x,y,a,z,k:reduced?1:k,angle:reduced?0:angle}
}
