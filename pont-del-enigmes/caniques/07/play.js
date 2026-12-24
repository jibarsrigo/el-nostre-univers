'use strict';
// Dos recorreguts independents units per una transmissió. Cada desviador tria una sorpresa.
start('font');start('diposit');
rail('font','M79 131 C144 131 166 171 263 175',chosenRoute('ram','campana','rosa'));
fork('ram',263,175,0,1.22);
rail('campana','M263 175 C384 167 501 108 552 181 C599 251 517 283 432 292',b=>{effect('bell',507,159,'bell');return 'baix'},'wood',{active:()=>!cfg.ram});
rail('rosa','M263 175 C281 286 326 307 432 292',b=>{effect('rosa',331,258,'land');return 'baix'},'glass',{active:()=>cfg.ram});
rail('baix','M432 292 Q405 296 353 304','pont');
gap('pont','M353 304 L207 330','gir',[199,546]);
rail('gir','M207 330 C18 349 55 485 183 459 S363 405 479 464',b=>{
 effect('palanqueta',491,447,'tilt');
 if(!cfg.corda)wrong(b,'corda',586,322);
});
slot('corda',398,546,[580,317],'06-barrera',116,22);
rail('diposit','M708 135 C814 129 812 175 901 181',chosenRoute('branca','sol','nit'),'glass');
fork('branca',901,181,0,1.30);
rail('sol','M901 181 C1003 177 1115 108 1177 176 S1179 301 1044 297 L965 294',b=>{effect('sol',1169,180,'land');return 'colze'},'wood',{active:()=>!cfg.branca});
rail('nit','M901 181 Q916 254 982 263 Q1023 272 965 294',b=>{effect('nit',958,231,'cam');return 'colze'},'glass',{active:()=>cfg.branca});
rail('colze','M965 294 C895 296 764 240 735 332 Q707 398 828 399','final','glass');
gap('final','M828 399 L973 417','cistell',[772,546],'glass',84);
rail('cistell','M973 417 Q1034 425 1102 390',b=>{
 effect('pluja',1102,391,'splash');
});
anchors.push([158,151,.37],[413,145,-.12],[126,452,.42],[796,153,.5],[1117,296,.03],[740,373,.7]);
const lever=()=>smooth(age('palanqueta')/.4);
build({
 num:7,goal:'FES PLOUR PÈTALS DAMUNT ELS RATOLINS!',
 images:['01-tinet','01-meli','01-tinet-aire','01-meli-riu','e-flors','e-flor','e-palanca','05-petal'],
 tick(){
  if(cfg.corda&&sim.balls[1].mode==='hold'&&age('palanqueta')>=.41){
   follow(sim.balls[1],'diposit');effect('obert',706,139,'release');
  }
 },
 busy:()=>cfg.corda&&age('palanqueta')>=0&&sim.balls[1].mode==='hold',
 won:()=>age('pluja')>=0,encore:2.55,
 help(){
  if(!cfg.pont)return ['pont','POSA EL TRAM DE FUSTA AL PRIMER BUIT.'];
  if(!cfg.corda)return ['corda','UNEIX LA PALANCA AMB LA COMPORTA.'];
  if(!cfg.final)return ['final','COMPLETA EL CAMÍ DE VIDRE.'];
  return ['go','TOCA LA CANICA LILA!'];
 },
 back(){
  for(const [x,y,z] of [[144,162,454],[463,150,310],[326,448,526],[799,152,399],[1118,169,304],[1092,419,538]])pillar(x,y,z);
  for(const [x,y] of [[199,546],[398,546],[772,546]])banc(x,y+26,147);
  banc(1114,566,245);
  cord([490,434],[536,385]);cord([624,249],[684,164]);
  if(!cfg.corda)path('M536 385L624 249','#fff2ab',5,[7,9]);
  
  pic('e-flor',346,222,68,64);pic('05-estrella',1128,211,54);
  pic('05-petal',987,217,32,55);
 },
 behind(){
  const v=lever(),lift=cfg.corda?v:0;
  const bell=age('bell');
  pic('05-campana',480,202,60,65,bell>0?Math.sin(bell*21)*.48*Math.exp(-bell*3):0);
  if(cfg.corda)pic('06-barrera',580,317-8*v,175,17,-.995);
  for(const [x,y] of [[536,385],[624,249]])pic('06-roseta',x,y-8*lift,31,31,lift*2);
  pic('06-barrera',742,133-61*lift,68,16,Math.PI/2);
  pic('06-roseta',742,163-61*lift,24);
  pic('e-palanca',509+12*v,443,39,103,-.42+.85*v);
  cup(478,461);
  const a=age('pluja'),show=a>.2,up=smooth(a/.46);
  const left=age('sol')>=0;
  const bounce=show&&!reduced.matches?Math.abs(Math.sin(Math.min(2,a)*Math.PI*2))*15:0;
  pic(show?'01-tinet-aire':'01-tinet',1058,510-bounce,98,113);
  pic(show?'01-meli-riu':'01-meli',1167,508-bounce*.7,92,115);
  pic('e-flors',1114,379,155,119,(left?-1:1)*up*1.72);
  if(a>=0)cup(1102,391,60);
 },
 front(){
  if(age('palanqueta')>=0)cup(478,461,75,true);
  const a=age('pluja');
  if(a<0)return;
  cup(1102,391,60,true);
  const x=age('sol')>=0?1070:1154;
  burst(x,371,a,'e-flor',30,145,250);
  burst(x,366,a-.18,age('rosa')>=0?'05-petal':'05-estrella',19,137,255);
  if(a>1.75){
   for(let i=0;i<8;i++)pic('e-flor',1011+i*29,559-4*(i%2),18,17,i);
   pic('e-flor',x+6,462,24,24,.34);
  }
 }
}).catch(Pont.error);
