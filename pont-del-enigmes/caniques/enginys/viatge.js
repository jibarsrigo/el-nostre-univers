'use strict';
// Tres trams units. El mateix graf alimenta el traçat, el moviment i les pistes.
// La còpia d'EL MEU CIRCUIT conserva els sis canvis de via i fa el viatge seguit.
const num=Number(stage.dataset.viatge),conte=viatges[num],copia=new URLSearchParams(location.search).has('copia');
const claus='abcdef',taulers=[],fulls=['v-bosc','v-ales','v-festa'];
let tram=0,pla,seguit=false,arribats=0,passos=[],gest=0,animacio=0;
for(const k of claus)cfg[k]=0;
const tries=()=>conte.opcions.map((pair,i)=>pair[cfg[claus[i]]]);
function estampa(id,x,y,w,a=0,flip=false,h=w){
 if(typeof id==='string'){
  const img=art[id],z=Math.min(w/img.width,h/img.height);
  pic(id,x,y,img.width*z,img.height*z,a,flip);return;
 }
 const col=id%4,row=Math.floor(id%12/4);
 c.save();c.translate(x,y);if(a)c.rotate(a);if(flip)c.scale(-1,1);
 c.drawImage(art[fulls[Math.floor(id/12)]],280*col,280*row,280,280,-w/2,-h/2,w,h);c.restore();
}
function resetTram(i){
 cancel();tram=i;pla=taulers[i];
 for(const r of pla.vies)rails[r.id]=r;
 controls.splice(0,controls.length,...pla.agulles);
 const b={x:72,y:342,i:0,id:'inici',mode:'hold',distance:0,spin:0,trail:[],visits:[],v:245};
 sim={phase:'ready',balls:[b],events:[],times:{},time:0,recollits:[],locks:[]};
 guide=chosen=issue=null;dirty=true;acc=0;
 $('secondary').hidden=true;$('mission').hidden=false;$('hint').disabled=false;
 $('film').hidden=true;message(conte.preguntes[tram]+' TRIA I LLANÇA!');
}
function enrere(){
 Pont.atura();for(const t of taulers)for(const a of t.agulles){delete a.editedAt;a.tocat=false}
 passos=[];seguit=false;arribats=0;resetTram(0);
}
function surt(){
 const b=sim.balls[0];b.v=284;sim.phase='go';follow(b,'inici');
 guide=null;$('mission').hidden=true;$('hint').disabled=true;Pont.so('start');
}
function inicia(tot=false){
 if(!['ready','done'].includes(sim.phase))return;
 attempts++;gest++;
 if(tot||copia||sim.phase==='done'){enrere();seguit=true}
 surt();
}
function arribada(b){
 b.mode='stop';b.trail=[];sim.phase='encore';sim.end=sim.time;
 passos[tram]={distancia:b.distance,temps:sim.time,vies:[...b.visits],objectes:sim.recollits.map(e=>e.id)};
 arribats=Math.max(arribats,tram+1);
 effect('arribada',b.x,b.y,'arrival');
}
function motorPas(b){
 const m=pla.maquina;b.age+=dt;
 const u=clamp(b.age/m.dur),q=smooth(u);
 if(m.kind==='roda')moveBall(b,m.x-169*Math.sin(Math.PI*q),343+169*Math.cos(Math.PI*q));
 if(m.kind==='pujada')moveBall(b,m.x,m.y-338*q);
 if(m.kind==='salt')moveBall(b,m.x+192*u,m.y-4*146*u*(1-u));
 if(m.kind==='llac')moveBall(b,m.x+168*q,m.y-4*Math.sin(q*2*Math.PI));
 if(u===1){b.v=339;effect('sortida',b.x,b.y,m.kind==='llac'?'leaf':'land');follow(b,m.next)}
}
function pas(){
 sim.time+=dt;
 if(sim.phase==='go'){
  const b=sim.balls[0];
  if(b.mode==='run'){
   const r=rails[b.track],a=r.trigger;
   // Arrossegament del mecanisme dentat a les pujades, rodolament lliure a les baixades.
   if(b.v<211)b.v=Math.min(211,b.v+dt*850);
   if(a){
    sim.locks[a.idx]=true;
    if(b.s>=a.s&&!sim.recollits[a.idx]){
     const id=conte.opcions[tram*2+a.idx][a.j];
     sim.recollits[a.idx]={id,x:a.x,y:pla.agulles[a.idx].opcions[a.j].y,t:sim.time};
     effect('trobat'+a.idx,a.x,a.y,id==='06-petit'?'quac':id==='04-repos'?'jump':id==='05-campana'?'bell':'visible');
    }
   }
  }
  advance(b);
  if(b.mode==='motor'&&pla.maquina.kind!=='salt')b.trail.length=0;
  if(b.mode==='run'&&rails[b.track].trigger)sim.locks[rails[b.track].trigger.idx]=true;
 }else if(sim.phase==='encore'){
  const temps=sim.time-sim.end;
  if(tram!==2&&temps>.91){
   resetTram(tram+1);animacio=clock;
   if(seguit)surt();
  }else if(tram===2&&temps>4.1){
   sim.phase='done';$('secondary').hidden=false;$('film').hidden=copia;
  }
 }
}
function hiHaPas(i){return copia||i<=arribats}
function quin(i){return [56+i*94,669]}
function canvia(i){
 if(!hiHaPas(i))return;
 Pont.atura();seguit=false;resetTram(i);
}
function ajuda(){
 const pendents=pla.agulles.filter(a=>!a.tocat);
 const idx=guide?guide.pas+1:0;
 if(pendents[idx]){
  const a=pendents[idx];
  guide={pas:idx,a};
  message('TOCA UN DELS DOS DIBUIXOS PER TRIAR EL CAMÍ.');
 }else{
  guide={pas:-1};message('ARA TOCA LA CANICA!');
 }
 Pont.so('visible');
}
function commuta(a,v){
 if(sim.locks[a.idx])return;
 if(!copia&&arribats>tram){passos.length=tram;arribats=tram}
 a.tocat=true;cfg[a.key]=v;a.editedAt=clock;guide=null;dirty=true;
 if(sim.phase==='go')gest++;
 Pont.so('cam');
 message(pla.agulles.every(d=>d.tocat)?'TOCA LA CANICA!':'TRIA UN ALTRE DIBUIX O TOCA LA CANICA!');
}
function objectiu(p){
 if(sim.phase==='ready'||sim.phase==='done'){
  for(let i=0;i<3;i++)if(hiHaPas(i)&&dist(p,quin(i))<44)return {pestanya:i};
  if(sim.phase==='done')return null;
  if(dist(p,[72,342])<45)return {bola:true};
 }
 if(sim.phase==='ready'||(sim.phase==='go'&&!copia)){
  for(const a of pla.agulles){
   if(sim.locks[a.idx])continue;
   if(dist(p,[a.x,a.y])<46)return {a};
   for(const [j,z] of a.opcions.entries())if(dist(p,[z.x,z.y])<52)return {a,j};
  }
  // També es pot tocar directament qualsevol dels dos carrils.
  let millor=27,res;
  for(const a of pla.agulles)if(!sim.locks[a.idx]){
   for(const [j,z] of a.opcions.entries())for(let i=0;i<z.r.p.length-8;i+=3){
    const t=z.r.p[i],d=dist(p,[t[0],t[1]+11]);if(d<millor){millor=d;res={a,j}}
   }
  }
  return res;
 }
}
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag||closed)return;
 const p=pos(e),d=objectiu(p);if(!d)return;
 drag={...d,p,down:p,id:e.pointerId};stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{if(drag&&e.pointerId===drag.id)drag.p=pos(e)};
stage.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,p=pos(e),u=objectiu(p);cancel();
 if(!u)return;
 if(d.pestanya!==undefined){if(d.pestanya===u.pestanya)canvia(d.pestanya);return}
 if(d.bola){if(u.bola)inicia();return}
 if(u.a!==d.a||!d.a)return;
 commuta(d.a,u.j??d.j??(1-cfg[d.a.key]));
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
// S'empra la mateixa interfície que a les màquines 07–12.
retry=()=>{
 const tornaAlTram=copia&&sim?.phase==='ready'?tram:0;
 enrere();
 if(tornaAlTram)resetTram(tornaAlTram);
};
window.netejaPista=()=>{guide=null};
launch=inicia;
const film=document.createElement('button');film.id='film';film.hidden=true;film.textContent='TOT SEGUIT';
$('secondary').before(film);
film.onclick=()=>inicia(true);
$('retry').onclick=enrere;$('hint').onclick=ajuda;
function torna(seguent){
 if(closed)return;
 closed=true;cancel();cancelAnimationFrame(frame);Pont.atura();
 if(parent!==window)Pont.sortir(seguent);
 else location.replace((seguent?'../'+(num+1)+'/index.html?':'../index.html?menu=1&pagina=3&')+'so='+(Pont.silenci?'0':'1'));
}
$('back').onclick=()=>torna(false);$('secondary').onclick=()=>torna($('secondary').hasAttribute('data-next'));
function pausaTeatre(pausa){
 if(sim.phase!=='done'||drag||closed===pausa)return false;
 closed=pausa;cancelAnimationFrame(frame);last=0;
 if(pausa)Pont.atura();else if(!document.hidden)frame=requestAnimationFrame(anima);
 return true;
}
addEventListener('blur',cancel);addEventListener('resize',cancel);
document.addEventListener('visibilitychange',()=>{
 cancel();cancelAnimationFrame(frame);last=0;
 if(pla&&!closed&&!document.hidden)frame=requestAnimationFrame(anima);
});
window.report=()=>structuredClone({phase:sim.phase,time:sim.time,attempts,gest,cfg,events:sim.events,balls:sim.balls,tram,passos,
 objectes:tries(),seguit,arribats,agulles:pla.agulles.map(a=>[a.x,a.y,...a.opcions.map(z=>[z.x,z.y])])});
// Només repintam el paisatge i les vies quan canvia una agulla.
function escenari(){
 c=fons.getContext('2d',{alpha:false});c.setTransform(S,0,0,S,0,0);
 pic(level.bg,640,360,1280,720);
 for(const [x,y] of pla.peus){
  const altura=num===16?Math.min(y+83,576):584+13*Math.cos(x);
  if(num===16){
   cord([x,0],[x,y+10],3);pic('06-roseta',x,y+10,29);
  }else if(altura>y+18){
   pillar(x,y,altura);pic('06-ones',x,altura,85,12);
  }
 }
 const m=pla.maquina;
 if(m?.kind==='pont'){
  for(const x of [509,757]){pillar(x,250,476);pic('06-roseta',x,251,31)}
  const d='M509 251 Q633 440 757 251';
  path(d,'#622f10',11);path(d,'#ffb35a',7);path(d,'#fff09a',3,[4,4]);
  for(let i=1;i<8;i++){
   const h=i/8,x=509+h*248;
   const dest=rails.centre.p.reduce((best,p)=>Math.abs(p[0]-x)<Math.abs(best[0]-x)?p:best);
   cord([x,251+378*h*(1-h)],dest);
  }
 }
 if(m?.kind==='salt'){
  for(const [x,angle] of [[523,.28],[740,-.28]]){
   pic('e-molla',x,408,79,148,angle);base(x,482,103);
  }
  path('M539 307 Q635 15 731 307','#fff1ac',4,[3,14]);
 }
 if(m?.kind==='pujada'){
  for(const x of [553,696]){pillar(x,146,num===16?602:555);pic('06-roseta',x,140,44)}
  base(625,139,203);base(625,num===16?602:555,204);
 }
 for(const r of pla.vies.filter(r=>!isOn(r)))track(r,true);
 for(const r of pla.vies.filter(isOn))track(r);
 for(const j of pla.junts)joint(...j);
 if(m?.kind==='llac')pic('06-ones',631,487,358,37);
 for(const a of pla.agulles)for(const [i,p] of a.opcions.entries()){
  const x=p.x,y=p.y,actiu=i===cfg[a.key];
  if(actiu)light(x,y,74);
  c.save();c.translate(x,y);if(p.onRail)c.scale(.86,.86);c.translate(-x,-y);
  c.save();
  c.shadowColor='#2910219c';c.shadowBlur=6;c.shadowOffsetY=6;
  disc(x,y,45,'#6d290f','#ffe394',3);c.restore();
  pic('03-tambor',x,y,93);
  const g=c.createLinearGradient(x,y-44,x,y+44);
  g.addColorStop(0,actiu?'#ffffff':'#44264c');g.addColorStop(1,actiu?'#ffd966':'#744073');
  disc(x,y,38,g,actiu?'#fff5b4':'#e5a84c',3);
  if(!p.onRail)pic('06-barrera',x,y+49,22,12,Math.PI/2);
  if(actiu&&!p.onRail){
   pic('06-roseta',x,y+46,26);
   flecha(x,y+47,Math.PI/2,.67);
  }
  c.restore();
 }
 const [xx,yy]=pla.final;
 cup(xx,yy,92);
 const senyal=yy>480?yy-55:yy+50;
 if(tram<2){pic('06-roseta',xx,senyal,47);flecha(xx,senyal,0,.8)}
 else estampa('05-estrella',xx,senyal,55);
 c=ctx;dirty=false;
}
function mecanisme(m,b){
 if(!m)return;
 const q=age('motor')<0?0:smooth(age('motor')/m.dur);
 if(m.kind==='roda'){
  pic('e-noria',625,343,397,397,q*Math.PI);pic('06-roseta',625,343,68,68,q*Math.PI);
 }else if(m.kind==='pujada'){
  const y=512-338*q;
  for(const x of [585,665]){
   cord([x,144],[x,y+(num===16?28:8)],5);pic('03-tambor',x,145,54,54,-7*q);
  }
  if(num===16){
   // La cabina és el vagó mateix. La canica viatja damunt la teulada.
   const viatgers=tries();
   for(let i=0;i<2;i++)estampa(viatgers[i],605+i*40,y+41,25);
   estampa(23,625,y+53,95);
  }else pic('06-tram',625,y+19,124,39);
 }else if(m.kind==='llac'){
  const x=548+q*168,y=454-4*Math.sin(q*2*Math.PI);
  if(num===15)estampa(12,x,y+18,134,0,false,65);else estampa(34,x,y-19,123);pic('06-ones',x,y+34,144,16);
 }else if(m.kind==='salt'){
  const t=age('motor');
  if(t>0&&t<.6)burst(527,345,t,'05-estrella',6,49,56);
 }
}
function vora(m,b){
 if(m?.kind==='roda'&&b.mode==='motor'){
  // La mateixa copa de cristall de la sínia passa per davant de la canica.
  c.save();c.translate(625,343);c.rotate(Math.PI*smooth(b.age/m.dur));c.scale(397/568,397/568);c.translate(-284,-284);
  const copa=new Path2D('M241 499 Q284 518 327 499 L324 531 Q318 557 284 564 Q250 558 245 531Z');
  c.clip(copa);alpha(.77,()=>c.drawImage(art['e-noria'],0,0));c.restore();
 }
 if(m?.kind==='llac'&&num===14&&b.mode==='motor'){
  // La regala de la barca és davant de la canica.
  c.save();c.beginPath();c.rect(b.x-35,b.y+11,70,26);c.clip();estampa(34,b.x,b.y-19,123);c.restore();
 }
 if(b.mode==='stop')cup(...pla.final,92,true);
}
// Els mecanismes del paisatge reaccionen al pas de la canica.
function acompanyants(b){
 const t=reduced.matches?0:clock,recollit=age('trobat0'),p=recollit<0?0:smooth(recollit/1.5);
 if(num===15&&tram===0){
  const neix=age('trobat1');
  for(const [i,x] of [552,633,709].entries()){
   const h=i===1?290:257;
   const obert=neix>0?smooth((neix-i*.1)/.4):0;
   estampa(i===1?12:13,x,h,53+29*obert,.1*Math.cos(2*t+i));
   if(obert)light(x,h,22);
  }
  if(neix>0){
   const f=smooth(neix/1.05);
   estampa([17,16,18,19][2*cfg.a+cfg.b],633+110*f,273-144*f,86*f,.1*Math.sin(t*7));
  }
 }else if(num===17&&tram===0){
  for(const [i,h] of [238,486].entries()){
   const u=b.track==='centre'&&Math.abs(b.y-h)<80?1:0;
   if(p)alpha(.67,()=>light(635,h,87,cfg.a?'#69ffff':'#ff7169'));
   estampa(i?25:24,635,h,91+8*u);
  }
 }else if(num===18&&tram===0){
  const u=b.mode==='motor'?smooth(b.age/pla.maquina.dur):age('sortida')>=0?1:0;
  for(let i=0;i<4;i++){
   const h=TAU*(i+.5)/4+u*Math.PI;
   const x=625+117*Math.cos(h),y=343+117*Math.sin(h);
   if(u)light(x,y,42);
   estampa(30,x,y,51,.1*Math.cos(t*2+i));
  }
 }else if(num===13&&tram===0){
  const id=cfg.a?1:0;
  if(recollit>0){
   const u=smooth(recollit/1.65);
   estampa(id,630,514-99*u,88*u,.07*Math.sin(t*3));
   if(sim.recollits.length>1)estampa(tries()[1],630,415+(id?12:3),37);
  }
 }
}
function agulla(a){
 const {x,y,idx}=a,act=cfg[a.key],z=a.opcions[act],t=a.editedAt===undefined?5:clock-a.editedAt;
 const juguem=sim.phase==='ready'||(sim.phase==='go'&&!sim.locks[idx]&&!copia);
 if(t<1.38&&!reduced.matches&&juguem){
  for(let i=0;i<6;i++){
   const u=t-.054*i;
   if(u>=0&&u<1)light(...at(z.r,u*z.r.len),28-i*2);
  }
 }
 for(const [j,p] of a.opcions.entries()){
  const trobat=age('trobat'+idx);
  const bota=act===j&&trobat>=0&&trobat<.6?Math.sin(trobat/.6*Math.PI)*14:0;
  if(guide?.a===a)glow(p.x,p.y,51);
  const id=conte.opcions[tram*2+idx][j],gy=p.y-(reduced.matches?0:bota);
  c.save();c.shadowColor='#4219086b';c.shadowOffsetY=3;c.shadowBlur=4;
  estampa(id,p.x,gy,(act===j?71:61)*(p.onRail?.87:1));c.restore();
 }
 const v=reduced.matches?1:smooth(t/.25);
 const angle=z.angle+(1-v)*(a.opcions[1-act].angle-z.angle);
 pic('03-tambor',x,y,73,73,v*Math.PI);
 disc(x,y,25,'#693412','#ffea80',2);flecha(x,y,angle,1.12);
 if(juguem)turnMark(x,y,40,act);
 if(drag?.a===a){glow(x,y,43);path('M'+[x,y]+'L'+drag.p,'#ffe79d',4,[5,6])}
}
function records(){
 const tot=tries();
 for(let i=0;i<3;i++){
  const [x,y]=quin(i);
  if(i)cord([x-59,y],[x-36,y]);
  const act=i===tram,vis=i<arribats;
  if(act&&!copia)light(x,y,53);
  pic('03-tambor',x,y,78,78);
  disc(x,y,30,act?'#ffdc8c':vis?'#ffebc1':'#58345e',act?'#fffcca':'#ec9e48',2);
  if(!hiHaPas(i)){estampa('05-estrella',x,y,30);continue}
  if(!vis&&act&&!sim.recollits.length&&!copia){
   pic('01-vein',x,y,43);pic('01-shine',x,y,43);
  }else{
   const n=act&&!copia?sim.recollits.length:2;
   for(let j=0;j<n;j++)estampa(tot[2*i+j],x+(n===1?0:j?12:-12),y+(n===1?0:j?7:-7),n===1?43:37);
  }
 }
}
function pinta(){
 if(dirty)escenari();
 c.setTransform(S,0,0,S,0,0);
 const final=sim.phase==='encore'||sim.phase==='done',t=final?sim.time-sim.end:0;
 const trans=final&&tram===2?smooth((t-.29)/.48):0;
 if(trans<1){
  c.drawImage(fons,0,0,1280,720);
  const b=sim.balls[0];
  mecanisme(pla.maquina,b);acompanyants(b);
  for(const a of pla.agulles)agulla(a);
  if(guide&&!guide.a)glow(b.x,b.y,48);
  marble(b);vora(pla.maquina,b);
  for(let j=0;j<sim.recollits.length;j++){
   const a=sim.recollits[j],q=smooth((sim.time-a.t)/.87);
   blip('trobat'+j,a.x,a.y);
   if(q<1&&!reduced.matches){
    const [x,y]=quin(tram);
    estampa(a.id,a.x+(x-a.x)*q,a.y+(y-a.y)*q-75*Math.sin(q*Math.PI),55-24*q);
   }
  }
  if(tram<2&&t>.25&&!reduced.matches){
   const q=smooth((t-.25)/.66);
   light(b.x,b.y,180*q);alpha(q*.78,()=>{c.fillStyle='#ffefb5';c.fillRect(0,0,1280,720)});
  }
  if(animacio&&!reduced.matches&&clock-animacio<.4){
   alpha(.78*(1-smooth((clock-animacio)/.4)),()=>{c.fillStyle='#ffefb5';c.fillRect(0,0,1280,720)});
  }
 }
 if(trans){
  alpha(trans,()=>{pic(level.bg,640,360,1280,720);dibuixaFinal(num,tries(),t-.29)});
 }
 records();
}
render=pinta;
function anima(t){
 if(closed||document.hidden)return;
 const elapsed=last?Math.min(.10,(t-last)*.001):0;last=t;clock+=elapsed;
 if(sim.phase!=='ready'){
  acc+=elapsed;
  while(acc>=dt){acc-=dt;pas()}
 }
 pinta();frame=requestAnimationFrame(anima);
}
async function prepara(){
 level={num,bg:num+'-fons',step:motorPas};
 for(tram=0;tram<3;tram++)taulers.push(construeixTram(conte.camins[tram],(num-13)*3+tram,arribada));
 await loadPontArt([level.bg,...fulls,'01-rabbit','01-meli-somriu','01-tinet','06-petit','04-repos','e-carrusel','e-lluna','e-flor','05-petal','e-molla','e-noria']);
 enrere();pinta();$('app').classList.add('loaded');frame=requestAnimationFrame(anima);
}
prepara().catch(Pont.error);
