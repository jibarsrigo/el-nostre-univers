// Motor de rodadura de C-019. Mismos pasos, radio, gravedad y pérdidas.
const DT=1/240,R=30,G=850,loss=.03;
const curves=[[[110,165],[175,226],[255,238.2],[340,245]],
 [[340,245],[400,249.8],[435,273.5],[490,290]],
 [[490,290],[590,320],[690,350],[790,380]],
 [[790,380],[890,410],[997,460],[1110,460]]];
const sockets=[[490,366],[790,456],[207,465],[342,465]],flowers=[[550,170],[875,225]];
const rail=[],gates=[];
let lengthS=0;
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
  rail.push({x,y,tx:dx/m,ty:dy/m,s:lengthS})
 }
 gates.push(lengthS)
}
function sample(s){
 let lo=0,hi=rail.length-1;
 while(hi-lo>1){let mid=(lo+hi)>>1;if(rail[mid].s<s)lo=mid;else hi=mid}
 const a=rail[lo],b=rail[hi],k=(s-a.s)/(b.s-a.s);
 const mix=n=>a[n]+k*(b[n]-a[n]);
 const x=mix('x'),y=mix('y'),tx=mix('tx'),ty=mix('ty'),m=Math.hypot(tx,ty);
 return {x,y,tx:tx/m,ty:ty/m};
}
function fresh(){return {...sample(0),s:0,v:0,t:0,age:0,phase:'ready',events:[],hits:[]}}
function step(b,places,contact){
 const prev=b.s,a=G*5/7*(1-loss)*b.ty;
 const s=Math.min(lengthS,prev+b.v*DT+a*DT*DT/2);
 Object.assign(b,sample(s),{s});
 b.v=Math.sqrt(Math.max(0,10/7*G*(1-loss)*(b.y-165)));
 b.t+=DT;
 gates.forEach((g,i)=>{
  if(!(prev<g&&s>=g))return;
  const {x,y}=sample(g),slot=i-1,piece=i===1||i===2?places[slot]:null;
  const e={t:b.t-DT*(s-g)/(s-prev),x,y,slot,piece};
  b.events.push(e);
  if(piece!=null){b.hits.push(e);contact(e)}
 });
 if(s===lengthS){b.phase='collect';b.age=0}
}
