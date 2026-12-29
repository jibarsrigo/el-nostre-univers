if(!Circuit.copia){
/* EL CORREU DEL BOSC. Coordenades del centre de la canica a 1280 × 720.
 * track(h) i piece(key) són els mateixos punts que empra la rodadura.
 * shot(h,key) retorna un viatge immutable en el temps. Per mostrar-lo,
 * sample(segons) dóna x, y, vx, vy, angle en radians i air.
 * h = 0,1,2 de baix a dalt. key = 'straight', 'curve' o null.
 * duration acaba al receptor, a l'aigua o a la branca. En aquest darrer
 * cas postLong(t) continua fins al carro durant postTime segons.
 */
(() => {
  'use strict';
  const R = 22, G = 720, pas = 1/240, pendent = Math.tan(Math.PI/6);
  // En recórrer menys fusta també canvia el fregament. L'ajust de les
  // dues osques inferiors preserva l'impuls de la primera maqueta.
  const heights = Object.freeze([313.888,238.426,109]);
  const voraEsq = {x:748,y:590,r:5}, voraDreta = {x:868,y:590,r:5};
  const timbre = {x:910,y:575,r:15}, gla = {x:1075,y:540,r:14};
  const aigua = 626 - R;

  function punts(n,fn) {
    return Array.from({length:n+1},(_,i)=>fn(i/n));
  }
  // Una sola rampa. Cada llançament recorre un sufix exacte de la mateixa via.
  const inside = 58;
  function onSlope(y) {
    const t=1-Math.sqrt((408-y)/(408-heights[2]));
    return {x:112+138*t+108*t*t,y};
  }
  const starts=Object.freeze(heights.map(y=>Object.freeze(onSlope(y))));
  const slope=[], offsets=[];
  for(let h=2;h>=0;h--){
    offsets[h]=slope.length;
    const a=heights[h],b=heights[h-1]??408;
    const t0=1-Math.sqrt((408-a)/299),t1=1-Math.sqrt((408-b)/299);
    const n=Math.ceil((t1-t0)*320);
    slope.push(starts[h]);
    for(let i=1;i<n;i++){
      const t=t0+(t1-t0)*i/n;
      slope.push(Object.freeze({x:112+138*t+108*t*t,y:408-299*(1-t)**2}));
    }
  }
  slope.push(Object.freeze({x:358,y:408}));Object.freeze(slope);
  function track(h) {
    if(!Number.isInteger(h)||h<0||h>2) throw new RangeError('Altura no vàlida');
    return slope.slice(offsets[h]);
  }
  function piece(key) {
    if (key == null) return [];
    if (key !== 'straight' && key !== 'curve') throw new RangeError('Tram no vàlid');
    // La tangent inicial és horitzontal. La de sortida és de 0° o de 30°.
    return punts(118,t=>({x:358+177*t,
      y:key === 'curve' ? 408+177*t*t*(1-t)*(pendent+1.6*(1-t)) : 408}));
  }
  function rodola(points) {
    // Conservació de l'energia de l'esfera massissa, inclosa la rotació.
    // La resistència resta energia segons la longitud recorreguda.
    const path = [{...points[0],s:0,t:0,v:0}];
    for (let i=1;i<points.length;i++) {
      const {x,y} = points[i], a = path[i-1];
      const ds = Math.hypot(x-a.x,y-a.y);
      const v = Math.sqrt(a.v*a.v + 2*(G*5/7*(y-a.y)-6*ds));
      if (!(v>0)) throw new RangeError('Via sense prou pendent');
      path.push({x,y,v,s:a.s+ds,t:a.t+2*ds/(a.v+v)});
    }
    return path;
  }
  function alCanal(path,t) {
    let i=0, j=path.length-1;
    while (j>i+1) {
      const m = (i+j)>>1;
      if (path[m].t <= t) i=m; else j=m;
    }
    const a=path[i], b=path[j], dt=t-a.t, v=a.v+(b.v-a.v)*dt/(b.t-a.t);
    const ds=(a.v+v)*dt/2, ux=(b.x-a.x)/(b.s-a.s), uy=(b.y-a.y)/(b.s-a.s);
    return {x:a.x+ux*ds, y:a.y+uy*ds, vx:v*ux, vy:v*uy,
      angle:(a.s+ds)/R, air:false};
  }
  // Trajectòria lliure, també després d'un xoc. L'esfera conserva el gir.
  function vola(p,t) {
    return {x:p.x+p.vx*t, y:p.y+p.vy*t+G*t*t/2,
      vx:p.vx, vy:p.vy+G*t, angle:p.angle+p.omega*t, air:true};
  }
  function distancia(b,c) {
    return Math.hypot(b.x-c.x,b.y-c.y)-c.r-R;
  }
  function primerContacte(p) {
    // Passos fixos. Delimitam l'instant exacte dins el primer pas de contacte
    // per evitar que el refresc de la pantalla decideixi l'aterratge.
    let a=vola(p,0);
    for (let i=1;i<=pas**-1*3;i++) {
      const t=i*pas, b=vola(p,t);
      let first=null;
      function impacte(d,tipus,obstacle) {
        let lo=(i-1)*pas, hi=t;
        for (let k=0;k<32;k++) {
          const m=(lo+hi)/2;
          if (d(vola(p,m))>0) lo=m; else hi=m;
        }
        const q=vola(p,hi);
        if (tipus==='basket' && (q.x<voraEsq.x+R+voraEsq.r ||
                                  q.x>voraDreta.x-R-voraDreta.r)) return;
        if (!first || hi<first.dt) first={dt:hi,q,tipus,obstacle};
      }
      for (const c of [voraEsq,voraDreta,timbre,gla]) {
        if (distancia(b,c)<=0 && distancia(a,c)>0) {
          impacte(u=>distancia(u,c),c===timbre?'bell':c===gla?'long':'rim',c);
        }
      }
      if (a.y<voraEsq.y && b.y>=voraEsq.y) impacte(u=>voraEsq.y-u.y,'basket');
      if (a.y<aigua && b.y>=aigua) impacte(u=>aigua-u.y,'water');
      if (first) return first;
      a=b;
    }
    throw new Error('Canica fora del tauler');
  }
  function shot(h,key) {
    const path=rodola(track(h).concat(piece(key).slice(1)));
    const e=path[path.length-1], alpha=key==='curve'?-Math.PI/6:0;
    const launchTime=e.t, segments=[], bounces=[];
    let p={x:e.x,y:e.y,t:e.t,vx:e.v*Math.cos(alpha),vy:e.v*Math.sin(alpha),
      angle:e.s/R,omega:e.v/R};
    let kind,duration,landing;
    for (let i=0;i<5;i++) {
      segments.push(p);
      const {q,dt,tipus,obstacle:c}=primerContacte(p);
      duration=p.t+dt;
      if (tipus!=='rim') {
        landing={x:q.x,y:q.y};
        kind=tipus==='water'?(key==null?'gap':'short'):tipus;
        break;
      }
      // Llavis arrodonits. Només s'inverteix la component normal.
      const nx=(q.x-c.x)/(R+c.r), ny=(q.y-c.y)/(R+c.r);
      const impulse=1.33*(q.vx*nx+q.vy*ny);
      bounces.push({x:q.x,y:q.y,t:duration});
      p={...q,t:duration,omega:p.omega,vx:q.vx-impulse*nx,vy:q.vy-impulse*ny};
    }
    if (!landing) throw new Error('Massa rebots');
    function sample(t) {
      t=Math.max(0,Math.min(t,duration));
      if (t<launchTime) return alCanal(path,t);
      let i=segments.length-1;
      while (i && t<segments[i].t) i--;
      const start=segments[i];
      return vola(start,t-start.t);
    }
    const result={kind,launchTime,flightTime:duration-launchTime,duration,
      landing,bounces,sample,postTime:0};
    if (kind==='long') {
      // La branca es vincla i deixa passar la canica esmorteïda.
      const q=sample(duration);
      const post={...q,vx:.29*q.vx,vy:.29*q.vy,omega:p.omega*.55};
      const dt=(Math.sqrt(post.vy**2+2*G*(590-q.y))-post.vy)/G;
      result.postTime=dt;
      result.postLong=t=>vola(post,Math.max(0,Math.min(t,dt)));
    }
    return result;
  }
  globalThis.Fisica=Object.freeze({track,piece,shot,heights,starts,onSlope,inside,radius:R,gravity:G});
})();

(async function joc(){
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), A={}, F=Fisica, sfx=n=>Sons.fx(n);
const {PI,sin,cos,hypot,exp,min,max,abs}=Math, TAU=2*PI;
const clamp=(v,l=0,h=1)=>max(l,min(h,v)), ease=t=>(t=clamp(t),t*t*(3-2*t)), mix=(a,b,f)=>a+(b-a)*f;
const win=k=>k==='basket'||k==='bell', wet=k=>k==='gap'||k==='short';
const m={$:$('mission-text'),load:$('load')};
let now=0,phase='ready',height=0,piece='straight',shots=0,won=false,outcome=null,paused=false,sound=Circuit.so;
let dragging=null,selected=null,shot=null,start=0,last=null,hint=null,backPiece=null,move=null,fit=-10,reply=-1,ready=false,played=-1;
const notch=h=>F.starts[h], bank=p=>({x:p==='straight'?166:392,y:566});
const elapsed=()=>now-start, since=()=>shot?elapsed()-shot.duration:-100;
const goal='FES ARRIBAR LA CARTA!', texts={short:'XOF! PER POC!',gap:'XOF! HI FALTA UN TROS!',basket:'LA CARTA HA ARRIBAT!',bell:'LA CARTA HA ARRIBAT!',long:'UI! UNA GLA AL CARRO!'};
function msg(t){
  if(t===m.$.textContent)return;
  m.$.textContent=t;m.$.classList.toggle('compact',t.length>28);
}
function ui(){
 Circuit.final(won);
  $('hint').disabled=phase==='playing';$('retry').disabled=phase==='playing';
  $('hint').setAttribute('aria-pressed',!!hint);
  msg(hint?.text||(selected?'ON VA AQUESTA PEÇA?':reply>=0?(now-reply<1.52?'LA RESPOSTA JA VE!':'EN TINET TÉ LA RESPOSTA!'):outcome?texts[outcome]:goal));
}
function resetTrial(){
  shot=null;outcome=null;phase='ready';selected=null;won=false;hint=null;reply=-1;
  Sons.roll(0);ui();
}
function resetAll(){
  height=0;piece='straight';backPiece=null;shots=0;last=move=dragging=null;fit=-10;resetTrial();
}
function changeHeight(h,y=displayY()){
  const chosen=selected;
  if(h!==height){resetTrial();selected=chosen;ui();sfx('height')}
  move={t:now,from:y};height=h;
}
function displayY(){
  if(dragging?.active&&dragging.id==='ball')return clamp(dragging.y,F.heights[2],F.heights[0]);
  return move?mix(move.from,F.heights[height],ease((now-move.t)/.17)):F.heights[height];
}
function insert(p){
  backPiece=piece===p?null:piece;resetTrial();piece=p;fit=now;sfx(p?'wood':'pick');
}
function choose(p){
  if(piece===p){insert(null);return}
  const remove=selected===p;resetTrial();selected=remove?null:p;sfx('pick');ui();
}
function launch(){
  if(selected){hint={...slotPoint(),width:108,text:'TOCA EL FINAL DEL CARRIL.',step:2};sfx('hint');ui();return}
  resetTrial();shot=F.shot(height,piece);start=now;played=-1;move=null;
  phase='playing';shots++;ui();sfx('go');
}
function respond(){
  if(!won||reply>=0)return;
  reply=now;hint=null;sfx('paper');sfx('cart');ui();
}
function showHint(){
  if(phase==='playing')return;
  const point=hint?.step===1;
  if(hint&&hint.step===2)hint=null;
  else if(selected)hint={...slotPoint(),width:108,text:'TOCA EL FINAL DEL CARRIL.',step:2};
  else if(won)hint=reply<0?{x:988,y:202,text:'TOCA LA CARTA DE L’ESQUIROL.',step:2}:
     {...bank(piece==='curve'?'straight':'curve'),width:92,text:'I SI CANVIAM LA PEÇA?',step:2};
  else if(!point&&outcome)hint={...last.landing,text:outcome==='long'?'HA PASSAT DE LLARG!':outcome==='short'?'LI HA FALTAT UN POQUET!':'MIRA ON HA CAIGUT!',step:1};
  else if(!piece)hint={...bank('curve'),width:93,text:'PROVA UNA PEÇA DEL BANC.',step:2};
  else if(outcome==='short'||outcome==='long')hint={...notch(1),text:outcome==='long'?'BAIXA UN POC LA CANICA.':'PUJA UN POC LA CANICA.',step:2};
  else hint={...notch(height),text:'TOCA LA CANICA!',step:2};
  sfx('hint');ui();
}
function tick(){
  if(reply>=0&&now-reply>=1.52&&m.$.textContent==='LA RESPOSTA JA VE!')ui();
  if(phase!=='playing')return;
  const t=elapsed(),a=since(),k=shot.kind;
  function cross(when,n){if(played<when&&when<=t)sfx(n)}
  const after=(dt,n)=>cross(shot.duration+dt,n);
  const ball=shot.sample(t);
  Sons.roll(ball.air?0:hypot(ball.vx,ball.vy));
  cross(shot.launchTime,'lip');
  for(const b of shot.bounces)cross(b.t,'rim');
  if(played<shot.duration&&a>=0){
    last={...shot,at:now};
    sfx(wet(k)?'splash':k==='long'?'twig':k);
  }
  if(win(k)){after(.56,'unlock');after(.8,'cart');after(2.05,'paper')}
  if(k==='long')after(.40,'nut');
  if(k==='bell')after(.65,'splash');
  if(a>=(win(k)?3.56:k==='long'?1.26:1.04)){
    phase='result';outcome=k;won=win(k);ui();
  }
  played=t;
}
window.report=()=>({phase:!ready?'loading':phase,height,piece,outcome,shots,won,paused,sound,hint:hint?.step||0,
 selected,reply:reply<0?'none':now-reply<1.6?'returning':'delivered',
 landing:last?.landing||null,trace:!!(last&&now-last.at<5.4),time:now,elapsed:shot?elapsed():null,
 starts:F.starts,channelWidth:F.inside,diameter:2*F.radius,
 ball:shot&&phase==='playing'?shot.sample(elapsed()):F.onSlope(displayY())});
try {
  await Promise.all(Object.entries(FONTS).map(async([k,url])=>{const im=new Image();im.src=url;await im.decode();A[k]=im;}));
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
function bosc(n,x,y,w){crop('v-bosc',[(n%4)*280,Math.floor(n/4)*280,280,280],x,y,w)}
function part(a,x,y,w,h){crop('objectes',a,x,y,w,h)}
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
   oval(A.x,A.y,30,30,grad(c.createLinearGradient(81,109,142,109),['#b95e1c','#87370d','#541600','#411104']));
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
const mainLane=section(F.track(2),null);
const trackArt=layer(398,478,()=>channel(mainLane,null));
const exits={},slotOutline={};
for(const p of ['straight','curve']){
 const lane=section(F.piece(p),p);
 exits[p]=layer(278,168,()=>{c.translate(-326,-346);channel(lane,p)});
 slotOutline[p]=profile(lane,shell+2.5)
}
const pieceCenter=p=>p==='curve'?{x:455,y:422}:{x:446,y:408};
function exitArt(k,x,y,s=1){
 const q=pieceCenter(k);
 c.drawImage(exits[k],x+(326-q.x)*s,y+(346-q.y)*s,278*s,168*s)
}
const slotPoint=()=>pieceCenter(selected||piece);
function guide(){
 c.drawImage(trackArt,0,0,398,478);
 const moving=dragging?.active&&dragging.id==='ball';
 const y=displayY(),pos=F.onSlope(y);
 const previewKey=dragging?.active&&['straight','curve'].includes(dragging.id)?dragging.id:selected;
 if(piece)fade(previewKey?.1:dragging?.active&&dragging.id==='slot'?.22:1,()=>c.drawImage(exits[piece],326,346,278,168));
 if(!piece||previewKey){
  const key=previewKey||'straight';
  if(previewKey)fade(.55+.09*sin(now*5),()=>c.drawImage(exits[key],326,346,278,168));
  withC(()=>{
   c.setLineDash([9,7]);c.lineDashOffset=previewKey?-now*13:0;
   c.fillStyle=previewKey?'#fff79a22':'#17554d77';c.fill(slotOutline[key]);
   c.strokeStyle=previewKey?'#fffdd1':'#fff4c4';c.lineWidth=3.1;c.stroke(slotOutline[key])
  });
  if(previewKey){star(358,380,9+4*sin(now*4));star(key==='curve'?552:535,previewKey==='curve'?437:441,9-4*sin(now*4))}
 }
 if(fit>=0&&now-fit<.6)burst(358,408,(now-fit)/.6,.6);
 if(phase==='playing')return;
 // Els cèrcols són marques planes dins la canal. S'apaguen en llançar.
 F.starts.forEach((v,i)=>{
   const d=hypot(pos.x-v.x,pos.y-v.y);
   if(d<14)return;
   fade(clamp((d-14)/27),()=>withC(()=>{
    const near=moving&&closestH(pos)===i;
    const pulse=.5+.5*sin(now*2.8);
    oval(v.x,v.y,21,21,'#36180277',4);
    oval(v.x,v.y,21,21,near?'#fff8a4':'#fff9e3',2.9);
    oval(v.x,v.y,18,18,'#fff5cd20');
    glow(v.x,v.y,10,'#fff7de',.32+.25*pulse);
    oval(v.x,v.y,3.8,3.8,'#fffdec');
   }))
 });
 if(!moving&&!shots)light(pos.x,y,24,24,'#fff',.45+.32*cos(now*3.5));
 ball(pos.x,y,0,F.radius,true);
}


function bench(){
 withC(()=>{shadow(6,8);draw('05-estoig',39,505,485,122)});
 rod([[276,520],[276,613]],5);pin(276,522,5);pin(276,610,5);
 for(const p of ['straight','curve']){
  const {x,y}=bank(p),picked=selected===p,empty=piece===p,drag=dragging?.active&&dragging.id===p;
  if(picked)glow(x,y,108,'#ffde34',.59);
  if(empty){
   fade(.16,()=>exitArt(p,x,y,.81));
   const center=pieceCenter(p);
   at(x,y,0,()=>{
    c.translate(-center.x,-center.y);c.setLineDash([6,6]);
    c.strokeStyle='#ffdc8991';c.lineWidth=2;c.stroke(slotOutline[p])
   },.81);
  }else if(backPiece===p&&now-fit<.28){
   const f=ease((now-fit)/.28);
   const q=pieceCenter(p);exitArt(p,mix(q.x,x,f),mix(q.y,y,f)-14*sin(f*PI),1-.19*f)
  }else fade(drag?.25:1,()=>exitArt(p,x,y,picked?.87:.81));
 }
}


const poses=[[50,10,430,465],[545,10,430,465],[1000,0,532,478],[43,518,440,488],[514,518,475,489],[1060,518,445,489]];
function squirrel(i,x,y,h){
 const box=poses[i],w=box[2]/box[3]*h;
 crop('esquirol',box,x-w/2,y-h,w,h)
}
function letter(x,y,w,r=0){at(x,y,r,()=>bosc(0,-w/2,-w/2,w))}
const railY=x=>233+(x-396)*.051;
function waterRing(x,y,r,alpha=1){
 fade(alpha,()=>{oval(x,y,r,r*.18,'#11363450',3);oval(x,y-2,r,r*.18,'#ecfbcd99',1.8)})
}
function scenery(){
 draw('13-fons',0,0,1280,720);
 const g=grad(c.createLinearGradient(0,245,0,675),['#05495300','#00434f32','#00454e31','#073d480e']);c.fillStyle=g;c.fillRect(0,245,1280,485);
 for(const [x,y,w,h] of [[244,281,40,143],[364,279,42,172],[991,302,53,107],[1201,283,53,137],[300,429,32,112],[904,626,27,105]]){
  draw('02-pilar',x,y,w,h)
 }
 for(const [x,y,w] of [[264,424,56],[386,451,58],[1018,409,58],[1228,420,61]]){
  oval(x,y+3,w*.7,6,'#04343366'); waterRing(x,y,w*.55);waterRing(x+5,y+5,w,.56)
 }
 draw('herbes',1170,339,78);draw('nenufar',1183,396,67);
 draw('herbes',981,346,48);draw('nenufar',973,385,55);
 draw('flors',296,334,98);draw('herbes',373,331,43);
 draw('herbes',243,372,48);
 draw('02-moll',230,226,194,101);
 draw('02-moll',957,252,336,125);
 draw('flors',228,195,66);
 bosc(7,1105,79,187);
 draw('flors',1225,217,72);
 part([987,451,398,562],1093,157,79,112);
 withC(()=>{shadow(3,3);rod([[391,railY(391)],[994,railY(994)]],10)});
 pin(392,232,8);pin(985,263,7);
 // Politges subjectades al travesser.
 for(const [x,y] of [[748,333],[963,305]]){
  rod([[x,railY(x)+4],[x,y]],6);
  rod([[x-28,railY(x-28)+1],[x,railY(x)+3],[x+10,railY(x+10)+3]],8);
  pin(x-22,railY(x-22),5);pin(x+5,railY(x+5),5);
 }
 // Suports dels dos receptors
 draw('03-biga',855,627,119,23);
 draw('03-biga',988,621,226,23);
 draw('02-pilar',1022,642,25,72);draw('02-pilar',1155,641,25,64);
 draw('herbes',966,654,38);
 draw('nenufar',851,659,91);
 draw('flors',1176,570,131);
}
const bg=layer(1280,720,scenery);
function ambiance(){
 c.drawImage(bg,0,0,1280,720);
 for(let i=0;i<38;i++){
  const x=150+(i*137)%934+7*sin(now*.74+i),y=287+(i*61)%365;
  const z=sin(now*1.72+i*3.35);
  if(z>0){line('rgba(255,255,194,'+z*.41+')',1.5,[[x-z*10,y],[x+z*10,y]]);if(i%6===0)star(x,y,z*4)}
 }
 for(let i=0;i<13;i++){
  const x=202+(i*173)%870+13*cos(now*.5+i),y=120+(i*123)%228+24*sin(now*.64+i);
  glow(x,y,5,'#ffec86',.45+.34*cos(now*3+i));oval(x,y,1.3,1.3,'#ffffcd')
 }
}
function mail(k,a){
 const yes=win(k),del=yes?ease((a-.76)/1.27):0;
 const back=reply<0?0:ease((now-reply)/1.47);
 const prog=del*(1-back),cartX=mix(461,905,prog),cartY=railY(cartX);
 const undo=now-reply;
 const release=reply>=0?ease((undo-.68)/.25):yes?ease((a-.49)/.29)*(1-ease((a-1.42)/.26)):0;
 const tension=yes?ease(a/.25)*(1-ease((a-.93)/.52)):0;
 const pull=30*release,depth=k==='basket'?ease(a/.32)*27+5*sin(max(0,a)*15)*exp(-max(0,a)*3):0;
 const j=k==='bell'&&a>0?sin(a*39)*exp(-4*a):0;
 const ring=[545,282+pull];
 const cb=k==='basket'?tension:0,cl=k==='bell'?tension:0;
 const q1=[[...ring],[636,336+21*(1-cb),748,333],[748,590+depth]];
 const q2=[[...ring],[729,277+40*(1-cl),963,305],[963+22*(1-cl),465,954+j*5,603+cl*8]];
 rod([[940+j*4,602],[954+j*5,603+cl*8]],7);
 rope(q2,cl);rope(q1,cb);pin(954+j*5,603+cl*8,6);
 // Dues politges fixes. El testimoni de llum recorre només la corda que tiba.
 for(const [x,y,v] of [[748,333,cb],[963,305,cl]]){
  wheel(x,y,18,v*2.9);pin(x,y,5.5)
 }
 if(yes&&a>=0&&a<.62){
  const u=clamp(a/.56),q=k==='basket'?q1:q2;
  const i=u<.48?2:1,frac=i===2?1-u/.48:1-(u-.48)/.52;
  const v=q[i-1].slice(-2),w=q[i].slice(-2),b=q[i].length===2?[(v[0]+w[0])/2,(v[1]+w[1])/2]:q[i];
  const [x,y]=v.map((n,j)=>mix(mix(n,b[j],frac),mix(b[j],w[j],frac),frac));
  glow(x,y,31,'#ffbd2a');star(x,y,14)
 }
 at(545,232+pull,0,()=>{
  rod([[0,-22],[0,38]],12);pin(0,-22,9);
  oval(0,50,12,12,'#71320d',7);oval(0,50,12,12,'#ffbd27',5);oval(0,49,12,12,'#fff78c',2)
 });
 rod([[525,244],[565,246]],14);pin(529,244,5);pin(561,246,5);
 if(yes)burst(545,236,(a-.53)*1.5,.75);
 const hop=yes&&a>2?max(0,sin((a-2)*9))*exp(-(a-2)*3)*19:0;
 at(317,244-hop,0,()=>{shadow(3,4);draw(wet(k)&&a>0&&a<.52?'01-tinet-esternut':'01-tinet',-66,-143,133,143)},1,1+.009*sin(now*3.9));
 let idx=now%4.83<.13?1:0;
 if(wet(k)&&a>=0&&a<1.46)idx=2;
 if(yes&&a>2.09&&reply<0)idx=a<2.32?3:a<3.04?4:a<3.54?5:3;
 if(reply>=0)idx=now-reply<1.6?1:0;
 const bob=idx===2?6*sin(14*a)*exp(-a*3):idx===3?2.3*sin(now*5):0;
 at(1036,267-bob,0,()=>{shadow(3,3);squirrel(idx,0,0,idx===2?160:154)},1,1+.009*sin(now*3));
 at(cartX,cartY,.051,()=>{
   draw('e-carro',-62,-45,124,45);
   wheel(-40,-13,13,prog*36);wheel(40,-13,13,prog*36)
 });
 if(!yes||a<2.1){
  const f=yes?ease((a-1.81)/.31):0;
  withC(()=>{shadow(3,5);letter(mix(cartX,991,f),mix(cartY-71,200,f)-sin(f*PI)*33,88-28*f,-.10+sin(prog*PI*8)*.04)})
 }else if(reply>=0){
  const f=ease((now-reply)/.24),g=ease((now-reply-1.18)/.32);
  letter(mix(mix(991,cartX,f),349,g),mix(204,cartY-71,f)-35*sin(f*PI)-24*sin(g*PI)+28*g,68+7*f,.09);burst(350,179,(now-reply-1.37),.92)
 }else if(a>3.54){
  const pulse=.5+.5*cos(now*5);
  glow(988,203,44,'#ffe773',.1+.2*pulse);
  at(988,203-bob,-.13,()=>{
    c.beginPath();c.moveTo(0,7);c.bezierCurveTo(-3,4,-12,-1,-7,-6);c.quadraticCurveTo(-3,-9,0,-4);
    c.quadraticCurveTo(3,-9,7,-6);c.bezierCurveTo(12,-1,3,4,0,7);
    c.fillStyle='#db2544';c.lineWidth=1.5;c.strokeStyle='#ffec9f';c.stroke();c.fill();
    oval(-4,-4,1.3,1.3,'#fff9cf')
  },.96+.34*pulse);
  star(966,180,6+3*cos(now*4))
 }
 if(yes)burst(1006,182,a-2.09,1.2);
 return {depth,j}
}

function branch(k,a){
 const active=k==='long'&&a>=0,t=active?a:0;
 const r=active?sin(t*19)*.105*exp(-3*t):0;
 at(1327,469,r,()=>{
  const put=()=>part([50,30,800,412],-273,-51,280,144.2);
  if(!active)put();
  else{
   clip(-273,-51,280,104,put);clip(-233,53,240,41,put);
  }
 });
 if(active&&t<.42){
  const u=clamp(t/.43);
  at(1075+49*u,540-48*u+69*u*u,t*7,()=>part([67,335,91,99],-16,-17,32,35));
 }
 if(active){
  burst(1072,531,t,.6);
  for(let i=0;i<4;i++){
   const h=t-i*.08;if(h<=0||h>1.3)continue;
   fade(1-ease((h-.7)*1.6),()=>at(1092+i*41-36*h+sin(h*8)*11,468+124*h,cos(h*4+i),()=>{oval(0,0,9,4,['#c38219','#e9c329','#c5ce47','#86a221'][i]);line('#804f0d',1,[[-8,0],[7,0]])}))
  }
 }
}
function splash(x,t){
 if(t<0||t>1.8)return;
 const y=626;
 for(let i=0;i<3;i++){
  const u=t-.14*i;if(u<0||u>1.15)continue;
  waterRing(x,y+3*i,13+74*u,1-u*.86)
 }
 if(t>.85)return;
 for(let i=0;i<20;i++){
  const u=t*1.52;
  const dx=sin(i*13.8)*100*u,dy=(122+(i*31)%182)*u-282*u*u;
  if(dy<-5)continue;
  at(x+dx,y-dy,sin(i*13.8)*.55,()=>{const r=2+(i*3)%5;
   oval(0,0,r,r*1.45,'#088aa6');oval(0,-1,r*.97,r*1.35,'#84f4ff');oval(-r*.25,-r*.55,r*.38,r*.51,'#fff')})
 }
 const z=24*max(0,sin(t*PI/.45));
 if(z>0)for(let i=-3;i<=3;i++)line('#e2fff7',4,[[x+i*4,626],[x+i*9,621-z*.7,x+i*11,624-z*(1+i%2*.5)]]);
}
function trace(){
 if(!last)return;
 const a=now-last.at;
 fade(.72*(1-ease((a-3.97)/1.43)),()=>{
   const n=Math.ceil(last.flightTime/.044);
   for(let i=0;i<n;i++){const p=last.sample(last.launchTime+i*last.flightTime/n);oval(p.x,p.y,2.4,2.4,'#fff4c4')}
   if(wet(last.kind))oval(last.landing.x,624,20,6,'#fff6b8',2.5);
 })
}
function movingBall(k,a){
 if(phase!=='playing')return;
 const t=elapsed(),p=shot.sample(t);
 if(a<=0){
  for(let i=6;i>0;i--){
   const q=shot.sample(t-i*.023);
   if(hypot(q.x-p.x,q.y-p.y)>23)fade((7-i)/10,()=>{oval(q.x,q.y,8-i,8-i,'#ffec92');glow(q.x,q.y,13,'#fff6ae',.6)})
  }
  ball(p.x,p.y,p.angle);
  for(const b of shot.bounces)burst(b.x,b.y,(t-b.t)*3,.45);
 }else if(wet(k)){
  if(a<.14)clip(0,0,1280,627,()=>ball(p.x+p.vx*a,p.y+p.vy*a+360*a*a,p.angle+a*10))
 }else if(k==='basket'){
  if(a<.43)ball(mix(p.x,808,ease(a/.3)),p.y+52*ease(a/.25),p.angle+4*a)
 }else if(k==='bell'&&a<.8){
  const u=a/.65;
  clip(0,0,1280,627,()=>ball(p.x+117*u,p.y-98*u+(604-p.y+98)*u*u,p.angle+a*10))
 }else if(k==='long'&&a<shot.postTime+.18){
  const q=shot.postLong(a);
  ball(q.x,q.y-27*ease((a-shot.postTime)/.15),q.angle)
 }
}
function receivers(k,a,depth,j){
 const y=590+depth;
 const cartHop=k==='long'&&a>.27?sin((a-.27)*28)*exp(-(a-.27)*6):0;
 branch(k,a);
 const basket=()=>part([78,550,710,400],743,y-27,130,74);
 withC(()=>{shadow(3,4);basket()});
 at(910,630,j*.08,()=>{
   part([925,20,530,417],-47,-70+5*abs(j),94,74-5*abs(j));
 });
 if(k==='bell'&&a>=0){burst(910,566,a,.86);for(let i=0;i<2;i++){
  const q=a-i*.24;
  if(q>0&&q<.63)fade(1-q/.63,()=>oval(910,569,18+72*q,16+64*q,'#fff798',2.3))
 }}
 if(k==='basket'&&a>=0)burst(808,y-12,a,.65);
 movingBall(k,a);
 clip(740,y+2,138,57,basket);
 at(1103,621,.018*cartHop,()=>{
  if(k==='long'&&a>shot.postTime+.179){
   const b=shot.postLong(shot.postTime);
   fade(1-ease((a-.81)/.33),()=>ball(b.x-1103,-58+5*cartHop,b.angle,22));
   burst(b.x-1103,-58,(a-.86)*2.65,.53);
  }
  if(k==='long'&&a>=.42)at(21,-60+3*cartHop,-.32,()=>part([67,335,91,99],-16,-17,32,35));
  draw('carro',-129,-62+4*cartHop,210,65-4*cartHop);
 });
 if(wet(k))splash(shot.landing.x,a);
 if(k==='bell')splash(shot.landing.x+117,a-.65);
}
function render(){
 const k=shot?.kind,a=since();
 ambiance();
 const {depth,j}=mail(k,a);
 guide();bench();trace();receivers(k,a,depth,j);
 if(hint)light(hint.x,hint.y,hint.width||35,hint.width?39:35);
 if(dragging?.active&&('straight curve slot'.split(' ').includes(dragging.id))){
  const p=dragging.id==='slot'?piece:dragging.id;
  if(p){
   if(isSlot(dragging))light(450,pieceCenter(p).y,104,48);
   fade(.93,()=>exitArt(p,dragging.x,dragging.y-13,.93))
  }
 }
}


function distanceTo(h,q){const p=notch(h);return hypot(p.x-q.x,p.y-q.y)}
function closestH(q){return [0,1,2].sort((a,b)=>distanceTo(a,q)-distanceTo(b,q))[0]}
const isSlot=q=>q.x>=342&&q.x<=570&&q.y>=362&&q.y<484;
function target(q){
 const {x,y}=q;
 if(!ready||paused||phase==='playing')return null;
 const h=closestH(q);
 if(distanceTo(h,q)<=42)return h===height?'ball':'height';
 if(won&&reply<0&&x>930&&x<1112&&y>95&&y<268)return 'letter';
 if(isSlot(q))return 'slot';
 if(y>=501&&y<624&&x>=43&&x<=522)return x<277?'straight':'curve';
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
 const d=dragging,q=pos(e),to=target(q),y0=displayY();cancel();
 if(paused||phase==='playing'||q.x<0||q.x>1280||q.y<0||q.y>720)return;
 const dist=hypot(q.x-d.from.x,q.y-d.from.y);
 if((d.active||dist>12)&&(d.id==='ball'||d.id==='height')){
  const h=closestH(q);
  if(distanceTo(h,q)<=65||hypot(q.x-F.onSlope(clamp(q.y,109,314)).x, q.y-clamp(q.y,109,314))<48)changeHeight(h,y0);
  return
 }
 if(d.id==='straight'||d.id==='curve'){
  if(isSlot(q)||((d.active||dist>24)&&q.x>311&&q.x<613&&q.y>361&&q.y<495))insert(d.id);
  else if(to===d.id&&dist<44)choose(d.id);
  return
 }
 if(d.id==='slot'&&piece&&!selected&&dist>=45&&to!=='slot'){insert(null);return}
 if(to!==d.id||dist>=45)return;
 if(d.id==='slot'){
  if(selected)insert(selected);
  else if(piece)insert(null);
  else {hint={...bank('straight'),width:92,text:'TRIA UNA PEÇA DEL BANC.',step:2};sfx('hint');ui()}
 }else if(d.id==='ball')launch();
 else if(d.id==='height')changeHeight(closestH(q));
 else if(d.id==='letter')respond();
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
button('hint',showHint);
button('retry',()=>{if(won){resetAll();sfx('pick');return}if(phase!=='playing'){resetTrial();sfx('pick')}});
button('back',()=>Circuit.surt());
button('sound',()=>{sound=!sound;Circuit.soActiu(sound);if(sound)sfx('wood')});
button('next',()=>{if(won)Circuit.surt(true)});
document.addEventListener('keydown',e=>{
 if(e.repeat||!ready||dragging)return;
 if(e.key==='Escape'){Circuit.surt();return}
 if(paused||phase==='playing')return;
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){Sons.open();changeHeight(clamp(height+(e.key==='ArrowUp'?1:-1),0,2))}
 if(e.key===' '&&document.activeElement?.tagName!=='BUTTON'){Sons.open();e.preventDefault();launch()}
});
let clock=0;
function frame(stamp){
 if(!Circuit.aturat&&!document.hidden){
   if(clock)now+=clamp((stamp-clock)/1000,0,.1);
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
