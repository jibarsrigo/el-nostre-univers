// Motor de rodadura de F1A v2. La cesta solo participa durante el vuelo.
const R=30,G=850,DT=1/240,net=520,clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const start={x:128,y:170},slots=[670,920],lip=448;
const curves=[
 [[128,170],[145,287],[238,157],[303,204]],
 [[303,204],[368,251],[343,259],[424,259]],
 [[424,259],[490,259],[535,311],[599,311]],
 [[599,311],[643,311],[670,333],[670,377]]
];
const alternative='M575 199 C708 199 920 166 920 377';
const cover=[462,601];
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
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const invisible=b=>b.x>=cover[0]+R&&b.x<=cover[1]-R;
function advance(b,pos){
 b.age+=DT;b.t+=DT;
 function go(phase){b.phase=phase;b.age=0;mark(b,phase)}
 if(b.phase==='rail'){
  const hidden=invisible(b);
  b.s=Math.min(lengthS,b.s+b.v*DT+G*5/14*sample(b.s).ty*DT*DT);
  const p=sample(b.s);
  b.v=Math.sqrt(10/7*G*(p.y-start.y));
  Object.assign(b,{x:p.x,y:p.y,vx:p.tx*b.v,vy:p.ty*b.v,angle:b.s/R});
  if(!hidden&&invisible(b))mark(b,'hidden');
  if(hidden&&!invisible(b))mark(b,'visible');
  if(b.s===lengthS){b.omega=b.v/R;go('air')}
 }else if(b.phase==='air'){
  const old=b.y;
  b.x+=b.vx*DT;b.y+=b.vy*DT+G*DT*DT/2;b.vy+=G*DT;b.angle+=b.omega*DT;
  if(old<lip&&b.y>=lip&&Math.abs(b.x-pos)<=39){b.y=lip;b.vy=0;go('pull')}
  else if(b.y>=net-R){b.y=net-R;go('net')}
 }else if(b.phase==='pull'&&b.age>=.16)go('spin');
 else if(b.phase==='spin'&&b.age>=.21)go('lower');
 else if(b.phase==='lower'&&b.age>=1.35)go('done');
}
