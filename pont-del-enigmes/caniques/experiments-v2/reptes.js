if(!Circuit.copia){
(async function caniques(){
'use strict';
const $=id=>document.getElementById(id),games={},stage=$('stage'),A={},sfx=name=>Sons.fx(name);
let now=0,id=0,g=null,v=[],phase='loading',shot=null,begin=0,again=-100,encores=0,shots=0,prev=null,drag=null,hint=null,motion=null;
const run=()=>phase==='playing';
await Promise.all(Object.entries(FONTS).map(async([name,url])=>{
 const img=new Image();img.src=url;await img.decode();A[name]=img;
}));
await Promise.all([...document.images].map(im=>im.decode()));


// Coordenades del tauler. Totes les distàncies estan en unitats de 1280 × 720.
const {PI,sin,cos,hypot,sqrt,exp,min,max,abs}=Math,TAU=PI*2;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
const P=(x,y)=>({x,y}),lerpP=(a,b,t)=>P(mix(a.x,b.x,t),mix(a.y,b.y,t));
const trace=(fn,a,b,n=20)=>Array.from({length:n+1},(_,i)=>fn(mix(a,b,i/n)));
const quad=(a,b,z,t)=>lerpP(lerpP(a,b,t),lerpP(b,z,t),t);
const curve=(a,b,z,n=80)=>trace(t=>quad(a,b,z,t),0,1,n);
const cubic=(a,b,d,z,n=100)=>trace(t=>lerpP(quad(a,b,d,t),quad(b,d,z,t),t),0,1,n);
const join=(...paths)=>paths.flat().filter((p,i,l)=>i===0||hypot(p.x-l[i-1].x,p.y-l[i-1].y)>1e-5);
function roll(points,v0=0,friction=6,g=720){
 const a=[{...points[0],s:0,v:v0,t:0}];let stopped=false;
 for(let i=1;i<points.length;i++){
  const p=points[i],b=a.at(-1),d=hypot(p.x-b.x,p.y-b.y);if(d<1e-6)continue;
  const dv=2*(g*5/7*(p.y-b.y)-friction*d);
  const v=sqrt(max(0,b.v*b.v+dv)),f=v===0&&dv<0?clamp(-b.v*b.v/dv):1;
  if(f>0&&v+b.v>0)a.push({...lerpP(b,p,f),v,s:b.s+d*f,t:b.t+2*d*f/(b.v+v)});
  if(v<=0){stopped=true;break}
 }
 const duration=a.at(-1).t;
 function sample(t){
  if(!duration)return {...a[0],vx:0,vy:0,angle:0,air:false};
  t=clamp(t,0,duration);let i=0,j=a.length-1;
  while(j>i+1){const m=(i+j)>>1;if(a[m].t<=t)i=m;else j=m}
  const p=a[i],b=a[j],dt=t-p.t,v=mix(p.v,b.v,dt/(b.t-p.t));
  const ds=dt*(p.v+v)/2,ux=(b.x-p.x)/(b.s-p.s),uy=(b.y-p.y)/(b.s-p.s);
  return {x:p.x+ds*ux,y:p.y+ds*uy,vx:v*ux,vy:v*uy,v,angle:(p.s+ds)/22,air:false,s:p.s+ds}
 }
 return {duration,sample,stopped,end:sample(duration)}
}
function fly(p,t,g=720){
 const vx=p.vx,vy=p.vy+g*t;
 return {x:p.x+vx*t,y:p.y+p.vy*t+g*t*t/2,vx,vy,v:hypot(vx,vy),angle:(p.angle||0)+t*hypot(vx,p.vy)/22,air:true}
}
function fall(p,y,g=720){
 const d=p.vy*p.vy+2*g*(y-p.y),t=(sqrt(d)-p.vy)/g;
 return t>=0?t:null
}
function arc(p,duration,g=720){
 const sample=t=>fly(p,clamp(t,0,duration),g);return {duration,sample,end:sample(duration)}
}
function seq(...segs){
 const duration=segs.reduce((s,p)=>s+p.duration,0);
 function sample(t){t=clamp(t,0,duration);for(const q of segs){if(t<=q.duration)return q.sample(t);t-=q.duration}return segs.at(-1).sample(segs.at(-1).duration)}
 return {duration,sample,end:sample(duration)}
}
function slope(x0,y0,x1,y1,mid=.46,low=.84){
 const q=t=>quad(P(x0,y0),P(mix(x0,x1,.36),y1),P(x1,y1),t);
 const heights=[low,mid,0].map(f=>1-sqrt(1-f)),seg=heights.map((t,i)=>trace(q,t,heights[i-1]??1,85));
 const paths=[0,1,2].map(h=>join(...seg.slice(0,h+1).reverse())),points=paths[2];
 const paint=rail(points,true),ride=h=>roll(paths[h]);
 const starts=heights.map(q);
 Object.defineProperties(starts,{line:{value:q},params:{value:heights}});
 return {paint,starts,points,paths,ride}
}


// El dibuix conserva la canal sencera. La geometria de sortida i el
// moviment es construeixen només amb els punts que té sentit oferir.
function sortidesDe(s,which){
 const starts=which.map(i=>s.starts[i]);
 if(which.length>1)Object.defineProperties(starts,{line:{value:s.starts.line},params:{value:which.map(i=>s.starts.params[i])}});
 return {...s,starts,paths:which.map(i=>s.paths[i]),ride:h=>s.ride(which[h])}
}
// Una posició per cada 2-3 unitats del tram de gel. Els gestos i
// el vol comparteixen la mateixa corba de Bézier fins al raspall.
function gelLliure(s){
 const q=s.starts.line,m=s.starts.params[0];
 const params=Array.from({length:101},(_,i)=>m*(1-i/100));
 const starts=params.map(q);
 Object.defineProperties(starts,{line:{value:q},params:{value:params}});
 return {...s,starts,ride:h=>roll(trace(q,params[h],1,150))}
}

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
function ball(x,y,angle=0,r=22,spark=false){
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
const half=58/2, shell=half+7;
function section(path,key){
 let len=0;
 return path.map(({x,y},i)=>{
   const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
   if(i)len+=hypot(x-a.x,y-a.y);
   const r=Math.atan2(b.y-a.y,b.x-a.x);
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
  const p=pts[i-1],q=pts[i],r1=q.r+TAU*Math.round((p.r-q.r)/TAU),n=Math.ceil((q.s-p.s+32*abs(r1-p.r))*res*2.35);
  for(let j=0;j<=n;j++){
   const k=j/n, r=mix(p.r,r1,k),x=mix(p.x,q.x,k)-x0,y=mix(p.y,q.y,k)-y0;
   const sn=-sin(r),cs=cos(r),s=mix(p.s,q.s,k);
   const u=38+Math.floor(470-abs(470-(s*1.52+60)%940));
   for(let d=-30;d<=30;d+=.22){
    const row=(d+half)/58;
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


function rail(points,cap=false){
 const x=Math.floor(min(...points.map(p=>p.x))-52),y=Math.floor(min(...points.map(p=>p.y))-52);
 const w=Math.ceil(max(...points.map(p=>p.x))-x+52),h=Math.ceil(max(...points.map(p=>p.y))-y+55);
 const art=layer(w,h,()=>{c.translate(-x,-y);channel(section(points),cap?null:'tram')});
 const paint=()=>c.drawImage(art,x,y,w,h);paint.points=points;return paint
}
function knob(x,y,r=28,angle=0){at(x,y,angle,()=>draw('06-roseta',-r,-r,r*2,r*2))}
function column(x,y,bottom=595,w=30){if(bottom>y)draw('02-pilar',x-w/2,y,w,bottom-y)}
function actor(name,x,feet,w=110,flip=false,angle=0){
 const h=w*A[name].height/A[name].width;
 at(x,feet,angle,()=>draw(name,-w/2,-h,w,h),flip?-1:1,1)
}
const orbs={};
function orb(x,y,angle=0,tint=0){
 if(!tint)return ball(x,y,angle);
 if(!orbs[tint])orbs[tint]=layer(58,58,()=>{c.filter='hue-rotate('+tint+'deg)';ball(29,29,0)});
 at(x,y,angle,()=>c.drawImage(orbs[tint],-29,-29,58,58))
}


// A la fira, cal coincidir amb una cabina que es mou. El rellotge comença
// amb la sortida. L'anella daurada permet ajustar la posició inicial.
games[14]=()=>{
 const ramp=sortidesDe(slope(96,145,329,301,.43,.81),[2]),rails=[[],[P(329,301),P(557,301)],cubic(P(329,301),P(438,301),P(431,371),P(554,363))];
 const x0=821,y0=359,rad=177,count=8,sp=TAU/count,omega=1.03,water=579;
 const cabin=(rot,i)=>P(x0+rad*cos(rot+i*sp),y0+rad*sin(rot+i*sp));
function trial(h,k,offset){
   const lane=roll(join(ramp.paths[h],rails[k])),end=lane.end,lip=lane.duration;
   const until=fall(end,water);
   const coords=(t,i)=>{
    const p=fly(end,t),b=cabin(offset+omega*(lip+t),i);
    return P(p.x-b.x,p.y-b.y)
   };
   const enter=(s,i)=>{
    const p=coords(s,i);
    return hypot(max(0,abs(p.x)-43),max(0,abs(p.y)-13))<=20;
   };
   let dt=until,side=-1;
   for(let i=0;i<count;i++){
    for(let n=1;n<=220;n++){
     let hi=until*n/220;
     if(hi>dt+.01)break;
     if(!enter(hi,i))continue;
     let lo=until*(n-1)/220;
     for(let q=0;q<16;q++){const z=(lo+hi)/2;if(enter(z,i))hi=z;else lo=z}
     if(hi<dt){dt=hi;side=i}
     break
    }
   }
   const a=coords(dt,side);
   const index=side>=0&&a.y<0&&abs(a.x)<26?side:-1;
   return {lip,end,index,side,hit:lip+dt,landing:fly(end,dt),a};
 }

 const paints=[null,rail(rails[1]),rail(rails[2])];
 const phase=n=>sp*[0,5,15][n]/16;
 const hinge=P(300,457);
 function plan([h,k,r]){
  const offset=phase(r);
  const j=trial(h,k,offset),{lip,end,index,hit,landing}=j;
  const lane=roll(join(ramp.paths[h],rails[k]));
  const win=index>=0, bells=index%2===1;
  const rim=!win&&j.side>=0;
  // Vora arrodonida. Quan toca el lateral, la bola surt desviada
  // cap al buit que queda entre la canal i la roda.
  const after=rim?{...landing,vx:min(-3,(579-landing.x)/.49),vy:95+max(0,landing.vy)*.19}:landing;
  const sink=rim?fall(after,water):0,waterPoint=fly(after,sink);
  const d=win?TAU-(offset+omega*hit+index*sp)%TAU:.21;
  const lift=win?d/omega+.45:.42;
  function rot(t){
   const u=clamp((t-hit)/lift);
   return offset+omega*min(t,hit)+u*(omega*lift*(1-u)**2+d*u*(3-2*u))
  }
  const p0=cabin(rot(hit),index);
  const events=[[.15,'wheel'],[lip,'lip'],[hit,win?'basket':rim?'rim':'splash']];
  if(rim)events.push([hit+sink,'splash']);
  if(win){events.push([hit+.05,'wheel'],[hit+lift,'unlock'],[hit+lift+.42,bells?'bell':'clap'])}
  const prize=bells?{x:1148,y:233,text:'TOCA LA CAMPANA!'}:{x:1145,y:462,text:'TOCA ELS CAVALLETS!'};
  return {...j,rot,win,bells,lift,rim,sink,waterPoint,duration:hit+lift+(win?1.98:.88+sink),events,
   outcome:win?(bells?'bell':'horses'):rim?'rim':k?'lake':'gap',
   text:win?(bells?'SONEN LES CAMPANES!':'GIREN ELS CAVALLETS!'):rim?'HA TOCAT LA VORA!':k?'HA PASSAT ENTRE CABINES!':'XOF! HI FALTA UN TROS!',
   mark:landing,tip:k?{x:x0,y:y0,text:'GIRA UN POC LA RODA.'}:{x:410,y:160,text:'POSA UN TRAM DE CANAL.'},
   prize:win?prize:null,trail:trace(t=>fly(end,t),0,hit-lip,17).concat(rim?trace(t=>fly(after,t),0,sink,12):[]),
   pos(t){
    if(t<lip)return lane.sample(t);
    if(t<hit)return fly(end,t-lip);
    const a=t-hit;
    if(!win)return a<sink?fly(after,a):null;
    const b=cabin(rot(t),index),u=ease(a/.23);
    return {x:b.x+(landing.x-p0.x)*(1-u),y:b.y-33+u*34+4*sin(PI*u),angle:landing.angle+u*.44,air:true}
   }
  }
 }
 function rack(k,j,a){
  beam(122,557,312,374,21);column(302,320,584,35);
  column(98,145,516,31);
  draw('02-moll',46,514,157,86);
  const happy=j?.win?max(0,a-j.lift):0;
  const wet=j&&!j.win&&a>0&&a<.91;
  const hop=18*max(0,sin(happy*7))*exp(-happy*.6);
  actor(wet?'01-tinet-esternut':happy?'01-tinet-aire':'01-tinet',134,515-hop,110,false,-.024*sin(now*3));
  draw('flors',140,536,88);
  for(let i=0;i<2;i++)nightRing([158,302][i],589,53,.55);
  const {x,y}=hinge;
  beam(x,y,337,345,12);pin(337,345,8);
  at(x,y,0,()=>{
   draw('03-tambor',-38,-38,76,76);knob(0,0,31,k*1.1);
  });
  // Les peces de recanvi pengen damunt la via de la fira.
  beam(355,118,355,285,14);beam(588,119,588,203,14);
  beam(354,115,587,115,14);beam(351,200,597,200,21);
  beam(352,201,333,323,14);
  for(const z of [354,590])for(const y of [115,201])pin(z,y,5);
  for(let i=1;i<=2;i++){
   const x=i===1?410:538;
   draw('05-cor',x-59,123,118,71);
   if(k===i)glow(x,161,67,'#fff180',.9);
   at(x-51,158-(i===2?14:0),0,()=>{
     c.translate(-329,-301);paints[i]();
   },i===1?.49:.45);
   if(k===i)star(x+48,133,10)
  }
  ramp.paint();
  if(k)paints[k]();
  else withC(()=>{
   c.setLineDash([12,10]);
   for(const y of [273,330])line('#ffefac',3.3,[[337,y],[546,y]]);
   line('#ffefac',3.3,[[549,279],[549,326]]);
  });
 }
 function deco(rot,t,j){
  const u=j?.win?max(0,t-j.hit-j.lift):0;
  const c0=j?.bells?'#78ffff':'#ffd489';
  const up=j?.bells?208:546;
  // La mateixa excèntrica que mou la cabina acciona el mecanisme de la dreta.
  rod([[1033,359],[1066,359],[1066,208],[1112,208]],6);
  rod([[1066,359],[1066,546],[1122,546]],6);
  wheel(1028,359,17,rot);pin(1028,359,6);
  for(const z of [208,359,546])wheel(1066,z,14,z===359?rot:u*6);
  if(u>0){
   const f=clamp(u/.45);
   const p=f<.76?P(1066,mix(359,up,f/.76)):P(1066+(f-.76)*205,up);
   star(p.x,p.y,13);glow(p.x,p.y,28,c0,.67)
  }
  column(1149,149,578,29);beam(1089,151,1213,151,19);
  draw('bandera',1134,89,61,68);pin(1150,150,7);
  const ring=j?.bells?max(0,u-.4):0;
  const spin=j?.bells?0:max(0,u-.4);
  if(ring)glow(1148,228,104,'#7dfafc',.67);
  at(1148,152,.35*sin(ring*11)*exp(-1.5*ring),()=>{
   draw('05-campana',-55,0,110,120)
  });
  if(ring)burst(1148,244,ring,.95);
  draw('02-moll',1069,539,164,88);
  if(spin)glow(1148,459,122,'#ffc752',.86);
  const cycle=spin*3.2;
  for(let i=0;i<3;i++){
   const k=i*TAU/3+cycle;
   if(sin(k)<0)draw('05-estrella',1147+78*cos(k)-14,435+20*sin(k),29);
  }
  at(1148,542,.03*sin(5*spin),()=>draw('e-carrusel',-81,-183,161,185),.95+.045*cos(6*spin),1);
  for(let i=0;i<3;i++){
   const k=i*TAU/3+cycle;
   if(sin(k)>=0)draw('05-estrella',1147+78*cos(k)-14,435+20*sin(k),29);
  }
  if(spin)burst(1148,423,spin);
 }
 function cabinPaint(rot,i,lit){
  const p=cabin(rot,i);
  if(lit)glow(p.x,p.y,61,i%2?'#8affff':'#ffb134',.9);
  withC(()=>{
   if(!(i%2))c.filter='hue-rotate(207deg)';
   draw('01-bucket',p.x-51,p.y-21,102,55)
  });
  if(i%2)draw('05-campana',p.x-13,p.y+19,26,28);
  else goldStar(p.x,p.y+29,15,lit)
 }
 function drawScene([h,k,r],t,j,a){
  const rot=j?j.rot(t):phase(r);
  for(let i=0;i<11;i++)nightRing(166+94*i,586+17*sin(i*3.7),25+9*cos(now+i),.42);
  beam(711,583,x0,y0,28);beam(923,583,x0,y0,29);beam(686,576,956,576,21);
  draw('herbes',655,537,67);draw('flors',889,531,86);
  deco(rot,t,j);rack(k,j,a);
  wheel(x0,y0,rad+10,rot);
  for(let n=0;n<40;n++){
   const z=rot+n*TAU/40;
   const x=x0+rad*cos(z),y=y0+rad*sin(z);
   pin(x,y,4.7);
   if(j?.win&&a>0&&n%2===0)star(x,y,4+4*cos(n+now*4))
  }
  knob(x0,y0,38,rot);pin(x0+26*cos(rot-PI/2),y0+26*sin(rot-PI/2),7);
  for(let i=0;i<count;i++)cabinPaint(rot,i,j?.index===i&&a>=0);
  if(j&&!j.win&&a>=0){
    if(j.rim)burst(j.landing.x,j.landing.y,a,.54);
    shimmer(j.waterPoint.x,water+18,a-j.sink)
  }
  if(j?.win&&a>0)burst(j.landing.x,j.landing.y,a,.73);
 }
 return {
  title:'LA FIRA DEL RIU',goal:'OMPLE UNA CABINA!',bg:'14-fons',
  initial:[0,0,0],sizes:[1,3,3],starts:ramp.starts,
  controls:v=>[{i:1,...hinge,r:34,axis:'x',step:63,box:[335,262,205,142]},{i:2,x:x0,y:y0,r:40,axis:'x',step:62}],
  bank:v=>[1,2].map(n=>({i:1,n,x:n===1?410:538,y:160,w:120,h:72,slot:[335,262,205,142]})),
  plan,draw:drawScene,
  front(v,t,j,a){
   if(j?.win&&a>=0){
    const p=cabin(j.rot(t),j.index);
    clip(p.x-51,p.y+9,102,30,()=>draw('01-lip',p.x-51,p.y-21,102,55))
   }
  },
  party(v,t,j,a,e){
   if(e>2.65)return;
   for(let i=0;i<30;i++){
    const u=e-i*.029;
    if(u<0||u>1.3)continue;
    const x=j.prize.x-110*u+76*sin(5*u+i),y=j.prize.y-u*(183+71*sin(i*3))+226*u*u;
    fade(1-ease((u-.75)/.55),()=>{if(i%3)star(x,y,7+2*sin(i*2));else draw(j.bells?'05-campana':'05-estrella',x-11,y-11,22)})
   }
  }
 }
};


// El punt de contacte amb la fulla determina el braç de la molla.
// Es veu com es doblega i es recupera abans de la paràbola.
games[15]=()=>{
 const ramp=sortidesDe(slope(118,141,414,270,.47,.65),[0,2]),roots=[400,477,562],Y=480,L=235,base=[.195,.014,-.106],flowers=[P(879,448),P(1072,333)],water=575;
 function bounce([h,k,r]){
  const lane=ramp.ride(h),p=lane.end,start=lane.duration;
  const root=roots[k],theta=base[r],s=sin(theta),co=cos(theta);
  const h0=(Y-p.y+(p.x-root)*s/co-22/co);
  const vy=p.vy-p.vx*s/co;
  const dt=(sqrt(vy*vy+1440*h0)-vy)/720;
  const landing=fly(p,dt),arm=(landing.x-root-22*s)/co;
  const strike=arm>=0&&arm<=L;
  let trip=null,hit=start+fall(p,water),last=fly(p,hit-start),fl=-1,b=null,def=0;
  if(strike){
    const effectiveness=arm/L;
    const vn=landing.vy*co-landing.vx*s;
    const e=.34+.73*effectiveness;
    def=.034+.139*effectiveness;
    const impulse=(1+e)*vn;
    b={...landing,vx:landing.vx+s*impulse,vy:landing.vy-co*impulse};
    const until=fall(b,water);
    let elapsed=until;
    // Si la canica torna a la mateixa fulla, s'hi posa i roda pel pendent.
    // Una pujada pot aturar-la i fer-la rodar cap al peu del mecanisme.
    const rest=(b.vx*s/co-b.vy)/360;
    const second=fly(b,rest),nextArm=arm+b.vx*rest/co;
    if(rest>0&&rest<until&&nextArm<L){
      const onLeaf=u=>P(root+co*u+22*s,Y+s*u-22*co);
      const v0=max(0,second.vx*co+second.vy*s);
      const on=roll([second,onLeaf(L)],v0);
      const slide=on.stopped?seq(on,roll([on.end,onLeaf(0)])):on;
      const splash=arc(slide.end,fall(slide.end,water));
      trip=seq(arc(b,rest),slide,splash);
      elapsed=rest;
    }
    // També pot tocar els pètals després del segon bot o del retrocés.
    const all=trip||arc(b,until);
    elapsed=all.duration;
    for(let i=0;i<2;i++){
      const target=flowers[i];
      const gap=t=>{const p=all.sample(t);return hypot(p.x-target.x,p.y-target.y)-74};
      for(let j=1;j<=420;j++){
       if(gap(all.duration*j/420)>0)continue;
       let lo=all.duration*(j-1)/420,hi=all.duration*j/420;
       for(let n=0;n<20;n++){let m=(lo+hi)/2;if(gap(m)>0)lo=m;else hi=m}
       if(hi<elapsed){elapsed=hi;fl=i}break
      }
    }
    trip={sample:all.sample,duration:elapsed,end:all.sample(elapsed)};
    hit=start+dt+.27+trip.duration;last=trip.end;
  }
  return {hit,arm,strike,fl,last,b,trip,lane,start,dt,def,landing};
 }
 const pivot=P(274,435);
 function tilt(v,t,j){
  if(!j?.strike)return base[v[2]];
  const u=clamp((t-j.start-j.dt)/.27);
  return base[v[2]]+j.def*sin(PI*u)
 }
 function plan(v){
  const [h,k,r]=v,j=bounce(v);
  const {hit,arm,strike,fl,last,trip,lane,start,dt,def,landing}=j;
  const win=fl>=0,touch=start+dt;
  const mark=win?last:!strike?landing:last;
  const events=[[start,'lip']];
  if(strike)events.push([touch,'rim'],[touch+.2,'pop']);
  events.push([hit,win?'crystal':'splash']);
  if(win)events.push([hit+.39,'flap']);
  else events.push([hit+.19,'frog']);
  const tip=!strike?{x:roots[k],y:565,text:arm>L?'MOU LA FULLA A LA DRETA.':'MOU LA FULLA A L’ESQUERRA.'}
   :arm<100?{x:roots[k],y:565,text:'MOU LA FULLA A L’ESQUERRA.'}
   :{...pivot,text:'CANVIA EL PENDENT.'};
  return {...j,events,win,tip,mark,
   duration:hit+(win?2.45:1.55),
   text:win?fl?'S’HA OBERT EL GIRA-SOL!':'HA FLORIT EL JARDÍ!':!strike?'XOF! NO HA TOCAT LA FULLA!':arm<96?'QUIN BOT MÉS PETIT!':'HA BOTAT FINS A L’AIGUA!',
   outcome:win?fl?'sunflower':'rose':!strike?arm>L?'beyond':'short':arm<96?'stem':'bounce',
   trail:strike?trace(trip.sample,0,trip.duration,26):trace(t=>fly(lane.end,t),0,hit-start,16),
   prize:win?{x:456,y:170,r:62,text:'TOCA LA PAPALLONA!'}:null,
   pos(t){
    if(t<start)return lane.sample(t);
    if(t<min(touch,hit)||!strike&&t<hit)return fly(lane.end,t-start);
    if(t>=hit){
     if(!win||t-hit>.28)return null;
     const f=ease((t-hit)/.28);
     return {...lerpP(last,flowers[fl],f),angle:last.angle+f*PI,air:true}
    }
    if(t<touch+.27){
     const u=tilt(v,t,j);
     return {x:roots[k]+arm*cos(u)+22*sin(u),y:Y+arm*sin(u)-22*cos(u),angle:landing.angle,air:true}
    }
    return trip.sample(t-touch-.27)
   }
  }
 }
 function butterfly(x,y,w,active,theta=0){
  const f=active ? .48+.52*abs(cos(now*14)) : .81+.12*cos(now*3);
  at(x,y,theta,()=>{shadow(3,3);draw('papallona',-w*.5,-w*.4,w,w*.8)},f,1)
 }
 function flower(i,j,a){
  const opened=j?.win&&j.fl===i&&a>0;
  const {x,y}=flowers[i];
  const jump=opened?13*sin(11*a)*exp(-a*2):0;
  const top=y+jump;
  const branch=[[x+8,580],[x+45,mix(570,top,.44),x,top]];
  line('#254e08',19,branch);line('#72a51d',14,branch);line('#c9de32',3,branch);
  at(x+20,y+94,.42,()=>draw('04-desti',-79,-15,92,42));
  at(x+18,y+96,-.38,()=>draw('04-fulla',-8,-20,102,40));
  const k=opened?ease((a-.08)/.55):0;
  if(k)glow(x,y,150,i?'#ffcd3f':'#ffb0dd',.6*k);
  at(x,top,(i?.04:-.08)*cos(1.7*now)+k*.38,()=>{
   shadow(3,5);
   if(i)draw('gira-sol',-89,-77,178,160);
   else draw('e-flor',-81,-77,162,154);
  },1+.15*k);
  if(opened){burst(x,y,a-.14,1.3);star(x-15,y,12+5*cos(3*now))}
 }
 function drawScene(v,t,j,a){
  const [h,k,r]=v,theta=tilt(v,t,j);
  for(let i=0;i<8;i++)nightRing(185+i*126,583+12*cos(i*4),33+5*sin(now*2+i),.44);
  column(120,151,519,27);column(270,233,563,29);beam(121,428,270,258,23);
  beam(249,441,381,280,18);ramp.paint();
  draw('02-moll',43,511,148,88);
  actor(j?.win&&a>0?'01-meli-riu':j&&a>0?'01-meli-somriu':'01-meli',123,515,108,true);
  draw('flors',100,553,89);draw('herbes',203,526,80);
  const x=roots[k];
  // El carro allarga i escurça la palanca. La cremallera corre darrere la fulla.
  beam(271,435,x,494,16);pin(271,435,10);
  beam(266,554,385,561,17);column(390,562,583,16);
  beam(374,563,587,563,24);rod([[371,562],[589,562]],5);
  for(const z of roots)pin(z,563,8);
  draw('e-molla',x-24,Y+5,48,66);
  knob(x,563,31);knob(pivot.x,pivot.y,33,-theta*4);
  at(274,435,theta,()=>{draw('04-fulla',-34,-12,68,24)});
  at(x,Y,theta,()=>{
   shadow(4,4);
   draw('04-fulla',-10,-22,L+24,63);
   pin(0,0,11)
  });
  const kick=j?.strike?t-j.start-j.dt:-100;
  if(kick>=0&&kick<.69)glow(j.landing.x,j.landing.y+21,64,'#eafa46',.69*(1-ease(kick/.69)));
  for(let i=0;i<2;i++){
   flower(i,j,a);
   nightRing(flowers[i].x,584,58);
   draw('04-desti',flowers[i].x-42,562,97,36)
  }
  lily(741,601,92);lily(321,614,80);
  const frog=j&&!j.win?clamp((a-.12)/1.08):0;
  const hop=sin(PI*frog);
  draw('nenufar',1114,555,115);
  actor(hop>.02?'04-vol':'04-repos',1166-102*hop,567-126*hop,88,true);
  if(!j?.win&&j&&a>=0)shimmer(j.last.x,water+17,a);
  const u=j?.win?ease((a-.27)/1.85):0;
  // La papallona surt de la flor tocada i vola fins al final de la canal.
  if(u>0){
    const from=flowers[j.fl];
    butterfly(mix(from.x,456,u)+7*sin(now*4),mix(from.y,170,u)-96*sin(u*PI)+8*cos(now*3),70+52*u,true,-.16*sin(u*PI));
  }
  if(j?.win&&a>.1){
   for(let i=0;i<8;i++){
    const u=a-.23*i;
    if(u<0||u>2)continue;
    const q=flowers[j.fl];
    star(q.x+sin(2*u+i)*(36+46*u),q.y-67*u,8*sin(u*PI/2))
   }
  }
 }

 return {
  title:'EL JARDÍ DE LES ALES',goal:'ARRIBA A UNA FLOR!',bg:'15-fons',
  initial:[0,1,2],sizes:[2,3,3],starts:ramp.starts,
  controls:v=>[{i:1,x:roots[v[1]],y:563,r:31,axis:'x',step:80,stops:roots.map(x=>P(x,563)),box:[roots[v[1]]-11,426,L+24,115]},
   {i:2,...pivot,r:36,axis:'y',step:57}],
  draw:drawScene,plan,
  party(v,t,j,a,e){
   if(e>3.9)return;
   for(let i=0;i<7;i++){
    const u=(e-.12*i)/3;
    if(u<=0||u>=1)continue;
    const f=sin(PI*u);
    const x=456+u*641,y=169+147*u+(125+52*cos(i*2))*f*sin(i+u*TAU);
    fade(clamp(f*3),()=>butterfly(x,y,39+11*cos(i),true,.25*sin(i+u*TAU)))
   }
  }
 }
};


// El contrapès recorre una guia fins al pestell. El tren surt quan hi arriba.
// Es compara la posició dels vagons en el mateix instant que hi arriba la bola.
games[16]=()=>{
 const ramp=sortidesDe(slope(134,138,363,282,.45,.83),[2]),ends=[432,555,678];
const origin=612,vx=239,limit=1146,acc=.45,brake=.55;
function train(u){
 if(u<0)return origin;
 const b=(limit-origin)/vx+(acc-brake)/2;
 if(u<acc)return origin+vx*(u*u*.5/acc);
 if(u<b)return origin+vx*(u-acc/2);
 if(u>b+brake)return limit;
 return limit-vx*(u-b-brake)**2/(2*brake)
}
const delay=i=>.08+i*.42;
const wagons=[184,349],travel=(w,t)=>train(t-delay(w));
function run16(h,k,w){
 const lane=roll(join(ramp.paths[h],[P(ends[k],282)])),p=lane.end,start=lane.duration;
 const dist=s=>fly(p,s).x-travel(w,start+s);
 const top=fall(p,448);
 const dx=dist(top);
 const car=wagons.findIndex(n=>abs(dx+n)<45);
 const win=car!==-1;
 const roof=fall(p,378),roofX=dist(roof);
 const steam=roofX>-107&&roofX<101;
 const edge=dx>-444;
 const miss=steam?'steam':edge?'rim':'late';
 const when=win?top:steam?roof:edge?fall(p,435):fall(p,523);
 const contact=start+when,q=fly(p,when);
 return {lane,start,p,contact,q,dx,car,win,miss,roofX}
}
 const extensions=ends.map(x=>rail([P(363,282),P(x,282)]));
 const weightX=66,weightY=n=>357-65*n,release=371;
 const arrival=(limit-origin)/vx+(acc+brake)/2;

 function plan([h,k,w]){
  const j=run16(h,k,w),{lane,start,p,contact:hit,q,dx,car,win,miss}=j;
  const front=car===0,d=delay(w),atEnd=arrival+d;
  const bounced=miss==='steam',late=miss==='late';
  const events=[[d,'unlock'],[d+.10,'train'],[start,'lip'],[hit,win?'basket':bounced?'steam':'rim']];
  if(win){events.push([hit+.23,front?'bell':'train'],[max(hit+.92,atEnd),'steam'])}
  else if(!late)events.push([hit+.51,'pop']);
  // Cerca un canvi físic que aproximi un vagó. Cap ordre cronometrada.
  let tip=null;
  for(const jump of [1,-1,2,-2]){
   if(w+jump>=0&&w+jump<3&&run16(h,k,w+jump).win){
    tip={x:weightX,y:weightY(w),text:jump>0?'PUJA EL SAC.':'BAIXA EL SAC.'};break
   }
   if(k+jump>=0&&k+jump<3&&run16(h,k+jump,w).win){
    tip={x:ends[k]-31,y:197,text:jump>0?'ALLARGA LA CANAL.':'ESCURÇA LA CANAL.'};break
   }

  }
  tip=tip||{x:weightX,y:weightY(w),text:'MOU EL SAC.'};
  const text=win?front?'VIATGE EN PRIMERA CLASSE!':'XIULA EL VAGÓ DE COA!':
   late?'EL TREN JA HA PASSAT!':bounced?'HA BOTAT DAMUNT LA MÀQUINA!':'HA TOCAT LA VORA!';
  return {...j,events,hit,text,mark:q,tip,atEnd,
   duration:win?max(atEnd+1.35,hit+1.92):max(hit+1.5,atEnd+.23),
   outcome:win?front?'front':'tail':miss,
   trail:trace(t=>fly(p,t),0,hit-start,18),
   prize:win?{x:1149,y:465,r:77,text:'TOCA LA LOCOMOTORA!'}:null,
   pos(t){
    if(t<start)return lane.sample(t);
    if(t<hit)return fly(p,t-start);
    const a=t-hit,loc=travel(w,t);
    if(win){
     const u=ease(a/.28);
     return {x:loc+mix(dx,-wagons[car],u),y:q.y+u*26-5*sin(u*PI),angle:q.angle+1.3*u,air:true}
    }
    const duration=bounced?.65:late?.37:.5;
    if(a>duration)return null;
    const u=a/duration;
    // El renou i el núvol de vapor indiquen el punt de la topada.
    return {x:q.x+(late?49:loc-travel(w,hit))*u,y:q.y-360*a*(duration-a),angle:q.angle+u*5,air:true,r:22*(1-ease((u-.61)/.39))}
   }
  }
 }
 function mist(x,y,w,alpha=1){
  fade(alpha,()=>draw('nigul',x-w/2,y-w*.202,w,w*.404))
 }
 function track(){
  for(let i=0;i<5;i++){
   const x0=45+i*238;
   beam(x0,547,x0+116,611,22);beam(x0+116,611,x0+236,547,22);beam(x0+118,556,x0+118,609,17);
   rod([[x0,560],[x0+114,610],[x0+236,560]],4);
   pin(x0+116,609,6)
  }
  for(let i=0;i<4;i++)beam(20+i*307,556,330+i*307,556,28);
  rod([[22,546],[1258,546]],6);
  for(let i=0;i<28;i++)pin(28+i*45,558,3.8);
  for(let i=0;i<9;i++){
   const x=43+i*153;mist(x,611+12*sin(i*1.6),212+56*sin(i*4))
  }
 }
 function rampArt(k,w,t,j){
  column(143,146,449,25);column(302,263,438,24);
  beam(141,389,295,271,21);beam(296,425,390,283,15);
  mist(201,417,270);
  // Tres osques al carril superior regulen el tram telescòpic.
  beam(348,197,684,197,24);
  beam(352,201,323,282,19);beam(354,200,446,277,15);
  rod([[364,198],[670,198]],6);
  for(const z of ends)pin(z-31,198,7);
  beam(ends[k]-31,199,ends[k]-31,270,21);
  knob(ends[k]-31,197,29,k*.85);
  ramp.paint();extensions[k]();
  for(let i=0;i<k;i++){
   const x=ends[i];
   for(const y of [249,315]){rod([[x-5,y],[x+5,y]],6);pin(x,y,5)}
  }
  // El pes deixa anar la bandera de sortida i després torna a la posició triada.
  const drop=j?clamp(t/delay(w))*(1-ease((t-delay(w)-.34)/.67)):0;
  const y=mix(weightY(w),release,drop);
  beam(66,163,66,417,21);beam(65,164,97,165,14);
  rope([[weightX,y],[weightX,159],[98,160],[98,404]],drop);
  wheel(66,160,20,drop*PI*2);wheel(98,160,12,-drop*PI*2);
  for(let i=0;i<3;i++)pin(66,weightY(i),6);
  const started=j&&t>=delay(w);
  if(started)glow(104,405,41,'#89ff78',.6);
  at(105,409,started?-1.17:0,()=>{
   withC(()=>{if(started)c.filter='hue-rotate(95deg)';draw('bandera',-7,-69,59,68)});
   pin(0,0,9)
  });
  draw('sac',weightX-29,y-34,58,66);
  pin(weightX,y,11);goldStar(weightX,y,9,drop>0);
 }
 function station(t,j,a){
  mist(1062,260,344);
  const happy=j?.win&&a>0;
  const hop=happy?13*max(0,sin(a*7))*exp(-.51*a):0;
  draw('taula',941,231,239,35);draw('flors',1080,185,69);
  actor(happy?'01-meli-riu':'01-meli',1022,233-hop,105);
  at(1152,225,-.10+(happy?.14*sin(now*5):0),()=>draw('bandera',-10,-106,93,106));
  if(happy)burst(1025,193,t-j.atEnd,1.3)
 }
 function rolling(v,t,j,a){
  const w=v[2],d=delay(w),x=travel(w,t);
  const press=j?.win&&a>=0?.12*sin(14*a)*exp(-a*4):0;
  rod([[x-75,505],[x-366,505]],7);
  for(const [i,end] of wagons.entries()){
   const z=x-end,dy=j?.car===i?42*press:0;
   if(j?.car===i&&a>=0)glow(z,470,97,'#ffec85',.75);
   draw('vago',z-79,458+dy,158,86-dy);
   if(i===0)goldStar(z,490,15,j?.car===i&&a>0);
   else draw('05-campana',z-15,473,30,32);
   for(const q of [-38,35]){
    const f=(x-origin)/18;
    at(z+q,525,f,()=>{
      c.beginPath();c.arc(0,0,15,0,TAU);c.clip();
      draw('vago',-79-q,-67,158,86)
    });
    pin(z+q+10*cos(f),525+10*sin(f),3.4)
   }
  }
  draw('locomotora',x-96,395,192,149);
  // Les tres bieles de la locomotora giren amb les rodes.
  const f=(x-origin)/19;
  const pts=[-52,2,49].map(u=>[x+u+10*cos(f),521+10*sin(f)]);
  for(const [u,y,r] of [[-52,517,21],[2,517,21],[49,526,15]]){
   at(x+u,y,(x-origin)/r,()=>{
    c.beginPath();c.arc(0,0,r,0,TAU);c.clip();
    draw('locomotora',-96-u,395-y,192,149)
   })
  }
  rod(pts,4);
  for(const p of pts)pin(...p,4);
  if(t>d&&j){
   for(let i=0;i<8;i++){
    const u=(t-d-i*.237)%1.896;
    if(u<=0||t-u>j.atEnd+.64)continue;
    mist(travel(w,t-u)+53-30*u,410-70*u,21+48*u,(1-ease(u/1.82))*.89);
   }
  }
  if(j&&!j.win&&a>=0){
   const b=j.miss==='steam'?.65:j.miss==='late'?.37:.5;
   const q=a-b+.22;
   burst(j.q.x,j.q.y,a,.78);
   if(q>=0&&q<1.6)for(let i=0;i<4;i++){
    const center=j.q.x+(j.miss==='late'?45:x-travel(w,j.hit));
    mist(center+sin(i*4)*74*q,j.q.y-i*12-40*q,52+61*q,.8*(1-ease(q/1.54)))
   }
  }
 }
 return {
  title:'EL TREN DELS NÚVOLS',goal:'FES PUJAR LA CANICA AL TREN!',bg:'16-fons',
  initial:[0,1,2],sizes:[1,3,3],starts:ramp.starts,
  controls:v=>[{i:1,x:ends[v[1]]-31,y:197,r:31,axis:'x',step:115,stops:ends.map(x=>P(x-31,197)),box:[360,237,ends[v[1]]-358,91]},
    {i:2,x:weightX,y:weightY(v[2]),r:31,axis:'y',step:65,stops:[0,1,2].map(n=>P(weightX,weightY(n)))}],
  plan,
  draw(v,t,j,a){
   mist(743+34*sin(now*.34),160,146,.49);mist(1210,295,168,.56);
   track();station(t,j,a);rampArt(v[1],v[2],t,j);rolling(v,t,j,a);
   if(j?.win&&a>=0){
    burst(j.q.x,j.q.y,a,.68);
    burst(1153,413,t-j.atEnd,1.1)
   }
  },
  front(v,t,j,a){
   if(!j?.win||a<0)return;
   const z=travel(v[2],t)-wagons[j.car],dy=5.04*sin(14*a)*exp(-4*a);
   clip(z-78,475+dy,156,30,()=>draw('vago',z-79,458+dy,158,86-dy));
   if(j.car===0)goldStar(z,490,15,true);else draw('05-campana',z-15,473,30,32)
  },
  party(v,t,j,a,e){
   for(let i=0;i<13;i++){
    const u=(e-.14*i)/1.82;
    if(u<0||u>=1)continue;
    const x=1199-258*u+34*sin(TAU*u+i),y=400-291*u+27*cos(i);
    const f=sin(u*PI);
    if(i%2)mist(x,y,50+71*u,f);else at(x,y,u*PI,()=>draw('05-estrella',-23*f,-23*f,46*f,46*f))
   }
  }
 }
};

// 17. El cristall blau envia la llum al mirall. L'angle reflectit és
// simètric de l'incident respecte a la cara del mirall.
games[17]=()=>{
 const ramp=slope(111,147,396,264),ride=ramp.ride(2),lip=ride.end;
 const source=P(577,349),pivot=P(757,469),railX=1008;
 const stops=[P(railX,445),P(railX,308),P(railX,171)];
 const incidence=Math.atan2(pivot.y-source.y,pivot.x-source.x);
 const angles=stops.map(q=>(incidence+Math.atan2(q.y-pivot.y,q.x-pivot.x))/2).reverse();
 const endAt=angle=>P(railX,pivot.y+Math.tan(2*angle-incidence)*(railX-pivot.x));
 // Primer contacte amb la cara superior del cristall (x + y = 865).
 // Rebota cap a una copa de recollida. La llum parteix del mateix cop.
 const intercept=865-22*sqrt(2)-lip.x-lip.y,d=lip.vx+lip.vy;
 const dt=(sqrt(d*d+1440*intercept)-d)/720,reach=ride.duration+dt;
 const knocked=fly(lip,dt),impulse=(knocked.vx+knocked.vy)*.69;
 const hop={...knocked,vx:knocked.vx-impulse,vy:knocked.vy-impulse};
 const inCup=fall(hop,394),seated=fly(hop,inCup),cupX=seated.x;
 const water=585;
 function plan(v){
  const [,i,k]=v,angle=angles[i],mark=endAt(angle),target=stops[k],dy=mark.y-target.y;
  const win=abs(dy)<36,sign=dy<0?'alt':'baix';
  const blue=reach+.22,bounce=blue+hypot(source.x-pivot.x,source.y-pivot.y)/411;
  const hit=bounce+hypot(mark.x-pivot.x,mark.y-pivot.y)/472,duration=hit+(win?1.98:1.26);
  const events=[[ride.duration,'lip'],[reach,'crystal'],[reach+inCup,'basket'],[bounce,'spark'],[hit,win?'crystal':'rim']];
  if(win)events.push([hit+.58,'spark']);
  function pos(t){
   if(t<ride.duration)return ride.sample(t);
   if(t<reach)return fly(lip,t-ride.duration);
   const p=fly(hop,min(inCup,t-reach)),u=t-reach-inCup;
   if(u<0)return p;
   if(t>=duration-.08)return null;
   const q=ease((t-duration+.5)/.42);
   return {...p,y:p.y-11*abs(sin(u*14))*exp(-u*7)+q*8,r:22*(1-q),angle:p.angle-.26*ease(u/.28),air:false,v:0,vx:0,vy:0}
  }
  return {hit,duration,win,events,pos,mark,blue,bounce,target,angle,
   outcome:win?'rosa-'+k:sign,
   tip:{...pivot,text:dy<0?'GIRA EL MIRALL A LA DRETA.':'GIRA EL MIRALL A L’ESQUERRA.'},
   text:win?'LA COVA FA LLUM!':dy<0?'EL RAIG PASSA PER DAMUNT!':'EL RAIG PASSA PER DAVALL!',
   prize:{x:1152,y:455,r:66,text:'TOCA NA MELI!'}}
 }
 function rock(x,y,w,big=false){
  nightRing(x,y,w*.55,.72);
  draw('roca',x-w/2,y-w*.29,w,w*.34);
  if(big)draw('cristall',x-w*.25,y-w*.63,w*.52,w*.55)
 }
 function ray(p,q,progress,col){
  const u=clamp(progress),x=mix(p.x,q.x,u),y=mix(p.y,q.y,u);
  fade(.87*(1-u),()=>{
   const guide=[[p.x,p.y],[q.x,q.y]];
   line('#0727457d',6,guide);line(col+'6e',4,guide);
   withC(()=>{c.setLineDash([6,12]);c.lineDashOffset=-now*36;line('#dcfbff',3,guide)})
  });
  fade(ease(6*u),()=>{
   const path=[[p.x,p.y],[x,y]];
   line(col+'28',25,path);line(col+'64',15,path);line(col,7,path);line('#fffdeb',3.3,path);
   if(u<1)star(x,y,21);
   for(let i=0;i<4;i++){const f=(now*1.1+i*.25)%1;if(f<u)star(mix(p.x,q.x,f),mix(p.y,q.y,f),7)}
  })
 }
 function mount(angle,power){
  const {x,y}=pivot;
  rock(x,water,183);
  column(x,y+15,548,30);
  rod([[x-50,539],[x,478],[x+50,539]],8);
  rod([[x-62,541],[x+62,541]],9);
  for(const k of [-51,0,51])pin(x+k,540,7);
  glow(x,y,91,'#bdf9ff',.26+.54*power);
  at(x,y,angle,()=>{
   // El vidre oval pivota sobre el peu fix.
   withC(()=>{
    c.beginPath();c.ellipse(0,0,89,35,0,0,TAU);c.clip();
    at(0,0,-PI/2,()=>draw('mirall',-46,-103,92,220));
    const g=grad(c.createLinearGradient(-63,0,55,0),['#197aab6b','#e0ffff21','#c3f6ff72','#548e9f2b']);
    oval(0,0,88,34,g)
   });
   oval(0,0,86,33,'#803415',9);
   oval(0,0,86,33,grad(c.createLinearGradient(0,-38,0,39),['#fffbd9','#e48e14','#fff4a8','#a7490a','#ffbd32']),6);
   oval(0,0,82,29,'#ffe995',1.8);
   for(const k of [-87,87])knob(k,0,13,angle);
   fade(.36+.51*power,()=>line('#fffef3',2,[[-78,0],[78,0]]))
  })
 }
 function lift(p,live,miss,lightY){
  const x=railX;
  column(x+28,110,584,35);nightRing(x+28,584,42);
  beam(x,120,x,527,33);
  for(const dx of [-13,13])rod([[x+dx,118],[x+dx,521]],5.5);
  for(const q of stops){
   draw('05-encaix',q.x-28,q.y-28,56,56);
   const hot=abs(q.y-lightY)<2;
   glow(q.x,q.y,29,'#95ecff',hot?.7:.17);
   star(q.x,q.y,hot?12+3*sin(now*5):7,hot?'#c9ffff':'#ffd89c');
   if(hot&&miss)glow(q.x,q.y,64,'#ffd775',.65)
  }
  for(const y of [120,524])knob(x,y,20,y*.02+p.y*.014);
  const y=p.y;
  beam(x-70,y+58,x+70,y+58,16);
  for(const s of [-1,1]){beam(x+6*s,y+85,x+54*s,y+59,10);pin(x+58*s,y+58,4.5)}
  rod([[x-70,y+52],[x+70,y+52]],5);
  glow(x,y,97,'#fa54df',live?.95:.33);
  draw('diamant',x-65,y-66,130,130);
  if(live){
   glow(x,y,72,'#ffbaff',.83);star(x-25,y-17,14+4*sin(5*now));
   for(let i=0;i<12;i++){
    const a=now*1.21+TAU*i/12;
    star(x+81*cos(a),y+69*sin(a),6+4*sin(i*1.24+now*4))
   }
  }
 }
 let last=null;
 function adjust(v,j){
  const to=angles[v[1]];
  if(!last||j||drag?.active)last={to,angle:to,t:now-1};
  const angle=mix(last.angle,last.to,ease((now-last.t)/.19));
  if(last.to!==to)last={angle,to,t:now};
  return angle
 }
 function drawCave(v,t,j,a){
  const angle=adjust(v,j),mark=endAt(angle),target=stops[v[2]];
  const u=t-reach,charged=j?ease(u/.24):0;
  const reflected=j?ease((t-j.bounce)/.13):0,hot=j?.win&&a>0;
  for(let i=0;i<24;i++){
   const x=58+(i*109)%1179+8*sin(now+i),y=202+(i*67)%373+7*cos(now+i*1.3);
   const p=.55+.45*sin(now*2+i*19);
   glow(x,y,8,'#bcf7ff',p);star(x,y,3*p,'#e1fdff')
  }
  for(const [x,y,w] of [[121,156,28],[324,269,29],[428,429,27],[589,433,32],[1149,512,36]]){
   column(x,y,water,w);nightRing(x,water,48,.6)
  }
  beam(119,375,309,269,19);beam(121,188,306,443,15);
  beam(324,546,428,415,19);beam(428,431,589,542,19);beam(428,541,589,427,19);
  for(const [x,y,w] of [[134,588,163],[288,605,107],[608,589,154],[889,590,115],[1155,589,188]])rock(x,y,w,x<1100);
  ramp.paint();
  for(const i of [25,63]){
   const p=ramp.points[i],q=ramp.points[i-1],r=Math.atan2(p.y-q.y,p.x-q.x);
   for(const side of [-32,32])pin(p.x-side*sin(r),p.y+side*cos(r),4.5)
  }
  draw('02-moll',369,412,276,88);
  draw('05-copa',cupX-61,378,122,52);
  glow(source.x,source.y,101,'#62faff',.34+charged*.6);
  draw('cristall',507,280,136,150);
  if(charged)star(source.x+12,source.y-39,14+sin(now*6)*4,'#e0ffff');
  const jump=hot?max(0,sin(a*7))*exp(-.65*a):0;
  draw('02-moll',1069,509,169,72);
  actor(hot?'01-meli-riu':j&&u>0?'01-meli-somriu':'01-meli',1152,519-jump*23,117);
  mount(angle,reflected);lift(target,hot,j&&!j.win&&a>=0,mark.y);
  ray(source,pivot,j?ease((t-j.blue)/(j.bounce-j.blue)):0,'#72faff');
  ray(pivot,mark,j?ease((t-j.bounce)/(j.hit-j.bounce)):0,'#a7faff');
  star(source.x,source.y,charged?21:8,'#c7ffff');
  star(pivot.x,pivot.y,reflected?20:7,'#ebffff');
  if(!j||a>=0){star(mark.x,mark.y,hot?27:a>=0?17:8,'#f3ffff')}
  if(j){
   burst(source.x,source.y,u,.75);burst(pivot.x,pivot.y,t-j.bounce,.62);
   burst(mark.x,mark.y,a,hot?1.1:.51)
  }
 }
 return {
  title:'LA COVA DELS CRISTALLS',goal:'ENCÉN EL CRISTALL ROSA!',bg:'17-fons',
  initial:[0,0,0],sizes:[1,3,3],starts:[ramp.starts[2]],
  controls(v){const q=stops[v[2]];return [
   {i:1,...pivot,axis:'x',step:80,r:42,box:[pivot.x-99,pivot.y-41,198,85],sfx:'latch'},
   {i:2,...q,axis:'y',step:137,r:44,stops,box:[q.x-66,q.y-64,132,142],sfx:'rope'}]},
  plan,draw:drawCave,
  front(v,t,j,a){
   draw('05-copa-front',cupX-61,378,122,52);
   if(j)burst(knocked.x+15,knocked.y+15,t-reach,.54)
  },
  party(v,t,j,a,e){
   if(e>4)return;
   for(let i=0;i<19;i++){
    const u=clamp((e-.058*i)/2.4),r=58+19*(i%4);
    if(u>0&&u<1)fade(sin(u*PI),()=>{
     const x=mix(j.target.x,130+(i*317)%1035,u),y=mix(j.target.y,510+(i%3)*39,u)-r*sin(PI*u);
     glow(x,y,24,'#f089ff',.6);at(x,y,u*8,()=>draw(i%2?'diamant':'cristall',-14,-14,28,28));star(x-1,y-6,5)
    })
   }
  }
 }
};


// 18. El pes de la canica lila estira el mateix fil que retira la barrera.
// La verda només surt quan la barrera ja ha deixat lliure tota la canal.
games[18]=()=>{
 const ramp=slope(115,135,291,286,.45,.83),green=slope(1178,191,990,398);
 const starts=[ramp.starts[0],ramp.starts[2]];
 Object.defineProperties(starts,{line:{value:ramp.starts.line},params:{value:[ramp.starts.params[0],0]}});
 const spots=[383,517],level=407,water=587,travel=101;
 const lifts=[436,317,160],exits=lifts.map(y=>curve(P(990,398),P(900,398),P(817,y)));
 const channels=exits.map(p=>rail(p)),paths=exits.map(p=>join(green.points,p));
 const crank=P(875,527),bell=P(692,276),hook=128;
 const colors=['#ffe9a3','#fe8ad7','#93edff','#bdb2ff'];
 const unlock=.92,down=d=>ease((d-.04)/.86);
 const restore=(j,a)=>j?ease((a-(j.win?1.31:1.04))/.68):0;
 const drop=(j,d,a)=>j?.caught?down(d)*(1-restore(j,a)):0;
 function strike(p,t){
  // Primer contacte del contorn de la canica amb el batall.
  const inside=s=>{const q=fly(p,s);return hypot(bell.x-q.x,bell.y-q.y)<=22+17};
  for(let u=.002;u<=t;u+=.002)if(inside(u)){
   let lo=u-.002,hi=u;
   for(let i=0;i<15;i++){const m=(lo+hi)/2;if(inside(m))hi=m;else lo=m}
   return hi
  }
  return null
 }
 function plan(v){
  const [h,k,n]=v,x=spots[k],rim=ramp.ride(h*2),lip=rim.end;
  const into=fall(lip,level),mouth=fly(lip,into),caught=abs(mouth.x-x)<34;
  const T=rim.duration+(caught?into:fall(lip,water-16)),meet=fly(lip,T-rim.duration);
  const pos0=t=>t<=rim.duration?rim.sample(t):fly(lip,t-rim.duration);
  const events=[[rim.duration,'lip']];
  if(!caught){
   const tip={x,y:level,text:mouth.x<x?'MOU EL CISTELL A L’ESQUERRA.':'MOU EL CISTELL A LA DRETA.'};
   events.push([T,'splash'],[T+.28,'frog']);
   return {hit:T,duration:T+1.35,outcome:'riu',win:false,trail:trace(pos0,rim.duration,T,16),events,caught,T,
    text:'XOF! NO HA ENTRAT AL CISTELL!',tip,mark:mouth,meet,pos:t=>t<T+.036?pos0(t):null}
  }
  const route=paths[n],run2=roll(route),launch=T+unlock,V=launch+run2.duration;
  const blocked=run2.stopped,last=run2.end,sea=fall(last,water-16);
  const touch=blocked?null:strike(last,sea),win=touch!==null;
  const hit=V+(blocked?0:win?touch:sea),mark=blocked?last:fly(last,hit-V);
  const outcome=blocked?'pendent':win?'campana':'curta';
  const tip={...crank,text:blocked?'BAIXA UN POC LA RAMPA.':'ALÇA UN POC LA RAMPA.'};
  const text=blocked?'LA RAMPA ÉS MASSA ALTA!':win?'SONA LA CAMPANA!':'LA VERDA HA CAIGUT AL RIU!';
  events.push([T,'basket'],[T+.13,'rope'],[T+.42,'bridge'],[launch-.08,'unlock'],[launch,'go']);
  if(!blocked)events.push([V,'lip']);
  events.push([hit,blocked?'wood':win?'bell':'splash']);
  if(win)events.push([hit+.41,'pop'],[hit+1.06,'spark'],[hit+1.69,'pop']);
  else if(!blocked)events.push([hit+.24,'frog']);
  // Amb el pendent més alt li manca energia. Recórrer el tram enrere.
  const back=blocked?roll([last,...route.filter(p=>p.x>last.x+1e-4).reverse()],0,102):null;
  const rebound=win?{...mark,vx:-mark.vx*.22,vy:16}:null;
  const returning=win?fall(rebound,water-16):0;
  const second=t=>{
   if(t<V)return run2.sample(t-launch);
   if(t<hit)return fly(last,t-V);
   const dt=t-hit;
   if(blocked){
    const p=back.sample(dt);return {...p,angle:last.angle-p.angle}
   }
   if(win)return dt<returning+.034?fly(rebound,dt):null;
   return dt<.034?fly(last,t-V):null
  }
  const pos=t=>{
   if(t<T)return pos0(t);
   const d=t-T,a=t-hit;
   if(a>.91)return null;
   const q=second(t);
   return {x:mix(meet.x,x,ease(d/.18)),y:level+5*ease(d/.08)-7*ease(d/.27)+travel*down(d),
    angle:meet.angle+.31*ease(d/.21),r:22*(1-ease((a-.56)/.35)),v:q&&!q.air?q.v:0}
  };
  const trail=blocked?trace(second,V-.83,V,14):trace(second,V,hit,15);
  return {hit,duration:hit+(win?3.04:2.08),outcome,win,events,pos,T,launch,V,meet,trail,caught,second,
   mark,tip,text,blocked,returning,where:win?fly(rebound,returning):mark,
   prize:win?{x:bell.x,y:192,text:'TOCA LA CAMPANA!',r:75}:null}
 }
 function fireworks(x,y,q,w,color){
  if(q<-.25||q>=1.55)return;
  // La llum surt del batall i es desfà en espurnes sobre el pont.
  if(q<0){
   const f=clamp(1+q/.25),pos=u=>[mix(bell.x,x,u),mix(bell.y,y,u)-sin(u*PI)*65];
   line(color+'98',2,[pos(max(0,f-.15)),pos(f)]);
   star(...pos(f),9,color);return
  }
  const u=q/1.55;
  fade(1-ease((u-.35)/.65),()=>{
   glow(x,y,w*.69,color,.64*exp(-q*3));
   withC(()=>{
    c.globalCompositeOperation='lighter';
    for(let i=0;i<24;i++){
     const a=TAU*i/24,j=i%3?.86+.12*cos(i*27):.55;
     const pos=k=>[x+j*w*(1-(1-k)**4)*cos(a),y+j*w*(1-(1-k)**4)*sin(a)+102*k*k];
     const p=pos(u),path=[pos(max(0,u-.115)),pos(max(0,u-.059)),p];
     line(color+'67',4.1,path);line(color,1.56,path);
     oval(...p,2.4,2.4,'#ffe7c0');
     if(i%4===0)star(...p,4.2+1.6*cos(i*3+q*13),color)
    }
   })
  })
 }
 function show(t){
  if(t>3.7)return;
  for(let i=0;i<6;i++)fireworks([514,939,308,791,487,1107][i],[230,201,313,151,192,283][i],
   t-i*.31,83+13*(i%3),colors[i%4])
 }
 function chime(u){
  const swing=u>0?.23*sin(u*11)*exp(-1.85*u):0;
  at(bell.x,hook,-swing,()=>{
   rod([[0,94],[0,bell.y-hook]],8);
   draw('05-campana',-53,-4,106,115);
   pin(0,bell.y-hook,17);
   pin(0,0,6)
  });
  if(u>0){
   glow(bell.x,210,90,'#ffb328',.45*exp(-u));
   burst(bell.x+24,bell.y,u,.67);
   for(let i=0;i<3;i++){const w=u-i*.22;if(w>=0&&w<1)fade(1-w,()=>oval(bell.x,224,44+w*74,20+w*39,'#fff8a9',2))}
  }
 }
 function stagecraft(j,a){
  for(const [x,y] of [[121,145],[253,283],[978,131],[1178,191]]){
   column(x,y,water-5,28);nightRing(x,water-3,49,.56)
  }
  beam(123,431,253,289,16);beam(976,324,1133,233,17);
  beam(982,396,1154,541,17);beam(976,477,1169,317,18);
  beam(254,131,985,131,19);beam(253,136,253,277,25);
  beam(253,225,349,132,17);beam(877,132,976,223,14);
  for(const x of [252,349,876,978])pin(x,131,7);
  for(const x of spots)pin(x,131,10);
  draw('flors',210,527,112);draw('flors',978,535,114);draw('herbes',97,533,110);
  draw('02-moll',74,498,208,112);
  const happy=j?.win&&a>0;
  actor(happy?'01-meli-riu':j&&!j.win&&a>0?'01-meli-somriu':'01-meli',157,506-(happy?15*max(0,sin(a*8))*exp(-a):0),110);
  actor(happy?'06-ales':'06-petit',228,502+(happy?7*sin(now*7):0),72,true);
  const hop=j&&!j.win&&a>0&&a<.83;
  draw('nenufar',1041,569,118,43);
  actor(hop?'04-vol':'04-repos',1091,582-(hop?89*sin(PI*a/.83):0),85,true);
 }
 function hoist(x,y,lift,d){
  // Fils sempre tangents a les tres politges. La distància que baixa el
  // cistell és també la que recorre la barra lliscant.
  const gate=1095-travel*lift,z=230;
  const r=17,lead=950;
  const pts=[[x,y-41],[x,127],[x,110,x+r,110],[lead,110],[lead+r,110,lead+r,127],
   [lead+r,z-r],[lead+r,z,lead+2*r,z],[gate,z]];
  rope(pts,lift);
  for(const [sx,sy,dir] of [[x+r,127,-1],[lead,127,-1],[lead+2*r,z-r,1]])wheel(sx,sy,r,dir*travel/r*lift);
  if(d>.07&&d<.82){
   const u=(d-.07)/.75,travelled=u*((y-151)+(lead+r-x)+(z-110)+(gate-lead-r));
   const b=y-151,k=lead+r-x;
   if(travelled<b)star(x,y-41-travelled,13);
   else if(travelled<b+k)star(x+travelled-b,110,13);
   else if(travelled<b+k+z-110)star(lead+r,110+travelled-b-k,13);
   else star(lead+r+travelled-b-k-z+110,z,13)
  }
 }
 function gate(lift){
  const x=1095-travel*lift;
  draw('06-barrera',x-3,220,117,20);
  pin(x,230,6);
  for(const x0 of [1087,1101]){
   rod([[x0,216],[x0,245]],7);
   pin(x0,216,5);pin(x0,245,5)
  }
 }
 function drawFest(v,t,j,a){
  const [h,k,n]=v,x=spots[k],d=j?.caught?t-j.T:-100;
  const lift=drop(j,d,a),y=level+travel*lift,reset=restore(j,a);
  stagecraft(j,a);
  hoist(x,y,lift,d);
  at(x,y,.032*sin(15*max(0,d))*exp(-2.3*max(0,d)),()=>{
   draw('03-cistell',-65,-42,130,82);pin(0,-37,6)
  });
  if(j?.caught&&d>0)burst(x,level,d,.68);
  chime(j?.win?(again>=0?now-again:a):-1);
  // Frontissa, maneta i biela de la rampa de bot.
  const rodX=854,rodY=lifts[n]+22;
  beam(975,545,848,545,21);
  beam(971,447,874,541,16);
  beam(rodX,rodY,crank.x,crank.y,15);
  rod([[rodX,rodY],[crank.x+4,crank.y+9]],6);
  knob(crank.x,crank.y,34,n*2.35);
  ramp.paint();green.paint();channels[n]();
  for(const dy of [-32,32])pin(990,398+dy,6);
  gate(lift);
  const p=j?.caught?j.second(t):green.starts[2];
  if(p){
   if(p.air&&j&&t<j.hit)for(let i=1;i<=5;i++){
    const q=j.second(t-.027*i);
    if(q&&hypot(q.x-p.x,q.y-p.y)>22)fade(.58-i*.08,()=>glow(q.x,q.y,9,'#bfff85'))
   }
   fade(!j?.caught||j.win?1:1-ease((a-.57)/.33),()=>orb(p.x,p.y,-(p.angle||0),176))
  }
  if(j?.caught&&reset>0)fade(reset,()=>orb(green.starts[2].x,green.starts[2].y,0,176));
  if(j?.win&&a>=0){
   show(a-.32);
   shimmer(j.where.x,water,a-j.returning,.61)
  }
  if(j&&!j.win&&!j.blocked&&a>=0)shimmer((j.caught?j.mark:j.meet).x,water,a)
 }
 return {
  title:'LA FESTA DEL PONT',bg:'18-fons',goal:'FES SONAR LA CAMPANA!',
  starts,initial:[0,1,0],sizes:[2,2,3],
  controls:v=>[{i:1,x:spots[v[1]],y:level,r:39,axis:'x',step:134,stops:spots.map(x=>P(x,level)),box:[spots[v[1]]-65,level-44,130,90]},
   {i:2,...crank,r:35,axis:'y',step:84,box:[779,lifts[v[2]]-33,136,531-lifts[v[2]]],sfx:'wedge'}],
  plan,draw:drawFest,
  front(v,t,j,a){
   if(!j?.caught)return;
   const d=t-j.T;
   if(d<-.38||a>1.08)return;
   at(spots[v[1]],level+travel*drop(j,d,a),.032*sin(15*max(0,d))*exp(-2.3*max(0,d)),()=>{
    draw('03-davant',-65,-42,130,82)
   })
  },
  party(v,t,j,a,e){show(e-.25)}
 }
};

// 19. El salt directe depèn de l'impuls. La barca deixa una passarel·la oberta
// per als intents següents i la maneta permet tornar-la a plegar.
games[19]=()=>{
 const ramp=sortidesDe(slope(116,131,422,310,.46,.74),[1,2]);
 const parts=[[],[P(422,310),P(585,310)],cubic(P(422,310),P(510,310),P(554,304),P(585,276))];
 const paints=[null,rail(parts[1]),rail(parts[2])];
 const x0=789,x1=847,y0=310;
 const descent=cubic(P(x1,310),P(933,310),P(933,418),P(1011,418),100);
 const receiver=join([P(x0,y0)],descent),track=rail(receiver);
 const deck=rail([P(422,310),P(x0,310)]);
 const moor=[655,724,797],sea=591,shipY=513,hook=P(867,427);
 const handles=[P(172,493),P(351,493)],joint={x:391,y:397};
 const coin=P(1109,395);
 function plan(v){
  const [h,k,n,opened]=v,x=moor[n];
  const directPath=join(ramp.paths[h],parts[k]);
  const lane=roll(directPath),tip0=lane.end,lip=lane.duration;
  const air=fall(tip0,310),edge=fly(tip0,air);
  const direct=k&&edge.x>=x0+5&&edge.x<=x1-6;
  const events=[];
  if(opened||direct){
   let tail,event,joins=false;
   // Una peça plana i el pont formen una sola canal. A la peça corba
   // hi ha vol lliure i el component horitzontal es conserva en aterrar.
   if(opened&&k!==2){
    tail=roll(join(directPath,receiver));event=tail.duration;
   }else{
    joins=true;event=lip+air;
    const rest=roll(join([P(edge.x,310)],descent),edge.vx*.956);
    tail={duration:event+rest.duration,sample(t){
     if(t<=lip)return lane.sample(t);
     if(t<=event)return fly(tip0,t-lip);
     const o=rest.sample(t-event);return {...o,angle:edge.angle+o.angle}
    }};
    events.push([lip,'lip'],[event,'wood']);
   }
   const hit=tail.duration;
   const pos=t=>t<=hit?tail.sample(t):t<hit+.29?{...tail.sample(hit),r:22*(1-ease((t-hit)/.28))}:null;
   events.push([hit,'unlock'],[hit+.32,'spark'],[hit+.85,'crystal']);
   return {hit,duration:hit+2.52,outcome:direct?'salt':'pont',win:true,events,pos,mark:P(1011,418),edge,event,
    trail:joins?trace(t=>fly(tip0,t),0,air,15):[],
    prize:{...coin,text:'TOCA EL TRESOR!',r:75},text:direct?'QUIN BOT!':'HEM TRAVESSAT EL PONT!'};
  }
  const seaFlight=fall(tip0,shipY),pass=fly(tip0,seaFlight);
  const caught=abs(pass.x-x)<=28;
  let dt=caught?seaFlight:fall(tip0,sea-22),impact=null,bounce=null;
  // Extrems de la barana. Un cop de costat canvia la velocitat abans del xof.
  if(!caught){
   const f=P(x+Math.sign(pass.x-x)*51,526);
   const dist=u=>{const p=fly(tip0,u);return hypot(p.x-f.x,p.y-f.y)};
   for(let z=1;z<=300;z++){
    let hi=z*dt/300,lo=(z-1)*dt/300;
    if(dist(hi)>26)continue;
    for(let i=0;i<21;i++){let q=(hi+lo)/2;if(dist(q)>26)lo=q;else hi=q}
    const p=fly(tip0,hi),nx=(p.x-f.x)/26,ny=(p.y-f.y)/26;
    const impulse=1.36*(p.vx*nx+p.vy*ny);
    bounce={...p,vx:p.vx-impulse*nx,vy:p.vy-impulse*ny};
    impact=hi;dt=impact+fall(bounce,sea-22);events.push([lip+impact,'rim']);break
   }
  }
  const airborne=u=>bounce&&u>impact?fly(bounce,u-impact):fly(tip0,u);
  const landing=airborne(dt),hit=lip+dt;
  events.push([lip,'lip'],[hit,caught?'basket':'splash']);
  if(caught)events.push([hit+.23,'rope'],[hit+.52,'bridge'],[hit+1.4,'unlock']);
  function pos(t){
   if(t<lip)return lane.sample(t);
   if(t<=hit)return airborne(t-lip);
   if(!caught||t>hit+1.45)return null;
   const a=t-hit;
   return {x:mix(landing.x,x,ease(a/.27)),y:landing.y+22*ease(a/.29)+6*sin(12*a)*exp(-a*3),
    angle:landing.angle+ease(a/.24),r:22*(1-ease((a-1.11)/.34))}
  }
  let tip={x,y:shipY+26,text:pass.x<x?'MOU LA BARCA A L’ESQUERRA.':'MOU LA BARCA A LA DRETA.'};
  if(pass.x<moor[0]-28)tip={...ramp.starts[1],text:'PUJA UN POC LA CANICA.'};
  if(pass.x>moor[2]+28)tip={...handles[1],text:'PROVA LA PEÇA CORBA.'};
  if(caught)tip={...ramp.starts[h],text:'TORNA A LLANÇAR LA CANICA!'};
  return {hit,win:false,duration:hit+(caught?1.98:1.08),outcome:caught?'barca':'mar',caught,events,pos,landing,
   next:caught?[h,k,n,1]:null,tip,mark:caught?P(625,310):pass,
   text:caught?'PONT OBERT! TORNA A TIRAR!':impact?'HA REBOTAT A LA VORA!':'XOF! HA CAIGUT A LA MAR!',
   rim:impact?lip+impact:null,ricochet:bounce,trail:caught?[]:trace(airborne,0,dt,impact?26:18)}
 }
 function rack(k,active){
  draw('02-moll',74,545,371,75);
  if(!active)for(const [i,p] of handles.entries()){
   const n=i+1;
   draw('05-cor',p.x-83,p.y-52,166,108);
   if(k===n){glow(p.x,p.y,89,'#ffec8c',.76);star(p.x+57,p.y-35,8)}
   at(p.x-61,p.y+(n===2?13:0),0,()=>{
     c.translate(-422,-310);paints[n]()
   },.74)
  }
  if(!k&&!active)withC(()=>{
   c.setLineDash([12,10]);
   for(const y of [281,339])line('#ffebaa',3.3,[[422,y],[585,y]]);
   line('#ffebaa',3.3,[[585,285],[585,335]])
  });
  ramp.paint();if(k)paints[k]();
  if(!active){beam(352,349,390,400,15);knob(joint.x,joint.y,32,k*.9)}
 }
 function bridge(k,spread){
  if(spread<.001)return;
  const x=mix(x0,k?585:422,spread),d=x0-x;
  for(let i=0;i<6;i++){
   const l=x+i*d/6,r=l+d/6;
   rod([[l,340],[r,347+29*spread]],4);rod([[r,340],[l,347+29*spread]],4)
  }
  rope([[x,342],[x+d*.5,346+67*spread,x0,342]],0);
  clip(x,262,x0-x+1,107,deck);
  for(let i=0;i<7;i++){
   const a=x+i*d/6;
   for(const y of [278,342])pin(a,y,4.35)
  }
  if(spread<1){glow(x,310,49,'#ffcf68',.88);star(x,312,14)}
 }
 function boat(n,a,front){
  const x=moor[n],u=max(0,a);
  const bob=sin(now*2)*2.1*clamp(1-u)+21*ease(u/.29)*(1-ease((u-1.15)/.55))+6*sin(12*u)*exp(-3*u);
  const y=shipY+8+bob,tilt=.02*sin(now*2)+.09*sin(u*12)*exp(-u*2);
  if(!front){
   nightRing(x,y+53,83,.75);
   for(const z of moor){pin(z,588,9);oval(z,588,4,4,'#47e3df');star(z-1,586,3)}
   // Un únic cable transmet el pes de la barqueta al cabrestant de l'illa.
   rope([[x+43,y+23],[867,553],[867,430]],ease(u/.37));
   wheel(867,553,16,ease(u/.62)*2.7);
   if(u>0&&u<.57){
    const t=ease(u/.57);star(mix(x+43,867,min(1,t*1.7)),mix(553,428,max(0,t*2.4-1.4)),13)
   }
  }
  at(x,y,tilt,()=>{
   if(!front){
    shadow(3,3);
    oval(0,0,57,12,'#582114');
    oval(0,0,55,11,'#eb9e32',4);
    oval(0,1,39,7,'#371707')
   }else{
    crop('barca',[31,571,515,239],-60,-1,120,56);
    rod([[-54,1],[0,12,54,1]],5);pin(-51,5,4);pin(51,5,4)
   }
  })
 }
 function chest(active,a){
  const k=active?ease((a-.08)/.42):0;
  at(1109,467,0,()=>{
   shadow(4,4);
   fade(1-k,()=>draw('cofre',-86,-135,172,135));
   fade(k,()=>draw('tresor',-89,-174,178,174))
  },1,1+.054*sin(max(0,a)*14)*exp(-max(0,a)*2.5));
  if(k>0){
   glow(1104,377,128,'#ffdb4f',.61*k);burst(1109,356,a-.32,1.3);
   for(let i=0;i<12;i++){
    const u=(now*.32+i*.083)%1;
    const x=1105+79*sin(i*8.15);
    star(x,386-u*145,10*k*sin(u*PI));
   }
  }
 }
 function scene(v,t,j,a){
  const [h,k,n,open]=v;
  const caught=j?.caught?a:-100,spread=open?1:ease((caught-.42)/.92);
  for(let i=0;i<43;i++){
   const x=55+(i*137)%1145+9*sin(now+i),y=221+(i*71)%392;
   const w=sin(now*1.85+1.34*i);
   if(w>0)fade(.53*w,()=>line('#fffabe',1.9,[[x-11*w,y],[x+11*w,y]]))
  }
  for(const [x,y,w] of [[121,165,30],[353,301,31],[855,310,33],[1077,458,28]]){
   column(x,y,sea-10,w);nightRing(x,sea,58,.51)
  }
  beam(122,389,352,299,18);beam(861,554,1004,426,18);
  draw('palmera',929,172,312,340);
  draw('illot',939,456,293,149);
  draw('roca',828,558,105,42);
  draw('flors',1160,533,98);
  draw('herbes',387,549,77);
  rod([[631,588],[820,588]],4);
  boat(n,caught,false);
  const win=j?.win&&a>0;
  const wet=j?.outcome==='mar'&&a>0&&a<.84;
  const hop=win?14*max(0,sin(a*7))*exp(-.65*a):0;
  actor(wet?'01-tinet-esternut':win?'01-tinet-aire':'01-tinet',174,398-hop,102,false,.018*sin(now*3));
  beam(102,399,245,399,20);beam(121,456,212,399,16);
  for(const x of [114,232])pin(x,399,6);
  rack(k,spread>.01);bridge(k,spread);
  track();
  for(const y of [278,342])pin(x0,y,6);
  if(spread<1){
   for(let i=0;i<4;i++){const x=x0+4+i*8;pin(x,341,4.2);pin(x,279,4.2)}
  }
  rod([[815,346],[865,427]],7);knob(867,427,34,spread*PI*1.54);
  pin(867,392,4.3);
  if(spread>0&&spread<1)glow(867,427,63,'#fedb69',.65);
  chest(win,a);
  const f=win?ease(a/.18):0;
  rod([[1053,417],[1021+f*10,417]],10);
  pin(1046,417,8);goldStar(1034+f*10,417,21,win);
  if(win){burst(1012,418,a,.94);glow(1034,417,39,'#fff479',.61)}
  if(j?.outcome==='mar')shimmer(j.landing.x,sea,a);
  if(j?.rim)burst(j.ricochet.x,j.ricochet.y,t-j.rim,.54)
 }
 return {
  title:'L’ILLA DEL TRESOR',goal:'OBRE EL COFRE!',bg:'19-fons',initial:[0,1,0,0],sizes:[2,3,3,2],starts:ramp.starts,
  locked:v=>v[3]===1,
  controls:v=>v[3]?[{i:3,...hook,r:34,axis:'x',step:71}]:[{i:1,...joint,r:32,axis:'x',step:76},{i:2,x:moor[v[2]],y:539,r:34,axis:'x',step:71,stops:moor.map(x=>P(x,588)),box:[moor[v[2]]-56,501,112,81]}],
  bank:v=>v[3]?[]:handles.map((p,i)=>({...p,i:1,n:i+1,w:162,h:102,slot:[425,242,169,112]})),
  plan,draw:scene,
  front(v,t,j,a){
   boat(v[2],j?.caught?a:-100,true);
   if(j?.caught&&a>=0)burst(moor[v[2]],516,a,.72)
  },
  party(v,t,j,a,e){
   if(e>4)return;
   for(let i=0;i<18;i++){
    const u=clamp((e-.057*i)/1.93);
    if(u<=0||u>=1)continue;
    const x=mix(1101,105+(i*353)%1030,u),y=mix(348,579,u)-(173+78*sin(i*15))*sin(u*PI);
    at(x,y,u*8,()=>{glow(0,0,28,'#ffc251',.72);pin(0,0,12);star(0,0,6)})
   }
   const u=clamp(e/1.26),x=mix(1101,172,u),y=mix(348,291,u)-192*sin(u*PI);
   fade(1-ease((e-2.8)/.68),()=>at(x,y,-.13,()=>draw('corona',-33,-35,66,51)))
  }
 }
};

/* LES CANIQUES MÀGIQUES · La pastisseria del bosc.
 * Dos rellotges independents. Una canica mou el carro, l'altra prem
 * la mànega. Mesuram on és el pastís quan hi arriba la nata.
 */
games[20]=()=>{
 const ram=sortidesDe(slope(115,142,325,387,.377,.80),[0,2]);
 const segon=slope(106,429,422,542,.645,.866);
 const cintes=[0,1,2].map(n=>segon.starts[2-n]);
 const bucle=Array.from({length:193},(_,i)=>P(480+68*sin(TAU*i/192),319+68*cos(TAU*i/192)));
 const tram=rail([P(325,387),P(674,387)]);
 const rull=rail(bucle);
 const cen=958,crema=314,cota=452,centrePastis=682,ample=64,recorregut=427;
 const pasta=(x,y,w=90)=>draw('nata',x-w/2,y-w*.72,w,w*.72);
 const controls=v=>[{i:1,x:480,y:154,r:32,axis:'y',step:80,box:[397,185,165,227]},
   {i:2,...cintes[v[2]],r:27,axis:'x',step:89,stops:cintes,box:[60,410,262,159]}];
 function plan(v){
  const [h,enrotllat,n]=v,a=ram.ride(h),b=segon.ride(2-n);
  const fila=roll([a.end,...(enrotllat?bucle:[]),P(637,387)],a.end.v);
  const arr=a.duration+fila.duration,falta=fila.stopped;
  const baix=falta?roll([a.end,bucle[0]],a.end.v).duration:0;
  const obre=arr+.625,caiguda=sqrt((cota-crema)*2/720);
  const cop=.54+b.duration,vel=b.end.v*.85,time=recorregut/vel;
  const avanca=t=>clamp((t-cop)/time)*recorregut;
  const impacte=obre+caiguda,x=centrePastis+avanca(impacte),delta=x-cen;
  const win=!falta&&abs(delta)<=ample;
  const quedat=falta?'loop':win?'cake':delta>0?'whiskers':'table';
  const bigotis=quedat==='whiskers';
  const hit=falta?arr:win?impacte:bigotis?obre+sqrt(2*(462-crema)/720):obre+sqrt(2*(574-crema)/720);
  const obje=falta?fila.end:P(cen,bigotis?462:win?cota:574);
  const tip=falta?{...ram.starts[1],text:'PUJA LA CANICA LILA.'}:
    bigotis?n<2?{...cintes[n],text:'DU LA BLAVA MÉS A LA DRETA.'}:{x:480,y:154,text:'LLEVA LA VOLTA.'}:
    n>0?{...cintes[n],text:'DU LA BLAVA MÉS A L’ESQUERRA.'}:{x:480,y:154,text:'POSA LA VOLTA.'};
  const text=falta?'NO HA FET LA VOLTA!':win?'QUINA BONA PINTA!':bigotis?'BIGOTIS DE NATA!':'LA NATA HA CAIGUT ABANS!';
  const events=[[.54,'go'],[cop,'wood'],[cop+.05,'wheel'],[arr,falta?'rim':'unlock']];
  if(!falta)events.push([obre-.14,'squish'],[hit,win?'clap':'squish'],[hit+.28,bigotis?'steam':win?'pop':'rim']);
  const pos=t=>{
    if(t<a.duration)return a.sample(t);
    if(t<arr){const z=fila.sample(t-a.duration);return {...z,angle:z.angle+a.end.angle}}
    if(falta){
     const u=clamp((t-arr)/(fila.duration-baix));
     const z=fila.sample(mix(fila.duration,baix,u));
     return {...z,v:u>=1?0:z.v,angle:z.angle+a.end.angle};
    }
    const s=ease((t-arr)/.13);
    return {x:637+17*s,y:387,angle:fila.end.angle+a.end.angle+s};
  };
  return {outcome:quedat,hit,win,duration:max(hit+1.48,cop+time+.48),tip,text,mark:obje,events,pos,b,avanca,arr,obre,cop,bigotis,falta,delta,
    prize:{x:1108,y:458,text:'TOCA EL PASTÍS!'},
    trail:falta?trace(fila.sample,max(0,fila.duration-.75),fila.duration,15):null}
 }
 function drawScene(v,t,j,a){
  const d=j?j.avanca(t):0,push=j&&!j.falta?ease((t-j.arr)/.13):0;
  const mou=j?clamp((t-j.cop)/.19):0,bate=sin(d*.18)*sin(PI*d/recorregut);
  const plat=centrePastis+d,ratoli=493+d;
  const ruixa=j&&!j.falta?t-j.obre:-50,squeeze=ease((ruixa+.45)/.48)*(1-ease((ruixa-.11)/.34));
  const alegre=j?.win&&a>0,bigotis=j?.bigotis&&a>0;
  // Bastida de fusta i politges a la vista.
  oval(649,603,551,21,'#5f22072c');
  for(const [x,y] of [[115,156],[316,383],[638,387],[730,135],[1172,135]])column(x,y,595,30);
  beam(723,135,1187,135,26);beam(1081,136,1174,224,18);beam(733,224,825,135,18);
  beam(129,224,298,592,15);beam(327,411,618,596,16);beam(339,589,633,412,16);
  for(const x of [730,1172])pin(x,135,9);
  for(let i=0;i<3;i++){let x=155+i*29;
   actor(i===1?'poma':'nou',x,608,i===1?52:39,false,i*.42)}
  draw('03-berenar',54,528,130,74);
  rod([[426,589],[1210,589]],12);
  for(let i=0;i<8;i++){const x=438+i*109;beam(x,597,x,619,26);pin(x,598,5)}
  // Dues baixades, amb una única peça que es pot canviar.
  beam(480,154,480,399,19);ram.paint();if(v[1])rull();tram();segon.paint();
  if(v[1]){
    withC(()=>{
      c.beginPath();c.rect(358,200,246,151);c.clip();rull()
    });
    // Obrim només el llavi superior a l'entrada de la volta.
    withC(()=>{
      c.beginPath();c.ellipse(480,343,94,37,0,0,TAU);c.clip();
      const f=grad(c.createLinearGradient(0,346,0,379),['#4a1004','#77230b','#942e10']);
      c.fillStyle=f;c.fillRect(386,352,188,11);
      rull();
    })
  }
  at(480,154,0,()=>{
   draw('05-cor',-34,-34,68,68);
   if(v[1]){oval(0,0,17,17,'#fac461',5);line('#fff2c6',1.8,[[0,17],[-23,13,-24,-13,0,-17]])}
   else rod([[-20,0],[20,0]],6)
  });
  const colze=677+17*push;
  rod([[colze,387],[735,387]],11);
  rope([[colze,388],[739,388],[739,163],[881,163],[900,217]],squeeze);
  wheel(739,388,23,push*2.7);wheel(739,163,22,push*3.4);wheel(881,163,19,squeeze*3.2);
  draw('04-boto',colze-18,358,37,59);
  if(j&&!j.falta&&t>j.arr&&ruixa<0){
    const u=clamp((t-j.arr)/.56);
    star(u<.55?739:739+142*(u-.55)/.45,u<.55?388-225*u/.55:163,12)
  }
  rod([[cen,138],[cen,173]],8);pin(cen,137,8);
  withC(()=>{shadow(3,5);const w=120-33*squeeze;
   draw('maniga',cen-w/2,147+14*squeeze,w,167-14*squeeze)});
  for(const s of [-1,1]){
    const x=cen+s*(62-20*squeeze);
    rod([[cen+s*89,186],[x,214]],8);
    draw('02-llauto',x-11,203,22,44);pin(x,217,5)
  }
  if(j&&ruixa>-.19&&ruixa<0)pasta(cen,314+ease((ruixa+.19)/.19)*22,42);
  // El carro porta en Tinet i el pastís. La segona canica en toca el topall.
  if(j&&j.outcome==='table'&&a>=0){
    oval(cen,607,68,8,'#8e3f173e');pasta(cen,608,88);
  }
  const salto=alegre?max(0,sin(a*7))*exp(-.89*a)*30:0;
  const peu=535+bate*1.6-salto;
  const postura=bigotis?(a<.58?'01-tinet-esternut':'01-tinet-nas'):alegre?'01-tinet-aire':'01-tinet';
  actor(postura,ratoli,peu,124,false,.03*bate);
  draw('pastis',plat-77,449,154,88);
  for(const centro of [502,678]){
    draw('e-carro',centro-83+d,528,176,60);
    for(const xx of [centro-57,centro+61])wheel(xx+d,567,21,d/20)
  }
  beam(418+d,531,764+d,531,15);pin(449+d,531,5);pin(739+d,531,5);
  const p=j?j.b.sample(max(0,t-.54)):cintes[v[2]];
  if(!run())for(const k of cintes)if(k!==cintes[v[2]]){oval(k.x,k.y,11,11,'#a8faef',2);pin(k.x,k.y,4)}
  if(!run())orb(cintes[v[2]].x,cintes[v[2]].y,0,-90);
  else if(!j||t<j.cop+.54){
    const z=mou*14;
    fade(1-ease((mou-.6)/.4),()=>orb(p.x+z,p.y,p.angle||0,-90))
  }
  if(j&&t>j.cop)burst(433,548,t-j.cop,.56);
  if(j&&!j.falta&&ruixa>=0&&a<0){
    pasta(cen,crema+360*ruixa**2,52+19*clamp(ruixa*1.7))
  }
  if(alegre){
    const x=plat+clamp(-j.delta,-44,44)*(1-ease(a/.58));
    pasta(x,458,90+9*sin(a*22)*exp(-6*a));burst(x,429,a,1.14);
    for(let i=0;i<6;i++)star(plat-69+i*26,410+15*cos(i),3+3*cos(now*5+i))
  }else if(bigotis){
    const x=ratoli+(a<.58?38:22),y=peu-(a<.58?59:89);
    for(const s of [-1,1])at(x,y,s*.30,()=>{
     oval(10*s,0,15,7,'#c38b65');oval(10*s,-1,15,6.6,'#fff9e2');oval(15*s,-3,8,2.4,'#fff')
    });
    burst(x,y,a,.69)
  }else if(j?.outcome==='table'&&a>=0)burst(cen,568,a,.8);
  if(j?.falta&&a>=0)burst(j.mark.x,j.mark.y,a,.56)
 }
 return {title:'LA PASTISSERIA DEL BOSC',goal:'POSA NATA AL PASTÍS!',bg:'20-fons',initial:[1,1,0],sizes:[2,2,3],starts:ram.starts,
  controls,plan,draw:drawScene,party(v,t,j,a,e){
   burst(1110,407,e*.75,1.4);
   for(let i=0;i<14;i++){
    let u=e-.062*i;
    if(u<0||u>1.3)continue;
    const x=1110+sin(i*4.4)*100*u,y=420-(230+10*i)*u+335*u*u;
    fade(1-ease((u-.72)/.4),()=>at(x,y,u*11,()=>draw(i%2?'05-estrella':'03-flor',-10,-10,20,20)))
   }
  }}
};


/* El palau de corall. Els tubs condueixen l'aigua cap a l'ascensor de
 * vidre. L'altura màxima combina la pressió del cop i el sobreeixidor. */
games[21]=()=>{
 const ram=sortidesDe(slope(118,141,377,309,.50,.85),[2]);
 const cx=611,base=457,cotes=[421,347,173],arribada=1038;
 const starts=ram.starts,sortides=cotes.map(y=>join([P(cx,y)],cubic(P(700,y),P(801,y),P(803,y+59),P(891,y+59))));
 const vies=sortides.map((pts,i)=>i?rail(pts.slice(1)):null);
 const controls=v=>[{i:1,x:362,y:152,r:36,axis:'y',step:76,box:[289,106,131,119]},
  {i:2,x:504,y:cotes[v[2]],r:31,axis:'y',step:115,stops:cotes.map(y=>P(504,y))}];
 function plan(v){
  const [h,connectat,n]=v,a=ram.ride(h),drop=arc(a.end,fall(a.end,base)),inici=seq(a,drop);
  const x=inici.end.x,dins=abs(x-cx)<65,cop=inici.duration;
  // El pes obre la vàlvula. Part de l'energia de l'impacte es perd a la roda.
  const elevacio=(inici.end.v**2)/(2*720)*1.16;
  const height=dins&&connectat?max(base-elevacio,cotes[n]):base;
  const altura=base-height,omplir=cop+1.23,llest=omplir+.42+altura/107;
  const arriba=dins&&connectat&&n>0&&height===cotes[n];
  const r=arriba?roll(sortides[n],119):null;
  const b=r?seq(r,arc(r.end,fall(r.end,cotes[n]+153))):null;
  const dx=b?b.end.x-arribada:0,win=!!b&&abs(dx)<41;
  const resultat=!dins?'short':!connectat?'leak':!n?'spill':!arriba?'pressure':win?n===2?'crown':'pearl':'shoal';
  const curta=arc(a.end,fall(a.end,575)),terra=curta.duration+a.duration;
  const hit=!dins?terra:!connectat?cop+1.45:llest+(b?b.duration:.45);
  const mark=!dins?curta.end:!connectat?P(399,574):!n?P(504,421):!arriba?P(cx,height):b.end;
  const text={short:'XOF! NO HI HA ARRIBAT!',leak:'S’ESCAPA L’AIGUA!',spill:'L’AIGUA SOBREEIX!',pressure:'FALTA UN POC D’IMPULS!',crown:'LA CORONA DE CORALL!',pearl:'LA PERLA DEL PALAU!',shoal:'QUIN SALT!'}[resultat];
  const tip=!connectat?{x:362,y:152,text:'UNEIX ELS DOS TUBS!'}:
    {...controls(v)[1],text:'PUJA LA SORTIDA DE L’AIGUA.'};
  const u=t=>ease((t-omplir)/(llest-omplir-.32));
  const bola=t=>!dins?base:base-altura*u(t);
  const pos=t=>{
    if(!dins)return t<terra?t<a.duration?a.sample(t):curta.sample(t-a.duration):null;
    if(t<cop)return inici.sample(t);
    if(b&&t>=llest){
     if(t>hit+.26)return null;
     const z=b.sample(t-llest);return {...z,y:z.y+ease((t-hit)/.26)*13,angle:inici.end.angle+z.angle}
    }
    const e=ease((t-cop)/.37);
    return {x:mix(x,cx,e),y:bola(t)+11*sin(e*PI),angle:inici.end.angle+e*(cx-x)/22}
  };
  const events=[[a.duration,'lip'],[cop,dins?'basket':'lip']];
  if(dins){events.push([cop+.28,'rope'],[cop+.59,'steam']);if(connectat)events.push([omplir,'wheel'])}
  if(b)events.push([llest,'unlock'],[llest+r.duration,'lip']);
  events.push([hit,win?'crystal':'splash']);if(win)events.push([hit+.39,'pop']);
  return {outcome:resultat,pos,tip,events,text,mark,win,duration:hit+1.56,hit,dins,cop,height,bola,omplir,llest,dx,
   prize:{x:1150,y:500,text:'TOCA EL CAVALLET!'},
   trail:b?trace(b.sample,r.duration,b.duration,17):!dins?trace(curta.sample,0,curta.duration,16):null}
 }
 function cano(path,actiu,ample=26){
  for(const [w,col] of [[6,'#642f18'],[4,'#e2942c'],[1,'#ffec93'],[-3,'#503935'],[-6,'#165360'],[-12,'#207c97'],[-19,'#79bbbf']]){
   line(col,ample+w,path)
  }
  if(actiu>0)fade(actiu,()=>{
   line('#44e2e8',13,path);
   withC(()=>{c.setLineDash([6,18]);c.lineDashOffset=-now*141;line('#e2ffff',4,path)})
  });
  line('#efffff9c',2.2,path.map(p=>p.map((n,i)=>n-(i%2?7:4))));
 }
 function drawScene(v,t,j,a){
  const [h,ok,n]=v,u=j?.dins?t-j.cop:-100,flux=ease((u-.28)/.16);
  const llest=j&&t>=j.llest,nen=j?j.bola(t):base;
  const surface=nen+40,bons=j?.win&&a>0;
  // El palau i la seva fauna.
  for(let i=0;i<32;i++){
   const x=(i*151+42)%1241+10*sin(now+i),y=609-(i*87+now*(22+i%7))%482;
   fade(.16+.245*ease((y-124)/48),()=>{const r=3+sin(i)*2;oval(x,y,r,r,'#e6ffff',1.25);star(x-2,y-2,2)})
  }
  if(bons)glow(1048,318,258,'#fff5b0',.68);
  draw('palau',842,142,398,405);
  draw('cristall',74,431,186,159);
  for(const x of [126,319])column(x,x<200?159:312,565,27);
  beam(141,367,302,552,19);beam(139,539,301,344,16);
  draw('roca',179,521,181,70);draw('cristall',213,493,100,98);
  for(const x of [685,850])column(x,186,585,27);
  for(const i of [1,2]){
    let y=cotes[i];
    beam(679,y+116,792,y+52,15);beam(780,y+45,849,y+126,14);
    vies[i]();
    const Y=y+153;
    draw('02-moll',957,Y+34,164,92);draw('05-copa',arribada-61,Y-5,122,51);
    if(bons&&n===i){
      burst(arribada,Y,a,.85);
      glow(arribada,Y,72,'#fff690');
      if(i===2)actor('corona',arribada,Y-8-15*ease(a/.55),96);
      else {
       const cy=Y-22-20*ease(a/.56);
       oval(arribada,cy,31,31,grad(c.createRadialGradient(arribada-11,cy-12,1,arribada,cy,31),['#ffffff','#fff6cf','#ffcfdc','#ac79ae','#faf5f9']));
       star(arribada-10,cy-8,11)
      }
    }
  }
  // Torre transparent, amb la superfície de l'aigua just davall la barqueta.
  const vidre=grad(c.createLinearGradient(534,0,687,0),['#f5fff782','#3cc6d057','#408d9c33','#e4ffff99']);
  c.fillStyle=vidre;c.fillRect(534,160,153,391);
  const aqua=grad(c.createLinearGradient(0,surface,0,568),['#bcfffe','#4ae2f4','#1fb3e0','#1478c7']);
  c.fillStyle=aqua;c.fillRect(535,surface,151,562-surface);
  for(let i=0;i<18;i++){
   const y=surface+4+(i*19+now*(20+i%8))%(552-surface);
   oval(546+(i*73)%127,y,2+i%4,2+i%4,'#c5fbffbe',1.6)
  }
  oval(cx,surface,76,11,'#ccfffd');oval(cx,surface-1,74,9,'#52ddeb');
  for(let x of [534,685]){for(const [a,b] of x<600?[[166,317],[454,555]]:[[198,308],[385,553]]){
   rod([[x,a],[x,b]],7);line('#fffdaeb8',2,[[x+5,a],[x+5,b]]);pin(x,a,5);pin(x,b,5)
  }}
  draw('03-boca',517,126,186,31);beam(532,560,698,560,29);
  draw('moll',485,557,239,60);
  draw('roca',794,555,108,49);draw('cristall',842,524,85,79);
  // Font i colze. El flux només arriba al segon tram si les boques coincideixen.
  cano([[270,224],[270,151,315,151],[326,151]],flux);
  draw('e-embut',226,195,96,81);knob(272,239,21,u>0?min(7,u*4):0);
  cano([[424,151],[466,151,466,195],[466,550],[526,550]],ok?ease((u-.68)/.18):0);
  if(ok)cano([[314,151],[363,151],[413,151,424,151]],flux);
  else cano([[314,151],[399,151,399,215]],flux);
  for(const x of [316,423]){rod([[x,132],[x,170]],7);pin(x,151,4)}
  if(!ok){
    if(hint?.step===2&&j?.outcome==='leak'){
      const d=(now*1.17)%1;
      star(388+35*d,151,7+7*sin(PI*d));
    }
    rod([[380,213],[418,213]],7);
    if(flux>0){
     const y=mix(213,577,ease((u-.61)/.79));
     line('#a0ffff',9,[[399,216],[399,y]]);
     line('#77ccec',4,[[402,217],[401,y]]);
     for(let i=0;i<10;i++)oval(399+4*sin(now*5+i),219+(y-219)*((i*.1+now*1.65)%1),3,6,'#d7ffff');
     if(y>=576)shimmer(400,577,(u-1.42)%1.3,.65)
    }
  }
  knob(362,151,28,ok?.89:0);
  at(362,151,ok?0:.76,()=>{line('#703808',7,[[-14,0],[12,0],[4,-9],[12,0],[4,9]]);line('#ffffc5',3.3,[[-14,0],[12,0],[4,-9],[12,0],[4,9]])});
  ram.paint();
  // El sobreeixidor llisca pel costat de la torre.
  for(const y of cotes){pin(504,y,9);oval(504,y,11,11,'#fffdde',2)}
  const out=cotes[n];
  rod([[539,out+35],[503,out+35],[482,out+59]],16);
  rod([[505,out],[505,out+35]],8);
  knob(504,out,27);
  if(j?.dins&&ok&&llest&&j.height===cotes[n]){
   line('#ebfffa',8,[[481,out+59],[453,out+86,448,593]]);
   line('#66ecff',4,[[481,out+59],[453,out+86,448,593]]);
   shimmer(447,590,(t-j.llest)%1.21,.56)
  }
  draw('01-bucket',cx-75,nen-11,150,61);
  if(j?.outcome==='short')shimmer(j.mark.x,575,a,.75);
  const x=1150+7*sin(now*2),y=563+9*sin(now*3)-(bons?19:0);
  actor('cavallet',x,y,104,false,.06*sin(now*2.7));
  if(bons)star(x-9,y-160,7+4*sin(now*7));
 }
 function front(v,t,j){
   const y=j?j.bola(t):base;
   draw('01-lip',cx-75,y-11,150,61);
   for(const i of [1,2])draw('05-copa-front',arribada-61,cotes[i]+148,122,51)
 }
 return {title:'EL PALAU DE CORALL',bg:'21-fons',goal:'ARRIBA AL PALAU!',initial:[0,0,0],sizes:[1,2,3],starts,controls,plan,draw:drawScene,front,
  party(v,t,j,a,e){
   for(let i=0;i<14;i++){
    const u=e-i*.07;if(u<0||u>2.2)continue;
    const x=1116+sin(u*3.2+i)*39-60*u,y=430-144*u;
    fade(1-ease((u-1.61)/.5),()=>{
     oval(x,y,16,16,'#e9ffff',2);glow(x,y,18,'#8effff',.46);star(x-6,y-6,5);
     if(i%3===0)goldStar(x,y,10,true)
    })
   }
  }}
};


/* Els globus de colors · la mateixa vàlvula orienta la canonada
 * i allarga el darrer tram de llançament. El segon cop és opcional. */
games[22]=()=>{
 // Un únic punt de sortida. El passador de la guia mou el peu de la molla.
 const centre=P(196,321),pista=rail([P(72,321),P(328,321)],true);
 const stops=[86,184,282].map(x=>P(x,229)),peu=h=>58+35*h;
 const piston=centre.x-22,lliure=158,omega=3.92,empenta=PI/(2*omega);
 function motor(h){
  const cursa=lliure-(piston-peu(h));
  // Conservació de l'energia de la molla fins que se separa de la canica.
  const sample=t=>{
   const a=omega*clamp(t,0,empenta),s=cursa*(1-cos(a)),v=cursa*omega*sin(a);
   return {x:centre.x+s,y:centre.y,angle:s/22,v,vx:v,vy:0,air:false}
  };
  const end=sample(empenta),inercia=roll([end,P(328,321)],end.v);
  const dur=empenta+inercia.duration;
  function trajecte(t){
   if(t<empenta)return sample(t);
   const p=inercia.sample(t-empenta);return {...p,angle:p.angle+end.angle}
  }
  return {duration:dur,sample:trajecte,end:trajecte(dur)}
 }
 const alt=[317,246,137],copY=415,moll=522,base=587;
 const xPos=[757,944],yPos=[369,263],xOut=1154;
 const passarel=rail([P(578,copY),P(765,copY)]);
 const sortides=[[P(813,369),P(901,369),P(934,408),P(1009,408)],[P(996,263),P(1043,263),P(1049,289),P(1085,289)]]
   .map(([a,b,c,d])=>cubic(a,b,c,d));
 const vies=sortides.map(p=>rail(p));
 const controls=v=>[{i:0,...stops[v[0]],r:31,axis:'x',step:98,stops,sfx:'latch',box:[42,193,279,66]},
    {i:1,x:490,y:alt[v[1]],r:29,axis:'y',step:88,stops:alt.map(y=>P(490,y))},{i:2,x:627,y:504,r:34,axis:'x',step:91}];
 function plan(v){
  const [h,n,k]=v,aire=motor(h),caiguda=arc(aire.end,fall(aire.end,copY)),a=seq(aire,caiguda);
  const x=a.end.x,cop=a.duration;
  // La inèrcia de les dues caniques empeny el mateix fuell.
  const press0=.5*a.end.v**2/720,press1=n?(copY-alt[n])*.40:0;
  const pressure=press0+press1,altura=min(moll-yPos[k],pressure);
  const height=moll-altura,win=height<=yPos[k]+.001;
  const inici=cop+.54,vx=328,dx=xPos[k]-xPos[0],temps=dx/vx;
  const f=fall({x:578+dx,y:copY,vx,vy:0},moll);
  const llança=inici+temps,p={x:578+dx,y:copY,vx,vy:0,angle:a.end.angle+dx/22};
  const vol=arc(p,f),dins=llança+f;
  const segon=dins+.11,dur2=sqrt(2*(copY-alt[n])/720),doble=segon+dur2;
  const temps0=min(press0,moll-yPos[k])/133+.37;
  const fi0=dins+.26+temps0;
  const falta=altura-min(press0,moll-yPos[k]);
  const fi=fi0+(n?falta/132+.47:0),surt=fi+.42;
  const ascens=t=>moll-min(press0,moll-yPos[k])*ease((t-dins-.26)/temps0)-falta*ease((t-fi0)/max(.1,fi-fi0));
  // La vàlvula aprofita l'excés d'aire per empènyer la canica fora de la cistella.
  const sobrant=max(0,pressure-altura),vel=sqrt((k?94:149)**2+(k?85:106)*sobrant);
  const b=roll([P(xPos[k],yPos[k]),...sortides[k]],vel);
  const r=seq(b,arc(b.end,fall(b.end,k?353:505))),hit=win?surt+r.duration:fi+.36;
  const mark=win?r.end:P(xPos[k],height);
  const copel=t=>{const u=(t-cop)/.45,d=(t-doble)/.51;
   return (22+press0*.16)*sin(PI*clamp(u))+(n?(.3*press1+20)*sin(PI*clamp(d)):0)};
  const pos=t=>{
   if(t<cop)return a.sample(t);
   if(t<inici){
    const u=ease((t-cop)/.54);
    return {x:mix(x,578,u),y:copY+copel(t),angle:a.end.angle+(578-x)*u/22}
   }
   if(t<llança)return {x:578+(t-inici)*vx,y:copY,v:vx,angle:a.end.angle+(t-inici)*vx/22};
   if(t<dins)return vol.sample(t-llança);
   if(!win||t<surt)return {x:mix(vol.end.x,xPos[k],ease((t-dins)/.15)),y:ascens(t),angle:vol.end.angle};
   if(t>hit+.23)return null;
   const z=r.sample(t-surt);
   return {...z,y:z.y+ease((t-hit)/.23)*12,angle:z.angle+vol.end.angle}
  };
  const tip=h<2&&(!h||n>0)?{...controls(v)[0],text:'ESTRENY MÉS LA MOLLA.'}
     :{...controls(v)[1],text:'PUJA LA CANICA DAURADA.'};
  const events=[[.06,'flight'],[aire.duration,'lip'],[cop,'squish'],[cop+.14,'wind'],[llança,'lip'],[dins,'basket'],[dins+.3,'flap']];
  if(n)events.push([segon,'go'],[doble,'squish'],[doble+.13,'wind']);
  if(win)events.push([surt,'unlock'],[surt+b.duration,'lip'],[hit,'bell'],[hit+.42,'flap']);
  else events.push([hit,'rim']);
  return {hit,mark,win,events,pos,pressure,sobrant,height,ascens,tip,cop,copel,segon,doble,fi,dins,surt,inici,
   outcome:win?k?'blue':'red':'low',duration:hit+1.65,text:win?'SOM DAMUNT ELS NIGULS!':'FALTA UN POC D’AIRE!',
   prize:{x:xOut,y:k?327:477,text:'TOCA EL NIU!'},trail:win?trace(r.sample,b.duration,r.duration,20):trace(vol.sample,0,f,15)}
 }
 function tub(k,on){
  const x=xPos[k],path=[[627,504],[627,568],[x,568],[x,535]];
  line('#6a3112',23,path);line('#fed862',20,path);line('#4c1b02',16,path);
  line(k?'#367eb9':'#bd3631',13,path);
  if(on>0)fade(on,()=>{line('#fff49e',10,path);withC(()=>{c.setLineDash([6,19]);c.lineDashOffset=-now*255;line('#ffffff',5,path)})})
 }
 function lift(k,x,y,actiu,u){
  const f=actiu?1:.40,sz=111*f,h=173*f;
  const d=actiu?2.3*sin(2*now+k):0;
  if(actiu&&u>0)glow(x,y-95,89,k?'#5fedff':'#ffc981',.73);
  at(x,y-6,.022*sin(now*2),()=>{
    clip(-sz/2+d,-h,sz,h*.716,()=>draw(k?'globusblau':'globus',-sz/2+d,-h,sz,h));
  });
  for(const s of [-1,1])rope([[x+s*24*f+d,y-h*.355],[x+s*42*f,y+10]]);
  draw('03-cistell',x-f*57,y-f*32,114*f,70*f);
 }
 function spring(h,t,j){
  const baseX=peu(h),handle=stops[h];
  const d=j?(1-cos(omega*min(t,empenta)))*(1-ease((t-empenta-.15)/.62)):0;
  const front=piston+(lliure+baseX-piston)*d;
  // El tirador, la seva biela i els tres topalls es mouen solidàriament.
  const bar=[[handle.x,handle.y],[baseX,277],[baseX,306]];
  rod(bar,14);
  at(0,0,0,()=>{
   shadow(3,3);
   const ends=[[59,229],[308,229]];
   line('#4f1d0b',35,ends);line('#d78322',32,ends);line('#ffeb8a',29,ends);
   line(grad(c.createLinearGradient(0,213,0,245),['#3a0c03','#743108','#bc6023','#723109']),24,ends);
   line('#431007',10,[[70,228],[297,228]]);
   for(const p of stops)pin(p.x,p.y,9);
   for(const x of [57,310])pin(x,229,4)
  });
  const point=handle.x;
  knob(point,229,31,.6*h);oval(point,229,17,17,'#68200e');
  pin(point,229,15);goldStar(point,229,13,true);

  // Les fletxes s'encenen dins la canal. La canica les tapa en sortir.
  for(let i=0;i<3;i++){
   const x=239+i*28,pts=[[x-5,309],[x+5,321],[x-5,333]];
   line('#551a0c',9,pts);
   if(i<=h){glow(x,321,25,'#fece42',.58);line('#e87d12',7,pts);line('#fff6a6',4,pts)}
   else line('#c78137',4,pts)
  }
  pistonRod(baseX,front);
  if(j&&t<.58)burst(177,321,t,.4)
 }
 function pistonRod(x,face){
  const a=x+4,b=face-10,H=321;
  const metal=grad(c.createLinearGradient(0,296,0,346),['#934107','#fff592','#ba580a','#ffd966','#83380b']);
  const cap=grad(c.createLinearGradient(0,294,0,348),['#813709','#fff9d6','#f4ac26','#a93f02','#ffba13','#7e2a04']);
  rod([[x,299],[x,343]],13);
  pin(x,299,6);pin(x,343,6);
  line('#501804',15,[[face-8,H-18],[face-8,H+18]]);
  line(cap,12,[[face-8,H-18],[face-8,H+18]]);
  line('#fff0ac',2,[[face-4,H-18],[face-4,H+18]]);
  // Dues cares de sis espires. La longitud canvia de debò amb la palanca.
  const coils=6,pitch=(b-a)/coils;
  for(let front=0;front<2;front++)for(let i=0;i<coils;i++){
   const left=a+pitch*(i+front*.5),q=front?-1:1;
   const path=[[left,H+18*q],[left+pitch*.17,H+17*q,left+pitch*.33,H-17*q,left+pitch*.5,H-18*q]];
   line('#54210b',front?6:5,path);line(front?metal:'#ae5c17',front?4:3,path);
   if(front)line('#ffffc5',1.2,[[left+pitch*.08,H-14],[left+pitch*.19,H-5]])
  }
 }
 function drawScene(v,t,j,a){
  const [h,n,k]=v,anim=j?t-j.cop:-100,compress=j?j.copel(t):0;
  const extra=j&&n?t-j.doble:-100,tot=j?t-j.dins:-100;
  const y=j?j.ascens(t):moll,alsat=clamp((moll-y)/145);
  const on=max(sin(PI*clamp(anim/1.26)),sin(PI*clamp(extra/1.17)));
  const win=j?.win&&a>0;
  // Els niguls tapen i destapen la part baixa de les illes penjants.
  for(let i=0;i<5;i++){
   const x=(i*323+12*now)%1750-205;
   fade(.62,()=>draw('nigul',x,153+(i*178)%379,182+27*i))
  }
  for(const [x,Y,w] of [[108,219,32],[266,219,26],[553,109,25]])column(x,Y,593,w);
  beam(109,340,267,557,19);beam(110,547,264,329,21);beam(430,111,561,111,18);pin(552,111,6);pin(435,111,5);
  beam(552,133,579,111,14);beam(552,111,591,111,16);pin(581,111,5);
  // Garlanda del petit aeròdrom.
  beam(71,108,71,225,12);pin(71,108,8);
  const fil=trace(u=>quad(P(71,108),P(225,181),P(437,111),u),0,1,24);
  rope(fil.map(p=>[p.x,p.y]));
  for(let i=3;i<24;i+=3){
    const p=fil[i],q=fil[i+1];
    at(p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x)+.05*sin(now*3+i),()=>{
      c.beginPath();c.moveTo(-14,-1);c.lineTo(14,-1);c.lineTo(0,27);c.closePath();
      c.fillStyle=grad(c.createLinearGradient(-14,0,13,16),i%2?['#8e200f','#fb5735','#a91b15']:['#154781','#32a4e7','#083873']);
      c.fill();c.strokeStyle='#ffcd68';c.lineWidth=1.6;c.stroke();goldStar(0,9,6,true)
    })
  }
  // Fita dels niguls de la dreta.
  const xnou=754+17*sin(now*.49),ynou=143+7*cos(now*.78);
  fade(.83,()=>{draw('nigul',xnou-91,ynou,178,61);draw('cim',xnou-53,ynou-8,106,43);actor('bandera',xnou-11,ynou-1,38,false,.03*sin(now*2))});
  draw('cim',50,557,570,88);draw('nigul',31,566,334,76);draw('nigul',298,593,327,74);
  draw('nigul',577,572,471,79);draw('nigul',914,560,317,77);
  actor('01-meli'+(win?'-riu':j&&anim>0?'-somriu':''),202,565-(win?max(0,sin(a*6))*13:0),124,true);
  pista();spring(h,t,j);
  if(j?.win&&j.sobrant>0){
   const q=clamp((t-j.surt)/.63),N=2+Math.floor(j.sobrant/21);
   if(q>0&&q<1)fade(1-q*q,()=>{
    for(let i=0;i<N;i++){
     const x=xPos[k]-15-45*q*(1+(i%3)*.52),y=yPos[k]+5+q*(i/N-.48)*74;
     oval(x,y,5+3*q,3+3*q,'#ffffdd',1.8);star(x-3,y-2,2)
    }
   })
  }
  // Comporta de l'ajudant. La canica daurada queda enganxada al darrer topall si no s'alça.
  const guiaY=alt[n];
  rod([[490,124],[490,309]],16);
  for(const p of alt){pin(490,p,9);oval(490,p,11,11,'#ffeeb8',2)}
  if(!j||!n||t<j.segon||!run()){
   rod([[465,guiaY+23],[515,guiaY+23]],8);
   orb(490,guiaY,0,131);
  }else if(t<j.doble+.84){
   const dt=t-j.segon;
   const Y=extra<0?guiaY+360*dt*dt:copY+compress;
   fade(1-ease((extra-.48)/.25),()=>orb(490,Y,dt*4,131));
  }
  if(!n)draw('04-boto',516,298,23,23);
  else draw('05-estrella',516,guiaY-11,23,23);
  // Mànega d'aire, passarel·la plegable i selector de color.
  line('#613119',22,[[558,527],[597,527],[627,504]]);line('#ffc445',15,[[558,527],[597,527],[627,504]]);
  tub(1,k?on:0);tub(0,k?0:on);
  draw('01-bellows',376,440+compress,196,131-compress);
  beam(351,copY+compress+29,580,copY+compress+29,20);
  for(const x of [381,560])pin(x,copY+compress+29,6);
  if(anim>0)burst(500,446,anim,.65);if(extra>0)burst(490,446,extra,.57);
  if(k)passarel();else{beam(583,447,623,489,13);pin(582,447,7)}
  knob(627,504,34,k?1:0);
  oval(627,504,19,19,k?'#196bd8':'#d43025');oval(620,497,6,6,'#ffffff8e');
  for(const i of [1,0]){
   const h=yPos[i],xx=xPos[i],Y=i?353:505;
   draw('nigul',xx+37,h+18,i?116:205,69);
   rope([[xx+59,h+21],[xx+97,h+95,xx+(i?129:225),h+(i?43:53)]]);
   pin(xx+54,h+29,6);
   if(i===k&&win)glow(1073,Y-11,119,'#fff688');
   vies[i]();
   const top=Y+7;
   draw('nigul',1067,top+7,189,78);
   draw('niu',xOut-75,Y-46,150,99);
   if(win&&i===k){
     const u=ease((a-.08)/.31);
     burst(xOut,Y,a,1.05);
     fade(u,()=>draw('niuet',xOut-75,Y-53,150,106))
   }
  }
  for(const i of [0,1]){
    const x=xPos[i],actiu=i===k,Y=actiu?y:moll+13;
    if(actiu&&alsat){
      fade(.83,()=>{
       const path=[[x,535],[x-24,Y+74,x,Y+28]];
       line('#6b2b1f',16,path);line('#f8ce80',12,path);
       line(k?'#59c9ee':'#f27043',8,path);
       withC(()=>{c.setLineDash([4.3,17]);c.lineDashOffset=now*84;line('#ffffef',4,path)})
      })
    }
    lift(i,x,Y,actiu,tot)
  }
 }
 function front(v,t,j){
  const x=xPos[v[2]],y=j?j.ascens(t):moll;
  if(!j||t<j.surt+.14||!j.win)draw('03-davant',x-57,y-32,114,70);
  for(const i of [0,1]){
    const Y=i?353:505;
    if(!j?.win||i!==v[2]||t<j.hit+.1)clip(xOut-75,Y+9,150,47,()=>draw('niu',xOut-75,Y-46,150,99))
  }
 }
 return {title:'ELS GLOBUS DE COLORS',goal:'ARRIBA AL NIU!',bg:'22-fons',initial:[0,0,1],sizes:[3,3,2],controls,launcher:true,starts:[centre],
  plan,draw:drawScene,front,
  touch(v,j,t,q){
   for(const [i,x] of xPos.entries()){
    if(i===v[2])continue;
    if(abs(q.x-x)<48&&q.y>433&&q.y<567)return {...controls(v)[2],direct:i}
   }
   return null
  },
  party(v,t,j,a,e){
    const x=1146-493*sin(PI*clamp(e/3.24)),y=(v[2]?341:482)-103*sin(PI*clamp(e/3.24))-14*sin(e*11);
    if(e<3.24){
      for(let i=0;i<8;i++){
        const f=clamp((e-.065*i)/3.24);
        star(1146-493*sin(PI*f),(v[2]?341:482)-104*sin(PI*f)-12*sin(f*34),6-i*.65)
      }
      fade(ease(e/.19)*(1-ease((e-2.95)/.29)),()=>actor('ocell',x,y,89+9*cos(14*e),e>1.62,.12*sin(e*7)))
    }
  }}
};


// 23. La neu frena. Una mateixa posició del trineu es pot assolir
// des d'alçades diferents compensant la pressió del raspall.
games[23]=()=>{
 const ramp=gelLliure(slope(115,142,398,335,.43,.85)),straight=rail([P(398,335),P(682,335)]);
 const track=join(ramp.points,straight.points);
 const frost=layer(752,423,()=>{
  ramp.paint();straight();
  const axis=track.map(p=>[p.x,p.y]);
  const glass=grad(c.createLinearGradient(0,304,0,367),['#003d69','#0c85b7','#83e7f7','#73e4ef','#1289c8']);
  c.lineCap='butt';
  fade(.89,()=>line(glass,56,axis));
  for(let i=0;i<8;i++){
   const off=-24+6*i;
   const stroke=section(track).map(p=>offset(p,off));
   c.lineCap='butt';
   line(i===3?'#cffcff7e':'#f0fcff45',i===2?3.5:1.55,stroke)
  }
  for(const [x,y] of [[152,211],[225,288],[319,322],[458,328],[617,350]]){
    at(x,y,-.55,()=>{line('#e0ffff66',4,[[-12,0],[12,0]]);line('#bfffff88',1,[[-4,6],[9,6]])})
  }
 });
 const sledPos=[812,919,1002],friction=[4,145,320],floor=581;
 const brushY=k=>[258,317,334][k];
 const control=P(523,148),sledY=526;
 function plan(v){
  const [h,b,l]=v,k=2-b;
  const first=ramp.ride(h),approach=roll([first.end,P(449,335)],first.end.v);
  const brush=roll([approach.end,P(600,335)],approach.end.v,friction[k]);
  const out=roll([brush.end,P(682,335)],brush.end.v);
  const stopped=brush.stopped||out.stopped;
  const start=first.duration+approach.duration;
  const seq0=seq(first,approach,brush,...(brush.stopped?[]:[out]));
  const {end}=seq0,lip=seq0.duration;
  const dx=sledPos[l],dt=fall(end,519),passing=fly(end,dt);
  const error=passing.x-dx;
  const win=!stopped&&abs(error)<=30,far=error>0;
  const airTime=stopped?0:win?dt:fall(end,floor-22);
  // Si frega l'extrem del trineu, surt rebotada cap a la neu.
  const side=far?1:-1;let rim=null;
  if(!win&&!stopped){
   const edge=dx+(far?82:-69);
   for(let z=0;z<airTime;z+=.001){
    const p=fly(end,z);
    if(hypot(p.x-edge,p.y-clamp(p.y,509,564))<=31){
      const pop={...p,vx:side*(156+abs(end.vx)*.21),vy:-172};
      rim={z,p,pop,dt:fall(pop,floor-22)};break
    }
   }
  }
  const hit=lip+(rim?rim.z+rim.dt:airTime);
  const contact=stopped?end:rim?fly(rim.pop,rim.dt):fly(end,airTime);
  const outcome=stopped?'stop':win?(l===0?'pack':l===1?'ride':'swift'):far?'long':'short';
  const text=stopped?'S’HA ATURAT!':win?'EL TRINEU LLISCA!':far?'HA ANAT MASSA ENFORA!':'S’HA QUEDAT CURTA!';
  const tip=stopped?{...control,text:'ALÇA UN POC EL RASPALL.'}:
    far&&l<2&&error>66?{x:dx,y:sledY,text:'MOU EL TRINEU A LA DRETA.'}:
    !far&&l>0&&error< -66?{x:dx,y:sledY,text:'MOU EL TRINEU A L’ESQUERRA.'}:
    !far&&h>=96?{...control,text:'ALÇA UN POC EL RASPALL.'}:
    {...ramp.starts[h],text:far?'BAIXA UN POC LA CANICA.':'PUJA UN POC LA CANICA.'};
  const events=[[first.duration,'ice']];
  if(k)events.push([start,'steam']);
  if(!stopped)events.push([lip,'lip']);if(rim)events.push([lip+rim.z,'rim']);
  events.push([hit,win?'basket':stopped?'squish':'ice']);
  if(win)events.push([hit+.3,'wind'],[hit+1.57,'clap'],[hit+1.77,'spark']);
  else if(!stopped)events.push([hit+.23,'flap']);
  // La inèrcia que encara duu la bola arrossega el trineu per la pista.
  const goal=1110;
  const sled=a=>{
   const u=clamp((a-.08)/1.52);
   const p=(1-(1-u)**2)*(1-.14*sin(PI*u));
   return {x:mix(dx,goal,p*(1-ease((a-2.34)/1.14))),y:sledY+sin(a*16)*exp(-a*3)*7}
  };
  function pos(t){
   const a=t-hit;
   if(t<lip)return seq0.sample(t);
   if(a<0)return rim&&t>lip+rim.z?fly(rim.pop,t-lip-rim.z):fly(end,t-lip);
   if(stopped)return contact;
   if(!win)return a<.17?{...contact,y:contact.y+26*ease(a/.17),r:22*(1-ease(a/.17))}:null;
   const z=sled(a);
   return a>2.26?null:{x:z.x+error*(1-ease(a/.3)),y:z.y-6-10*abs(sin(a*14))*exp(-a*3)-134*ease((a-1.6)/.66),r:22*(1-ease((a-2)/.26)),angle:contact.angle+4*ease(a/.28),air:true}
  }
  return {hit,win,outcome,duration:hit+(stopped?1.27:win?3.58:1.79),pos,tip,text,events,mark:contact,
   rim,sled,start,contact,passing,stopped,far,lip,trail:stopped?trace(seq0.sample,start,hit,8):trace(pos,lip,hit,17),
   prize:win?{x:1127,y:388,text:'TOCA EL CONILLET!',r:66}:null}
 }
 function snow(x,y,w){actor('neu',x,y,w)}
 function flakes(){
  for(let i=0;i<85;i++){
   const x=(i*173+sin(now+i)*23+1300)%1280,y=(i*137+(now*(17+i%18)))%725;
   oval(x,y,1+i%3,.9+i%3,'#f9ffffa8');
   if(i%13===0)star(x,y,5+2*cos(i+now))
  }
 }
 function drift(x,y,a,s=1){
  if(a<0||a>1.3)return;
  fade(1-ease((a-.28)/.88),()=>{
   for(let i=0;i<34;i++){
    const u=a*(i%3*.24+.87);
    const dx=sin(i*4.68)*135*u,dy=(158+14*(i%14))*u-264*u*u;
    if(dy<-9)continue;
    const r=(2+i%8)*(1-u*.48)*s;
    if(r>0){oval(x+dx*s,y-dy*s,r,r,'#76bcdcc2');oval(x+dx*s,y-dy*s-1,r*.97,r*.93,'#fff')}
   }
  })
 }
 function drawSled(p){
  const x=p.x,y=p.y;
  oval(x+6,585,95,11,'#1269a450');
  draw('trineu',x-82,y-28,185,87.1);
 }
 function drawGame(v,t,j,a){
  const [h,b,l]=v,k=2-b;
  const done=!!j?.win&&a>0;
  const z=done?j.sled(a):P(sledPos[l],sledY);
  draw('avet',5,245,163,312);
  draw('avet',73,353,115,209);
  draw('avet',1008,155,122,226);draw('avet',1147,104,121,265);
  snow(1100,432,301);
  draw('iglu',956,179,217,161);
  const party=done?ease((a-1.42)/.55):0;
  const hop=done?sin(PI*clamp((a-1.44)/.91)):max(0,sin(now*1.72))*.034;
  actor('conill',1127,400-hop*53,111+party*6,false,.043*sin(now*2));
  if(done&&a>1.46)burst(1111,357,a-1.46,1.22);
  for(const [x,y] of [[120,148],[338,343],[665,342]]){
   column(x,y,572,32);snow(x,591,113)
  }
  beam(120,352,337,540,19);beam(337,350,120,548,17);
  beam(338,540,663,355,18);beam(338,356,663,543,18);
  for(const x of [120,338,665])pin(x,550,6);
  snow(193,608,260);
  actor('ninot',224,563,130,false,!j?.win&&j&&a>0?.116*sin(a*8)*exp(-a):0);
  // Guia vertical, cremallera i raspall amb acció visible a les cerres.
  const f=j&&k?clamp((t-j.start)/.09)*(1-ease((t-j.lip)/.41)):0;
  const y=brushY(k),x=523;
  column(415,138,319,17);column(632,138,320,17);
  beam(412,140,634,140,24);pin(414,140,7);pin(631,140,7);
  rod([[x,147],[x,y-48]],13);
  for(let i=0;i<5;i++)rod([[x-12,158+i*10],[x+11,158+i*10]],3);
  c.drawImage(frost,0,0,752,423);
  for(const [x,y] of [[179,259],[305,318],[379,351],[645,321]])star(x,y,5+3*sin(now*2+x));
  at(523,y,.032*f*sin(t*59),()=>{draw('raspall',-82,-90,164,90)});
  knob(control.x,control.y,32,k*1.5);
  if(f>0)drift(545,352,t-j.start,.35);
  for(let i=0;i<3;i++){
   const x=sledPos[i],active=i===l;
   if(active&&!done)glow(x,591,37,'#ffde6e',.87);
   oval(x,592,13,4,'#0e5e9d8b',3);oval(x,592,10,3,'#fffbea',2)
  }
  if(done){
   for(let i=1;i<=5;i++){let p=j.sled(max(0,a-.06*i));star(p.x-70-i*8,p.y+45-4*i,6*sin(PI*clamp(a/1.82)))}
   if(a>2.18)actor('regals',1204,415,88*ease((a-2.18)/.5))
  }
  drawSled(z);
  if(j?.rim)burst(j.rim.p.x,j.rim.p.y,t-j.lip-j.rim.z,.64);
  flakes();
 }
 return {
  title:'EL TALLER DE LA NEU',bg:'23-fons',goal:'FES LLISCAR EL TRINEU!',
  initial:[100,2,0],sizes:[101,3,3],free:true,starts:ramp.starts,
  controls:v=>[{i:1,...control,r:33,axis:'y',step:63,box:[431,167,173,170],sfx:'ice'},
   {i:2,x:sledPos[v[2]],y:sledY+15,r:36,axis:'x',step:94,stops:sledPos.map(x=>P(x,591)),box:[sledPos[v[2]]-86,492,180,99],sfx:'wood'}],
  plan,draw:drawGame,
  front(v,t,j,a){
   if(!j||a<0)return;
   if(j.stopped){drift(j.contact.x,346,a,.51);return}
   if(j.win){
    const p=j.sled(a);
    clip(p.x-90,p.y+5,200,76,()=>drawSled(p));burst(p.x,516,a,.62);
    drift(p.x-86,562,a-.2,.48)
   }else{
    drift(j.contact.x,floor,a);
    const u=clamp((a-.15)/1.49);
    if(u>0&&u<1)fade(sin(u*PI)**.4,()=>actor('pit-roig',j.contact.x-140*u,537-158*sin(PI*u),77,false,-.32*sin(TAU*u)));
   }
  },
  party(v,t,j,a,e){
   burst(1118,370,e,1.24);
   for(let i=0;i<3;i++){
    const u=(e-.25*i)/2;
    if(u>0&&u<1)fade(sin(u*PI)**.42,()=>actor('pit-roig',1148-700*u,371-149*sin(PI*u)+23*sin(u*15+i),80-i*10,false,-.19*sin(TAU*u)))
   }
  }
 }
};


const elapsed=()=>shot?now-begin:0, since=()=>shot?elapsed()-shot.hit:-100;
const visibleV=()=>phase==='result'&&shot?.next||v;
const near=(p,q)=>hypot(q.x-p.x,q.y-p.y);
const startAt=h=>g.starts[g.launcher?0:h],startP=()=>startAt(v[0]);
const fixed=u=>g.launcher||g.starts.length===1||g.locked?.(u);
const complete=()=>phase==='result'&&shot?.win;
let played=-1,sound=Circuit.so,clock=0,ready=false;
function controlRing(o,n=v[o.i]){
 const {x,y,r=30,axis='y',i}=o;
 touchRing(x,y,r);
 for(const d of [-1,1]){
  if(n+d<0||n+d>=g.sizes[i])continue;
  const z=r+8+1.5*sin(now*4);
  at(x,y,(axis==='x'?PI/2:0)+(d===-1?PI:0),()=>{
    const k=[[-8,-z],[0,-z-7],[8,-z]];
    line('#572210',5.7,k);line('#fff7d5',3.3,k)
  })
 }
}
function drawBall(h){
 const list=g.starts;
 let p=startAt(h);
 if(list.line&&drag?.active&&drag.id==='ball'&&drag.s!=null)p=list.line(drag.s);
 else if(motion&&list.line){
   const f=ease((now-motion.t)/.15);
   p=list.line(mix(motion.from,list.params[h],f));
   if(f>=1)motion=null
 }
 if(g.free&&!drag&&!hint&&shots===0){
   const f=.5+.4*sin(now*2.7),d=list[Math.round(f*(list.length-1))];
   if(near(p,d)>36){glow(d.x,d.y,16,'#edfaff',.65);star(d.x,d.y,8)}
   for(let i=0;i<list.length;i+=6){const z=list[i];if(near(z,p)>34)oval(z.x,z.y,2.4,2.4,'#fefaffbc')}
 }
 if(!g.free&&!fixed(visibleV()))for(const q of g.starts){
  if(near(p,q)<26)continue;
  oval(q.x,q.y,21,21,'#39160caa',4);oval(q.x,q.y,21,21,'#fff9df',2.9);
  oval(q.x,q.y,18,18,'#fff5cd24');glow(q.x,q.y,11,'#fffddb',.52);oval(q.x,q.y,3.8,3.8,'#fffef7')
 }
 if(!drag&&shots===0)light(p.x,p.y,24,24,'#fff',.45+.32*cos(now*3.5));
 ball(p.x,p.y,0,22,true)
}
function render(){
 if(!g)return;
 const t=elapsed(),a=since(),live=drag?.active?drag.v:v,j=drag?.active?null:shot;
 draw(g.bg,0,0,1280,720);
 withC(()=>g.draw(live,j?t:0,j,j?a:-100));
 const pass=run()?prev:shot||prev;
 if(pass?.trail?.length){
  const show=run() ? (pass!==shot&&!pass.win ? .25 : 0) : hint?.step===1 ? .96 : .63*(1-ease((now-pass.finished-3)/2));
  fade(show,()=>{for(const p of pass.trail)oval(p.x,p.y,2.4,2.4,run()?'#9ffdea':'#fffad1')})
 }
 if(run()){
  const b=shot.pos(t);
  if(b&&!b.hide){
   if(b.air&&b.y<620)for(let k=1;k<=5;k++){
    const p=shot.pos(max(0,t-.021*k));
    if(p&&near(b,p)>23&&near(b,p)<140)fade(.56-.075*k,()=>{glow(p.x,p.y,12,'#fff485');oval(p.x,p.y,7-k,7-k,'#ffec92')});
   }
   ball(b.x,b.y,b.angle||0,b.r??22)
  }
 }
 if(g.front)withC(()=>g.front(live,j?t:0,j,j?a:-100));
 if(!run()){
  const u=drag?.active?live:visibleV();
  drawBall(u[0]);
  for(const o of g.controls(u))controlRing(o,u[o.i]);
  if(j?.win&&j.prize){
    const q=j.prize;
    if(now-again>2.7){star(q.x-29,q.y-27,7+2*sin(now*4));star(q.x+30,q.y+19,7-3*sin(now*4))}
    if(again>=0&&g.party)withC(()=>g.party(v,t,j,a,now-again))
  }
 }
 if(drag?.active&&drag.id==='part'&&!drag.remove){
  const d=drag,[x,y,w,h]=d.slot;
  fade(.8,()=>withC(()=>{c.strokeStyle='#ffeca7';c.lineWidth=3;c.setLineDash([12,9]);c.strokeRect(x,y,w,h)}));
  if(!inBox(d.here,d.slot)) {
   const s=stage.width/1280;
   fade(.92,()=>{shadow(4,4);c.drawImage(stage,(d.x-d.w/2)*s,(d.y-d.h/2)*s,d.w*s,d.h*s,d.here.x-d.w/2,d.here.y-d.h/2,d.w,d.h)})
  }
 }
 if(hint&&!drag?.active)light(hint.x,hint.y,hint.radius||38,hint.radius||38)
}
function info(){
 const u=g?visibleV():[],j=shot;
 return {id,phase,v,active:u,starts:g?.starts,controls:g?.controls(u),bank:g?.bank?.(u),sizes:g?.sizes,initial:g?.initial,goal:g?.goal,launcher:!!g?.launcher,free:!!g?.free,shots,encores,sound,hint:hint?.step??0,hintText:hint?.text,
   time:elapsed(),duration:j?.duration,hit:j?.hit,win:!!j?.win,outcome:j?.outcome,mark:j?.mark,prize:j?.prize,ball:g?(run()?j.pos(elapsed()):startAt(u[0])):null}
}
window.report=info;
function ui(){
 const won=complete();
 $('hint').disabled=run();$('retry').hidden=phase!=='result'||!!shot?.next;
 $('all').hidden=run()||!shots||!!won;
 Circuit.final(!!won);
 $('retry-label').textContent=won?'REPETIR':'TORNA-HI';
 $('hint').setAttribute('aria-pressed',!!hint);
 const txt=hint?.text||(phase==='result'&&shot?(shot.prize&&shot.win&&again<0?shot.prize.text:shot.text):g.goal);
 $('mission-text').textContent=txt;$('mission-text').classList.toggle('compact',txt.length>28)
}
function clearShot(){
 if(shot&&phase==='result')prev=shot;
 shot=hint=drag=motion=null;again=-100;phase='ready';Sons.roll(0);
}
function pick(n){
 clearShot();id=n;g=n?games[n]():null;shots=encores=0;prev=null;v=g?g.initial.slice():[];clock=0;
 ui();render()
}
function launch(){
 v=visibleV().slice();clearShot();shot=g.plan(v);phase='playing';begin=now;played=-1;shots++;sfx('go');ui();
}
function tick(){
 if(!run())return;
 const t=elapsed(),p=shot.pos(t);
 Sons.roll(p&&!p.air?p.v||0:0);
 for(const [tm,k] of shot.events||[])if(played<tm&&tm<=t)sfx(k);
 if(t>=shot.duration){phase='result';shot.finished=now;Sons.roll(0);ui()}
 played=t
}
function showHint(){
 if(run()||!g)return;
 if(hint?.step===2)hint=null;
 else if(shot?.caught&&shot?.next)hint={...shot.tip,step:2};
 else if(shot?.win&&shot.prize)hint={...shot.prize,step:2,radius:55};
 else if(shot&&!shot.win&&!hint&&shot.mark)hint={x:clamp(shot.mark.x,33,1247),y:clamp(shot.mark.y,100,614),text:'MIRA ON HA ARRIBAT!',step:1};
 else if(shot&&!shot.win&&shot.tip)hint={...shot.tip,step:2};
 else hint={...startAt(visibleV()[0]),text:g.free?'ARROSSEGA LA CANICA I TOCA-LA!':[18,20,22].includes(id)?'TOCA LA CANICA LILA!':'TOCA LA CANICA!',step:2};
 sfx('hint');ui()
}


const onBoard=q=>q.x>=0&&q.x<=1280&&q.y>=0&&q.y<=720;
const inBox=({x,y},b)=>!!b&&x>=b[0]&&y>=b[1]&&x<=b[0]+b[2]&&y<=b[1]+b[3];
function point(e){
 const b=stage.getBoundingClientRect();return P((e.clientX-b.x)*1280/b.width,(e.clientY-b.y)*720/b.height)
}
function target(q){
 if(!g||run())return null;
 const u=visibleV(),cs=g.controls(u),dist=o=>near(o,q);
 const base=startAt(u[0]);
 if(dist(base)<=(g.free?31:42))return {id:'ball',n:u[0]};
 if(!fixed(u)){
   const nearest=g.starts.reduce((a,p,i)=>dist(p)<dist(g.starts[a])?i:a,0);
   if(dist(g.starts[nearest])<=42)return {id:'ball',n:nearest}
 }
 if(shot?.win&&shot.prize&&dist(shot.prize)<(shot.prize.r||56))return {id:'prize'};
 if(g.touch){
   const f=g.touch(u,shot,elapsed(),q);if(f)return {...f,id:'control'}
 }
 const part=(g.bank?.(u)||[]).find(p=>abs(q.x-p.x)<p.w/2&&abs(q.y-p.y)<p.h/2);
 if(part)return {...part,id:'part'};
 for(const o of cs)if(o.stops){
   const spot=o.stops.map((p,n)=>({...p,n})).sort((a,b)=>dist(a)-dist(b))[0];
   if(spot.n!==u[o.i]&&dist(spot)<=31&&dist(spot)<dist(o))return {...o,id:'control',direct:spot.n};
 }
 const close=cs.slice().sort((a,b)=>dist(a)-dist(b)).find(o=>dist(o)<max(46,(o.r||30)+22));
 if(close)return {...close,id:'control'};
 const slot=(g.bank?.(u)||[]).find(p=>inBox(q,p.slot));
 if(slot&&u[slot.i]!==0)return {...slot,id:'part',n:0,remove:true};
 const which=cs.find(o=>inBox(q,o.box));
 if(which)return {...which,id:'control',extended:true};
 return null
}
function drop(){drag=null;stage.style.cursor=''}
function valAt(d,q){
 const u=visibleV(),i=d.i,n=u[i],delta=d.axis==='x'?q.x-d.q.x:d.q.y-q.y;
 if(d.stops&&d.stops.length===g.sizes[i]){
   const spots=d.stops.map((p,j)=>({...p,j})).sort((a,b)=>near(a,q)-near(b,q));
   if(near(spots[0],q)<=max((d.step||70)*.7,48))return spots[0].j;
 }
 return clamp(n+Math.round(delta/(d.step||70)),0,g.sizes[i]-1)
}
function updateDrag(d,q){
 d.active=d.active||near(d.q,q)>12;
 if(!d.active)return;
 d.v=visibleV().slice();d.here=q;
 if(d.id==='ball'){
   if(fixed(d.v))return;
   let n=0;for(let i=1;i<g.starts.length;i++)if(near(g.starts[n],q)>near(g.starts[i],q))n=i;
   if(near(g.starts[n],q)<92)d.v[0]=n;
   if(g.starts.line){
    let best=Infinity,chosen=0;
    for(let i=0;i<=120;i++){
     const s=i/120*g.starts.params[0],dist=near(g.starts.line(s),q);
     if(dist<best){best=dist;chosen=s}
    }
    d.s=chosen
   }
 }else if(d.id==='control')d.v[d.i]=valAt(d,q);
 else if(d.id==='part'&&inBox(q,d.slot))d.v[d.i]=d.n;
 stage.style.cursor='grabbing'
}
function change(i,n,from){
 const u=visibleV().slice();
 if(i===0&&fixed(u)&&!g.launcher)return;
 if(i===0&&g.starts.params&&from==null)from=g.starts.params[u[0]];
 if(n===u[i])return;
 clearShot();u[i]=n;v=u;
 if(i===0&&from!=null)motion={t:now,from};
 ui();
 sfx(!i&&!g.launcher?'height':g.controls(v).find(o=>o.i===i)?.sfx||(i===1?'wedge':'rope'));
}
stage.oncontextmenu=e=>e.preventDefault();
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||drag||!ready)return;
 const q=point(e),o=target(q);if(!o)return;
 e.preventDefault();Sons.open();stage.setPointerCapture(e.pointerId);
 drag={...o,q,pointer:e.pointerId,v:visibleV().slice(),active:false}
});
stage.addEventListener('pointermove',e=>{
 const q=point(e);
 if(!drag){stage.style.cursor=target(q)?'pointer':'';return}
 if(e.pointerId===drag.pointer)updateDrag(drag,q)
});
stage.addEventListener('pointerup',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 const d=drag,q=point(e);
 updateDrag(d,q);drop();
 if(!g||run()||!onBoard(q))return;
 const u=visibleV(),n=u[d.i];
 if(d.active){
  if(d.id==='ball'&&!fixed(d.v)&&near(g.starts[d.v[0]],q)<78)change(0,d.v[0],d.s);
  else if(d.id==='control'&&abs(d.axis==='x'?q.y-d.q.y:q.x-d.q.x)<126)change(d.i,d.v[d.i]);
  else if(d.id==='part'&&(inBox(q,d.slot)||d.remove))change(d.i,d.n);
  return
 }
 if(d.id==='ball'){if(d.n===u[0])launch();else change(0,d.n)}
 else if(d.id==='prize'){
  if(now-again>1.3){again=now;encores++;hint=null;sfx('spark');ui()}
 }else if(d.id==='part')change(d.i,d.n);
 else if(d.id==='control'){
  if(d.direct!==undefined){change(d.i,d.direct);return}
  const dx=q.x-d.x,dy=d.y-q.y,delta=d.axis==='x'?dx:dy,side=d.axis==='x'?dy:dx,r=d.r||30;
  const arrow=!d.extended&&abs(side)<26&&abs(delta)>r*.75&&abs(delta)<r+24;
  let next=n+Math.sign(delta);
  if(!arrow||next<0||next>=g.sizes[d.i])next=(n+1)%g.sizes[d.i];
  change(d.i,next)
 }
});
for(const event of ['pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{if(drag?.pointer===e.pointerId)drop()});
// En acabar un arrossegament, Chromium a vegades envia el contacte
// següent complet però omet el clic de compatibilitat. Un toc, una acció.
function bindButton(b,fn){
 // Evitem el clic de compatibilitat abans de retirar el document.
 b.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
 let id=null,fromTouch=false;
 const act=()=>{if(ready&&!drag&&!b.disabled){Sons.open();fn()}};
 b.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   fromTouch=e.pointerType==='touch'||e.pointerType==='pen';
   id=fromTouch&&!drag&&!b.disabled?e.pointerId:null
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
button('hint',showHint);
function switchGame(n){Sons.pause(true);pick(n);Sons.pause(false);sfx('pick')}
button('retry',()=>{if(complete())switchGame(id);else if(g&&phase==='result'&&!shot.next)launch()});
button('next',()=>{if(complete())Circuit.surt(true)});
button('all',()=>{if(!run()&&g)switchGame(id)});
button('back',()=>Circuit.surt());
button('sound',()=>{sound=!sound;Circuit.soActiu(sound);if(sound)sfx('wood')});
function frame(stamp){
 if(!document.hidden&&!Circuit.aturat&&g){
  if(clock)now+=clamp((stamp-clock)/1000,0,.12);
  tick();render()
 }
 clock=stamp;requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{clock=0;drop();Sons.pause(document.hidden||Circuit.aturat)});
window.addEventListener('blur',drop);window.addEventListener('resize',drop);
document.addEventListener('keydown',e=>{
 if(e.repeat||!g||drag||!ready)return;
 if(e.key==='Escape'){Circuit.surt();return}
 if(run()||!g)return;
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){Sons.open();change(0,clamp(visibleV()[0]+(e.key==='ArrowUp'?1:-1),0,g.sizes[0]-1))}
 if(e.key===' '&&document.activeElement?.tagName!=='BUTTON'){Sons.open();e.preventDefault();launch()}
});
Circuit.taller(()=>complete()&&!drag,()=>{clock=0;drop()});
pick(Circuit.id);ready=true;Circuit.punt();requestAnimationFrame(frame);
})().catch(Circuit.error);
}
