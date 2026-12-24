'use strict';
start('font');
rail('font','M74 131 C146 141 134 184 216 185',chosenRoute('riu','cascada','bosc'));
fork('riu',216,185,.03,1.3);
rail('cascada','M216 185 C310 191 369 123 403 185 S372 292 289 294',b=>{effect('aigua',370,164,'splash');return 'riba'},'glass',{active:()=>!cfg.riu});
rail('bosc','M216 185 Q229 238 297 250 Q357 286 289 294',b=>{effect('llum',299,246,'bell');return 'riba'},'wood',{active:()=>cfg.riu});
rail('riba','M289 294 L262 300','entrada');
gap('entrada','M262 300 L127 327','sota',[160,536]);
rail('sota','M127 327 C16 344 47 451 152 445 C260 438 284 398 349 439 Q442 506 583 506',b=>{
 effect('carrega',583,506,'load');
 b.mode='lift';b.v=0;
 sim.angle=0;
});
rail('sortida','M583 166 Q660 164 754 181','pont','glass');
gap('pont','M754 181 L893 202','finestra',[889,544],'glass',91);
rail('finestra','M893 202 Q948 214 985 217',chosenRoute('volta','llarg','curt'),'glass');
fork('volta',985,217,.04,1.45);
rail('llarg','M985 217 C1060 230 1149 108 1204 191 C1261 299 1114 330 1015 305',b=>{effect('groc',1176,160,'bell');return 'rec'},'wood',{active:()=>!cfg.volta});
rail('curt','M985 217 Q987 268 1015 305',b=>{effect('blau',1006,274,'land');return 'rec'},'glass',{active:()=>cfg.volta});
rail('rec','M1015 305 C915 291 807 295 810 380 C810 438 891 424 966 423',chosenRoute('canal','prop','fora'),'glass');
fork('canal',966,423,.94,.06);
rail('prop','M966 423 Q998 482 1051 489','recull','wood',{active:()=>!cfg.canal});
rail('fora','M966 423 C1101 395 1129 455 1193 489','recull','wood',{active:()=>cfg.canal});
const mouths=[[1051,497],[1193,497]];
slide('mou',mouths,{paint(x,y){cup(x,y,93)}});
cfg.mou=1;
function hit(b){
 if(Math.abs(b.x-mouths[cfg.mou][0])<34)effect('estels',b.x,b.y,'bell');
 else drop(b,'mou',b.x,546);
}
rails.prop.next=rails.fora.next=hit;
dial('valvula',340,532,2,'03-tambor',{angles:[.55,-.58]});
anchors.push([130,155,.53],[361,269,-.52],[255,428,0],[437,486,.3],[674,170,.11],[1168,307,-.41],[830,413,.52]);
function wheelAngle(){return sim.angle||0}
// La copa inferior ja forma part de la il·lustració. La seva cara anterior
// es pinta sobre la canica, sense una segona copa superposada a la roda.
const copaVidre=new Path2D('M242 500 Q284 517 326 500 L322 525 Q318 544 305 547 L263 547 Q248 543 245 525Z');
const copaLlauto=new Path2D('M241 499 L248 503 L253 526 Q258 542 284 542 Q310 542 316 526 L320 503 L327 499 L324 531 Q320 560 284 564 Q248 560 244 531Z');
function copaDavant(a){
 const img=art['e-noria'];
 c.save();c.translate(583,336);c.rotate(a);c.scale(399/568,399/568);c.translate(-284,-284);
 c.save();c.clip(copaVidre);c.globalAlpha*=.48;c.drawImage(img,0,0);c.restore();
 c.save();c.clip(copaLlauto);c.drawImage(img,0,0);c.restore();c.restore();
}
build({
 num:8,goal:'FES GIRAR EL MÒBIL D’ESTRELLES!',
 images:['e-noria','05-petal','e-lluna'],
 step(b){
  if(b.mode!=='lift')return;
  sim.angle=Math.min(Math.PI,sim.angle+dt*(cfg.valvula?2.45:1.55));
  const a=sim.angle;
  moveBall(b,583-170*Math.sin(a),336+170*Math.cos(a));
  if(a===Math.PI){
   effect('sortida',583,166,'tilt');b.v=cfg.valvula?290:201;follow(b,'sortida');
  }
 },
 won:()=>age('estels')>=0,encore:2.2,
 help(){
  if(!cfg.entrada)return ['entrada','COMPLETA LA BAIXADA CAP A LA NÒRIA.'];
  if(!cfg.pont)return ['pont','HI FALTA EL TUB DE VIDRE.'];
  if(cfg.canal!==cfg.mou)return ['mou','MOU LA COPA DAVALL LA SORTIDA.',mouths[cfg.canal]];
  return ['go','TOCA LA CANICA!'];
 },
 back(){
  for(const [x,y,z] of [[121,157,439],[355,197,433],[582,353,551],[902,213,411],[1159,176,304]])pillar(x,y,z);
  for(const [x,y] of [[160,536],[889,544]])banc(x,y+24,148);
  for(const x of [1051,1193])net(x,545,107);
  base(1122,529,236);
  pic('06-barrera',407,505,133,14,-.38);
  pic('05-estrella',1169,242,59);pic('05-petal',946,255,36,55);
 },
 still(){
  pic('06-ones',564,545,310,38);
  pic('05-estrella',301,211,42);
 },
 behind(){
  const a=wheelAngle();
  pic('e-noria',583,336,399,399,a);
  pic('06-roseta',583,336,72,72,a);
  const t=age('estels'),u=t>=0&&!reduced.matches?Math.sin(t*3.4)*.26:0;
  if(sim.balls[0].mode==='lift')for(let i=0;i<8;i++){
   const k=(sim.time*1.7+i*.37)%1;disc(392+i*9,488+65*k,3,'#cef7ffbc');
  }
  c.save();c.translate(1105,82);c.rotate(u);
  cord([0,-111],[0,9]);base(0,0,158);
  for(let i=0;i<3;i++){
   const dx=(i-1)*63,dy=i===1?52:33;
   cord([dx,0],[dx,dy]);
   if(t>=0)light(dx,dy,55);
   pic(i===1?'e-lluna':'05-estrella',dx,dy,42,42,t>=0&&i!==1?t*2:0);
  }c.restore();
 },
 front(){
  const a=wheelAngle();
  if(sim.balls[0].mode==='lift')copaDavant(a);
  if(age('estels')>=0){
   cup(...mouths[cfg.mou],93,true);
   burst(1105,137,age('estels'),age('blau')>=0?'05-petal':'05-estrella',27,178,250);
  }
 }
}).catch(Pont.error);
