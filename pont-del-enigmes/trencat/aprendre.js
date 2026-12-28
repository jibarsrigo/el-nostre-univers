/* En Tinet. Les pràctiques tenen construccions i desfer propis.
   Els mateixos gestos i el mateix càlcul físic que a les aventures. */
const lessons=[
 {id:0,name:'ELS TAULONS',sign:'taula',bg:'berenar',keys:['taula','curt','goma'],task:'FALTEN DOS TAULONS!',final:'UN DE LLARG I UN DE CURT. JA HI PASSAM!'},
 {id:1,name:'LA PUJADA',sign:'06-petit',keys:['falca'],task:'ELS ANEGUETS NO PODEN PUJAR!',final:'AMB LA RAMPA JA PODEM PUJAR!'},
 {id:7,name:'LA BAIXADA',sign:'poma',keys:['falca'],task:'LES POMES CAUEN!',final:'UNA BAIXADA SUAU I TOTES LES POMES AL CARRETÓ!'},
 {id:2,name:'EL PILAR',sign:'pilar',keys:['pilar','goma'],loadable:false,rocks:[6],task:'EL PONT ES DOBLEGA!',final:'EL PILAR AGUANTA EL PES!'},
 {id:6,name:'LES CORDES',sign:'corda',keys:['goma','corda'],goal:['boat','cart'],rocks:[6],task:'EL PILAR BARRA EL PAS A NA MELI!',final:'LES CORDES AGUANTEN EL PONT I LA BARCA POT PASSAR!'},
 {id:3,name:'EL CAMÍ DIBUIXAT',sign:'forma',keys:['llapis'],task:'QUINA PUJADA!',final:'HAS DONAT FORMA A LA FUSTA AMB EL DIT!'}
];
let lesson=-1,learnList=false,studyHistory=[],demo=null,awaitTool=false,lessonReady=false;
const memory=()=>lesson>=0?studyHistory:histories[m.id];
function practice(i){
 const d=fresh(lessons[i].id);d.lesson=i;
 if(i===0)d.plank=[1,1,0,0,0,0,2,2,0,0,3,3];
 if(i===1)d.h=d.h.map((_,j)=>j<6?-50:50);
 if(i===2)d.h=d.h.map((_,j)=>j<6?155:-40);
 if(i===3)d.nuts=3;
 if(i===5)d.h=[-50,-39,-31,-18,-9,0,110,16,24,31,37,44,50];
 return d
}
function drawLessons(){
 const cards=$('cards');cards.innerHTML='';
 for(let [i,l] of lessons.entries()){
  let item=document.createElement('button');item.dataset.lesson=i;
  item.innerHTML='<canvas width="666" height="271"></canvas><b>'+l.name+'</b>';
  if(db.learned.includes(i)){item.classList.add('achieved');item.innerHTML+=icon('tick')}
  const g=item.firstChild.getContext('2d'),d=practice(i);
  g.drawImage(A[chapter(d).bg],210,90,1252,510,0,0,666,271);
  const a=g.createLinearGradient(0,0,0,271);a.addColorStop(0,'#1b100300');a.addColorStop(1,'#29143699');g.fillStyle=a;g.fillRect(0,0,666,271);
  function img(id,x,y,w,h,ang=0,flip=1){
   g.save();g.translate(x,y);g.rotate(ang);g.scale(flip,1);g.shadowColor='#220b0f84';g.shadowBlur=10;g.shadowOffsetY=6;
   g.drawImage(A[id],-w/2,-h/2,w,h);g.restore()
  }
  switch(i){
   case 0:img('taula',327,111,411,61,-.17);img('taula',372,193,232,58,-.17);img('e-flor',161,135,90,89,.06);break;
   case 1:img('taula',339,211,400,40,-.18);img('06-ales',249,168,113,110,-.16,-1);img('06-petit',371,128,144,141,-.1);break;
   case 2:img('taula',342,209,395,39,.2);img('poma',308,108,94,96,.25);img('poma',386,105,91,92,-.26);img('poma',358,56,94,93);img('carro',319,137,313,125,.2);break;
   case 3:img('roca',333,236,230,62);img('pilar',333,140,126,180);img('taula',333,51,413,58);break;
   case 4:img('anella',239,90,115,157,-.15);img('corda',331,176,154,166);img('barca',447,166,113,170,.11);break;
   case 5:img('taula',321,207,381,55,-.12);img('mestre',287,120,168,179);
    g.save();g.translate(414,114);g.rotate(.66);g.fillStyle='#ffb440';g.strokeStyle='#7d381d';g.lineWidth=5;
    g.beginPath();g.roundRect(-17,-98,34,136,8);g.fill();g.stroke();g.fillStyle='#f9deb2';
    g.beginPath();g.moveTo(-17,38);g.lineTo(17,38);g.lineTo(0,78);g.closePath();g.fill();g.stroke();g.fillStyle='#44233a';g.beginPath();g.moveTo(-8,60);g.lineTo(8,60);g.lineTo(0,78);g.fill();
    g.fillStyle='#ff8ba6';g.fillRect(-15,-95,30,18);g.fillStyle='#fff4bc';g.fillRect(-14,-78,28,12);g.restore();break
  }
  item.onclick=()=>enter(l.id,false,i);cards.append(item)
 }
}
/* Un instant de la situació inicial, sense modificar ni avaluar la feina de la nina.
   Qualsevol gest d'edició atura aquesta demostració. */
function example(){
 if(reduced.matches||lesson<0)return;
 const d=copy(m),who=lesson===1?'ducks':lesson===4?'boat':'cart';
 demo={model:d,who,p:0,boat:0,clock:0,acc:0,age:0,ride:who==='cart'?runCart(d):null,block:who==='boat'?passage(d):null,step:who==='ducks'?duckBlock(d):null};
}
function illustrate(dt){
 if(!demo)return;
 let s=demo;s.age+=dt;
 if(s.problem){s.clock+=dt;if(s.clock>(s.problem.type==='spill'?1.26:.78))demo=null;return}
 const t=Math.max(0,s.age-.08);
 if(s.who==='ducks'){
  s.p=Math.min((s.step.x-313-34)/1120,t*.32);
  if(s.p*1120+313>=s.step.x-34.01)s.problem=s.step
 }else if(s.who==='boat'){
  s.boat=Math.min(.699,t*.46);
  if(s.boat>=.699)s.problem=s.block
 }else{
  s.acc+=dt*2.15;
  while(s.acc>=step&&!s.ride.end){s.ride.update();s.acc-=step}
  if(s.ride.end)s.problem=s.ride.end
 }
 if(s.age>5)demo=null
}
function focusControl(b=null){
 const old=$('game').querySelector('.cue');
 if(old!==b){old?.classList.remove('cue');if(b)b.classList.add('cue')}
}
function cue(g,text){
 guide=g?{...g,since:now}:null;
 if(text)message(text)
}
function toolButton(t){return document.querySelector('[data-tool="'+t+'"]')}
function slopeCue(d,draw=false){
 const x=L,y=profile(d,x),x2=R,y2=profile(d,x2);
 return {x,y,x2,y2,kind:draw?'stroke':'slope',phase:draw?'trace':'first'}
}
function tieCue(source,target){
 return {...ring(source),x2:X(target),y2:profile(m,X(target))+10,kind:'rope',phase:pin===source?'second':'first'}
}
function guideEnd(){
 const k=snap(rampStart.x),x=X(k),y=profile(m,x);
 if(free||m.last&&rampStart.handle>=0&&!Number.isInteger(m.lesson)){
  cue({x,y,kind:'mark'},'ARA TOCA ON VOLS QUE ACABI LA RAMPA.');return
 }
 const x2=k<=N/2?R:L,y2=profile(m,x2);
 let txt=y2<y-25?'ARA TOCA EL COSTAT ALT.':y2>y+25?'ARA TOCA EL COSTAT BAIX.':'ARA TOCA L’ALTRE COSTAT.';
 cue({x,y,x2,y2,kind:'slope',phase:'second'},txt)
}
function ropePoint(k){
 const order=k?[8,9,7,10,6,5,4,11]:[4,3,5,2,6,7,8,1];
 return order.find(i=>attached(m,i)&&(!m.anchor[i]||m.anchor[i]==='corda'+k))
}
function guideRope(k){
 const j=ropePoint(k);
 if(!j){cue(null,'PRIMER POSA UN TAULÓ A PROP DE L’ANELLA.');return}
 cue(tieCue(k,j),'ARA TOCA LA FUSTA PER LLIGAR-HI LA CORDA.')
}
function practiceMove(){
 let a=m.anchor;
 if(lesson===0){
  const gap=segments(m).filter(s=>!s.k);
  if(!gap.length)return null;
  let slot=gap.find(s=>s.b-s.a===(tool==='curt'?2:4))||gap[0],long=slot.b-slot.a>2;
  const n=long?4:2;
  return {t:long?'taula':'curt',label:long?'EL TAULÓ LLARG':'EL TAULÓ CURT',text:long?'POSA EL TAULÓ AL BUIT GROS.':'POSA EL TAULÓ AL BUIT PETIT.',g:{x:X(slot.a+n/2),y:510,width:n*S,kind:'wood',phase:'tap'}}
 }
 if(lesson===1||lesson===2){
  if(lesson===1?!duckBlock(m):predict(m)?.type==='ok')return null;
  return {t:'falca',label:'RAMPA',text:lesson===1?'TOCA LA FUSTA DE BAIX.':'TOCA LA FUSTA DE DALT.',g:slopeCue(m)}
 }
 if(lesson===3){
  if(a[6])return null;
  return {t:'pilar',label:'PILAR',text:'TOCA LA ROCA PER POSAR-HI EL PILAR.',g:{x:X(6),y:water(m)-15,kind:'pier',phase:'tap'}}
 }
 if(lesson===4){
  if(a[6]==='pilar')return {t:'goma',label:'LLEVA',text:'TOCA EL PILAR QUE ATURA LA BARCA.',g:{x:X(6),y:594,kind:'tap',phase:'tap'}};
  let k=!a.includes('corda0')?0:!a.includes('corda1')?1:predict(m)?.type!=='ok'?(a[4]!=='corda0'?0:1):null;
  if(k===null)return null;
  if(pin!==null)k=pin;
  let j=ropePoint(k);
  return {t:'corda',label:'CORDA',text:pin!==null?'TOCA LA FUSTA PER LLIGAR-HI LA CORDA.':a.some(isRope)?'ARA TOCA L’ALTRA ANELLA.':'TOCA L’ANELLA DAURADA.',g:tieCue(k,j)}
 }
 if(predict(m)?.type==='ok')return null;
 return {t:'llapis',label:'DIBUIXA',text:'RESSEGUEIX EL CAMÍ AMB EL DIT.',g:slopeCue(m,true)}
}
function teach(prompt=false){
 if(lesson<0||trial)return;
 const z=practiceMove();lessonReady=!z;awaitTool=false;focusControl();
 if(!z){
  cue(null,'JA ESTÀ A PUNT! PREM PROVA!');focusControl($('play'));return
 }
 if(z.t!==tool){select(z.t,false);prompt=true}
 if(prompt){
  awaitTool=true;focusControl(toolButton(z.t));
  const lead=!studyHistory.length?chapter(m).task+' ':'';
  cue(null,lead+'TOCA '+z.label+'.')
 }else cue(z.g,z.text)
}
function demonstrate(){
 demo=null;
 if(rampStart){guideEnd();return}
 if(pin!==null){guideRope(pin);return}
 teach(false);
 if(guide?.phase==='first'&&!reduced.matches)guide.preview=true
}
function tutorTool(t){
 focusControl();awaitTool=false;
 if(lesson<0){
  if(t==='falca'&&[1,7].includes(m.id)&&!m.last){
   cue(slopeCue(m),m.id===1?'TOCA LA FUSTA DE BAIX.':'TOCA LA FUSTA DE DALT.')
  }
  return
 }
 if(t==='goma'&&(lesson!==4||m.anchor[6]!=='pilar')){cue(null,'TOCA LA PEÇA QUE VOLS LLEVAR.');return}
 if(t==='curt'&&lesson===0&&segments(m).some(o=>!o.k&&o.b-o.a>2)){
  const s=segments(m).find(o=>!o.k&&o.b-o.a===2);
  if(s){cue({x:X(s.a+1),y:510,width:S*2,kind:'wood',phase:'tap'},'POSA EL TAULÓ AL BUIT PETIT.');return}
 }
 teach(false)
}

/* Facilita tocar tant la llum com el guant. Si la nina tria un altre punt
   del pont amb intenció, es manté el gest lliure. */
function assistedPoint(p){
 if(!guide||guide.warning||guide.kind==='mark'||!guide.phase||guide.phase==='trace')return p;
 const second=guide.phase==='second',x=second?guide.x2:guide.x,y=second?guide.y2:guide.y;
 const dx=p.x-x,dy=p.y-y,below=y<394||guide.kind==='rope'&&second&&y<550;
 const side=(x<W/2?1:-1)*dx,vertical=(below?1:-1)*dy;
 if(Math.hypot(dx,dy)<=40||vertical>=0&&vertical<125&&side>=-31&&side<87&&Math.abs(p.y-profile(m,p.x))>35)return {x,y};
 return p
}
