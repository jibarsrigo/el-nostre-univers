'use strict';
// Dos plans sense cap port comú. El moll de baix carrega l'impuls per a la pujada.
start('petal','e-flor');start('nit','e-lluna');
rail('petal','M73 122 Q111 119 166 144',chosenRoute('cel','balco','baixada'),'glass');
fork('cel',166,144,0,1.31);
rail('balco','M166 144 C284 141 349 113 365 163 C389 247 106 151 105 232 C104 290 222 253 317 248',b=>{effect('roses',329,146,'land');return 'incorpora'},'glass',{active:()=>!cfg.cel});
rail('baixada','M166 144 Q213 221 317 248','incorpora','wood',{active:()=>cfg.cel});
rail('incorpora','M317 248 Q378 243 433 249','arc','glass');
gap('arc','M433 249 C539 247 602 291 689 371 Q742 424 851 434','volada',[582,550],'glass',140);
rail('volada','M851 434 Q1017 474 1146 429',b=>arrive(b,1),'glass');
rail('nit','M73 327 C134 328 146 357 203 363',chosenRoute('sota','revolt','recta'));
fork('sota',203,363,.06,1.34);
rail('revolt','M203 363 C265 359 323 312 345 358 C370 426 114 375 107 444 Q102 502 246 480',b=>{effect('pols',325,355,'bell');return 'enllac'},'wood',{active:()=>!cfg.sota});
rail('recta','M203 363 C202 422 212 459 246 480','enllac','glass',{active:()=>cfg.sota});
gap('enllac','M246 480 L374 491','molla',[178,549]);
rail('molla','M374 491 Q442 493 456 444',b=>{
 effect('salt',456,456,'jump');
 b.v=cfg.impuls?697:286;
 return 'pujada';
});
rail('pujada','M456 444 C545 310 709 240 832 220',b=>{effect('lluna',831,216,'visible');return 'cim'},'wood',{z:-1,limit:735,brake:'impuls'});
rail('cim','M832 220 C905 192 916 127 995 151 S1066 225 1146 229',b=>arrive(b,0),'wood',{limit:530});
dial('impuls',430,546,2,'03-tambor',{angles:[.55,-.92]});
dial('destins',1146,329,2,'01-wheel',{paint(x,y,v){
 const turn=control('destins').editedAt;
 const q=turn===undefined||reduced.matches?1:smooth((clock-turn)/.32);
 pic('01-wheel',x,y,210,210,(v+q-1)*Math.PI);
 pic('03-tambor',x,y,64,64);disc(x,y,21,'#663316','#ffdd8e',2);
 flecha(x,y,v?Math.PI:0,.94);
 for(let i=0;i<2;i++){
  const h=229+i*200;
  const a=(q-1)*Math.PI+Math.PI*i;
  pic(i===v?'e-flor':'e-lluna',1204+Math.sin(a)*33,300-100*Math.cos(a),66,67);
  cup(x,h,89);
 }
}});
anchors.push([273,136,-.13],[295,250,0],[138,478,.31],[789,230,-.18],[982,149,.14],[1000,454,0]);
function arrive(b,index){
 const dest=index===cfg.destins?'e-flor':'e-lluna';
 if(dest===b.mark)effect(b.mark,b.x,b.y,'bell');
 else wrong(b,'destins',b.x,b.y);
}
function bridge(){
 if(!cfg.arc)return;
 track(rails.arc);
 joint(433,249,0);joint(851,434,.06);
 pic('03-anella',647,357,37,11,.72);
}
build({
 num:9,goal:'CADA CANICA AL SEU SÍMBOL!',together:true,
 images:['e-lluna','e-flor','e-molla','05-petal'],
 won:()=>age('e-flor')>=0&&age('e-lluna')>=0,
 help(){
  if(!cfg.enllac)return ['enllac','DU LA RAMPA FINS AL MOLL.'];
  if(!cfg.arc)return ['arc','PASSA PER DAMUNT AMB L’ARC DE VIDRE.'];
  if(!cfg.impuls)return ['impuls','DONA MÉS FORÇA AL MOLL!'];
  if(!cfg.destins)return ['destins','GIRA LA RODA DE LA FLOR I LA LLUNA.'];
  return ['go','TOCA LA CANICA DE LA FLOR!'];
 },
 back(){
  for(const [x,y,z] of [[121,145,477],[334,165,482],[423,254,481],[836,220,470],[985,167,464],[1146,336,549]])pillar(x,y,z);
  for(const x of [178,582])banc(x,577,152);
  banc(1146,552,157);
  pic('e-flor',402,200,42);pic('e-lluna',373,313,53,55);
  pic('06-barrera',470,519,85,14,-.94);
 },
 behind(){
  const t=age('salt');
  const h=cfg.impuls?52+(t>=0?30*Math.exp(-t*3)*Math.sin(t*23):0):75;
  pic('e-molla',472,514-h/2,50,h,.39);
  if(cfg.impuls)alpha(.8,()=>light(458,451,56));
  if(!cfg.arc)path('M433 261 C539 259 602 303 689 383 Q742 436 851 446','#ffedb9',4,[6,9]);
  pic('e-flor',80,194,44);pic('e-lluna',71,392,44,49);
  if(age('roses')>=0)burst(313,145,age('roses'),'e-flor',12,98,106);
  if(age('pols')>=0)burst(321,365,age('pols'),'05-estrella',12,96,103);
 },
 over(){if(cfg.arc&&sim.balls[1].track==='pujada')bridge()},
 front(){
  for(const [i,m] of ['e-lluna','e-flor'].entries()){
   const t=age(m);if(t>=0){cup(1146,229+200*i,89,true);alpha(.33,()=>light(1203,200+200*i,43));burst(1139,215+200*i,t,i?'e-flor':'05-estrella',18,105,109)}
  }
 }
}).catch(Pont.error);
