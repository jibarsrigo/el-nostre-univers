/* Joc local. L'obra mesa, les vuit partides i les còpies no comparteixen referències. */
const entrada=new URLSearchParams(location.search);
const desDelPont=entrada.get('pont')==='1'&&window.parent!==window;
function avisPont(action){
 if(desDelPont)parent.postMessage({joc:'trencat',action,so:db.sound},location.origin)
}
function tornaAlPont(){
 quiet();avisPont('sortir')
}
const key='nostre-pont-trencat-v1', soundBank={}, icon=t=>'<svg aria-hidden="true"><use href="#i-'+t+'"/></svg>';
function image(id,cl=''){return '<img class="'+cl+'" alt="" draggable="false" src="'+PACK[id]+'">'}
let db={roads:routes.map((_,i)=>roadDoc(i)),stories:chapters.slice(0,WORK).map((_,i)=>fresh(i)),bench:fresh(WORK),shelf:[],won:[],learned:[],sound:true,last:0},persistent=true;
let histories=chapters.map(()=>[]),passed={},running=false,hintNum=0,lastCause=null,lastTime=0,fromMap=false;
let savedRaw,unconfirmed,saveIssue='',pendingSave=false;
const targets={cart:'EN TINET',boat:'NA MELI',ducks:'ELS ANEGUETS'}, pics={cart:'carro',boat:'barca',ducks:'06-petit'};
try{
 const own=localStorage.getItem(key),z=JSON.parse(own);
 if(own!==null&&(!z||typeof z!=='object'||Array.isArray(z)))throw Error('DADES NO VÀLIDES');
 if(z){
  if(['roads','stories','shelf','learned','won'].some(k=>z[k]!=null&&!Array.isArray(z[k])))throw Error('DADES NO VÀLIDES');
  db={...z,...db};
  const good=(d,i)=>valid(d)&&d.id===i&&d.lesson===undefined;
  db.stories=db.stories.map((d,i)=>good(z.stories?.[i],i)?z.stories[i]:d);
  if(good(z.bench,WORK))db.bench=z.bench;
  db.shelf=Array.isArray(z.shelf)?z.shelf.filter(d=>good(d,WORK)).slice(0,8):[];
  if(own){
   db.roads=db.roads.map((d,i)=>restoreRoad(z.roads?.[i],i)||d);
   db.won=Array.isArray(z.won)?[...new Set(z.won.filter(i=>Number.isInteger(i)&&i>=0&&i<routes.length))]:[];
  }db.sound=z.sound!==false;
  db.learned=Array.isArray(z.learned)?[...new Set(z.learned.filter(i=>Number.isInteger(i)&&i>=0&&i<lessons.length))]:[];
  if(Number.isInteger(z.last)&&z.last>=0&&z.last<WORK)db.last=z.last
 }
 savedRaw=own;
}catch{persistent=false}
if(desDelPont){
 db.sound=entrada.get('so')!=='0';
 $('tornarPont').hidden=false;
 $('tornarPont').onclick=tornaAlPont
}
function saveState(changes){
 if(running&&lesson<0&&!voyage){if(free)db.bench=copy(m);else db.stories[m.id]=copy(m)}
 persistent=false;
 saveIssue='NO HEM POGUT DESAR EL PROGRÉS.';
 try{
  if(savedRaw===undefined){saveIssue='NO HEM POGUT LLEGIR LA PARTIDA.';return false}
  const raw=localStorage.getItem(key);
  if(raw===unconfirmed){savedRaw=raw;unconfirmed=undefined}
  if(raw!==savedRaw){saveIssue='LA PARTIDA HA CANVIAT. DEMANA AJUDA A UN ADULT.';return false}
  const next=JSON.stringify(changes?{...db,...changes}:db);
  if(raw!==next){
   localStorage.setItem(key,next);
   unconfirmed=next;
   saveIssue='NO HEM POGUT COMPROVAR EL DESAMENT.';
   if(localStorage.getItem(key)!==next)return false;
   savedRaw=next;unconfirmed=undefined;
  }
  persistent=true;return true
 }catch(e){
  if(e.name==='QuotaExceededError')saveIssue='NO S’HA DESAT EL PROGRÉS. FALTA ESPAI. DEMANA AJUDA A UN ADULT.';
  return false
 }
}
// No mostram la marca ni canviam de tram fins que es pot rellegir el progrés.
function saveProgress(changes,resume){
 if(saveState(changes)){resume();return}
 pendingSave=true;
 function warning(){
  dialog(saveIssue,'DEIXA AQUESTA PANTALLA OBERTA PER TORNAR-HO A PROVAR.',
   '<div class="line"><button id="retrySave" class="gold">TORNA-HO A PROVAR</button><button id="leaveSave" class="purple">SORTIR</button></div>');
  box.querySelector('.close').remove();
  $('retrySave').onclick=()=>{
   if(!saveState(changes)){warning();return}
   pendingSave=false;closeBox();resume()
  };
  $('leaveSave').onclick=()=>{
   dialog('VOLS SORTIR SENSE TORNAR-HO A PROVAR?','POT SER QUE HAGIS DE REPETIR AQUESTA PART.',
    '<div class="line"><button id="cancelLeave" class="gold">TORNAR</button><button id="confirmLeave" class="purple">SÍ, SORTIR</button></div>');
   box.querySelector('.close').remove();
   $('cancelLeave').onclick=warning;
   // Tornam a llegir el que hi ha desat, sense escriure la partida descartada.
   $('confirmLeave').onclick=()=>{pendingSave=false;location.reload()}
  }
 }
 warning()
}
window.addEventListener('beforeunload',e=>{if(pendingSave){e.preventDefault();e.returnValue=true}});
function quiet(){
 for(let a of Object.values(soundBank)){a.pause();if(!a.loop)a.currentTime=0}
}
function fx(id,vol=.26){
 if(!db.sound||document.hidden)return;
 let a=soundBank[id]??=new Audio(PACK[id]);
 a.volume=vol;a.loop=id==='aigua-continu';if(!a.loop)a.currentTime=0;
 a.play().catch(()=>{})
}
function music(){
 $('sound').innerHTML=icon(db.sound?'sound':'mute');$('sound').setAttribute('aria-pressed',String(db.sound));
 if(!db.sound||!running||document.hidden)quiet();else if(voyage?.def.sky)quiet();else fx('aigua-continu',.088)
}
function message(s){
 $('mission').classList.toggle('long',s.length>49);$('mission').textContent=s
}
function intro(){return voyage?sector(m).task:chapter(m).task}
function select(t,tell=true){
 if(!chapter(m).keys.includes(t))t=chapter(m).keys[0];
 tool=t;guide=null;moving=0;pin=null;rampStart=null;
 for(let b of document.querySelectorAll('[data-tool]'))b.setAttribute('aria-pressed',String(b.dataset.tool===t));
 if(tell){
  hintNum=0;demo=null;message(!free&&t==='llapis'?'DIBUIXA UNA CORBA DAMUNT LA FUSTA.':toolsHelp[t]);
  if(voyage)roadTool(t);else tutorTool(t)
 }
}
function refresh(){
 $('undo').disabled=!memory().length;
 for(let [i,e] of [...$('load').querySelectorAll('img')].entries())e.classList.toggle('off',i>=m.nuts);
 $('total').textContent=m.nuts+' / 3';
 $('load').setAttribute('aria-label','Canvia la càrrega. '+m.nuts+' de 3 avellanes');
 $('friction').querySelector('span').textContent='FUSTA\n'+['LLISA','NORMAL','ASPRA'][m.friction];
 $('changeWater').querySelector('i').innerHTML=[0,1,2].map(n=>'<b class="'+(n<=m.river?'on':'')+'"></b>').join('');
 for(let b of $('pass').children){
  let checked=passed[b.dataset.test];b.classList.toggle('achieved',!!checked);
  b.querySelector('svg').style.display=checked?'':'none'
 }
 $('game').classList.toggle('trial',!!trial);$('game').classList.toggle('playing',!!trial?.playing);
 $('tray').hidden=!!trial;$('trials').hidden=!trial;
 $('tutor').hidden=lesson<0||!!trial;
 $('again').hidden=!free||!!trial?.playing;
 if(trial){
  let label=trial.playing?'ATURA':trial.problem?'ARREGLA EL PONT':free?'EDITA EL PONT':m.id===2?'POSA-HI PES':passed.cart?'PROVA LA BARCA':'PROVA EL CARRETÓ';
  $('change').querySelector('span').textContent=label;
  $('change').querySelector('use').setAttribute('href',trial.playing?'#i-stop':!trial.problem&&!free&&m.id===6?'#i-run':'#i-edit');
  $('game').classList.toggle('one-action',!free||trial.playing)
 }
}
function resetTrial(msg,keep=false){
 demo=null;focusControl();awaitTool=false;lessonReady=false;
 trial=null;drag=null;guide=null;glint=null;drop=null;moving=0;pin=null;rampStart=null;
 if(!keep){passed={};hintNum=0;lastCause=null}
 $('game').style.backgroundImage='var(--'+chapter(m).bg+')';refresh();message(msg||intro());waterScene(m);draw()
}
function commit(candidate,msg,x,y,keepTool=true){
 if(voyage)return roadCommit(candidate,msg,x,y);
 if(!valid(candidate)||candidate.id!==m.id||JSON.stringify(candidate)===JSON.stringify(m))return false;
 let h=memory();h.push(copy(m));if(h.length>64)h.shift();
 m=candidate;if(!keepTool)select(chapter(m).keys[0],false);
 saveState();resetTrial(msg);if(lesson>=0)teach();if(x!==undefined)burst(x,y);return true
}
function explain(type){
 const why={bend:m.id===4?'EL PONT CEDEIX. LLIGA’L A LES ANELLES.':'LA FUSTA CEDEIX. POSA UN PILAR SOBRE UNA ROCA.',
  hole:'FALTA UN TROS DE PONT. HI POSAM UN TAULÓ?',post:'I JO, PER ON PASS? MOU EL PILAR CAP A UN COSTAT.',mast:'EL PAL TOCA EL PONT. FEIM EL PONT MÉS ALT?',
  steep:'NO PUC PUJAR! FEIM UNA COSTA MÉS SUAU.',step:'ÉS MASSA ALT PER A LES NOSTRES POTETES!',
  sway:'LA CORDA ESTIRA MASSA. REPARTEIX EL PES.',
  spill:'AI, LES POMES! ALLARGA LA BAIXADA.',leaves:'QUINA FRENADA! FEIM LA BAIXADA MÉS SUAU?'
 };
 return why[type]||intro()
}
function editAfter(){
 let p=trial?.problem;
 if(p){
  let t={bend:m.id===4?'corda':'pilar',hole:p.size===2?'curt':'taula',post:'pilar',mast:'falca',steep:m.id===3?'llapis':'falca',step:'falca',spill:'falca',leaves:'falca',sway:'corda'};
  select(t[p.type],false)
 }
 resetTrial(p?explain(p.type):null,true);
 if(lesson>=0){teach();return}
 if(p&&['step','spill','leaves','steep'].includes(p.type)&&tool==='falca'&&cleared(m)){
  cue(slopeCue(m),m.id===7?'TOCA LA FUSTA DE DALT PER FER LA BAIXADA.':'TOCA LA FUSTA DE L’ESQUERRA PER COMENÇAR.');
 }else if(p&&p.type==='steep'&&tool==='llapis')cue(slopeCue(m,true),'RESSEGUEIX EL CAMÍ AMB EL DIT.');
 else if(p)guide={...p,warning:true}
 if(!p&&m.id===2&&m.nuts<3){message('TOCA LES AVELLANES FINS QUE N’HI HAGI TRES.');focusControl($('load'))}
}
function mapView(study=false){
 if(voyage)leaveRoad();
 if(running)saveState();
 running=false;quiet();trial=null;drag=null;guide=null;demo=null;lesson=-1;learnList=study;
 $('cover').hidden=true;$('game').hidden=true;$('map').hidden=false;
 $('map').classList.toggle('study',study);
 $('mapKind').textContent=study?'APRENEM AMB EN TINET':'EL PONT TRENCAT';
 $('mapTitle').textContent=study?'EL TALLER D’EN TINET':'TRIA UNA AVENTURA';
 $('mapBench').hidden=study;
 if(study)drawLessons();else drawMap()
}
function enter(id=0,viaMap=false,index=-1){
 if(voyage)leaveRoad();
 if(running)saveState();
 lesson=index;studyHistory=[];demo=null;free=id===WORK;fromMap=viaMap;running=true;
 m=lesson>=0?practice(lesson):copy(free?db.bench:db.stories[id]);if(!free&&lesson<0)db.last=id;
 let ch=chapter(m);
 $('game').hidden=false;$('map').hidden=true;$('cover').hidden=true;
 $('game').classList.toggle('free',free);$('game').classList.toggle('study',lesson>=0);
 $('ribbon').querySelector('small').textContent=lesson>=0?'APRENEM AMB EN TINET':'EL PONT TRENCAT';
 $('game').style.backgroundImage='var(--'+ch.bg+')';
 $('ribbon').classList.toggle('small',ch.name.length>=19);
 $('place').textContent=ch.name;
 for(let e of $('materials').querySelectorAll('[data-tool]'))e.hidden=!ch.keys.includes(e.dataset.tool);
 $('load').hidden=!ch.loadable;
 $('pass').classList.toggle('single',lesson>=0||!free&&ch.goal.length<2);
 for(let id of ['desk','parade','changeWater'])$(id).hidden=!free;
 select(ch.keys[0],false);resetTrial();music();lastTime=0;
 if(lesson>=0){teach(true);example()}
 else if(tool==='falca'&&[1,7].includes(id)&&!m.last)cue(slopeCue(m));
 if(!frameRequest)frameRequest=requestAnimationFrame(loop)
}
function home(){
 if(voyage)leaveRoad();
 if(running)saveState();running=false;lesson=-1;trial=null;drag=null;guide=null;demo=null;quiet();
 $('map').hidden=true;$('game').hidden=true;$('cover').hidden=false;
 $('adventure').querySelector('use').setAttribute('href',db.won.length===WORK?'#i-tick':'#i-run')
}
function goBack(){if(voyage){saveProgress(null,()=>mapView());return}if(free&&!fromMap)home();else mapView(lesson>=0)}
function cargo(){
 if(trial||!running||!chapter(m).loadable)return;
 let z=copy(m);z.nuts=(z.nuts+1)%4;let msg=['EL CARRETÓ ÉS BUIT. COM ANIRÀ?','HI HA UNA AVELLANA.','HI HA DUES AVELLANES.','TRES AVELLANES! DUIM EL BERENAR?'][z.nuts];
 commit(z,msg,255,405);
 if(z.nuts&&!reduced.matches){let p=point($('load').getBoundingClientRect().left+40,$('load').getBoundingClientRect().top);drop={...p,t:now}}
}
function hint(){
 if(voyage){roadHint();return}
 if(trial?.playing)return;
 if(trial)editAfter();
 if(lesson>=0){demonstrate();return}
 if(rampStart){guideEnd();return}
 if(pin!==null){guideRope(pin);return}
 focusControl();hintNum++;
 const id=m.id,d=chapter(m),h=missing(m);
 let text=d.hint,g,t;
 if(h){
  t=h.size<=2?'curt':'taula';g={x:X(h.i+Math.min(h.size/2,2)),y:profile(m,X(h.i))+11};
  text=t==='curt'?'EL TAULÓ CURT HI CAP JUST.':'TOCA EL BUIT AMB EL TAULÓ LLARG.'
 }else if(id===2&&m.nuts<3){g={x:246,y:413};text='TOCA LES AVELLANES FINS QUE N’HI HAGI TRES.'}
 else{
  let boat=free||id===6?passage(m):null;
  let bad=id===1?duckBlock(m):predict(m);let what=bad?.type;
  if(boat?.type==='post'){
   let dest=d.rocks.find(i=>Math.abs(i-6)>1&&!m.anchor[i]&&i>=3&&i<=9)||d.rocks.find(i=>!m.anchor[i]);
   t='pilar';g={x:boat.x,y:boat.y,x2:dest?X(dest):null,y2:water(m)-24};
   text='MOU EL PILAR DEL MIG A UNA ROCA DEL COSTAT.';
   if(!dest){t='goma';text='LLEVA EL PILAR DEL MIG.'}
  }else if(what==='bend'||what==='sway'){
   if(id===4||what==='sway'){
    let k=!m.anchor.includes('corda0')?0:!m.anchor.includes('corda1')?1:m.anchor.indexOf('corda0')!==4?0:1;
    let j=(k?[8,9,7,10,6]:[4,3,5,2,6]).find(i=>!m.anchor[i])||6;
    t='corda';g={...ring(k),x2:X(j),y2:profile(m,X(j))+12};
    text='DU LA CORDA DE L’ANELLA DAURADA FINS A LA FUSTA.'
   }else{
    let validRocks=d.rocks.filter(j=>!m.anchor[j]&&j>=3&&j<=9&&(!boat||j!==6));
    let i=validRocks.find(i=>i===4||i===8)||validRocks[0]||4;
    t='pilar';g={x:X(i),y:water(m)-16};text='POSA UN PILAR DAMUNT AQUESTA ROCA.'
   }
  }else if(boat?.type==='mast'){
   t='llapis';g={x:CX,y:442,r:28};text='TOCA AQUÍ PER ALÇAR EL CENTRE O ABAIXA L’AIGUA.'
  }else if(what&&what!=='ok'){
   t=id===3?'llapis':'falca';g={x:L,y:profile(m,L),x2:R,y2:profile(m,R)};
   text=id===3?'RESSEGUEIX LA LÍNIA AMB EL DIT O EL LLAPIS.':'UNEIX ELS DOS MOLLS AMB UNA RAMPA LLARGA.'
  }else text='PROVA-HO ARA!'
 }
 if(t)select(t,false);
 if(g){
  if(t==='falca')g={...g,kind:'slope',phase:'first',preview:true};
  if(t==='corda')g={...g,kind:'rope',phase:'first',preview:true};
  if(t==='llapis'&&g.x2!=null)g={...g,kind:'stroke',phase:'trace'};
  if(t==='pilar')g={...g,kind:g.x2?'move':'pier',phase:g.x2?'trace':'tap'};
  if(t==='taula'||t==='curt')g={...g,kind:'wood',width:Math.min(t==='curt'?2:4,h.size)*S,phase:'tap'};
  if(!t&&id===2){g=null;focusControl($('load'))}
 }else focusControl($('play'));
 cue(g,text)
}
/* Assajos independents. Només s'actualitzen les insígnies de la mateixa construcció. */
function startTrial(order=chapter(m).goal,parade=false){
 if(voyage){roadStart();return}
 if(!running||trial?.playing||!order.length)return;
 focusControl();demo=null;rampStart=null;pin=null;moving=0;
 drag=null;drop=null;guide=null;glint=null;lastCause=null;hintNum=0;
 trial={model:copy(m),order:[...order],parade,playing:true,index:0,ride:null,boat:0,problem:null,cartDone:false,success:[],issues:[],phase:'run'};
 if(m.id===6){
  if(passed.cart&&!order.includes('cart')){trial.cartDone=true;trial.rest=1}
  if(passed.boat&&!order.includes('boat'))trial.boat=1;
 }
 refresh();launch()
}
function launch(){
 const s=trial,d=s.model;
 s.who=s.order[s.index];s.p=0;s.phase='run';s.clock=0;s.acc=0;s.problem=null;
 if(s.who==='cart'){s.ride=runCart(d);message(d.id===0?'UNA FLOR PER A NA MELI!':d.id===7?'A POC A POC, TINET!':d.nuts?'EN TINET DU EL BERENAR.':'EN TINET PROVA EL CARRETÓ BUIT.')}
 if(s.who==='boat'){s.block=passage(d);message('ARA VE NA MELI!');fx('aigua-xof',.16)}
 if(s.who==='ducks'){message('ELS ANEGUETS VAN D’EXCURSIÓ!');fx('anecs-quac',.16)}
}
function arrive(fault){
 const s=trial;
 s.phase='pause';s.clock=0;
 if(fault){
  s.problem=fault;s.issues.push(fault);lastCause=fault;
  message(explain(fault.type));if(fault.type==='post'||fault.type==='mast')fx('aigua-xof',.14);
  if(fault.type==='leaves'||fault.type==='spill')s.phase='comic';else if(!s.parade||s.index===s.order.length-1)finish()
 }else{
  s.success.push(s.who);
  if(s.who==='cart'){s.cartDone=true;s.ride=null;burst(1442,profile(s.model,R)-65)}
  else burst(s.who==='boat'?1110:1380,s.who==='boat'?690:430);
  passed[s.who]=true;

  message(s.who==='cart'?'EN TINET HA PASSAT!':s.who==='boat'?'NA MELI HA PASSAT!':'ELS ANEGUETS HAN PASSAT!')
 }
}

function fullSuccess(){
 return !free&&cleared(m)&&chapter(m).goal.every(w=>passed[w])&&(m.id!==2||m.nuts===3)
}
function finish(){
 const s=trial;s.playing=false;s.phase='end';s.problem=s.issues[0]||null;refresh();
 if(s.problem){message(explain(s.problem.type));return}
 if(fullSuccess()){
  const field=lesson>=0?'learned':'won',id=lesson>=0?lesson:m.id;
  const marks=db[field].includes(id)?db[field]:[...db[field],id];
  saveProgress({[field]:marks},()=>{
   db[field]=marks;message(chapter(m).final);celebrate()
  });
  return
 }
 if(free){message(s.order.length>1?'TOTHOM HA PASSAT! FEIM UN ALTRE PONT?':targets[s.who]+(s.who==='ducks'?' HAN PASSAT!':' HA PASSAT!'));return}
 if(m.id===2)message('EL CARRETÓ HA PASSAT! ARA FALTEN TRES AVELLANES.');
 else if(passed.cart)message('EN TINET JA HA PASSAT. I NA MELI?');
 else message('NA MELI JA HA PASSAT. I EL CARRETÓ?')
}
function tickTrial(dt){
 const s=trial;if(!s?.playing)return;
 s.clock+=dt;if(s.cartDone)s.rest=(s.rest||0)+dt;
 if(s.phase==='comic'){if(s.clock>=2.16)finish();return}
 if(s.phase==='gift'){
  s.gift=Math.min(1,s.clock/.95);
  if(s.gift===1&&!s.splash){s.splash=true;burst(1109,702);fx('aigua-xof',.14)}
  if(s.clock>1.82)finish();return
 }
 if(s.phase==='pause'){
  if(s.clock<(s.problem?1.58:s.index===s.order.length-1&&!free?1.64:.76))return;
  if(s.problem){
   if(s.who==='boat'){s.boat=0;s.block=null}
   if(s.who==='cart')s.ride=null
  }
  s.index++;
  if(s.index<s.order.length){launch();return}
  if(fullSuccess()&&m.id===6){
   s.boat=1;s.cartDone=true;s.gift=.001;s.clock=0;s.phase='gift';message('UNA AVELLANA PER A NA MELI!')
  }else finish();return
 }
 if(s.who==='cart'){
  s.acc+=dt;
  while(s.acc>=step&&!s.ride.end){s.ride.update();s.acc-=step}
  if(s.ride.end)arrive(s.ride.end.type==='ok'?null:s.ride.end)
 }else if(s.who==='boat'){
  const stop=s.block?.type==='post' ? .699 : s.block?.type==='mast' ? .74 : 1;
  s.boat=Math.min(stop,s.clock/5.15);
  if(s.boat>=stop)arrive(s.block)
 }else{
  let h=duckBlock(s.model);
  s.p=Math.min(1,s.clock/5);
  if(h&&313+1120*s.p>=(h.type==='hole'?X(h.i):h.x)-28)arrive(h);
  else if(s.p===1)arrive()
 }
}
let frameRequest=0,lastPaint=-1,lastFlow=-1;
function loop(time){
 frameRequest=0;if(!running||document.hidden)return;
 frameRequest=requestAnimationFrame(loop);
 if(time-lastPaint<(trial?.playing||drag?14:32))return;
 lastPaint=time;const dt=lastTime?Math.min(.1,(time-lastTime)/1000):0;lastTime=time;
 if(!reduced.matches)now+=dt;else{now=0;glint=null;drop=null}
 if($('pop').open)return;
 if(voyage){roadFrame(dt);return}
 illustrate(dt);tickTrial(dt*(reduced.matches?6:1.28));
 if(time-lastFlow>64&&!reduced.matches){waterScene(m);lastFlow=time}draw()
}
const pop=$('pop'), box=$('box');
function closeBox(){if(pop.open)pop.close()}
pop.addEventListener('cancel',e=>{if(pendingSave||pop.classList.contains('victory'))e.preventDefault()});
function dialog(head,info,content,win=false){
 pop.classList.toggle('victory',win);
 drag=null;box.innerHTML='<button class="close circle" aria-label="Tanca">'+icon('close')+'</button><h2 id="popTitle">'+head+'</h2>'+(info?'<p>'+info+'</p>':'')+content;
 if(win)box.querySelector('.close').remove();else box.querySelector('.close').onclick=closeBox;
 if(!pop.open)pop.showModal();pop.scrollTop=0
}
function confirmBox(head,desc,name,fn){
 dialog(head,desc,'<div class="line"><button class="purple" id="no">TORNAR</button><button class="gold" id="yes">'+name+'</button></div>');
 $('no').onclick=closeBox;$('yes').onclick=()=>{closeBox();fn()}
}
function blank(){if(voyage){clearPart();return}confirmBox('COMENÇAM DE NOU?','POTS RECUPERAR EL PONT AMB LA FLETXA DE DESFER.','SÍ',()=>{
 const first=lesson>=0?practice(lesson):fresh(m.id);
 if(!commit(first,null,undefined,undefined,false))resetTrial();
 select(chapter(m).keys[0],false);message(intro());
 if(lesson>=0){teach(true);example()}
 else if(tool==='falca'&&[1,7].includes(m.id))cue(slopeCue(m))
})}
function paradeMenu(){
 let order=[];
 dialog('LA DESFILADA','TOCA ELS AMICS EN L’ORDRE QUE VULGUIS.', '<div class="line">'+Object.keys(targets).map(w=>'<button class="choice" data-who="'+w+'">'+image(pics[w])+targets[w]+'<span class="order" hidden></span></button>').join('')+'</div><button id="go" class="gold" disabled>'+icon('run')+'ENDAVANT!</button>');
 let group=box.querySelectorAll('[data-who]');
 for(let b of group)b.onclick=()=>{
  const w=b.dataset.who;order=order.includes(w)?order.filter(x=>x!==w):[...order,w];
  for(let it of group){
   let i=order.indexOf(it.dataset.who);it.classList.toggle('chosen',i>=0);
   let num=it.querySelector('span');num.hidden=i<0;num.textContent=i+1
  }
  $('go').disabled=!order.length
 };
 $('go').onclick=()=>{closeBox();startTrial(order,true)}
}

function celebrate(){
 const study=lesson>=0,next=study?lesson+1<lessons.length:m.id<WORK-1;
 const art=['tinet-meli-regal-flor','06-petit','tinet-meli-celebracio','tinet-meli-abracada','tinet-meli-celebracio','tinet-meli-abracada','tinet-meli-celebracio','tinet-meli-abracada'][m.id];
 const last=study&&!next, label=next?'SEGÜENT':'AVENTURES';
 dialog(last?'JA SAPS CONSTRUIR PONTS!':'HO HEM ACONSEGUIT!',chapter(m).final,image(last?'tinet-meli-salutacio':art,'people')+
 '<div class="line end"><button id="redo" class="purple">'+icon('retry')+'TORNA A JUGAR</button><button id="next" class="gold">'+label+icon('arrow')+'</button></div>',true);
 $('redo').onclick=()=>{
  closeBox();const id=m.id;
  if(study){enter(id,false,lesson);return}
  m=fresh(id);histories[id]=[];saveState();enter(id)
 };
 $('next').onclick=()=>{
  closeBox();
  if(!next){mapView();return}
  if(study)enter(lessons[lesson+1].id,false,lesson+1);else enter(m.id+1)
 }
}
function openCopy(z){
 if(!commit(copy(z),'JA TENS UNA CÒPIA. LA POTS CANVIAR!',undefined,undefined,false)){message('JA TENS AQUEST PONT AL TALLER.')}
}
function mini(el,d){
 let base=c;c=el.getContext('2d');c.scale(el.width/W,el.height/H);c.save();c.scale(1.32,1.32);c.translate(-200,-125);c.drawImage(A[chapter(d).bg],0,0,W,H);
 if(d.river&&chapter(d).bg==='taller')flooded(water(d));
 sail(vessel(d));bridge(d,x=>profile(d,x),false);rolling(d,null);c.restore();
 c.fillStyle='#321636e0';c.beginPath();c.roundRect(24,754,682,163,74);c.fill();
 for(let i=0;i<3;i++){
  c.globalAlpha=i<d.nuts?1:.24;picture('nou',52+i*115,773,120,120)
 }
 c.globalAlpha=1;
 for(let j=0;j<=d.river;j++){
  const y=870-j*41;
  c.lineWidth=15;c.strokeStyle='#7feeff';c.beginPath();c.moveTo(449,y);
  c.quadraticCurveTo(476,y-26,504,y);c.quadraticCurveTo(531,y+26,559,y);
  c.quadraticCurveTo(586,y-26,613,y);c.quadraticCurveTo(640,y+26,668,y);c.stroke()
 }
 c=base
}
function gallery(){
 dialog('ELS MEUS PONTS','TOCA UN PONT PER OBRIR-NE UNA CÒPIA.',
 '<div class="line">'+db.shelf.map((z,i)=>'<div class="slot"><button class="saved" data-index="'+i+'" aria-label="Obre el pont '+(i+1)+'"><canvas width="384" height="216"></canvas></button><button class="remove circle" data-del="'+i+'" aria-label="Esborra el pont '+(i+1)+'">'+icon('bin')+'</button></div>').join('')+'</div>'+
 '<div class="line"><button id="copyStory" class="purple">COPIA UN TRAM</button><button id="empty" class="gold">PONT NOU</button></div>');
 for(let b of box.querySelectorAll('.saved')){
  let z=db.shelf[+b.dataset.index];mini(b.querySelector('canvas'),z);
  b.onclick=()=>{closeBox();openCopy(z)}
 }
 for(let b of box.querySelectorAll('[data-del]'))b.onclick=()=>{
  let idx=+b.dataset.del;
  confirmBox('ESBORRAM AQUEST PONT?','<canvas id="sample" width="384" height="216"></canvas>','ESBORRA',()=>{db.shelf.splice(idx,1);saveState();gallery()});
  mini($('sample'),db.shelf[idx]);$('no').onclick=gallery
 };
 $('copyStory').onclick=pickSpan;
 $('empty').onclick=blank
}
function keep(){
 if(!m.plank.some(Boolean)){message('POSA UN TAULÓ O DIBUIXA UN CAMÍ.');return}
 if(db.shelf.length>=8){gallery();box.querySelector('p').textContent='EL PRESTATGE ÉS PLE. POTS LLEVAR UN PONT.';return}
 db.shelf.unshift(copy(m));saveState();burst(CX,410);
 message(persistent?'PONT DESAT! EL TROBARÀS A LA CARPETA.':'AQUEST PONT NOMÉS ES GUARDARÀ FINS QUE TANQUIS LA PÀGINA.')
}
function bindUI(){
 bindRoad();
 let tools=$('materials');
 tools.innerHTML=Object.keys(title).map(t=>'<button class="tool" data-tool="'+t+'"><span class="symbol">'+(t==='curt'||t==='forma'?image('taula'):A[t]?image(t):icon(t==='llapis'?'edit':'bin'))+'</span><span>'+title[t]+'</span></button>').join('')+
 '<button id="load" class="tool" title="CANVIA LA CÀRREGA"><span class="symbol">'+image('nou').repeat(3)+'</span><span id="total"></span></button>';
 for(let b of tools.querySelectorAll('[data-tool]'))bindSurface(b,b.dataset.tool);
 bindSurface(stage);stage.oncontextmenu=e=>e.preventDefault();
 $('load').onclick=cargo;
 for(let w of ['cart','boat']){
  let b=document.createElement('button');b.innerHTML=image(pics[w])+icon('tick');b.dataset.test=w;b.title=targets[w];b.setAttribute('aria-label','Prova '+targets[w]);b.onclick=()=>startTrial([w]);$('pass').appendChild(b)
 }
 const events={
  learn:()=>mapView(true),adventure:()=>mapView(),workshop:()=>enter(WORK),back:goBack,play:()=>startTrial(),hint,
  leaveMap:home,mapBench:()=>enter(WORK,true),
  friction:()=>{let z=copy(m);z.friction=(m.friction+1)%3;commit(z,['FUSTA LLISA. LES RODES LLISQUEN MÉS.','FUSTA NORMAL.','FUSTA ASPRA. COSTA MÉS AVANÇAR.'][z.friction])},
  sound:()=>{db.sound=!db.sound;saveState();music();avisPont('so')},
  full:async()=>{try{const d=desDelPont?top.document:document;if(d.fullscreenElement)await d.exitFullscreen();else await d.documentElement.requestFullscreen()}catch{if(running)message('POTS FER SERVIR F11 PER VEURE LA PANTALLA COMPLETA.')}},
  undo:()=>{if(voyage){roadUndo();return}if(trial)return;const h=memory();if(h.length){m=h.pop();saveState();resetTrial('HEM DESFET EL DARRER CANVI.');if(lesson>=0)teach();else if(tool==='falca'&&[1,7].includes(m.id)&&!m.last)cue(slopeCue(m))}},
  new:blank,files:gallery,save:keep,parade:paradeMenu,
  changeWater:()=>{let z=copy(m);z.river=(m.river+1)%3;commit(z,['EL RIU ESTÀ BAIX.','EL RIU HA PUJAT UN POC.','EL RIU ESTÀ BEN ALT!'][z.river],CX,water(z));fx('aigua-xof',.18)},
  change:()=>{
   if(voyage){roadRepair();return}
   if(!trial)return;
   if(!trial.playing&&!trial.problem&&!free&&m.id===6)startTrial([passed.cart?'boat':'cart']);else editAfter()
  },again:()=>startTrial(trial.order,trial.parade)
 };
 for(let [id,fn] of Object.entries(events))$(id).onclick=fn;
 document.addEventListener('keydown',e=>{
  if(pop.open||e.repeat)return;if(!running){
   if(e.key==='Escape'&&!document.fullscreenElement){
    if(!$('map').hidden)home();else if(desDelPont)tornaAlPont()
   }
   return
  }
  if(e.key==='Escape'){if(document.fullscreenElement)return;if(voyage&&trial)roadRepair();else if(trial)editAfter();else goBack()}
  else if(voyage&&!trial&&['ArrowLeft','ArrowRight'].includes(e.key))lookAt(m.part+(e.key==='ArrowRight'?1:-1));
  else if(e.ctrlKey&&e.key==='z'){e.preventDefault();events.undo()}
  else if(document.activeElement===stage&&e.key==='Enter'){e.preventDefault();if(!trial)startTrial()}
 });
 document.addEventListener('visibilitychange',()=>{
  drag=null;music();lastTime=0;
  if(!document.hidden&&running&&!frameRequest)frameRequest=requestAnimationFrame(loop)
 });
 window.addEventListener('pagehide',()=>{quiet();drag=null;if(frameRequest)cancelAnimationFrame(frameRequest);frameRequest=0});
 window.addEventListener('pageshow',e=>{if(e.persisted){music();lastTime=0;if(running&&!frameRequest)frameRequest=requestAnimationFrame(loop)}});window.addEventListener('blur',()=>drag=null);
 music();home()
}
async function boot(){
 let images=[];
 for(let [id,path] of Object.entries(PACK)){
  if(!path.endsWith('.webp'))continue;
  const img=new Image();A[id]=img;
  if(['portada','mestre','ui-boto-lila','ui-cartela-titol'].includes(id))img.fetchPriority='high';
  img.src=path;images.push(img.decode());
  if(id.startsWith('ui-')||['portada',...Object.keys(scenes)].includes(id))document.documentElement.style.setProperty('--'+id,'url("'+path+'")')
 }
 await Promise.all(images);
 for(let e of document.querySelectorAll('[data-art]'))e.src=PACK[e.dataset.art];
 bindUI();$('busy').hidden=true;avisPont('obert')
}
boot().catch(err=>{$('busy').textContent='NO S’HA POGUT OBRIR EL JOC.';avisPont('error');console.error(err)});
