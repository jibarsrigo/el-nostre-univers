'use strict';
const fulls=['v-bosc','v-ales','v-festa','v-illa','v-corall','v-neu'];
function estampa(id,x,y,w,a=0,flip=false,h=w){
 if(typeof id==='string'){
  const img=art[id],z=Math.min(w/img.width,h/img.height);
  pic(id,x,y,img.width*z,img.height*z,a,flip);return;
 }
 const col=id%4,row=Math.floor(id%12/4);
 c.save();c.translate(x,y);c.rotate(a);if(flip)c.scale(-1,1);
 c.drawImage(art[fulls[Math.floor(id/12)]],280*col,280*row,280,280,-w/2,-h/2,w,h);c.restore();
}
// Dues capes reutilitzables. Els rails que entren per la dreta continuen
// els de la cambra anterior mentre la càmera acompanya la canica.
const entrant=document.createElement('canvas');
entrant.width=fons.width;entrant.height=fons.height;
let preparat=-1;
function carril(r){
 // Perfil del taller al 64%. Es conserva el traçat en unitats del tauler.
 const escala=.64;
 r.fina??={mat:r.mat,d:r.d.replace(/-?\d+(?:\.\d+)?/g,n=>(Number(n)/escala).toFixed(2)),p:r.p,mid:r.mid.map(n=>n/escala)};
 c.save();c.scale(escala,escala);track(r.fina,!isOn(r));c.restore();
}
function bancades(canvas,p,i){
 c=canvas.getContext('2d');c.setTransform(S,0,0,S,0,0);c.clearRect(0,0,1280,720);
 const aigua=num===19||num===24;
 const peus=new Map();
 for(const [x,y] of p.suports)peus.set(x,num===22?Math.min(peus.get(x)??720,y):Math.max(peus.get(x)??0,y));
 for(const [x,y] of peus){
  if(num===22)cord([x,0],[x,y+8],2.7);
  else{
   pillar(x,y,595);
   if(aigua)pic('06-ones',x,593,76,15);
   else base(x,591,44);
  }
 }
 for(const z of p.rodes){
  const [x,y]=z.centre;
  if(num===22)cord([x,0],[x,y],2.8);
  else {pillar(x,y,592);if(aigua)pic('06-ones',x,592,72,15);else base(x,591,42)}
 }
 for(const r of p.vies.filter(r=>!isOn(r)))carril(r);
 for(const r of p.vies.filter(isOn))if(!r.portador)carril(r);
 for(const r of p.vies){
  if(r.len<115||r.roda||r.portador)continue;
  const n=Math.ceil(r.len/272);
  for(let j=1;j<=n;j++){
   const h=r.len*j/(n+1),[x,y]=at(r,h),q=at(r,h+3);
   if(r.trigger&&Math.abs(h-r.trigger.s)<50||r.fites?.some(f=>Math.abs(h-f.s)<42))continue;
   pic('06-barrera',x,y+8,28,8,Math.atan2(q[1]-y,q[0]-x)+Math.PI/2);
  }
 }
 const [xx,yy]=p.final;
 if(i>0)carril({d:'M-16 '+p.inici[1]+'H72',mat:'wood',mid:p.inici});
 if(i<5){
  carril({d:'M1208 '+yy+'H1296',mat:'wood',mid:p.final});
  pic('06-roseta',xx+26,yy+8,39);flecha(xx+26,yy+8,0,.68);
 }else cup(xx,yy-5,83);
 c=ctx;
}
// El portador i la canica són a la mateixa altura fins i tot en pausa.
function transport(p,b,actiu){
 const m=p.central;if(!m)return;
 const {r,x,y,z}=m;
 const entra=actiu&&b.track===r.id;
 const u=entra?b.s/r.len:actiu&&b.visits.includes(r.id)?1:0;
 const h=entra?b.y:u?z:y;
 const temes=[38,44,48,56,64,68],id=temes[num-19];
 if(m.kind==='sinia'){
  const ang=(y>360?1:-1)*Math.PI*u;
  pic('e-noria',x,360,301,301,ang);
  pic('03-tambor',x,360,102,102,ang);
  disc(x,360,40,'#613262','#ffdb81',3);
  const a=p.agulles[0].key;
  estampa(conte.opcions[claus.indexOf(a)][cfg[a]],x,360,68);
  return;
 }
 const marge=78;
 if(num===21){
  if(entra)light(x,h,91,'#b3ffff');
  for(let j=0;j<7;j++){
   const k=(j/7+(reduced.matches?0:clock*.18))%1;
   disc(x+64*Math.sin(j*4+2*k),547-k*354,4+4*k,'#78f9ff55','#ddffff99',1.8);
  }
  disc(x,h+12,51,'#67fbff35','#bbfff4',3);
  disc(x-28,h-18,7,'#fffdf9cc');
  estampa(id,x,h+54,85);
 }else if(num===22){
  const pos=h-67;
  for(const d of [-1,1])cord([x+d*25,pos],[x+d*32,h+17],2);
  estampa(id,x,pos,106);
 }else if(num===24){
  light(x,h-25,83,'#ffec69');
  for(const d of [-1,1])estampa(id,x+d*47,h-31+3*Math.sin(u*19),59,-d*.20,d===1);
  cord([x-33,h-14],[x-33,h+19],2);cord([x+33,h-14],[x+33,h+19],2);
 }else{
  for(const d of [-1,1]){
   const j=x+d*marge;
   cord([j,149],[j,584],3);
   pic('03-tambor',j,148,42,42,TAU*u);
   pic('06-roseta',j,h+20,26);
  }
  for(const d of [-1,1]){
   cord([x+d*64,h+19],[x+d*64,h+88],3.2);
   pic('06-roseta',x+d*marge,586,17);
  }
  base(x,h+89,148);
  estampa(id,x,h+51,num===23?102:76);
  base(x,h+20,172);
 }
 cup(x,h-7,71);
}
function detalls(p,b,actiu){
 transport(p,b,actiu);
 for(const {centre:[x,y],rad,r} of p.rodes){
  const gira=actiu&&r.id===b.track;
  const d=Math.min(74,rad*1.30);
  const angle=gira?Math.atan2(b.y-y,b.x-x):0;
  if(gira)light(x,y,rad*1.4);
  pic('01-wheel',x,y,d,d,angle);
  pic('06-roseta',x,y,d*.44);
 }
 for(const z of p.fites){
  const t=actiu?age(z.id):-1;
  const u=t<0?0:smooth(t/.65),salta=reduced.matches?0:Math.sin(u*Math.PI);
  const x=z.x,y=z.y+7;
  if(u>0&&u<1)light(x,y,59*salta);
  if(z.tipus===3){
   flecha(x,y,z.angle,.56+salta*.29);
  }else{
   pic('03-tambor',x,y,36,36,u*TAU);
   if(z.tipus===1)pic('06-roseta',x,y,30,30,-u*TAU);
   else estampa(z.tipus===0?'05-estrella':'05-campana',x,y-24*salta,27+salta*14,salta*.65);
  }
 }
 for(const a of p.agulles){
  const triat=cfg[a.key],z=a.opcions[triat],t=a.editedAt===undefined?8:clock-a.editedAt;
  const viu=actiu&&!sim.locks[a.idx]&&(sim.phase==='ready'||!copia);
  if(t<1.38&&!reduced.matches&&viu){
   for(let i=0;i<6;i++){
    const u=t-.054*i;
    if(u>=0&&u<1)light(...at(z.r,u*z.r.len),28-i*2);
   }
  }
  for(const [j,o] of a.opcions.entries()){
   const x=o.x,y=o.y,escollit=j===triat;
   const trobat=actiu&&escollit?age('trobat'+a.idx):-1;
   if(escollit)light(x,y,52);
   if(viu&&guide?.a===a)glow(x,y,42+3*Math.sin(reduced.matches?0:clock*5));
   pic('03-tambor',x,y,68);
   const g=c.createLinearGradient(x,y-28,x,y+28);
   g.addColorStop(0,escollit?'#fffef3':'#36234d');g.addColorStop(1,escollit?'#ffc645':'#8c538f');
   disc(x,y,28,g,escollit?'#fffbd9':'#f5ba66',2);
   const id=conte.opcions[claus.indexOf(a.key)][j];
   estampa(id,x,y,escollit?53:44);
   if(trobat>=0){
    disc(x+22,y+21,10,'#4e852d','#fff3ab',2);
    path('M'+[x+17,y+21]+'l4 4 7 -9','#fff',3);
   }
  }
  const {x,y}=a;
  const f=reduced.matches?1:smooth(t/.24),ori=a.opcions[a.anterior??triat].angle;
  const angle=ori+Math.atan2(Math.sin(z.angle-ori),Math.cos(z.angle-ori))*f;
  pic('03-tambor',x,y,59,59,f*Math.PI);
  disc(x,y,20,'#70330d','#ffd978',2);flecha(x,y,angle,.92);
  if(viu)turnMark(x,y,29,triat);
  if(drag?.a===a){glow(x,y,36);path('M'+[x,y]+'L'+drag.p,'#ffe79d',4,[5,6])}
 }
}
function records(){
 const tot=tries();
 for(let i=0;i<6;i++){
  const [x,y]=quin(i);
  if(i)cord([x-51,y],[x-24,y]);
  const act=i===tram;
  if(act)light(x,y,48);
  pic('03-tambor',x,y,67);
  disc(x,y,26,act?'#ffde82':i<arribats?'#ffebc1':'#58345e',act?'#fffcca':'#ec9e48',2);
  const fet=i<arribats||copia;
  const n=fet?2:act?sim.recollits.length:0;
  if(n){
   for(let j=0;j<n;j++)estampa(tot[2*i+j],x+(n===1?0:j?11:-11),y+(n===1?0:j?6:-6),n===1?40:32);
  }else if(act){
   pic('01-vein',x,y,37);pic('01-shine',x,y,37);
  }else{
   const a=taulers[i].agulles;
   if(a.some(o=>o.tocat)){
    for(let j=0;j<2;j++)estampa(tot[i*2+j],x+(j?10:-10),y+(j?6:-6),32);
   }
   else estampa('05-estrella',x,y,31);
  }
  if(act)flecha(x,y-40,Math.PI/2,.55);
  else if(guide?.estels&&i>arribats)glow(x,y,34);
 }
}
function pinta(){
 if(dirty){bancades(fons,pla,tram);dirty=false;preparat=-1}
 c.setTransform(S,0,0,S,0,0);
 const b=sim.balls[0],temps=sim.time-sim.end;
 const fi=sim.phase==='encore'||sim.phase==='done';
 const fos=fi?(reduced.matches?1:smooth((temps-.28)/.57)):0;
 pic(level.bg,640,360,1280,720);
 if(fos<1){
  const viatja=b.mode==='pont',u=viatja?b.age/1.26:0;
  const dx=1280*(reduced.matches?+(u>=.5):smooth(u));
  alpha(1-fos,()=>{
   c.save();c.translate(-dx,0);
   c.drawImage(fons,0,0,1280,720);
   detalls(pla,b,true);
   if(viatja){
    if(preparat!==tram+1){preparat=tram+1;bancades(entrant,taulers[tram+1],tram+1)}
    c.save();c.translate(1280,0);
    c.drawImage(entrant,0,0,1280,720);detalls(taulers[tram+1],b,false);
    c.restore();
   }
   for(const [j,a] of sim.recollits.entries()){
    if(!a)continue;
    blip('trobat'+j,a.x,a.y);
    const u=smooth((sim.time-a.t)/.87);
    if(u<1&&!reduced.matches){
     const [x,y]=quin(tram);
     estampa(a.id,a.x+(x-a.x)*u,a.y+(y-a.y)*u-59*Math.sin(u*Math.PI),65-34*u);
    }
   }
   if((guide&&!guide.a)||aturada)glow(b.x,b.y,42);
   c.save();c.translate(b.x,b.y);c.scale(.79,.79);c.translate(-b.x,-b.y);
   marble(reduced.matches||rails[b.track]?.portador?{...b,trail:[]}:b);
   c.restore();
   if(pla.central&&pla.central.r.id===b.track){
    if(pla.central.kind==='sinia'){
     c.save();c.translate(pla.central.x,360);
     const angle=(pla.central.y>360?1:-1)*Math.PI*b.s/pla.central.r.len;
     c.rotate(angle);c.scale(301/568,301/568);c.translate(-284,-284);
     const cp=new Path2D(pla.central.y>360?'M241 499 Q284 518 327 499 L324 531 Q318 557 284 564 Q250 558 245 531Z':'M241 22 Q284 49 327 22 L324 53 Q318 79 284 86 Q250 79 245 53Z');
     c.clip(cp);alpha(.8,()=>c.drawImage(art['e-noria'],0,0));c.restore();
    }else cup(b.x,b.y-7,71,true);
   }
   if(b.mode==='stop')cup(b.x,b.y-5,83,true);
   c.restore();
  });
 }
 if(fos)alpha(fos,()=>desenllac(num,tries(),Math.max(0,temps-.31)));
 records();
}
