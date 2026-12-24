// La llum d'en Rosset. Només s'activa des de COMENCEM!
(()=>{
'use strict';
const originalDuration=2.24,flightDuration=3.5;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,hypot,min,max,floor,sqrt,PI,exp}=Math,tau=2*PI;
const clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,S=t=>t*t*(3-2*t);
const norm=(a,b,t)=>clamp((t-a)/(b-a)),smooth=(a,b,t)=>S(norm(a,b,t));
const peak=(a,b,c,t)=>smooth(a,b,t)*(1-smooth(b,c,t));
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function seeded(start){return ()=>((start=(Math.imul(start,1664525)+1013904223)>>>0)/4294967296)}
// El botó respon al moment. El ritme canvia suaument quan la llum arriba al medalló.
// Conservam les corbes, la boira i els centelleigs en el mateix temps visual.
function flightClock(seconds){
 const t0=.20, t1=.60, mid=(t0+t1)/2;
 const speed=(originalDuration-mid)/(flightDuration-mid);
 if(seconds<=t0)return seconds;
 if(seconds>=t1)return mid+(seconds-mid)*speed;
 const u=(seconds-t0)/(t1-t0);
 return seconds-(1-speed)*(t1-t0)*u*u*u*(1-.5*u);
}

function painter(){
const fx=layer(1,1),ctx=fx.getContext('2d');
const R=seeded(549681);
let W,H,k,sw,sh,A,B,M,F,bg;
const rel=(box,x,y)=>[box.x+x*box.k,box.y+y*box.k];
function resize(w,h){
 const d=min(devicePixelRatio||1,1536/w,1080/h,sqrt(1350000/(w*h)));
 sw=Math.round(w*d);sh=Math.round(h*d);
 W=1672;H=W*h/w;k=sw/W;
 if(fx.width!==sw||fx.height!==sh){
  fx.width=sw;fx.height=sh;
 }
 let aw=min(H*16/9,max(W,min(H*1.5,W*1.125))),ah=aw/1.5;
 A={w:aw,h:ah,x:(W-aw)*.5,y:(H-ah)*(W/H>=1.5?.62:.5),k:aw/1920};
 const b=min(W/1672,H/941);
 B={w:1672*b,h:941*b,x:(W-1672*b)/2,y:(H-941*b)/2,k:b};
 M=rel(A,686,852);F=rel(B,131,667);
 ctx.setTransform(k,0,0,sh/H,0,0);
 bg=ctx.createRadialGradient(W/2,.35*H,0,W/2,.35*H,W*.74);
 bg.addColorStop(0,'#47356b');bg.addColorStop(1,'#171129');
}
// Very small pre-rendered lenses of light. All positions below use the original art coordinates.
function lens(inner,mid,outer,soft=false){
 const a=layer(144,144),c=a.getContext('2d'),g=c.createRadialGradient(72,72,0,72,72,72);
 g.addColorStop(0,inner);g.addColorStop(soft ? .42 : .13,mid);g.addColorStop(soft ? .68 : .49,outer);
 g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,144,144);return a;
}
const honey=lens('#fff8c7','#ffbb48bd','#f1691935'), blush=lens('#ffd18c','#ff846270','#be306731'),
 ivory=lens('#fffffa','#fffbd6cf','#ffc76836'),lensWarm=lens('#fff9dcaa','#ffcd88bd','#fc8d3955',true),
 lensPink=lens('#ffcab0bc','#ff998198','#d95f8f45',true);
function light(x,y,r,a,src=honey){
 if(a<.003||r<=0)return;ctx.globalAlpha=min(1,a);ctx.drawImage(src,x-r,y-r,2*r,2*r)
}
function diamond(x,y,r,a,angle=0,s=1,color='#fff9c4'){
 if(r<.1||a<.01)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r*s);ctx.globalAlpha=min(1,a);ctx.fillStyle=color;
 ctx.beginPath();ctx.moveTo(0,-1);
 ctx.bezierCurveTo(.075,-.12,.11,-.08,1,0);ctx.bezierCurveTo(.11,.08,.075,.12,0,1);
 ctx.bezierCurveTo(-.075,.12,-.11,.08,-1,0);ctx.bezierCurveTo(-.11,-.08,-.075,-.12,0,-1);
 ctx.fill();ctx.restore()
}
function jewel(x,y,r,a,rotation=0){
 if(a<.002)return;
 light(x,y,r*3.3,a*.68,blush);light(x,y,r*1.66,a*.92);light(x,y,r*.79,a,ivory);
 diamond(x,y,r*.62,a*.94,rotation+PI/4,1,'#ffd262');
 diamond(x,y,r,a,rotation,1.08,'#fff7c0');diamond(x,y,r*.77,a,rotation,1.05,'#ffffff');
 ctx.globalAlpha=1;
}
function shine(x,y,r,a,ang=0){
 if(a<=.001)return;
 light(x,y,4.2*r,.54*a);light(x,y,1.3*r,.66*a,ivory);
 diamond(x,y,r*2.2,a*.58,ang,.07,'#ffb341');jewel(x,y,r,a,ang)
}
function bezier(p,q,r,s,u){
 const a=1-u,b=a*a,d=u*u;
 return [p[0]*b*a+3*q[0]*u*b+3*r[0]*d*a+s[0]*u*d,p[1]*b*a+3*q[1]*u*b+3*r[1]*d*a+s[1]*u*d]
}
// A moving bank of evening mist hides the change between the two painted viewpoints.
// Cache the field, then move the light through it at lower resolution than the paintings.
function mist(){
 const nx=386,ny=238,sz=nx*ny;
 const veil=layer(nx,ny),v=veil.getContext('2d'),image=v.createImageData(nx,ny);
 const mask=layer(nx,ny),m=mask.getContext('2d'),alpha=m.createImageData(nx,ny);
 const grain=Float32Array.from({length:65536},R);
 function N(x,y){
  let a=floor(x),b=floor(y),u=S(x-a),w=S(y-b),i=(b*256+a)&65535;
  return mix(mix(grain[i],grain[(i+1)&65535],u),mix(grain[(i+256)&65535],grain[(i+257)&65535],u),w)
 }
 function fbm(x,y){
  let z=0.0,amp=.53;
  for(let j=0;j<6;j++){
   z+=amp*(N(x,y)-.5);
   const a=x; x=1.68*x+1.23*y+25;y=1.68*y-1.23*a+33;amp*=.53
  }
  return z
 }
 const offset=new Float32Array(sz),rough=new Float32Array(sz),tint=new Float32Array(sz);
 for(let i=0;i<sz;i++){
  const x=(i%nx)/nx,y=floor(i/nx)/ny;
  const u=x*3.1,v=y*2.7;
  const d=fbm(u+50,v+4),z=fbm(1.7*u+2*d+11,1.76*v+1.05*d+13);
  const a=fbm(3*u+2.7*z,2.95*v+d+24);
  offset[i]=.15+.68*(1-x)-.14*(y-.52)-.072*sin(5.5*y-.6+3*x)+.155*d+.102*z+.041*a;
  rough[i]=z*.19+.08*a;
  tint[i]=clamp(.47+1.05*d+1.26*z+.5*a+.11*sin(y*13+2*x));
 }
 // Violet shade, rose-gold backlight, then transparent warm daylight.
 const palette=new Uint8ClampedArray(1024*64*4);
 for(let i=0;i<1024;i++){
  const d=(i/1023-.5)*.8;
  for(let j=0;j<64;j++){
   let l=j/63,p=4*(i*64+j);
   let bright=exp(-((d-.047+.031*l)**2)/.0052),
       highlight=exp(-((d-.015)**2)/.00040),
       sun=smooth(-.11,.115,d);
   palette[p]=90+l*71+sun*75+bright*121+highlight*19;
   palette[p+1]=39+l*49+sun*64+bright*(86+63*l)+highlight*32;
   palette[p+2]=123+l*45+sun*16+bright*17+highlight*38;
   palette[p+3]=255*smooth(-.24-l*.08,-.028,d)*(1-smooth(.039,.18+.12*l,d));
  }
 }
 return u=>{
  const z=mix(-.29,1.30,u),C=image.data,D=alpha.data;
  for(let i=0,p=0;i<sz;i++,p+=4){
   let d=z-offset[i]+rough[i]*(u-.5);
   if(d<-.39){D[p+3]=255;C[p+3]=0;continue}
   if(d>.34){D[p+3]=0;C[p+3]=0;continue}
   D[p+3]=255*(1-smooth(-.027,.023,d));
   let a=4*((((d+.4)*1278)|0)*64+((tint[i]*63)|0));
   C[p]=palette[a];C[p+1]=palette[a+1];C[p+2]=palette[a+2];C[p+3]=palette[a+3]
  }
  m.putImageData(alpha,0,0);v.putImageData(image,0,0);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(mask,0,0,W,H);
  ctx.globalCompositeOperation='source-over';ctx.drawImage(veil,0,0,W,H);
 }
}
const clouds=mist();
const embers=Array.from({length:195},(_,j)=>({
 r:R(),y:R(),a:R(),b:R(),t:R(),phi:R()*tau,near:j<24
}));
function wind(t){
 const b=norm(.575,1.70,t),scatter=sin(PI*b);
 if(b<=0||b>=1)return;
 for(const p of embers){
  const u=norm(-.12+p.t*.21,.80+.32*p.t,b);
  if(u<=0||u>=1)continue;
  const d=(1.34-1.70*u+.25*(p.r-.5));
  const y=p.y+.15*sin(u*3.7+p.phi)-.15*u;
  const x=d-.09*sin(y*5.7+d*3)+(p.a-.5)*.17;
  const r=p.near?16+62*p.r:1.04+4*p.a**3;
  const a=sin(PI*u)**1.17*(.62+.38*cos(p.phi+12*t))*scatter;
  if(x<-.06||x>1.06||y<-.1||y>1.1)continue;
  if(p.near)light(x*W,y*H,r,a*.35,p.b>.64?lensPink:lensWarm);
  else{
   light(x*W,y*H,3.8*r,a*.74);
   if(p.r>.73)diamond(x*W,y*H,r*2.5,a,.3*t+p.phi);
   else{ctx.globalAlpha=a;ctx.fillStyle='#ffedb9';ctx.beginPath();ctx.arc(x*W,y*H,r*.69,0,tau);ctx.fill()}
  }
 }
 ctx.globalAlpha=1
}
function buttonPoint(u,side){
 const a=clamp(u)*(344+56*PI);
 let x,y;
 if(a<28*PI){x=1218+56*cos(a/56);y=799+side*56*sin(a/56)}
 else if(a<28*PI+344){x=1218-(a-28*PI);y=799+side*56}
 else{const q=(a-28*PI-344)/56;x=874-56*sin(q);y=799+side*56*cos(q)}
 return rel(A,x,y)
}
function button(t){
 if(t>.80)return;
 const e=peak(-.04,.086,.34,t),m=smooth(.005,.296,t);
 const [x,y]=rel(A,1209,798);
 light(x,y,120,.44*e);diamond(x,y,50,.6*e,0,.086);
 const [bx,by]=rel(A,1045,799);
 ctx.save();ctx.translate(bx,by);ctx.scale(A.k,A.k);
 ctx.globalAlpha=.115*e;ctx.fillStyle='#ffe28e';ctx.beginPath();ctx.roundRect(-231,-59,462,118,59);ctx.fill();ctx.restore();
 for(const side of [-1,1]){
  const dim=1-smooth(.21,.38,t);
  if(dim<=0)break;
  for(let i=22;i>=0;i--){
   let u=m-i*.016;
   if(u<0)continue;
   const [x,y]=buttonPoint(u,side),z=(1-i/23)*dim;
   light(x,y,22,z*.21);light(x,y,5,z*.66,ivory);
   if(!i){light(x,y,48,z*.7);diamond(x,y,20,z,.12)}
  }
 }
 const left=buttonPoint(1,1);
 if(t>.195&&t<.51){
  const u=smooth(.195,.396,t),v=1-smooth(.345,.5,t);
  for(let j=19;j>=0;j--){
   const f=u-j/32;if(f<0)continue;
   const [x,y]=bezier(left,[left[0]-24,left[1]],[M[0]+45,M[1]+4],M,f);
   light(x,y,16,(1-j/20)*.4*v);
   if(j===0)jewel(x,y,16,v)
  }
 }
 shine(...M,39,.84*peak(.266,.424,.723,t),-.13+.25*smooth(.28,.65,t));
 ctx.globalAlpha=1
}
const takeoff=.403,land=1.859;
function pos(t){
 const s=norm(takeoff,land,t);
 let u=.24*s+.76*S(s);
 const P=(x,y)=>[x*W,y*H],a=P(.511,.46),b=P(.153,.326);
 if(u<.314)return bezier(M,[M[0]+53,M[1]+13],P(.566,.64),a,u/.314);
 if(u<.73)return bezier(a,P(.438,.221),P(.284,.232),b,(u-.314)/.416);
 return bezier(b,P(.068,.387),[F[0]-67,F[1]-69],F,(u-.73)/.27)
}
const dust=Array.from({length:238},(_,i)=>({time:takeoff+(land-takeoff)*(i+R())/238,delay:R()*.075,life:.17+R()*.38,
 phi:tau*R(),wind:R()*65,size:1.6+R()**3*6,f:R(),g:R()}));
function stardust(t){
 for(const p of dust){
  const u=(t-p.time-p.delay)/p.life;
  if(u<0||u>=1)continue;
  const [x0,y0]=pos(p.time),d=8+p.wind*(1-(1-u)**1.7);
  const x=x0+cos(p.phi)*d+6*sin(8*u+p.phi)-11*u,y=y0+sin(p.phi)*d+32*u*u;
  const a=(1-u)**1.6*(.68+.32*sin(13*u+tau*p.g)),s=p.size*(.48+a);
  light(x,y,s*3.1,.84*a,honey);
  if(p.f<.48)diamond(x,y,s*1.35,a,p.g+1.23*u);
  else{
   ctx.globalAlpha=.88*a;ctx.fillStyle=p.f>.72?'#fffccd':'#ffc566';
   ctx.beginPath();ctx.arc(x,y,s*.51,0,tau);ctx.fill()
  }
 }
 ctx.globalAlpha=1
}
function comet(t){
 if(t<=takeoff||t>land+.385)return;
 const head=min(land,t),u=norm(takeoff,land,t);
 const a=peak(takeoff,.55,land+.28,t)**.52;
 const span=.36,part=60,trail=[];
 for(let i=0;i<=part;i++){
  const tt=head-i*span/part;
  if(tt<takeoff)break;
  const [x,y]=pos(tt),d=(t-tt)/span;
  if(d>1)break;
  const [x1,y1]=pos(tt-.002),[x2,y2]=pos(tt+.002),v=max(.01,hypot(x1-x2,y1-y2));
  trail.push({x,y,nx:(y1-y2)/v,ny:(x2-x1)/v,d})
 }
 ctx.save();
 // Slightly shaded underside of the warm ribbon lets it read against sunlit clouds.
 ctx.globalCompositeOperation='source-over';ctx.lineCap='round';
 for(let i=1;i<trail.length;i++){
  const p=trail[i-1],q=trail[i];
  ctx.globalAlpha=.22*(1-q.d)**2;
  ctx.strokeStyle='#ad4a27';ctx.lineWidth=15*(1-q.d);
  ctx.beginPath();ctx.moveTo(p.x,p.y+2);ctx.lineTo(q.x,q.y+2);ctx.stroke()
 }
 ctx.globalCompositeOperation='lighter';
 for(let i=1;i<trail.length;i++){
  const p=trail[i-1],q=trail[i],f=(1-q.d)**1.75;
  light(q.x,q.y,29*(1-q.d)+8,.22*f,honey);
  light(q.x,q.y,9*(1-q.d)+2,.53*f,ivory);
  for(const j of [0,-1,1]){
   const off=d=>j===0?0:sin(d*PI)**.81*(j*17+10*sin(d*7-t*9))*(1+.2*j);
   const v1=off(p.d),v2=off(q.d);
   ctx.lineWidth=j===0?.45+5*f:.4+1.85*f;ctx.strokeStyle=j===0?'#ffe899':'#ffd593';
   ctx.globalAlpha=min(1,(j===0?.96:.61)*f*1.6);
   ctx.beginPath();ctx.moveTo(p.x+p.nx*v1,p.y+p.ny*v1);ctx.lineTo(q.x+q.nx*v2,q.y+q.ny*v2);ctx.stroke()
  }
 }
 stardust(t);
 if(t<land+.08){
  const [x,y]=pos(head),r=(17+29*sin(PI*u)**1.25)*(1+.054*cos(21*t)),z=smooth(.41,.59,t)*(1-smooth(1.752,1.898,t));
  ctx.globalCompositeOperation='source-over';
  light(x,y,r*3.45,z*.78,blush);light(x,y,r*1.6,z*.82,honey);
  ctx.save();ctx.translate(x,y);ctx.rotate(-.16+.63*sin(u*PI)+.17*sin(u*7));
  ctx.globalAlpha=z;
  for(let n=0;n<8;n++){
   ctx.rotate(PI/4);const l=r*(n%2===0?.64:.97);
   ctx.fillStyle='#ffae24';ctx.beginPath();ctx.moveTo(-r*.215,0);ctx.lineTo(0,-l);ctx.lineTo(r*.215,0);ctx.lineTo(0,r*.18);ctx.fill();
   ctx.fillStyle='#fff9ad';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-l);ctx.lineTo(r*.19,0);ctx.fill()
  }
  ctx.restore();
  ctx.globalCompositeOperation='lighter';
  light(x,y,r*.86,z*.61,ivory);
  diamond(x,y,r*1.24,z*.91,-.16+.63*sin(u*PI)+.17*sin(u*7),1.04);
  diamond(x,y,r*.85,z*.74,-.16+.63*sin(u*PI)+.17*sin(u*7)+PI/4);
  light(x,y,r*.34,z,ivory);
  diamond(x,y,r*2.08,.61*z,.03,.044);light(x,y,r*3.2,.21*z,ivory)
 }
 ctx.restore()
}
const seeds=Array.from({length:32},(_,j)=>({u:j/32,phi:tau*R(),amp:36+71*R(),size:3+6*R()}));
function burst(x,y,dt,scale){
 if(dt<0||dt>.58)return;
 for(const p of seeds){
  const u=norm(p.u*.078,.30+.26*p.u,dt);
  if(u<=0||u>=1)continue;
  const D=scale*(10+p.amp*(1-(1-u)**2.4));
  const X=x+cos(p.phi)*D,Y=y+sin(p.phi)*D+u*u*10;
  const a=(1-u)**1.37;
  light(X,Y,22*scale,a*.63);diamond(X,Y,p.size*scale,a,p.phi*.24)
 }
 ctx.globalAlpha=1
}
function landing(t){
 if(t<1.6)return;
 const beat=peak(1.77,1.85,2.022,t),[x,y]=F;
 light(x,y,123,beat*.37);shine(x,y,33,beat*.66,.048);burst(x,y,t-1.785,.86);
 const stitch=peak(1.855,1.967,2.236,t);
 if(stitch>.002){
  ctx.save();ctx.translate(B.x,B.y);ctx.scale(B.k,B.k);
  ctx.strokeStyle='#ffeb99';ctx.globalAlpha=.74*stitch;ctx.lineWidth=2.2;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(118,666);ctx.lineTo(117,654);ctx.lineTo(130,655);ctx.lineTo(145,648);ctx.lineTo(144,660);
  ctx.lineTo(155,666);ctx.lineTo(140,673);ctx.lineTo(132,688);ctx.lineTo(124,677);ctx.lineTo(108,679);
  ctx.closePath();ctx.stroke();ctx.restore()
 }
 // One last glint catches the tips of the embroidered star.
 for(const [i,[tx,ty]] of [[117,654],[145,648],[155,666],[132,688],[108,679]].entries()){
  const a=peak(1.88+i*.041,1.94+i*.041,2.065+i*.041,t);
  const [x,y]=rel(B,tx,ty);light(x,y,25,a*.51);diamond(x,y,a*11,a,.23);
 }
 ctx.globalAlpha=1
}

function paint(book,root,t){
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);
 const amt=1-smooth(.59,1.774,t);
 root.style.setProperty('--llum-zoom',String(1+.037*amt));
 if(t>=1.965)root.style.setProperty('--llum-controls',String(smooth(1.965,2.24,t)));
  if(t<1.565){
   const zoom=1+.034*smooth(.575,1.47,t);
   const x=M[0]+(A.x-M[0])*zoom,y=M[1]+(A.y-M[1])*zoom;
   if(A.w<W-.05||A.h<H-.05){
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
   }
   ctx.drawImage(book,x,y,A.w*zoom,A.h*zoom);
   const u=norm(.566,1.625,t);
   if(u>0)clouds(.98*u+.02*S(u))
  }
 ctx.save();ctx.globalCompositeOperation='lighter';
 button(t);burst(...M,t-.355,.7);wind(t);comet(t);landing(t);ctx.restore()
}

return {fx,resize,paint};
}

let ready=null;
// Evitam calcular la boira durant el primer fotograma si hi ha temps lliure.
window.requestIdleCallback?.(()=>{
 if(reduce.matches||document.hidden||!document.querySelector('.welcome-start'))return;
 if(!navigator.connection?.saveData){
  const next=new Image();
  next.fetchPriority='low';next.src='imagenes/mapa.webp';
 }
 if(!document.querySelector('.enu-pendent,.welcome.en-vol')){
  try{ready=painter()}catch{}
 }
});

window.llumRosset=root=>{
 const book=root.querySelector('.world.welcome .art > img');
 let width=root.clientWidth,height=root.clientHeight;
 if(!book||book.naturalWidth!==1920||book.naturalHeight!==1280||
    document.hidden||root.inert||width<=height||!height||reduce.matches)return;
 const skip=document.createElement('button');
 skip.type='button';skip.className='llum-rosset-salta';
 skip.setAttribute('aria-label','Salta la transició');
 const life=new AbortController(),opts={signal:life.signal};
 const scene=ready||painter();
 ready=null;
 const {fx,paint,resize}=scene;
 let frame=0,timer=0,start=performance.now(),map=null,decoded=false;
 function finish(){
  if(life.signal.aborted)return;
  life.abort();cancelAnimationFrame(frame);clearTimeout(timer);
  skip.remove();
  root.classList.remove('llum-rosset-activa');
  root.style.removeProperty('--llum-controls');root.style.removeProperty('--llum-zoom');
  root.inert=false;
  fx.width=fx.height=1;
 }
 function step(now){
  try{
   if(document.hidden||reduce.matches||!skip.isConnected)return finish();
   if(!map){
    map=root.querySelector('.world.is-map .art > img');
    if(!map)return finish();
    map.decode().then(()=>{decoded=true},finish);
   }
   if(!map.isConnected)return finish();
   const w=root.clientWidth,h=root.clientHeight;
   if(w<=h||!h)return finish();
   if(w!==width||h!==height){width=w;height=h;resize(w,h)}
   // Si la xarxa és lenta, mantenim la portada fins que el mapa es pugui pintar.
   if(!decoded&&now-start>540)start=now-540;
   const elapsed=max(0,now-start)/1000;
   if(elapsed>=flightDuration)return finish();
   paint(book,root,flightClock(elapsed));
   frame=requestAnimationFrame(step);
  }catch{finish()}
 }
 function jump(event){
  event.preventDefault();event.stopImmediatePropagation();finish();
 }
 try{
  resize(width,height);
  paint(book,root,0);
  skip.append(fx);document.body.append(skip);
  if(getComputedStyle(skip).position!=='fixed')return finish();
  root.classList.add('llum-rosset-activa');
  root.inert=true;
  // El clic sencer pertany a la transició, encara que a sota hi hagi el Pont.
  skip.addEventListener('click',jump,opts);
  window.addEventListener('keydown',e=>{
   if(['Enter',' ','Escape'].includes(e.key)&&!e.repeat)jump(e);
  },{...opts,capture:true});
  window.addEventListener('pagehide',finish,opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},opts);
  reduce.addEventListener('change',finish,opts);
  fx.addEventListener('contextlost',finish,opts);
  timer=setTimeout(finish,5500);
  frame=requestAnimationFrame(step);
 }catch{finish()}
};
})();
