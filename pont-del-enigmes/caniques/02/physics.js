// Geometría en coordenadas del tablero. Muestreo y rodadura de F1A v2.
const R=30,G=850,DT=1/240,net=510,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const start={x:125,y:175},entry=[383,268],end=[645,370],lock=[835,434];
const dx=end[0]-entry[0],dy=end[1]-entry[1],slope=dy/dx;
const bridge=Math.hypot(dx,dy),theta=Math.atan2(dy,dx);
const goal={x:514,y:319},park={x:205,y:434};
const curves=[
 [[start.x,start.y],[142,272],[288,268-95*slope],entry],
 [entry,[383+dx/3,268+dy/3],[645-dx/3,370-dy/3],end],
 [end,[741,370+96*slope],[704,434],lock]
];
const rail=[];
let lengthS=0;const joints=[];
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
 joints.push(lengthS);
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
 return {...start,s:0,v:0,vx:0,vy:0,angle:0,t:0,phase:'ready',age:0,events:[]};
}
function mark(b,name){
 const {x,y,vx,vy,t}=b;
 b.events.push({name,x,y,vx,vy,t});Pont.so(name);
}
const pinX=lock[0]+R; // cara izquierda del pasador
function advance(b,fitted){
 if(b.phase==='rail'){
  // Acabar cada paso en el puerto si lo cruza, sin redondear posición o velocidad.
  const a=G*5/7*sample(b.s).ty;
  const limit=joints[b.section],travel=Math.min(limit-b.s,b.v*DT+a*DT*DT/2);
  b.s=Math.min(limit,b.s+travel);
  const p=sample(b.s);
  b.v=Math.sqrt(Math.max(0,10/7*G*(p.y-start.y)));
  Object.assign(b,{x:p.x,y:p.y,vx:p.tx*b.v,vy:p.ty*b.v,angle:b.s/R});
  b.t+=DT;
  if(limit-b.s>1e-7)return;
  if(!b.section&&!fitted){
   b.phase='air';b.omega=b.v/R;mark(b,'exit');return;
  }
  if(b.section<2){mark(b,++b.section===1?'entry':'end');return}
  if(b.x+R>=pinX-1e-7&&b.y>=395&&b.y<=462&&b.vx>0){
   mark(b,'hit');b.phase='press';b.age=0;b.v=b.vx=b.vy=0;
  }
 }else if(b.phase==='air'){
  const left=net-R-b.y;
  const f=Math.min(DT,2*left/(Math.sqrt(b.vy*b.vy+2*G*left)+b.vy));
  b.x+=b.vx*f;b.y+=b.vy*f+G*f*f/2;b.vy+=G*f;b.angle+=b.omega*f;b.t+=f;
  if(b.y>=net-R-1e-8&&b.x>=390&&b.x<=720){
   b.y=net-R;mark(b,'net');b.phase='net';b.age=0;
  }
 }else if(b.phase==='press'||b.phase==='sail'){
  b.age+=DT;b.t+=DT;
  if(b.phase==='press'&&pinDrop(b)>=52){
   mark(b,'release');b.phase='sail';b.age=0;
  }
  if(b.phase==='sail'&&b.age>=1.55){b.phase='done';mark(b,'arrival')}
 }
}
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const pinDrop=b=>b.phase==='press'?54*smooth(b.age/.32):['sail','done'].includes(b.phase)?54:0;
