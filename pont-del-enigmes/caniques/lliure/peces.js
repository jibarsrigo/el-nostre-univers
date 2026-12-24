'use strict';
// Ports de la maqueta. Les coordenades són les del dibuix, inclòs el pont a dos pisos.
// Cada canal té entrada, sortida i sentit. Només s'uneixen ports coincidents.
const Invent=(()=>{
const X=52,Y=150,W=98,H=102,cols=12,rows=4;
const xy=(x,y)=>[X+x*W,Y+y*H];
const kinds={},boxes=[[],[],[]];
const needed=['l-invent','l-calaix','03-vidre','01-bucket','01-lip','e-noria','e-molla','e-palanca','e-flor','03-flor','e-flors','e-carrusel','01-rabbit','01-16','01-tinet','01-tinet-esternut','06-petit','04-vol','04-repos','04-fulla','02-barca','e-lluna','menu-01'];
function piece(group,id,label,paths,options={}){
 kinds[id]={id,label,w:1,h:1,group,paths,...options};boxes[group].push(id);
}
const line='M0 0 H98';
const down='M0 0 C56 0 42 102 98 102';
const up='M0 102 C56 102 42 0 98 0';
const lane=(d= line,mat='wood',from=0,to=0,out=1)=>({d,mat,from,to,out});
const glass=lane(line,'glass'),wood=lane();
piece(0,'wood','TRAM DE FUSTA',[wood]);
piece(0,'glass','TUB DE VIDRE',[glass]);
piece(0,'down','RAMPA',[lane(down,'wood',0,1)],{h:2});
piece(0,'curve','REVOLT',[lane('M0 0 C97 0 97 102 0 102','wood',0,1,-1)],{h:2});
piece(0,'spiral','ESPIRAL',[lane('M0 0 C88 0 174 -16 170 34 C166 86 13 83 21 41 C29 4 141 21 138 50 Q134 102 196 102','glass',0,1)],{w:2,h:2});
piece(0,'wave','ONES',[lane('M0 0 C44 0 58 24 98 6 S153 -16 196 0','glass')],{w:2});
piece(0,'cross','PONT',[lane('M0 0 C90 0 106 102 196 102','glass',0,1),lane('M0 102 C90 102 106 0 196 0','wood',1,0)],{w:2,h:2});
piece(0,'cup','COPA',[lane('M0 0 H51','glass')],{end:true,sound:'arrival'});
piece(1,'wheel','NÒRIA',[lane('M0 204 H98 A102 102 0 0 1 98 0 H196','glass',2)],{w:2,h:3,sound:'spin'});
piece(1,'fork','DESVIAMENT',[wood,lane(down,'glass',0,1)],{h:2,sound:'cam'});
piece(1,'spring','MOLLA',[lane(up,'wood',1)],{h:2,sound:'jump'});
piece(1,'bell','CAMPANA',[wood],{sound:'bell'});
piece(1,'rose','FLOR ROSA',[glass],{sound:'bell'});
piece(1,'gold','FLOR DAURADA',[wood],{sound:'arrival'});
piece(1,'lift','ASCENSOR',[lane('M0 102 H49 V0 H98','glass',1)],{h:2,sound:'load'});
piece(1,'lever','PALANCA',[wood],{sound:'tilt'});
for(const [id,label,icon,sound] of [
 ['rabbit','CONILL','01-rabbit','rabbit'],['frog','GRANOTA','04-repos','jump'],
 ['boat','BARCA','02-barca','splash'],['duck','ANEGUET','06-petit','quac'],
 ['tinet','EN TINET','01-tinet','sneeze'],['horses','CAVALLETS','e-carrusel','spin'],
 ['petals','PLUJA DE PÈTALS','e-flors','land'],['stars','ESTRELLES','05-estrella','visible']
])piece(2,id,label,[['frog','boat','duck','stars'].includes(id)?glass:wood],{icon,sound});
const kind=p=>kinds[p.k];
const box=p=>{const m=kind(p);return [X+p.x*W,Y+p.y*H-H/2,m.w*W,m.h*H]};
function fits(list,p,minCol=0){
 if(!Object.hasOwn(kinds,p.k)||!Number.isInteger(p.x)||!Number.isInteger(p.y)||![1,-1].includes(p.d)||![0,1].includes(p.v))return false;
 const a=kind(p);
 return p.x>=minCol&&p.x+a.w<=cols&&p.y>=0&&p.y+a.h<=rows&&!list.some(q=>{
  const b=kind(q);
  return p.x<q.x+b.w&&p.x+a.w>q.x&&p.y<q.y+b.h&&p.y+a.h>q.y;
 });
}
function origin(p){return p.x+(p.d===1?0:kind(p).w)}
function ports(p){
 const a=kind(p);
 return a.paths.map((t,i)=>({
  p,i,in:[origin(p),p.y+t.from,p.d],
  out:a.end?null:[p.x+(p.d*t.out===1?a.w:0),p.y+t.to,p.d*t.out],
  on:p.k!=='fork'||p.v===i
 }));
}
const key=q=>q.join(':');
const initial=m=>[m.copy?7:0,m.row,1];
function network(m){
 const list=m.tiles.flatMap(ports).filter(q=>q.on);
 const entries=new Map(list.map(q=>[key(q.in),q]));
 const ends=[initial(m),...list.map(q=>q.out).filter(Boolean)];
 const loose=ends.filter(z=>!entries.has(key(z))&&z[0]+(z[2]<0?-1:0)>=(m.copy?7:0)&&z[0]+(z[2]>0?1:0)<=cols);
 return {entries,loose,ends};
}
// Totes les corbes, tant al calaix com al tauler, surten dels mateixos camins SVG.
function prepare(){
 for(const a of Object.values(kinds))a.curves=a.paths.map((l,i)=>rail(a.id+i,l.d,null,l.mat,{limit:535}));
}
function local(p,fn){
 const [x,y]=xy(origin(p),p.y);
 c.save();c.translate(x,y);c.scale(p.d,1);fn();c.restore();
}
// La copa de la nòria forma part de la pintura. El trajecte físic conserva
// el radi 102 i els ports; sols ajustam la representació mentre la copa la duu.
const copaVidre=new Path2D('M242 500 Q284 517 326 500 L322 525 Q318 544 305 547 L263 547 Q248 543 245 525Z');
const copaLlauto=new Path2D('M241 499 L248 503 L253 526 Q258 542 284 542 Q310 542 316 526 L320 503 L327 499 L324 531 Q320 560 284 564 Q248 560 244 531Z');
function wheelBall(p,b,phase){
 const q=phase*Math.PI,t=smooth(Math.min(phase,1-phase)*16);
 const [ox,oy]=xy(origin(p),p.y);
 const x=ox+p.d*(98-87*Math.sin(q)),y=oy+102+87*Math.cos(q);
 return [b.x+(x-b.x)*t,b.y+(y-b.y)*t,39-10*t];
}
function wheelFront(p,phase){
 local(p,()=>{
  const img=art['e-noria'];
  c.translate(98,102);c.rotate(phase*Math.PI);c.scale(207/568,207/568);c.translate(-284,-284);
  c.save();c.clip(copaVidre);c.globalAlpha*=.48;c.drawImage(img,0,0);c.restore();
  c.save();c.clip(copaLlauto);c.drawImage(img,0,0);c.restore();
 });
}
function machineArt(p,t=-1,phase=0,icon=false){
 const a=kind(p),on=t>=0,act=on&&!reduced.matches,osc=act?Math.sin(Math.min(1,t/.72)*Math.PI):0;
 const x=49;let y=-22;
 if(a.group===2){
  if(on)alpha(.64,()=>light(x,-22,61));
  if(p.k==='rabbit'){
   if(on||icon)pic(a.icon,x,-23-29*osc,45,57);
   else pic('01-rabbit',x,-17,30,39);
   pic('01-16',x,-3,54,41);
  }else if(p.k==='frog'){
   pic('04-fulla',x,-4,77,21);pic(osc>.16?'04-vol':a.icon,x,-22-55*osc,60,44,-.45*osc);
  }else if(p.k==='horses')carousel(x,-22,58,on?t:0,p.d);
  else if(p.k==='duck'||p.k==='boat'){
   pic('06-ones',x,-2,85,18);
   pic(a.icon,x+7*osc,-22-8*osc,p.k==='boat'?69:52,46,(act?.14*Math.sin(t*7):0));
  }else if(p.k==='tinet')pic(on&&t<.96?'01-tinet-esternut':a.icon,x,-22-8*osc,48,62,.13*osc,p.d<0);
  else{
   const star=p.k==='stars';
   pic(a.icon,x,y,star?51:65,48,star&&act?t:0);
   if(act)burst(x,-32,t,star?'05-estrella':'e-flor',19,85,97);
  }
  return;
 }
 switch(p.k){
  case 'wheel':{
   const q=phase*Math.PI;
   pic('e-noria',98,102,207,207,q);
   pic('06-roseta',98,102,39,39,q);
   if(act)light(98,102,32);
   break;
  }
  case 'lift':{
   const z=102*(1-phase);
   pic('02-pilar',49,57,23,127);pic('01-wheel',49,45,71,71,phase*TAU);
   pic('01-bucket',49,z+11,55,43);break;
  }
  case 'lever':{
   const q=(p.v?1:-1)*(.48-.78*osc);
   pic('e-palanca',49+18*Math.sin(q),-7,29,76,q);
   disc(49,12,12,'#753916','#ffdc7f',2);
   flecha(49,12,0,.53);
   break;
  }
  case 'fork':{
   const q=p.v?1.06:0;
   pic('03-tambor',32,13,49,49,q);
   disc(32,13,18,'#753916','#ffdc7f',1.8);
   flecha(32,13,q,.79);
   break;
  }
  case 'spring':pic('e-molla',36,88,49,47-18*osc,-.14);break;
  case 'cross':pic('e-molla',23,95,36,37-9*osc);break;
  case 'bell':pic('05-campana',x,y,48,47,act?.51*Math.sin(16*t)*Math.exp(-2*t):0);break;
  case 'rose':case 'gold':{
   if(on)alpha(.75,()=>light(x,y,46));
   pic(p.k==='rose'?'e-flor':'03-flor',x,y,49+14*osc,49+14*osc,osc*1.6);
   disc(x,y,6,'#fde587','#962d18',1);break;
  }
  case 'cup':cup(51,0,85);if(act)burst(51,-19,t,'05-estrella',8,44,52);break;
 }
}
function drawTrack(p){
 const a=kind(p);
 if(p.k==='wheel'||p.k==='lift'){
  const half=a.w*W/2,h=(a.h-1)*H;
  track({d:'M0 '+h+'H'+half,mat:'wood'});track({d:'M'+half+' 0H'+2*half,mat:'glass'});
 }else{
  const indexes=p.k==='fork'?[1-p.v,p.v]:a.curves.map((_,i)=>i);
  for(const i of indexes)track(a.curves[i],p.k==='fork'&&p.v!==i);
 }
 for(const v of ports(p))joint(0,(v.in[1]-p.y)*H,0,9);
 if(a.end)return;
 for(const v of ports(p))if(v.on)joint(v.out[0]===origin(p)?0:a.w*W,(v.out[1]-p.y)*H,0,9);
}
function icon(canvas,k){
 const a=kinds[k],prev=c;c=canvas.getContext('2d');
 c.save();c.translate(canvas.width/2,canvas.height/2);
 const scale=Math.min(canvas.width/(a.w*W+33),canvas.height/((a.h-1)*H+104));
 c.scale(scale,scale);c.translate(-a.w*W/2,-(a.h-1)*H/2+(a.group?5:-9));
 const p={k,x:0,y:0,d:1,v:0};
 drawTrack(p);machineArt(p,-1,0,true);c.restore();c=prev;
}
function roller(m){
 const net=network(m),start=initial(m);
 const b={x:xy(...start)[0],y:xy(...start)[1],i:0,mode:'hold',spin:0,trail:[],distance:0,visits:[],v:248};
 const run={time:0,b,part:null,events:[],phase:'ready',issue:null,active:new Map(),progress:new Map(),turns:new Set()};
 function end(why){
  b.mode='stop';run.phase=why;run.end=run.time;
 }
 function enter(port){
  const q=net.entries.get(key(port));
  if(!q){
   if(run.part&&kind(run.part.p).group===2){end('finish');return}
   run.issue=[b.x,b.y];b.mode='fall';b.vx=port[2]*Math.min(86,b.v*.24);b.vy=30;
   Pont.so('hidden');return;
  }
  const {p,i}=q,a=kind(p);
  b.mode='run';run.part=q;
  const r=a.curves[i];
  const id=m.tiles.indexOf(p);
  b.visits.push(id);
  if(run.turns.has(q)){end('loop');return}
  run.turns.add(q);
  run.travel={x:0,y:a.paths[i].from*H,s:0,v:b.v,track:r.id,distance:0,spin:0};
  if(p.k==='spring'||p.k==='cross'&&i===1)run.travel.v=503;
  run.struck=false;
 }
 function hit(){
  const p=run.part.p;
  run.struck=true;
  const ev={k:p.k,index:m.tiles.indexOf(p),at:run.time};
  run.events.push(ev);run.active.set(p,ev.at);
  if(p.k==='lever')run.travel.v=p.v?152:448;
  if(kind(p).sound)Pont.so(kind(p).sound);
 }
 function tick(){
  if(run.phase==='ready')return;
  run.time+=dt;
  if(run.phase!=='go')return;
  if(b.mode==='fall'){
   b.vy+=850*dt;moveBall(b,b.x+b.vx*dt,b.y+b.vy*dt);
   if(b.y>502){Pont.so('splash');end('fall')}
   return;
  }
  const {p,i,out}=run.part,r=kind(p).curves[i],z=run.travel;
  const lift=p.k==='wheel'||p.k==='lift',half=kind(p).w*W/2;
  if(lift&&z.s>=half&&z.s<r.len-half){
   if(!run.struck)hit();
   z.v=p.k==='wheel'?163:116;
   z.s=Math.min(r.len-half,z.s+z.v*dt);
   [z.x,z.y]=at(r,z.s);run.progress.set(p,(z.s-half)/(r.len-2*half));
   if(z.s>=r.len-half)z.v=270;
  }else if(!roll(z)){
   run.issue=[b.x,b.y];end('stopped');return;
  }
  const [ox,oy]=xy(origin(p),p.y);
  moveBall(b,ox+p.d*z.x,oy+z.y);b.v=z.v;
  if(!run.struck&&!lift&&z.s>=r.len*(p.k==='spring'||p.k==='cross'?.11:p.k==='fork'?.23:.5))hit();
  if(z.s>=r.len){
   if(!out)end('finish');
   else enter(out);
  }
 }
 run.start=()=>{run.phase='go';Pont.so('start');enter(start)};
 run.tick=tick;return run;
}
return {kinds,boxes,needed,X,Y,W,H,rows,cols,xy,kind,box,ports,fits,key,initial,network,prepare,local,machineArt,drawTrack,icon,roller,wheelBall,wheelFront};
})();
