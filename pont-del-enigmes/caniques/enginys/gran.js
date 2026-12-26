'use strict';
// Un sol llançament. Ni els enllaços ni els canvis de cambra reinicien la tirada.
const num=Number(stage.dataset.viatge),conte=contes[num],claus='abcdefghijkl';
const copia=new URLSearchParams(location.search).has('copia');
const taulers=[],tries=()=>conte.opcions.map((o,i)=>o[cfg[claus[i]]]);
let tram=0,pla,passos=[],gest=0,aturada=false,arribats=0;
for(const k of claus)cfg[k]=0;
const quin=i=>[46+78*i,667];
const film=document.createElement('button');film.id='film';film.hidden=true;film.textContent='TOT SEGUIT';
$('secondary').before(film);
function atura(v){
 aturada=v;last=0;
 if(v){
  Pont.atura();
  // Amb el rellotge aturat les fletxes han de mostrar la via triada.
  for(const a of pla.agulles)delete a.editedAt;
 }
 $('pausa').textContent=v?'SEGUEIX':'ATURA';
 $('hint').disabled=sim.phase!=='ready'&&!v;
 guide=null;
 if(sim.phase==='go')message(conte.preguntes[tram]);
}
function refresca(){
 $('pausa').textContent=aturada?'SEGUEIX':'ATURA';
 $('guia').hidden=sim.phase==='encore'||sim.phase==='done';
 $('pausa').hidden=sim.phase!=='go';
 $('hint').disabled=sim.phase!=='ready'&&!aturada;
 $('secondary').hidden=sim.phase!=='done';film.hidden=copia||sim.phase!=='done';
 if(sim.phase==='ready')message(conte.preguntes[tram]+' TRIA I LLANÇA!');
 if(sim.phase==='go')message(conte.preguntes[tram]);
}
function situa(i){
 tram=i;pla=taulers[i];dirty=true;guide=null;
 controls.splice(0,controls.length,...pla.agulles);
 sim.locks=[];sim.recollits=[];sim.times={};sim.inici=sim.time;
 sim.events.length=0;refresca();
}
function preparaTram(i){
 Pont.atura();cancel();acc=last=0;aturada=false;
 const [x,y]=taulers[i].inici;
 const b={x,y,i:0,mode:'hold',distance:0,spin:0,trail:[],visits:[],v:341};
 sim={phase:'ready',balls:[b],events:[],time:0};
 situa(i);
}
function reinicia(){
 const i=copia&&sim?.phase==='ready'?tram:0;
 for(const p of taulers)for(const a of p.agulles){a.tocat=false;delete a.editedAt}
 passos=[];arribats=0;preparaTram(i);
}
function inicia(tot=false){
 if(!['ready','done'].includes(sim.phase))return;
 // Es poden preparar les sis zones abans de sortir. Si es torna a una ja
 // recorreguda, es pot repetir a partir d'allà amb el recorregut anterior.
 const k=tot||copia||tram>arribats||sim.phase==='done'?0:tram;
 passos.length=k;arribats=k;preparaTram(k);
 gest++;attempts++;sim.phase='go';refresca();
 Pont.so('start');follow(sim.balls[0],pla.vies[0].id);
}
function arribada(b){
 passos[tram]={distancia:b.distance,temps:sim.time-sim.inici,vies:[...b.visits],objectes:sim.recollits.map(t=>t.id)};
 arribats=tram+1;
 if(tram===5){
  b.mode='stop';sim.phase='encore';sim.end=sim.time;
  effect('arribada',b.x,b.y,'arrival');refresca();
 }else{
  b.mode='pont';b.age=0;guide=null;cancel();
  Pont.so('air');
 }
}
function enllac(b){
 b.age+=dt;
 const u=clamp(b.age/1.26);
 // Velocitat no nul·la als extrems, mai fora de la finestra visible.
 moveBall(b,1208+144*u,pla.final[1]);
 if(u<1)return;
 b.distance=0;b.visits=[];b.trail=[];b.v=350;
 situa(tram+1);follow(b,pla.vies[0].id);
}
function pas(){
 if(aturada||sim.phase==='ready')return;
 sim.time+=dt;
 if(sim.phase==='go'){
  const b=sim.balls[0];
  if(b.mode==='pont'){enllac(b);return}
  const r=rails[b.track],a=r.trigger;
  // El mateix rodolament del taller, amb tracció a les pujades.
  if(r.portador){
   b.trail.length=0;
   if(b.s===0)Pont.so(pla.central.kind==='sinia'?'spin':'press');
   b.v=175;
  }else if(b.v<264)b.v=Math.min(264,b.v+dt*960);
  if(a&&b.s>=a.s&&!sim.recollits[a.idx]){
   const id=conte.opcions[2*tram+a.idx][a.j];
   sim.recollits[a.idx]={id,x:a.x,y:a.y,t:sim.time};
   effect('trobat'+a.idx,a.x,a.y,id==='06-petit'?'quac':id==='04-repos'?'jump':id==='05-campana'?'bell':'visible');
  }
  if(r.fites)for(const z of r.fites)if(b.s>=z.s&&age(z.id)<0)effect(z.id,z.x,z.y,['snap','leaf','bell','tilt'][z.tipus]);
  advance(b);
  if(b.mode==='run'){
   const q=rails[b.track].trigger;
   if(q){sim.locks[q.idx]=true;if(guide?.a?.idx===q.idx)guide=null}
  }
 }else if(sim.phase==='encore'&&sim.time-sim.end>3.7){
  sim.phase='done';refresca();
 }
}
function ajuda(){
 const pendents=pla.agulles.filter(a=>!sim.locks[a.idx]&&!a.tocat);
 const i=guide?guide.pas+1:0;
 if(pendents[i]){
  guide={pas:i,a:pendents[i]};
  message('TOCA UN DELS DOS DIBUIXOS PER TRIAR EL CAMÍ.');
 }else{
  const estels=!aturada&&!copia&&arribats===0&&taulers.some(p=>p.agulles.every(a=>!a.tocat));
  guide={pas:-1,estels};
  message(aturada?'TOCA SEGUEIX!':copia?'TRIA UN ALTRE TRAM O PROVA LA MÀQUINA.':
   estels?'TOCA UNA ESTRELLA O LLANÇA LA CANICA!':'ARA TOCA LA CANICA!');
 }
 Pont.so('visible');
}
function commuta(a,v){
 if(sim.locks[a.idx])return;
 if(!copia&&arribats>tram){passos.length=tram;arribats=tram}
 a.tocat=true;a.anterior=cfg[a.key];cfg[a.key]=v;guide=null;dirty=true;
 if(aturada)delete a.editedAt;else a.editedAt=clock;
 if(sim.phase==='go')gest++;
 Pont.so('cam');
 if(sim.phase==='ready'){
  const mes=taulers.some(p=>p.agulles.every(o=>!o.tocat));
  const acaba=mes&&!arribats&&!copia?'TRIA UNA ESTRELLA O LLANÇA LA CANICA!':
   tram>arribats||copia?'TOCA LA CANICA PER COMENÇAR DE NOU!':'TOCA LA CANICA!';
  message(pla.agulles.every(d=>d.tocat)?acaba:'TRIA UN ALTRE DIBUIX O TOCA LA CANICA!');
 }
 else if(aturada)message('QUAN VULGUIS, TOCA SEGUEIX!');
}
function objectiu(p){
 const b=sim.balls[0];
 if(sim.phase==='ready'||sim.phase==='done'){
  for(let i=0;i<6;i++)if(dist(p,quin(i))<=38)return {pestanya:i};
  if(sim.phase==='done')return null;
  if(dist(p,pla.inici)<46)return {bola:true};
 }
 if(sim.phase==='go'&&!copia&&b.mode==='run'&&dist(p,[b.x,b.y])<30)return {pausa:true};
 if(sim.phase==='ready'||(sim.phase==='go'&&!copia&&b.mode!=='pont')){
  for(const a of pla.agulles){
   if(sim.locks[a.idx])continue;
   if(dist(p,[a.x,a.y])<39)return {a};
   for(const [j,z] of a.opcions.entries())if(dist(p,[z.x,z.y])<39)return {a,j};
  }
  let millor=23,res;
  for(const a of pla.agulles)if(!sim.locks[a.idx]){
   for(const [j,z] of a.opcions.entries())for(let i=6;i<z.r.p.length-8;i+=3){
    const t=z.r.p[i],d=dist(p,[t[0],t[1]+8]);if(d<millor){millor=d;res={a,j}}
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
 if(d.pausa&&sim.phase==='go'&&dist(d.down,p)<30){atura(!aturada);return}
 if(!u)return;
 if(d.pestanya!==undefined){if(d.pestanya===u.pestanya)preparaTram(u.pestanya);return}
 if(d.bola){if(u.bola)inicia();return}
 if(u.a!==d.a||!d.a)return;
 commuta(d.a,u.j??d.j??(1-cfg[d.a.key]));
};
stage.onpointercancel=stage.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
$('retry').onclick=reinicia;$('hint').onclick=ajuda;film.onclick=()=>inicia(true);
$('pausa').onclick=()=>{if(sim.phase==='go'){cancel();atura(!aturada)}};
function torna(seguent){
 if(closed)return;
 closed=true;cancel();cancelAnimationFrame(frame);Pont.atura();
 if(parent!==window)Pont.sortir(seguent);
 else location.replace((seguent?'../'+(num+1)+'/index.html?':'../index.html?menu=1&pagina=4&')+'so='+(Pont.silenci?'0':'1'));
}
$('back').onclick=()=>torna(false);$('secondary').onclick=()=>torna(num<24);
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
 inici:pla.inici,objectes:tries(),aturada,arribats,agulles:pla.agulles.map(a=>[a.x,a.y,...a.opcions.map(z=>[z.x,z.y])])});
window.netejaPista=()=>{guide=null};
retry=reinicia;launch=inicia;render=pinta;
function anima(t){
 if(closed||document.hidden)return;
 const elapsed=last?Math.min(.10,(t-last)*.001):0;last=t;
 if(!aturada){
  clock+=elapsed;
  if(sim.phase!=='ready'){acc+=elapsed;while(acc>=dt){acc-=dt;pas()}}
 }
 pinta();frame=requestAnimationFrame(anima);
}
async function prepara(){
 level={num,bg:num+'-fons',step:enllac};
 let alt=180;
 for(let i=0;i<6;i++){
  const p=tracat(i,alt);taulers.push(p);alt=p.final[1];
 }
 const noms=new Set([level.bg,'e-noria',fulls[Math.floor([38,44,48,56,64,68][num-19]/12)],'02-moll','03-cistell','03-davant']);
 for(const id of conte.opcions.flat())noms.add(typeof id==='string'?id:fulls[Math.floor(id/12)]);
 await loadPontArt([...noms]);
 reinicia();pinta();$('app').classList.add('loaded');frame=requestAnimationFrame(anima);
}
prepara().catch(Pont.error);
