'use strict';
// Hèlix en perspectiva descendent. Un sol impuls engega els dos camins.
function lane(id,dy,mat){
 const n=i=>id+i;
 // Les dues rodes dentades també fan d'impulsores.
 const drive=(key,a,z)=>b=>{
  effect(n(key+'gir'),b.x,b.y,'cam');b.v=455;
  return cfg[n(key)]?n(z):n(a);
 };
 start(n('in'));
 rail(n('in'),'M70 '+(129+dy)+'c90 0 84 54 184 54',drive('desviament','directe','helice'),mat);
 fork(n('desviament'),254,183+dy,.94,-.98,{routes:[n('directe'),n('helice')]});
 const y=183+dy;
 const spiral='M254 '+y+'c48 -91 310 -93 310 -14 c0 78 -273 91 -273 40 c0 -45 208 -48 238 -13 Q565 '+(240+dy)+' 602 '+(235+dy);
 rail(n('helice'),spiral,()=>{effect(n('volta'),465,160+dy,'cam');return n('eix')},'glass',{active:()=>cfg[n('desviament')]});
 rail(n('directe'),'M254 '+y+'C321 '+(306+dy)+' 485 '+(299+dy)+' 602 '+(235+dy),n('eix'),mat,{active:()=>!cfg[n('desviament')]});
 rail(n('eix'),'M602 '+(235+dy)+'l34 -8',drive('fre','curt','volta2'),mat);
 fork(n('fre'),636,227+dy,.4,-.98,{routes:[n('curt'),n('volta2')]});
 rail(n('volta2'),'M636 '+(227+dy)+'c31 -79 133 -145 159 -89 c37 77 -119 76 -76 125 q39 43 139 18',b=>{effect(n('timbre'),752,148+dy,'bell');return n('topall')},mat,{active:()=>cfg[n('fre')]});
 rail(n('curt'),'M636 '+(227+dy)+'q78 79 222 54',n('topall'),'glass',{active:()=>!cfg[n('fre')]});
 rail(n('topall'),'M858 '+(281+dy)+'l36 1',b=>effect(id,b.x,b.y,id==='telo'?'tilt':'press'),mat);
 anchors.push([134,143+dy,.43],[464,127+dy,-.04],[858,281+dy,0]);
}
lane('telo',0,'wood');lane('carro',229,'wood');
dial('politja',949,153,2,'03-tambor',{angles:[.82,-.82]});
const liftTime=()=>cfg.politja?2.45:1.28;
function lift(){return smooth(age('telo')/liftTime())}
function car(){return smooth(age('carro')/.69)}
const bunny=()=>age('salut')>=0;
// La pista calcula el temps del muntatge amb la mateixa integració que la partida.
const moments=new Map();
function travel(id){
 const list=[id+'in',id+(cfg[id+'desviament']?'helice':'directe'),id+'eix',id+(cfg[id+'fre']?'volta2':'curt'),id+'topall'];
 const key=list.join('/');
 if(!moments.has(key)){
  const b={v:175,visits:[],distance:0,spin:0};let ticks=0;
  for(const name of list){
   follow(b,name);
   while(b.s<rails[name].len){
    if(!roll(b))return Infinity;
    ticks++;
   }
   if(name===id+'in'||name===id+'eix')b.v=455;
  }
  moments.set(key,ticks*dt);
 }
 return moments.get(key);
}
build({
 num:10,together:true,goal:'OBRE EL TELÓ ABANS QUE ARRIBI EL CONILL!',
 images:['e-telo','e-teatre','e-carro','01-rabbit','01-ears','03-coure'],
 tick(){
  if(lift()===1&&age('obert')<0)effect('obert',1105,235,'visible');
  if(car()===1&&age('arribada')<0){
   stamp('arribada',1099,465);
   if(lift()===1)effect('salut',1106,358,'laugh');
   else{effect('orelles',1099,471,'net');sim.fail={key:'carrodesviament',x:1100,y:475}}
  }
 },
 busy:()=>!sim.fail&&(car()<1||lift()<1),
 won:bunny,encore:2.35,
 help(){
  if(travel('telo')+liftTime()<=travel('carro')+.69)return ['go','TOCA LA CANICA DE DALT!'];
  if(cfg.telodesviament)return ['telodesviament','FES MÉS CURT EL CAMÍ DEL TELÓ.'];
  if(cfg.telofre)return ['telofre','ESCURÇA EL SEGON REVOLT DEL TELÓ.'];
  if(!cfg.carrodesviament)return ['carrodesviament','FES FER UNA VOLTA MÉS AL CONILL.'];
  if(cfg.politja)return ['politja','FES PUJAR EL TELÓ MÉS AVIAT.'];
  return ['go','TOCA LA CANICA DE DALT!'];
 },
 back(){
  for(const x of [115,384,549,747,886])pillar(x,x===747?168:150,554);
  cord([70,132],[70,381]);pic('06-barrera',70,254,224,12,Math.PI/2);
  for(const d of [0,229]){
   pic('05-campana',767,189+d,43,48);
   base(558,313+d,157);
  }
  base(1085,543,361);
  pic('e-teatre',1090,330,358,403);
  cord([892,282],[949,153]);cord([949,153],[1105,155]);
  pic('06-barrera',980,521,182,21);
 },
 behind(){
  const v=lift(),ct=car(),x=917+181*ct;
  cord([949,157],[949,205+177*v]);pic('03-coure',949,212+177*v,40,52);
  pic('05-estrella',949,209+177*v,23);
  cup(894,282,59);cup(894,511,59);
  pic('e-carro',x,505,118,43);
  const a=age('salut'),bump=a<0?0:Math.abs(Math.sin(Math.min(1.95,a)*6.45))*16;
  if(bunny()){
   const q=smooth(a/.37);
   pic('01-rabbit',1098,420-35*q-bump,108*q,154*q,Math.sin(a*7)*.09);
   burst(1090,318,a,'05-estrella',15,120,165);
  }
  const height=Math.max(16,246*(1-v));
  pic('e-telo',1092,226+height/2,179,height);
  if(!bunny()){
   const fail=age('orelles'),tilt=fail<0?0:Math.sin(Math.min(1.1,fail)*9)*.26;
   pic('01-ears',x,463+8*Math.sin(ct*Math.PI),65,43,tilt);
  }
  if(age('telo')>=0)blip('telo',948,152);
  if(age('carro')>=0)blip('carro',916,509);
 },
 front(){
  if(age('telo')>=0)cup(894,282,59,true);
  if(age('carro')>=0)cup(894,511,59,true);
 }
}).catch(Pont.error);
