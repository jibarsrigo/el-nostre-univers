'use strict';
// A partir de la molla la canica es mou lliurement fins que talla l'aro i la boca.
start('font');
rail('font','M75 132 C134 132 154 159 213 167',chosenRoute('fontana','fontalta','fontbaixa'));
fork('fontana',213,167,.04,1.30);
rail('fontalta','M213 167 C295 172 349 96 395 141 C451 212 351 251 294 253',b=>{effect('alt',383,143,'bell');return 'travessa'},'glass',{active:()=>!cfg.fontana});
rail('fontbaixa','M213 167 Q239 246 294 253','travessa','wood',{active:()=>cfg.fontana});
gap('travessa','M294 253 L159 273','baix',[155,526]);
rail('baix','M159 273 C15 292 57 437 186 410 Q352 344 405 388',b=>{
 effect('pressio',405,397,'press');b.mode='charge';b.age=0;
});
const rings=[[580,361],[580,289]],mouths=[[925,445],[766,445]];
const neck=()=>mouths[cfg.embut][0];
slide('aro',rings,{paint(x,y){cord([580,170],[580,y-71]);pic('e-aro',x,y,84,152)}});
slide('embut',mouths,{touch:63,paint(x,y){pic('e-embut',x,y+26,141,96)}});
dial('forca',321,513,2,'03-tambor',{angles:[-1.10,-.61]});
cfg.aro=0;
rail('lluny','M925 498 Q920 534 699 518','baixada','glass',{active:()=>cfg.embut===0});
rail('aProp','M766 498 Q757 518 699 518','baixada','glass',{active:()=>cfg.embut===1});
rail('baixada','M699 518 C622 516 555 472 516 514 C451 587 643 575 754 568',chosenRoute('gir','esquerra','dreta'));
fork('gir',754,568,-.3,.22);
rail('esquerra','M754 568 Q826 550 975 550 L1134 551',b=>finish(b,-1),'glass',{active:()=>!cfg.gir});
rail('dreta','M754 568 C894 608 1069 626 1134 551',b=>finish(b,1),'wood',{active:()=>cfg.gir});
anchors.push([131,143,.34],[350,242,-.42],[136,412,.3],[357,377,.13],[571,573,0],[1049,551,0]);
function finish(b,sign){
 if(age('dins')>=0&&age('pas')>=0){
  sim.spin=sign;effect('cavalls',b.x,b.y,'spin');
 }
}
function fly(b){
 b.age+=dt;
 if(b.mode==='charge'){
  if(b.age>=.34){b.mode='air';b.vx=cfg.forca?486:340;b.vy=-431;effect('bot',405,388,'jump')}
  return;
 }
 if(b.mode==='funnel'){
  const q=smooth(b.age/.29);
  moveBall(b,neck(),445+53*q);
  if(q===1){b.v=354;follow(b,cfg.embut?'aProp':'lluny')}
  return;
 }
 if(b.mode==='air'){
  const x=b.x+b.vx*dt,y=b.y+b.vy*dt+450*dt*dt;
  b.vy+=900*dt;
  if(b.x<580&&x>=580){
   const h=b.y+(y-b.y)*(580-b.x)/(x-b.x);
   if(Math.abs(h-rings[cfg.aro][1])+22>56){
    drop(b,'aro',529,443);return;
   }
   effect('pas',580,h,'visible');
  }
  if(b.vy>0&&b.y<445&&y>=445){
   const where=b.x+(x-b.x)*(445-b.y)/(y-b.y);
   if(Math.abs(where-neck())<=42&&age('pas')>=0){
    moveBall(b,where,445);b.age=0;b.mode='funnel';effect('dins',where,445,'land');
   }else drop(b,'embut',where,481);
   return;
  }
  moveBall(b,x,y);
 }
}
build({
 num:11,images:['e-molla','e-carrusel','e-aro','e-embut','05-petal'],
 goal:'PASSA PER L’ARO I FES GIRAR EL CARRUSEL!',
 step:fly,won:()=>age('cavalls')>=0,encore:2.55,
 help(){
  if(!cfg.travessa)return ['travessa','COMPLETA LA RAMPA DE FUSTA.'];
  if(!cfg.aro)return ['aro','PUJA L’ARO.',rings[1]];
  if(cfg.embut===cfg.forca)return ['embut',cfg.forca?'ALLUNYA L’EMBUT.':'ACOSTA L’EMBUT.',mouths[1-cfg.forca]];
  return ['go','TOCA LA CANICA!'];
 },
 back(){
  pillar(119,163,420);pillar(363,170,377);
  banc(155,552,157,false);banc(401,508,100,false);
  cord([571,0],[571,176]);cord([589,0],[589,176]);
  pic('06-barrera',580,144,135,13,Math.PI/2);
  pic('06-barrera',854,484,332,20);pic('06-barrera',1102,442,134,25,Math.PI/2);
  for(const [x,y] of mouths)net(x,482,131);
  net(522,443,108);base(1124,410,264);
  pic('05-campana',355,193,51,58);
  pic('06-barrera',369,492,77,14,-.38);
 },
 still(){cup(1134,551,80)},
 behind(){
  const p=sim.balls[0],h=p.mode==='charge'?98-32*Math.sin(p.age*Math.PI/.34):96;
  pic('e-molla',401,497-h/2,67,h,cfg.forca?.39:.17);
  const a=age('cavalls'),active=a>=0;
  const r=active?sim.spin*a*4:0;
  pic('01-wheel',1134,487,110,110,r);
  carousel(1123,281,231,a,sim.spin);
  if(active){
   for(let i=0;i<8;i++){
    const t=i*Math.PI/4+r;
    const x=1122+91*Math.cos(t),y=337+25*Math.sin(t);
    if(Math.sin(t)>0){light(x,y,15);pic('05-estrella',x,y,14,14,t)}
   }
   burst(1118,211,a,age('alt')<0?'05-petal':'05-estrella',32,154,202);
  }
 },
 front(){
  const [x,y]=rings[cfg.aro],b=sim.balls[0];
  if(b.mode==='air'&&Math.abs(b.x-x)<60){c.save();c.beginPath();c.rect(x,y-90,55,180);c.clip();pic('e-aro',x,y,84,152);c.restore()}
  if(b.mode==='funnel'){c.save();c.beginPath();c.rect(neck()-75,448,150,80);c.clip();pic('e-embut',neck(),471,141,96);c.restore()}
  if(age('cavalls')>=0)cup(1134,551,80,true);
 }
}).catch(Pont.error);
