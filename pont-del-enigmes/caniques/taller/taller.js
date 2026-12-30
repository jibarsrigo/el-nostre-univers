(async function joc(){
'use strict';
const $=i=>document.getElementById(i),stage=$('stage'),A={},images={"01-vein":0,"01-shine":1,"01-wheel":2,"06-tram":3,"06-roseta":4,"02-pilar":5,"03-tambor":6,"03-cistell":7,"04-fulla":8,"e-molla":9,"05-campana":10,"03-flor":11,"05-copa":12,"05-copa-front":13,"01-tinet":14,"01-tinet-esternut":15,"01-tinet-aire":16,"01-tinet-nas":17,"e-carro":18,"02-llauto":19,"04-boto":20,"03-biga":21,"maniga":22,"nata":23,"pastis":24,"01-16":25,"01-21":26,"01-rabbit":27,"01-ears":28,"01-meli":29,"01-meli-somriu":30,"01-meli-riu":31,"02-barca":32,"04-impuls":33,"04-repos":34,"04-vol":35,"04-arribada":36,"05-estrella":37,"06-ales":38,"06-petit":39,"06-ones":40,"e-flor":41,"e-flors":42,"e-carrusel":43,"e-teatre":44,"e-telo":45,"esquirol":46,"v-bosc":47,"locomotora":48,"nigul":49,"gira-sol":50,"papallona":51,"tresor":52,"diamant":53,"palau":54,"v-corall":55,"globusblau":56,"trineu":57,"regals":58,"neu":59,"llum":60,"e-noria":61,"04-guia":62,"01-bucket":63,"06-balanci":64,"06-barrera":65,"01-26":66,"e-aro":67,"03-coure":68,"raspall":69,"l-calaix":70,"l-invent":71,"07-fons":72,"08-fons":73,"09-fons":74,"10-fons":75,"11-fons":76,"12-fons":77,"13-fons":78,"14-fons":79,"15-fons":80,"16-fons":81,"17-fons":82,"18-fons":83,"19-fons":84,"20-fons":85,"21-fons":86,"22-fons":87,"23-fons":88,"24-fons":89,"menu-01":90,"menu-02":91,"menu-03":92,"menu-04":93,"menu-05":94,"menu-06":95,"menu-07":96,"menu-08":97,"menu-09":98,"menu-10":99,"menu-11":100,"menu-12":101,"menu-13":102,"menu-14":103,"menu-15":104,"menu-16":105,"menu-17":106,"menu-18":107,"menu-19":108,"menu-20":109,"menu-21":110,"menu-22":111,"menu-23":112,"menu-24":113,"cover":114},ORIGINAL_DATA=plantillesPont;
const resources=["../art/01-vein.webp","../art/01-shine.webp","../art/01-wheel.webp","../art/06-tram.webp","../art/06-roseta.webp","../art/02-pilar.webp","../art/03-tambor.webp","../art/03-cistell.webp","../art/04-fulla.webp","../art/e-molla.webp","../art/05-campana.webp","../art/03-flor.webp","../art/05-copa.webp","../art/05-copa-front.webp","../art/01-tinet.webp","../art/01-tinet-esternut.webp","../art/01-tinet-aire.webp","../art/01-tinet-nas.webp","../art/e-carro.webp","../art/02-llauto.webp","../art/04-boto.webp","../art/03-biga.webp","../experiments-v2/art/maniga.webp","../experiments-v2/art/nata.webp","../experiments-v2/art/pastis.webp","../art/01-16.webp","../art/01-21.webp","../art/01-rabbit.webp","../art/01-ears.webp","../art/01-meli.webp","../art/01-meli-somriu.webp","../art/01-meli-riu.webp","../art/02-barca.webp","../art/04-impuls.webp","../art/04-repos.webp","../art/04-vol.webp","../art/04-arribada.webp","../art/05-estrella.webp","../art/06-ales.webp","../art/06-petit.webp","../art/06-ones.webp","../art/e-flor.webp","../art/e-flors.webp","../art/e-carrusel.webp","../art/e-teatre.webp","../art/e-telo.webp","../experiments-v2/art/esquirol.webp","../art/v-bosc.webp","../experiments-v2/art/locomotora.webp","../experiments-v2/art/nigul.webp","../experiments-v2/art/gira-sol.webp","../experiments-v2/art/papallona.webp","../experiments-v2/art/tresor.webp","../experiments-v2/art/diamant.webp","../experiments-v2/art/palau.webp","../art/v-corall.webp","../experiments-v2/art/globusblau.webp","../experiments-v2/art/trineu.webp","../experiments-v2/art/regals.webp","../experiments-v2/art/neu.webp","../experiments-v2/art/llum.webp","../art/e-noria.webp","../art/04-guia.webp","../art/01-bucket.webp","../art/06-balanci.webp","../art/06-barrera.webp","../art/01-26.webp","../art/e-aro.webp","../art/03-coure.webp","../experiments-v2/art/raspall.webp","../art/l-calaix.webp","../art/l-invent.webp","../art/07-fons.webp","../art/08-fons.webp","../art/09-fons.webp","../art/10-fons.webp","../art/11-fons.webp","../art/12-fons.webp","../art/13-fons.webp","../art/14-fons.webp","../art/15-fons.webp","../art/16-fons.webp","../art/17-fons.webp","../art/18-fons.webp","../art/19-fons.webp","../art/20-fons.webp","../art/21-fons.webp","../art/22-fons.webp","../art/23-fons.webp","../art/24-fons.webp","../art/menu-01.webp","../art/menu-02.webp","../art/menu-03.webp","../art/menu-04.webp","../art/menu-05.webp","../art/menu-06.webp","../art/menu-07.webp","../art/menu-08.webp","../art/menu-09.webp","../art/menu-10.webp","../art/menu-11.webp","../art/menu-12.webp","../art/menu-13.webp","../art/menu-14.webp","../art/menu-15.webp","../art/menu-16.webp","../art/menu-17.webp","../art/menu-18.webp","../art/menu-19.webp","../art/menu-20.webp","../art/menu-21.webp","../art/menu-22.webp","../art/menu-23.webp","../art/menu-24.webp","portada.webp","../../sons/aigua-xof.mp3","../../../audio/mapa-expedicions/granota.mp3","../../sons/ratolet.mp3","../../sons/anecs-quac.mp3","../../sons/engranatge.mp3","../../assets/ui-cartela-titol.webp","../../assets/ui-boto-lila.webp","../../assets/ui-boto-circular-lila.webp","../../assets/ui-cartela-instruccio.webp","../../assets/ui-boto-circular-daurat.webp","../../assets/ui-cartela-secundaria.webp","../../assets/ui-icon-llumeta.svg","../../assets/ui-icon-fletxa.svg","../../assets/ui-icon-engranatge.webp","../../assets/ui-icon-bombeta.svg","../art/01-10.webp","../art/01-11.webp","../art/01-13.webp","../art/01-14.webp","../art/01-15.webp","../art/01-17.webp","../art/01-base.webp","../art/01-bellows.webp","../art/01-23.webp","../art/01-diverter.webp","../art/01-25.webp","../art/01-knob.webp","../art/01-lip.webp","../../assets/ui-icon-repetir.svg","../art/02-fons.webp","../art/02-moll.webp","../art/02-vies.webp","../art/02-rampa.webp","../art/02-passador.webp","../art/02-vies-vora.webp","../art/02-rampa-vora.webp","../art/03-fons.webp","../art/03-moll.webp","../art/03-canal.webp","../art/03-vidre.webp","../art/03-boca.webp","../art/03-fiador.webp","../art/03-berenar.webp","../art/03-canal-vora.webp","../art/03-llum.webp","../art/03-anella.webp","../art/03-triangle.webp","../art/03-davant.webp","../art/04-fons.webp","../art/04-canal-0.webp","../art/04-canal-1.webp","../art/04-canal-2.webp","../art/04-canal-3.webp","../art/04-canal-4.webp","../art/04-canal-5.webp","../art/04-canal-6.webp","../art/04-canal-7.webp","../art/04-canal-8.webp","../art/04-canal-9.webp","../art/04-canal-10.webp","../art/04-canal-11.webp","../art/04-canal-12.webp","../art/04-desti.webp","../art/04-canal-0-vora.webp","../art/04-canal-1-vora.webp","../art/04-canal-2-vora.webp","../art/04-canal-3-vora.webp","../art/04-canal-4-vora.webp","../art/04-canal-5-vora.webp","../art/04-canal-6-vora.webp","../art/04-canal-7-vora.webp","../art/04-canal-8-vora.webp","../art/04-canal-9-vora.webp","../art/04-canal-10-vora.webp","../art/04-canal-11-vora.webp","../art/04-canal-12-vora.webp","../art/05-petal.webp","../art/05-fons.webp","../art/05-prestatge.webp","../art/05-estoig.webp","../art/05-cor.webp","../art/05-vidre.webp","../art/05-encaix.webp","../art/05-reflexos.webp","../art/06-fons.webp","../art/06-xarxa.webp","../art/06-forca.webp","../art/06-mare.webp","../art/e-palanca.webp","../art/e-lluna.webp","../art/e-embut.webp","../../trencat/art/carro.webp","../../trencat/art/flors.webp","../../trencat/art/herbes.webp","../../trencat/art/nenufar.webp","../experiments-v2/art/objectes.webp","../../trencat/art/bandera.webp","../../trencat/art/sac.webp","../../trencat/art/taula.webp","../experiments-v2/art/vago.webp","../../trencat/art/cristall.webp","../experiments-v2/art/mirall.webp","../../trencat/art/roca.webp","../../trencat/art/riu.webp","../../trencat/art/barca.webp","../../trencat/art/cofre.webp","../../trencat/art/corona.webp","../../trencat/art/illot.webp","../experiments-v2/art/palmera.webp","../../trencat/art/nou.webp","../../trencat/art/poma.webp","../experiments-v2/art/cavallet.webp","../../trencat/art/moll.webp","../../trencat/art/cim.webp","../../trencat/art/globus.webp","../experiments-v2/art/niu.webp","../experiments-v2/art/niuet.webp","../experiments-v2/art/ocell.webp","../experiments-v2/art/avet.webp","../experiments-v2/art/conill.webp","../experiments-v2/art/iglu.webp","../experiments-v2/art/ninot.webp","../experiments-v2/art/pit-roig.webp","../../trencat/art/falca.webp"],embedded=id=>resources[id];
let parked=[];
const hosted=parent!==window;
const signal=(action,actiu)=>{if(hosted)parent.postMessage({joc:'caniques',action,actiu},location.origin)};
let entry=null;
try{if(hosted)entry=structuredClone(parent.obreInvent)}catch{}
const inheritedSound=new URLSearchParams(location.search).get('so')!=='0';
Sons.enable(inheritedSound);
function art(name){
 if(A[name])return A[name];const im=new Image();im.src=embedded(images[name]);A[name]=im;return im;
}
await Promise.all([...Object.keys(images).filter(k=>!k.startsWith('menu-')&&(!k.endsWith('-fons')||k==='20-fons')).map(k=>art(k).decode()),...[...document.images].filter(i=>i.hasAttribute('src')).map(i=>i.decode())]);
/* common.js */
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
const sizeOf=p=>p?.sz||1,marbleSize=m=>m.ballSize||1,floorOf=m=>579+((m.height||720)-720);

/* machine.js */
// El tauler i la física comparteixen una única geometria. Les posicions són del centre de la canica.
const G=840,R=22,step=1/240,clone=o=>JSON.parse(JSON.stringify(o));
const blue={k:'blue',x:76,y:421,u:325,v:550,f:0};
function initial(free=false){
 return {free,blue:.04,source:{k:'start',x:85,y:136,u:330,v:237,f:.05},
  basket:free?null:{k:'basket',x:770,y:262},
  items:free?[]:[{k:'leaf',x:471,y:322,a:0}]};
}
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const rot=(x,y,a)=>P(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a));
const world=(p,x,y=0)=>{let b=rot(x,y,p.a||0);return P(p.x+b.x,p.y+b.y)};
const local=(p,q)=>rot(q.x-p.x,q.y-p.y,-p.a||0);
const route=(s,t)=>quad(s,P(mix(s.x,s.u,.37),s.v),P(s.u,s.v),t);
function ride(s){return roll(trace(t=>route(s,t),s.f,1,100),0,7,G)}
// Llaç. L'abscissa és la distància sobre el canal, mai la projecció horitzontal.
const loopR=149/1.5,loopK=.27,loopW=2*PI*loopR*loopK;
function bendPath(p,n=240){
 const pts=[],r=loopR*sizeOf(p);
 let s=0;
 for(let j=0;j<=n;j++){
  const a=j*TAU/n,x=cos(a)+loopK,y=-sin(a),l=hypot(x,y);
  const t=rot(x/l,y/l,p.a);
  const v=world(p,r*(sin(a)+loopK*(a-PI)),r*(cos(a)-1));
  if(j)s+=dist(v,pts[j-1]);
  pts.push({...v,ux:t.x,uy:t.y,K:(1+loopK*cos(a))/(r*l**3),s})
 }
 return pts
}
function bendAt(pts,s){
 let i=0,h=pts.length-1;
 while(i+1<h){const m=(i+h)>>1;if(pts[m].s<=s)i=m;else h=m}
 const a=pts[i],b=pts[i+1],f=clamp((s-a.s)/(b.s-a.s));
 const x=mix(a.ux,b.ux,f),y=mix(a.uy,b.uy,f),l=hypot(x,y);
 return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),ux:x/l,uy:y/l,K:mix(a.K,b.K,f)}
}
function bendCatch(p,a,b){
 const path=p.pts,ds=dist(a,b),pad=min(8,10*sizeOf(p));
 // Unió amb una altra peça. Només l'extrem travessat en el sentit d'entrada.
 for(const side of [1,-1]){
  const e=side===1?path[0]:path.at(-1);
  const d=q=>side*((q.x-e.x)*e.ux+(q.y-e.y)*e.uy);
  const l=d(a),r=d(b);
  if(l>.08||r<0||r<=l||abs((b.x-e.x)*e.uy-(b.y-e.y)*e.ux)>pad)continue;
  return {s:e.s+side*r,side}
 }
 // Primer contacte des de dins. No atreure una canica al ramal del davant.
 let hit=null;
 for(let j=0;j+1<path.length;j++){
  const e=path[j],u=path[j+1];
  if(abs(e.x-a.x)>ds+4||abs(e.y-a.y)>ds+4)continue;
  const x=u.x-e.x,y=u.y-e.y;
  const d=x*(a.y-e.y)-y*(a.x-e.x),z=x*(b.y-e.y)-y*(b.x-e.x);
  if(d>0||z<0||z-d<1e-9)continue;
  const f=-d/(z-d);
  if(hit&&hit.f<=f)continue;
  const t=((mix(a.x,b.x,f)-e.x)*x+(mix(a.y,b.y,f)-e.y)*y)/(x*x+y*y);
  if(t>=0&&t<=1)hit={s:mix(e.s,u.s,t),f,side:0}
 }
 return hit
}
function bendSeparate(a,b){
 return a.mode==='track'&&b.mode==='track'&&a.flag?.k==='loop'&&a.flag===b.flag&&
  abs(a.travel-b.travel)>2*(a.r+b.r)
}
function turnBend(p,angle){
 const ports=[P(m.source.u,m.source.v),...m.items.filter(v=>v!==p&&isTrack(v)).flatMap(v=>[world(v,-v.w/2),world(v,v.w/2)])];
 const n=[-1,1].find(t=>ports.some(z=>dist(z,world(p,t*p.w/2))<2));
 const fixed=n&&world(p,n*p.w/2);
 p.a=clamp(angle,-.28,.28);
 if(fixed){const z=world(p,n*p.w/2);p.x+=fixed.x-z.x;p.y+=fixed.y-z.y}
}
const isTrack=p=>['rail','scoop','tube','ice','cross','wave','up','loop'].includes(p.k);
function track(p){
 if(p.k==='loop')return bendPath(p);
 const pts=trace(t=>world(p,(t-.5)*p.w,heightOn(p,t)),0,1,24);
 let L=0;
 for(let i=0;i<pts.length;i++){
  const a=pts[max(0,i-1)],b=pts[min(i+1,pts.length-1)],l=dist(a,b);
  if(i)L+=dist(pts[i],pts[i-1]);
  Object.assign(pts[i],{ux:(b.x-a.x)/l,uy:(b.y-a.y)/l,s:L});
 }
 return pts
}
function onTrack(path,s){
 if(path[0].K)return bendAt(path,s);
 const i=clamp(Math.floor(s/path.at(-1).s*(path.length-1)),0,path.length-2);let j=i;
 while(j&&s<path[j].s)j--;while(j<path.length-2&&s>path[j+1].s)j++;
 const a=path[j],b=path[j+1],f=clamp((s-a.s)/(b.s-a.s));
 return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),ux:mix(a.ux,b.ux,f),uy:mix(a.uy,b.uy,f)};
}
function closeSeg(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,f=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1));
 const q=lerpP(a,b,f);q.d=dist(q,p);q.f=f;return q
}
const atTime=(s,t)=>s[min(s.length-1,max(0,Math.round(t/step)))];
function startBlue(m){return {...blue,f:m.blue}}
function cartX(q,t){
 const dt=t-q.hitBlue;if(dt<0)return 600;
 // El topall transmet l'impuls. El carro es frena en arribar al final de la guia.
 const v=q.cartSpeed,acc=.18,end=.27,full=575/v+(acc+end)/2;
 return dt<acc?600+v*dt*dt/(2*acc):dt<full-end?600+v*(dt-acc/2):dt<full?1175-v*(full-dt)**2/(2*end):1175
}
const disp=(q,t)=>ease((t-q.caught)/.4);
function squeeze(q,t){return disp(q,t)*(1-ease((t-q.release-.15)/.4))}
function blueAt(q,t){
 if(t<=q.bluePath.duration)return q.bluePath.sample(t);
 const f=t-q.hitBlue,d=cartX(q,t)-600;
 return {x:346+(f<0?f*q.bluePath.end.v:min(21,d*.84)),y:550+27*ease(f/.31),angle:q.bluePath.end.angle+f*10}
}

const heightOn=(p,t)=>sizeOf(p)*(p.k==='scoop'?42*(1-4*(t-.5)**2):p.k==='up'?-29*(1-4*(t-.5)**2):p.k==='wave'?17*sin(t*TAU):0);
const solids=[{name:'VIDRE',mass:1,e:.54},{name:'GOMA',mass:.88,e:.91},{name:'METALL',mass:1.9,e:.37},{name:'FUSTA',mass:.54,e:.42},{name:'LLUM',mass:1,e:.55}];
const soft=i=>solids[i]||solids[0];
function rayPath(items,source){
 let a=world(source,36*sizeOf(source)),theta=source.a||0;const path=[a],ids=[];
 let last=source;
 for(let i=0;i<8;i++){
  const far=P(a.x+5600*cos(theta),a.y+5600*sin(theta));
  let hit=null,D=5600,B=far;
  for(let p of items){
   if(p===last)continue;
   if(p.k==='mirror'){
    let u=local(p,a),v=local(p,far),f=u.y/(u.y-v.y);
    if(f>0&&f<1&&abs(mix(u.x,v.x,f))<=53*sizeOf(p)&&5600*f<D){hit=p;D=5600*f;B=lerpP(a,far,f)}
   }else if(['lantern','fireflies','star','gate','flower','balloon','palace','butterfly'].includes(p.k)){
    let u=closeSeg(p,a,far);if(u.d<39*sizeOf(p)&&u.f*5600<D){hit=p;D=u.f*5600;B=P(u.x,u.y)}
   }
  }
  path.push(B);if(!hit||ids.includes(hit.id))break;
  ids.push(hit.id);if(hit.k!=='mirror')break;
  theta=2*hit.a-theta;last=hit;a=B
 }
 return {path,ids}
}
function cue(q,id,t){
 const a=q?.pulses?.[id];
 if(a)for(let j=a.length-1;j>=0;j--)if(a[j]<=t)return a[j];
 return Infinity
}
function engineState(p,age){
 if(age<0)return p.k==='switch'||p.k==='gate'||p.k==='lever'?+(p.v||0):0;
 if(p.k==='gate'||p.k==='lever')return p.v?1-ease(age/.24):ease(age/.24);
 if(p.k==='switch')return p.v?0:1;
 if(['wheel','lift','water'].includes(p.k))return ease(age/(p.k==='wheel'?1.16:p.k==='water'?1.23:.82));
 if(p.k==='timer')return clamp(age/(p.v?1.8:.7));
 if(p.k==='linkbasket')return ease(age/.34);
 return sin(PI*clamp(age/.29))
}
// Cada cel·la conserva l'ordre de les peces. La canica només consulta els veïns a cada pas.
function nearPieces(targets){
 if(targets.length<10)return ()=>targets;
 const map=new Map(),cell=x=>Math.floor(x/192);
 for(const p of targets){
  const reach=p.k==='loop'?255*sizeOf(p)+40:p.pts?p.w/2+68:p.k==='fan'?268:p.k==='magnet'?183:114;
  for(let i=cell(p.x-reach);i<=cell(p.x+reach);i++)
  for(let j=cell(p.y-reach);j<=cell(p.y+reach);j++){
   const k=i+j*64;
   if(!map.has(k))map.set(k,[]);
   map.get(k).push(p)
  }
 }
 const none=[];
 return (x,y)=>map.get(cell(x)+64*cell(y))||none
}
function evaluate(m,solo=-1){
 const items=m.items.map((p,id)=>({...p,id,pts:isTrack(p)?track(p):null})),main=ride(m.source),bluePath=ride(startBlue(m));
 const q={bends:[],pts:[],balls:[],pulses:items.map(()=>[]),lines:[],lights:[],events:[],leaves:[],rings:[],contact:[],bluePath,main,hitBlue:Infinity,cartSpeed:0,caught:Infinity,release:Infinity,result:'',hit:Infinity,mark:0,markX:0,solo};
 const event=(t,s,x,y)=>q.events.push({t,s,x,y});
 const links=m.links||[],targets=m.basket?[...items,{...m.basket,id:-1}]:items;
 const nearby=nearPieces(targets),floor=floorOf(m),portals=items.filter(v=>v.k==='portal');
 const inputs=new Set(),outputs=items.map(()=>[]);
 for(const [a,b] of links)if(items[a]&&items[b]){inputs.add(b);outputs[a].push(b)}
 const wired=i=>inputs.has(i);
 const limit=120;
 const fits=(b,p)=>b.r<=28*sizeOf(p);
 function jam(b,id,t){
  b.stop='jam';b.vx=b.vy=b.speed=0;
  if(q.jam==null){q.jam=id;q.jamTime=t}
  event(t,'latch',b.x,b.y)
 }
 function pulse(id,t,trail=[],sound=true){
  if(id<0||!items[id]||trail.includes(id)||t>limit||trail.length>144||q.lines.length>=1024)return;
  const p=items[id],a=q.pulses[id];if(a.length>35||a.some(u=>abs(u-t)<.38))return;
  a.push(t);a.sort((x,y)=>x-y);
  if(sound)event(t,({bell:'bell',flower:'crystal',rabbit:'pop',frog:'frog',boat:'splash',train:'train',star:'spark',gate:'unlock',petals:'flap',treasure:'unlock',theatre:'wedge',squirrel:'paper',timer:'latch',sled:'ice',fireflies:'spark',balloon:'wind',wheel:'wheel',water:'splash',horses:'wheel',duck:'splash',tinet:'steam'})[p.k]||'pop',p.x,p.y);
  const next=trail.concat(id);
  if(p.k==='beam'&&m.idea===2&&items.some(v=>v.sweep!=null)&&items.some(v=>v.k==='wheel'&&q.pulses[v.id].length)){
   // El mirall recorre un arc amb la roda. Una sola activació per receptor i per volta.
   const mirror=items.find(v=>v.sweep!=null),seen=new Set(),duration=1.36,frames=54;
   for(let j=0;j<=frames;j++){
    const u=j/frames, at=t+u*duration, angle=mirror.a-.19*(1-ease(u));
    const r=rayPath(items.map(x=>x===mirror?{...mirror,a:angle}:x),p);
    q.lights.push({...r,t:at,until:j===frames?Infinity:at+duration/frames,rot:angle,mirror:mirror.id});
    for(const v of r.ids)if(!seen.has(v)){pulse(v,at+.035,next);seen.add(v)}
   }
  }else if(p.k==='beam'){
   const r=rayPath(items,p);q.lights.push({...r,t});r.ids.forEach((v,j)=>pulse(v,t+.06*(j+1),next))
  }
  const src=id;
  for(const dest of outputs[id])if(!next.includes(dest)){
   const depart=t+(p.k==='timer'?(p.v?1.8:.7):p.k==='linkbasket'?.2:.04),arrive=depart+dist(p,items[dest])/1250+.11;
   if(arrive>limit||q.lines.length>=1024)continue;
   q.lines.push({src,dest,depart,arrive});pulse(dest,arrive,next)
  }
 }
 if(!m.free&&solo<0){
  q.hitBlue=bluePath.duration+(368-R-blue.u)/bluePath.end.v;
  q.cartSpeed=bluePath.end.v*.645;event(q.hitBlue,'cart',357,550)
 }
 for(const p of items)if(p.k==='beam'&&!wired(p.id))pulse(p.id,.22,[],false);
 const active=[];
 function marble(p,mat,kind){
  const sz=kind==='wait'?sizeOf(p):marbleSize(m),r=R*sz;
  const b={sz,r,mass:soft(mat).mass*sz**3,repeat:new Map(),x:p.x,y:p.y,vx:0,vy:0,angle:0,mode:kind,mat,id:p.id,src:p,ignore:new Map(),trail:[],contacts:0,dwell:0,last:0,stop:'',start:0,hold:0,flag:null,rest:0,was:0};
  active.push(b);q.balls.push(b);return b
 }
 if(solo<0){
  const b=marble(route(m.source,m.source.f),m.mat||0,'guide');
  if(!fits(b,m.source))jam(b,'source',0)
 }
 else{
  const p=items[solo],a=p.pts[0],z=p.pts.at(-1),start=a.y>z.y?z:a;
  const b=marble(start,m.mat||0,'track');b.flag=p;b.travel=start.s;b.speed=start===z?-5:5;
  if(!fits(b,p))jam(b,solo,0)
 }
 for(const p of items)if(p.k==='extra'&&solo<0)marble(p,p.mat??1,'wait');
 const nowP=(id,t)=>cue(q,id,t)<Infinity;
 function stepBall(b,t){
  const {ignore,r:radius,mass}=b,M=soft(b.mat);
  let {x,y,vx,vy,angle,mode,flag,speed,travel}=b;
  function wait(p,d=.12){ignore.set(p,t+d)}
  function effect(p,s='wood',emit=true){
   q.contact.push({t,x,y,id:p.id,k:p.k});event(t,s,x,y);b.contacts++;
   if(emit)pulse(p.id,t,[],false);
   // Només una repetició persistent del mateix contacte a la mateixa velocitat és un bucle.
   if(b.contacts>3){
    const key=[p.id,Math.round(x/8),Math.round(y/8),Math.round(vx/36),Math.round(vy/36)].join();
    const seen=(b.repeat.get(key)||0)+1;b.repeat.set(key,seen);
    if(seen>=7&&active.length===1&&!q.lines.some(l=>l.arrive>t))b.stop='loop'
   }
  }
  function bounce(px,py,r,e){
   const l=hypot(x-px,y-py)||1,nx=(x-px)/l,ny=(y-py)/l,u=vx*nx+vy*ny;
   if(u>=0)return false;x=px+nx*(r+.08);y=py+ny*(r+.08);vx-=(1+e)*u*nx;vy-=(1+e)*u*ny;return true
  }
  const lastX=x,lastY=y;
  const finish=()=>Object.assign(b,{x,y,vx,vy,angle,mode,flag,speed,travel});
  if(mode==='guide'){
   if(t<main.duration){Object.assign(b,main.sample(t));b.angle/=b.sz;return}
   Object.assign(b,main.end,{mode:'air'});b.angle/=b.sz;event(t,'lip',b.x,b.y);return
  }
  if(mode==='wait'){
   mode='air';vx=0;vy=4;event(t,'unlock',x,y)
  }
  if(mode==='locked'){
   if(engineState(flag,t-cue(q,flag.id,t))<.76)return;
   vx=b.prevVx;vy=b.prevVy;mode='air';wait(flag,.45)
  }
  if(mode==='spring'){
   const f=(t-b.hold)/.165;y=b.cy+sizeOf(flag)*(flag.k==='drum'?10:23)*sin(PI*clamp(f));
   if(f>=1){mode='air';wait(flag);y=b.cy;event(t,'pop',x,y)}
   return finish()
  }
  if(mode==='cup'){
   const f=clamp((t-b.hold)/.16);
   x=mix(b.initial,flag.x,ease(f));y=flag.y+sizeOf(flag)*(20*(1-(1-f)**2)+(flag.k==='basket'?55*disp(q,t):flag.k==='linkbasket'?30*ease((t-b.hold)/.34):0));
   if(t-b.hold>.49)b.stop=flag.k;return finish()
  }
  if(mode==='carry'){
   const f=engineState(flag,t-b.hold),side=flag.v?1:-1;
   let dx=0,dy=mix(62,-62,f);
   if(flag.k==='wheel'){dx=79*side*sin(f*PI);dy=79*cos(f*PI)}
   x=mix(b.ox,flag.x+dx*sizeOf(flag),ease((t-b.hold)/.15));y=mix(b.oy,flag.y+dy*sizeOf(flag),ease((t-b.hold)/.15));angle+=.013;
   if(f>=1){mode='air';vx=(flag.v?-1:1)*(flag.k==='wheel'?315:235)*sqrt(sizeOf(flag));vy=-85*sqrt(sizeOf(flag));wait(flag,.52);event(t,'lip',x,y)}
   return finish()
  }
if(mode==='track'&&flag.k==='loop'){
   const pts=flag.pts,L=pts.at(-1).s,prev=speed;
   const half=bendAt(pts,travel+.5*speed*step);
   speed+=step*G*5/7*half.uy;
   speed=Math.sign(speed)*max(0,abs(speed)-17*step);
   const ds=.5*step*(prev+speed);
   travel+=ds;angle+=ds/radius;
   const a=bendAt(pts,travel);
   x=a.x;y=a.y;vx=a.ux*speed;vy=a.uy*speed;
   const support=speed*speed*a.K+G*a.ux;
   if(support<0){
    mode='air';wait(flag,step*3);b.bendSide=0;
    q.bends.push({t,id:flag.id,type:'fall',x,y,vx,vy,support})
   }else if(travel<=0||travel>=L){
    const side=travel<=0?-1:1;
    // Conservam el darrer punt del canal per tal de travessar bé el port següent.
    if(side===b.bendSide)q.bends.push({t,id:flag.id,type:'turn',x,y,speed});
    else if(b.bendSide)q.bends.push({t,id:flag.id,type:'back',x,y,speed});
    b.bendSide=0;mode='air';wait(flag,.06);event(t,'lip',x,y)
   }else{
    b.rest=abs(speed)<11?b.rest+step:0;
    if(b.rest>.26){b.stop='rest';return finish()}
   }
  }else if(mode==='track'){
   let a=onTrack(flag.pts,travel);
   speed+=step*G*5/7*a.uy;
   const friction=flag.k==='scoop'?77+abs(speed)*.27:flag.k==='ice'?2:17;
   speed=Math.sign(speed)*max(0,abs(speed)-step*friction);
   travel+=speed*step;angle+=speed*step/radius;
   a=onTrack(flag.pts,travel);x=a.x;y=a.y;vx=a.ux*speed;vy=a.uy*speed;
   b.rest=abs(speed)<11?b.rest+step:0;
   if(b.rest>.26){b.stop='rest';return finish()}
   if(travel<=0||travel>=flag.pts.at(-1).s){mode='air';wait(flag,.1);event(t,'lip',x,y)}
  }else{
   x+=vx*step;y+=vy*step+G*step**2/2;vy+=G*step;angle+=vx*step/R
  }
  for(const p of nearby(x,y)){
   if((ignore.get(p)||0)>t||p===flag&&mode==='track')continue;
   const dx=x-p.x,dy=y-p.y,k=p.k,l=dx*dx+dy*dy,S=sizeOf(p);
   if(!p.pts&&(abs(dx)>270||abs(dy)>270))continue;
   if(b.mat===4&&['lantern','fireflies','star'].includes(k)&&l<(76*S+radius)**2&&(!p.last||t-p.last>1.3)){
     p.last=t;effect(p,'spark',false);pulse(p.id,t,[],false);wait(p,.52);continue
   }
   if(k==='extra'||k==='mirror'||k==='beam'||k==='timer')continue;
   if(k==='bell'){
    const r=32*S+radius;
    if(l<r*r&&bounce(p.x,p.y,r,min(.98,.74+M.e-.54))){
     effect(p,'bell');q.rings.push({id:p.id,t});mode='air';wait(p,.055);break}
   }else if(k==='flower'||p.surprise){
    if(l<((k==='flower'?21:35)*S+radius)**2&&(!p.last||t-p.last>.42)){
      p.last=t;effect(p,k==='flower'?'crystal':'pop',false);pulse(p.id,t,[],k!=='flower');q.rings.push({id:p.id,t});wait(p,.4)
    }
   }else if(k==='basket'||k==='cup'||k==='linkbasket'){
    const rr=S*(k==='basket'?56:k==='linkbasket'?44:48),side=dx<0?-1:1;
    if(vy>0&&lastY<=p.y&&y>=p.y&&abs(dx)<=rr-radius&&!p.full){
     p.full=true;flag=p;b.hold=t;b.initial=x;mode='cup';vx=vy=0;y=p.y;
     q.cupId=p.id;effect(p,'basket');
     if(k==='basket'&&solo<0){q.caught=t;q.release=t+.43;event(t+.09,'rope',p.x,p.y);event(q.release-.13,'squish',1040,270)}
     break
    }
    const ex=p.x+side*(rr+3*S);
    if(abs(dy)<radius+7*S&&hypot(x-ex,dy)<radius+4*S&&bounce(ex,p.y,radius+4*S,M.e+.02)){
      effect(p,'rim',false);mode='air';wait(p,.045);break}
    if(dy>0&&dy<61*S+radius&&abs(dx)<rr+radius+2*S&&lastY>p.y){
     const u=closeSeg({x,y},P(ex,p.y),P(p.x+side*(rr-12*S),p.y+52*S));
     if(u.d<radius+4*S&&bounce(u.x,u.y,radius+4*S,.45)){
      effect(p,'rim',false);mode='air';wait(p,.045);break}
    }
   }else if(k==='leaf'||k==='drum'||k==='lever'){
    const z=local(p,{x,y}),w=local(p,{x:lastX,y:lastY});
    if(abs(z.x)<=(k==='drum'?55:80)*S&&z.y>=-radius&&w.y<=-radius+.0001){
     let approach=rot(vx,vy,-p.a);if(approach.y<=0)continue;
     const armed=!p.spent||t-p.spent>1.3;p.spent=t;
     const power=k==='drum'?445:k==='lever'?215:p.v?477:366;
     let force=sqrt(approach.y**2*(.70+M.e-.54)+(armed?power**2*S**3/mass:0))*(1-.13*(z.x/(80*S))**2);
     let v=rot(approach.x*.94,-force,p.a+(k==='lever'?z.x/(175*S):0));
     vx=v.x;vy=v.y;flag=p;b.cy=y;mode='spring';b.hold=t;
     effect(p,'twig');q.leaves.push({id:p.id,t});break
    }
}else if(k==='loop'&&mode==='air'){
    if(abs(dx)>154*S+14||abs(dy)>225*S+14)continue;
    const h=bendCatch(p,P(lastX,lastY),P(x,y));
    if(!h)continue;
    const u=bendAt(p.pts,h.s);
    if(!fits(b,p)){flag=p;mode='jam';vx=vy=0;jam(b,p.id,t);break}
    travel=h.s;speed=(vx*u.ux+vy*u.uy)*(h.side?.995:.62);
    b.bendSide=h.side;flag=p;mode='track';x=u.x;y=u.y;
    vx=u.ux*speed;vy=u.uy*speed;b.rest=0;
    q.bends.push({t,id:p.id,type:h.side?'entry':'hit',x,y,speed});
    effect(p,'wood');break
   }else if(p.pts&&mode==='air'){
    const a=local(p,{x,y}),last=local(p,{x:lastX,y:lastY});
    if(abs(a.x)>p.w/2+2||a.y< -40||a.y>49)continue;
    let d=a.y-heightOn(p,.5+a.x/p.w),prev=last.y-heightOn(p,.5+last.x/p.w);
    const arriving=abs(a.x)<=p.w/2&&abs(last.x)>=p.w/2-.06&&abs(d)<max(10,hypot(vx,vy)*step+1);
    if((d>=0&&prev<=0&&abs(a.x)<=p.w/2&&k!=='tube')||arriving){
      const f=clamp(.5+a.x/p.w)*24,j=min(23,Math.floor(f));const s=mix(p.pts[j].s,p.pts[j+1].s,f-j);
      const u=onTrack(p.pts,s),vn=vy*u.ux-vx*u.uy;
      if(!arriving&&vn<0)continue;
      if(!fits(b,p)){
       if(arriving){
        const edge=a.x<0?p.pts[0]:p.pts.at(-1),d=a.x<0?-1:1;
        x=edge.x+d*radius*.45*edge.ux;y=edge.y+d*radius*.45*edge.uy
       }
       flag=p;mode='jam';vx=vy=0;jam(b,p.id,t);break
      }
      travel=s;speed=(vx*u.ux+vy*u.uy)*(arriving?.995:.96);
      flag=p;mode='track';x=u.x;y=u.y;b.rest=0;effect(p,'wood');break
    }
   }else if(k==='fan'||k==='magnet'){
    if(wired(p.id)&&!nowP(p.id,t))continue;
    let z=local(p,{x,y});
    if(k==='fan'&&z.x>0&&z.x<254*S&&abs(z.y)<64*S){
      const a=(p.v?3250:1650)*S*S/(mass/b.sz**2)*(1-z.x/(340*S))*step;
      vx+=a*cos(p.a);vy+=a*sin(p.a);if(mode==='track')mode='air';
      if(!p.active){effect(p,'wind');p.active=true}
    }else if(k==='magnet'&&b.mat===2&&l<(180*S)**2){
      const a=(p.v?7e6:4e6)*step*S**3/((l+1000*S*S)*sqrt(l+5*S*S));
      vx-=a*dx;vy-=a*dy;if(!p.active){effect(p,'latch');p.active=true}
      if(l<(11*S+radius)**2){b.stop='magnet';vx=vy=0;break}
    }
   }else if(k==='gate'){
    const opened=engineState(p,t-cue(q,p.id,t));
    if(opened<.76&&abs(dx)<6*S+radius&&abs(dy)<31*S+radius){
     flag=p;b.prevVx=vx;b.prevVy=vy;vx=vy=0;mode='locked';effect(p,'latch',false);break
    }
   }else if(k==='wheel'||k==='lift'||k==='water'){
    const r=(k==='wheel'?79:62)*S;
    if(abs(dx)<(k==='wheel'?47:43)*S&&abs(dy-r)<5*S+radius&&vy>=0&&!p.full&&fits(b,p)){
     p.full=true;flag=p;mode='carry';b.ox=x;b.oy=y;b.hold=t;
     effect(p,k==='wheel'?'wheel':k==='water'?'splash':'rope');break
    }
   }else if(k==='portal'&&l<(32*S)**2){
    const to=portals[(portals.indexOf(p)+1)%portals.length];
    if(to&&to!==p){
     if(!fits(b,p)||!fits(b,to)){flag=p;mode='jam';vx=vy=0;jam(b,!fits(b,p)?p.id:to.id,t);break}
     effect(p,'spark');x=to.x;y=to.y;const v=rot(hypot(vx,vy),0,to.a);vx=v.x;vy=v.y;wait(to,.31);mode='air';break
    }
   }else if(k==='spring'&&l<(27*S+radius)**2){
    const v=rot((p.v?640:475)*sqrt(S**3/mass),0,p.a);
    vx=v.x;vy=v.y;mode='air';effect(p,'pop');wait(p,.33);break
   }else if(k==='brake'&&l<(26*S+radius)**2){
     const f=(p.v?.28:.65);vx*=f;vy*=f;if(mode==='track')speed*=f;effect(p,'ice');wait(p,.63)
   }else if(k==='switch'&&l<(22*S+radius)**2){
     let v=rot(max(270*sqrt(S),hypot(vx,vy)),0,p.a+(engineState(p,t-cue(q,p.id,t))?.48:-.48));
     vx=v.x;vy=v.y;mode='air';effect(p,'latch');wait(p,.48);break
   }
  }
  if(y>floor+R-radius&&mode==='air'){
   y=floor+R-radius;vy*=-min(.86,.29+M.e-.54);vx*=.6;if(!b.dwell)event(t,'wood',x,y);b.dwell++;
   if(abs(vy)<45||b.dwell>=(b.mat===1?6:3))b.stop='floor'
  }
  if(x<=-radius||x>(m.width||1280)+radius||y< -260)b.stop='out';
  finish()
 }
 function collision(a,b,t){
  if(a.stop||b.stop||!['track','air','wait'].includes(a.mode)||!['track','air','wait'].includes(b.mode)||a.mode==='wait'&&b.mode==='wait')return;
  if(bendSeparate(a,b))return;
  if((a.flag?.k==='cross'||b.flag?.k==='cross')&&a.flag!==b.flag)return;
  const l=dist(a,b);if(l>=a.r+b.r||l<.01)return;
  const nx=(a.x-b.x)/l,ny=(a.y-b.y)/l,s=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
  if(s>=0)return;
  const A=soft(a.mat),B=soft(b.mat),j=-(1+max(A.e,B.e))*s/(1/a.mass+1/b.mass);
  for(const [ball,v] of [[a,j/a.mass],[b,-j/b.mass]]){
    ball.vx+=v*nx;ball.vy+=v*ny;
    if(ball.mode==='track'){
     const ta=onTrack(ball.flag.pts,ball.travel);ball.speed=ta.ux*ball.vx+ta.uy*ball.vy
    }else ball.mode='air';
  }
  if(t-a.was>.06)event(t,'rim',a.x,a.y);a.was=t
 }
 let t=0;
 const moving=[],idle=[];
 for(let i=0;i<240*limit;i++){
  t=i*step;
  for(const b of active){
   if(b.stop||b.mode==='wait'&&(wired(b.id)?!nowP(b.id,t):b.src.v===1||t<.22))continue;
   stepBall(b,t)
  }
  if(active.length>1){
   moving.length=idle.length=0;
   for(const b of active)if(!b.stop){
    if(b.mode==='wait')idle.push(b);
    else if(b.mode==='air'||b.mode==='track')moving.push(b)
   }
   for(const b of moving)for(const h of idle)if(abs(h.x-b.x)<=b.r+h.r&&abs(h.y-b.y)<=b.r+h.r)collision(h,b,t);
   if(moving.length<12){
    for(let j=1;j<moving.length;j++)for(let k=0;k<j;k++)collision(moving[j],moving[k],t)
   }else{
    moving.sort((a,b)=>a.x-b.x);
    for(let j=1;j<moving.length;j++)for(let k=j-1;k>=0&&moving[j].x-moving[k].x<=R*2;k--)collision(moving[j],moving[k],t)
   }
  }
  for(const b of active){
   if(b.done||i>0&&b.mode==='wait')continue;
   const {x,y,vx,vy,angle,mode}=b;
   const last=b.trail.at(-1);
   // Les caniques pendents de rebre un senyal només necessiten una mostra fins que arrenquen.
   if(last&&last.mode==='wait'&&b.trail.length<i){b.trail.length=i;b.trail.fill(last,1)}
   if(last&&mode===last.mode&&mode==='locked')b.trail.push(last);
   else b.trail.push({x,y,vx,vy,angle,mode,id:b.flag?.id,...(mode==='track'&&b.flag?.k==='loop'?{arc:b.travel}:{})});
   if(b.stop)b.done=true
  }
  if(active.every(b=>b.done||b.mode==='wait'&&!q.pulses[b.id]?.length||b.mode==='locked'&&(
    b.flag.v?q.pulses[b.flag.id].some(u=>u<=t):!q.pulses[b.flag.id].length
  )))break
 }
 const primary=active[0];q.pts=primary.trail;q.end=primary.stop||(['wait','locked'].includes(primary.mode)?'rest':'loop');q.endTime=t;
 q.cups=active.filter(b=>['cup','linkbasket'].includes(b.stop)).length;
 if(q.caught<Infinity){
  const check=q.release+sqrt((464-310)/420),cx=cartX(q,check);q.markX=1040-cx;
  q.result=abs(q.markX)<=60?'cake':abs(q.markX+126)<=48?'whiskers':'table';
  q.hit=q.result==='table'?q.release+sqrt((597-310)/420):check;
  event(q.hit,q.result==='cake'?'clap':q.result==='table'?'pop':'steam',1040,q.result==='table'?581:460)
 }else q.result=q.jam!=null?'jam':q.cups?'cup':q.end;
 q.total=max(t+.44,m.free||solo>=0?0:q.hitBlue+575/q.cartSpeed+.26,q.hit<Infinity?q.hit+1.24:0,...q.pulses.map(a=>a.length?a.at(-1)+1.62:0));
 if(items.some(p=>p.mail))mailPlan(items,q,pulse);
 q.events.sort((a,b)=>a.t-b.t);return q
}

/* names.js */
const names=[
 'EL CAPELL MÀGIC','LA BARCA DE PAPER','EL TUB AMAGAT',
 'EL SALT DE LA GRANOTA','LA MÚSICA DE NA MELI','ELS DOS ANEGUETS',
 'LA PLUJA DE PÈTALS','LA NÒRIA DE VIDRE','ELS CAMINS CREUATS',
 'PRIMER, EL TELÓ!','LA GRAN CARAMBOLA','EL TEATRE DEL PONT',
 'EL CORREU DEL BOSC','LA FIRA DEL RIU','EL JARDÍ DE LES ALES',
 'EL TREN DELS NÚVOLS','LA COVA DELS CRISTALLS','LA FESTA DEL PONT',
 'L’ILLA DEL TRESOR','LA PASTISSERIA DEL BOSC','EL PALAU DE CORALL',
 'ELS GLOBUS DE COLORS','EL TALLER DE LA NEU','EL BALL DE LES LLUERNES'
];

/* paint.js */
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


/* cart.js */
/* El berenar. Objectes il·lustrats de la pastisseria i reaccions d'en Tinet.
   La simulació és la propietària del temps i de la posició del carro. */
const Cart=(()=>{
  const {sin,cos,PI,max,min,exp}=Math;
  const unit=t=>min(1,max(0,t)),smooth=t=>(t=unit(t),t*t*(3-2*t));
  function oval(c,x,y,rx,ry,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill();
  }
  function shade(c,x,y,w,h,alpha=.46){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#471200');g.addColorStop(.52,'#481401aa');g.addColorStop(1,'#48140100');
    c.globalAlpha*=alpha;oval(c,0,0,1,1,g);c.restore();
  }
  function bolt(c,x,y,r){
    const g=c.createRadialGradient(x-.35*r,y-.5*r,0,x,y,r);
    for(const [k,col] of [[0,'#fffed4'],[.3,'#ffde72'],[.64,'#df8213'],[.87,'#a64306'],[1,'#ffbb36']])g.addColorStop(k,col);
    oval(c,x,y+.5,r+1,r+1,'#622804');oval(c,x,y,r,r,g);
  }
  function arm(c,A,x,y,x1,y1,w){
    const length=Math.hypot(x1-x,y1-y);
    c.save();c.translate(x,y);c.rotate(Math.atan2(y1-y,x1-x));
    c.drawImage(A['02-llauto'],-w*.46,-w*.5,length+w*.92,w);c.restore();
  }
  function glint(c,x,y,r){
    c.save();c.translate(x,y);c.scale(.75,1);
    c.fillStyle='#fffdcd';c.beginPath();c.moveTo(0,-r);
    for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(PI/2)}
    c.fill();c.restore();
  }
  function bag(c,A,s){
    c.save();
    const p=unit(s.press||0),w=116-p*34;
    // L'eix superior pren la tensió del fil i la transmet als dos braços.
    c.drawImage(A['03-biga'],945,150,190,24);
    arm(c,A,958,162,1122,162,11);
    for(const d of [-1,1]){
      const hx=1040+d*81;
      arm(c,A,hx,162,hx-d*24,202,9);
      arm(c,A,hx-d*24,202,hx-d*16,224,9);
    }
    c.save();
    c.shadowColor='#50230673';c.shadowBlur=6;c.shadowOffsetY=5;
    c.drawImage(A.maniga,1040-w/2,120+12*p,w,190-12*p);
    c.restore();
    // Les mordasses segueixen el contorn de la roba en prémer.
    for(const d of [-1,1]){
      const hx=1040+81*d, ex=1040+(75-8*p)*d, ey=220+4*p;
      const px=1040+(34-11*p)*d,py=236+4*p;
      arm(c,A,hx,162,ex,ey,16);
      arm(c,A,ex,ey,px,py,15);
      arm(c,A,px+3*d,py-18,px-3*d,py+18,13);
      bolt(c,ex,ey,7);bolt(c,px,py,5);
      bolt(c,hx,162,12);c.drawImage(A['04-boto'],hx-8,154,16,16);
      if(p>.01&&!s.reduced)glint(c,px-2,py-14,6*p);
    }
    if(!s.outcome && s.drop>=0 && s.drop<.15){
      const h=7+420*s.drop*s.drop;
      oval(c,1040,306+h/2,4.7,h/2,'#d7ad72');oval(c,1039,305+h/2,3.8,h/2,'#fff9e4');
    }
    c.restore();
  }
  function wagon(c,A,x,w,a){
    // Partim de les rodes pintades del carro i les fem rodar sobre la via.
    const src=A['e-carro'];
    c.drawImage(src,0,0,332,76,x,540,w,36.1);
    for(const u of [61,269]){
      const cx=x+w*u/332,r=17.56;
      c.save();c.translate(cx,579.44);c.rotate(a);
      c.beginPath();c.arc(0,0,r,0,PI*2);c.clip();
      c.drawImage(src,u-37,46,74,74,-r,-r,r*2,r*2);
      c.restore();bolt(c,cx,579.44,4.7);
    }
  }
  const poses={
    '01-tinet':[460,488,.835,.243,0],
    '01-tinet-nas':[470,495,.69,.276,0],
    '01-tinet-esternut':[506,495,.81,.488,18],
    '01-tinet-aire':[470,495,.776,.32,0]
  };
  function moustache(c){
    const g=c.createLinearGradient(0,-5,0,13);
    g.addColorStop(0,'#fffdf4');g.addColorStop(.48,'#fff4cf');g.addColorStop(1,'#d89c65');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.beginPath();c.moveTo(-.5,4);
      c.bezierCurveTo(2,-4,9,-3,15,2);c.bezierCurveTo(21,8,26,6,26,1);
      c.bezierCurveTo(34,12,17,18,6,11);c.quadraticCurveTo(-3,9,-.5,4);
      c.lineWidth=1.1;c.strokeStyle='#9c5028';c.stroke();c.fillStyle=g;c.fill();
      oval(c,9,3,5,1.9,'#fff');oval(c,21,8,3,1.2,'#fff9eb');c.restore();
    }
  }
  function actor(c,A,s,jog){
    const a=s.age, happy=s.outcome==='cake', messy=s.outcome==='whiskers', quiet=s.reduced;
    let pose='01-tinet',jump=0,tilt=jog*.016,stretch=1;
    if(happy&&!quiet&&a<1.38){
      jump=34*max(0,sin(a*6.92))*exp(-1.16*a);
      if(a<.43)pose='01-tinet-aire';
      stretch=1-.045*exp(-(((a-.48)*13)**2));
    }else if(messy&&!quiet){
      if(a<.5){
        pose='01-tinet-nas';tilt+=.058-.131*smooth(a/.5);
        stretch=1+.035*sin(PI*a/.5);
      }else if(a<1.01){
        pose='01-tinet-esternut';
        tilt+=.10*sin((a-.5)*8)*exp(-2.2*(a-.5));
        stretch=1-.083*sin((a-.5)*6.15);
      }else tilt-=.04*sin((a-1.01)*9)*exp(-3.1*(a-1.01));
    }else if(!quiet&&s.outcome==='table'&&a<.87)pose='01-tinet-aire';
    else if(!quiet&&s.drop>.18&&!s.outcome)pose='01-tinet-aire';
    else if(!quiet)stretch+=.005*sin(s.t*3);
    const [iw,ih,nx,ny,shift]=poses[pose],h=153,w=h*iw/ih;
    shade(c,s.x-148,549,65,6,.68-jump*.012);
    c.save();c.translate(s.x-163+shift,547-jump+jog*1.35);c.rotate(tilt);c.scale(1,stretch);
    c.drawImage(A[pose],-w/2,-h*.966,w,h);
    if(messy){
      c.translate((nx-.5)*w-3,(ny-.966)*h+4);
      c.rotate(pose==='01-tinet-nas'?-.32:pose==='01-tinet-esternut'?.32:-.08);
      const pop=quiet?0:sin(a*25)*exp(-6*a);
      c.scale(1+.25*pop,1-.10*pop);moustache(c);
    }
    c.restore();
  }
  function puff(c,x,y,t,n,side=0){
    if(t<0||t>1)return;
    c.save();c.globalAlpha*=(1-smooth(t));
    for(let i=0;i<n;++i){
      const dx=side?62+17*(i%6):cos(i*2.39)*(47+(i*29%64));
      const dy=-65-29*(i%5),r=2+(i*11%4);
      const u=x+t*dx,v=y+t*dy+189*t*t;
      oval(c,u,v+.75,r+1,r+1,'#bf8146');oval(c,u,v,r,r,'#fffceb');
    }
    c.restore();
  }
  function draw(c,A,s){
    c.save();
    const {x,drop,outcome,age:a,reduced:q}=s,d=x-600;
    const jog=q?0:sin(d*.172)*sin(PI*unit(d/575));
    shade(c,x-71,597,189,12);
    // El topall de llançament queda a x-232, a l'altura de la blava.
    arm(c,A,x-229,553,x-195,553,12);arm(c,A,x-225,542,x-225,563,13);
    c.drawImage(A['04-boto'],x-231,545,12,12);
    arm(c,A,x-108,560,x-44,560,12);
    wagon(c,A,x-218,139,d/17.56);wagon(c,A,x-73,153,d/17.56);
    actor(c,A,s,jog);
    shade(c,x,547,79,6,.7);
    c.drawImage(A.pastis,x-72,464-jog,144,84);
    if(!outcome&&drop>=0){
      const h=310+420*drop*drop;
      // El primer fil queda amagat dins el broquet.
      const k=smooth(drop/.36),w=9+58*k;
      c.save();c.translate(1040,h);if(!q)c.rotate(.092*sin(drop*7));
      c.drawImage(A.nata,-w/2,-w*.97,w,w*.97);c.restore();
    }else if(outcome==='cake'){
      const delta=min(55,max(-55,s.markX||0));
      const mid=x+delta*(1-smooth(a/.57));
      const bounce=q?0:sin(24*a)*exp(-6*a),w=72+12*bounce,h=70-12*bounce;
      shade(c,mid,478-jog,39,7,.46);
      c.drawImage(A.nata,mid-w/2,478-h-jog,w,h);
      if(!q){
        puff(c,mid,470,a,10);
        for(let i=0;i<7;i++){
          const phase=i*PI/6;
          glint(c,x+73*cos(phase),468-76*sin(phase),4.4+3.45*sin(6*s.t+i*2.09));
        }
      }
    }else if(outcome==='whiskers'&&!q){
      puff(c,x-125,443,a,10);
      puff(c,x-94,474,a-.5,8,1);
    }else if(outcome==='table'){
      const spread=q?1:smooth(a/.19),w=71+30*spread,h=67-22*spread;
      shade(c,1040,614,w*.66,7,.49);
      c.drawImage(A.nata,1040-w/2,597-h+17*spread,w,h);
      if(!q)puff(c,1040,591,a,12);
    }
    c.restore();
  }
  return {draw,bag};
})();

/* rig.js */
/* EL BERENAR · front i darrere del cistell, politja i fulla amb molla.
   La trajectòria de la corda és tangent a la roda en tots dos extrems. */
const Rig=(()=>{
  const tau=Math.PI*2;
  const gold=['#69270a','#f0a229','#fff6a3','#df7f0e','#ffdb63','#8b3607'];
  const copper=['#542407','#9e4b10','#ea9634','#ffcb5b','#9c4209','#522006'];
  function blend(g,palette){palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));return g}
  function line(c,x,y,u,v,palette=gold){return blend(c.createLinearGradient(x,y,u,v),palette)}
  function oval(c,x,y,w,h,fill,edge,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function stud(c,x,y,r,gem=false){
    const gradient=c.createRadialGradient(x-.32*r,y-.5*r,r*.08,x,y,r);
    oval(c,x,y,r,r,blend(gradient,gem?['#ecffff','#44f8eb','#0097a4','#00394d']:['#ffffd8','#fff38c','#ffa313','#7c2801']),'#6b2e09',1);
  }
  function spindle(c,A,u,v,d){
    c.save();c.translate(u,v);
    // Muntura fixada a la paret, independent de la rotació del tambor.
    oval(c,0,1.5,26,26,'#4918078a');
    oval(c,0,0,25.5,25.5,line(c,-16,-23,14,24),'#662503',1.8);
    oval(c,0,0,22.5,22.5,'#632507');
    c.save();
    c.rotate(-d*55/22);
    c.beginPath();c.arc(0,0,18,0,tau);c.clip();
    c.drawImage(A['03-tambor'],-24,-24,48,48);
    c.restore();
    oval(c,0,0,18.3,18.3,null,line(c,0,-18,0,18),2.6);
    stud(c,0,0,6.6,true);
    c.restore();
  }
  function back(c,A,x,y,d){
    c.save();c.translate(x,y+55*d);
    const cx=22,cy=136-y-55*d,ex=959-x,ey=162-y-55*d;
    const dx=ex-cx,dy=ey-cy,r=22;
    const a=Math.atan2(dy,dx)-Math.acos(r/Math.hypot(dx,dy));
    const ax=cx+r*Math.cos(a),ay=cy+r*Math.sin(a),s=Math.atan2(ey-ay,ex-ax);
    // L'eix es fixa a la fusta i la corda continua per damunt de la ranura.
    spindle(c,A,cx,cy,d);
    const p=new Path2D();
    p.moveTo(0,-46);p.lineTo(0,cy);p.arc(cx,cy,r,Math.PI,tau+a);p.lineTo(ex,ey);
    c.lineJoin='round';c.lineCap='round';
    function cord(width,color){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
    c.save();c.translate(1,2.4);cord(7.5,'#38110476');c.restore();
    cord(7.4,'#491605');cord(5.5,'#ac540f');cord(3.1,'#faca57');
    c.save();
    c.setLineDash([1.2,5.1]);c.lineDashOffset=55*d;
    cord(3.6,'#fff0a4');
    c.restore();
    c.save();c.translate(ex,ey);c.rotate(s);
    // Tirador telescòpic, el passador de la mànega queda sempre a l'eix.
    const stem=-(15+23*d);
    c.fillStyle=line(c,0,-4,0,4);c.fillRect(stem,-3.8,-stem,7.6);
    c.beginPath();c.roundRect(stem-6,-7.5,16,15,3.8);
    c.fillStyle=line(c,0,-7.5,0,7.5);c.fill();
    c.strokeStyle='#7d3007';c.lineWidth=1.5;c.stroke();
    stud(c,stem+2,0,4,true);
    c.restore();
    // Un reflex recorre la corda en el sentit del senyal de càrrega.
    if(d>0&&d<1){
      const first=-46-cy,arc=(Math.PI+a)*r,last=Math.hypot(ex-ax,ey-ay);
      const q=(first+arc+last)*d,theta=Math.PI+(q-first)/r;
      const lx=q<first?0:q<first+arc?cx+r*Math.cos(theta):ax+(q-first-arc)*Math.cos(s);
      const ly=q<first?-46-q:q<first+arc?cy+r*Math.sin(theta):ay+(q-first-arc)*Math.sin(s);
      c.save();c.globalAlpha*=Math.min(1,d*14,(1-d)*11);
      oval(c,lx,ly,28,28,blend(c.createRadialGradient(lx,ly,0,lx,ly,28),['#ffffea','#ffda5799','#ffb23100']));
      oval(c,lx,ly,4,4,'#fffddf');c.restore();
    }
    // El nus envolta l'ansa. La boca del cistell ha de quedar lliure.
    oval(c,0,-44,7,10,null,'#65260b',5.4);
    oval(c,0,-44,7,10,null,line(c,-5,-54,5,-36),3.7);
    for(let i=0;i<3;i++){
      const v=-58+i*3;
      oval(c,0,v,5.5,2.1,line(c,0,v-2,0,v+2,copper),'#5f270a',.6);
    }
    c.save();c.shadowColor='#46170380';c.shadowBlur=6;c.shadowOffsetY=5;
    c.drawImage(A['03-cistell'],-66,-47,132,108);
    c.restore();
    oval(c,0,24,17.8,17.8,'#41200e');
    c.restore();
  }
  function front(c,A,x,y,d){
    c.save();c.translate(x,y+55*d);
    // La finestra del davant permet seguir la canica després de caure-hi.
    c.save();c.beginPath();
    c.moveTo(-66,-3);c.quadraticCurveTo(0,10,66,-3);c.lineTo(66,62);c.lineTo(-66,62);c.closePath();
    c.moveTo(16.5,24);c.arc(0,24,16.5,0,tau);
    c.clip('evenodd');
    c.drawImage(A['03-cistell'],-66,-47,132,108);c.restore();
    oval(c,0,24,19.5,19.5,null,'#542205',8);
    oval(c,0,24,19.5,19.5,null,line(c,-12,4,6,45),5.9);
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5+Math.PI*.25;
      stud(c,19.4*Math.cos(a),24+19.4*Math.sin(a),1.85);
    }
    oval(c,0,24,15.9,15.9,line(c,-12,10,12,39,['#ffffff8e','#c5f8ff30','#009cdc08','#b5ffff69']));
    c.beginPath();c.arc(0,24,13.4,3.6,4.55);
    c.strokeStyle='#fff9cead';c.lineCap='round';c.lineWidth=2;c.stroke();
    c.restore();
  }
  function leaf(c,A,x,y,angle,d){
    c.save();c.translate(x,y);
    const sy=d*23,h=44-8*d,top=sy+9;
    // Els plats de fusta conserven el gruix. Només s'estreny l'espiral.
    const sprite=A['e-molla'];
    oval(c,1,73,53,6,blend(c.createRadialGradient(0,73,1,0,73,53),['#351506a6','#6925006a','#69250000']));
    c.drawImage(sprite,0,288,240,88,-44,57,88,22);
    oval(c,0,60.8,34,4.2,line(c,0,57,0,65,copper));
    c.drawImage(sprite,0,75,240,229,-37,top+7,74,56-top);
    c.save();c.translate(0,sy);c.rotate(angle);
    c.drawImage(sprite,0,0,240,82,-39,6,78,16);
    c.save();c.shadowColor='#4c210887';c.shadowOffsetY=3;c.shadowBlur=4;
    c.drawImage(A['04-fulla'],-81,-h*.5,162,h);
    c.restore();
    c.restore();c.restore();
  }
  return {back,front,leaf};
})();

/* sorpreses.js */
/* Sorpreses desmuntables. L'escena les pot fer funcionar per contacte o amb un enllaç.
   Les coordenades dels retalls són les dels fulls originals del pont. */
const Surprise=(()=>{
  const {PI,sin,cos,min,max,exp,abs}=Math;
  const types={rabbit:'CONILL',frog:'GRANOTA',duck:'ANEGUET',boat:'BARCA',petals:'PÈTALS',horses:'CAVALLETS',theatre:'TEATRE',squirrel:'ESQUIROL',train:'TREN',butterfly:'PAPALLONA',treasure:'TRESOR',palace:'PALAU',balloon:'GLOBUS',sled:'TRINEU',fireflies:'LLUERNES',tinet:'EN TINET',meli:'NA MELI',star:'ESTRELLA',lantern:'FANAL'};
  const sprites={
    rabbit:'01-16 01-21 01-rabbit 01-ears',
    frog:'04-impuls 04-repos 04-vol 04-arribada 04-fulla 06-ones',
    duck:'06-ales 06-petit 06-ones 04-fulla',
    boat:'02-barca 06-ones v-bosc',
    petals:'e-flor e-flors',
    horses:'e-carrusel 05-estrella',
    theatre:'e-teatre e-telo 01-tinet 01-meli 01-meli-somriu 01-meli-riu 05-estrella',
    squirrel:'esquirol v-bosc',
    train:'locomotora nigul 03-biga v-corall',
    butterfly:'gira-sol papallona',
    treasure:'tresor diamant',
    palace:'palau v-corall',
    balloon:'globusblau nigul v-bosc',
    sled:'trineu regals neu',
    fireflies:'llum',
    tinet:'01-tinet 01-tinet-aire 01-tinet-esternut 01-tinet-nas',
    meli:'01-meli 01-meli-riu 01-meli-somriu e-flor',
    star:'05-estrella',
    lantern:'llum'
  };
  const needs=k=>(sprites[k]||'').split(' ').filter(Boolean);
  const assets=[...new Set(Object.keys(types).flatMap(needs))];
  const unit=x=>min(1,max(0,x)), smooth=x=>(x=unit(x),x*x*(3-2*x));
  const bugs=[[65,10,380,409],[542,9,397,418],[1077,9,384,420]];
  const poses=[[50,10,430,465],[545,10,430,465],[1000,0,532,478],[43,518,440,488],[514,518,475,489],[1060,518,445,489]];
  function draw(c,A,p,t=0,age=-1,reduced=false){
    const fired=age>=0,a=reduced&&fired?8:age,now=reduced?0:t,live=fired&&!reduced;
    const ease=(start,duration)=>smooth((a-start)/duration);
    const sway=(freq,decay=3)=>live?sin(a*freq)*exp(-a*decay):0;
    const phase=live?unit(a/.9):0;
    function put(key,x,y,w,h,ang=0,sx=1,box=null){
      const img=A[key];if(!img||w<=0||sx===0)return;
      if(h===undefined)h=box?w*box[3]/box[2]:w*img.height/img.width;
      const tr=ang!==0||sx!==1;
      if(tr){c.save();c.translate(x,y);c.rotate(ang);c.scale(sx,1);x=y=0}
      if(box)c.drawImage(img,box[0],box[1],box[2],box[3],x-w/2,y-h/2,w,h);
      else c.drawImage(img,x-w/2,y-h/2,w,h);
      if(tr)c.restore();
    }
    function tile(key,n,x,y,w,ang=0){put(key,x,y,w,w,ang,1,[n%4*280,Math.floor(n/4)*280,280,280])}
    function actor(key,x,feet,h,ang=0,flip=1,box=null){
      const i=A[key];if(!i)return;
      const w=h*(box?box[2]/box[3]:i.width/i.height);
      c.save();c.translate(x,feet);c.rotate(ang);put(key,0,-h/2,w,h,0,flip,box);c.restore();
    }
    function clip(x,y,w,h,fn){
      c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore();
    }
    function fade(k,fn){if(k<=0)return;c.save();c.globalAlpha*=unit(k);fn();c.restore()}
    function halo(x,y,r,intensity=1,color='#ffcb48'){
      if(intensity<=0)return;
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fffae5');g.addColorStop(.31,color+'b5');g.addColorStop(1,color+'00');
      c.save();c.globalAlpha*=unit(intensity);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
    }
    function shadow(x,y,r,h=7){
      const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#4719029c');g.addColorStop(.6,'#58230666');g.addColorStop(1,'#48220900');
      c.save();c.translate(x,y);c.scale(r,h);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
    function sparkle(x,y,r=5){
      if(r<=.05)return;
      halo(x,y,r*1.65,.85);
      c.save();c.fillStyle='#fffee6';c.beginPath();c.translate(x,y);c.scale(.65,1);
      c.moveTo(0,-r);
      for(let j=0;j<4;j++){c.quadraticCurveTo(.12*r,-.12*r,r,0);c.rotate(PI/2)}
      c.fill();c.restore()
    }
    function sprinkle(x,y,k=1){
      if(!live||phase>=1)return;
      for(let j=0;j<9;j++){
        const d=(1-(1-phase)**3)*k*(34+7*(j%3)),r=phase*1.4+j*2.39;
        sparkle(x+cos(r)*d,y+sin(r)*d*.78-16*phase,(1-phase)*(5+j%5))
      }
    }
    function bug(i,x,y,w,f=1){
      const frame=live?[0,1,2,1][(Math.floor(a*15)+i)%4]:i%3;
      halo(x-3*f,y+w*.25,w*.63,fired?.97:.32,'#ffdb34');
      put('llum',x,y,w,w*1.06,0,f,bugs[frame]);
    }
    c.save();c.translate(p.x,p.y);if(p.v===1)c.scale(-1,1);
    switch(p.k){
      case 'rabbit':{
        const up=ease(.08,.35),hop=live&&a>.38?Math.max(0,sin((a-.38)*11))*exp(-4*(a-.38))*12:0;
        shadow(0,52,48);
        put('01-16',0,17,94,72);
        clip(-33,-84,66,79,()=>{
          if(fired)put('01-rabbit',0,23-53*up-hop,47,59,.04*sway(14));
          else put('01-ears',0,-7-1.6*sin(now*2),45,17);
        });
        put('01-21',0,17,94,72);
        sprinkle(0,-11);
        if(fired)sparkle(3,14,4+sin(now*4)*2);
        break
      }
      case 'frog':{
        const step=ease(.16,.52),bend=ease(.0,.11)-ease(.16,.09)+ease(.55,.16)-ease(.71,.22);
        const fly=fired&&a>.17&&a<.68;
        const L=step*(1-step)*4;
        put('06-ones',0,44,124,27);
        put('04-fulla',0,36+4*bend,108,38,-sway(21)*.08);
        const key=!fired?'04-repos':fly?'04-vol':a<.17?'04-impuls':'04-arribada';
        actor(key,-7+13*step,37+4*bend-51*L,fly?53:!fired?76:a<.17?49:66,sway(17)*.12+(fly?step*.7-.25:0));
        if(fired&&a>.59)fade(1-ease(.68,.55),()=>put('06-ones',0,40,89+40*ease(.62,.44),28));
        break
      }
      case 'duck':{
        const jump=sin(PI*ease(.03,.54)),f=ease(.01,.7);
        put('06-ones',0,40,125,34);
        if(fired)put('04-fulla',-35+41*f,38,103*f,32,-.05*sway(16));
        actor(fired?'06-ales':'06-petit',-9+17*f,43-jump*31-f*6,84,.05*sin(now*1.6)+.14*sway(20),fired?-1:1);
        sprinkle(1,17,.75);break
      }
      case 'boat':{
        const u=ease(.13,.74),x=-14+27*u,d=.04*sin(now*2.8)+.22*sway(12);
        put('06-ones',1,32,126,30);
        if(fired){
          let f=ease(0,.35);
          tile('v-bosc',0,x,-52+47*f,41*f,-.2*(1-f)+d);
        }
        put('02-barca',x,9+1.6*sin(now*2.8)+3*sway(12),97,61,d);
        put('06-ones',x,36,101,17);
        if(fired)sparkle(x+20,7,5+2*cos(now*3));
        break
      }
      case 'petals':{
        shadow(0,49,49);
        put('e-flors',0,14+5*sway(15),98,75,-.06*sway(11));
        if(fired)for(let i=0;i<13;i++){
          const f=ease((i%5)*.05,.72+i%4*.13),side=i%2?1:-1;
          const spread=(i*17%13)/12,x=side*(f*(6+spread*51)+8*sin(PI*f));
          const y=4-4*f*(1-f)*(53+i%4*9)+f*(45-spread*spread*24+5*sin(i*7.1));
          put('e-flor',x,y,((i%3)*3+11)*min(1,f*7),undefined,i+f*PI*2)
        }
        break
      }
      case 'horses':{
        const wave=ease(.02,1.63);
        shadow(0,51,54);
        if(!fired)put('e-carrusel',0,-2,96,109);
        else{
          const horses=[0,1,2,3].map(i=>{
            const u=wave*PI*2.5+i*PI/2;
            return {x:sin(u)*29,z:cos(u)}
          }).sort((a,b)=>a.z-b.z);
          put('e-carrusel',0,39.8,96,26.6,0,1,[0,336,385,108]);
          for(const {x,z} of horses){
            const w=27.8+3.7*z;
            // Vareta vertical, darrere del cavallet.
            put('e-carrusel',x,7,3.8,43.6,0,1,[187,187,12,24]);
            put('e-carrusel',x,7+2.5*z,w,32.4,0,z>=0?1:-1,[128,203,135,133]);
          }
          put('e-carrusel',0,-33,96,48,0,1,[0,0,385,196]);
          put('05-estrella',0,-49,21+2*sin(now*3),undefined,wave*PI*2);
          sparkle(2,-50,3+2*sin(now*3));
        }
        sprinkle(0,6);break
      }
      case 'theatre':{
        shadow(0,52,60);
        put('e-teatre',0,0,124,112);
        const open=ease(0,.57),jump=sin(ease(.42,.38)*PI)*8;
        if(fired){
          actor('01-tinet',-18,35-jump,48);
          actor(a<.68?'01-meli':a<1.53?'01-meli-riu':'01-meli-somriu',19,35-8*sin(ease(.6,.4)*PI),47);
          put('05-estrella',0,-17-sin(now*2),20*open,undefined,.1*sin(now*3));
        }
        const w=41.4-35.9*open;
        for(const s of [-1,1])put('e-telo',s*(41-w*.5),3.7,w,67,0,-s,[0,0,252,516]);
        if(fired)sparkle(0,-17,2+1.8*cos(now*4));
        break
      }
      case 'squirrel':{
        shadow(0,48,52);
        let k=p.mail?(!fired?0:a<.44?2:1):!fired?0:a<.26?2:a<.63?3:a<1.18?4:5;
        actor('esquirol',4,48-max(0,sway(13))*18,101,.05*sway(15),1,poses[k]);
        if(p.mail){if(fired)sprinkle(7,-13,.69);break}
        if(!fired)tile('v-bosc',0,-45,27,36,-.2);
        else if(a<.26){
          const u=ease(.01,.25);
          tile('v-bosc',0,-45+20*u,27-40*sin(u*PI)-13*u,36+.9*sin(u*PI),-.2+.35*u);
        }
        if(k===5)sparkle(-19,16,4+1.8*cos(now*3));
        break
      }
      case 'train':{
        const go=ease(.05,.81),x=-11+20*go;
        shadow(0,48,61);
        put('03-biga',0,46,127,11);
        const y=1+2*sway(24);
        put('locomotora',x,y,102,79);
        // Les rodes giren amb el recorregut del tren. La biela uneix els dos eixos grans.
        if(live&&go<1){
          const rot=1.48*go;
          for(const [cx,cy,r,g] of [[99,290,61,rot],[232,298,54,rot],[347,314,35,rot*1.72]]){
            c.save();c.translate(x-51+cx*102/461,y-39.5+cy*79/357);c.rotate(g);
            c.beginPath();c.arc(0,0,r*.221,0,Math.PI*2);c.clip();
            put('locomotora',0,0,r*.443,r*.443,0,1,[cx-r,cy-r,r*2,r*2]);
            c.restore()
          }
          put('locomotora',x-14.4,y+25.8,36,7,.01,1,[84,278,162,32])
        }
        if(fired){
          for(let i=0;i<4;i++){
            const u=ease(.1*i,.88);
            fade(sin(PI*u),()=>put('nigul',x+23-35*u,-41-22*u,15+23*u))
          }
          tile('v-corall',11,x-7,-47,39*ease(.47,.57));
          sparkle(x+36,y+7,5+2*cos(now*3));
        }
        break
      }
      case 'butterfly':{
        const f=ease(.04,.5),g=ease(.23,.66);
        shadow(0,44,48);
        halo(0,0,59,f*.62);
        actor('gira-sol',0,43,76+18*f-12*sway(14),-.04*cos(now*2.3)+.12*sway(17));
        if(fired){
          const x=-9-19*g+6*sin(now*2)*g,y=5-39*g+4*cos(now*3);
          put('papallona',x,y,55*g,44*g,-.13-.23*g,.69+.26*cos(now*15));
          sparkle(6,-6,5+sin(now*3)*2)
        }
        break
      }
      case 'treasure':{
        const lift=ease(.02,.43);
        shadow(0,52,55);
        const z=27-29*lift;
        c.save();c.translate(0,3*sway(13));
        if(lift>0)clip(-52,-47,104,83,()=>put('tresor',0,4+35*(1-lift),100,100));
        if(lift<1)put('tresor',0,z-26,100,23,0,1,[0,0,400,92]);
        put('tresor',0,32.5,100,43,0,1,[0,228,400,172]);
        c.restore();
        if(fired){
          halo(0,-8,48,lift*.75);
          const f=ease(.19,.42);put('diamant',1,-7-23*f+1.8*sin(now*3),50*f,52*f,.13*sway(13));
          sparkle(9,-49,4+sin(now*3)*2);sprinkle(0,-13)
        }
        break
      }
      case 'palace':{
        const f=ease(.07,.53);
        shadow(0,50,53);
        halo(0,-2,74,.68*f,'#a2edff');
        actor('palau',0,50,91+4*sway(15));
        if(fired){
          tile('v-corall',5,0,-57+23*f,52*f,.2*sway(7));
          sparkle(0,-43,5+2*cos(now*3));
          for(let i=0;i<3;i++)sparkle((i-1)*19,i===1?10:17,2.7+1.5*sin(now*3+i))
        }
        break
      }
      case 'balloon':{
        const f=ease(.1,.94),dx=9*sin(now*1.8)*f;
        put('nigul',-5*f,35,110,39);
        if(fired)tile('v-bosc',3,28+5*cos(now*2),33-f*42,44*f,.08*cos(now*2));
        actor('globusblau',dx-15*f,39-20*f+2*sin(now*2.2),94-17*f,.036*cos(now*2.1)+sway(6)*.18);
        sparkle(-9+dx-15*f,-31-9*f,f*(4+1.5*sin(now*3)));break
      }
      case 'sled':{
        const f=ease(.12,.79),x=-10+21*f;
        shadow(0,53,64);
        put('neu',0,36,126,47);
        if(fired){
          const u=ease(.0,.35);
          actor('regals',x-11,-38+53*u,56*u,.14*sway(12))
        }
        put('trineu',x,10+3*sway(16),103,49,.03*sway(13));
        if(fired)sprinkle(x-16,15,.77);break
      }
      case 'fireflies':{
        put('llum',0,14,96,81,0,1,[1025,509,504,426]);
        const u=ease(.01,.57);
        if(fired)for(let i=0;i<3;i++){
          let x=PI*2*i/3+now*1.65;
          bug(i,u*45*sin(x),5-41*u+17*u*cos(x),u*30,cos(x)<0?-1:1)
        }
        else bug(1,5,-18+1.5*sin(now*3),47);
        halo(0,1,39,u*.76);break
      }
      case 'tinet':{
        const pose=!fired?'01-tinet':a<.34?'01-tinet-nas':a<.72?'01-tinet-esternut':'01-tinet-aire';
        let j=sin(PI*ease(.58,.42))*17;
        shadow(0,50,37);
        actor(pose,-5+(pose==='01-tinet-esternut'?12:0),49-j,110,.14*sway(12)+(fired?.03*cos(now*2):0));
        if(a>.52&&a<1.37)for(let i=0;i<5;i++){
          let v=ease(.53+i*.02,.57);
          sparkle(38+28*v*cos((i-2)*.49),-7+29*v*sin((i-2)*.49),5*sin(v*PI))
        }
        break
      }
      case 'meli':{
        const pose=!fired?'01-meli':a<.21?'01-meli-somriu':a<1.19?'01-meli-riu':'01-meli-somriu';
        const hop=live?abs(sin(a*8.46))*max(0,1-a*.97)*18:0;
        shadow(0,51,39);
        actor(pose,4,51-hop,109,sway(11)*.09);
        if(fired){put('e-flor',-34,35,31*ease(.4,.5),undefined,.45+sin(now*2)*.08);sprinkle(-18,-24,.64)}
        break
      }
      case 'star':{
        shadow(0,46,44);
        const h=ease(0,.48);
        halo(0,0,78,h*(.78+.14*sin(now*4)));
        put('05-estrella',0,5-9*h,78+12*h+8*sway(14),undefined,h*2*PI);
        if(fired){sprinkle(0,0);sparkle(0,-4,9+3*sin(now*4))}
        break
      }
      case 'lantern':{
        const u=ease(.01,.19);
        shadow(0,52,42);
        c.save();c.translate(0,-55);c.rotate(.17*sway(10));
        halo(0,68,85,.93*u);
        put('llum',0,54,67,108,0,1,[97,455,317,514]);
        if(fired){
          fade(u,()=>put('llum',0,54,67,108,0,1,[609,455,317,514]));
          halo(0,66,32,.39+.12*sin(now*4));
          sparkle(-4,66,6+1.8*sin(now*3))
        }
        c.restore();break
      }
    }
    c.restore()
  }
  return {draw,types,assets,needs}
})();

/* enginys.js */
/* EL MEU CIRCUIT · mecanismes de l'obrador.
   Les coordenades són locals a la peça. L'estat el decideix la simulació. */
const Engines=(()=>{
  'use strict';
  const types={wheel:'NÒRIA',lift:'ASCENSOR',lever:'PALANCA',gate:'BARRERA',spring:'MOLLA',fan:'VENTILADOR',
    magnet:'IMANT',brake:'RASPALL',mirror:'MIRALL',beam:'FOCUS',water:'DIPÒSIT',switch:'DESVIAMENT',
    drum:'TAMBOR',portal:'PORTAL',timer:'RELLOTGE',linkbasket:'POLITJA'};
  const {sin,cos,PI,max,min,exp,abs}=Math,tau=PI*2;
  const gold=['#713007','#efa537','#fff5a2','#f7a93e','#b75910','#fdb63b','#863707'];
  const rim=['#ed932f','#ffec93','#bc5d0b','#7b2c04','#ffbb33'];
  const cherry=['#820515','#dc1229','#ff7474','#ed1f31','#b00410','#63100b'];
  const teal=['#022c4d','#087f89','#aaffff','#00b9c1','#006675','#022b46'];
  const silver=['#5f4836','#b0c1c7','#ffffff','#b0cede','#597084','#f0f9ff','#896346'];
  const dark='#652807';
  const unit=v=>max(0,min(1,v));
  function blend(g,palette){palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));return g}
  function grad(c,x,y,u,v,pal=gold){return blend(c.createLinearGradient(x,y,u,v),pal)}
  function oval(c,x,y,w,h,fill,edge,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function box(c,x,y,w,h,r,fill,edge,width=1){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function gem(c,x,y,r,on){
    const g=blend(c.createRadialGradient(x-.35*r,y-.5*r,.1,x,y,r),on?
     ['#fffefa','#aefefa','#09bfd0','#016a79','#02313b']:['#fffbd3','#fff29a','#ee9c23','#bd5b03','#792700']);
    oval(c,x,y,r,r,g,dark,.9);
  }
  function stroke(c,pts,w,ink){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.lineWidth=w;c.strokeStyle=ink;c.stroke()
  }
  function cord(c,x,y,u,v,d){
    const pts=[[x,y],[u,v]];
    stroke(c,pts,5.4,'#602407');stroke(c,pts,3.8,'#e78d2a');
    c.save();c.setLineDash([2,4.35]);c.lineDashOffset=-d;stroke(c,pts,3,'#ffec9b');c.restore()
  }
  function flash(c,x,y,r,col,a){
    if(a<=.01)return;
    const g=blend(c.createRadialGradient(x,y,0,x,y,r),['#ffffec',col,col+'55',col+'00']);
    c.save();c.globalAlpha*=unit(a);oval(c,x,y,r,r,g);c.restore();
  }
  function sprite(c,A,k,x,y,w,h,shadow=false){
    if(shadow){c.save();c.shadowOffsetY=3.6;c.shadowBlur=4;c.shadowColor='#45160178'}
    c.drawImage(A[k],x,y,w,h);
    if(shadow)c.restore()
  }
  function hub(c,A,x,y,r,turn){
    c.save();c.translate(x,y);c.rotate(turn);sprite(c,A,'03-tambor',-r,-r,r*2,r*2);c.restore()
  }
  function wheel(c,A,d,t){
    // Les cassoletes pengen de cada eix. Es mantenen dretes durant el gir.
    c.save();c.rotate(d);
    sprite(c,A,'01-wheel',-83,-83,166,166,true);
    c.restore();
    for(let i=0;i<8;i++){
      const a=i*PI/4+d,x=79*cos(a),y=79*sin(a);
      c.save();c.translate(x,y);
      oval(c,0,2,17,13,'#430f0570');
      c.drawImage(A['e-noria'],240,2,88,71,-18,-10,36,29);
      gem(c,0,12,2.4);
      c.restore()
    }
    c.save();c.rotate(d);sprite(c,A,'06-roseta',-20,-20,40,40);c.restore();
  }
  function bucket(c,A,d,water,t,q){
    const h=62-124*d;
    if(water){
      // La columna de vidre deixa veure tant el nivell com el flotador.
      box(c,-36,-91,72,184,13,grad(c,-36,0,36,0,['#ffe3bd80','#e5ffff84','#d0f7ff26','#40999469','#effffe88']),'#6b4418',2);
      c.save();c.clip();c.beginPath();c.moveTo(-36,96);
      for(let x=-36;x<=36;x+=3)c.lineTo(x,h+9+sin(.13*x+3*t)*2.1+cos(.27*x-5.3*t)*.85);
      c.lineTo(36,96);c.closePath();
      c.fillStyle=grad(c,0,h+9,0,100,['#adffff','#33d6e0ef','#0095b6eb','#005783']);c.fill();
      c.strokeStyle='#e3ffff';c.lineWidth=1.6;c.stroke();
      for(let i=0;i<8;i++){
        const f=(t*.29+i*.423)%1;
        if(h<55)oval(c,sin(i*12+f)*26,90-f*(72-h),1+i%3,1+i%3,null,'#d7ffffc4',1)
      }
      stroke(c,[[-30,-79],[-30,80]],4,'#f1ffffc9');
      stroke(c,[[30,-75],[30,71]],2,'#ddffffb0');
      c.restore();
      for(const y of [-86,86]){
        box(c,-41,y-6,82,12,5,grad(c,0,y-6,0,y+6),dark);
        for(let x of [-34,34])gem(c,x,y,3)
      }
      for(let i=-6;i<=6;i++)stroke(c,[[19,i*11],[i%2===0?29:25,i*11]],1.6,'#733708ad');
      oval(c,0,h+20,32,8,grad(c,0,h+14,0,h+30,cherry),dark);
      oval(c,0,h+16,31,5,grad(c,0,h+13,0,h+23,rim),dark);
      oval(c,0,h+15,21,3.6,'#893b1a');
    }else{
      sprite(c,A,'04-guia',-18,-88,36,176,true);
      cord(c,-23,-73,-23,h,-h);cord(c,23,-73,23,h,h);
      for(let x of [-23,23]){
        hub(c,A,x,-74,11,(x<0?1:-1)*d*10);
        gem(c,x,-74,3.4)
      }
      cord(c,-22,-84,22,-84,-h);
      sprite(c,A,'01-bucket',-30,h-26,60,49,true);
      sprite(c,A,'03-biga',-36,h+19,72,10);gem(c,-28,h+23,3);gem(c,28,h+23,3)
    }
  }
  function basket(c,A,d){
    const y=d*30;
    box(c,-9,-70,33,12,5,grad(c,0,-70,0,-58),dark);
    cord(c,0,-60,0,-29+y,y);
    cord(c,28,-60,28,-21-y,-y);
    box(c,20,-28-y,16,23,4,grad(c,20,0,36,0),dark,1.3);
    gem(c,28,-19-y,3.4,true);
    hub(c,A,14,-60,16,-d*2.15);
    sprite(c,A,'03-cistell',-51,-35+y,102,83.5,true);
    oval(c,0,18+y,14,14,'#48210e');
    gem(c,0,-28+y,3.5)
  }
  function lever(c,A,d,v){
    const shift=v?15:0;
    c.save();c.translate(shift,9);
    c.beginPath();c.moveTo(-31,34);c.lineTo(-8,-4);c.lineTo(8,-4);c.lineTo(31,34);c.closePath();
    c.fillStyle=grad(c,-22,0,26,0,rim);c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
    gem(c,0,17,5.6,true);gem(c,-16,24,2.4);gem(c,16,24,2.4);
    sprite(c,A,'03-biga',-36,28,72,10,true);c.restore();
    c.save();c.translate(shift,0);c.rotate(.3*d-.15);c.translate(-shift,0);
    sprite(c,A,'06-balanci',-80,-10,160,20,true);
    for(const x of [-73,73])gem(c,x,0,4);
    gem(c,shift,0,10);gem(c,shift,0,6,true);c.restore()
  }
  function barrier(c,A,d){
    const top=-44-91*d;
    c.save();c.beginPath();c.rect(-15,-55,30,102);c.clip();
    c.save();c.translate(0,top);c.rotate(PI/2);
    sprite(c,A,'06-barrera',0,-9,88,18,true);c.restore();
    for(let i=0;i<3;i++)box(c,-9,top+19+i*21,18,8,2,grad(c,-9,0,9,0,cherry),dark);
    c.restore();
    const y=-49;
    box(c,-23,y-13,46,26,5,grad(c,-19,y-13,0,y+13),dark,1.6);
    for(let x of [-16,16])gem(c,x,y,3.4);
    if(d>.88)gem(c,0,y,9,true);
    else sprite(c,A,'04-boto',-9,y-9,18,18)
  }
  function spring(c,A,age,v,d){
    const release=age<0?0:age;
    const l=age>=0&&age<1?sin(13*release)*exp(-4.3*release)*29:0;
    const len=69-16*v+l;
    c.save();c.rotate(PI/2);
    sprite(c,A,'e-molla',-28,46-len,56,len,true);c.restore();
    box(c,-50,-32,11,64,4,grad(c,-50,0,-39,0),dark);
    for(let y of [-24,24])gem(c,-44,y,3.4,true);
    box(c,len-48,-26,9,52,4,grad(c,len-48,0,len-39,0,v?cherry:teal),dark,1.2)
  }

  function fan(c,A,v,t){
    // Ventilador lleugerament de perfil. Les cintes mostren d'on surt l'aire.
    const speed=v?8:4.7;
    box(c,-34,-16,23,32,8,grad(c,0,-16,0,16),dark,2);
    sprite(c,A,'03-coure',-46,-23,27,46,true);
    c.save();c.translate(-4,0);c.scale(.7,1);
    oval(c,0,0,46,46,'#301913a1',dark,2);
    c.rotate(speed*t);
    for(let i=0;i<5;i++){
      c.rotate(tau/5);c.beginPath();c.moveTo(-4,-6);
      c.bezierCurveTo(-40,-31,-11,-54,3,-37);c.bezierCurveTo(10,-30,3,-23,5,-4);
      c.closePath();c.fillStyle=grad(c,-21,-28,6,-36,['#063e51','#22b8be','#99ffff','#00848b','#01414a']);
      c.fill();c.strokeStyle='#ffcb54';c.lineWidth=1.55;c.stroke();
    }
    c.restore();
    for(let r of [45,47])oval(c,-4,0,r*.7,r,null,grad(c,-32,-21,23,34),3.7);
    for(let i=0;i<8;i++){const a=i*PI/4;gem(c,-4+32*cos(a),46*sin(a),2.1)}
    sprite(c,A,'06-roseta',-14,-12,21,24);
    for(let i=-1;i<=1;i++){
      const dots=[];
      for(let j=0;j<=12;j++)dots.push([20+j*(v?2.45:1.88),i*19+sin(speed*t-j*.72)*j*.32+i*j*.19]);
      stroke(c,dots,4,'#22576a96');stroke(c,dots,2.4,'#cfffff');
    }
  }
  function magnet(c,A,t,v){
    for(let i=0;i<2;i++){
      c.beginPath();c.moveTo(22,-29);c.lineTo(-9,-29);c.arc(-9,0,29,-PI/2,-3*PI/2,true);c.lineTo(22,29);
      c.lineWidth=i?21:24;c.strokeStyle=i?
        grad(c,0,-40,0,40,['#9d190d','#ff8a75','#cd1415','#80000b','#df221d','#fe6655','#c7100e','#710706']):'#561207';c.stroke()
    }
    c.beginPath();c.moveTo(21,-34);c.lineTo(-8,-34);c.arc(-8,-5,29,-PI/2,-PI*1.5,true);c.lineTo(20,24);
    c.strokeStyle='#ffd2a685';c.lineWidth=1.6;c.stroke();
    for(const y of [-29,29]){
      box(c,15,y-11,28,22,4,grad(c,0,y-11,0,y+11,silver),'#62200e',1.45);
      box(c,11,y-13,8,26,2,grad(c,0,y-13,0,y+13),dark);
      oval(c,42,y,3.8,10.4,grad(c,39,y-10,46,y+6,silver),'#734528');
      gem(c,-8,y,3.7,y>0)
    }
    for(let i=0;i<(v?3:2);i++){
      c.save();const r=8+i*8;c.globalAlpha=.6+.2*sin(t*4+i);
      c.beginPath();c.ellipse(32,0,r*.6,r*1.38,0,-PI*.55,PI*.55);
      c.strokeStyle='#fff9ab';c.lineWidth=2;c.stroke();c.restore()
    }
  }
  function brush(c,A,a,v){
    const y=v?14:3;
    box(c,-36,-29,72,48,8,grad(c,-36,0,36,0,['#74290c70','#38130795','#77260882']),'#6b2708',1.35);
    for(let i of [-32,32])box(c,i-2,-30,4,52,1,grad(c,i-2,0,i+2,0),dark,1);
    box(c,-4,-44,8,29,2,grad(c,-4,0,4,0),dark);
    sprite(c,A,'03-biga',-46,20,92,12,true);
    for(let x of [-37,37])gem(c,x,26,4);
    c.save();c.translate(0,y);
    c.rotate(a>=0?.14*sin(a*22)*exp(-a*4):0);
    sprite(c,A,'raspall',-43,-42,86,48,true);c.restore();
    box(c,-11,-51,22,13,5,grad(c,-11,-46,11,-46),dark);
    gem(c,0,-45,5,v)
  }
  function mirror(c,A,age){
    sprite(c,A,'03-tambor',-22,-15,44,44,true);
    box(c,-54,-10,108,20,7,grad(c,0,-10,0,10),dark,2);
    box(c,-47,-8,94,12,4,grad(c,0,-8,0,4,['#265a72','#86d3ec','#fff','#cdf6ff','#729db1']),'#824305',1.3);
    for(let x of [-27,-17,16]){
      stroke(c,[[x,-6],[x-8,2]],5.2,'#ffffffcd')
    }
    for(let x of [-50,50])gem(c,x,0,6,true);
    gem(c,0,18,6);
    if(age>=0)flash(c,0,0,31,'#b9ffff',.46*exp(-age*3));
  }
  function lamp(c,A,v,age){
    const on=age>=0;
    oval(c,-24,0,20,21,grad(c,0,-19,0,22),dark,1.5);
    sprite(c,A,'03-biga',-36,-15,31,30,true);
    c.beginPath();c.moveTo(-17,-17);c.lineTo(28,-33);c.lineTo(28,33);c.lineTo(-17,17);c.closePath();
    c.fillStyle=grad(c,0,-32,0,29,['#29111c','#a84412','#f9ae3a','#bc5815','#6a2507','#ffab33','#58240c']);
    c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke();
    for(const x of [-20,-7]){
      const h=x===-20?38:47;
      box(c,x,-h*.5,7,h,3,grad(c,0,-h*.5,0,h*.5),dark)
    }
    oval(c,28,0,15,34,grad(c,13,-24,36,16),dark,1.6);
    const col=v?'#98ffff':'#fff476';
    oval(c,30,0,10.5,29,grad(c,18,-20,38,10,on?['#ffb300','#ffffe5',col]:['#49758e','#e7ffff','#62b2bd','#235471']),dark);
    if(on)flash(c,39,0,42,col,.95);
    gem(c,-24,0,6,true)
  }
  function diverter(c,A,d,t){
    sprite(c,A,'01-26',-42,-42,84,84,true);
    c.save();c.rotate(d>.5?.48:-.48);
    c.beginPath();c.moveTo(-24,-5.7);c.lineTo(4,-5.7);c.lineTo(4,-15);c.lineTo(25,0);
    c.lineTo(4,15);c.lineTo(4,5.7);c.lineTo(-24,5.7);c.closePath();
    c.fillStyle=grad(c,0,-10,0,10,['#ffd879','#fff9bd','#ffc146']);
    c.fill();c.strokeStyle='#632505';c.lineWidth=1.25;c.stroke();
    c.restore()
  }
  function drum(c,A,age,v){
    const squash=age<0?0:14*sin(min(PI,age*22));
    c.save();c.translate(0,squash);c.scale(1,1-squash/42);
    box(c,-51,1,102,39,9,grad(c,-51,4,51,9,v?teal:cherry),dark,1.4);
    for(let i=0;i<6;i++) {
      const x=-47+15.6*i;
      let pts=[[x,5],[x+7.8,34],[x+15.6,5]];stroke(c,pts,3.6,'#7f3614');stroke(c,pts,2.1,'#ffe491')
    }
    for(let j of [3,36]) {
      box(c,-54,j-4,108,9,3,grad(c,0,j-4,0,j+5),dark);
      for(let x=-47;x<=48;x+=15.6)gem(c,x,j,2)
    }
    oval(c,0,-1,54,9,grad(c,0,-10,0,9,['#b37636','#fcf0ab','#fff2c3','#e28332']),dark,1.2);
    oval(c,0,-1,50,6,null,'#fff6b8',1.2);
    c.restore()
  }
  function portal(c,A,t,age,v){
    const col=v?'#90ffff':'#de9dff',pal=v?['#002337','#063a58','#21d6d7','#72fff3']:['#1f093c','#642786','#b65bd9','#f4beff'];
    oval(c,0,0,44,44,blend(c.createRadialGradient(0,0,1,0,0,44),pal),dark,1.4);
    c.save();c.rotate(t*(v?-1:1)*.52);
    for(let j=0;j<4;j++){
      c.rotate(PI/2);
      c.beginPath();c.moveTo(1,-5);c.bezierCurveTo(-23,-2,-27,34,5,40);
      c.strokeStyle=grad(c,0,-5,0,40,[col+'15',col+'70','#ffe4f9']);c.lineWidth=2.2;c.stroke();
      for(let i=0;i<4;i++){const r=12+i*7,a=i*3.47+j*6.41;oval(c,r*cos(a),r*sin(a),1.2,.97,'#fffbd8')}
    }
    c.restore();
    sprite(c,A,'e-aro',-47,-47,94,94);
    for(let k=0;k<8;k++)gem(c,42*cos(k*PI/4),42*sin(k*PI/4),k%2?3:5,v);
    if(age>=0)flash(c,0,0,48,col,exp(-age*3.7))
  }
  function timer(c,A,d,v){
    sprite(c,A,'01-26',-45,-45,90,90,true);
    oval(c,0,0,33,33,blend(c.createRadialGradient(-7,-8,2,0,0,34),['#ffffe8','#fff3c9','#f0c672','#a4713c']),dark,1);
    for(let i=0;i<24;i++){
      const a=i*PI/12,l=i%2?28:25;
      stroke(c,[[l*cos(a),l*sin(a)],[30*cos(a),30*sin(a)]],i%2?1.1:2.4,i%6?'#803e13':'#830224')
    }
    c.save();c.rotate((v?-.7:.7)+(v?1:-1)*d*tau);
    stroke(c,[[0,5],[0,-23]],4,'#74210a');stroke(c,[[0,4],[0,-22]],1.5,'#ed5f36');c.restore();
    stroke(c,[[0,0],[-13,-3]],3.4,'#52240e');gem(c,0,0,5,true);
    box(c,-8,-51,16,8,3,grad(c,-7,0,7,0),dark)
  }
  function draw(c,A,p,t,age,state,reduced){
    const v=p.v?1:0,d=unit(Number.isFinite(state)?state:0),a=reduced?-1:age;
    t=reduced?0:t;
    c.save();c.translate(p.x,p.y);if(p.a)c.rotate(p.a);c.lineJoin='round';c.lineCap='round';
    switch(p.k){
      case 'wheel':wheel(c,A,(v?-1:1)*d*PI,t);break;
      case 'lift':case 'water':bucket(c,A,d,p.k==='water',t,reduced);break;
      case 'lever':lever(c,A,d,v);break;
      case 'gate':barrier(c,A,d);break;
      case 'spring':spring(c,A,a,v,d);break;
      case 'fan':fan(c,A,v,t);break;
      case 'magnet':magnet(c,A,t,v);break;
      case 'brake':brush(c,A,a,v);break;
      case 'mirror':mirror(c,A,a);break;
      case 'beam':lamp(c,A,v,age);break;
      case 'switch':diverter(c,A,d,t);break;
      case 'drum':drum(c,A,a,v);break;
      case 'portal':portal(c,A,t,a,v);break;
      case 'timer':timer(c,A,d,v);break;
      case 'linkbasket':basket(c,A,d);break;
    }
    c.restore()
  }
  return {draw,types}
})();

/* plans.js */
// Cada invent és una col·lecció de peces individuals. Cap èxit es força en carregar-lo.
const paths={rail:'RAMPA',scoop:'CORBA',loop:'LLAÇ',tube:'TUB',up:'PUJADA',ice:'GEL',wave:'ONES',cross:'PONT',cup:'COPA',extra:'CANICA'};
const machines={leaf:'FULLA',bell:'CAMPANA',flower:'FLOR MUSICAL',...Engines.types};
const forms={...paths,...machines,...Surprise.types};
const boxes=[paths,machines,Surprise.types];
const piece=(k,x=0,y=0,a=k==='rail'?.15:0,w=184,v=0)=>({k,x,y,a,v,...(isTrack({k})?{w:k==='loop'?loopW:w}:{}),...(Surprise.types[k]?{surprise:true}:{}),...(k==='extra'?{mat:1}:{})});
const worlds=['l-invent',...Array.from({length:18},(_,i)=>String(i+7).padStart(2,'0')+'-fons')];
const ideaNames=['EL CONCERT DEL CONILL NEGRE','EL CORREU PELS AIRES','LA FIRA DE MITJANIT','LA PERLA VIATGERA','EL BERENAR D’EN TINET','LA VOLTA AL LLAC','LA VOLTA AL PORT','LA VOLTA DE LA LLUM'];
function blank(){return {...initial(true),links:[],width:1280,mat:0,bg:0}}
const lookOf=n=>n===20?14:n>=7?n-6:[0,4,0,2,1,18,0][n]||0;
function plan(n,cfg=null){
 const v=cfg?.v||[],z=n===20?{...initial(),links:[],mat:0,width:1280}:blank();
 Object.assign(z,{bg:lookOf(n),n,snapshot:cfg?clone(cfg):null});
 const put=(...a)=>z.items.push(piece(...a))-1;
 const chain=(...ids)=>ids.slice(1).forEach((dest,i)=>z.links.push([ids[i],dest]));
 const ramp=(x,y,a=.12,w=207)=>put('rail',x,y,a,w);
 const target=id=>z.goal=id;
 const pair=(x,y,kind,ax,ay)=>{const a=put('linkbasket',x,y),j=put(kind,ax,ay);chain(a,j);target(j);return a};
 switch(n){
 case 1:{
  const r=ramp(480,327,.16,192),f=put('flower',665,382),cup=put('cup',788,487),hat=put('rabbit',1090,335);
  chain(cup,hat);target(hat);if(cfg?.side==='B')z.items[r].a=-.14;break}
 case 2:{
  const k=put('drum',475,344),b=put('boat',1081,471),c=put('cup',874,323);
  chain(c,b);target(b);if(cfg?.fitted===false)z.items[k].x=612;break}
 case 3:{
  put('tube',437,237,0,214);put('portal',655,282);put('portal',904,173,.15);
  const c=put('cup',1164,410);if(cfg?.pos===670)z.items[2].x-=125;target(c);break}
 case 4:{
  const a=put('leaf',470,325),r=put('frog',780,456),b=put('leaf',808,326,-.055);chain(a,r);
  target(put('cup',1121,364));if(cfg?.high===0)z.source.f=.28;break}
 case 5:{
  const colors=[put('flower',437,285),put('bell',670,226),put('flower',852,329)];
  const p=put('leaf',493,362),m=put('meli',1100,457);
  chain(colors[0],colors[1],colors[2],m);target(m);
  if(cfg?.places){let ids=cfg.places.flatMap((e,i)=>e==null?[]:[i]);z.items[colors[0]].x=395+ids[0]*45;z.items[colors[2]].x=720+ids[1]*68}break}
 case 6:{
  const f=put('linkbasket',513,365),a=put('duck',840,451),b=put('duck',1102,440,0,0,1),h=put('timer',899,230);
  chain(f,a,h,b);target(b);if(cfg?.fitted){if(!cfg.fitted[1])z.links.pop();if(!cfg.fitted[0])z.items[f].x-=120}break}
 case 7:{
  const l=put('leaf',458,322),v=put('flower',629,174),p=put('petals',903,301),b=put('butterfly',1117,465);
  chain(v,p,b);target(b);if(cfg?.ram)z.items[l].a=.1;break}
 case 8:{
  put('wheel',517,281);const f=put('flower',685,287),c=put('cup',793,452),t=put('horses',1078,376);chain(c,t);target(t);if(cfg?.riu)z.source.f=.18;break}
 case 9:{
  const k=put('cross',478,324,.19,220),x=put('extra',625,133),s=put('switch',780,427),f=put('cup',625,507),r=put('flower',901,347),g=put('cup',1164,530);
  chain(f,r);target(g);if(cfg?.enllac)z.items[s].v=1;break}
 case 10:{
  const a=put('linkbasket',517,365),b=put('timer',734,182),t=put('theatre',973,337),p=put('petals',1174,455);chain(a,b,t,p);target(t);if(cfg?.telofre)z.items[b].v=1;break}
 case 11:{
  const extra=put('extra',507,355,0,0,1);z.items[extra].mat=2;
  const bell=put('bell',597,492),flower=put('flower',856,291),star=put('star',1112,400);
  chain(bell,flower,star);target(star);if(cfg?.forca)z.mat=2;break}
 case 12:{
  let eff=['star','rabbit','frog','boat','horses','petals','star'];
  const b=put('linkbasket',523,376),t=put('theatre',804,264),l=put(eff[cfg?.acte0??1],1006,182),h=put(eff[cfg?.acte1??5],1107,426);
  chain(b,t,...(cfg?.ordre?[h,l]:[l,h]));target(t);break}
 case 13:{
  let r=put(cfg?.piece==='curve'?'scoop':'rail',480,323,.15,164);
  z.source.f=[.34,.16,.03][cfg?.height??2];const q=pair(778,503,'squirrel',1087,364),b=put('bell',612,172);chain(b,z.goal);z.items[z.goal].mail='to';
  if(cfg?.piece===null)z.items[r].x+=125;break}
 case 14:{
  const n=put('wheel',520,282);put('flower',755,383);const f=put('bell',863,475),h=put('horses',1105,353);chain(n,h);chain(f,h);target(h);
  z.items[n].x+=((v[2]??1)-1)*54;if(v[1]===0)z.items[n].y-=65;break}
 case 15:{
  put('leaf',465+(v[2]??1)*19,337,((v[1]??1)-1)*.15);z.source.f=v[0]===0?.19:.04;
  const f=put('flower',774,225),b=put('butterfly',1075,400);chain(f,b);target(b);break}
 case 16:{
  let r=ramp(475,326,.13,148+(v[2]??1)*32),f=put('linkbasket',772,480),b=put('timer',879,183,0,0,v[1]===2?1:0),tr=put('train',1110,407);chain(f,b,tr);target(tr);break}
 case 17:{
  const a=put('cup',500,346),b=put('beam',648,432),r=put('mirror',899,432,-.39+((v[1]??1)-1)*.25),p=put('lantern',1116,218+((v[2]??1)-1)*48);
  chain(a,b);target(p);break}
 case 18:{
  let b=put('linkbasket',497+(v[1]??1)*11,362);let y=put('extra',870,138),g=put('gate',870,291),bell=put('bell',855,503),f=put('fireflies',1145,301);
  chain(b,g);chain(bell,f);target(f);if(v[0])z.source.f=.26;if(v[2])z.items[y].x+=v[2]*18;break}
 case 19:{
  let k=put('boat',636+((v[2]??1)-1)*54,442),a=put('linkbasket',500,349),g=put('gate',963,299,0,0,v[3]?1:0),q=put('extra',963,137),h=put('treasure',965,491);
  chain(a,k,g);target(h);if(v[0]===1)z.source.f=.32;break}
 case 20:if(v.length){z.blue=[.04,.29,.51][v[2]]??.04;z.source.f=v[0]?.05:.2;if(v[1])z.items[0].a=-.1}break;
 case 21:{
  const li=put('water',529,315),gate=put('gate',712,241,0,0,v[1]===0?0:1),c=put('cup',731,477),p=put('palace',1063,335);chain(c,p);target(p);
  z.items[li].y+=((v[2]??1)-1)*35;break}
 case 22:{
  const s=put('spring',489,329,-.36,0,v[0]===2?1:0),f=put('fan',712,427,-1.15),p=put('balloon',1084,356);
  const x=put('extra',739,150+(v[1]??0)*30);chain(s,x);chain(f,p);target(p);z.items[f].x+=((v[2]??1)-1)*50;break}
 case 23:{
  z.source.f=cfg?clamp((100-v[0])*.005):.05;put('ice',497,333,.108,232);const b=put('brake',683,371,0,0,v[1]===2?1:0),r=put('sled',731+(v[2]??1)*49,492),a=put('star',1111,309);
  chain(r,a);target(r);break}
 case 24:{
  z.mat=4;z.source.f=[.34,.18,.05][cfg?.height??2];
  const d=put('leaf',471,322,((cfg?.wedge??1)-1)*.12),f=put('bell',785,257+((cfg?.rope??1)-1)*61),l=put('lantern',963,437),w=put('fireflies',1132,235);
  chain(f,l,w);target(w);break}
 }
 return z
}
function idea(n){
 if(n===6)return port();
 if(n===7)return lights();
 if(n===5)return viatge();
 let z=plan([8,13,14,23,20][n]);z.idea=n;
 if(n===0){
  z.items[3]=piece('rabbit',1092,385);z.items.push(piece('flower',769,188),piece('theatre',1089,174));z.links=[[0,4],[4,1],[2,5],[5,3]];
 }else if(n===1){
  mailIdea(z);
 }else if(n===2){
  z.bg=18;z.mat=4;z.items=[z.items[0],piece('beam',658,398),piece('mirror',880,398,-.38),piece('lantern',1087,202),piece('fireflies',1121,478)];z.items.push(piece('lantern',1003,153),piece('bell',1159,307));z.items[2].sweep=0;
  z.links=[[0,1],[3,6],[6,4]];z.goal=4;
 }else if(n===3){
  z.items=[piece('ice',497,333,.108,232),piece('brake',685,372),piece('sled',860,456),piece('water',1050,395),piece('extra',1050,152),piece('palace',1188,410)];z.items[4].mat=2;z.items.push(piece('gate',1050,250,0,0,0));z.links=[[1,2],[2,6]];z.goal=5;
 }
 return z
}

/* viatge.js */
// La volta al llac. Tots els moviments surten de la física ordinària del taller.
function viatge(){
 const m=blank();
 Object.assign(m,{idea:5,width:2560,height:1440,bg:0,ballSize:.75,defaultSize:.75});
 Object.assign(m.source,{sz:.75,f:.05,u:410,v:390});
 const add=(k,x,y,v=0,a=0,sz=.75,w=0)=>m.items.push({...piece(k,x,y,a,w,v),sz,...(k==='loop'?{w:loopW*sz}:{})})-1;
 function road(x,y,parts){
  for(const [k,u,v] of parts){
   add(k,(x+u)/2,(y+v)/2,0,Math.atan((v-y)/(u-x)),.75,Math.hypot(u-x,v-y));
   x=u;y=v
  }
 }
 // El llaç rep tota l'embranzida de la sortida. El llavi de fusta llança la canica a la fulla.
 const w=loopW*.75;
 add('loop',410+w/2,390,0,0,.75,w);
 road(410+w,390,[['rail',580+w,340]]);
 add('leaf',890,395);
 road(1000,325,[['ice',1260,325]]);add('extra',1320,325,1);
 add('cup',1304,485,0,0,1);add('switch',1460,380,0,-PI/12,1);
 // Per dalt, la carena i la nòria. Per baix, la campana fa de banda.
 road(1540,355,[['rail',1830,327],['up',2080,341],['ice',2220,347]]);
 add('wheel',2445,620,1,0,1);
 road(2320,573,[['rail',2010,631],['wave',1740,681],['rail',1440,683]]);
 add('water',1234,735,1,0,1);
 add('bell',1660,500,0,0,1);
 // El dipòsit recull totes dues rutes. El tambor i la molla canvien el sentit.
 road(1140,703,[['ice',872,736],['up',602,745]]);
 add('drum',475,885,0,.12,1);
 add('spring',226,1027,0,-PI/6);
 road(420,980,[['wave',720,1025],['rail',994,996]]);
 add('leaf',1094,1045);
 // Amb la fulla a sota, la blava bota al pont. Si la retiram, cau al camí inferior.
 road(1170,1006,[['ice',1424,1006],['rail',1660,988],['wave',1920,995]]);
 road(1180,1162,[['rail',1470,1215],['ice',1790,1192]]);
 add('leaf',1915,1241,0,0,.75);
 const finish=add('cup',2241,1153,0,0,1);
 add('spring',1990,1040);
 m.goal=add('treasure',2454,1151,0,0,1);
 m.links.push([finish,m.goal]);m.prize='HAS TROBAT EL TRESOR!';
 return m
}

/* voltes.js */
function voltaKit(idea,bg,width=2560,height=1080){
 const m=blank();
 Object.assign(m,{idea,width,height,bg,ballSize:.75,defaultSize:.75});
 Object.assign(m.source,{sz:.75,f:.05});
 const add=(k,x,y,v=0,a=0,sz=.75,w=0)=>m.items.push({...piece(k,x,y,a,w,v),sz})-1;
 function rail(k,x,y,z,t,sz=.75){return add(k,(x+z)/2,(y+t)/2,0,Math.atan2((t-y)*Math.sign(z-x),Math.abs(z-x)),sz,hypot(z-x,t-y))}
 function link(...ids){for(let i=1;i<ids.length;i++)m.links.push([ids[i-1],ids[i]])}
 const figure=(k,x,y,sz=1)=>add(k,x,y,0,0,sz);
 return {m,add,rail,link,figure}
}
function port(){
 const {m,add,rail,link,figure}=voltaKit(6,0);
 rail('tube',330,237,550,237);
 rail('cross',550,237,826,390);
 rail('scoop',826,390,1080,405);
 add('brake',1150,425,1);
 add('lift',1210,445,0,0,1);
 rail('up',1290,417,1520,425);
 const bucket=add('linkbasket',1585,520,0,0,1);
 const gate=add('gate',1905,249,0);
 const seed=add('extra',1905,140,0);m.items[seed].mat=2;
 link(bucket,gate);
 add('portal',1905,390,0,0,1);
 add('portal',1525,154,0,PI,1);
 rail('wave',1440,178,1240,186);
 rail('tube',1240,186,1060,185);
 rail('rail',1060,185,829,193);
 rail('rail',829,193,549,430,1);
 const lever=add('lever',425,575,0,.96,1);
 const wind=add('fan',854,710,1,-1.32,1);
 add('brake',1110,704,1,0,1);
 rail('rail',1160,810,1450,828);rail('tube',1450,828,1720,815);rail('ice',1720,815,1940,796);
 const mag=add('magnet',2015,787,1,0,1);
 const cup=add('cup',1985,896,0,0,1);
 link(3,seed);
 const clock=add('timer',2100,590,1,0,1);
 const train=figure('train',2300,586),boat=figure('boat',2160,898),duck=figure('duck',2340,883);
 link(mag,clock,train);link(cup,boat,duck);
 const frog=figure('frog',1088,535);link(4,frog);
 const tinet=figure('tinet',634,699);
 link(lever,tinet);
 const petals=figure('petals',948,755);
 link(wind,petals);
 const squirrel=figure('squirrel',1700,512);link(bucket,squirrel);
 const balloon=figure('balloon',252,470);link(lever,balloon);
 return m
}
function lights(){
 const {m,add,rail,link,figure}=voltaKit(7,18,2560,1440);m.mat=4;
 rail('wave',330,237,595,241);rail('up',595,241,832,244);
 const tap=add('cup',908,345,0,0,1);
 const beam=add('beam',1120,189,0,PI/2,1);
 const mirror=add('mirror',1120,503,0,PI/4,1);
 const star=figure('star',1760,503);
 const lamp=figure('lantern',1746,630);
 link(tap,beam);
 const blue=add('extra',2250,154);m.items[blue].mat=0;
 const red=add('extra',2250,697);m.items[red].mat=3;

 rail('ice',2310,220,2010,261);rail('tube',2010,261,1720,278);rail('ice',1720,278,1440,285);rail('tube',1440,285,1200,310);
 add('bell',1014,603,0,0,1);
 rail('rail',2310,777,2020,842);rail('wave',2020,842,1750,859);rail('rail',1750,859,1470,871);rail('ice',1470,871,1200,887);
 rail('tube',1200,887,918,897);rail('rail',918,897,637,905);rail('tube',637,905,371,910);
 add('drum',213,1065,0,.98,1);rail('ice',1030,1110,1320,1130);
 add('water',1500,1090,0,0,1);
 rail('rail',1595,1060,1830,1070);rail('up',1830,1070,2050,1085);rail('ice',2050,1085,2270,1100);
 const finish=add('cup',2397,1200,0,0,1);
 figure('fireflies',451,163);
 const flower=add('flower',887,275,0,0,.75);
 const palace=figure('palace',2005,413),sled=figure('sled',1475,167);
 const horses=figure('horses',1990,664),butterfly=figure('butterfly',1540,732);
 const hat=figure('rabbit',312,676);
 const meli=figure('meli',2130,1224),theatre=figure('theatre',2370,968);
 link(star,palace,blue);link(11,sled);link(lamp,horses,red);link(15,butterfly);
 link(21,hat);
 link(26,meli);link(finish,theatre);
 return m
}

/* correu.js */
/* El moviment del carro depèn del senyal de l'esquirol. El sobre, un cop deixa
   el carro, pot arribar a un tren, un globus, una ràfega d'aire o la taula. */
function mailIdea(z){
  z.items[2]=Object.assign(piece('squirrel',506,169,0,0,1),{mail:true});
  z.items[3]=piece('bell',660,303);
  z.items.push(piece('train',1016,358),piece('fan',945,526,-.97,0,1),piece('balloon',1175,242));
  z.links=[[1,2],[2,5],[3,2]];
  z.goal=2;
  return z
}
function mailBase(items){
  const i=items.findIndex(v=>v.k==='squirrel'&&v.mail);
  if(i<0)return null;
  const s=items[i],dir=s.x<721?1:-1,x=s.x+dir*106,y=Math.min(440,Math.max(145,s.y+41));
  if(s.mail==='to'){
   const d=s.x>=628?1:-1;
   return {i,x:s.x-396*d,y:Math.max(145,s.y-172),end:s.x-12*d,dir:d}
  }
  return {i,x,y,end:x+dir*402,dir}
}
function mailPlan(items,q,pulse){
  const base=mailBase(items);
  if(!base)return;
  const t0=q.pulses[base.i][0];
  if(t0==null)return;
  const leave=t0+1.06,pts=[],dt=1/120;
  const obj=q.mail={...base,t0,leave,pts,hit:-1,land:leave};
  let x=base.end,y=base.y+39,vx=base.dir*13,vy=27;
  const fanUsed=new Set(),sound=(s,t)=>q.events.push({s,t,x,y});
  sound('cart',t0);sound('paper',leave);
  for(let n=0;n<310;n++){
    const t=leave+dt*n;
    pts.push({x,y,vx,vy});obj.land=t;
    if(y>=577||x<-20||x>2600){sound('wood',t);break}
    const target=items.findIndex(p=>{
      if(p.mail==='to')return vy>0&&Math.abs(p.x-x)<61&&y>=p.y-17;
      if(p.k==='train')return vy>0&&Math.abs(p.x-x)<61&&y>=p.y-52&&y<=p.y+13;
      return p.k==='balloon'&&Math.hypot(x-p.x,y-p.y)<52;
    });
    if(target>=0){
      obj.hit=target;
      if(!items[target].mail)pulse(target,t);else sound('paper',t);break;
    }
    for(let i=0;i<items.length;i++){
      const p=items[i];
      if(p.k!=='fan'||fanUsed.has(i)||!(q.pulses[i]?.[0]<=t))continue;
      const ux=Math.cos(p.a),uy=Math.sin(p.a),dx=x-p.x,dy=y-p.y;
      const s=dx*ux+dy*uy,l=dx*uy-dy*ux;
      if(s>0&&s<172&&Math.abs(l)<63){
        const speed=(p.v?493:304)*(1-.001*Math.abs(l));
        vx=ux*speed;vy=uy*speed;
        fanUsed.add(i);sound('wind',t);
      }
    }
    x+=vx*dt;y+=vy*dt+278*dt*dt;vy+=556*dt
  }
  q.total=Math.max(q.total,obj.land+1.65,...q.pulses.map(v=>v.length?v.at(-1)+1.55:0))
}
function mailRide(ctx,A,items,q,tm,now,reduced){
  const b=q?.mail||mailBase(items);if(!b)return;
  const c=ctx,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=cl(x),x*x*(3-2*x));
  const mail=q?.mail,progress=mail?ease((tm-mail.t0)/1.06):0;
  let cx=b.x+(b.end-b.x)*progress,cy=b.y-15;
  c.save();
  c.shadowColor='#43230470';c.shadowBlur=3;c.shadowOffsetY=3;
  c.drawImage(A['03-biga'],Math.min(b.x,b.end)-49,b.y-7,500,15);
  for(const x of [b.x-43*b.dir,b.end+43*b.dir])c.drawImage(A['04-boto'],x-9,b.y-9,18,18);
  c.drawImage(A['e-carro'],cx-46,cy-22,92,32);
  c.shadowColor='transparent';
  for(let s of [-1,1]){
    c.save();c.translate(cx+29*s,cy);c.rotate(-progress*24*b.dir);
    c.drawImage(A['01-wheel'],-11,-11,22,22);c.restore();
    c.drawImage(A['04-boto'],cx+29*s-4,cy-4,8,8)
  }
  let x=cx,y=b.y+39,r=0,w=62;
  if(mail&&tm>=mail.leave){
    const t=tm-mail.leave,f=Math.min(mail.pts.length-1,Math.floor(t*120)),p=mail.pts[f];
    x=p.x;y=p.y;r=reduced?0:Math.sin(t*7)*.23;w=62-11*ease(t/.33);
    if(mail.hit>=0&&tm>=mail.land){
      const o=items[mail.hit],u=tm-mail.land,k=ease(u/.23),train=o.k==='train';
      const go=ease((u-.05)/.81),dir=o.v===1?-1:1;
      x+=k*(o.x+dir*(train?-30+20*go:-15+(reduced?0:9*Math.sin(now*1.8)))-x);
      y+=k*(o.y+(train?-29:19)-y);
      r*=1-k;w-=k*15
    }
  }else if(!reduced)r=.07*Math.sin(progress*22);
  if(!mail||tm<mail.leave+.2){
    c.globalAlpha=mail?1-ease((tm-mail.leave)/.2):1;
    c.drawImage(A['02-llauto'],cx-5,b.y-23,10,45);c.globalAlpha=1;
  }
  c.translate(x,y);c.rotate(r);c.drawImage(A['v-bosc'],0,0,280,280,-w/2,-w/2,w,w);
  c.restore()
}

/* challenges.js */
// Cada repte parteix d’un invent editable. La simulació decideix si funciona.
const retos=[1,2,6,8,9,12,13,15,17,20,21,24];
function unfinished(n){
 const z=plan(n),p=z.items;
 const task=(prompt,prize)=>Object.assign(z,{challenge:true,prompt,prize});
 switch(n){
 case 1:
  task('FES SORTIR EL CONILL!','JA TREU EL NAS!');
  p[0].w=144;break
 case 2:
  task('FES NAVEGAR LA BARCA!','BON VIATGE!');
  p[0].x=612;break
 case 6:
  task('FES BOTAR ELS ANEGUETS!','QUINS BOTS!');
  z.links.pop();break
 case 8:
  task('FES GIRAR ELS CAVALLETS!','VOLTA QUE VOLTA!');
  p[0].y=400;break
 case 9:
  task('ENCERTA LA COPA DE LA DRETA!','DINS LA COPA!');
  p[2].v=1;break
 case 12:
  task('AIXECA EL TELÓ!','COMENÇA LA FUNCIÓ!');
  z.source.f=.56;break
 case 13:
  task('DU LA CARTA A L’ESQUIROL!','HA ARRIBAT LA CARTA!');
  p[0].a+=.28;break
 case 15:
  task('FES VOLAR LA PAPALLONA!','MIRA COM VOLA!');
  p[0].a-=.18;break
 case 17:
  task('ENCÉN EL FANAL!','QUINA LLUM!');
  p[2].a+=.30;break
 case 20:
  task('POSA NATA AL PASTÍS!','QUINA BONA PINTA!');break
 case 21:
  task('IL·LUMINA EL PALAU!','EL PALAU BRILLA!');
  Object.assign(p[1],{x:655,y:340,v:0});break
 case 24:
  task('FES BALLAR LES LLUERNES!','QUIN BALL DE LLUMS!');
  p[1].y=440;z.links.pop();break
 }
 return z
}
function challengeHint(trial){
 const say=(ref,text,radius=45,dir)=>{hint={ref,text,radius,dir}};
 if(m.n===20?trial.result==='cake':trial.pulses[m.goal]?.length)return say('purple','TOCA LA CANICA!',34);
 const id=k=>m.items.findIndex(p=>p.k===k);
 const active=i=>trial.pulses[i]?.length;
 const here=(point,text,radius=48)=>{hint={point,text,radius}};
 const ask=(k,text,radius,dir)=>{
  const i=id(k);
  if(i>=0)return say(i,text,radius,dir);
  const a=plan(m.n).items.find(p=>p.k===k);
  if(a)here(P(a.x,a.y),'TRIA '+forms[k]+' A PECES.')
 };
 const turn=(k,a,label)=>{
  const p=m.items[id(k)];
  const d=a-(p?.a||0);
  const left=Math.atan2(sin(d),cos(d))<0;
  ask(k,'GIRA '+label+(left?' A L’ESQUERRA.':' A LA DRETA.'),59)
 };
 const moveTo=(k,x,y,label,radius)=>{
  if(id(k)<0)return ask(k);
  here(P(x,y),'DU '+label+' AQUÍ.',radius)
 };
 switch(m.n){
 case 1:{
  const w=m.items[id('rail')]?.w;
  return ask('rail',w>264?'ESCURÇA LA RAMPA AMB EL −.':'ALLARGA LA RAMPA AMB EL +.',59)}
 case 2:return moveTo('drum',475,344,'EL TAMBOR',50);
 case 6:return ask('timer','LLIGA EL RELLOTGE AL SEGON ANEGUET.',48);
 case 8:return moveTo('wheel',517,281,'LA NÒRIA',78);
 case 9:return ask('switch','POSA LA FLETXA CAP AMUNT.',51);
 case 12:return say('purple','PUJA LA CANICA FINS A DALT.',33,-2.61);
 case 13:return turn('rail',.15,'LA RAMPA');
 case 15:return turn('leaf',0,'LA FULLA');
 case 17:return turn('mirror',-.39,'EL MIRALL');
 case 20:return say('blue','MOU LA CANICA BLAVA.',33);
 case 21:return ask('gate','OBRE LA BARRERA.',55);
 case 24:
  if(!active(id('bell')))return moveTo('bell',785,257,'LA CAMPANA',50);
  if(!active(id('lantern')))return ask('bell','LLIGA LA CAMPANA AL FANAL.');
  return ask('lantern','LLIGA EL FANAL A LES LLUERNES.',55)
 }
}

/* originals/bridge.js */
/* Pont entre el taller i el document autònom de cada circuit. */
const Originals=(()=>{
 const live=new WeakMap();
 function install(){
  'use strict';
  const channel=window.frameElement.__originalHost;
  const n=channel.n,rec=structuredClone(channel.cfg||{});
  window.__ocfg=rec;
  window.__os=channel.audio?'?so=1':'?so=0';
  window.__on=n;
  window.__oasset=channel.asset;
  let ready=false,last='';
  function readOld(){
   switch(n){
    case 1:if(phase==='exit'&&last)return JSON.parse(last);return {side:phase==='switch'?(side==='A'?'B':'A'):side};
    case 2:return {fitted};
    case 3:return {pos};
    case 4:return {high};
    case 5:return {places:places.slice()};
    case 6:return {fitted:fitted.slice()};
    default:return {...cfg}
   }
  }
  function restore(){
   if(!channel.cfg)return;
   switch(n){
    case 1:side=rec.side==='B'?'B':'A';init();break;
    case 2:fitted=rec.fitted===true;reset();break;
    case 3:pos=rec.pos===670?670:920;reset();break;
    case 4:high=rec.high===1?1:0;reset();break;
    case 5:
      if(Array.isArray(rec.places)&&rec.places.length===4&&rec.places.filter(p=>p===null).length===2&&rec.places.includes(1)&&rec.places.includes(0))places=rec.places.slice();
      reset();break;
    case 6:
      if(Array.isArray(rec.fitted))for(let j=0;j<2;j++)fitted[j]=rec.fitted[j]===true;
      reset();break;
    default:
      for(const key of Object.keys(cfg))if(Number.isInteger(rec[key])&&rec[key]>=0&&rec[key]<=(key.startsWith('acte')?6:1))cfg[key]=rec[key];
      retry();render();
   }
  }
  window.tallerConfig=()=>ready?(n<13?readOld():window.__oread()):null;
  window.__otell=force=>{
    if(!ready||!window.frameElement)return;
    const c=window.tallerConfig(),s=JSON.stringify(c);
    if(force||last!==s){last=s;channel.changed(c)}
  };
  window.__oemit=(action,audio)=>{
    if(action==='a_punt'){
      if(n<13)restore();
      ready=true;window.__otell(true);
      const invent=document.getElementById('invent');
      if(invent)invent.addEventListener('click',()=>channel.close('menu',window.tallerConfig()));
    }else if(action==='menu'||action==='seguent'||action==='error'){
      if(!ready||n!==1)window.__otell(false);
      channel.close(action,window.tallerConfig())
    }else if(action==='so')channel.sound?.(audio)
  };
  // Edició per clic o dit, reinici i canvi de posició per teclat.
  for(const name of ['pointerup','click','keydown']){
   window.addEventListener(name,()=>queueMicrotask(()=>window.__otell(false)))
  }
 }
 function close(iframe){live.get(iframe)?.()}
 function open(iframe,n,cfg,audio,onchange,onclose,onsound){
  if(!Number.isInteger(n)||n<1||n>24)throw new RangeError('CIRCUIT');
  close(iframe);
  const [html,dict]=ORIGINAL_DATA.html[n];
  const src=key=>embedded(ORIGINAL_DATA.files[key]);
  let alive=true;
  const dispose=()=>{
   if(!alive)return;
   alive=false;
   try{iframe.contentWindow.Sons?.pause(true)}catch{}
   live.delete(iframe);delete iframe.__originalHost;
   iframe.removeAttribute('srcdoc')
  };
  live.set(iframe,dispose);
  iframe.__originalHost={n,cfg,audio,
   asset:name=>src(dict[name]),
   changed:v=>{if(alive)onchange?.(structuredClone(v))},
   sound:v=>{if(alive)onsound?.(v)},
   close:(a,c)=>{if(alive)onclose?.(a,structuredClone(c))}
  };
  const loader='<script>('+install.toString()+')();<\/script>';
  iframe.srcdoc=html.replace(/__MODULE_(\d+)__/g,(_,i)=>ORIGINAL_DATA.modules[i])
    .replace(/__CANIC_(\d+)__/g,(_,i)=>src(i))
    .replace('<meta charset="utf-8">',m=>m+loader);
  return dispose
 }
 return Object.freeze({open,close})
})();

/* extras.js */
let connection=null,drawer=0,drawerPage=0,hub=true,activeOriginal=0,editSeq=0,workspace=false;
const extent=()=>m.width||1280;
function bead(x,y,angle=0,mat=0){
 if(!mat)return orb(x,y,angle);
 if(mat===1){orb(x,y,angle,-90);return}
 if(mat===4){glow(x,y,c.canvas.width<90?28:44,'#ffd85d',.9);orb(x,y,angle,134);star(x-8,y-10,7);return}
 const metal=mat===2;
 at(x,y,angle,()=>{
  withC(()=>{
   shadow(3,3);let g=grad(c.createLinearGradient(-7,-22,5,21),metal?['#102d50','#8698af','#f1faff','#6e91b0','#253853','#b6c8d8','#425470']:['#72350e','#ebb254','#bc5718','#9b320f','#dc7e20','#682507']);
   oval(0,0,22,22,g);oval(0,0,21,21,metal?'#f7ffff8a':'#ffa733b6',1.8);
  });
  if(!metal){c.beginPath();c.arc(0,0,21,0,TAU);c.clip();for(let i=-20;i<28;i+=3)line(i%2?'#ffe9a765':'#68210c81',1.4,[[-23,i],[1,i-24,4,i+12,24,i-4]])}
 });
 oval(x-7,y-10,7,4.3,'#fffadaec');oval(x-11,y-6,1.9,1.9,'#fffaf8')
}
function tintTrack(p,front=false){
 const path=track({...p,a:0,x:0,y:0}),thick=p.k==='ice';
 const style=section(path);
 const stripe=(d,w,col)=>line(col,w,style.map(u=>offset(u,d)));
 withC(()=>{
  c.lineCap='butt';
  if(!front){
   const icy=p.k==='ice';
   c.fillStyle=grad(c.createLinearGradient(0,-29,0,29),icy?['#177a9c','#4ec8ef','#f3ffff','#9ce4f6','#56b7dd','#2f99cb','#c2fcff']:p.k==='cross'?['#05465c','#189187','#60c8a9','#138b84','#093946']:['#133e59','#006478','#3cbbc2','#92dfe8','#56cedd','#03627c','#01364e','#157481']);
   c.fill(profile(style,29));
   stripe(-19,4,'#eafeff9a');stripe(-24,1.3,'#e1ffff');stripe(23,3,'#adfdffb8');
   if(icy){
    for(let j=0;j<4;j++)star((j-1.6)*p.w*.23,10*sin(j*4+1),j===2?10:4,'#fbfff7');
    withC(()=>{c.clip(profile(style,27));for(let j of [-85,-80,-64,28,33,45,91])line('#fcffff77',j%3===0?10:2.4,[[j-22,27],[j+22,-27]])})
   }
   if(p.k==='cross')for(let x of [-65,65]){pin(x,-32,6);pin(x,32,6)}
  }else{
   stripe(-15,8,'#e7fcff5a');stripe(-18,1.7,'#ffffffe3');stripe(22,3,'#fbfff995');
   if(p.k==='tube'){
    for(let s of [-1,1]){
     const x=s*(p.w/2-9);
     oval(x,0,7.4,35,'#62320f',7);oval(x,0,7.4,35,'#ea9e28',5);oval(x-.4,0,7.4,35,'#fffaae',1.8);
     pin(x,-33,4);pin(x,33,4)
    }
    const a=grad(c.createLinearGradient(-p.w/2,0,p.w/2,0),['#fff0','#fff2','#fff7','#fff2','#fff0']);
    line(a,5,[[-p.w*.38,-12],[p.w*.37,-12]]);
   }
  }
 })
}
const isDropGate=p=>p.k==='gate'&&m.items.some(s=>s.k==='extra'&&abs(s.x-p.x)<60&&s.y<p.y);
function pinAt(p){
 if(p.k==='gate')return isDropGate(p)?P(p.x+49,p.y-32):P(p.x,p.y-49);
 if(p.k==='linkbasket')return P(p.x+14,p.y-60);
 if(p.k==='cup')return P(p.x,p.y+22);
 return p
}
function pinPoint(p){
 const a=pinAt(p);return a===p?p:lerpP(p,a,sizeOf(p))
}
function showLink(a,b,u,sel=false){
 const u0=pinPoint(a),v0=pinPoint(b);
 const ca=(u0===a?21:7)*sizeOf(a),cb=(v0===b?21:7)*sizeOf(b);
 a=u0;b=v0;
 const delta=dist(a,b);if(delta<5)return;
 const bend=clamp(delta*.16,17,min(78,floorOf(m)-4-(a.y+b.y)*.5));
 const h=P((a.x+b.x)/2,(a.y+b.y)/2+bend);
 let t0=min(.28,ca/delta),t1=1-min(.28,cb/delta);
 let pts=trace(r=>{let p=quad(a,h,b,r);return [p.x,p.y]},t0,t1,32);
 rope(pts,u>=0?1:0);
 const pt=quad(a,h,b,.57),theta=Math.atan2(b.y-a.y,b.x-a.x);
 at(pt.x,pt.y,theta,()=>{oval(0,0,12,12,sel?'#932695':'#703b15');oval(0,0,12,12,'#ffc752',1.6);line('#fff3bc',3.3,[[-3,-5],[3,0],[-3,5]])});
 if(u>=0&&u<=1){
  const spark=quad(a,h,b,u);glow(spark.x,spark.y,31,'#fff45a',1);star(spark.x,spark.y,15)
 }
}
function wires(){
 for(const [a,b] of m.links||[]){
  const p=m.items[a],r=m.items[b];if(!p||!r)continue;
  const live=q?.lines.find(l=>l.src===a&&l.dest===b&&tm>=l.depart&&tm<l.arrive);
  showLink(p,r,live?(tm-live.depart)/(live.arrive-live.depart):-1,focus===a||focus===b);
 }
 if(q)for(const l of q.lights){
  if(tm<l.t||tm>=l.until)continue;
  const pts=l.path.map(p=>[p.x,p.y]);
  withC(()=>{c.shadowColor='#ffe996';c.shadowBlur=15;line('#ffbb374d',15,pts);line('#ffd93c',6,pts);line('#fffeee',2.4,pts)});
  for(const p of l.path.slice(1))star(p.x,p.y,reduced?6:9+3*sin(tm*8))
 }
}
function scaledAt(p,fn){
 const s=sizeOf(p);if(s===1)return fn(p);
 at(p.x,p.y,0,()=>{
  c.translate(-p.x,-p.y);fn({...p,sz:1,w:p.w?p.w/s:p.w})
 },s)
}
function loopLayer(front){
 return prepared('llac-'+front,()=>{
  const pts=bendPath({x:0,y:0,a:0},128);
  return rail(front?pts.slice(64):pts.slice(0,65),false)
 })
}
function drawing(p,i,icon=false){
 if(!icon&&sizeOf(p)!==1)return scaledAt(p,t=>drawing(t,i,false));
 let age=icon?-1:tm-cue(q,i,tm);
 if(!isFinite(age))age=-1;
 if(!icon&&q&&p.sweep!=null){
  const k=q.lights.find(l=>l.mirror===i&&tm>=l.t&&tm<l.until);if(k)p={...p,a:k.rot}
 }
 if(p.k==='loop'){
  at(p.x,p.y,p.a,()=>{loopLayer(false)();loopLayer(true)();pin(0,-loopR*2-31,8)});
  return
 }
 if(p.k==='extra'){
  if(!q||icon||q.solo>=0){
    const x=p.x,y=p.y;oval(x,y+21,28,8,'#612807bd');rod([[x-25,y+9],[x-24,y+31,x+24,y+31,x+25,y+9]],6);
    bead(x,y,0,p.mat)
  }return
 }
 if(Engines.types[p.k]){
  const state=engineState(p,age);
  if(!icon&&isDropGate(p))p={...p,x:p.x,y:p.y-32,a:PI/2};
  Engines.draw(c,A,p,now,age,state,reduced);return
 }
 if(Surprise.types[p.k]){
  Surprise.draw(c,A,p,now,age,reduced);return
 }
 if(isTrack(p)){
  at(p.x,p.y,p.a,()=>{
   prepared([p.k,p.w].join(),()=>rail(track({...p,x:0,y:0,a:0})))();
   if(['tube','ice','cross'].includes(p.k)){tintTrack(p);if(icon)tintTrack(p,true)}
  });return
 }
 drawPiece(p,i,icon)
}
function background(mini){
 const name=worlds[m.bg]||'l-invent',i=art(name);
 const img=i.naturalWidth?i:A['l-invent'];
 if(!mini&&img!==i)i.onload=()=>redrawing();
 paintVista(c,img,cam,mini)
}
function shadowPeg(p){
 if(isTrack(p)){
  for(let s of [-1,1]){const pt=world(p,s*(p.w/2-22));stand(pt.x,pt.y,57)}
 }
}
function fxMark(id){
 const p=m.items[id];if(!p)return;
 const r=max(26/cam.z,sizeOf(p)*((Engines.types[p.k]||p.surprise)?55:36));
 glow(p.x,p.y,r+20,'#ffec82',.44);oval(p.x,p.y,r,r,'#ffdda7',3.3)
}
function finishDetails(){
 if(connection!=null){m.items.forEach((p,i)=>{if(i===connection)fxMark(i);else{let x=p.x+29*sizeOf(p),y=p.y-22*sizeOf(p);oval(x,y,14,14,'#5d286f');oval(x,y,14,14,'#ffdf78',2.5);line('#fff',3,[[x-6,y],[x+6,y]]);line('#fff',3,[[x,y-6],[x,y+6]])}})}
 if(focus!=null&&isTrack(position(focus)||{})&&held?.moved){
  const p=m.items[focus];for(let z of points(focus))if([P(m.source.u,m.source.v),...m.items.filter(v=>v!==p&&isTrack(v)).flatMap(v=>[world(v,-v.w/2),world(v,v.w/2)])].some(u=>dist(z,u)<1)){
   glow(z.x,z.y,44,'#ffee83');star(z.x,z.y,14)
  }
 }
}
function findPos(p,i){
 if(p.k==='extra'&&q&&q.solo<0){
  const b=q.balls.find(b=>b.id===i);if(b)return atTime(b.trail,tm)
 }
 return p
}

/* panorama.js */
/* El decorat ocupa un sol pla llunyà, sense repetir ni deformar el paisatge.
   El camp visible dels controls és de 94 a 600. Un eix que ja hi cap s'atura. */
function paintVista(ctx,img,cam,mini=false){
  const z=cam.z,dx=Math.max(0,(m.width||1280)-1280/z),
   dy=Math.max(0,(m.height||720)-214-506/z);
  if(mini||(!dx&&!dy)){
    ctx.drawImage(img,0,0,1280,720);
    return
  }
  const px=Math.min(dx,Math.max(0,cam.x)),py=Math.min(dy,Math.max(0,cam.y-94+94/z));
  const ax=dx/1280,ay=dy/506;
  // El fons segueix la càmera més a poc a poc que les peces. Limitem el
  // retall a mesura que creix la taula per mantenir la nitidesa de la pintura.
  // En el cel cal conservar els núvols, i al teatre la tarima.
  const room=m.bg===4||m.bg===6,sky=m.bg===10||m.bg===16,sea=m.bg>=13&&m.bg!==14;
  const k=1/Math.sqrt(1+.56*.56*(ax*ax+ay*ay));
  const sx=(sky ? .112 : room ? .147 : sea ? .19 : .22)*k,sy=(sky ? .065 : room ? .13 : sea ? .11 : .154)*k;
  const ux=sx*ax,uy=sy*ay,s=Math.sqrt(ux*ux+uy*uy);
  const pivot=room ? .62 : sky ? .22 : sea ? .19 : .29;
  const x=640*(s-ux)+sx*px, y=720*((s-uy)*pivot+sy*py/506);
  ctx.drawImage(img,-x,-y,1280*(1+s),720*(1+s))
}

/* scene.js */
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let m=initial(),q=null,tm=0,now=0,old=null,mode='edit',renderNeeded=true,slow=false,sound=inheritedSound;
let focus=null,held=null,pending=null,hint=null,history=[],draftWarn=false,notice='',boardSaved=false;
const cache=new Map(),orig=new Map();
const redrawing=()=>renderNeeded=true;
function prepared(key,fn){
 if(!cache.has(key)){if(cache.size>116)cache.delete(cache.keys().next().value);cache.set(key,fn())}
 return cache.get(key)
}
function runway(s){
 const key=[s.x,s.y,s.u,s.v].join(',');
 const points=()=>trace(t=>route(s,t),0,1,80);
 if(held?.moved&&held.ref==='source'&&!held.slide){
  const pts=points().map(p=>[p.x,p.y]);line('#6c300f',70,pts);line('#ffe281',65,pts);line('#994419',56,pts);line('#ce7024',42,pts);return
 }
 prepared(key,()=>rail(points(),true))()
}
function stand(x,y,h){
 withC(()=>{shadow(3,3);draw('02-pilar',x-11,y,22,h);oval(x,y+h-1,15,4,'#602f0d99');oval(x,y+h-3,13,3,'#ecad35');pin(x,y+h-6,4)})
}
function plate(s){
 const a=sizeOf(s);
 if(a!==1)return scaledAt(s,p=>plate({...p,u:s.x+(s.u-s.x)/a,v:s.y+(s.v-s.y)/a}));
 const pt=route(s,.5);
 if(s.k==='blue'){
  beam(s.x,s.v+46,s.u,s.v+46,12);
  stand(s.x,s.y,174);stand(pt.x,pt.y,s.v-pt.y+45);stand(s.u-40,s.v,45);
 }else{
  stand(s.x,s.y,77);stand(s.u-29,s.v,68);beam(s.x,s.y+60,pt.x,pt.y+22,10)
 }
 runway(s);
}
function guiding(a,b,d=1){
 const l=dist(a,b);if(l<32)return;
 withC(()=>{c.lineCap='round';const aa=Math.atan2(b.y-a.y,b.x-a.x);
 const f=reduced?.52:.48+sin(now*3)*.07;at(mix(a.x,b.x,f),mix(a.y,b.y,f),aa,()=>{
  const pts=[[-11,-8],[0,0],[-11,8]];
  line('#6c2c07',7,pts);line('#ffffc8',4,pts)
 })})
}
function marker(p,r=29){
 if(!p)return;
 let e=reduced?.5:(1+sin(now*4))/2;
 glow(p.x,p.y,r+26,'#ffec85',.4+.42*e);
 oval(p.x,p.y,r+e*5,r+e*5,'#80321880',5);oval(p.x,p.y,r+e*5,r+e*5,'#fffed4',3.3);
}
function drawPiece(p,i,icon=false){
 const age=q?tm-(q.rings.filter(j=>j.id===i&&tm>=j.t).at(-1)?.t??-200):200;
 if(p.k==='leaf'){
  const d=q?tm-(q.leaves.filter(j=>j.id===i&&tm>=j.t).at(-1)?.t??-100):100;
  Rig.leaf(c,A,p.x,p.y,p.a,sin(PI*clamp(d/.165)));return
 }
 at(p.x,p.y,p.a||0,()=>{
  switch(p.k){
   case 'cup':
    oval(0,49,55,7,'#763b1760');withC(()=>{shadow();draw('05-copa',-59,-8,118,52)});break;
   case 'bell': {
    oval(0,47,39,7,'#763b1739');
    let swing=age<.8&&!reduced?sin(age*31)*.39*exp(-age*3.4):0;
    at(0,-46,swing,()=>{shadow();draw('05-campana',-41,0,82,92)});
    if(age<1)burst(2,0,age,.59);break}
   case 'flower':
    withC(()=>{shadow();at(0,0,!reduced?ease(age)*PI:0,()=>draw('06-roseta',-37,-37,74,74))});
    if(age<1){glow(0,0,63);burst(1,1,age,.88)}break;
   case 'rail':case 'scoop':
    prepared([p.k,p.w].join(),()=>rail(track({...p,x:0,y:0,a:0})))();break
  }
 })
}
function rails(){
 withC(()=>{
  shadow(3,4);beam(341,601,1267,601,13);rod([[346,596],[1264,596]],6);
  for(let i=359;i<1267;i+=85)pin(i,604,3.8);
  rod([[1262,594],[1262,577]],9);pin(1262,575,8)
 })
}
function position(r){
 if(r==='basket')return m.basket;
 if(r==='purple')return route(m.source,m.source.f);
 if(r==='blue')return route(blue,m.blue);
 if(r==='source')return route(m.source,.5);
 return typeof r==='number'?m.items[r]:null
}
function points(r){
 if(r==='source')return [P(m.source.x,m.source.y),P(m.source.u,m.source.v)];
 let p=position(r);return p&&isTrack(p)?[-1,1].map(n=>world(p,n*p.w/2)):null
}
function ring(p,col='#fffbe3',r=27){
 withC(()=>{shadow(1,2);oval(p.x,p.y,r,r,col,3);oval(p.x,p.y,5,5,col)})
}
function coordsForHint(z){return z.point||position(z.ref)}
function focusArt(){
 if(hint&&mode==='edit'){
  const p=coordsForHint(hint);
  if(p){
   const f=reduced?0:4*sin(4*now);let r=hint.radius||34;
   oval(p.x,p.y,r+f,r+f,'#5d280da0',6);oval(p.x,p.y,r+f,r+f,'#fffccd',3.5);
   if(hint.dir){
    const ang=hint.dir;at(p.x,p.y,ang,()=>{
     let m=r+17+f;rod([[m,0],[m+34,0]],8);
     line('#773600',11,[[m+22,-13],[m+35,0],[m+22,13]]);line('#fffbbe',6,[[m+22,-13],[m+35,0],[m+22,13]])
    })
   }
  }
 }
 if(focus===null||mode!=='edit')return;
 const p=position(focus);if(!p)return;
 const ends=points(focus);
 if(ends&&!(held?.moved)){
  for(const z of ends){
   const hr=clamp(1/cam.z,.75,2);at(z.x,z.y,0,()=>{const z=P(0,0);oval(z.x,z.y,18,18,'#653109');oval(z.x,z.y,16,16,'#ffe49e');oval(z.x,z.y,12,12,'#71367e');
   line('#fff0d6',2.4,[[z.x-7,z.y],[z.x+7,z.y]]);line('#fff0d6',2.4,[[z.x,z.y-7],[z.x,z.y+7]])},hr)
  }
 }
 if(held?.bad)oval(p.x,p.y,39,39,'#9b2518',5);
 if(!(held?.moved)){
  const a=focus==='basket'?55:focus==='source'||isTrack(p)?40:47;
  at(p.x,p.y,p.a||0,()=>{
   for(let s of [-1,1]){let off=(p.k==='leaf'?83:p.k==='basket'?68:a)*sizeOf(p)+6;
    if(ends)continue;
    let pts=[[s*off,-10],[s*(off+11),0],[s*off,10]];
    line('#793d11',8,pts);line('#fffbe5',4.5,pts)}
  })
 }
}
function trail(a,t){
 if(!a)return;
 withC(()=>{
  c.globalAlpha=.85;c.lineCap='round';
  let pts=[];
  const flush=()=>{if(pts.length>1){
   line('#77371068',5.7,pts);line('#fff7c0',2.8,pts);
  }pts=[]};
  for(let i=0;i<a.pts.length&&i*step<t;i+=6){
   const p=a.pts[i];
   if(p.mode==='air'){if(pts.length&&hypot(p.x-pts.at(-1)[0],p.y-pts.at(-1)[1])>66)flush();pts.push([p.x,p.y])}else flush()
  }
  flush();
  const last=a.pts.at(-1);
  if(!a.result.match(/cake|whiskers|table|cup/)&&t>=a.endTime)oval(clamp(last.x,15,extent()-16),last.y,15,5,'#fff8dd',2.7)
 })
}

function supports(visible){
 const onStage=m.items.filter((p,i)=>visible(p)&&(!held?.moved||held.ref!==i));
 const pool=![4,6,14,17].includes(m.bg);
 function post(x,y,until){
  const h=until-y;if(h<24)return;
  withC(()=>{
   shadow(3,3);draw('02-pilar',x-11,y,22,h);oval(x,until+2,18,4,'#35221956');
   if(pool){
    oval(x,until,22,4,'#acf6ff9a',1.45);
    line('#fff0c4bd',1.3,[[x-15,until+4],[x-8,until+5],[x+5,until+5]]);
   }
   for(let j of [9,h-7]){rod([[x-11,y+j],[x+11,y+j]],6);pin(x,y+j,3.8)}
  })
 }
 if(m.basket)return;
 for(const p of onStage){
  const sc=sizeOf(p);
  withC(()=>{
  c.translate(p.x,p.y);c.scale(sc,sc);c.translate(-p.x,-p.y);
  const endY=p.y+(floorOf(m)+12-p.y)/sc;
  const pp={...p,w:(p.w||0)/sc,sz:1};
  if(isTrack(p)){
   for(const side of [-1,1]){
    const x=side*(pp.w/2-26),a=world(pp,x,heightOn(pp,.5+x/pp.w));
    const b=world(pp,x-side*42,heightOn(pp,.5+(x-side*42)/pp.w));
    const bottom=min(endY,a.y+max(65,min(153,(endY-11-a.y)*.65)));
    if(bottom>a.y+76)beam(a.x,a.y+66,b.x,b.y+11,11);
    post(a.x,a.y+21,bottom)
   }
  }else if(['wheel','theatre','rabbit','train','sled','palace','horses','squirrel','cup','treasure'].includes(p.k)){
   const h=p.k==='cup'?38:p.k==='wheel'?0:45;
   const end=min(endY,p.y+(p.k==='wheel'?156:103));
   if(p.k==='wheel'){
    for(let d of [-1,1]){beam(p.x,p.y,p.x+d*62,end,13);pin(p.x+d*62,end,7)}
    beam(p.x-64,end-2,p.x+64,end-2,12)
   }else if(end>p.y+h+23){
    let w=p.k==='cup'?36:55;post(p.x,p.y+h-2,end);beam(p.x-w,p.y+h,p.x+w,p.y+h,10)
   }
  }
  })
 }
}
// La línia de punts mostra només el vol lliure que calcula el motor.
// Es refà en editar la taula. No es desa ni intervé en el moviment.
// La pista només es dibuixa al muntatge de mostra. No mou ni afegeix cap peça.
function lakeLeaf(){
 if(m.idea!==5||m.items.length!==32||m.items[0].k!=='loop'||m.items[22].k!=='leaf')return null;
 const f=m.items[22];
 if(f.x<630||f.x>1260||f.y<914||f.y>1270)return null;
 return f
}
// Mostram el camí que segueix la llum amb el mateix càlcul que fa la màquina.
function voltaCue(){
 if(!atFit())return;
 const magnet=m.idea===6,n=magnet?21:4,p=m.items[n];
 if(!p||p.k!==(magnet?'magnet':'mirror')||focus!=null&&focus!==n||held&&held.ref!==n)return;
 withC(()=>{
  if(magnet){
   const h=held?held.prev.items[n]:p;
   if(min(dist(h,P(2015,787)),dist(h,P(2240,787)))>90)return;
   const b=h.x<2127?P(2240,787):P(2015,787);
   if(!allow({...p,...b},n))return;
   c.setLineDash([13,10]);
   for(const [w,col] of [[10,'#52260acc'],[5,'#fffacd']])oval(b.x,b.y,55,55,col,w);
   if(!held)at(h.x,h.y,Math.atan2(b.y-h.y,b.x-h.x),()=>{
    const d=dist(b,h);c.setLineDash([]);
    if(d>155)for(const [w,col] of [[17,'#502107'],[9,'#ffe975']]){
     line(col,w,[[69,0],[d-70,0]]);line(col,w,[[d-98,-22],[d-70,0],[d-98,22]])
    }
   })
  }else{
   const parts=m.items.map((v,id)=>({...v,id})),src=parts[3];
   if(src?.k!=='beam')return;
   const path=rayPath(parts,src).path;
   c.setLineDash([18,13]);
   for(const [w,col] of [[12,'#502457bd'],[6,'#fff4a2']])line(col,w,path.map(z=>[z.x,z.y]));
  }
  c.setLineDash([14,9]);
  for(const [w,col] of [[11,'#52260acc'],[6,'#fffacd']])oval(p.x,p.y,magnet?56:75,magnet?56:75,col,w)
 })
}
function voltesPage(){
 const d=modal('LES TRES VOLTES'),row=makeEl('cards tours',d);
 for(const i of [5,6,7]){
  const b=btn(ideaNames[i],'',()=>newTable(idea(i)),'card');
  b.dataset.tour=i;row.append(b);
  const poster=()=>layer(320,180,()=>{
    draw(i===7&&A['24-fons']?.naturalWidth?'24-fons':'l-invent',0,0,320,180);
    const item=(k,x,y,z=1,a=0)=>at(x,y,0,()=>drawing(piece(k,0,0,a),-1,true),z);
    if(i===5){
     item('loop',98,143,.56);item('leaf',226,126,.88,-.31);
     bead(219,64,.6,1)
    }else if(i===6){
     item('train',80,62,1.02);item('boat',255,127,1.04);
     item('magnet',155,112,.93);bead(57,143,0,2)
    }else{
     item('beam',52,47,.87,PI/2);item('mirror',52,128,1,PI/4);
     for(const [w,col] of [[11,'#ffc32a66'],[4,'#ffffa1']])line(col,w,[[52,80],[52,128],[229,128]]);
     item('star',232,52,.96);item('lantern',250,129,.93)
    }
  });
  b.prepend(poster());
  if(i===7&&!A['24-fons']?.naturalWidth)art('24-fons').decode().then(()=>{
    if(b.isConnected)b.querySelector('canvas').replaceWith(poster())
  }).catch(()=>{});
  makeEl('tourHint',b,['MOU LA FULLA','MOU L’IMANT','GIRA EL MIRALL'][i-5],'span')
 }
}

function leafCue(){
 const f=lakeLeaf();if(!f||!atFit()||focus!==null&&focus!==22||held&&held.ref!==22)return;
 const here=held?.ref===22?held.prev.items[22]:f;
 const target=dist(here,P(1094,1045))<93?P(850,1180):P(1094,1045);
 const t=held?.ref===22?f:here;
 if(!allow({...f,...target},22))return;
 const angle=Math.atan2(target.y-here.y,target.x-here.x),d=dist(here,target);
 withC(()=>{
   c.setLineDash([12,11]);
   for(const [w,col] of [[10,'#4e270baa'],[5,'#fff7b2']])oval(target.x,target.y,55,55,col,w);
   if(!held){
    for(const [w,col] of [[9,'#52260acc'],[4,'#fffacd']])oval(t.x,t.y,58,58,col,w);
    if(d>158)at(t.x,t.y,angle,()=>{
     c.setLineDash([]);
     for(const [w,col] of [[17,'#502107'],[9,'#ffe975']]){
      line(col,w,[[73,0],[d-73,0]]);line(col,w,[[d-100,-21],[d-73,0],[d-100,21]])
     }
    })
   }
 })
}
let lakeGuide=null;
function flightGuide(){
 const key=JSON.stringify(m);
 if(lakeGuide?.key!==key){
  const dots=[];
  const pattern=viatge();
  for(const [i,p] of pattern.items.entries())if(p.k==='switch')p.v=m.items[i]?.v;
  if(lakeLeaf()){
   pattern.items[22]={...m.items[22]};pattern.source.f=m.source.f
  }
  if(JSON.stringify(pattern)===key)for(const ball of evaluate(m).balls){
   let last=null;
   for(const v of ball.trail){
    if(v.mode!=='air'){last=null;continue}
    if(!last){last=v;continue}
    if(dist(last,v)<26)continue;
    dots.push(P(v.x,v.y));last=v;
   }
  }
  lakeGuide={key,dots}
 }
 return lakeGuide.dots
}
function drawFlightGuide(dots){
 for(const v of dots){
  oval(v.x,v.y,7,7,'#562d1a90');oval(v.x,v.y,4.8,4.8,'#fff6be')
 }
}
function scene({mini=false,quiet=false}={}){
 const run=q!=null,staticView=mini||quiet;
 const u=run?tm:0,show=run&&tm>=q.hit;
 const s={x:run?cartX(q,u):600,t:now,press:run?squeeze(q,u):0,drop:run?u-q.release:-1,
 outcome:show?q.result:'',age:show?tm-q.hit:-1,markX:run?q.markX:0,reduced};
 background(mini);c.save();
 const vCam=mini?centreCam(m):cam,k=vCam.z;
 c.scale(k,k);c.translate(-vCam.x,-vCam.y);
 const visible=(p)=>mini||(p.x+365>=vCam.x&&p.x-365<=vCam.x+1280/k&&p.y+240>=vCam.y&&p.y-(p.k==='loop'?268:195)<=vCam.y+720/k);
 if(m.basket){
  rails();plate(blue);
  Rig.back(c,A,m.basket.x,m.basket.y,run?disp(q,u):0)
 }
 const guide=m.idea===5&&(m.items.length===31||lakeLeaf())&&!run&&!staticView&&atFit()&&!held&&!pending&&connection==null&&!hint?flightGuide():null;
 if(!run&&old&&!staticView&&!guide?.length)trail(old,Infinity);
 if(held?.moved&&!held.pick&&typeof held.ref==='number'){const a=held.prev.items[held.ref];fade(.35,()=>drawing(a,held.ref))}
 if(run&&slow)trail(q,u);
 supports(visible);wires();if(visible(m.source)||visible({x:m.source.u,y:m.source.v}))plate(m.source);
 if(guide?.length)drawFlightGuide(guide);
 function hidden(i){return held?.moved&&held.ref===i}
 m.items.forEach((p,i)=>{if(visible(p)&&isTrack(p)&&!hidden(i)){drawing(p,i)}});
 m.items.forEach((v,i)=>{if(visible(v)&&!hidden(i)&&!isTrack(v))drawing(v,i)});
 if(typeof held?.ref==='number'&&held.moved&&m.items[held.ref])fade(held.bad?.46:.9,()=>drawing(m.items[held.ref],held.ref));
 if(m.basket){
  const p=run&&q.solo<0?blueAt(q,u):position('blue');
  if(!run&&!staticView&&hint?.ref==='blue')glow(p.x,p.y,50);
  orb(p.x,p.y,p.angle||0,-90);
  Cart.draw(c,A,s);Cart.bag(c,A,s);
 }
 if(m.items.some(p=>p.mail))mailRide(c,A,m.items,q,tm,now,reduced);
 const b=run?atTime(q.pts,u):position('purple');
 if(!run&&!staticView&&focus===null&&!hint&&!held&&!pending&&!old)marker(b);
 if(!run)at(b.x,b.y,0,()=>bead(0,0,0,m.mat),marbleSize(m));
 else for(const ball of q.balls){
   const v=atTime(ball.trail,u);
   if(v.mode==='wait'){
    oval(v.x,v.y+17,28,8,'#632d0e99');rod([[v.x-23,v.y+13],[v.x,v.y+33,v.x+23,v.y+13]],5)
   }
   if(v.y<tall()-80)at(v.x,v.y,0,()=>bead(0,0,v.angle,ball.mat),ball.sz||1);
   if(v.arc!=null){
    const l=m.items[v.id],sz=sizeOf(l);
    if(v.arc<206*sz)withC(()=>{
     c.beginPath();c.arc(v.x,v.y,ball.r+1,0,TAU);c.clip();c.globalAlpha=.45;
     at(l.x,l.y,l.a,()=>loopLayer(true)(),sz)
    })
   }
   if(q.solo>=0)oval(v.x,v.y,26,26,'#ffec92',2);
   if(ball.stop==='floor'&&tm>=ball.trail.length*step-.04){
     const u=tm-ball.trail.length*step+.04;
     if(u<.55&&!reduced){oval(v.x,floorOf(m)+20,22+47*u,6+12*u,'#fffada',2);burst(v.x,floorOf(m)-6,u*1.72,.55)}
   }
   if(v.mode==='cup'&&v.id>=0){
    let p=m.items[v.id];
    if(p.k==='cup')at(p.x,p.y,0,()=>draw('05-copa-front',-59,-8,118,52),sizeOf(p))
   }
 }
 m.items.forEach((p,i)=>{if(visible(p)&&['tube','cross'].includes(p.k)&&!hidden(i))scaledAt(p,t=>at(t.x,t.y,t.a,()=>tintTrack(t,true)))});
 m.items.forEach((p,i)=>{if(p.k==='linkbasket'){
  const d=engineState(p,tm-cue(q,i,tm));
  at(p.x,p.y+30*d*sizeOf(p),0,()=>Rig.front(c,A,0,0,0),.773*sizeOf(p))
 }});
 if(m.basket)Rig.front(c,A,m.basket.x,m.basket.y,run?disp(q,u):0);
 if(run&&!reduced){
  for(const z of q.events){if(z.t>tm)break;
   if(z.t+.67>tm&&['basket','rim','twig','cart'].includes(z.s))burst(z.x,z.y,(tm-z.t)*1.5,.52)}
  if(q.result==='cup'&&tm>=q.endTime-.45)burst(b.x,b.y,tm-q.endTime+.45,1.1)
 }
 if(run&&q.jam!=null&&tm>=q.jamTime){
  const u=q.balls.find(a=>a.stop==='jam'),a=u?atTime(u.trail,tm):position('purple');
  glow(a.x,a.y,46,'#ffb34e',.75);oval(a.x,a.y,28,28,'#fffada',2.8)
 }
 if(!staticView&&!run&&(m.idea===6||m.idea===7)&&!hint&&!pending&&connection==null)voltaCue();
 if(!staticView&&!run&&m.idea===5&&!hint&&!pending&&connection==null)leafCue();
 if(!staticView&&!run&&m.idea===5&&focus===null&&!hint&&!held&&!pending&&connection==null){
  for(const p of m.items)if(p.k==='switch'&&visible(p)){
   const a=p.a+(p.v?.48:-.48);
   at(p.x,p.y,a,()=>{
    const r=23;
    glow(0,0,34,'#ffdc74',.68);
    oval(0,0,r,r,'#63300c');oval(0,0,r-2,r-2,'#ffda78');oval(0,0,r-5,r-5,'#692565');
    line('#fff5be',5,[[-11,0],[11,0]]);line('#fff5be',5,[[2,-9],[11,0],[2,9]])
   },max(1.6*sizeOf(p),1/k))
  }
 }
 if(!staticView){focusArt();finishDetails()}
 c.restore();if(!mini)minimap()
}
function preview(val){
 const prev={m,q,held,tm};tm=0;
 m=val;q=null;held=null;
 const z=layer(304,171,()=>{c.scale(304/1280,304/1280);scene({mini:true})});
 m=prev.m;q=prev.q;held=prev.held;tm=prev.tm;
 return z.toDataURL('image/webp',.8)
}

/* camera.js */
// La càmera sempre es mesura en les coordenades del taller.
const sizes=[.5,.75,1],sizeNames=['PETITA','MITJANA','GRAN'];
const tall=()=>m.height||720;
const fitZ=v=>Math.min(1280/(v.width||1280),506/((v.height||720)-214));
function centreCam(v){
 const z=fitZ(v);return {z,x:(v.width||1280)/2-640/z,y:((v.height||720)-26)/2-347/z}
}
let cam={x:0,y:0,z:1},editCam=null,follow=true,priorCam=null,navBusy=null;
const toWorld=(p,v=cam)=>P(v.x+p.x/v.z,v.y+p.y/v.z);
const toScreen=(p,v=cam)=>P((p.x-v.x)*v.z,(p.y-v.y)*v.z);
function screenPt(e){
 const b=stage.getBoundingClientRect();return P((e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height)
}
function allowedCam(a){
 const z=clamp(a.z,fitZ(m),2.6),viewW=1280/z,viewH=506/z;
 const x=extent()<=viewW?(extent()-viewW)/2:clamp(a.x,0,extent()-viewW);
 const y=tall()-214<=viewH?(tall()-26)/2-347/z:clamp(a.y,94-94/z,tall()-120-600/z);
 return {x,y,z}
}
const isWide=()=>extent()>1280||tall()>720;
const atFit=()=>abs(cam.z-fitZ(m))<.006;
function setCam(a){cam=allowedCam(a);redrawing();navSync();rememberView()}
function atCentre(p,z=cam.z){return allowedCam({x:p.x-640/z,y:p.y-347/z,z})}
function goTo(p,z=cam.z){setCam(atCentre(p,z))}
function initCam(){
 editCam=priorCam=null;follow=true;
 cam=m.idea>=5?centreCam(m):allowedCam({x:0,y:0,z:1});
 navSync();redrawing()
}
let viewTimer;
function rememberView(){clearTimeout(viewTimer);if(!q&&workspace&&!hub)viewTimer=setTimeout(()=>{if(!held&&!q&&workspace&&!hub)draft()},320)}
function manualCam(){if(q)follow=false;priorCam=null}
function zoomBy(factor,pt=P(640,347)){
 if(held||navBusy!=null)return;
 const a=toWorld(pt);manualCam();const z=clamp(cam.z*factor,fitZ(m),2.6);
 setCam({x:a.x-pt.x/z,y:a.y-pt.y/z,z})
}
function fitButton(){
 if(held)return;
 if(q)follow=false;
 if(atFit()){
   let target=focus==null?null:position(focus);
   if(priorCam&&!target){setCam(priorCam);priorCam=null}
   else goTo(target||(q?atTime(q.pts,tm):position('purple')),max(1.05,fitZ(m)*1.6))
 }else{priorCam={...cam};setCam(centreCam(m))}
}
function navSync(){
 const visible=isWide()||cam.z>1.002;
 $('mini').hidden=!visible;
 $('nameBox').classList.toggle('hasMap',visible);
 $('out').disabled=atFit();$('in').disabled=cam.z>=2.598;
 $('whole').setAttribute('aria-pressed',String(atFit()&&isWide()));
 $('whole').setAttribute('aria-label',atFit()?'DE PROP':'TOTA LA TAULA');
 $('follow').hidden=!q;$('follow').setAttribute('aria-pressed',String(follow));
 $('settings').hidden=!!q&&mode!=='ended';$('follow').hidden=!q||mode==='ended'
}
function minimap(){
 const el=$('mini');if(el.hidden)return;
 const g=el.getContext('2d'),w=el.width,h=el.height;
 const sx=(w-14)/extent(),sy=(h-12)/(tall()-214);
 const X=x=>7+x*sx,Y=y=>6+(y-94)*sy;g.clearRect(0,0,w,h);
 g.lineCap='round';g.lineJoin='round';
 const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(X(x),Y(y),r,0,TAU);g.fill()};
 const path=(x,y,a,b,col,l)=>{g.beginPath();g.strokeStyle=col;g.lineWidth=l;g.moveTo(X(x),Y(y));g.lineTo(X(a),Y(b));g.stroke()};
 const s=m.source;path(s.x,s.y,s.u,s.v,'#ffd57d',5);
 for(const p of m.items){
  if(isTrack(p)){
   if(p.k==='loop'){
    const pts=bendPath(p,32);pts.slice(1).forEach((z,j)=>path(pts[j].x,pts[j].y,z.x,z.y,'#ffdea2',3));continue
   }
   const a=world(p,-p.w/2),b=world(p,p.w/2);path(a.x,a.y,b.x,b.y,'#ffdea2',4)
  }else if(p.k!=='extra'||!q)dot(p.x,p.y,p.surprise?5:3.5,p.surprise?'#fa99d0':'#64e6df')
 }
 if(m.basket){path(blue.x,blue.y,blue.u,blue.v,'#7cdfec',4);dot(m.basket.x,m.basket.y,5,'#ffb932')}
 const left=X(max(0,cam.x)),right=X(min(extent(),cam.x+1280/cam.z)),top=Y(max(94,cam.y+94/cam.z)),bottom=Y(min(tall()-120,cam.y+600/cam.z));
 g.fillStyle='#ffe69733';g.fillRect(left,top,right-left,bottom-top);
 g.strokeStyle='#ffedaf';g.lineWidth=3.1;g.strokeRect(left,top,right-left,bottom-top);
 function ballDot(v){dot(v.x,v.y,8,'#330e57');dot(v.x,v.y,6,'#fefbe0');dot(v.x,v.y,4,'#c044fb')}
 if(!q)ballDot(position('purple'));else for(const b of q.balls)ballDot(atTime(b.trail,tm));
 if(focus!=null){let p=position(focus);if(p)dot(p.x,p.y,7,'#fff')}
}
function jumpMap(e){
 let box=$('mini').getBoundingClientRect();
 const x=extent()*clamp((e.clientX-box.x)/box.width),y=94+(tall()-214)*clamp((e.clientY-box.y)/box.height);
 manualCam();goTo(P(x,y),atFit()?1.12:max(.83,cam.z))
}
function runCamInit(){
 if(!editCam)editCam={...cam};follow=true;priorCam=null;
 const p=atTime(q.pts,0);
 if(!isWide()&&editCam.z<=1.01)setCam(centreCam(m));
 else if(reduced)setCam(centreCam(m));
 else setCam(sight(0))
}
function sight(t){
 // Inclou també la màquina que s'acaba de posar en marxa i la canica que està a punt de sortir.
 const points=[];
 for(const a of q.balls){
   const b=atTime(a.trail,t),lead=atTime(a.trail,t+.36);
   const awake=lead.mode!=='wait'&&t<=a.trail.length*step+.35;
   if(awake){
    points.push(b,lead,atTime(a.trail,t+.13));
    if(t>.2)points.push(atTime(a.trail,t-.19))
   }
 }
 if(m.basket)points.push(m.basket,P(90,420),P(1170,570));
 for(let i=0;i<q.pulses.length;i++){
   const tt=cue(q,i,t+.28);if(tt<Infinity&&tt>=t-1.22)points.push(m.items[i])
 }
 if(q.mail&&t>=q.mail.t0-.15&&t<=q.mail.land+1.5){
  const k=q.mail;
  points.push(t<k.leave?P(mix(k.x,k.end,ease((t-k.t0)/1.06)),k.y):k.pts[min(k.pts.length-1,Math.floor((t-k.leave)*120))])
 }
 if(!points.length)return {...cam};
 const x1=min(...points.map(p=>p.x)),x2=max(...points.map(p=>p.x)),y1=min(...points.map(p=>p.y)),y2=max(...points.map(p=>p.y));
 const z=min(clamp(editCam?.z||1,1,1.5),1210/(x2-x1+252),480/(y2-y1+174));
 return atCentre(P((x1+x2)/2,(y1+y2)/2),clamp(z,fitZ(m),2))
}
function followStep(dt){
 if(!follow||reduced||!isWide()&&editCam?.z<=1.01)return;
 const a=sight(tm),f=1-exp(-dt*(a.z<cam.z?10:4.7));
 const p=toWorld(P(640,347)),b=toWorld(P(640,347),a);
 const z=mix(cam.z,a.z,f);
 cam=atCentre(lerpP(p,b,1-exp(-dt*6.8)),z)
}
function restoreCam(){
 if(editCam){cam=allowedCam(editCam);editCam=null}
 follow=true;priorCam=null;navSync()
}
function hookCamera(){
 $('in').onclick=()=>zoomBy(1.34);$('out').onclick=()=>zoomBy(1/1.34);
 $('whole').onclick=fitButton;
 $('follow').onclick=()=>{if(!q)return;follow=!follow;if(follow)setCam(sight(tm));else navSync()};
 const mini=$('mini');
 mini.onpointerdown=e=>{if(held||!e.isPrimary||e.button>0)return;e.preventDefault();mini.setPointerCapture(e.pointerId);navBusy=e.pointerId;jumpMap(e)};
 mini.onpointermove=e=>{if(navBusy===e.pointerId)jumpMap(e)};
 mini.onpointerup=mini.onpointercancel=mini.onlostpointercapture=()=>navBusy=null;
 stage.addEventListener('wheel',e=>{e.preventDefault();if(!held)zoomBy(Math.exp(clamp(-e.deltaY*.002,-.5,.5)),screenPt(e))},{passive:false});
 stage.onpointerdown=down;stage.onpointermove=pointerMove;stage.onpointerup=up;
 stage.onpointercancel=stage.onlostpointercapture=pointerCancel;
 window.addEventListener('blur',stopGestures);window.addEventListener('pagehide',()=>{if(workspace&&!held)draft()})
}
const fingers=new Map();
let pinch=null,pan=null;
function down(e){
 if(!advancedInput(e))return;
 if(e.pointerType==='touch'){
  fingers.set(e.pointerId,screenPt(e));stage.setPointerCapture(e.pointerId);
  if(fingers.size>1){
   if(fingers.size===2){
    let [a,b]=[...fingers.values()],pt=lerpP(a,b,.5);
    if(held){m=held.prev;focus=held.was??null;held=null;sync()}
    pinch={anchor:toWorld(pt),gap:max(8,dist(a,b)),z:cam.z};pan=null;manualCam()
   }
   e.preventDefault();return
  }
  if(pinch)return
 }
 if(held||!e.isPrimary)return;
 const pt=screenPt(e),z=toWorld(pt);
 if(mode==='go'||mode==='pause'||mode==='ended'||(connection==null&&!pending&&$('tray').hidden&&!hit(z))){
  pan={id:e.pointerId,pt,cam:{...cam},moved:false};stage.setPointerCapture(e.pointerId);e.preventDefault();return
 }
 holdStart(e)
}
function advancedInput(e){return !hub&&!activeOriginal&&$('shade').hidden&&e.button<=0&&navBusy==null}
function pointerMove(e){
 if(fingers.has(e.pointerId))fingers.set(e.pointerId,screenPt(e));
 if(pinch){
  if(fingers.size===2){
   let [a,b]=[...fingers.values()],p=lerpP(a,b,.5),z=clamp(pinch.z*dist(a,b)/pinch.gap,fitZ(m),2.6);
   setCam({x:pinch.anchor.x-p.x/z,y:pinch.anchor.y-p.y/z,z})
  }
  return
 }
 if(pan&&pan.id===e.pointerId){
   const p=screenPt(e),a=pan.cam;
   if(pan.moved||dist(p,pan.pt)>8){
    pan.moved=true;manualCam();setCam({x:a.x+(pan.pt.x-p.x)/a.z,y:a.y+(pan.pt.y-p.y)/a.z,z:a.z})
   }
   return
 }
 if(held&&held.id===e.pointerId){held.lastEvent=e;move(e)}
}
function up(e){
 fingers.delete(e.pointerId);
 if(pinch){if(!fingers.size)pinch=null;return}
 if(pan&&pan.id===e.pointerId){
  const a=pan;pan=null;if(a.moved)return;
  if(mode==='ended'){edit();sync();return}
  if(mode==='edit'){
    const z=cursor(e);
    if(focus!=null&&ground(z)){
      const prev=clone(m);
      if(moveRef({ref:focus},z,true)){commit(prev);Sons.fx('wood')}else{m=prev;notice='PROVA UN ALTRE LLOC.'}
      focus=null;sync()
    }else if(cam.z<.67){goTo(z,1.12)}
    else{clearPick();sync()}
  }
  return
 }
 release(e)
}
function pointerCancel(e){
 fingers.delete(e.pointerId);if(!fingers.size)pinch=null;
 if(pan?.id===e.pointerId)pan=null;cancel(e)
}
function stopGestures(){fingers.clear();pinch=pan=null;navBusy=null;cancel()}
function edgePan(dt){
 const h=held;
 if(!h?.moved||!h.lastEvent||h.slide||h.ref==='basket'||!dt)return;
 const p=screenPt(h.lastEvent);if(p.x<0||p.y<65||p.x>1280||p.y>640)return;
 const dx=clamp((p.x-1203)/68,0,1)-clamp((74-p.x)/68);
 const dy=clamp((p.y-550)/62)-clamp((140-p.y)/62);
 if(!dx&&!dy)return;
 const a=allowedCam({x:cam.x+dt*550*dx/cam.z,y:cam.y+dt*440*dy/cam.z,z:cam.z});
 if(a.x!==cam.x||a.y!==cam.y){setCam(a);move(h.lastEvent)}
}

/* play.js */
const icons={
shelf:'<path d="M4 23h24v4H4zM6 22V6h5v16m3 0V4h5v18m6 0-5-14 4-2 5 15z"/>',
save:'<path d="M5 4h18l5 5v19H5zM10 4v9h12V4M10 28V18h13v10M18 7v3"/>',
sound:'<path fill="currentColor" d="M3 11H9L16 5V27L9 21H3Z"/><path d="M20 11Q25 16 20 21M24 7Q33 16 24 25"/>',
off:'<path fill="currentColor" d="M3 11H9L16 5V27L9 21H3Z"/><path d="M21 12l8 8m0-8-8 8"/>',
full:'<path d="M4 12V5h8m8 0h8v7M4 20v7h8m8 0h8v-7"/>',
play:'<path fill="currentColor" d="M8 5L26 16 8 27Z"/>',
pause:'<path stroke-width="6" d="M10 7v18m12 -18v18" transform="translate(0 0)"/>',
undo:'<path d="M12 5l-8 8 8 8M5 13h12q11 0 11 13-5-6-12-6"/>',
snail:'<path d="M3 24q2 3 8 3h12q5-1 5-9v-3q-1-4-5-2l-3 8M23 13l-2-5m6 5 2-6"/><path d="M7 24C1 20 3 10 11 9c9-1 13 13 4 15-6 2-11-6-6-10 5-3 9 4 4 5"/><circle cx="21" cy="7" r="1"/><circle cx="29" cy="6" r="1"/>',
tools:'<path d="M4 12H28V27H4ZM11 12V6H21V12M4 19H13m6 0h9M14 17h4v5h-4z"/>',
x:'<path d="M7 7l18 18M25 7 7 25"/>',
reset:'<path d="M5 6v8h8M5 14A11 11 0 1 1 7 23"/>',
toggle:'<path d="M6 19a11 11 0 0 1 21-4M20 10l7 6 3-9M4 23h25"/>',
left:'<path d="M26 23A10 10 0 0 0 8 12L4 18m0-9v9h10M6 27l20-8"/>',
right:'<path d="M6 23A10 10 0 0 1 24 12l4 6m0-9v9h-10M26 27 6 19"/>',
trash:'<path d="M5 9h22m-19 0 2 19h12l2-19M12 9V5h8v4M14 14v9M18 14v9"/>',
yes:'<path stroke-width="4" d="M5 17l7 7L27 8"/>',
minus:'<path d="M6 16h20"/>',plus:'<path d="M6 16h20M16 6v20"/>'
};
Object.assign(icons,{
 back:'<path d="M27 16H5m9-10L4 16l10 10"/>',east:'<path d="M5 16h22M18 6l10 10-10 10"/>',
 link:'<path d="M11 12l5-5Q23 0 29 8q2 5-6 12l-2 2m-1-2-5 5Q8 32 3 24q-2-5 6-12l2-2M10 22 22 10"/>',
 swap:'<path d="M4 10h23m-6-6 6 6-6 6M28 22H5m6-6-6 6 6 6"/>',
 sun:'<circle cx="16" cy="16" r="7"/><path d="M16 2v3m0 22v3M2 16h3m22 0h3M6 6l2 2m16 16 2 2m0-20-2 2M8 24l-2 2"/>',
 info:'<circle cx="16" cy="16" r="13"/><path d="M16 8v1m0 6v8m-3-8h3m-3 8h6"/>',
 orb:'<circle cx="16" cy="16" r="12"/><path d="M9 15q1-5 6-6"/>'
});
Object.assign(icons,{
  size:'<circle cx="7" cy="23" r="4"/><circle cx="21" cy="12" r="9"/><path d="M4 13V5h7m-7 0 5 5m11 18h8v-8m-8 0 8 8"/>',
  aim:'<circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="4"/><path d="M2 16h6m16 0h6M16 2v6m0 16v6"/>',
  fit:'<rect x="3" y="6" width="26" height="20" rx="3"/><path d="M7 21l6-8 4 5 2-3 6 6"/><circle cx="22" cy="11" r="1.5"/>',
  zoomIn:'<circle cx="13" cy="13" r="10"/><path d="M21 21l8 8M8 13h10m-5-5v10"/>',
  zoomOut:'<circle cx="13" cy="13" r="10"/><path d="M21 21l8 8M8 13h10"/>'
 });
const svg=n=>'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
function cap(el,i,text=''){el.innerHTML=(i?svg(i):'')+text}
document.querySelectorAll('button[data-i]').forEach(e=>cap(e,e.dataset.i,e.textContent));
const baseKey='pont04-circuit-ampliat-1-',previousDraft=baseKey+'taula';
const bendKey='pont04-circuit-ampliat-2-',draftKey=bendKey+'taula',albumKey=bendKey+'invent-';
let session={},persist=true;
function read(key){try{return localStorage.getItem(key)}catch{persist=false;return null}}
const finite=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;

function decoded(raw){
 try{
  const a=JSON.parse(raw);if(![1,2].includes(a?.v)||!a.board)return null;
  let v=a.board,s=v.source,W=v.width||1280,H=v.height||720;
  if(![720,1080,1440].includes(H)||![v.defaultSize,v.ballSize,s?.sz].every(u=>u==null||sizes.includes(u)))return null;
  if(![1280,1920,2560,3840,5120].includes(W)||!s||s.k!=='start'||!finite(s.f,0,.68)||!finite(s.x,40,W-30)||!finite(s.y,96,H-118)||!finite(s.u-s.x,129.99,460.01)||!finite(s.v-s.y,37.99,260.01)||!finite(v.blue,0,.63))return null;
  if(typeof v.free!=='boolean'||(v.free?v.basket!==null:(!v.basket||!finite(v.basket.x,600,860)||!finite(v.basket.y,222,337))))return null;
  if(!Array.isArray(v.items)||v.items.length>144||v.items.some(p=>!Object.hasOwn(forms,p.k)||!finite(p.x,1,W-1)||!finite(p.y,85,H-118)||p.sz!=null&&!sizes.includes(p.sz)||p.k==='extra'&&!solids[p.mat]||!finite(p.a,-7,7)||isTrack(p)&&!finite(p.w,49.9,460.1)))return null;
  if(v.items.some(p=>p.k==='loop'&&(a.v!==2||abs(p.w-sizeOf(p)*loopW)>1e-6||abs(p.a)>.280001||
    bendPath(p,48).some(z=>z.x<1||z.x>W-1||z.y<85||z.y>H-118))))return null;
  if(v.links&&!v.links.every(l=>l.length===2&&l.every(i=>Number.isInteger(i)&&v.items[i])))return null;
  v.links??=[];v.bg??=v.free?0:14;v.width=W;v.mat??=0;
  if(!Number.isInteger(v.bg)||!worlds[v.bg]||!Number.isInteger(v.mat)||!solids[v.mat]||v.n&&(!Number.isInteger(v.n)||!names[v.n-1]))return null;
  if(v.idea!=null&&(!Number.isInteger(v.idea)||!ideaNames[v.idea])||v.challenge&&!retos.includes(v.n)||v.goal!=null&&!v.items[v.goal])return null;
  if(v.snapshot&&(typeof v.snapshot!=='object'||v.snapshot.v&&!Array.isArray(v.snapshot.v)))return null;
  return v
 }catch{return null}
}
function persistBoard(key,board=m,view=editCam||cam){
 const val=JSON.stringify({v:2,board,view});
 if(!decoded(val))return false;
 try{
  if(key===draftKey){
   if(lastDraft===undefined||checked(key)!==lastDraft)return false
  }else if(checked(key)!==null)return false;
  localStorage.setItem(key,val);
  if(key===draftKey)lastDraft=val;
  if(checked(key)===val)return true
 }catch{}
 persist=false;return false
}
// Un error de lectura no vol dir que la clau sigui lliure.
function checked(key){
 const raw=localStorage.getItem(key);
 if(raw!==localStorage.getItem(key)||raw===null&&Object.keys(localStorage).includes(key))throw Error('Lectura incerta');
 return raw
}
function initialDraft(){
 try{
  const raw=checked(draftKey),v=decoded(raw);
  if(!raw||v)lastDraft=raw;
  return v
 }catch{return null}
}
function readView(key){
 try{const v=JSON.parse(read(key))?.view;
  if(v&&finite(v.x,-5000,5200)&&finite(v.y,-5000,1500)&&finite(v.z,.24,2.61))return v
 }catch{}
 return null
}
function draft(){draftWarn=!persistBoard(draftKey)}
function commit(prev){
 if(JSON.stringify(m)===JSON.stringify(prev))return false;
 boardSaved=true;history.push(prev);if(history.length>60)history.shift();hint=null;notice='';draft();redrawing();return true
}
function stopAudio(){Sons.pause(true);if(!document.hidden)Sons.pause(false)}
let ev=0,clock=0;
function clearPick(){connection=null;focus=null;pending=null;notice='';hint=null;$('tray').hidden=true}
function edit(retain=true){
 if(q&&retain&&tm>q.main.duration)old={result:q.result,markX:q.markX,endTime:q.endTime,pts:q.pts.slice(0,1+Math.floor(tm/step))};
 if(!retain)old=null;
 stopAudio();mode='edit';q=null;tm=0;restoreCam();clearPick();redrawing()
}
function tryIt(solo=-1){
 clearPick();boardSaved=false;old=null;q=evaluate(m,solo);runCamInit();mode='go';tm=0;clock=performance.now();ev=0;Sons.fx('go');sync()
}
function play(){
 if(mode==='edit'&&(pending||connection!=null)){clearPick();sync();return}
 if(mode==='ended'){edit();sync();return}
 if(mode==='go'){mode='pause';stopAudio()}
 else if(mode==='pause'){mode='go';clock=performance.now()}
 else tryIt();
 sync()
}
function result(){
 if(q.jam!=null&&tm>=q.jamTime)return q.jam==='source'?'LA CANICA NO HI CAP!':'S’HA ENCALLAT! PROVA UNA CANICA MÉS PETITA.';
 if(q.solo>=0)return q.result==='cup'?'DINS LA COPA!':'PROVA EL CAMÍ SENCER!';
 if(m.idea===6||m.idea===7){
  const fired=k=>m.items.some((p,i)=>p.k===k&&cue(q,i,tm)!==Infinity);
  if(m.idea===6&&fired('train')&&q.balls.some(b=>b.stop==='magnet'))return 'JA PARTEIX EL TREN!';
  if(m.idea===6&&fired('boat'))return 'LA BARCA SE’N VA!';
  if(m.idea===7&&fired('theatre'))return 'S’OBRE EL TELÓ!';
  if(m.idea===7&&q.lights.length&&!q.lights[0].ids.some(i=>['star','lantern'].includes(m.items[i].k)))return 'I SI GIRAM EL MIRALL?'
 }
 if(m.idea===1&&q.mail&&tm>=q.mail.land)return q.mail.hit<0?'ON POSAM EL TREN?':m.items[q.mail.hit]?.k==='train'?'LA CARTA VIATJA EN TREN!':'LA CARTA VOLA EN GLOBUS!';
 if(m.goal!=null&&m.items[m.goal]&&q.pulses[m.goal]?.length)return m.prize||'HO HAS ACONSEGUIT!';
 if(m.challenge&&m.n!==20)return 'I SI CANVIAM UNA PEÇA?';
 if(m.idea===3&&m.goal!=null&&!q.pulses[m.goal]?.length)return 'I SI MOVEM EL TRINEU?';
 if(m.free&&q.bends.some(e=>e.type==='fall'||e.type==='back')&&!q.bends.some(e=>e.type==='turn'))return 'PROVA DE PUJAR LA CANICA!';
 if(m.free&&!q.cups&&q.bends.some(e=>e.type==='turn'))return 'HA FET TOTA LA VOLTA!';
 if(m.free&&q.cups)return q.cups>2?'HAN ARRIBAT LES CANIQUES!':q.cups>1?'HAN ARRIBAT DUES CANIQUES!':'DINS LA COPA!';
 if(m.free&&q.pulses.some((a,i)=>a.length&&m.items[i]?.surprise))return 'QUINA SORPRESA!';
 
 switch(q.result){
 case 'cake':return 'QUINA BONA PINTA!';
 case 'table':return 'LA NATA HA CAIGUT A LA TAULA!';
 case 'whiskers':return 'BIGOTIS DE NATA!';
 case 'cup':return 'DINS LA COPA!';
 case 'loop':return 'QUANTES VOLTES!';
 case 'rest':return 'S’HA ATURAT!';
 default:return m.free?'ON LA FEIM ARRIBAR?':q.contact.some(p=>p.k==='basket')?'HA TOCAT LA VORA!':'ON POSAM EL CISTELL?'
 }
}
function message(){
 if(notice)return notice;
 if(mode==='ended')return result();
 if(mode==='pause')return 'MIRA ON ÉS CADA CANICA!';
 if(mode==='go'){
   if(tm>=q.hit||q.jam!=null&&tm>=q.jamTime)return result();
   if(q.mail&&tm>=q.mail.t0&&tm<q.mail.land)return 'MIRA LA CARTA!';
   if(m.goal!=null&&cue(q,m.goal,tm)!==Infinity)return result();
   if(q.solo>=0)return 'PROVAM AQUEST TRAM.';
   if(m.idea===7&&q.lights.length&&tm>=q.lights[0].t&&tm<q.lights[0].t+1.9){
    const k=m.items[q.lights[0].ids.at(-1)]?.k;
    if(k==='star')return 'S’ENCÉN L’ESTRELLA!';
    if(k==='lantern')return 'S’ENCÉN EL FANAL!'
   }
   if(m.idea===6&&q.contact.some(e=>e.k==='linkbasket'&&tm>=e.t&&tm<e.t+1.55))return 'MIRA LA POLITJA!'
   if(q.bends.length){
    const e=q.bends.find(v=>tm>=v.t&&tm<v.t+1.35&&v.type!=='entry'&&v.type!=='hit');
    if(e)return e.type==='fall'?'HA CAIGUT!':e.type==='back'?'TORNA ENRERE!':'TOTA LA VOLTA!';
   }
   if(tm>=q.caught)return 'EL CISTELL ESTIRA LA CORDA!';
   if(tm>=q.hitBlue)return 'EL CARRO JA ES MOU!';
   return m.free?'MIRA COM RODA!':'MIRA LES DUES CANIQUES!'
 }
 if(connection!=null)return 'TOCA LA PEÇA QUE VOLS ACTIVAR.';
 if(pending)return 'TOCA ON VOLS POSAR LA PEÇA.';
 if(hint)return hint.text;
 if(draftWarn)return 'EL NAVEGADOR NO DESA LA TAULA.';
 if(m.challenge&&m.prompt)return m.prompt;
 if(m.idea===6&&m.items[21]?.k==='magnet')return 'MOU L’IMANT. TREN O BARCA?';
 if(m.idea===7&&m.items[4]?.k==='mirror')return 'GIRA EL MIRALL. ON VA LA LLUM?';
 if(lakeLeaf()&&atFit())return 'MOU LA FULLA O TOCA LA FLETXA!';
 if(m.idea===5&&m.items.some(p=>p.k==='switch'))return 'TOCA UNA FLETXA I TRIA EL CAMÍ!';
 if(m.idea===5)return atFit()?'TOCA EL MAPA PER VEURE-HO DE PROP.':'TROBA EL TRESOR DEL LLAC!';
 if(m.free&&m.idea!==5){let v=toScreen(position('purple'));if(v.x<0||v.x>1280||v.y<86||v.y>622)return 'TOCA PROVA PER VEURE COM RODA!'}
 if(!m.items.length&&m.free)return 'OBRE PECES I INVENTA UN CAMÍ!';
 if(m.free&&m.idea!=null&&m.idea<4)return ['FEIM SORTIR EL CONILL?','ON ARRIBARÀ LA CARTA?','ON ARRIBARÀ LA LLUM?','ON ANIRÀ LA PERLA?'][m.idea];
 if(old&&!m.free&&!boardSaved){
  if(old.result==='whiskers')return 'BAIXA UN POC LA CANICA BLAVA.';
  if(old.result==='table')return old.markX>0?'PUJA UN POC LA CANICA BLAVA.':'BAIXA UN POC LA CANICA BLAVA.';
 }
 return m.free?(m.items.length?'TOCA LA CANICA I PROVA-HO!':'OBRE PECES I INVENTA UN CAMÍ!'):'POSA NATA AL PASTÍS!'
}
function status(){
 const txt=message();
 const showEmpty=(mode==='edit'||mode==='ended')&&m.idea>=5&&focus===null&&!held&&!hint&&connection==null&&!pending&&$('tray').hidden&&txt.length<35;
 if($('emptyTable').hidden===showEmpty)$('emptyTable').hidden=!showEmpty;
 if($('msg').textContent!==txt)$('msg').textContent=txt}
function btn(label,ico,f,cls='round'){
 const b=document.createElement('button');b.className=cls;b.setAttribute('aria-label',label);b.title=label;cap(b,ico,cls==='round'?'':label);b.onclick=f;return b
}
function sync(){
 const editNow=mode==='edit',active=mode==='go'||mode==='pause';
 $('tools').disabled=active;$('undo').disabled=!history.length||active;
 $('shelf').disabled=active;$('save').disabled=active;$('hint').disabled=active;
 $('title').textContent=boardName(m);$('title').style.fontSize=boardName(m).length>22?'1.45cqw':'1.76cqw';
 for(const id of ['settings','mat'])$(id).disabled=active;
 navSync();
 $('mat').replaceChildren(matImage(m.mat||0));
 $('stop').setAttribute('aria-label',active?'ATURA':mode==='ended'?'TORNA A FER LA PROVA':'TORNA A COMENÇAR');
 cap($('stop'),active?'x':mode==='ended'?'play':'reset');
 $('slower').setAttribute('aria-pressed',String(slow));$('sound').setAttribute('aria-pressed',String(!sound));$('sound').setAttribute('aria-label',sound?'LLEVA EL SO':'ACTIVA EL SO');cap($('sound'),sound?'sound':'off');
 cap($('start'),mode==='go'?'pause':mode==='ended'?'reset':'play',({edit:'PROVA',go:'PAUSA',pause:'CONTINUA',ended:'REPETIR'})[mode]);

 const t=$('actions');t.innerHTML='';
 const selected=focus!==null&&editNow;
 $('start').disabled=false;
 if(editNow&&(pending||connection!=null))cap($('start'),'x','CANCEL·LA');
 t.hidden=!selected;$('msg').hidden=selected;

 if(selected){
  const p=position(focus);
  if(p&&typeof focus==='number')actionsFor(t,p,focus);
  else{
   if(focus==='source')t.append(btn('MIDA DE LA SORTIDA','size',()=>resizePart('source')));const lab=document.createElement('span');lab.className='instr';
   lab.textContent=focus==='source'?'MOU ELS EXTREMS':'MOU EL CISTELL';t.append(lab)
  }
  t.append(btn('FET','yes',()=>{clearPick();sync()}))
 }
 status();redrawing()
}
let lastStamp=0;
function frame(ts){
 const delta=min(.05,max(0,(ts-lastStamp)/1000));lastStamp=ts;
 let dt=Math.min(.09,Math.max(0,(ts-clock)/1000));
 if(document.hidden){clock=ts;requestAnimationFrame(frame);return}
 if(hub||activeOriginal||!$('shade').hidden){clock=ts;requestAnimationFrame(frame);return}
 const running=mode==='go';if(held)edgePan(delta);
 if(running){
  clock=ts;tm=min(q.total,tm+dt*(slow?.34:1));
  while(q.events[ev]?.t<=tm){Sons.fx(q.events[ev++].s)}
  const here=atTime(q.pts,tm);
  followStep(dt);
  Sons.roll(['guide','track'].includes(here.mode)?hypot(here.vx,here.vy)*.73:0);
  status();
  if(tm>=q.total){mode='ended';Sons.roll(0);sync()}
 }
 if(renderNeeded||running||!reduced&&mode==='edit'&&!held&&ts-clock>=46&&$('shade').hidden){
  if(mode==='edit')clock=ts;now=q?tm:ts/1000;scene();if(!held)status();renderNeeded=false
 }
 requestAnimationFrame(frame)
}
function changeSlow(){
 slow=!slow;if(mode==='edit'&&slow)notice='A POC A POC';else notice='';sync()
}
const isInvent=k=>k.startsWith(albumKey)||k.startsWith(baseKey+'invent-')||k===previousDraft||k.startsWith('pont04-circuit-local-2-invent-')||k.startsWith('pont04-berenar-prova-1-invent-');
const keyOf=v=>JSON.stringify(decoded(JSON.stringify({v:2,board:v}))||v);
// Les còpies en memòria no protegeixen un esborrany després de sortir.
function archived(here,own=false){
 for(const k of Object.keys(localStorage)){
  if(own?!k.startsWith(albumKey):!isInvent(k))continue;
  const v=decoded(checked(k));
  if(v&&keyOf(v)===here)return true
 }
 return false
}
function saveCopy(manual=false){
 const here=keyOf(m);
 const temp=Object.keys(session).find(k=>keyOf(session[k])===here);
 let key;
 try{
  if(!archived(here,manual)){
   let stamp=Date.now();key=albumKey+stamp.toString(36);
   while(session[key]||checked(key)!==null)key=albumKey+(++stamp).toString(36);
   if(!persistBoard(key))throw Error('Desament incert')
  }
  if(temp)delete session[temp];
  return true
 }catch{
  if(manual&&!temp)session[key||('sessio-'+(++serial))]=clone(m);
  return false
 }
}
let serial=0;
function keep(){
 const ok=saveCopy(true);
 if(mode==='edit')clearPick();
 notice=ok?'DESAT A INVENTS!':'NOMÉS DESAT EN AQUESTA SESSIÓ.';
 if(ok)Sons.fx('crystal');sync()
}
function saved(){
 const pairs=new Map(Object.entries(session));
 try{for(const k of Object.keys(localStorage))if(isInvent(k)){
   const v=decoded(read(k));if(v)pairs.set(k,v)
 }}catch{}
 return [...pairs].sort((a,b)=>b[0].localeCompare(a[0]))
}
function hideModal(){$('shade').hidden=true;$('inside').replaceChildren();redrawing()}
function modal(title){
 $('tray').hidden=true;$('modalName').textContent=title;$('shade').hidden=false;
 const d=$('inside');d.replaceChildren();d.scrollTop=0;return d
}
function ask(txt,yes,label='SÍ'){
 const d=modal(txt);
 const row=document.createElement('div');row.className='group';
 row.append(btn('TORNAR','undo',hideModal,'secondary'),btn(label,'yes',()=>{hideModal();yes()},'main'));d.append(row)
}
function reset(){
 if(mode==='ended'){tryIt();return}
 if(q){edit();sync();return}
 if(pending||connection!=null||focus!==null||hint){clearPick();sync();return}
 if(JSON.stringify(m)===JSON.stringify(freshBoard(m))){edit(false);sync();return}
 newTable(freshBoard(m),true)
}
function undo(){
 if(!history.length)return;edit(false);m=history.pop();setCam(cam);art(worlds[m.bg]);draft();Sons.fx('wood');sync()
}
function choose(k){
 clearPick();if(m.items.length>=144){notice='LLEVA UNA PEÇA PER FER LLOC.'}
 else{pending=k;Sons.fx('pick')}sync()
}
function tray(){
 if(mode==='ended')edit();
 const v=$('tray').hidden;clearPick();$('tray').hidden=!v;if(v)drawDrawer();sync()
}

function cursor(e){return toWorld(screenPt(e))}
function nearest(s,z){
 const dx=(s.u-s.x),dy=(s.v-s.y);
 let r={d:Infinity};
 for(let i=0;i<=100;i++){const f=i/100,p=route(s,f),d=dist(z,p);if(d<r.d)r={f,d}}
 return r
}
function hit(z){
 const ends=points(focus),reach=clamp(28/cam.z,16,67);
 if(ends)for(let j of [0,1])if(dist(z,ends[j])<min(reach,dist(...ends)*.34))return {ref:focus,side:j};
 if(dist(z,position('purple'))<max(reach,34*marbleSize(m)))return {ref:'purple',slide:true};
 if(!m.free&&dist(z,position('blue'))<max(reach,34))return {ref:'blue',slide:true};
 let best=null,score=Infinity;
 for(let i=m.items.length-1;i>=0;i--){
  const p=m.items[i],{x,y}=local(p,z),s=sizeOf(p);
  let d=dist(z,p),limit=max(reach,(p.surprise?62:49)*s);
  if(p.k==='loop'){
    d=Infinity;const a=bendPath(p,48);
    for(let j=1;j<a.length;j++)d=min(d,closeSeg(z,a[j-1],a[j]).d);
    limit=max(reach,38*s)
  }else if(isTrack(p)){
    const u=clamp(x,-p.w/2,p.w/2);
    d=hypot(x-u,y-heightOn(p,.5+u/p.w));limit=max(38*s,reach)
  }else if(p.k==='leaf')d=hypot(max(0,abs(x)-60*s),y-clamp(y,0,48*s));
  else if(p.k==='cup')d=hypot(max(0,abs(x)-25*s),y-13*s);
  else if(p.k==='gate')d=min(d,dist(pinPoint(p),z));
  else if(p.k==='wheel')limit=max(94*s,reach);
  else if(['water','lift','linkbasket'].includes(p.k))d=hypot(x,max(0,abs(y)-48*s));
  else if(p.k==='lever')d=hypot(max(0,abs(x)-42*s),y);
  if(d<limit&&d<score){score=d;best={ref:i}}
 }
 if(best&&score<21)return best;
 if(m.basket&&abs(m.basket.x-z.x)<=70&&z.y>=m.basket.y-52&&z.y<=m.basket.y+62)return {ref:'basket'};
 const top=nearest(m.source,z);
 if(top.d<max(38*sizeOf(m.source),reach)&&top.d<score)return {ref:'source',rail:top};
 if(!m.free&&nearest(blue,z).d<39)return {ref:'blue',slide:true,rail:nearest(blue,z)};
 return best
}
function samples(p){
 const s=sizeOf(p);
 if(p.k==='loop')return bendPath(p,48).map((a,i)=>({...a,r:29*s,end:i===0||i===48}));
 if(isTrack(p))return track(p).filter((_,j)=>j%2===0).map((a,i)=>({...a,r:27*s,end:i===0||i===12}));
 if(p.k==='start')return trace(t=>({...route(p,t),r:26*s,end:t===1}),0,1,16);
 if(p.k==='leaf')return [...[-53,0,53].map(x=>({...world(p,x*s),r:25*s})),{...world(p,0,49*s),r:29*s}];
 if(p.k==='basket'||p.k==='cup')return [-34,0,34].map(x=>({x:p.x+x*s,y:p.y+19*s,r:31*s}));
 if(['lift','water','linkbasket'].includes(p.k))return [-48,0,43].map(u=>({x:p.x,y:p.y+u*s,r:34*s}));
 if(p.k==='lever')return [-48,0,48].map(u=>({...world(p,u*s),r:28*s}));
 return [{x:p.x,y:p.y,r:(p.k==='wheel'?86:p.surprise?49:p.k==='extra'?26:37)*s}]
}
function allow(p,id){
 if(p.k==='start'&&(p.x<41||p.y<130||p.u>extent()-45||p.v>(m.height||720)-155))return false;
 if(p.k==='leaf'&&p.y>(m.height||720)-120-86*sizeOf(p)||p.k==='cup'&&p.y>(m.height||720)-120-49*sizeOf(p))return false;
 let test=samples(p);
 const set=m.items.filter((q,i)=>i!==id&&abs(q.x-p.x)<630&&abs(q.y-p.y)<640);
 if(id!=='source')set.push(m.source);
 if(m.basket&&id!=='basket')set.push(m.basket);
 if(m.basket)set.push({...blue,k:'start'});
 const all=set.map(samples);
 for(const a of test){
  if(a.x-a.r<1||a.x+a.r>extent()-2||a.y-a.r<94||a.y+a.r>(m.height||720)-120)return false;
  if(!m.free&&(a.x+a.r>351&&a.x-a.r<1280&&a.y+a.r>417&&a.y-a.r<615||a.x+a.r>925&&a.x-a.r<1280&&a.y-a.r<332))return false;
  for(let i=0;i<all.length;i++){
   const pts=all[i],pair=set[i];
   if((p.k==='cross'||pair.k==='cross')&&isTrack(p)&&isTrack(pair)&&p.k!=='loop'&&pair.k!=='loop')continue;
   if((isTrack(p)||p.k==='start')&&(isTrack(pair)||pair.k==='start')&&test.some(u=>u.end&&pts.some(v=>v.end&&dist(u,v)<13))){
    const touching=test.find(u=>u.end&&pts.some(v=>v.end&&dist(u,v)<13));
    if(a.end||dist(touching,a)<47)continue;
    if(pts.some(v=>!v.end&&dist(v,a)<32*min(sizeOf(p),sizeOf(pair))))return false;
   }else if(pts.some(v=>dist(v,a)<v.r+a.r-2))return false;
  }
 }
 return true
}
function magnet(p){
 if(!isTrack(p))return;
 let nearest=clamp(19/cam.z,10,26),delta=null;
 let ports=[P(m.source.u,m.source.v),...m.items.filter(v=>v!==p&&isTrack(v)).flatMap(v=>[world(v,-v.w/2),world(v,v.w/2)])];
 for(let s of [-1,1]){const pt=world(p,s*p.w/2);for(let z of ports)if(dist(pt,z)<nearest){nearest=dist(pt,z);delta=P(z.x-pt.x,z.y-pt.y)}}
 if(delta){p.x+=delta.x;p.y+=delta.y}
}
function moveRef(h,z,tap=false){
 const r=h.ref;
 if(h.slide){
  const s=r==='purple'?m.source:blue;let f=clamp(nearest(s,z).f,0,r==='purple'?.68:.63);
  if(r==='purple')m.source.f=f;else m.blue=f;
  return true
 }
 const p=r==='source'?m.source:position(r);
 if(!p)return false;
 if(h.side!=null){
  if(r==='source'){
   if(!h.side){p.x=clamp(z.x,max(41,p.u-460),p.u-130);p.y=clamp(z.y,max(130,p.v-260),p.v-38)}
   else {p.u=clamp(z.x,p.x+130,min(p.x+460,extent()-46));p.v=clamp(z.y,p.y+38,min(tall()-155,p.y+260))}
  }else if(isTrack(p)){
   const a=points(r)[1-h.side],u=h.side?1:-1;
   p.a=clamp(Math.atan2(u*(z.y-a.y),max(12,u*(z.x-a.x))),-1.12,1.12);
   if(p.k==='loop')p.a=clamp(p.a,-.28,.28);
   else p.w=clamp(dist(a,z),(p.k==='rail'?100:168)*sizeOf(p),460*sizeOf(p));
   p.x=a.x+cos(p.a)*p.w/2*u;p.y=a.y+sin(p.a)*p.w/2*u;magnet(p)
  }
 }else{
  let dx=tap?z.x-position(r).x:z.x-h.start.x,dy=tap?z.y-position(r).y:z.y-h.start.y;
  if(r==='basket'){
   p.x=clamp(p.x+dx,600,860);p.y=clamp(p.y+dy,222,337);
  }else{
   if(r==='source'){p.u+=dx;p.v+=dy;if(p.y+dy<130||p.x+dx<41)return false}
   p.x+=dx;p.y+=dy;magnet(p)
  }
 }
 return allow(p,r)
}
function ground(z){return z.x>=0&&z.x<=extent()&&z.y>=80&&z.y<tall()-100}
function add(k,z){
 const p=newPart(k,z.x,z.y);magnet(p);
 if(!ground(z)||!allow(p,m.items.length)){notice='CERCA UN ESPAI LLIURE.';sync();return}
 const prev=clone(m);focus=m.items.length;m.items.push(p);commit(prev);pending=null;Sons.fx('wood');sync()
}
function holdStart(e){
 if(held||mode==='go'||mode==='pause'||e.button>0||!e.isPrimary||!$('shade').hidden)return;
 e.preventDefault();const p=cursor(e);
 if(mode==='ended'){edit();sync();return}
 if(connection!=null){
   const h=hit(p);let i=typeof h?.ref==='number'?h.ref:m.items.findIndex(v=>dist({x:v.x+29*sizeOf(v),y:v.y-22*sizeOf(v)},p)<26);
   if(i>=0&&i!==connection)connect(connection,i);else{clearPick();sync()}return
 }
 if(!$('tray').hidden){clearPick();sync();return}
 const h=pending?{}:(hit(p)||{});
 held={...h,start:p,id:e.pointerId,prev:clone(m),was:focus,pick:pending};
 stage.setPointerCapture(e.pointerId)
}
function move(e){
 const h=held;if(!h||e.pointerId!==h.id)return;
 const z=cursor(e);
 if(!h.moved&&dist(h.start,z)*cam.z<7)return;
 if(h.pick){
  h.moved=true;m=clone(h.prev);
  let p=newPart(h.pick,z.x,z.y);magnet(p);h.ref=m.items.length;h.bad=!allow(p,h.ref)||!ground(z);
  m.items.push(p);focus=h.ref;
 }else if(h.ref!==undefined){
  m=clone(h.prev);h.moved=true;focus=h.slide?null:h.ref;h.bad=!moveRef(h,z)||!ground(z);
  if(h.slide&&!h.bad){$('msg').textContent=h.ref==='blue'?'LA BLAVA MOU EL CARRO.':(m.free?'L’ALTURA CANVIA EL SALT.':'LA CANICA SALTA CAP AL CISTELL.')}
 }
 hint=null;redrawing()
}
function release(e){
 const h=held;if(!h||e.pointerId!==h.id)return;
 if(h.moved||dist(h.start,cursor(e))*cam.z>=7)move(e);
 const z=cursor(e);held=null;notice='';hint=null;
 if(h.moved){
  if(h.bad){m=h.prev;focus=null;notice='PROVA UN ALTRE LLOC.'}
  else{
   pending=null;
   if(commit(h.prev))Sons.fx(h.slide?'height':'wood');
   if(h.slide){focus=null;notice=h.ref==='blue'?'LA BLAVA MOU EL CARRO.':(m.free?'L’ALTURA CANVIA EL SALT.':'LA CANICA SALTA CAP AL CISTELL.')}
  }
 }else if(h.pick){add(h.pick,z);return}
 else if(h.slide&&!h.rail){tryIt();return}
 else if(h.rail&&h.ref==='blue'){
  moveRef(h,z,true);commit(h.prev);focus=null;Sons.fx('height');notice='LA BLAVA MOU EL CARRO.'
 }else if(h.ref==='source'&&h.side==null&&h.was!=='source'){
  if(h.rail&&h.rail.f<.686){
   m.source.f=Math.min(.68,h.rail.f);commit(h.prev);Sons.fx('height');notice=(m.free?'L’ALTURA CANVIA EL SALT.':'LA CANICA SALTA CAP AL CISTELL.');focus=null
  }else focus=h.ref
 }else if(h.ref!==undefined){
  focus=h.was===h.ref&&h.side==null?null:h.ref;if(focus!==null)Sons.fx('pick')
 }else if(h.was!==null&&ground(z)){
  if(moveRef({...h,ref:h.was},z,true)){commit(h.prev);Sons.fx('wood');focus=null}
  else{m=h.prev;focus=null;notice='PROVA UN ALTRE LLOC.'}
 }else focus=null;
 sync()
}
function cancel(e){
 if(!held||e&&e.pointerId!=null&&held.id!==e.pointerId)return;
 m=held.prev;held=null;clearPick();sync()
}
document.addEventListener('pointerdown',e=>{
 if(held&&held.id!==e.pointerId&&!(e.pointerType==='touch'&&e.target===stage&&fingers.size)){
  e.preventDefault();e.stopPropagation();return
 }
 Sons.open()
},{capture:true});
// Un contacte, una acció, fins i tot si el navegador omet el clic després d'arrossegar.
// Els botons de l'àlbum es creen sobre la marxa. El teclat conserva el clic natiu.
let touchButton=null;
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 const b=e.target.closest('button');
 touchButton=b&&!held&&!b.disabled&&e.pointerType!=='mouse'?{b,id:e.pointerId}:null
},true);
document.addEventListener('pointercancel',e=>{if(touchButton?.id===e.pointerId)touchButton=null},true);
document.addEventListener('pointerup',e=>{
 if(!touchButton||touchButton.id!==e.pointerId)return;
 const b=touchButton.b;touchButton=null;
 if(held||!b.isConnected||b.disabled)return;
 const r=b.getBoundingClientRect();
 if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){e.preventDefault();b.click()}
},true);
document.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('click',e=>{
 if(e.detail&&(['touch','pen'].includes(e.pointerType)||e.sourceCapabilities?.firesTouchEvents)){e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('contextmenu',e=>e.preventDefault());
function bindPiece(el){ let candidate=null;
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button>0||held)return;
  el.setPointerCapture(e.pointerId);candidate={id:e.pointerId,start:cursor(e)}
 };
 el.onpointermove=e=>{
  if(!candidate||candidate.id!==e.pointerId||screenPt(e).y>567)return;
  const k=el.dataset.k;if(m.items.length>=144)return;
  held={...candidate,prev:clone(m),pick:k};candidate=null;
  stage.setPointerCapture(e.pointerId);choose(k);move(e);
 };
 el.onpointercancel=el.onlostpointercapture=()=>candidate=null;
 el.onpointerup=()=>candidate=null
}
function showHint(){
 if(mode==='ended')edit();
 clearPick();Sons.fx('hint');
 let trial=evaluate(m);
 const say=(text,ref,dir,radius)=>{hint={ref,text,dir,radius};sync()};
 if(trial.jam!=null){
  const u=trial.balls.find(a=>a.stop==='jam'),a=u?u.trail.at(-1):position('purple');
  hint={point:a,radius:36,text:trial.jam==='source'?'FES MÉS GROSSA LA SORTIDA.':'FES LA CANICA MÉS PETITA O EIXAMPLA EL PAS.'};sync();return
 }
 if(m.challenge&&m.n!==20){challengeHint(trial);sync();return}
 if(m.free){
   if(m.idea===1&&trial.mail?.hit>=0){say(m.items[trial.mail.hit]?.k==='train'?'I SI MOVEM EL TREN?':'I SI MOVEM EL GLOBUS?',trial.mail.hit,null,61);return}
   if(m.goal!=null&&m.items[m.goal]&&trial.pulses[m.goal]?.length){say('TOCA LA CANICA!', 'purple');return}
   if(!m.items.length){
     const u=trial.pts.find(pt=>pt.mode==='air'&&pt.y>=m.source.v+84);
     if(u){hint={point:P(u.x,u.y),text:'I SI HI POSAM UNA RAMPA?',radius:42}}else notice='TOCA PECES I TRIA UNA RAMPA.';sync();return
   }
   if(old){const p=old.pts.at(-1);hint={point:P(clamp(p.x,44,extent()-44),clamp(p.y,124,tall()-155)),text:'ON HA CAIGUT LA CANICA?'};sync();return}
   say('TOCA LA CANICA!','purple');return
 }
 if(trial.result==='cake'){say('TOCA LA CANICA!','purple');return}
 if(isFinite(trial.caught)){
  const n=clone(m);let best=1e6,target=.29;
  for(let i=0;i<=60;i+=2){
   n.blue=i*.01;const u=evaluate(n);
   if(abs(u.markX)<best){best=abs(u.markX);target=n.blue}
  }
  if(best>60){say('MOU EL CISTELL UN POC.','basket',null,62);return}
  const up=m.blue>target;
  say(up?'PUJA UN POC LA CANICA BLAVA.':'BAIXA UN POC LA CANICA BLAVA.','blue',up?-2.28:.76);return
 }
 const leaf=m.items.findIndex(p=>p.k==='leaf');
 if(leaf<0){notice='TRIA UNA FULLA A PECES.';sync();return}
 if(!trial.contact.some(p=>p.k==='leaf')){
  const p=trial.pts.find(pt=>pt.mode==='air'&&pt.y>=m.items[leaf].y-R)||P(475,320);
  if(p.x<380){say('PUJA LA CANICA.','purple',-2.38);return}
  hint={point:{x:p.x,y:p.y+R},text:'PROVA DE POSAR LA FULLA AQUÍ.',radius:39};sync();return
 }
 const n=clone(m);
 for(const h of [0,-25,25,-40,40]){
  const y=clamp(m.basket.y+h,222,337);
  for(const x of [m.basket.x,...Array.from({length:14},(_,j)=>600+j*20)]){
   n.basket={k:'basket',x,y};if(!allow(n.basket,'basket'))continue;const u=evaluate(n);
   if(isFinite(u.caught)){
    const left=x<m.basket.x;
    say(abs(x-m.basket.x)>8?(left?'MOU EL CISTELL A L’ESQUERRA.':'MOU EL CISTELL A LA DRETA.'):y<m.basket.y?'PUJA EL CISTELL.':'BAIXA EL CISTELL.',
    'basket',abs(x-m.basket.x)>8?(left?PI:.001):y<m.basket.y?-PI/2:PI/2,64);return
   }
  }
 }
 say('CANVIA LA INCLINACIÓ DE LA FULLA.',leaf,null,64)
}
function zoom(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else document.documentElement.requestFullscreen().catch(()=>{$('homeFull').hidden=true})
}
if(hosted||!document.fullscreenEnabled)$('homeFull').hidden=true;
for(const [id,f] of Object.entries({start:play,stop:reset,tools:tray,undo,slower:changeSlow,shelf:gallery,back:home,settings:settings,mat:()=>materials(null),hint:()=>{showHint();const p=hint&&coordsForHint(hint);if(p)goTo(p,max(cam.z,1))},
 save:keep,close:hideModal,shut:tray,sound:()=>{sound=!sound;Sons.enable(sound);signal('so',sound);if(sound){Sons.open();Sons.fx('pick')}sync()}}))$(id).onclick=()=>{if(!held)f()};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopGestures();if(workspace)draft();if(mode==='go'){mode='pause';sync()}Sons.pause(true)}
 else{clock=performance.now();Sons.pause(false);redrawing()}
});
document.addEventListener('keydown',e=>{
 if(activeOriginal||hub&&$('shade').hidden)return;
 if(e.key==='Escape'){if(!$('shade').hidden)hideModal();else if(q){edit();sync()}else{cancel();clearPick();sync()}}
 if(e.key===' '&&!e.repeat&&$('shade').hidden&&!held&&connection==null&&document.activeElement?.tagName!=='BUTTON'&&!pending){e.preventDefault();play()}
});

/* sizes.js */
function largeBlank(){
 const v=blank();v.width=2560;v.height=1080;v.source.sz=v.ballSize=v.defaultSize=.75;return v
}
const defaultSize=()=>m.defaultSize||marbleSize(m);
function newPart(k,x,y){
 const p=piece(k,x,y);p.sz=defaultSize();
 if(isTrack(p))p.w*=p.sz;return p
}
function sizePicker(container,selected,drawItem,select){
 const row=makeEl('sizing',container);
 sizes.forEach((s,j)=>{
  let el=btn(sizeNames[j],'',()=>select(s),'card');
  el.prepend(layer(170,110,()=>drawItem(s)));
  el.classList.toggle('chosen',s===selected);el.setAttribute('aria-pressed',String(s===selected));el.dataset.size=s;
  row.append(el)
 })
}
function resizePart(i){
 const p=i==='source'?m.source:m.items[i];if(!p)return;
 const d=modal(i==='source'?'MIDA DE LA SORTIDA':'MIDA DE LA PEÇA');
 sizePicker(d,sizeOf(p),s=>{
   if(i==='source'){
     at(5,14,0,()=>runway({x:0,y:0,u:208,v:105}),.73*s)
   }else{
    const factor=p.k==='loop'?.38:isTrack(p)?.57:.61;
    at(85,p.k==='loop'?55+s*38:57,0,()=>drawing(piece(p.k),-1,true),s*factor)
   }
 },s=>{
   const prev=clone(m),ratio=s/sizeOf(p);
   if(isTrack(p)){
    const ends=points(i),ports=[P(m.source.u,m.source.v),...m.items.filter(v=>v!==p&&isTrack(v)).flatMap(v=>[world(v,-v.w/2),world(v,v.w/2)])];
    const end=ends.findIndex(x=>ports.some(v=>dist(x,v)<2));
    p.w*=ratio;if(end>=0){p.x=ends[end].x+(p.x-ends[end].x)*ratio;p.y=ends[end].y+(p.y-ends[end].y)*ratio}
   }
   p.sz=s;
   if((p.k==='loop'||s>sizeOf(i==='source'?prev.source:prev.items[i]))&&!allow(p,i)){
    m=prev;hideModal();clearPick();notice='FES UN POC MÉS DE LLOC.';sync();return
   }
   hideModal();commit(prev);Sons.fx('wood');sync()
 });
 makeEl('legend',d,'LA CANICA TÉ LA SEVA PRÒPIA MIDA.')
}
function chooseDefault(trayOpen=false){
 const d=modal('MIDA DE LES PECES NOVES');
 sizePicker(d,defaultSize(),s=>at(85,51,0,()=>drawing(piece('rail'),-1,true),.78*s),s=>{
   let prev=clone(m);m.defaultSize=s;commit(prev);hideModal();
   if(trayOpen){$('tray').hidden=false;drawDrawer();sync()}else settings()
 });
 makeEl('legend',d,'LES PECES QUE JA HI HA QUEDARAN IGUAL.')
}
function materials(i){
 if(q)edit();
 let mat=i==null?m.mat:m.items[i].mat,sz=i==null?marbleSize(m):sizeOf(m.items[i]);
 const apply=()=>{
   const before=clone(m);
   if(i==null){m.mat=mat;m.ballSize=sz}
   else {
    const p=m.items[i];p.mat=mat;p.sz=sz;
    if(sz>sizeOf(before.items[i])&&!allow(p,i)){
     m=before;hideModal();clearPick();notice='FES UN POC MÉS DE LLOC.';sync();return
    }
   }
   hideModal();clearPick();commit(before);Sons.fx('pick');
   notice=i==null&&22*sz>28*sizeOf(m.source)?'LA CANICA ÉS MASSA GROSSA PER SORTIR.':['RODA PEL CAMÍ.','BOTA MOLT ALT!','L’IMANT L’ATREU.','EL VENT L’EMPENY.','ENCÉN ELS FANALS DE PROP.'][mat];sync()
 };
 function drawChoices(){
  const box=modal('TRIA UNA CANICA'),row=makeEl('cards mat',box);
  solids.forEach(({name},j)=>{
   const b=btn(name,'',()=>{mat=j;drawChoices()},'card');
   b.prepend(matImage(j));b.classList.toggle('chosen',mat===j);b.setAttribute('aria-pressed',String(mat===j));row.append(b)
  });
  makeEl('legend',box,'DE QUINA MIDA LA VOLS?');
  sizePicker(box,sz,s=>at(85,55,0,()=>bead(0,0,0,mat),s*2),s=>{sz=s;drawChoices()});
  lineBtns(box,[['FET','yes',apply,'main']])
 }
 drawChoices()
}
function settings(){
 if(q)edit();clearPick();sync();
 let w=extent(),h=tall();
 const d=modal('LA MEVA TAULA');
 const addRow=(lbl,opts,pick,go)=>{
   const a=makeEl('dimrow',d);makeEl('dimlabel',a,lbl);
   opts.forEach(([v,s])=>{
    let b=btn(s,'',()=>{go(v);for(const n of a.querySelectorAll('button')){n.classList.toggle('dimsel',n===b);n.setAttribute('aria-pressed',String(n===b))}},'dim');
    b.classList.toggle('dimsel',pick===v);b.setAttribute('aria-pressed',String(pick===v));a.append(b)
   })
 };
 addRow('LLARGÀRIA',[[1280,'1×'],[1920,'1½×'],[2560,'2×'],[3840,'3×'],[5120,'4×']],w,j=>w=j);
 addRow('ALÇÀRIA',[[720,'1×'],[1080,'1½×'],[1440,'2×']],h,j=>h=j);
 const note=makeEl('legend',d,'ARROSSEGA EL FONS O TOCA EL MAPA PER MOURE’T.');
 const apply=()=>{
  const prev=clone(m);
  const parts=[m.source,...m.items];
  if((w<extent()||h<tall())&&parts.some(p=>samples(p).some(a=>a.x+a.r>w-1||a.y+a.r>h-120))){
   note.textContent='HI HA PECES A FORA. TRIA UNA TAULA MÉS GROSSA.';return
  }
  hideModal();m.width=w;m.height=h;
  if(w!==prev.width||h!==(prev.height||720)){priorCam=allowedCam(cam);setCam(centreCam(m));commit(prev)}
  sync()
 };
 lineBtns(d,[['PAISATGE','sun',()=>landscapes(),'secondary'],['PECES NOVES','size',()=>chooseDefault(),'secondary'],['COM ES FA?','info',help,'secondary']]);
 const buttons=lineBtns(d,[['FET','yes',apply,'main']]);
 if(m.n&&m.idea==null)buttons.prepend(btn('CIRCUIT ORIGINAL','play',()=>adventure(m.n,m.snapshot||picked(m.n),true),'secondary'));
 if(document.fullscreenEnabled)buttons.append(btn('PANTALLA COMPLETA','full',zoom))
}
function prepConnection(i){
 clearPick();connection=i;
 if(isWide()&&!atFit()){priorCam={...cam};setCam(centreCam(m))}
 sync()
}

/* modes.js */
function boardName(v){
 return v.idea!=null&&ideaNames[v.idea]||names[v.n-1]||'TAULA LLIURE'
}
function freshBoard(v){
 if(v.idea!=null)return idea(v.idea);
 if(v.challenge)return unfinished(v.n);
 if(v.n)return plan(v.n,v.snapshot);
 const z=largeBlank();z.width=v.width;z.height=v.height||720;z.defaultSize=v.defaultSize||.75;z.ballSize=z.source.sz=z.defaultSize;z.bg=v.bg;return z
}
function matImage(i){return layer(60,60,()=>bead(30,30,0,i))}
function makeEl(cls,parent,txt='',tag='div'){
 const node=document.createElement(tag);node.className=cls;node.textContent=txt;
 if(parent)parent.append(node);return node
}
function lineBtns(parent,items,cls='group'){
 const r=makeEl(cls,parent);
 for(const args of items)r.append(btn(...args));
 return r
}
function drawDrawer(){
 const sizeButton=$('defaultSize');sizeButton.dataset.sz=defaultSize();
 sizeButton.onclick=()=>chooseDefault(true);
 const nav=$('calaixos'),d=$('choices'),keys=Object.keys(boxes[drawer]),count=Math.ceil(keys.length/6);
 nav.replaceChildren();d.replaceChildren();
 ['CAMINS','ENGINYS','SORPRESES'].forEach((name,j)=>{
  const b=btn(name,'',()=>{drawer=j;drawerPage=0;drawDrawer()},'tab');
  if(j===drawer)b.classList.add('act');nav.append(b)
 });
 for(const k of keys.slice(6*drawerPage,6*drawerPage+6)){
  const el=btn(forms[k],'',()=>choose(k),'option');el.dataset.k=k;
  const size=k==='loop'?.28:isTrack({k})?.53:k==='wheel'?.36:k==='leaf'?.54:['water','lift','linkbasket'].includes(k)?.37:Surprise.types[k]?.46:k==='extra'?1.1:k==='cup'?.76:.6;
  el.prepend(layer(128,80,()=>{
   at(64,40+({loop:28,leaf:-12,cup:-13,up:9,scoop:-10,rabbit:5,rail:0}[k]||0),0,()=>drawing(piece(k),-1,true),size)
  }));
  bindPiece(el);d.append(el)
 }
 for(const [id,delta] of [['prv',-1],['nxt',1]]){
  const b=$(id);b.disabled=count<2;b.onclick=()=>{drawerPage=(drawerPage+delta+count)%count;drawDrawer()}
 }
}
function connect(a,b){
 const prev=clone(m),j=m.links.findIndex(([u,v])=>a===u&&b===v);
 if(j>=0)m.links.splice(j,1);else m.links.push([a,b]);
 clearPick();commit(prev);if(priorCam&&atFit()){setCam(priorCam);priorCam=null}notice=j<0?'JA ESTAN LLIGATS!':'HEM LLEVAT LA CORDA.';Sons.fx('rope');sync()
}
function actionsFor(t,p,i){
 const k=p.k,addAction=(ico,label,fn)=>t.appendChild(btn(label,ico,fn));
 function mutate(change,desc='',check=false){
  const prev=clone(m);change();
  if(check&&!allow(p,i)){m=prev;Sons.fx('latch');notice='FES UN POC DE LLOC.';focus=null}
  else {commit(prev);Sons.fx('wood');if(desc){notice=desc;focus=null}}
  sync()
 }
 const trackPiece=isTrack(p);
 addAction('size','MIDA DE LA PEÇA',()=>resizePart(i));
 if(trackPiece||['leaf','drum','beam','mirror','fan','spring','portal','switch','lever'].includes(k)){
  const stepSize=trackPiece?.14:k==='leaf'?.06:k==='mirror'?.10:k==='drum'||k==='lever'?.12:PI/12;
  for(let n of [-1,1]){const turn=addAction(n<0?'left':'right',n<0?'GIRA A L’ESQUERRA':'GIRA A LA DRETA',()=>mutate(()=>{
    let a=(p.a||0)+stepSize*n;
    if(k==='loop')return turnBend(p,a);
    p.a=trackPiece||['leaf','drum','lever'].includes(k)?clamp(a,-1.12,1.12):Math.atan2(sin(a),cos(a))
  },'',true));
   if(k==='mirror'&&m.idea===7&&i===4&&m.items[3]?.k==='beam'){
    const parts=m.items.map((v,id)=>({...v,id}));
    parts[i].a+=stepSize*n;
    if(rayPath(parts,parts[3]).ids.some(id=>['star','lantern'].includes(m.items[id].k)))turn.classList.add('aimMirror')
   }
  }
 }
 if(trackPiece&&k!=='loop'){
  for(const n of [-1,1])addAction(n<0?'minus':'plus',n<0?'ESCURÇA':'ALLARGA',()=>mutate(()=>{p.w=clamp(p.w+24*sizeOf(p),(p.k==='rail'?100:168)*sizeOf(p),460*sizeOf(p))},'',true));
  addAction('play','PROVA AQUEST TRAM',()=>tryIt(i))
 }
 if(k==='extra'){
  addAction('orb','TRIA LA CANICA',()=>materials(i)).replaceChildren(matImage(p.mat));
 }
 const flip=['SORTIDA A LA DRETA','SORTIDA A L’ESQUERRA'];
 const toggle={wheel:flip,lift:flip,water:flip,gate:['BARRERA TANCADA','BARRERA OBERTA'],switch:['CAP AMUNT','CAP AVALL'],fan:['VENT SUAU','VENT FORT'],spring:['IMPULS SUAU','IMPULS FORT'],timer:['ESPERA UN POC','ESPERA MÉS'],magnet:['IMANT SUAU','IMANT FORT'],brake:['FRENA UN POC','FRENA MÉS'],leaf:['BOT PETIT','BOT GRAN'],extra:['CAU TOTA SOLA.','ESPERA UN COP.']};
 if((toggle[k]&&!(k==='extra'&&m.links.some(l=>l[1]===i)))||p.surprise){
  const b=addAction('swap',toggle[k]?toggle[k][p.v?0:1]:'GIRA LA FIGURA',()=>mutate(()=>p.v=p.v?0:1,toggle[k]?.[p.v?0:1]||''));b.setAttribute('aria-pressed',String(!!p.v));
  if(k==='switch'&&m.idea===5){b.className='main fork';cap(b,'swap',b.title)}
 }
 addAction('link','LLIGA AMB UNA ALTRA PEÇA',()=>prepConnection(i));
 addAction('trash','LLEVA LA PEÇA',()=>{
   const before=clone(m);m.items.splice(i,1);
   const shift=u=>u>i?u-1:u;m.links=m.links.filter(l=>!l.includes(i)).map(l=>l.map(shift));
   if(m.goal===i){delete m.goal;delete m.prompt;delete m.challenge}else if(m.goal!=null)m.goal=shift(m.goal);
   clearPick();commit(before);sync()
 })
}
function showPage(title,count,page,render,again){
 const box=modal(title),row=makeEl('cards six',box);
 const pages=Math.max(1,Math.ceil(count/6));page=clamp(page,0,pages-1);
 for(let idx=6*page;idx<min(count,6*page+6);idx++)render(row,idx);
 if(pages>1){
  const group=makeEl('group',box);
  const a=btn('ANTERIOR','back',()=>again(page-1)),b=btn('SEGÜENT','east',()=>again(page+1));
  a.disabled=!page;b.disabled=page+1>=pages;
  group.append(a);
  for(let j=0;j<pages;j++){
   if(pages>9&&abs(j-page)>3&&j&&j<pages-1)continue;
   const dot=btn('PÀGINA '+(j+1),'',()=>again(j),'dot');dot.textContent='';dot.classList.toggle('here',j===page);group.append(dot)
  }
  group.append(b)
 }
 return box
}
const thumb=n=>art('menu-'+String(n).padStart(2,'0'));
function tile(row,label,fn,n,board){
 const b=btn(label,'',fn,'card');row.append(b);
 if(n)b.dataset.n=n;
 const img=new Image();img.alt='';b.prepend(img);
 if(board){
   const image=art(worlds[board.bg]);
   const apply=()=>{if(b.isConnected)img.src=preview(board)};
   image.naturalWidth?apply():image.decode().then(apply).catch(()=>{})
 }else img.src=thumb(n).src;
 return b
}
const cfgMem=new Map(entry?.attempts||[]);
if(entry?.last?.n<=12&&!cfgMem.has(entry.last.n)&&!read(baseKey+'origin-'+entry.last.n))
 cfgMem.set(entry.last.n,entry.last.cfg);
function picked(n){
 if(!cfgMem.has(n))try{
  const c=JSON.parse(read(baseKey+'origin-'+n)),pos=v=>Number.isInteger(v)&&v>=0&&v<=2;
  const ok=n<=12 ? parent.layout?.(n,c) : n===13 ? pos(c?.height)&&[null,'straight','curve'].includes(c.piece) :
    n===24 ? [c?.height,c?.wedge,c?.rope].every(pos) :
    Array.isArray(c?.v)&&c.v.length>=3&&c.v.length<=8&&c.v.every(x=>Number.isInteger(x)&&x>=0&&x<=1000);
  if(ok)cfgMem.set(n,c)
 }catch{}
 return cfgMem.get(n)||null
}
function record(n,cfg){
 if(!cfg)return;cfgMem.set(n,clone(cfg));
 try{localStorage.setItem(baseKey+'origin-'+n,JSON.stringify(cfg));localStorage.setItem(baseKey+'recent',n)}catch{}
}
let originalBack;
function leaveOriginal(){
 activeOriginal=0;Originals.close($('copy'));$('theOriginal').hidden=true;
 $('home').hidden=!hub;sync()
}
function adventure(n,cfg=null,fromEditor=false){
 hideModal();stopAudio();activeOriginal=n;$('home').hidden=true;
 $('theOriginal').hidden=false;$('take').disabled=true;
 originalBack=()=>{leaveOriginal();if(!fromEditor)transform(Math.floor((n-1)/6))};
 Originals.open($('copy'),n,cfg,sound,
  v=>{record(n,v);$('take').disabled=false},
  (action,v)=>{
    record(n,v);
    if(action==='seguent'&&n<24){adventure(n+1,picked(n+1),fromEditor);return}
    originalBack()
  },v=>{sound=!!v;Sons.enable(sound);signal('so',sound);syncAudio()});
}
function transform(page=0){
 showPage('TRANSFORMA UN CIRCUIT',24,page,(row,j)=>{
  const n=j+1;
  tile(row,names[j],()=>{
    const d=modal(names[j]),im=new Image();im.className='choice-preview';im.alt='';im.src=thumb(n).src;d.append(im);
    lineBtns(d,[['TORNAR','back',()=>transform(page),'secondary'],['JUGA-HI','play',()=>adventure(n,picked(n)),'secondary'],['TRANSFORMA','tools',()=>newTable(plan(n,picked(n))),'main']]);
    if(picked(n))makeEl('legend',d,'HEM DESAT EL DARRER INTENT.')
    else makeEl('legend',d,'JUGA-HI O CREA UNA VERSIÓ TEVA AMB PECES MÒBILS.')
  },n)
 },transform)
}
function finishPage(page=0){
 showPage('ACABA LA MÀQUINA',retos.length,page,(row,j)=>{
  const n=retos[j],z=unfinished(n);tile(row,z.prompt||names[n-1],()=>newTable(z),n,z)
 },finishPage)
}
function ideasPage(){
 const d=showPage('IDEES',6,0,(row,i)=>{
  const z=idea(i);tile(row,i===5?'LES TRES VOLTES':ideaNames[i],()=>i===5?voltesPage():newTable(z),z.n,z)
 },ideasPage);

}
function gallery(page=0){
 const pairs=saved();
 if(!pairs.length){
  const d=modal('ELS MEUS INVENTS');makeEl('legend',d,'TOCA DESA I VEURÀS EL TEU INVENT AQUÍ.');
  lineBtns(d,[['TORNAR','back',hideModal,'secondary'],['TAULA BUIDA','plus',()=>newTable(),'main']]);return
 }
 showPage('ELS MEUS INVENTS',pairs.length,page,(row,j)=>{
  const [key,v]=pairs[j];tile(row,boardName(v),()=>{
   const d=modal(boardName(v)),im=new Image();im.className='choice-preview';im.alt='';im.src=preview(v);d.append(im);
   const group=lineBtns(d,[['TORNAR','back',()=>gallery(page),'secondary'],['OBRE','play',()=>newTable(v,false,readView(key)),'main']]);
   if(key.startsWith(albumKey))group.append(btn('LLEVA AQUEST INVENT','trash',()=>ask('VOLS LLEVAR AQUEST INVENT?',()=>{delete session[key];try{localStorage.removeItem(key)}catch{}gallery(page)},'SÍ')))
  },null,v)
 },gallery)
}
function landscapes(page=0){
 showPage('TRIA UN PAISATGE',worlds.length,page,(r,j)=>{
  let b=btn(j?names[j+5]:'EL RIU','',()=>{let before=clone(m);m.bg=j;commit(before);hideModal();sync()},'card');
  let im=new Image();im.src=art(worlds[j]).src;im.alt='';b.prepend(im);r.append(b)
 },landscapes)
}
function help(){
 const d=modal('COM ES FA?');
 const helpItems=[['tools','TRIA UNA PEÇA I TOCA ON LA VOLS.'],['size','TOCA LA PEÇA I TRIA LA MIDA.'],['link','TOCA LA CADENA I DESPRÉS UNA ALTRA PEÇA.'],['orb','TOCA LA CANICA DE DALT PER CANVIAR LA MIDA.'],['play','TOCA LA CANICA PER FER LA PROVA.'],['fit','ARROSSEGA EL FONS O TOCA EL MAPA.']];
 for(const [icon,str] of helpItems){const a=makeEl('helpText',d);a.innerHTML=svg(icon)+str}
 lineBtns(d,[['TORNAR','back',settings,'secondary'],['FET','yes',hideModal,'main']])
}
// Si hi ha canvis, només obrim la taula nova després de comprovar la còpia.
function newTable(next=largeBlank(),keepHistory=false,view=null){
 const here=keyOf(m);
 const changed=workspace&&here!==keyOf(next)&&here!==keyOf(m.idea!=null||m.n?freshBoard(m):largeBlank());
 function open(){
  // No canviam ni l'historial ni la vista fins a confirmar també el relleu de l'esborrany.
  if(changed&&!persistBoard(draftKey,next,view||(next.idea>=5?centreCam(next):{x:0,y:0,z:1}))){
   draft();
   const d=modal('LA TAULA CONTINUA OBERTA.');
   makeEl('legend',d,'NO S’HA POGUT CANVIAR LA TAULA.');
   lineBtns(d,[['TORNAR','back',hideModal,'secondary'],['TORNA-HO A PROVAR','save',()=>newTable(next,keepHistory,view),'main']]);return
  }
  const prev=clone(m);stopGestures();edit(false);drawer=0;drawerPage=0;
  hideModal();hub=false;$('home').hidden=true;m=clone(next);initCam();if(view)setCam(view);workspace=true;boardSaved=false;
  if(!keepHistory)history=[];else history.push(prev);
  if(changed)draftWarn=false;else draft();
  art(worlds[m.bg]);sync()
 }
 let protect=changed;
 if(changed)try{protect=!archived(here)}catch{}
 if(!protect)return keepHistory?ask('VOLS TORNAR A COMENÇAR?',open,'SÍ'):open();
 const d=modal('DESAM EL TEU CIRCUIT?'),pic=new Image();
 pic.className='choice-preview';pic.alt='';pic.src=preview(m);d.append(pic);
 const info=makeEl('legend',d,'EL TROBARÀS A «ELS MEUS INVENTS».');
 lineBtns(d,[['TORNAR','back',hideModal,'secondary'],['DESA I CONTINUA','save',()=>{
   if(!saveCopy()){
    info.textContent='NO S’HA POGUT DESAR. LA TAULA CONTINUA OBERTA.';return
   }
   Sons.fx('crystal');open()
 },'main']])
}
function syncAudio(){
 const el=$('homeAudio');cap(el,sound?'sound':'off');el.setAttribute('aria-label',sound?'LLEVA EL SO':'ACTIVA EL SO')
}
function home(){
 stopGestures();edit(false);hideModal();hub=true;$('home').hidden=false;
 cap($('continue'),'play',workspace?'CONTINUA':'LES TRES VOLTES');
 $('tours').hidden=!workspace;
 if(workspace){
  draft();const pic=new Image();pic.alt='';pic.src=preview(m);pic.className='resumeThumb';$('continue').prepend(pic);
 }
 syncAudio();sync()
}
function initHome(){
 $('home').style.backgroundImage='url("'+A.cover.src+'")';
 $('mascotL').src=A['01-tinet'].src;$('mascotR').src=A['01-meli'].src;
 const poster=(n,bg,fn)=>$(n).append(layer(300,187,()=>{draw(bg,0,0,300,187);fn()}));
 poster('one','l-invent',()=>{
   // La miniatura només mostra la sortida que hi ha a la taula buida.
   at(-34,-33,0,()=>{const s=largeBlank().source;plate(s);const p=route(s,s.f);bead(p.x,p.y)},.55)
 });
 poster('two','20-fons',()=>{
   at(152,117,0,()=>Surprise.draw(c,A,piece('rabbit'),2,1.8,false),1.56);star(65,61,14);star(223,63,10)
 });
 poster('three','l-invent',()=>{
  at(163,110,0,()=>Engines.draw(c,A,piece('wheel'),1,.28,.16,false),1.09);
  at(81,68,0,()=>bead(0,0),1.06);at(241,158,0,()=>bead(0,0,0,4),1.02)
 });
 $('blank').onclick=$('emptyTable').onclick=()=>newTable();$('finish').onclick=()=>finishPage();$('transform').onclick=()=>transform();
 $('ideas').onclick=ideasPage;$('homeFull').onclick=zoom;
 $('homeAudio').onclick=()=>{$('sound').click();syncAudio()};
 const tours=btn('LES TRES VOLTES','play',voltesPage,'main');tours.id='tours';
 $('homeBtns').insertBefore(tours,$('ideas'));
 $('continue').onclick=()=>{if(!workspace)voltesPage();else{hub=false;$('home').hidden=true;sync()}};
 $('leaveOriginal').onclick=()=>originalBack();
 $('take').onclick=()=>{
  const n=activeOriginal;if(!n)return;
  const cfg=$('copy').contentWindow.tallerConfig?.()||picked(n);
  record(n,cfg);leaveOriginal();newTable(plan(n,cfg))
 };
 hookCamera();
}
let lastDraft;
const storedDraft=initialDraft(),startedWith=storedDraft||decoded(read(previousDraft));m=startedWith||blank();workspace=!!startedWith;
if(workspace)art(worlds[m.bg]);
$('leaveTaller').onclick=()=>{
 stopAudio();Sons.pause(true);
 if(hosted)signal('menu');else location.replace('../index.html?menu=1&v=caniquesv2-taller01')
};
let legacy=!!entry?.last;
try{for(let i=0;!legacy&&i<localStorage.length;i++)legacy=localStorage.key(i)?.startsWith('nostre-caniques-invent-v1-')}catch{}
$('legacy').hidden=!hosted||!legacy;
let parkedForLegacy=false;
$('legacy').onclick=()=>{
 if(!hub||parkedForLegacy)return;
 parkedForLegacy=true;stopAudio();Sons.pause(true);signal('antics')
};
window.resumeWorkshop=()=>{parkedForLegacy=false;Sons.pause(document.hidden);redrawing()};
addEventListener('pagehide',()=>{stopGestures();Sons.pause(true)});
initHome();initCam();const savedCam=readView(storedDraft?draftKey:previousDraft);if(workspace&&savedCam)setCam(savedCam);home();
// Un retorn des del teatre no ha d'esborrar la taula que ja estava en curs.
if([12,18,24].includes(entry?.fromGame)){
 const n=entry.fromGame;
 if(!workspace)newTable(plan(n,picked(n)));
 else{
  const area=modal(names[n-1]);
  lineBtns(area,[['TORNAR','back',hideModal,'secondary'],['TRANSFORMA','tools',()=>newTable(plan(n,picked(n))),'main']]);
 }
}
$('loading').hidden=true;requestAnimationFrame(frame);signal('a_punt');

})().catch(err=>{console.error(err);
 if(parent!==window)parent.postMessage({joc:'caniques',action:'error'},location.origin);
 document.getElementById('loading').textContent='TORNA A OBRIR EL TALLER.'});
