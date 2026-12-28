/* Geometria en coordenades de la il·lustració. Les cotes creixen cap amunt. */
const W=1672,H=941,L=400,R=1272,Y=500,GAP=R-L,N=12,S=GAP/N,CX=(L+R)/2;
const X=i=>L+i*S, clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), mix=(a,b,k)=>a+(b-a)*k;
const ease=k=>(k=clamp(k,0,1),k*k*(3-2*k));
const arc=i=>clamp(Math.round(i),1,N-1),copy=a=>JSON.parse(JSON.stringify(a));
const water=m=>m.id===9?m.wl:m.id===7?737:[1,3].includes(m.id)?723:m.id===5?700:[682,650,618][m.river], vesselHeight=129;
const limitsH=v=>clamp(Math.round(v),-107,196);
const snap=x=>clamp(Math.round((x-L)/S),0,N),cell=x=>clamp(Math.floor((x-L)/S),0,N-1);
const attached=(m,i)=>!!(m.plank[i-1]||m.plank[i]);
function fresh(id=0){
 const def=chapters[id], [l,r]=scenes[def.bg];
 const m={v:2,id,plank:Array.from({length:N},(_,i)=>1+Math.floor(i/4)),h:Array.from({length:N+1},(_,i)=>Y-Math.round(mix(l,r,i/N))),anchor:Array(N+1).fill(''),nuts:def.load,river:0,last:null,serial:4,friction:1};
 const row=(a,b,k)=>m.plank.fill(k,a,b);
 const jump=(a,b,ha,hb)=>m.h=m.h.map((h,i)=>i<=a?ha:i>=b?hb:Math.round(mix(ha,hb,(i-a)/(b-a))));
 if(id===0){row(0,3,1);row(3,9,0);row(9,N,3)}
 if(id===1)jump(6,7,Y-l,Y-r);
 if(id===3){jump(5,6,Y-l,Y-r);m.anchor[4]=m.anchor[8]='pilar'}
 if(id===5){row(0,4,0);m.h[7]=144;m.h[8]=106;m.h[9]=44}
 if(id===6)m.anchor[6]='pilar';
 if(id===7){jump(6,7,Y-l,Y-r);m.anchor[3]=m.anchor[8]='pilar'}
 if(id===WORK)row(0,N,0);
 return m
}
function asWorkshop(d){
 let z=copy(d);z.id=WORK;z.origin=d.id;
 z.anchor=z.anchor.map((v,i)=>v==='pilar'&&!chapter(z).rocks.includes(i)?'':v);
 for(let i=1;i<N;i++)if(d.anchor[i]==='pilar'&&!z.anchor[i]){
  let j=nearestRock(z,X(i));if(j&&!z.anchor[j]&&attached(z,j))z.anchor[j]='pilar'
 }
 return z
}
function valid(d){
 return !!d&&d.v===2&&Number.isInteger(d.id)&&!!chapter(d)&&[0,1,2].includes(d.river)&&[0,1,2,3].includes(d.nuts)&&[0,1,2].includes(d.friction)&&
 [d.h,d.anchor].every(x=>Array.isArray(x)&&x.length===N+1)&&Array.isArray(d.plank)&&d.plank.length===N&&d.plank.every(v=>Number.isSafeInteger(v)&&v>=0)&&
 d.h.every(v=>Number.isFinite(v)&&v<=196&&v>=-107)&&d.h[0]===Y-(chapter(d).bounds||scenes[chapter(d).bg])[0]&&d.h[N]===Y-(chapter(d).bounds||scenes[chapter(d).bg])[1]&&
 d.anchor.every((v,i)=>!v||i>0&&i<N&&attached(d,i)&&(v==='pilar'&&chapter(d).rocks.includes(i)||chapter(d).rings&&['corda0','corda1'].includes(v)))&&
 ['corda0','corda1'].every(v=>d.anchor.filter(a=>a===v).length<=1)&&Number.isSafeInteger(d.serial)&&(!d.last||Array.isArray(d.last)&&d.last.length===2&&d.last.every(i=>Number.isInteger(i)&&i>=0&&i<=N))
}
function segments(d){
 let rows=[];
 for(let a=0;a<N;){let b=a+1;while(b<N&&d.plank[b]===d.plank[a])b++;
  rows.push({a,b,k:d.plank[a]});a=b}
 return rows
}
function plankSlot(d,x,width){
 const j=cell(x), gap=segments(d).find(o=>!o.k&&o.a<=j&&o.b>j);
 if(!gap)return null;if(d.id===WORK&&width===2&&gap.b-gap.a===1)width=1;if(gap.b-gap.a<width)return null;
 let a=x<(X(gap.a)+X(gap.b))/2?gap.a:gap.b-width;return {a,b:a+width}
}
const cleared=d=>d.plank.every(Boolean);
function missing(d){let gap=segments(d).find(o=>!o.k);return gap?{type:'hole',i:gap.a,x:X((gap.a+gap.b)/2),y:profile(d,X(gap.a))+10,size:gap.b-gap.a}:null}
function edges(d){return [0,...d.anchor.flatMap((v,i)=>v?[i]:[]),N]}
function spans(d){const a=edges(d);return a.slice(1).map((b,k)=>({a:a[k],b,span:b-a[k],len:X(b)-X(a[k])}))}
function curve(arr,x) {
 if(x<=L)return arr[0];if(x>=R)return arr[N];
 const u=(x-L)/S,j=Math.floor(u),t=u-j,a=arr[j],b=arr[j+1];
 const tan=(i)=>{if(i<=0||i>=N)return 0;const p=arr[i]-arr[i-1],q=arr[i+1]-arr[i];return p*q>0?2*p*q/(p+q):0};
 return a+(b-a)*t*t*(3-2*t)+tan(j)*t*(1-t)*(1-t)-tan(j+1)*t*t*(1-t);
}
function profile(m,x) {return Y-curve(m.h,x)}
function shapeStroke(m,pts) {
 let line=pts.slice();if(line.length<2)return false;
 if(line[0].x>line.at(-1).x)line.reverse();
 const p0=line[0],p1=line.at(-1);
 let a=snap(p0.x),b=snap(p1.x);
 if(a<=1)a=0;if(b>=N-1)b=N;
 if(a>=b||p1.x-p0.x<32||m.id!==WORK&&m.plank.slice(a,b).includes(0))return false;
 let clean=[p0];for(let p of line.slice(1))if(p.x>clean.at(-1).x+1)clean.push(p);
 let ys=m.h.slice(),j=1;
 for(let i=a;i<=b;i++){
  const x=X(i);while(j<clean.length-1&&clean[j].x<x)j++;
  const l=clean[j-1],r=clean[j];if(!r)return false;
  ys[i]=limitsH(Y-mix(l.y,r.y,clamp((x-l.x)/(r.x-l.x),0,1)));
 }
 ys[0]=m.h[0];ys[N]=m.h[N];
 for(let i=a;i<=b;i++){
  if(i&&i<N)m.h[i]=limitsH(ys[i]*.66+.17*(ys[i-1]+ys[i+1]));
  if(i<b&&m.id===WORK&&!m.plank[i])m.plank[i]=1+Math.floor(i/4);
 }
 m.last=null;return true;
}
// Uneix dos punts. Si s'arrossega un extrem groc, l'altre és la frontissa.
function ramp(d,start,end,handle=-1){
 let a=snap(start.x),b=snap(end.x);
 let first=Math.abs(profile(d,start.x)-start.y)<48?d.h[a]:limitsH(Y-start.y);
 let last=Math.abs(profile(d,end.x)-end.y)<36?d.h[b]:limitsH(Y-end.y);
 if(handle>=0&&d.last&&b!==d.last[1-handle]){
  const old=d.last[handle];a=d.last[1-handle];first=d.h[a];
  b=handle===0?Math.min(b,a-1):Math.max(b,a+1);
  last=Math.abs(end.y-start.y)<23?d.h[old]:limitsH(Y-end.y);
  if(old<b&&handle===0)for(let i=old;i<b;i++)if(i>0)d.h[i]=last;
  if(old>b&&handle===1)for(let i=b+1;i<=old;i++)if(i<N)d.h[i]=last;
 }else if(Math.abs(b-a)<=1&&Math.abs(start.y-end.y)>28){
  return pull(d,X(a),end.y,2);
 }
 if(a===b)return false;
 if(b<a){[a,b]=[b,a];[first,last]=[last,first]}
 if(d.plank.slice(a,b).includes(0))return false;
 if(!a)first=d.h[0];if(b===N)last=d.h[N];
 for(let i=a;i<=b;i++)d.h[i]=limitsH(mix(first,last,(i-a)/(b-a)));
 d.last=[a,b];return true
}
function pull(d,x,y,rad=4){
 const j=arc(snap(x));if(!attached(d,j))return false;
 const a=Math.max(0,j-rad),b=Math.min(N,j+rad),peak=limitsH(Y-y);
 for(let i=a+1;i<b;i++)if(attached(d,i))d.h[i]=limitsH(i<=j?mix(d.h[a],peak,(i-a)/(j-a)):mix(peak,d.h[b],(i-j)/(b-j)));
 d.last=rad===2?[a,j]:null;return true
}
const ring=s=>({x:X(s?12:0),y:241});
function ringNear(x,y){return [0,1].find(i=>Math.hypot(x-ring(i).x,y-ring(i).y)<63)}
const isRope=v=>v==='corda0'||v==='corda1';
function nearestRock(d,x){
 const list=chapter(d).rocks.slice().sort((a,b)=>Math.abs(X(a)-x)-Math.abs(X(b)-x));
 return list.length&&Math.abs(X(list[0])-x)<S*1.08?list[0]:null
}
function anchorAt(d,x,y,extra=0){
 let i=arc(snap(x)),z=profile(d,X(i)),v=d.anchor[i];
 if(!v||Math.abs(x-X(i))>50)return null;
 if(v==='pilar'&&y>z-16+extra&&y<=water(d)+24)return i;
 if(isRope(v)&&y<z+40&&y>=z-65)return i;
 return null
}
function support(d,t,x,y,source,from=0){
 if(x<L-30||x>R+30||y<260||y>725)return false;
 let i=t==='pilar'?nearestRock(d,x):arc(snap(x));
 if(!i||!attached(d,i)||d.anchor[i]&&i!==from)return false;
 if(t==='corda'){
  if(![0,1].includes(source)||Math.abs(y-profile(d,x))>92||!chapter(d).rings)return false;
  if(source===0&&i>8||source===1&&i<4)return false;
  let k=d.anchor.indexOf('corda'+source);if(k>0)d.anchor[k]=''
 }
 if(from)d.anchor[from]='';
 d.anchor[i]=t==='pilar'?'pilar':'corda'+source;return true
}
function removePiece(d,x,y){
 let a=anchorAt(d,x,y);
 if(a){d.anchor[a]='';return true}
 const r=ringNear(x,y);
 if(r!=null){let j=d.anchor.indexOf('corda'+r);if(j>0){d.anchor[j]='';return true}}
 if(!chapter(d).keys.includes('taula')||x<L||x>R||Math.abs(y-profile(d,x))>60)return false;
 const id=d.plank[cell(x)];if(!id||d.id!==WORK&&id<4)return false;
 d.plank=d.plank.map(k=>k===id?0:k);
 for(let i=1;i<N;i++)if(!attached(d,i)){d.h[i]=0;d.anchor[i]=''}
 d.last=null;return true
}
const veil=[[0,4],[.08,23],[.23,23],[.40,36],[.57,44],[.68,49],[.84,42],[1,30]];
function passage(m) {
 let wl=water(m),mast=wl-vesselHeight;
 for(let i=1;i<N;i++)if(m.anchor[i]==='pilar'&&Math.abs(X(i)-CX)<91)
  return {type:'post',x:X(i),y:Math.min(wl-35,profile(m,X(i))+94),i};
 for(let [f,w] of veil)for(let x=CX-w;x<=CX+w;x+=2){
  if(m.plank[cell(x)]&&profile(m,x)+37>mast+f*vesselHeight-4)return {type:'mast',x,y:profile(m,x)+37};
 }
 return null
}
function duckBlock(d){
 let h=missing(d);
 for(let x=L;x<R;x+=4){
  if(h&&x>=X(h.i))return h;
  if(Math.abs(profile(d,x-25)-profile(d,x+25))>31)return {type:'step',x:x+15,y:profile(d,x+15)}
 }
 return h
}
/* Flexió d'una biga simplement recolzada amb dues càrregues mòbils.
   El moment limita la càrrega jugable. La flexió és contínua als suports.
   El model és un joc, amb constants pròpies, no un càlcul estructural. */
const wheelDist=86,cartStart=254,cartEnd=1535,step=1/120;
function beam(m){
 const spans0=spans(m), F=(.40+m.nuts*.20)*.50;
 let loads=[], peak=0, pos=0,travel=cartStart;
 function weigh(x) {
  travel=x;loads=[];peak=0;
  for(let s of spans0){
   let a=X(s.a),l=s.len, f=[x-wheelDist/2-a,x+wheelDist/2-a].filter(b=>b>=0&&b<=l);
   if(!f.length)continue;
   const left=f.reduce((q,b)=>q+F*(l-b)/l,0);
   for(let u of f){
    const value=(left*u-f.reduce((q,b)=>q+F*Math.max(0,u-b),0))/143;
    if(value>peak){pos=a+u;peak=value}
   }
   loads.push({a,l,f});
  }
 }
 function bow(x){
  const seg=loads.find(o=>x>=o.a&&x<=o.a+o.l);if(!seg)return 0;
  let {l,a,f}=seg,sum=0;
  for(let b of f){
   let u=x-a,c=l-b;
   if(u>b){u=l-u;c=b}
   sum+=F*c*u*(l*l-c*c-u*u)/(6*l*2.52e5);
  }
  return Math.min(64,Math.max(0,sum));
 }
 weigh(cartStart);
 return {weigh,bow,get stress(){return peak},get where(){return pos},get center(){return travel}};
}
/* Moviment en longitud d'arc, rodes independents i cordes elàstiques.
   La força que pot fer en Tinet minva quan el carretó va de pressa.
   En una baixada el motor no frena amb un límit artificial de velocitat. */
function runCart(m,entry=0,exit=cartEnd){
 const weight=beam(m),mass=1+.2*m.nuts,gravity=1250;
 const rolls=[.016,.043,.089][m.friction],drag=[.18,.38,.64][m.friction];
 const ties=m.anchor.flatMap((v,i)=>isRope(v)?[{i,x:X(i),ring:+v.at(-1),s:0,ds:0,tension:0}]:[]);
 const parts=spans(m),hole=missing(m);
 let x=cartStart,v=entry,t=0,rot=0,end=null,stress=0,unstable=0,stuck=0,maxX=x,grade=0,peak=0,approach=0;
 function correction(xx){
  if(xx<=L||xx>=R||!ties.length)return 0;
  let p=parts.find(z=>xx<=X(z.b)),u=(xx-X(p.a))/p.len;
  return mix(ties.find(r=>r.i===p.a)?.s||0,ties.find(r=>r.i===p.b)?.s||0,u)
 }
 const floor=xx=>profile(m,xx)+weight.bow(xx)+correction(xx);
 function update(dt=step){
  if(end)return;
  t+=dt;
  const front=x+43,back=x-43;
  grade=(floor(back)-floor(front))/wheelDist;
  const cos=1/Math.hypot(1,grade),sin=grade*cos;
  const traction=(505/mass)*(1-ease((v-98)/192));
  const effort=traction-gravity*sin+(m.id===9?m.wind:0);
  const loss=gravity*rolls*cos,ret=(drag+.00075*Math.abs(v))*v;
  let speed=v+dt*(effort-ret);
  v=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*loss);
  const delta=v*dt;
  rot+=delta/23;x=clamp(x+delta*cos,cartStart,1555);
  peak=Math.max(peak,v);maxX=Math.max(maxX,x);
  weight.weigh(x);
  let worst=0,which;
  for(let r of ties){
   let force=0;
   for(let p of parts){
    if(p.a!==r.i&&p.b!==r.i)continue;
    for(let w of [x-43,x+43])if(w>=X(p.a)&&w<X(p.b))force+=.5*(.4+m.nuts*.2)*(1-Math.abs(r.x-w)/p.len)
   }
   const height=profile(m,r.x)-ring(r.ring).y;
   const amp=Math.hypot(height,r.x-ring(r.ring).x)/Math.max(80,height);
   // Una sola subjecció obliqua també estira el tauler lateralment.
   // Un segon tirant a l'altra banda redueix l'esforç i el balanceig.
   const partner=ties.find(q=>q.ring!==r.ring);
   const spread=partner?(partner.x-r.x)*(r.ring===0?1:-1):0;
   const balance=partner&&spread>0?0.76+0.12*ease((spread-4*S)/(5*S)):1.42;
   r.tension=force*amp*balance;
   const target=Math.min(65,r.tension*11);
   r.ds+=dt*(140*(target-r.s)-10*r.ds);r.s+=dt*r.ds;
   if(r.tension>worst){worst=r.tension;which=r}
  }
  unstable=worst>1.55?unstable+dt:Math.max(0,unstable-2*dt);
  stress=weight.stress>1.006?stress+dt:Math.max(0,stress-2*dt);
  stuck=Math.abs(v)<12&&t>.6?stuck+dt:0;
  if(x<R)approach=v;
  if(hole&&x+43>=X(hole.i)-10)end=hole;
  else if(stress>.18)end={type:'bend',x:weight.where,y:floor(weight.where)+22};
  else if(unstable>.09&&which)end={type:'sway',x:which.x,y:floor(which.x),i:which.i};
  else if(maxX-x>37||stuck>.47||t>16)end={type:'steep',x:maxX+43,y:floor(maxX+43)};
  else if(m.id===9&&m.fragile&&((grade<-.55&&v>350)||(x>R&&approach>356)))end={type:'spill',x,y:floor(x)-31};
  else if(m.id===9&&x>=exit){x=exit;end={type:'ok'}}
  else if(m.id===7&&grade<-.60&&v>362)end={type:'spill',x,y:floor(x)-31};
  else if(m.id===7&&approach>358&&x>=1554){x=1555;end={type:'leaves',x:1460,y:floor(1460)-96}}
  else if(x>=(m.id===7?1450:m.id===0?1425:cartEnd)&&!(m.id===7&&approach>358)){x=m.id===7?1450:m.id===0?1425:cartEnd;end={type:'ok'}}
 }
 return {update,floor,weight,ties,get x(){return x},get v(){return v},get grade(){return grade},get rot(){return rot},get end(){return end},get top(){return peak},get exitSpeed(){return approach}}
}
function predict(d){
 let r=runCart(d),n=0;while(!r.end&&n++<2100)r.update();
 return r.end
}
