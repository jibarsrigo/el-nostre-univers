'use strict';
// Cada medalló actua quan la bola passa pel seu palpador. El commutador selecciona l'anada o la tornada.
const cast=['01-rabbit','04-repos','02-barca','e-carrusel','e-flors','05-estrella'];
const stages=[671,992];
start('font');
rail('font','M74 123 Q146 122 199 154',chosenRoute('llum','volta','dret'));
fork('llum',199,154,.06,1.26);
rail('volta','M199 154 C290 179 351 95 413 155 C470 227 357 256 277 262',b=>{effect('focus',389,174,'bell');return 'pont'},'glass',{active:()=>!cfg.llum});
rail('dret','M199 154 Q214 215 277 262',b=>{effect('estel',245,224,'land');return 'pont'},'wood',{active:()=>cfg.llum});
gap('pont','M277 262 L139 277','accio',[119,537]);
rail('accio','M139 277 C39 280 41 382 127 389 Q189 393 257 361',b=>{
 effect('pestell',257,361,'tilt');
 if(!cfg.corda){wrong(b,'corda',395,262);return}
 b.mode='wait';b.age=0;
});
slot('corda',282,538,[391,267],'06-barrera',116,22);
rail('telons','M257 361 Q338 329 458 388 L540 405','primer');
rail('primer','M540 405 Q631 410 671 418',b=>act(b,0,'meitat',false),'glass');
rail('meitat','M671 418 C810 438 881 372 992 418',b=>act(b,1,'final',false),'glass');
rail('final','M992 418 C1106 465 1196 354 1216 430 Q1246 521 992 507',b=>act(b,1,'retorn',true));
rail('retorn','M992 507 C901 497 821 544 671 523',b=>act(b,0,'bis',true));
rail('bis','M671 523 Q588 518 525 479',chosenRoute('fi','confeti','pluja'),'wood');
fork('fi',525,479,3.22,2.01);
rail('confeti','M525 479 C449 455 413 444 398 511 Q386 568 442 586',b=>finish(b,'confeti'),'glass',{active:()=>!cfg.fi});
rail('pluja','M525 479 Q497 551 442 586',b=>finish(b,'pluja'),'wood',{active:()=>cfg.fi});
anchors.push([136,136,.37],[359,244,-.34],[142,389,.01],[489,395,.18],[810,413,-.17],[1075,431,-.12],[1109,501,-.15],[806,525,0]);
slot('corretja',1171,574,[476,251],'03-tambor',57,57);
const down=()=>cfg.ordre===1;
dial('ordre',830,463,2,'03-tambor',{angles:[-.90,2.24]});
for(let i=0;i<2;i++){
 dial('acte'+i,stages[i],349,7,'05-cor',{touch:58,paint(x,y,v){
  pic('05-cor',x,y,73);
  if(!v)socket(x,y,21);
  else pic(cast[v-1],x,y,48,48);
 }});
}
for(const [i,img] of cast.entries()){
 controls.push({key:'figura'+i,kind:'prop',loc:()=>[582+i*90,588],touch:41,img,index:i+1});
}
function finish(b,kind){
 if(age('obert')>=0&&age('acte0')>=0&&age('acte1')>=0){
  effect(kind,440,575,'bell');stamp('salut',440,570);
 }else wrong(b,'corretja',476,251);
}
function act(b,i,exit,back){
 if(down()===back){
  if(!cfg['acte'+i]){wrong(b,'acte'+i,stages[i],349);return}
  effect('acte'+i,stages[i],310,['','laugh','jump','splash','spin','land','bell'][cfg['acte'+i]]);
 }
 return exit;
}
const openStage=()=>cfg.corda&&cfg.corretja?smooth(age('pestell')/1.05):0;
function showAct(x,i){
 const v=cfg['acte'+i],t=age('acte'+i),u=smooth(t/.32);
 const q=t>=0&&!reduced.matches?Math.sin(t*5):0;
 pic('e-teatre',x,239,331,293);
 if(t>=0){
  alpha(.48,()=>light(x,268,114,age('focus')<0?'#abffff':'#ffd89c'));
  if(v===1){
   pic('01-rabbit',x,279-17*u-Math.abs(q)*9,87*u,117*u,q*.13);
  }else if(v===2){
   const f=Math.min(1,t/1.1),k=Math.sin(f*Math.PI);
   pic('04-fulla',x,301,117,30);
   pic(k>.15?'04-vol':'04-repos',x-24+48*f,269-65*k,82,63,-k*.43);
  }else if(v===3){
   pic('06-ones',x,292,149,27);
   pic('02-barca',x+18*q,260+5*q,112,74,q*.12);
  }else if(v===4){
   carousel(x,252,116,t,1);
  }else if(v===5){
   pic('e-flors',x,272,100,77,q*.25);burst(x,244,t,'e-flor',23,83,74);
  }else{
   pic('05-estrella',x,249,98,98,t*1.6);burst(x,249,t,'05-estrella',14,80,87);
  }
  if(age('salut')>=0){
   burst(x,220,age('salut'),age('confeti')>=0?'05-estrella':'e-flor',23,138,238);
  }
 }
 const h=Math.max(16,157*(1-openStage()));pic('e-telo',x,173+h/2,165,h);
 if(chosen?.kind==='prop')glow(x,349,38);
}
build({
 num:12,goal:'OBRE EL TELÓ I TRIA DUES SORPRESES!',
 images:[...cast,'e-telo','e-teatre','04-vol','04-fulla','e-flor','05-cor','e-palanca'],
 step(b){
  if(b.mode!=='wait')return;
  b.age+=dt;
  if(!cfg.corretja&&b.age>.45){wrong(b,'corretja',476,252);return}
  if(openStage()===1){effect('obert',473,170,'release');b.v=345;follow(b,'telons')}
 },
 won:()=>age('salut')>=0,encore:2.55,
 put(prop,p){
  const i=stages.findIndex(x=>Math.abs(p[0]-x)<139&&p[1]>=121&&p[1]<=395);
  if(i<0)return false;
  changed(control('acte'+i),prop.index);return true;
 },
 help(){
  if(!cfg.pont)return ['pont','UNEIX LES DUES RAMPES.'];
  if(!cfg.corda)return ['corda','CONNECTA LA PALANCA AMB LA RODA.'];
  if(!cfg.corretja)return ['corretja','POSA LA RODA PETITA ENTRE LES ALTRES DUES.'];
  for(const i of down()?[1,0]:[0,1]){
   if(!cfg['acte'+i])return [chosen?.kind==='prop'?chosen.key:'figura'+i,'TRIA UNA FIGURA I POSA-LA AL TEATRE.',[stages[i],349]];
  }
  return ['go','TOCA LA CANICA PER COMENÇAR LA FUNCIÓ!'];
 },
 back(){
  pillar(137,146,386);pillar(340,174,355);pillar(470,351,467);
  for(const x of stages){pillar(x,345,542);base(x,383,225)}
  banc(119,565,143,false);banc(282,565,143,false);banc(1170,601,131,false);
  base(808,615,560);
  cord([259,364],[339,324]);cord([438,209],[473,183]);
  cord([474,171],[1073,171]);
  if(!cfg.corda)path('M339 324L439 209','#ffeaac',4,[6,9]);
  if(!cfg.corretja)path('M476 175V323','#ffeaac',4,[7,9]);
  if(cfg.corda)pic('06-barrera',391,267,166,19,-.84);
  if(cfg.corretja){
   for(const x of [457,495])cord([x,175],[x,323]);
  }
  pic('05-campana',351,203,60,67);
 },
 behind(){
  const v=smooth(age('pestell')/.56);
  pic('e-palanca',296,338,34,90,-.43+v);
  if(cfg.corretja)pic('03-tambor',476,251,58,58,-v*6);
  for(const [x,y] of [[337,324],[440,207],[476,175],[476,323]])pic('06-roseta',x,y,x===476?51:29,x===476?51:29,v*4);
  for(let i=0;i<2;i++){
   const x=stages[i];
   showAct(x,i);
   pic('06-barrera',x,down()?445:390,down()?112:52,13,Math.PI/2);
   pic('06-roseta',x,down()?520:423,29,29,Math.max(0,age('acte'+i))*3);
   flecha(x+54,down()?517:424,down()?Math.PI:0,.74);
  }
  for(const a of controls.filter(a=>a.kind==='prop')){
   pic('05-cor',...a.loc(),68);pic(a.img,...a.loc(),48,49);
  }
  cup(442,586,80);
 },
 front(){if(age('salut')>=0)cup(442,586,80,true)}
}).catch(Pont.error);

// La versió anterior del document només té TORNAR en acabar la funció.
if($('secondary').hasAttribute('data-next'))$('secondary').onclick=()=>{
 if(!pausaTeatre(true))return;
 if(parent===window)location.replace('../13/index.html?so='+(Pont.silenci?'0':'1'));
 else Pont.sortir(true);
};

// Quan el taller és obert, conservam la funció en aquest document sense animar-la.
function pausaTeatre(pausa){
 if(sim.phase!=='done'||drag||closed===pausa)return false;
 closed=pausa;cancelAnimationFrame(frame);last=0;
 if(pausa)Pont.atura();
 else if(!document.hidden)frame=requestAnimationFrame(loop);
 return true;
}
