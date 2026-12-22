'use strict';
/* MAPA-03C: nest expedition; preserves MAPA-03B.1 travel. No global project state. */
(async function(){
const $=s=>document.querySelector(s), map=$('#map'), hero=$('#hero'), notice=$('#notice'), NS='http://www.w3.org/2000/svg';
// MAPA-10.1: block native image callouts/selection without cancelling game gestures.
const illustratedSurfaces='#map,#pondView,#gardenView,#nestView,#secretView,#campView,#riberaView';
const illustratedTarget=e=>e.target instanceof Element && e.target.closest(illustratedSurfaces);
document.addEventListener('pointerdown',()=>{document.documentElement.dataset.mapaPointer='true'},true);
document.addEventListener('keydown',e=>{if(['Tab','Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))delete document.documentElement.dataset.mapaPointer},true);
for(const type of ['contextmenu','dragstart','selectstart'])document.addEventListener(type,e=>{if(illustratedTarget(e))e.preventDefault()},true);

// MAPA-07: independent production namespace; never import test progress into the real universe.
const sound=window.NostreMapaSo||{init(){},cue(){},leave(){},enter(){}};
const production=document.body.dataset.mapaHost==='production';
const embedded=production&&window.parent!==window&&['http:','https:'].includes(location.protocol);
function hostMessage(type){if(embedded)window.parent.postMessage('nostre:mapa:'+type+':v1',location.origin);}
const key=production?'nostre-grans-expedicions-v1':'mapa03b-prova-aillada-v1';
const previousKey='mapa03a-prova-aillada-v1';
const story=[
 {line:'LA BASSA ÉS SECA. L’AJUDEM?',manual:true},
 {line:'SEGUIM EL RIU FINS A LA CASCADA!',manual:true},
 {line:'TOCA LA CASCADA!',action:'source'},
 {line:'D’AQUÍ VE L’AIGUA!',manual:true},
 {line:'OBRE LA COMPORTA DE LA BASSA!',action:'bassa'},
 {line:'MIRA COM S’OMPLE LA BASSA!',manual:true},
 {line:'ARA, OBRE LA COMPORTA DEL JARDÍ!',action:'jardi'},
 {line:'L’AIGUA JA ARRIBA AL JARDÍ!',manual:true},
 {line:'TOCA LA REGADORA!',action:'regat'},
 {line:'L’AIGUA DONA VIDA A LA VALL!',manual:true},
 {line:'HEM DUIT AIGUA A LA BASSA I AL JARDÍ!'}
];
// MAPA-11: replay only affects the view, never saved achievements.
let replayStep=null;
const storyStep=()=>replayStep??state.step;
const waterVisual=k=>mode==='water'&&replayStep!==null?replayStep>=({source:3,bassa:5,jardi:7,regat:9}[k]):state[k];
const current=()=>story[storyStep()];
const expectedWater=()=>current()?.action;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);parent?.append(e);return e};
const say=s=>{notice.textContent=s};
let d;try{if(window.MAPA_CONFIG){d=window.MAPA_CONFIG}else{const response=await fetch('data/grans-expedicions.json?v=mapa11so');if(!response.ok)throw Error('config '+response.status);d=await response.json();}const img=new Image();img.src=d.background;await img.decode();$('#background').setAttribute('href',d.background);const art=d.water.pondArt,pi=new Image();pi.src=art.asset;await pi.decode();const [x,y,w,h]=art.box;for(const [k,v]of Object.entries({x,y,width:w,height:h,href:art.asset}))$('#pondArt').setAttribute(k,v);if(d.heroAsset){try{const fox=new Image();fox.src=d.heroAsset;await Promise.race([fox.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Rosset timeout')),3500))]);$('#heroSprite').setAttribute('href',d.heroAsset);$('#heroSprite').setAttribute('visibility','visible');$('#heroMarker').setAttribute('visibility','hidden')}catch{console.warn('Rosset sprite unavailable; provisional marker retained')}}}catch(e){$('#loading').textContent='NO PUC CARREGAR EL MAPA. TORNA-HO A PROVAR.';console.error(e);return}
let walkingArt=false;if(d.heroWalkAsset){try{const w=new Image();w.src=d.heroWalkAsset;await w.decode();$('#heroWalk').setAttribute('href',d.heroWalkAsset);walkingArt=true}catch{console.warn('Rosset walking pose unavailable')}}
const points={...Object.fromEntries(Object.entries(d.nodes).map(([k,v])=>[k,v.anchor])),...d.junctions};
const fresh=()=>({node:'campament',step:0,waterRestored:false,source:false,bassa:false,jardi:false,regat:false,revealed:false,pondStage:0,pondPhase:'intro',frogFound:false,gardenStep:0,gardenFound:false,flowerFound:false,flowerPicked:false,harvest:{},birdCare:{phase:0,filled:0},gardenPlots:{},punxetIntroduced:false,heroSeen:false,riberaFound:false,riberaShelter:false,nestStep:0,nestCollected:0,nestFound:false,caveFound:false,forestFound:false,treasureFound:false});let state=fresh(),mode='travel',active=null,busy=false,frame=0,epoch=0;
const cropKinds=['lletuga','tomatiga','carabassa'];
const harvestKinds=['flor',...cropKinds];
function restoreBirdCare(q){const phase=Number.isInteger(q?.phase)&&q.phase>=0&&q.phase<=3?q.phase:0;return {phase,filled:phase===0?0:phase>=2?3:Number.isInteger(q.filled)&&q.filled>=0&&q.filled<3?q.filled:0};}
function hasCropHarvest(){return cropKinds.some(k=>(state.harvest[k]||0)>0);}
function restoreHarvest(h){const out={};for(const k of harvestKinds){const n=h?.[k];if(Number.isSafeInteger(n)&&n>0)out[k]=n;}return out;}
// MAPA-11.4: four independent plots; migrate 11.2/11.3 saves without touching the old storage key.
function restorePlots(s){const out={};const valid=h=>h&&Number.isInteger(h.stage)&&h.stage>=0&&h.stage<=3?{stage:h.stage,watered:h.stage<3&&h.watered===true}:null;
 if(s.gardenPlots&&typeof s.gardenPlots==='object'&&!Array.isArray(s.gardenPlots)){for(const k of harvestKinds){const h=valid(s.gardenPlots[k]);if(h)out[k]=h;}return out;}
 const h=s.hort;if(h&&cropKinds.includes(h.kind)){const a=valid(h);if(a)out[h.kind]=a;}
 const step=state.gardenStep;if(step>=8&&!(step===14&&s.flowerPicked===true))out.flor={stage:3,watered:false};
 else if(step>=2&&step<=7)out.flor={stage:step<=4?1:2,watered:step===4||step===7};
 return out;}
function gardenWaiting(){return harvestKinds.some(k=>!!state.gardenPlots[k]);}
function derive(){if(state.step===10)state.waterRestored=true;state.source=state.waterRestored||state.step>=3;state.bassa=state.waterRestored||state.step>=5;state.jardi=state.waterRestored||state.step>=7;state.regat=state.waterRestored||state.step>=9;}
try{const s=JSON.parse(localStorage.getItem(key)||(!production&&(localStorage.getItem(previousKey)||localStorage.getItem('mapa02-prova-aillada-v1')))||'null');if(s&&typeof s==='object'){state.node=Object.hasOwn(d.nodes,s.node)?s.node:'campament';state.step=Number.isInteger(s.step)&&s.step>=0&&s.step<story.length?s.step:0;state.revealed=s.revealed===true;state.pondStage=Number.isInteger(s.pondStage)&&s.pondStage>=0&&s.pondStage<=3?s.pondStage:0;state.pondPhase=['intro','observe','time','finish','done'].includes(s.pondPhase)?s.pondPhase:'intro';if(state.pondPhase==='finish'&&state.pondStage!==3)state.pondPhase='observe';if(state.pondPhase==='time'&&state.pondStage===3)state.pondPhase='observe';state.frogFound=s.frogFound===true;if(state.frogFound&&state.pondPhase==='done')state.pondStage=3;state.gardenStep=Number.isInteger(s.gardenStep)&&s.gardenStep>=0&&s.gardenStep<=14?s.gardenStep:0;state.gardenFound=s.gardenFound===true;state.flowerFound=s.flowerFound===true||state.gardenFound;state.gardenPlots=restorePlots(s);state.heroSeen=s.heroSeen===true;state.riberaFound=s.riberaFound===true;state.riberaShelter=state.riberaFound&&s.riberaShelter===true;state.punxetIntroduced=s.punxetIntroduced===true;state.harvest=restoreHarvest(s.harvest);state.birdCare=restoreBirdCare(s.birdCare);state.flowerPicked=s.flowerPicked===true; if(state.gardenPlots.flor?.stage===3){state.flowerFound=true;state.flowerPicked=false;}if(state.harvest.flor>0)state.flowerFound=true;if(state.gardenFound)state.gardenStep=14;else if(state.gardenStep<9)state.gardenStep=state.flowerFound?9:0;state.nestStep=Number.isInteger(s.nestStep)&&s.nestStep>=0&&s.nestStep<=10?s.nestStep:0;state.nestCollected=Number.isInteger(s.nestCollected)&&s.nestCollected>=0&&s.nestCollected<=7?s.nestCollected:0;state.nestFound=s.nestFound===true;state.caveFound=s.caveFound===true;state.forestFound=s.forestFound===true;state.treasureFound=s.treasureFound===true;if(state.nestStep>=2)state.nestCollected=7;let oldWater=false;try{oldWater=JSON.parse(localStorage.getItem(production?'nostre-grans-expedicions-quadern-v1':'mapa05-quadern-aillat-v1')||'null')?.waterEver===true}catch{}state.waterRestored=s.waterRestored===true||s.step===10||oldWater;if(state.waterRestored)state.step=10;derive()}}catch{}
// The isolated prototype must not imply that progress is saved when storage is unavailable.
const storageWarning=$('#storageWarning');let progressSaveFailed=false,journalSaveFailed=false;
function storageStatus(){storageWarning.hidden=!(progressSaveFailed||journalSaveFailed);}
function save(){try{localStorage.setItem(key,JSON.stringify(state));progressSaveFailed=false;}catch{progressSaveFailed=true;}storageStatus();}

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let position=points[state.node].slice(),heading=1,travelSegment=null,reactionAt=0,displayLift=0;
const toName={campament:'AL CAMPAMENT',bosc:'AL BOSC SECRET',cascada:'A LA CASCADA',cova:'A LA COVA',pont:'AL PONT',bassa:'A LA BASSA',jardi:'AL JARDÍ',arbre:'A L’ARBRE GRAN'};
const scaleAt=y=>.83+.47*Math.max(0,Math.min(1,(y-245)/535));
const heroIntro=$('#heroIntro');let introTimer=0;
function hideHeroIntro(){clearTimeout(introTimer);heroIntro.setAttribute('visibility','hidden');}
function showHeroIntro(){if(state.heroSeen)return;heroIntro.setAttribute('visibility','visible');state.heroSeen=true;save();introTimer=setTimeout(hideHeroIntro,7200);}
for(const type of ['pointerdown','keydown'])document.addEventListener(type,hideHeroIntro,{capture:true});
// MAPA-11.5: the existing map hedgehog accompanies Rosset only during the bird-care errand.
function followingPunxet(){return state.birdCare.phase===1||state.birdCare.phase===2;}
// MAPA-11.6: one shared world transform; no independent follower animation or travel path.
function placePunxet({lift=0,bob=0}={}){const g=$('[data-life=hedgehog]');if(!g)return;const follow=followingPunxet();g.classList.toggle('punxet-follow',follow);if(!follow){if(g.parentNode!==$('#lifeLayer'))$('#lifeLayer').append(g);g.removeAttribute('transform');return;}
 if(g.parentNode!==hero)hero.insertBefore(g,$('#heroPose'));
 const [x,y,w,h]=d.nature.life.hedgehog.box,sc=.82;
 // Side-by-side in Rosset's coordinate system, independent of changes in heading.
 // SVG viewBox origin is explicit in CSS; the feet share the same lift and bob.
 g.setAttribute('transform',`translate(-55 ${3-lift-bob}) scale(${heading*sc} ${sc}) translate(${-x-w/2} ${-y-h})`);
}
function place(p,{moving=false,lift=0,bob=0}={}){position=p.slice();displayLift=lift;const scale=scaleAt(p[1]);hero.setAttribute('transform',`translate(${p[0]} ${p[1]}) scale(${scale})`);$('#heroPose').setAttribute('transform',`translate(0 ${-lift-bob}) scale(${heading} 1)`);const walking=moving&&walkingArt;$('#heroWalk').setAttribute('visibility',walking?'visible':'hidden');$('#heroSprite').setAttribute('visibility',walking?'hidden':d.heroAsset&&$('#heroSprite').getAttribute('href')?'visible':'hidden');const h=60,w=h*d.heroWalkAspect;for(const [k,v]of Object.entries({x:-w*.5,y:-h,width:w,height:h}))$('#heroWalk').setAttribute(k,v);$('#hero ellipse').setAttribute('opacity',lift?'0.22':'0.4');hero.style.opacity='1';map.dataset.rossetX=p[0].toFixed(2);map.dataset.rossetY=p[1].toFixed(2);map.dataset.rossetScale=scale.toFixed(3);map.dataset.rossetLift=lift.toFixed(2);heroIntro.setAttribute('transform',`translate(${p[0]} ${p[1]}) scale(${scale})`);placePunxet({lift,bob});}
// All polyline waypoints form a weighted undirected graph. Retarget from the current segment,
// including repeated retargeting before reaching its endpoint; never teleport back to a node.
const network=new Map(), locations=new Map(Object.entries(points));
function connect(a,b,magic=false,base=null){const len=distance(locations.get(a),locations.get(b));if(!network.has(a))network.set(a,[]);if(!network.has(b))network.set(b,[]);const bounds=base||[a,b];network.get(a).push({to:b,len,magic,bounds});network.get(b).push({to:a,len,magic,bounds});}
for(const [i,e]of d.edges.entries()){const ids=e.points.map((p,j)=>j===0?e.a:j===e.points.length-1?e.b:`edge${i}-${j}`);e.points.forEach((p,j)=>locations.set(ids[j],p));for(let j=0;j<ids.length-1;j++)connect(ids[j],ids[j+1],e.magicSegments?.includes(j)||false);}
function plan(to){let start=state.node;if(travelSegment){start='@current';locations.set(start,position.slice());network.set(start,[]);for(const n of travelSegment.bounds){const l=distance(position,locations.get(n));network.get(start).push({to:n,len:l,magic:travelSegment.magic,bounds:travelSegment.bounds})}}
const costs=new Map([[start,0]]),prior=new Map(),queue=new Set([start]);while(queue.size){let n=[...queue].reduce((a,b)=>costs.get(a)<=costs.get(b)?a:b);queue.delete(n);if(n===to)break;for(const e of network.get(n)||[]){let c=costs.get(n)+e.len;if(c<(costs.get(e.to)??Infinity)){costs.set(e.to,c);prior.set(e.to,{...e,from:n});queue.add(e.to)}}}if(!costs.has(to))return [];let es=[];for(let n=to;n!==start;){let e=prior.get(n);es.unshift({...e,a:locations.get(e.from).slice(),b:locations.get(n).slice()});n=e.from}return es;}

function paint(){derive();for(const[k,v]of Object.entries(state))map.dataset[k]=String(v);map.dataset.replayingWater=String(mode==='water'&&replayStep!==null);map.dataset.step=String(storyStep());for(const k of ['source','bassa','jardi','regat'])map.dataset[k]=String(waterVisual(k));map.dataset.missionMode=mode==='water'?'aigua':mode==='reveal'?'secret':state.step===10?'feta':'viatge';if(!busy&&!travelSegment)place(points[state.node]);updateSpots();for(const k of ['source','bassa','jardi','regat']){const g=$(`[data-water-zone="${k}"]`);if(g){g.classList.toggle('done',waterVisual(k));g.classList.toggle('next',k===expectedWater());const h=g.querySelector('.hot');h.setAttribute('tabindex',k===expectedWater()?'0':'-1');h.setAttribute('aria-disabled',String(k!==expectedWater()));}}for(const k of ['bassa','jardi']){const flowing=waterVisual(k);$('#channel-'+k).classList.toggle('active',flowing);$('#gate-'+k).classList.toggle('open',flowing)}updatePondAccess();updateContext();}
function showStory(){const q=current(),activeStory=mode==='water',manual=activeStory&&q.manual;$('#play').classList.toggle('story-active',activeStory);map.dataset.manual=String(!!manual);$('#cartela').hidden=!manual;$('#notice').hidden=!!manual;updateContext();$('#cartela').textContent=manual?q.line+'  ›':'';if(activeStory&&!manual)say(q.line);}
function nextWaterStep(){if(replayStep!==null){replayStep++;}else{state.step++;derive();save();}}
function advanceStory(){if(mode!=='water'||!current()?.manual)return;nextWaterStep();if(storyStep()===10){setMode('travel');say(state.frogFound?'JA TENIM AIGUA! LA VALL AMAGA TRES SÍMBOLS MÀGICS.':'JA TENIM AIGUA! QUÈ HI VIU A LA BASSA?');return}paint();showStory();}
const spotGroups=new Map();
const missionCueText={pending:'!',done:'✓',none:''};
const zoneLabels={campament:'CAMPAMENT',pont:'CREUAR',bosc:'BOSC',cova:'COVA',cascada:'AIGUA',bassa:'BASSA',jardi:'JARDÍ',arbre:'NIU'};
function zoneMission(id){
 if(mode==='water'){const z=expectedWater();return id==='cascada'&&z==='source'||id==='bassa'&&z==='bassa'||id==='jardi'&&z==='jardi'||id==='regat'&&id==='regat'?'pending':id==='cascada'&&waterVisual('source')||id==='bassa'&&waterVisual('bassa')||id==='jardi'&&waterVisual('jardi')?'done':'none'}
 if(mode==='reveal')return id==='cascada'&&!state.revealed?'pending':id==='cascada'&&state.revealed?'done':'none';
 if(id==='campament')return state.treasureFound?'done':allClues()?'pending':'none';
 if(id==='cova')return state.caveFound?'done':'pending';
 if(id==='bosc')return state.forestFound?'done':'pending';
 if(id==='cascada')return !state.waterRestored||!state.revealed?'pending':'done';
 if(id==='bassa')return state.frogFound?'done':state.bassa?'pending':'none';
 if(id==='jardi')return state.gardenFound?'done':state.regat?'pending':'none';
 if(id==='arbre')return state.nestFound?'done':'pending';
 if(id==='pont')return 'none';
 return 'none';
}
function updateSpots(){for(const [id,spot]of spotGroups){const m=zoneMission(id);spot.g.dataset.mission=m;spot.g.classList.toggle('garden-await',id==='jardi'&&state.regat&&gardenWaiting());spot.g.classList.toggle('here',mode==='travel'&&!busy&&id===state.node);spot.g.classList.toggle('destination',busy&&map.dataset.destination===id);spot.g.classList.toggle('landmark',['campament','pont','bassa'].includes(id));spot.cue.textContent=missionCueText[m];const cue=spot.cue;cue.setAttribute('aria-hidden',String(m==='none'));spot.hit.setAttribute('aria-label',spot.label+(id==='jardi'&&state.regat&&gardenWaiting()?' · plantes que ens esperen':m==='pending'?' · missió disponible':m==='done'?' · fet':''));}}
// The visible outer edge is the input boundary for each marked point.
const waterRingRadius=23.5;
function ringHit(group, x, y, radius, label, tabIndex=0) {
 const hit=el('circle',{cx:x,cy:y,r:radius,class:'hot',tabindex:tabIndex,role:'button','aria-label':label},group);
 return hit;
}
const ringContacts=new WeakMap();
function svgPoint(svg,e) {
 return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
for(const svg of [map,$('#campView')]){
 svg.addEventListener('pointerdown', e=>{
  if(e.isPrimary&&e.button===0)ringContacts.set(svg,svgPoint(svg,e));
 },{capture:true});
 svg.addEventListener('pointercancel',()=>ringContacts.delete(svg),{capture:true});
}
function bindRingClick(hit, run) {
 hit.addEventListener('click',e=>{
  const svg=hit.ownerSVGElement;
  const {x,y}=ringContacts.get(svg)||svgPoint(svg,e);
  ringContacts.delete(svg);
  const point=hit.nextElementSibling;
  const style=getComputedStyle(point);
  const reach=(parseFloat(style.r)||point.r.baseVal.value)+parseFloat(style.strokeWidth)/2;
  if(e.detail&&Math.hypot(x-hit.cx.baseVal.value,y-hit.cy.baseVal.value)>reach)return;
  run();
 });
}
function addSpot(parent,id,box,label,cb,water=false){const[x,y,w,h]=box;const g=el('g',water?{'data-water-zone':id,class:'water-hit'}:{'data-zone':id,'data-mission':'none'},parent);const hit=ringHit(g,x+w/2,y+h/2,water?waterRingRadius:20,label);const ring=el('circle',{cx:x+w/2,cy:y+h/2,r:17,class:'ring'},g);el('circle',{cx:x+w/2,cy:y+h/2,r:5,class:'marker'},g);const t=el('text',{x:x+w/2,y:y+17,'text-anchor':'middle',class:'zoneLabel'},g);t.textContent=zoneLabels[id]||label;const cue=el('text',{x:x+w/2,y:y+h+16,'text-anchor':'middle',class:'missionCue','aria-hidden':'true'},g);if(!water)spotGroups.set(id,{g,hit,cue,label}); if(cb){bindRingClick(hit,()=>{if(mode==='travel')cb()});hit.addEventListener('keydown',e=>{if(mode==='travel'&&['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();cb()}})}return hit;}
for(const[k,v]of Object.entries(d.nodes))addSpot($('#spots'),k,v.hit,v.label,()=>travel(k));
const campObjects=el('g',{id:'campObjects',visibility:'hidden'},$('#spots'));
for(const [id,box,label,action] of [['tent',[36,520,145,185],'TENDA',()=>openCamp('tenda')],['cabin',[285,465,175,145],'CASETA',()=>openCamp('caseta')]]){
 const [x,y,w,h]=box,g=el('g',{'data-camp-object':id},campObjects),hit=ringHit(g,x+w/2,y+h/2,19,label,-1);
 el('circle',{cx:x+w/2,cy:y+h/2,r:17,class:'ring'},g);el('circle',{cx:x+w/2,cy:y+h/2,r:5,class:'marker'},g);const t=el('text',{x:x+w/2,y:y+h/2-24,'text-anchor':'middle',class:'zoneLabel'},g);t.textContent=label;
 const run=()=>{if(mode!=='travel'||busy||gathering()||$('#play').hidden)return;if(state.node==='campament')action();else walk(plan('campament'),'campament',action)};bindRingClick(hit,run);hit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();run()}});
}
const waterOrder=['source','bassa','jardi','regat'];const waterBoxes={source:d.water.source.hit,bassa:d.water.bassa.hit,jardi:d.water.jardi.hit,regat:d.water.wateringCan.hit};
for(const [id,label] of Object.entries({source:'LA CASCADA',bassa:'CANAL DE LA BASSA',jardi:'CANAL DEL JARDÍ',regat:'LA REGADORA'})){const e=addSpot($('#waterSpots'),id,waterBoxes[id],label,null,true);e.addEventListener('keydown',ev=>{if(['Enter',' '].includes(ev.key)){ev.preventDefault();waterAction(id)}})}
addSpot($('#revealSpot'),'secret',d.water.secret.hit,'SECRET DEL CRISTALL',null).addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();reveal()}});
$('#pondClipPath').setAttribute('d',d.water.pondShape);for(const id of ['bassa','jardi'])el('path',{id:'channel-'+id,d:d.water[id].path,class:'channel'},$('#channels'));
for(const [id,g]of Object.entries(d.water.gates)){const [x,y]=g.center,group=el('g',{id:'gate-'+id,transform:`translate(${x} ${y}) rotate(${g.angle})`,class:'gate'},$('#gates'));el('ellipse',{rx:25,ry:7,cy:8,fill:'#312919',opacity:'.36'},group);for(const n of [-1,1]){el('rect',{x:n*22-4,y:-21,width:8,height:37,rx:2,fill:'#80532c',stroke:'#49301d','stroke-width':2},group);el('path',{d:`M${n*22-2} -17 v27`,stroke:'#d5a26a','stroke-width':2},group)}const panel=el('g',{class:'gate-panel'},group);el('rect',{x:-20,y:-10,width:40,height:19,rx:3,fill:'#a8733f',stroke:'#5b3b25','stroke-width':2},panel);el('path',{d:'M-19 -3 H19 M-19 3 H19',stroke:'#583b26','stroke-width':1.4},panel);el('path',{d:'M-13 -8 L13 7',stroke:'#d6aa73','stroke-width':3},panel);el('circle',{cx:0,cy:-12,r:5,fill:'#e5b968',stroke:'#714822','stroke-width':2},panel);}
for(const [x,y]of d.water.gardenPlots){const g=el('g',{transform:`translate(${x} ${y})`,class:'garden-spark'},$('#garden'));for(const [dx,dy]of [[0,-8],[-11,4],[12,7]])el('path',{d:`M${dx} ${dy-6} l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z`,fill:'#fff8ca',opacity:'.85'},g)}
function cancel(keepLens=false){if(active){let id=active.id;active=null;try{if(map.hasPointerCapture(id))map.releasePointerCapture(id)}catch{}}$('#trace').setAttribute('points','');if(keepLens!==true){$('#lens').setAttribute('visibility','hidden');$('#mapMagnified').setAttribute('visibility','hidden');}trailRender();}
function stop(){epoch++;cancelAnimationFrame(frame);busy=false;map.dataset.busy='false';travelSegment=null;map.dataset.destination='';$('#lupa').disabled=false;$('#heroReaction').setAttribute('opacity','0');hero.style.opacity='1';place(points[state.node]);paint()}
const instructions={travel:'ON ANEM? TOCA UN LLOC!',water:'TOCA LA CASCADA I SEGUEIX L’AIGUA!',reveal:'PASSA LA LUPA PER DAMUNT EL CRISTALL!'};
function waterHint(){return current()?.line||story[10].line}
function setMode(m){if(busy)return;if(mode==='reveal'&&m!=='reveal')resetTrail();cancel();const startWater=m==='water'&&mode!=='water';if(m!=='water')replayStep=null;stop();mode=m==='water'&&storyStep()===10?'travel':m;map.dataset.mode=mode;$('#lupa').setAttribute('aria-pressed',String(mode==='reveal'));$('#lupa').setAttribute('aria-label',mode==='reveal'?'DEIXA LA LUPA':'LUPA');paint();showStory();if(mode==='travel'){arrivalHint(state.node);nestMapHint()}else if(mode!=='water'){say(trailAvailable()?trailHint():instructions[mode]);placeMapLens(trailAvailable()?trailFirst:[Math.min(1490,Math.max(100,position[0]+110)),Math.min(790,Math.max(105,position[1]-100))]);trailRender();}if(startWater&&mode==='water')sound.cue('aigua');}
function walk(es,to,onArrival=null){if(!es.length)return;cancelAnimationFrame(frame);const token=++epoch;busy=true;map.dataset.busy='true';map.dataset.destination=to;$('#lupa').disabled=true;updatePondAccess();updateContext();say('ANEM '+toName[to]+'!');let i=0,passed=0;const total=es.reduce((n,e)=>n+e.len,0),speed=Math.max(.34,total/5500);let start=performance.now(),last=start,dist=0;const initialLift=displayLift;let cursor=0;for(let j=0;j<es.length;){if(!es[j].magic){cursor+=es[j++].len;continue}let end=j,span=0;while(end<es.length&&es[end].magic)span+=es[end++].len;for(let k=j;k<end;k++)Object.assign(es[k],{magicStart:cursor,magicLength:span});cursor+=span;j=end;}
function finish(){if(token!==epoch)return;state.node=to;busy=false;travelSegment=null;map.dataset.busy='false';map.dataset.destination='';$('#lupa').disabled=false;place(points[to]);save();paint();say('JA SOM '+toName[to]+'!');arrivalHint(to);nestMapHint();if(onArrival&&mode==='travel'&&!busy&&!gathering()&&!$('#play').hidden)onArrival();}
if(reduce()){finish();return}function move(t){if(token!==epoch)return;dist+=Math.max(0,Math.min(50,t-last))*speed;last=t;while(i<es.length-1&&dist-passed>=es[i].len){passed+=es[i].len;i++;if(es[i].magic!==es[i-1].magic||es[i-1].to==='pont')reactionAt=t;}let e=es[i],f=e.len?Math.min(1,Math.max(0,(dist-passed)/e.len)):1;travelSegment=e;const dx=e.b[0]-e.a[0];if(Math.abs(dx)>3)heading=dx<0?-1:1;const p=[e.a[0]+(e.b[0]-e.a[0])*f,e.a[1]+(e.b[1]-e.a[1])*f];const arc=e.magic?Math.sin(Math.PI*Math.min(1,Math.max(0,(dist-e.magicStart)/Math.max(1,e.magicLength))))*32:0;const ease=Math.min(1,(t-start)/140);const lift=initialLift*(1-ease)+arc*ease;const bob=e.magic?0:Math.abs(Math.sin(dist*.13))*3.5;place(p,{moving:true,lift,bob});$('#heroReaction').setAttribute('opacity',String(e.magic ? .8 : Math.max(0,1-(t-reactionAt)/550)));if(dist>=total){$('#heroReaction').setAttribute('opacity','0');finish();return}frame=requestAnimationFrame(move)}travelSegment=es[0];frame=requestAnimationFrame(move);}
function arrivalLine(id){
 const count=clues().filter(Boolean).length;
 switch(id){
 case 'campament': return !state.waterRestored&&!allClues()?(state.step?'CONTINUEM LA MISSIÓ DE L’AIGUA?':'LA BASSA ÉS SECA. LI PORTEM AIGUA?'):state.treasureFound?'JA HEM TROBAT LA MEDALLA!':allClues()?'JA TENIM ELS TRES SÍMBOLS! MIRA EL MAPA DAMUNT LA SOCA!':'LA VALL AMAGA TRES SÍMBOLS. ENS EN FALTEN '+(3-count)+'!';
 case 'cascada':return !state.waterRestored?'D’AQUÍ VE L’AIGUA!':!state.revealed?'HI HA QUALQUE COSA QUE BRILLA!':'JA HEM TROBAT EL CRISTALL!';
 case 'bassa':return !state.bassa?'LA BASSA TÉ SET! PRIMER DUEM-HI AIGUA.':state.frogFound?'LA GRANOTA VIU A LA BASSA!':'QUÈ HI VIU DINS L’AIGUA?';
 case 'jardi':return !state.regat?'EL JARDÍ NECESSITA AIGUA!':gardenWaiting()?'LES PLANTES ENS ESPEREN!':'QUÈ SEMBREM AVUI?';
 case 'arbre':return state.nestFound?(state.birdCare.phase===1?'DUEM LLAVORS I AIGUA ALS OCELLS!':'EL NIU ÉS PLE DE VIDA!'):'L’OCELLET NECESSITA UN NIU!';
 case 'bosc':return state.forestFound?'JA HEM TROBAT LA FULLA!':'AGAFA LA LUPA I MIRA BÉ!';
 case 'cova':return state.caveFound?'JA HEM TROBAT EL SOL!':'QUÈ HI HA AMAGAT DINS LA COVA?';
 case 'pont':return state.waterRestored&&!gathering()?(state.riberaFound?'PODEM TORNAR AL RACÓ DE LA FALGUERA.':'BRILLEN UNES PETJADES! PROVA LA LUPA.'):'EL PONT UNEIX LA VALL!';
 default:return 'ON ANEM? TOCA UN LLOC!';
 }
}
function arrivalHint(id){updateContext();if(gathering()){nestMapHint();return}say(state.birdCare.phase===2&&['arbre','campament'].includes(id)?'TORNEM A LA CASETA DE PEDRA!':arrivalLine(id));}
function travel(id){if(mode!=='travel'||!Object.hasOwn(d.nodes,id))return;if(busy&&map.dataset.destination===id)return;if(!busy&&id===state.node){if(id==='bassa'&&state.bassa)openPond();else if(id==='jardi'&&state.regat)openGarden();else if(id==='arbre')openNest();else if(id==='cova'||id==='bosc'||(id==='campament'&&allClues()))openSecretScene(id);else if(id==='cascada'&&!state.waterRestored)setMode('water');else if(id==='cascada'&&!state.revealed)setMode('reveal');else arrivalHint(id);return}walk(plan(id),id);}
function waterAction(id){if(mode!=='water'||!expectedWater()||id!==expectedWater())return;nextWaterStep();paint();showStory();sound.cue(id==='regat'?'regar':'aigua');if(id==='regat'){const g=$('#wateringFx');g.classList.remove('splash');void g.getBoundingClientRect();g.classList.add('splash');}}
function reveal(){if(mode!=='reveal')return;if(state.revealed){setMode('travel');return}state.revealed=true;save();paint();setMode('travel');say(clueMessage('EL CRISTALL'))}
function coords(e){let p=map.createSVGPoint();p.x=e.clientX;p.y=e.clientY;let q=p.matrixTransform(map.getScreenCTM().inverse());return[q.x,q.y]}
const inside=(p,r)=>p[0]>=r[0]&&p[0]<=r[0]+r[2]&&p[1]>=r[1]&&p[1]<=r[1]+r[3];
function placeMapLens(p){trailLensPoint=p;$('#mapOpticCircle').setAttribute('cx',p[0]);$('#mapOpticCircle').setAttribute('cy',p[1]);$('#mapZoom').setAttribute('transform',`translate(${p[0]} ${p[1]}) scale(1.48) translate(${-p[0]} ${-p[1]})`);$('#mapMagnified').setAttribute('visibility','visible');$('#lens').setAttribute('transform',`translate(${p[0]} ${p[1]})`);$('#lens').setAttribute('visibility','visible');}
function sample(p){if(!active)return;if(mode==='water'){const expected=active.expected;if(expected){
 const [x,y,w,h]=waterBoxes[expected];
 if(Math.hypot(p[0]-x-w/2,p[1]-y-h/2)<=waterRingRadius)active.hit=true;
 }}if(mode==='reveal'){placeMapLens(p);if(inside(p,d.water.secret.hit))active.hit=true;if(active.trail){sampleTrail(p,active.trail);trailRender(active.trail);}}}
function sampleTo(e){const p=coords(e),old=active.last,n=Math.max(1,Math.ceil(distance(p,old)/12));for(let i=1;i<=n;i++)sample([old[0]+(p[0]-old[0])*i/n,old[1]+(p[1]-old[1])*i/n]);active.last=p}
map.addEventListener('pointerdown',e=>{if(mode==='travel'||busy||active||e.button!==0||(mode==='water'&&!expectedWater()))return;const p=coords(e);e.preventDefault();active={id:e.pointerId,last:p,expected:expectedWater(),hit:false,trail:mode==='reveal'&&trailAvailable()?{...trailProgress}:null};map.setPointerCapture(e.pointerId);sample(p)});
map.addEventListener('pointermove',e=>{if(active?.id===e.pointerId)sampleTo(e)});map.addEventListener('pointerup',e=>{if(active?.id!==e.pointerId)return;sampleTo(e);const a=active;cancel(mode==='reveal');if(mode==='water'){if(a.hit)waterAction(a.expected);else if(!current()?.manual)say(waterHint())}else if(mode==='reveal'){if(a.hit){reveal()}else if(a.trail)finishTrail(a.trail);else say(instructions.reveal)}});
for(const name of ['pointercancel','lostpointercapture'])map.addEventListener(name,e=>{if(active?.id===e.pointerId)cancel(mode==='reveal')});window.addEventListener('blur',()=>cancel(mode==='reveal'));document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel(mode==='reveal')});
$('#lupa').addEventListener('click',()=>setMode(mode==='reveal'?'travel':'reveal'));if(new URLSearchParams(location.search).has('debug'))$('#debug').hidden=false;$('#mission').addEventListener('click',()=>{if(mode==='travel'&&!busy&&!state.waterRestored&&['campament','cascada'].includes(state.node))setMode('water')});$('#crystalEnter').addEventListener('click',()=>{if(mode==='travel'&&!busy&&state.node==='cascada'&&!state.revealed)setMode('reveal')});$('#cartela').addEventListener('click',advanceStory);$('#pause').addEventListener('click',()=>setMode('travel'));$('#replay').addEventListener('click',()=>{if(busy||mode!=='travel'||state.node!=='cascada'||!state.waterRestored||!state.revealed)return;replayStep=0;setMode('water')});$('#debug').addEventListener('click',()=>{let on=map.classList.toggle('debug');$('#debug').setAttribute('aria-pressed',String(on))});$('#back').addEventListener('click',()=>{sound.leave();cancel();replayStep=null;stop();if(embedded){hostMessage('exit');return}$('#play').hidden=true;$('#entry').hidden=false});$('#enter').addEventListener('click',()=>{$('#entry').hidden=true;$('#play').hidden=false;setMode('travel');sound.enter()});

/* MAPA-03A nature scene: manual time, exact original paths, isolated state. */
// LEEME art futur: canviar `nature.pond` / `nature.garden` assets al JSON sense tocar viewBox ni hits.
const pondData=d.nature.pond, pondView=$('#pondView'), pondScene=$('#pondScene');
const pondAssets=new Map();let pondToken=0,pondGesture=null,pondLoading=false;
const setImage=(element,asset,box)=>{if(box){const[x,y,w,h]=box;for(const[k,v]of Object.entries({x,y,width:w,height:h}))element.setAttribute(k,v)}if(asset)element.setAttribute('href',asset);else element.removeAttribute('href');};
pondView.setAttribute('viewBox',pondData.viewBox.join(' '));setImage($('#pondBase'),pondData.background,[0,0,1600,900]);setImage($('#pondFull'),null);setImage($('#frogOnMap'),null,pondData.mapBox);
function originalAsset(path){if(!pondAssets.has(path)){const img=new Image();img.src=path;pondAssets.set(path,Promise.race([img.decode().then(()=>true).catch(()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),4500))]));}return pondAssets.get(path).then(ok=>{if(!ok)pondAssets.delete(path);return ok})}
function updatePondAccess(){ const visible=waterVisual('bassa')&&state.frogFound;const sprite=$('#frogOnMap');const has=!!sprite.getAttribute('href');$('#frogMemory').setAttribute('visibility',visible&&!has?'visible':'hidden');sprite.setAttribute('visibility',visible&&has?'visible':'hidden'); updateGardenAccess(); updateNestAccess(); }
function refreshFrogMap(){if(!state.frogFound||!state.bassa)return;const asset=pondData.stages[3].asset;originalAsset(asset).then(ok=>{if(state.frogFound&&state.bassa&&ok){setImage($('#frogOnMap'),asset,pondData.mapBox);$('#frogOnMap').setAttribute('visibility','visible');$('#frogMemory').setAttribute('visibility','hidden')}})}
let pondTaps=0;
function reactPond(){if(pondLoading||state.pondStage!==3)return;sound.cue('granota');const a=$('#pondAnimal');a.classList.remove('hop','flip');void a.getBoundingClientRect();a.classList.add(++pondTaps%2?'hop':'flip');pondView.dataset.reaction=pondTaps%2?'hop':'flip';pondView.dataset.taps=String(pondTaps);}
// Siluetes en el sistema de coordenades de la bassa, amb marge per al dit.
const pondContours=[
 'M612 564 Q639 498 688 519 Q731 538 765 503 C829 455 886 557 808 573 Q766 580 739 561 Q703 573 669 557 Q638 543 612 564Z',
 'M601 547 Q628 471 691 502 Q732 522 762 481 C830 438 887 548 803 566 Q764 567 737 553 L703 582 L674 564 L683 540 Q638 526 601 547Z',
 'M607 546 Q625 503 688 485 L731 444 Q795 409 830 465 Q858 512 796 547 L795 574 L674 597 L654 541Z',
 'M1110 601 Q1118 579 1151 574 L1202 547 Q1206 512 1248 516 Q1283 491 1302 534 Q1330 570 1280 601 L1312 662 L1190 680 L1117 676 L1131 638 Q1105 623 1110 601Z'
];
function renderPond(){const token=++pondToken,stage=pondData.stages[state.pondStage],phase=state.pondPhase;pondView.dataset.stage=String(state.pondStage);pondView.dataset.phase=phase;$('#pondCard').hidden=phase!=='intro';$('#pondCard').textContent='QUÈ HA ARRIBAT AMB L’AIGUA?  ›';$('#pondStatus').hidden=phase==='intro';$('#pondStatus').textContent=phase==='observe'?'TOCA '+(state.pondStage===3?'LA GRANOTA!':'L’ANIMAL!'):phase==='time'?stage.line:phase==='finish'?'HEM DESCOBERT COM CREIX UNA GRANOTA!':phase==='done'?'LA GRANOTA VIU A LA BASSA!':'';$('#pondTime').hidden=phase!=='time';$('#pondFinish').hidden=!['finish','done'].includes(phase);$('#pondReplay').hidden=!['finish','done'].includes(phase);const interactive=phase==='observe'||state.pondStage===3&&['finish','done'].includes(phase);$('#pondHit').setAttribute('tabindex',interactive?'0':'-1');$('#pondHit').setAttribute('aria-disabled',String(!interactive));$('#pondHit').setAttribute('d',pondContours[state.pondStage]);const e=$('#pondRipple ellipse');e.setAttribute('cx',stage.hit[0]+stage.hit[2]/2);e.setAttribute('cy',stage.hit[1]+stage.hit[3]*.75);e.setAttribute('rx',75);e.setAttribute('ry',19);$('#pondRipple').style.transformOrigin=`${e.getAttribute('cx')}px ${e.getAttribute('cy')}px`;$('#pondHit').setAttribute('aria-label',stage.name);$('#pondAnimal').setAttribute('visibility','hidden');$('#pondMissing').setAttribute('visibility','hidden');$('#pondAssetStatus').hidden=true;pondLoading=true;pondView.dataset.asset='loading';setImage($('#pondAnimal'),null,stage.box);originalAsset(stage.asset).then(ok=>{if(token!==pondToken||pondScene.hidden)return;pondLoading=false;pondView.dataset.asset=ok?'original':'missing';if(ok){setImage($('#pondAnimal'),stage.asset,stage.box);$('#pondAnimal').setAttribute('visibility','visible')}else{$('#pondMissingName').textContent=stage.name;$('#pondMissing').setAttribute('visibility','visible');$('#pondAssetStatus').hidden=false;} });}
function pondAdvance(phase){if(pondScene.hidden||state.pondPhase!==phase)return;if(phase==='intro'){state.pondPhase='observe'}else if(phase==='observe'){if(pondLoading)return;state.pondPhase=state.pondStage===3?'finish':'time';if(state.pondStage===3)state.frogFound=true}else if(phase==='time'){state.pondStage++;state.pondPhase='observe'}else return;save();renderPond();if(phase==='observe'){const f=$('#pondRipple');f.classList.remove('ripple');void f.getBoundingClientRect();f.classList.add('ripple');if(state.pondStage===3){const t=pondToken;originalAsset(pondData.stages[3].asset).then(()=>{if(t===pondToken&&!pondScene.hidden)reactPond()})}}}
async function openPond(){if(mode!=='travel'||busy||state.node!=='bassa'||!state.bassa||!pondScene.hidden)return;if(!await originalAsset(pondData.background)){say('NO PUC CARREGAR LA BASSA. TORNA-HO A PROVAR.');return}if(mode!=='travel'||busy||state.node!=='bassa'||!state.bassa||!pondScene.hidden||$('#play').hidden)return;cancel();stop();$('#play').hidden=true;pondScene.hidden=false;renderPond();}
function closePond(finish=false){if(pondScene.hidden)return;if(finish&&['finish','done'].includes(state.pondPhase)){state.pondPhase='done';state.frogFound=true;save()}pondToken++;pondGesture=null;pondScene.hidden=true;$('#play').hidden=false;setMode('travel');refreshFrogMap();arrivalHint(state.node);}
$('#pondEnter').addEventListener('click',openPond);$('#pondBack').addEventListener('click',()=>closePond());$('#pondFinish').addEventListener('click',()=>closePond(true));$('#pondCard').addEventListener('click',()=>pondAdvance('intro'));$('#pondTime').addEventListener('click',()=>pondAdvance('time'));$('#pondReplay').addEventListener('click',()=>{if(!['finish','done'].includes(state.pondPhase))return;state.pondStage=0;state.pondPhase='intro';save();renderPond()});
function pondCoords(e){const p=pondView.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(pondView.getScreenCTM().inverse());return[q.x,q.y]}
const pondHit=$('#pondHit');pondHit.addEventListener('pointerdown',e=>{if(!(state.pondPhase==='observe'||state.pondStage===3&&['finish','done'].includes(state.pondPhase))||pondGesture||pondLoading||e.button!==0)return;e.preventDefault();pondGesture={id:e.pointerId,stage:state.pondStage};pondHit.setPointerCapture(e.pointerId)});pondHit.addEventListener('pointerup',e=>{if(pondGesture?.id!==e.pointerId)return;const g=pondGesture;pondGesture=null;if(g.stage===state.pondStage&&pondHit.isPointInFill(new DOMPoint(...pondCoords(e)))){if(state.pondPhase==='observe')pondAdvance('observe');else reactPond()}});for(const type of ['pointercancel','lostpointercapture'])pondHit.addEventListener(type,e=>{if(pondGesture?.id===e.pointerId)pondGesture=null});pondHit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();if(state.pondPhase==='observe')pondAdvance('observe');else if(state.pondStage===3)reactPond()}});
window.addEventListener('blur',()=>{pondGesture=null});document.addEventListener('visibilitychange',()=>{if(document.hidden)pondGesture=null});


/* MAPA-11.4 — EL NOSTRE HORT: independent plots + optional butterfly discovery. */
const gd=d.nature.garden, gv=$('#gardenView'), gs=$('#gardenScene');
gv.setAttribute('viewBox',gd.viewBox.join(' '));setImage($('#gardenBase'),gd.background,[0,0,1600,900]);
const hortKinds={lletuga:{label:'LLETUGUES',ratio:132/171,width:126},tomatiga:{label:'TOMÀTIGUES',ratio:208/138,width:104},carabassa:{label:'CARABASSES',ratio:232/415,width:190}};
const hortPath=k=>'imagenes/mapa-expedicions/mapa-hort-'+k+'.webp?v=mapa112';
const harvestLabels={flor:'FLORS',lletuga:'LLETUGUES',tomatiga:'TOMÀTIGUES',carabassa:'CARABASSES'};
const harvestAsset=k=>k==='flor'?gd.plants[2]:hortPath(k);
// Soil quadrilateral subdivided into 3 perspective strips. Each strip supports two plants.
const beds={
 lletuga:{polygon:'540,438 700,404 908,543 700,600 528,522',spots:[[670,475,.67],[755,540,.78]]},
 tomatiga:{polygon:'700,404 860,371 1116,486 908,543',spots:[[870,431,.70],[945,497,.77]]},
 carabassa:{polygon:'860,371 1020,337 1324,430 1116,486',spots:[[1053,395,.66],[1171,440,.70]]},
 flor:{spots:[[1456,488,.72]]}
};
const hortCan=$('#hortCanHit'),hortArt=$('#hortArt'),harvestHits=$('#harvestHits'),harvestDialog=$('#harvestDialog');
let gardenToken=0,selectedSeed=null,hortArmed=false,harvestTarget=null,harvestNotice='',gardenBusy=false;
const emptyKinds=()=>harvestKinds.filter(k=>!state.gardenPlots[k]);
const thirstyKinds=()=>harvestKinds.filter(k=>state.gardenPlots[k]&&state.gardenPlots[k].stage<3&&!state.gardenPlots[k].watered);
const matureKinds=()=>harvestKinds.filter(k=>state.gardenPlots[k]?.stage===3);
const waitingKinds=()=>harvestKinds.filter(k=>state.gardenPlots[k]?.watered);
const readyGarden=()=>!gs.hidden&&!gardenBusy&&!harvestDialog.open&&gv.dataset.asset==='original';
function flowerReady(){return state.gardenPlots.flor?.stage===3;}
function harvestEligible(k){return !gs.hidden&&gv.dataset.asset==='original'&&state.gardenPlots[k]?.stage===3;}
function clearHarvestNotice(){harvestNotice='';}
function openHarvest(k){if(!readyGarden()||!harvestEligible(k))return;harvestTarget=k;selectedSeed=null;hortArmed=false;$('#harvestImage').src=harvestAsset(k);$('#harvestQuestion').textContent='VOLS COLLIR LES '+harvestLabels[k]+'?';harvestDialog.showModal();}
function finishHarvest(){const k=harvestTarget;if(!harvestDialog.open||!harvestEligible(k))return;harvestTarget=null;harvestDialog.close();state.harvest[k]=Math.min(Number.MAX_SAFE_INTEGER,(state.harvest[k]||0)+1);delete state.gardenPlots[k];if(k==='flor'){state.flowerPicked=true;state.flowerFound=true;if(!state.gardenFound&&state.gardenStep<9)state.gardenStep=9;}harvestNotice=k!=='flor'&&state.birdCare.phase===0?'JA ÉS A LA MOTXILLA! VES A VEURE EN PUNXET.':'JA ÉS A LA MOTXILLA!';save();renderGarden();}
$('#harvestYes').addEventListener('click',finishHarvest);
$('#harvestNo').addEventListener('click',()=>{harvestTarget=null;harvestDialog.close()});
harvestDialog.addEventListener('cancel',()=>{harvestTarget=null});
harvestDialog.addEventListener('close',()=>{if(!harvestDialog.open)harvestTarget=null;});
function bindGardenHit(node,fn){node.addEventListener('click',()=>{if(readyGarden())fn()});node.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();if(readyGarden())fn()}});}
function rectHit(parent,id,box,label,action,cls='harvest-hit'){const[x,y,width,height]=box;const e=el('rect',{id,x,y,width,height,rx:12,fill:'transparent',role:'button',tabindex:'0','aria-label':label,class:cls},parent);bindGardenHit(e,action);return e;}
function plotHit(k,action,label){let e;if(k==='flor')e=rectHit(harvestHits,'plot-flor',gd.potHit,label,action,'plot-action');else{e=el('polygon',{id:'plot-'+k,points:beds[k].polygon,fill:'transparent',role:'button',tabindex:'0','aria-label':label,class:'plot-action'},harvestHits);bindGardenHit(e,action)}e.dataset.plot=k;}
function hortShade(g,x,y,w){el('ellipse',{cx:x,cy:y,rx:w*.42,ry:w*.12,fill:'#291c0d',opacity:'.25'},g)}
function hortSprout(g,x,y,scale,stage,kind){const f=el('g',{transform:`translate(${x} ${y}) scale(${scale})`},g);const height=stage===1?32:kind==='tomatiga'?76:46;
 const leaf=(dx,dy,rotate,size)=>{const a=el('g',{transform:`translate(${dx} ${dy}) rotate(${rotate}) scale(${size})`},f);el('path',{d:'M0 0 Q-25 -5 -33 -28 Q-9 -43 4 -14 Q9 -5 0 0Z',fill:'#6aa532',stroke:'#39651f','stroke-width':1.6},a);el('path',{d:'M0 0Q-10 -17 -28 -27 M-13 -16L-13 -26 M-13 -16L-24 -17',fill:'none',stroke:'#c3dd65','stroke-width':1.5,'stroke-linecap':'round'},a)};
 if(kind==='tomatiga'&&stage===2){el('path',{d:`M14 4L10 ${-height-13}`,stroke:'#b88945','stroke-width':5,'stroke-linecap':'round'},f);el('path',{d:`M13 1L9 ${-height-12}`,stroke:'#e9c27a','stroke-width':1.5},f)}
 el('path',{d:`M0 0Q-4 ${-height/2} 0 ${-height}`,fill:'none',stroke:'#477b2b','stroke-width':4,'stroke-linecap':'round'},f);leaf(-1,-height*.55,-30,stage===1?.7:1.05);leaf(1,-height*.65,75,stage===1?.75:1);leaf(0,-height,20,stage===1?.48:.76);
 if(stage===2){leaf(0,-15,-68,1.15);leaf(0,-18,96,1.12);if(kind==='carabassa'){leaf(5,-9,115,1.5);leaf(-5,-10,-85,1.5)}if(kind==='tomatiga')for(const [dx,dy] of [[-12,-48],[14,-39]]){el('circle',{cx:dx,cy:dy,r:6,fill:'#91ad43',stroke:'#4e742b','stroke-width':1},f);el('circle',{cx:dx-2,cy:dy-2,r:2,fill:'#c8db6d'},f)}}
}

function drawHort(){hortArt.replaceChildren();
 // Low contrast soil divisions; no visible rectangular hotspots.
 for(const path of ['M700 404 L908 543','M860 371 L1116 486']){el('path',{d:path,stroke:'#57351b','stroke-width':5,opacity:'.43','stroke-linecap':'round'},hortArt);el('path',{d:path,stroke:'#bf915c','stroke-width':1.5,opacity:'.45','stroke-linecap':'round'},hortArt);}
 const items=[];for(const k of cropKinds){const h=state.gardenPlots[k];if(h)for(const p of beds[k].spots)items.push({k,h,p});}items.sort((a,b)=>a.p[1]-b.p[1]);
 for(const {k,h,p:[x,y,scale]} of items){const spec=hortKinds[k];if(h.stage===0){hortShade(hortArt,x,y,35*scale);for(const [dx,dy]of [[-9,1],[3,-4],[10,3]])el('ellipse',{cx:x+dx*scale,cy:y+dy*scale,rx:4.3*scale,ry:2.6*scale,fill:'#c7a06a',stroke:'#604222','stroke-width':1},hortArt);continue}
 if(h.stage<3){hortShade(hortArt,x,y,52*scale);hortSprout(hortArt,x,y,scale,h.stage,k);continue}
 const w=spec.width*scale,hh=w*spec.ratio;hortShade(hortArt,x,y,w);el('image',{href:hortPath(k),x:x-w/2,y:y-hh,width:w,height:hh,'data-plant':k},hortArt);}
 if(state.gardenPlots.flor?.stage===0)for(const[dx,dy]of [[-9,0],[4,-4],[11,2]])el('ellipse',{cx:1456+dx,cy:488+dy,rx:4,ry:2.5,fill:'#e5bf74',stroke:'#604222','stroke-width':1},hortArt);
}
function gardenMessage(){if(selectedSeed)return selectedSeed==='flor'?'TOCA LA TORRETA PER SEMBRAR!':'TOCA LA TERRA PER SEMBRAR!';if(hortArmed)return 'TOCA LES PLANTES QUE TENEN SET!';if(harvestNotice)return harvestNotice+(emptyKinds().length?' QUÈ VOLS SEMBRAR?':'');
 const empty=emptyKinds(),thirst=thirstyKinds(),mature=matureKinds(),wait=waitingKinds();
 if(empty.length===4)return 'QUÈ VOLS SEMBRAR?';
 if(thirst.length)return empty.length?'QUÈ VOLS SEMBRAR? TAMBÉ POTS REGAR!':'LES PLANTES TENEN SET. AGAFA LA REGADORA!';
 if(mature.length)return empty.length?'QUÈ VOLS SEMBRAR? JA POTS COLLIR!':'TOCA LES PLANTES MADURES SI LES VOLS COLLIR!';
 if(wait.length)return empty.length?'QUÈ VOLS SEMBRAR? JA HEM REGAT.':'JA TENEN AIGUA! TORNA MÉS TARD.';
 return 'QUÈ VOLS SEMBRAR?';}
function butterflyStep(){return state.gardenFound?14:state.gardenStep;}
function butterflyIndex(){const step=butterflyStep();return step<9?-1:step<11?0:step<13?1:2;}
// Actual scene coordinates (1600×900): on the permanent lettuce bed, under the flower arch, above the rear tomatoes.
const insectBoxes=[[575,222,140,140],[225,164,180,180],[990,140,170,170]];
const insectHits=[[585,235,120,110],[270,165,90,175],[990,145,170,160]];
function butterflyAct(manual){if(!readyGarden()||selectedSeed||hortArmed||state.gardenFound)return;const step=butterflyStep();if(manual?![10,12].includes(step):![9,11,13].includes(step))return;clearHarvestNotice();state.gardenStep++;if(state.gardenStep===14){state.gardenFound=true;sound.cue('papallona');}save();renderGarden();}
const butterflyLines={9:'MIRA L’ERUGA! TOCA-LA.',10:'L’ERUGA ES TRANSFORMA!',11:'MIRA LA CRISÀLIDE! TOCA-LA.',12:'QUÈ EN SORTIRÀ?',13:'UNA PAPALLONA! TOCA-LA.'};
function renderGardenUI(){if(gs.hidden)return;drawHort();harvestHits.replaceChildren();const ready=gv.dataset.asset==='original'&&!gardenBusy,empty=emptyKinds(),thirst=thirstyKinds();if(hortArmed&&!thirst.length)hortArmed=false;
 gv.dataset.hortPhase=selectedSeed?'plant':hortArmed?'plot':thirst.length?'can':empty.length?'choice':waitingKinds().length?'wait':'done';gv.dataset.hortStage=JSON.stringify(state.gardenPlots);gv.dataset.target='';
 $('#gardenReplay').hidden=!selectedSeed&&!hortArmed;$('#gardenReplay').textContent=selectedSeed?'ARA NO':'DEIXA LA REGADORA';
 $('#hortChoices').hidden=!empty.length||!!selectedSeed||hortArmed;
 for(const b of $('#hortChoices').querySelectorAll('button')){b.hidden=!empty.includes(b.dataset.crop);b.disabled=!ready;}
 const can=ready&&thirst.length>0&&!selectedSeed;hortCan.setAttribute('visibility',can?'visible':'hidden');hortCan.setAttribute('tabindex',can?'0':'-1');hortCan.setAttribute('aria-label',hortArmed?'DEIXA LA REGADORA':'AGAFA LA REGADORA');hortCan.classList.toggle('hort-active',can&&!hortArmed);
 $('#gardenFinish').hidden=true;$('#gardenCard').hidden=!(ready&&!selectedSeed&&!hortArmed&&[10,12].includes(butterflyStep()));$('#gardenCard').textContent='PASSA UN POC DE TEMPS ›';
 $('#gardenStatus').hidden=false;$('#gardenStatus').textContent=gardenMessage();
 if(!ready)return;
 if(selectedSeed)plotHit(selectedSeed,()=>plantSeed(selectedSeed),'SEMBRA '+harvestLabels[selectedSeed]);
 else if(hortArmed)for(const k of thirst)plotHit(k,()=>waterPlot(k),'REGA '+harvestLabels[k]);
 else{
  // Mature illustrations remain clickable even if there is another empty or thirsty slot.
  for(const k of matureKinds()){if(k==='flor')rectHit(harvestHits,'harvestFlowerHit',gd.plantHit,'COLLIR LES FLORS',()=>openHarvest(k));else{const spec=hortKinds[k];beds[k].spots.forEach(([x,y,scale],i)=>{const w=spec.width*scale,hh=w*spec.ratio;rectHit(harvestHits,'harvest-'+k+'-'+i,[x-w/2-7,y-hh-5,w+14,hh+10],'COLLIR LES '+harvestLabels[k],()=>openHarvest(k));});}}
  const step=butterflyStep(),ii=butterflyIndex();if(ii>=0&&([9,11,13].includes(step)||step===14)){rectHit(harvestHits,'gardenButterflyHit',insectHits[ii],step===14?'LA PAPALLONA':butterflyLines[step],()=>{if(step===14)sound.cue('papallona');else butterflyAct(false);},'butterfly-hit');if(step!==14){gv.dataset.target='insect';$('#gardenStatus').textContent=(harvestNotice?harvestNotice+' ':'')+butterflyLines[step]+(empty.length?' QUÈ VOLS SEMBRAR?':matureKinds().length?' TAMBÉ POTS COLLIR.':'');}}
 }
}
function plantSeed(k){if(!readyGarden()||selectedSeed!==k||state.gardenPlots[k])return;state.gardenPlots[k]={stage:0,watered:false};selectedSeed=null;clearHarvestNotice();if(k==='flor')state.flowerPicked=false;save();renderGarden();}
function waterPlot(k){const h=state.gardenPlots[k];if(!readyGarden()||!hortArmed||!h||h.stage>=3||h.watered)return;h.watered=true;clearHarvestNotice();save();if(!thirstyKinds().length)hortArmed=false;renderGardenUI();sound.cue('regar');const f=$('#hortDrops');f.replaceChildren();for(const [x,y]of beds[k].spots)for(const[dx,dy]of [[-18,-20],[0,-30],[20,-15]])el('path',{d:`M${x+dx} ${y+dy-18}q-8 12 0 16q8-4 0-16`,fill:'#c9f8ff',stroke:'#579db6','stroke-width':1.1},f);f.setAttribute('visibility','visible');f.classList.remove('splash');void f.getBoundingClientRect();f.classList.add('splash');}
for(const b of $('#hortChoices').querySelectorAll('[data-crop]'))b.addEventListener('click',()=>{const k=b.dataset.crop;if(!readyGarden()||!emptyKinds().includes(k)||hortArmed)return;clearHarvestNotice();selectedSeed=k;renderGardenUI();});
for(const[k,v]of Object.entries(Object.fromEntries(['x','y','width','height'].map((k,i)=>[k,gd.canHit[i]]))))hortCan.setAttribute(k,v);
bindGardenHit(hortCan,()=>{if(!thirstyKinds().length||selectedSeed)return;clearHarvestNotice();hortArmed=!hortArmed;renderGardenUI();});
$('#gardenReplay').addEventListener('click',()=>{selectedSeed=null;hortArmed=false;clearHarvestNotice();renderGardenUI();});
function enterHort(){selectedSeed=null;hortArmed=false;clearHarvestNotice();$('#hortDrops').setAttribute('visibility','hidden');let changed=false;for(const k of harvestKinds){const h=state.gardenPlots[k];if(h?.watered&&h.stage<3){h.stage++;h.watered=false;changed=true;if(k==='flor'&&h.stage===3){state.flowerFound=true;state.flowerPicked=false;if(!state.gardenFound&&state.gardenStep<9)state.gardenStep=9;}}}if(changed)save();}
function updateGardenAccess(){$('#plantOnMap').setAttribute('visibility',waterVisual('regat')&&flowerReady()&&$('#plantOnMap').getAttribute('href')?'visible':'hidden');$('#butterflyOnMap').setAttribute('visibility',waterVisual('regat')&&state.gardenFound&&$('#butterflyOnMap').getAttribute('href')?'visible':'hidden');}
function refreshGardenMap(){const pairs=[['#plantOnMap',gd.plants[2],gd.mapPlantBox,flowerReady()],['#butterflyOnMap',gd.insects[2],gd.mapButterflyBox,state.gardenFound]];for(const [id,path,box,show]of pairs)if(show)originalAsset(path).then(ok=>{if(ok){setImage($(id),path,box);updateGardenAccess()}});updateGardenAccess();}
function renderGarden(){const token=++gardenToken,step=butterflyStep(),pi=(state.gardenPlots.flor?.stage??0)-1,ii=butterflyIndex();gv.dataset.step=String(step);gv.dataset.asset='loading';gardenBusy=true;$('#gardenAssetStatus').hidden=true;$('#gardenGlow').setAttribute('visibility','hidden');$('#gardenHit').setAttribute('visibility','hidden');$('#gardenHit').setAttribute('tabindex','-1');
 const loads=[['#gardenPlant',pi<0?null:gd.plants[pi],pi<0?gd.plantBox:gd.plantBoxes[pi]],['#gardenInsect',ii<0?null:gd.insects[ii],ii<0?gd.insectBox:insectBoxes[ii]]];
 const cropLoads=cropKinds.map(k=>originalAsset(hortPath(k)));
 Promise.all([Promise.all(loads.map(async([id,path,box])=>[id,path,box,!path||await originalAsset(path)])),Promise.all(cropLoads)]).then(([items,crops])=>{if(token!==gardenToken||gs.hidden)return;let ok=crops.every(Boolean);for(const[id,path,box,valid]of items){const e=$(id);if(path&&valid){setImage(e,path,box);e.setAttribute('visibility','visible');}else{e.setAttribute('visibility','hidden');if(path&&!valid)ok=false;}}gardenBusy=false;gv.dataset.asset=ok?'original':'missing';$('#gardenAssetStatus').hidden=ok;renderGardenUI();});renderGardenUI();}
async function openGarden(){if(mode!=='travel'||busy||state.node!=='jardi'||!state.regat||!gs.hidden)return;if(!await originalAsset(gd.background)){say('NO PUC CARREGAR EL JARDÍ. TORNA-HO A PROVAR.');return}if(mode!=='travel'||busy||state.node!=='jardi'||!state.regat||!gs.hidden||$('#play').hidden)return;cancel();stop();$('#play').hidden=true;gs.hidden=false;enterHort();renderGarden();}
function closeGarden(){if(gs.hidden)return;harvestTarget=null;if(harvestDialog.open)harvestDialog.close();selectedSeed=null;hortArmed=false;gardenToken++;gardenBusy=false;gs.hidden=true;$('#play').hidden=false;setMode('travel');refreshGardenMap();arrivalHint(state.node);}
$('#gardenEnter').addEventListener('click',openGarden);$('#gardenBack').addEventListener('click',closeGarden);$('#gardenFinish').addEventListener('click',closeGarden);$('#gardenCard').addEventListener('click',()=>butterflyAct(true));
for(const path of [...pondData.stages.map(s=>s.asset),...gd.plants,...gd.insects.slice(0,3),...cropKinds.map(hortPath)])originalAsset(path);

/* MAPA-03C — collect three bundles across the valley, then help a bird. */
const nd=d.nature.nest,nv=$('#nestView'),ns=$('#nestScene'),nh=$('#nestHit');
const nestStory=[
 {line:'AQUEST OCELLET NO TÉ NIU. L’AJUDEM?',manual:true},
 {line:'TROBA TRES MUNTS DE RAMETES!',collect:true},
 {line:'JA TENIM LES RAMETES! TOCA-LES!',target:'twigs'},
 {line:'AJUDA L’OCELLET A ACABAR EL NIU!',target:'nest'},
 {line:'JA ESTÀ LLEST! PASSA UN POC DE TEMPS',manual:true},
 {line:'MIRA! HI HA OUS! TOCA EL NIU!',target:'nest'},
 {line:'PASSA UN POC DE TEMPS',manual:true},
 {line:'MIRA LES CLOSQUES! TOCA EL NIU!',target:'nest'},
 {line:'HAN NASCUT ELS POLLETS! TOCA’LS!',target:'nest'},
 {line:'L’OCELLET JA TÉ UNA FAMÍLIA!',manual:true},
 {line:'HEM FET UN NIU!'}
];
let nestGesture=null,nestToken=0,nestReady=false;
const nestCount=()=>[1,2,4].filter(x=>state.nestCollected&x).length;
const gathering=()=>state.nestStep===1;
function nestMapHint(){if(mode!=='travel'||busy||!gathering())return;const i=nd.collections.findIndex((c,i)=>c.node===state.node&&!(state.nestCollected&(1<<i)));if(i>=0)say('TOCA LES RAMETES!');else if(nestCount()===3)say(state.node==='arbre'?'DU LES RAMETES A L’OCELLET!':'JA LES TENIM! ANEM A L’ARBRE GRAN!');else{const next=nd.collections.find((c,i)=>!(state.nestCollected&(1<<i)));say('CERCA RAMETES '+toName[next.node]+'!')}}
const twigGroups=nd.collections.map((c,i)=>{const g=el('g',{'data-twig':i,visibility:'hidden'},$('#nestCollect'));const art=el('image',{'pointer-events':'none',class:'twig-art'},g);setImage(art,nd.twigs,c.box);const [x,y,w,h]=c.hit;const hit=el('rect',{x,y,width:w,height:h,rx:9,fill:'transparent',role:'button',tabindex:-1,'aria-label':'RAMETES · '+c.name,class:'twig-hit'},g);let gesture=null;const act=()=>{if(mode!=='travel'||busy||!gathering()||state.nestCollected&(1<<i))return;if(state.node!==c.node){travel(c.node);return}state.nestCollected|=1<<i;save();paint();nestMapHint();};hit.addEventListener('pointerdown',e=>{if(e.button!==0||gesture||busy)return;e.preventDefault();gesture=e.pointerId;hit.setPointerCapture(e.pointerId)});hit.addEventListener('pointerup',e=>{if(gesture!==e.pointerId)return;gesture=null;if(inside(coords(e),c.hit))act()});for(const type of ['pointercancel','lostpointercapture'])hit.addEventListener(type,()=>{gesture=null});hit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();act()}});return {g,hit};});
function updateNestAccess(){const on=mode==='travel'&&!busy;$('#nestProgress').hidden=!(on&&gathering());$('#nestProgressCount').textContent='RAMETES: '+nestCount()+' / 3';if(!$('#nestProgressIcon').getAttribute('src'))$('#nestProgressIcon').src=nd.twigs;twigGroups.forEach(({g,hit},i)=>{const show=mode==='travel'&&gathering()&&!(state.nestCollected&(1<<i));g.setAttribute('visibility',show?'visible':'hidden');hit.setAttribute('tabindex',show&&!busy?'0':'-1');hit.setAttribute('aria-disabled',String(!show||busy));g.classList.toggle('near',state.node===nd.collections[i].node&&!busy);});$('#nestOnMap').setAttribute('visibility',state.nestFound&&nestReady?'visible':'hidden');$('#birdOnMap').setAttribute('visibility',state.nestFound&&nestReady?'visible':'hidden');}
/* MAPA-11.3 — the hedgehog's optional bird-care errand. Food and water for adult birds,
   never direct feeding of chicks. The harvest is the unlock, not a consumed item. */
const birdCareLayer=$('#birdCareLayer');
let visitBowls=0,bowlRender=0;
const bowlAsset=(bit,filled)=>'imagenes/mapa-expedicions/mapa-plateret-'+(bit===1?'llavors':'aigua')+'-'+(filled?'ple':'buit')+'.webp?v=mapa115';
const bowlPaths=[1,2].flatMap(bit=>[bowlAsset(bit,false),bowlAsset(bit,true)]);
// Load these optional overlays only when the nest is open; never compete with map or nest preloads.
function birdCareVisible(){return !ns.hidden&&state.nestStep===10&&state.birdCare.phase>0&&nv.dataset.asset==='original';}
function birdCareHint(){const q=state.birdCare;if(q.phase===2&&visitBowls===3)return 'TORNEM A LA CASETA DE PEDRA! HE DE CONTINUAR LES MEVES FEINES.';if(visitBowls===3)return 'ELS OCELLS JA TENEN LLAVORS I AIGUA!';return visitBowls===0?'TOCA ELS DOS PLATERETS: LLAVORS I AIGUA!':visitBowls===1?'ARA, POSA-HI AIGUA!':'ARA, POSA-HI LLAVORS!';}
function fillBirdBowl(bit){if(!birdCareVisible()||(visitBowls&bit))return;visitBowls|=bit;if(state.birdCare.phase===1){state.birdCare.filled|=bit;if(state.birdCare.filled===3)state.birdCare.phase=2;save();}renderBirdCare();if(bit===2)sound.cue('regar');else nestChickBurst(true);}
async function renderBirdCare(){const token=++bowlRender;birdCareLayer.replaceChildren();if(!birdCareVisible())return;$('#nestStatus').hidden=false;$('#nestStatus').textContent=birdCareHint();const assets=await Promise.all(bowlPaths.map(originalAsset));if(token!==bowlRender||!birdCareVisible())return;if(!assets.every(Boolean)){$('#nestStatus').textContent='NO PUC CARREGAR ELS PLATERETS. TORNA-HO A PROVAR.';return;}
 for(const [bit,x,y,label] of [[1,385,655,'POSA-HI LLAVORS'],[2,595,716,'POSA-HI AIGUA']]){const filled=!!(visitBowls&bit),ready=!filled,g=el('g',{transform:`translate(${x} ${y})`,'data-bird-bowl':bit,'data-filled':String(filled),class:ready?'bird-bowl bird-bowl-ready':'bird-bowl'},birdCareLayer);
 el('ellipse',{cx:0,cy:34,rx:72,ry:12,fill:'#2b1d0f',opacity:'.20','pointer-events':'none'},g);
 const art=el('image',{'pointer-events':'none'},g);setImage(art,bowlAsset(bit,filled),[-87,-56,174,109]);
 if(ready){const hit=el('rect',{x:-87,y:-56,width:174,height:109,rx:16,fill:'transparent',role:'button',tabindex:'0','aria-label':label,class:'bird-care-hit'},g);hit.addEventListener('click',()=>fillBirdBowl(bit));hit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();fillBirdBowl(bit)}});}
 }}
function renderNest(){const step=state.nestStep,q=nestStory[step],token=++nestToken;nv.dataset.step=String(step);nv.dataset.target=q.target||'';nv.dataset.asset='loading';$('#nestAssetStatus').hidden=true;$('#nestStatus').hidden=!!q.manual;$('#nestStatus').textContent=q.manual?'':q.line;$('#nestCard').hidden=!q.manual;$('#nestCard').textContent=q.manual?q.line+' ›':'';$('#nestFinish').hidden=step!==10;$('#nestReplay').hidden=step!==10;const box=q.target==='twigs'?nd.twigsHit:q.target==='nest'?nd.nestHit:null;nh.setAttribute('tabindex',box?'0':'-1');nh.setAttribute('aria-disabled',String(!box));nh.setAttribute('aria-label',q.line);$('#nestGuide').setAttribute('visibility',box?'visible':'hidden');if(box){const[x,y,w,h]=box;for(const[k,v]of Object.entries({x,y,width:w,height:h}))nh.setAttribute(k,v);for(const[k,v]of Object.entries({cx:x+w/2,cy:y+h/2,rx:w*.45,ry:h*.42}))$('#nestGuide ellipse').setAttribute(k,v)}
const idx=step<3?-1:step===3?0:step===4?1:step<=6?2:step===7?3:4;const items=[['#nestArt',idx<0?null:nd.stages[idx],nd.nestBox],['#nestBird',nd.bird,nd.birdBox],['#nestTwigs',step===2?nd.twigs:null,nd.twigsBox]];Promise.all(items.map(async ([id,path,b])=>[id,path,b,!path||await originalAsset(path)])).then(items=>{if(token!==nestToken||ns.hidden)return;let valid=true;for(const[id,path,b,ok]of items){const node=$(id);if(path&&ok){setImage(node,path,b);node.setAttribute('visibility','visible')}else{node.setAttribute('visibility','hidden');if(path&&!ok)valid=false}}nv.dataset.asset=valid?'original':'missing';$('#nestAssetStatus').hidden=valid;renderBirdCare()});birdCareLayer.replaceChildren();}
function closeNest(){if(ns.hidden)return;bowlRender++;birdCareLayer.replaceChildren();nestToken++;nestGesture=null;ns.hidden=true;$('#play').hidden=false;setMode('travel');nestMapHint();if(state.nestStep===10)say(state.birdCare.phase===2?'TORNEM A LA CASETA DE PEDRA!':'EL NIU ÉS PLE DE VIDA!');}
function openNest(){if(!nestReady||busy||mode!=='travel'||state.node!=='arbre'||!ns.hidden)return;if(gathering()){if(nestCount()!==3){nestMapHint();return}state.nestStep=2;save()}cancel();stop();visitBowls=state.birdCare.phase===1?state.birdCare.filled:0;$('#play').hidden=true;ns.hidden=false;renderNest();}
let singTimer=0;function nestChickBurst(bird=false){if(!bird&&state.nestStep<8)return;sound.cue(bird?'ocell':'pollets');clearTimeout(singTimer);const sprite=$(bird?'#nestBird':'#nestArt');sprite.classList.remove('sing');void sprite.getBoundingClientRect();sprite.classList.add('sing');const layer=$('#nestChickBurst');if(!layer)return;const notes=['♪','♫','♪'];layer.replaceChildren();for(let i=0;i<3;i++){const t=el('text',{x:(bird?1170:875)+i*36,y:(bird?175:215)-i*10,'text-anchor':'middle',class:'nest-note',fill:'#fff6bc','font-size':'36','font-weight':'bold',stroke:'#76502c','stroke-width':'1.1','paint-order':'stroke'},layer);t.textContent=notes[i]}layer.classList.remove('burst');void layer.getBoundingClientRect();layer.classList.add('burst');singTimer=setTimeout(()=>{layer.replaceChildren();sprite.classList.remove('sing')},1200)}
for(const [id,box,bird] of [['chicks',nd.nestHit,false],['adult',nd.birdHit,true]]){const [x,y,width,height]=box;const hit=el('rect',{x,y,width,height,rx:10,fill:'transparent','data-sing':id,role:'button',tabindex:'0','aria-label':bird?'L’OCELLET':'ELS POLLETS'},nv);let g=null;hit.addEventListener('pointerdown',e=>{if(state.nestStep!==10||e.button!==0)return;e.preventDefault();g=e.pointerId;hit.setPointerCapture(g)});hit.addEventListener('pointerup',e=>{if(g!==e.pointerId)return;g=null;if(inside(nestCoords(e),box))nestChickBurst(bird)});hit.addEventListener('pointercancel',()=>g=null);hit.addEventListener('lostpointercapture',()=>g=null);hit.addEventListener('keydown',e=>{if(state.nestStep===10&&['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();nestChickBurst(bird)}})}
function nestAdvance(target){if(ns.hidden||nv.dataset.asset!=='original')return;const q=nestStory[state.nestStep];if(q.manual?target!=='manual':!q.target||q.target!==target)return;state.nestStep++;if(state.nestStep===10)state.nestFound=true;save();if(state.nestStep>=8)nestChickBurst();if(gathering())closeNest();else renderNest();}
$('#nestEnter').addEventListener('click',openNest);$('#nestBack').addEventListener('click',closeNest);$('#nestFinish').addEventListener('click',closeNest);$('#nestCard').addEventListener('click',()=>nestAdvance('manual'));$('#nestReplay').addEventListener('click',()=>{if(state.nestStep!==10)return;state.nestStep=0;state.nestCollected=0;save();renderNest()});
function nestCoords(e){const p=nv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(nv.getScreenCTM().inverse());return[q.x,q.y]}
nh.addEventListener('pointerdown',e=>{const target=nestStory[state.nestStep].target;if(!target||nestGesture||e.button!==0)return;e.preventDefault();nestGesture={id:e.pointerId,step:state.nestStep,target};nh.setPointerCapture(e.pointerId)});nh.addEventListener('pointerup',e=>{if(nestGesture?.id!==e.pointerId)return;const g=nestGesture;nestGesture=null;if(g.step===state.nestStep&&inside(nestCoords(e),g.target==='twigs'?nd.twigsHit:nd.nestHit))nestAdvance(g.target)});for(const type of ['pointercancel','lostpointercapture'])nh.addEventListener(type,e=>{if(nestGesture?.id===e.pointerId)nestGesture=null});nh.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();nestAdvance(nestStory[state.nestStep].target)}});window.addEventListener('blur',()=>{nestGesture=null});
// Preload only the art actually used; the base map remains available if this scene cannot load.
Promise.all([nd.background,nd.twigs,nd.bird,nd.flight,...nd.stages].map(originalAsset)).then(ok=>{nestReady=ok.every(Boolean);if(nestReady){setImage($('#nestBase'),nd.background);setImage($('#nestOnMap'),nd.stages[4],nd.mapNestBox);setImage($('#birdOnMap'),nd.flight,nd.mapBirdBox)}updateNestAccess();updateContext();if(nestReady)nestMapHint();});

/* MAPA-03D: independent ambient life, no changes to route or story state. */
const lifeItems=[];
const lifeAllowed=()=>mode==='travel'&&!busy&&!gathering()&&!$('#play').hidden&&!document.hidden;
for(const [id,c] of Object.entries(d.nature.life)){
 const g=el('g',{'data-life':id,class:'life-creature'},$('#lifeLayer'));
 const sprite=c.sprite?$('#'+c.sprite):el('image',{visibility:'hidden'},g);g.append(sprite);sprite.classList.add('life-sprite');sprite.setAttribute('pointer-events','none');
 const [x,y,w,h]=c.box;const alt=c.alternate?el('image',{class:'life-alternate',visibility:'hidden','pointer-events':'none'},g):null;
 if(alt)setImage(alt,c.alternate,c.box);
 const hit=el('ellipse',{cx:x+w/2,cy:y+h/2,rx:Math.max(w/2+7,34),ry:Math.max(h/2+7,34),class:'life-hit',role:'button',tabindex:-1,'aria-label':c.label},g);
 const fx=el('ellipse',{cx:x+w/2,cy:y+h*.86,rx:w*.45,ry:h*.14,class:'life-feedback',fill:'none',stroke:'#fff8bc','stroke-width':3,opacity:0,'pointer-events':'none'},g);
 let gesture=null, timer=0, alternateReady=false, taps=0;
 const visible=()=>sprite.getAttribute('visibility')==='visible'&&!!sprite.getAttribute('href');
 const sync=()=>{const enabled=lifeAllowed()&&visible();hit.setAttribute('tabindex',enabled?'0':'-1');hit.setAttribute('aria-disabled',String(!enabled));g.classList.toggle('available',visible());g.classList.toggle('interactive',enabled);if(!enabled){gesture=null;g.classList.remove('pressing')}};
 const clear=()=>{clearTimeout(timer);gesture=null;g.classList.remove('reacting','curled','pressing','life-special');if(alt)alt.setAttribute('visibility','hidden');};
 const react=()=>{if(!lifeAllowed()||!visible())return;const clip={frog:'granota',bird:'ocell',dragonfly:'libellula',butterfly:'papallona',hedgehog:'punxet'}[id];if(clip)sound.cue(clip);clear();void g.getBoundingClientRect();g.classList.add('reacting');taps++;if(id==='frog'){sprite.classList.remove('tap-hop');void sprite.getBoundingClientRect();sprite.classList.add('tap-hop');if(taps%2===0){g.classList.add('life-special');say('IUP! LA GRANOTA FA UNA TOMBARELLA!');map.dataset.lifeReaction=id;map.dataset.lifeCount=String(Number(map.dataset.lifeCount||0)+1);timer=setTimeout(clear,1100);return}}if(id==='bird'){g.classList.add('life-special');say('PIU PIU! L’OCELLET CANTA!');map.dataset.lifeReaction=id;map.dataset.lifeCount=String(Number(map.dataset.lifeCount||0)+1);timer=setTimeout(clear,1400);return}if(alt&&alternateReady){alt.setAttribute('visibility','visible');g.classList.add('curled');}say(id==='hedgehog'?'HOLA, PUNXET!':c.line);map.dataset.lifeReaction=id;map.dataset.lifeCount=String(Number(map.dataset.lifeCount||0)+1);timer=setTimeout(clear, id==='hedgehog'?1600:1250);};
 hit.addEventListener('pointerdown',e=>{if(!lifeAllowed()||!visible()||gesture||e.button!==0)return;e.preventDefault();e.stopPropagation();clear();gesture={id:e.pointerId,x:e.clientX,y:e.clientY};g.classList.add('pressing');hit.setPointerCapture(e.pointerId)});
 hit.addEventListener('pointerup',e=>{if(gesture?.id!==e.pointerId)return;const start=gesture;gesture=null;g.classList.remove('pressing');e.preventDefault();e.stopPropagation();const r=hit.getBoundingClientRect();if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<30&&e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10)react()});
 for(const name of ['pointercancel','lostpointercapture'])hit.addEventListener(name,()=>{gesture=null;g.classList.remove('pressing')});
 hit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();react()}});
 lifeItems.push({sync,clear});new MutationObserver(sync).observe(sprite,{attributes:true,attributeFilter:['visibility','href']});
 if(c.asset)originalAsset(c.asset).then(ok=>{if(ok){setImage(sprite,c.asset,c.box);sprite.setAttribute('visibility','visible')}sync()});
 if(c.alternate)originalAsset(c.alternate).then(ok=>alternateReady=ok);
 sync();
}
for(const [x,y,delay]of [[951,232,0],[972,252,1.1],[930,255,2.4],[708,318,.6],[687,333,1.8]]){const g=el('g',{transform:`translate(${x} ${y})`},$('#lifeFx'));const s=el('path',{d:'M0 -7 L2 -2 7 0 2 2 0 7 -2 2 -7 0 -2 -2Z',class:'life-glint',fill:'#fff6bf'},g);s.style.animationDelay=delay+'s';}
const syncLife=()=>lifeItems.forEach(v=>v.sync());
new MutationObserver(syncLife).observe(map,{attributes:true,attributeFilter:['data-mode','data-busy','data-nest-step']});new MutationObserver(()=>{syncLife();if($('#play').hidden)lifeItems.forEach(v=>v.clear())}).observe($('#play'),{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',()=>{map.classList.toggle('life-paused',document.hidden);syncLife();if(document.hidden)lifeItems.forEach(v=>v.clear())});window.addEventListener('blur',()=>lifeItems.forEach(v=>v.clear()));
/* MAPA-04: contextual searches; previous travel graph and expedition logic preserved. */
const sv=$('#secretView'),ss=$('#secretScene'),surface=$('#secretSurface'),bag=$('#bagDialog');
let secretRegion=null,secretPhase='intro',secretGesture=null,secretPosition=[0,0],secretHelp=false,secretClickGuard=0;
document.addEventListener('pointerdown',()=>{secretClickGuard=0},true);document.addEventListener('keydown',()=>{secretClickGuard=0},true);document.addEventListener('click',e=>{if(secretClickGuard&&performance.now()-secretClickGuard<800){e.preventDefault();e.stopImmediatePropagation();secretClickGuard=0}},true);
const clues=()=>[state.caveFound,state.forestFound,state.revealed];
function allClues(){return clues().every(Boolean)}
const foundKey=id=>id==='cova'?'caveFound':id==='bosc'?'forestFound':'treasureFound';
function clueMessage(name){const n=clues().filter(Boolean).length;return 'HAS TROBAT '+name+'! · '+n+'/3 PISTES. '+(n===3?'TORNEM AL CAMPAMENT A CERCAR EL TRESOR!':n===2?'NOMÉS EN FALTA UN PER TROBAR EL TRESOR!':'ENS EN FALTEN DOS PER TROBAR EL TRESOR!');}
let missionSignature='',missionAcknowledged=false;
function acknowledgeMission(id){const b=$('#'+id);if(!b.hidden&&b.classList.contains('mission-pending')){missionAcknowledged=true;b.classList.remove('mission-pending');}}
// MAPA-AIGUA01: one existing entry button, positioned from the illustrated scene.
function placePondArrival(){
 const transform=map.getScreenCTM();if(!transform)return;
 const [x,y,w]=d.nodes.bassa.hit,p=map.createSVGPoint();
 p.x=x+w/2;p.y=y-24;
 const q=p.matrixTransform(transform), b=$('#pondEnter');
 b.style.setProperty('--bassa-x',Math.min(innerWidth-84,Math.max(84,q.x))+'px');
 b.style.setProperty('--bassa-y',Math.max(75,q.y)+'px');
 b.dataset.bassaArribada='true';
}
window.addEventListener('resize',()=>{if($('#pondEnter').dataset.bassaArribada)placePondArrival()});
function updateContext(){
 const sig=[state.node,mode,busy,$('#play').hidden].join(':');if(sig!==missionSignature){missionSignature=sig;missionAcknowledged=false;}

 delete $('#pondEnter').dataset.bassaArribada;
 map.dataset.bassaArribada=String(mode==='travel'&&!busy&&state.node==='bassa'&&state.bassa&&!state.frogFound&&!gathering()&&!$('#play').hidden);
 map.dataset.aiguaInici=String(mode==='travel'&&!busy&&state.node==='campament'&&state.step===0&&!state.waterRestored&&!gathering());
 trailRender();
 const ids=['mission','pondEnter','gardenEnter','nestEnter','secretEnter','crystalEnter','replay','pause','trailEnter'];
 for(const id of ids){const b=$('#'+id);b.hidden=true;b.classList.remove('mission-pending');b.disabled=false;}
 const on=mode==='travel'&&!busy&&!$('#play').hidden;
 const n=clues().filter(Boolean).length, counter=$('#clueProgress');counter.hidden=mode!=='travel'||$('#play').hidden;counter.disabled=!on||gathering();$('#clueCount').textContent=state.treasureFound?'TRESOR TROBAT!':n+'/3 PISTES';
 for(const [i,name] of ['sol','fulla','cristall'].entries()){const img=$('#clueIcons').children[i];if(img.getAttribute('src')!==d.emblems[name])img.src=d.emblems[name];img.classList.toggle('collected',clues()[i]);}
 const campVisible=mode==='travel'&&!$('#play').hidden,campEnabled=on&&!gathering();campObjects.setAttribute('visibility',campVisible?'visible':'hidden');for(const hit of campObjects.querySelectorAll('.hot')){hit.setAttribute('tabindex',campEnabled?'0':'-1');hit.setAttribute('aria-disabled',String(!campEnabled));}
 if(mode==='water'){show('pause','← EXPLORA',false);return}if(mode==='reveal'){return}if(!on)return;
 const id=state.node;
 if(gathering()){if(id==='arbre'&&nestCount()===3&&nestReady)show('nestEnter','DU LES RAMETES',true);return}
 if((id==='campament'&&!allClues()||id==='cascada')&&!state.waterRestored){show('mission',state.step?'CONTINUA PORTANT AIGUA':'DU AIGUA A LA BASSA',true);return}
 if(id==='cascada'){if(!state.revealed)show('crystalEnter','CERCA EL CRISTALL',true);else if(state.waterRestored)show('replay',state.step===10?'UN ALTRE COP?':'CONTINUAR LA MISSIÓ',false);return}
 if(id==='bassa'&&state.bassa){
  show('pondEnter',state.frogFound?'VISITA LA BASSA':'MIRA LA BASSA',!state.frogFound);
  if(!state.frogFound)placePondArrival();
 }
 else if(id==='jardi'&&state.regat)show('gardenEnter','VISITA EL JARDÍ',gardenWaiting()||!state.flowerFound);
 else if(id==='pont'&&trailAvailable()&&state.riberaFound)show('trailEnter','VISITA EL RACÓ',false);
 else if(id==='arbre'&&nestReady)show('nestEnter',state.nestFound?'VISITA EL NIU':'UN NIU PER FER',!state.nestFound);
 else if(id==='bosc')show('secretEnter',state.forestFound?'MIRA LA FULLA':'CERCA EL SECRET',!state.forestFound);
 else if(id==='cova')show('secretEnter',state.caveFound?'MIRA EL SOL':'EXPLORA LA COVA',!state.caveFound);
 else if(id==='campament'&&allClues())show('secretEnter',state.treasureFound?'MIRA EL TRESOR':'CERCA EL TRESOR',!state.treasureFound);
 function show(id,label,pending){const b=$('#'+id);b.textContent=label;b.hidden=false;b.classList.toggle('mission-pending',pending&&!missionAcknowledged);}
}
function updateTools(){updateContext();}
function renderHarvestBag(){const list=$('#bagHarvestItems');list.replaceChildren();const owned=harvestKinds.filter(k=>state.harvest[k]>0);$('#bagHarvest').hidden=owned.length===0;$('#bagBirdCare').hidden=state.birdCare.phase===0;$('#bagBirdCare').textContent=state.birdCare.phase===3?'MISSIÓ FETA: UN BERENAR PER ALS OCELLS!':state.birdCare.phase===2?'TORNEM A LA CASETA DE PEDRA!':'BERENAR PER ALS OCELLS · '+((state.birdCare.filled&1?1:0)+(state.birdCare.filled&2?1:0))+'/2';for(const k of owned){const item=document.createElement('div');item.className='harvest-item';const img=document.createElement('img');img.src=harvestAsset(k);img.alt='';const text=document.createElement('span');text.textContent=harvestLabels[k]+' ×'+state.harvest[k];item.append(img,text);list.append(item)}}
function showBag(){if((mapBagAvailable()||campRoom==='tenda'&&!$('#campInterior').hidden)&&!bag.open){const marks=['EL SOL','LA FULLA','EL CRISTALL'];$('#bagCount').textContent='PISTES: '+clues().filter(Boolean).length+' / 3';$('#bagClues').replaceChildren();clues().forEach((v,i)=>{const a=document.createElement('div');a.className='bag-clue'+(v?' collected':'');if(v){const im=document.createElement('img');im.src=d.emblems[['sol','fulla','cristall'][i]];im.alt='';a.append(im)}const label=document.createElement('span');label.textContent=v?marks[i]:'?  '+marks[i];a.append(label);$('#bagClues').append(a)});$('#bagHint').textContent=state.treasureFound?'HEM TROBAT EL TRESOR!':allClues()?'TORNA AL CAMPAMENT. EL MAPA AMAGA UN TRESOR!':!state.caveFound?'EL FANALET T’ESPERA A LA COVA.':!state.forestFound?'LA LUPA T’ESPERA AL BOSC.':'USA LA LUPA DEL MAPA PER TROBAR EL CRISTALL DE LA CASCADA.';const tool=$('#bagTool');tool.hidden=state.treasureFound||allClues()&&state.node!=='campament'||state.revealed&&!['cova','bosc','campament'].includes(state.node);tool.textContent=state.node==='cova'?'AGAFA EL FANALET':state.node==='bosc'?'AGAFA LA LUPA':allClues()&&state.node==='campament'?'MIRA EL MAPA':'USA LA LUPA';if(state.revealed&&!allClues()&&!['cova','bosc'].includes(state.node))tool.hidden=true;if(campRoom==='tenda'&&!$('#campInterior').hidden)tool.hidden=true;renderHarvestBag();bag.showModal();}}

new MutationObserver(updateTools).observe(map,{attributes:true,attributeFilter:['data-mode','data-busy','data-node','data-nest-step','data-revealed','data-cave-found','data-forest-found','data-treasure-found','data-water-restored','data-step','data-bassa','data-regat','data-frog-found','data-garden-found','data-nest-collected','data-nest-found']});new MutationObserver(updateTools).observe($('#play'),{attributes:true,attributeFilter:['hidden']});
function makeSymbol(id){const g=$('#secretSymbol');g.replaceChildren();if(id==='campament')return;const q=d.secrets[id],size=q.markSize;el('image',{href:d.emblems[q.symbol],x:-size/2,y:-size/2,width:size,height:size},g);}
function showTreasure(){const g=$('#treasureArt');g.replaceChildren();const [x,y]=d.secrets.campament.center;g.setAttribute('transform',`translate(${x} ${y-18})`);el('image',{href:d.emblems.medalla,x:-55,y:-55,width:110,height:110},g);g.setAttribute('visibility','visible')}
function installLens(group,r){const svg=group.ownerSVGElement,defs=svg.querySelector('defs')||el('defs',{},svg),id=group.id+'OpticMask';const mask=el('mask',{id,maskUnits:'userSpaceOnUse',x:-r*4,y:-r*4,width:r*8,height:r*8},defs);el('rect',{x:-r*4,y:-r*4,width:r*8,height:r*8,fill:'white'},mask);el('circle',{r:r*.98,fill:'black'},mask);const size=r/0.262;return el('image',{class:'pictorial-lens',href:d.lensAsset,x:-size*.625,y:-size*.307,width:size,height:size,mask:`url(#${id})`},group);}
installLens($('#secretLens'),170);installLens($('#lens'),62);
$('#secretFx').replaceChildren();el('image',{href:d.emblems.cristall,x:714,y:61,width:64,height:64},$('#secretFx'));

function beam(p){secretPosition=p;for(const id of ['beamCut','secretCut']){const c=$('#'+id);c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);}$('#secretLens').setAttribute('transform',`translate(${p[0]} ${p[1]})`);}
function renderSecret(){const c=d.secrets[secretRegion],done=secretPhase==='found';sv.dataset.region=secretRegion;sv.dataset.phase=secretPhase;$('#secretStatus').hidden=secretPhase==='intro';$('#secretCard').hidden=secretPhase!=='intro';$('#secretCard').textContent=c.title+' ›';$('#secretStatus').textContent=done?(secretRegion==='campament'?'HAS TROBAT EL TRESOR! LA MEDALLA DE LA VALL ÉS TEVA!':clueMessage(secretRegion==='bosc'?'LA FULLA':'EL SOL')):c.intro;$('#secretFinish').hidden=!done;$('#secretHelp').hidden=secretPhase!=='search';surface.setAttribute('tabindex',secretPhase==='search'?'0':'-1');surface.style.pointerEvents=secretPhase==='search'?'auto':'none';$('#secretDark').setAttribute('visibility',secretRegion==='cova'&&!done?'visible':'hidden');$('#secretLens').setAttribute('visibility',secretRegion!=='campament'&&secretPhase==='search'?'visible':'hidden');$('#secretHandle').setAttribute('visibility',secretRegion==='bosc'&&secretPhase==='search'?'visible':'hidden');$('#secretMarks').setAttribute('visibility',secretRegion==='campament'||secretPhase==='intro'?'hidden':'visible');$('#secretMarks').setAttribute('clip-path',done?'none':'url(#secretClip)');$('#secretHint').setAttribute('visibility',secretHelp&&secretPhase==='search'?'visible':'hidden');if(secretRegion==='campament'&&done)showTreasure();else $('#treasureArt').setAttribute('visibility','hidden');}
async function openSecretScene(id){if(mode!=='travel'||busy||gathering()||state.node!==id||!d.secrets[id]||id==='campament'&&!allClues()||!ss.hidden)return;const asset=d.secrets[id].background||d.background;if(!await originalAsset(asset)){say('NO PUC CARREGAR EL LLOC. TORNA-HO A PROVAR.');return}if(mode!=='travel'||busy||gathering()||state.node!==id||!ss.hidden||$('#play').hidden)return;cancel();stop();secretRegion=id;secretPhase=state[foundKey(id)]?'found':'intro';secretHelp=false;const c=d.secrets[id];sv.setAttribute('viewBox',c.viewBox.join(' '));const[x,y,w,h]=c.viewBox;for(const[k,v]of Object.entries({x,y,width:w,height:h}))surface.setAttribute(k,v);setImage($('#secretBase'),asset,[0,0,1600,900]);$('#beamCut').setAttribute('r',c.beamRadius||78);$('#secretCut').setAttribute('r',c.lensRadius||66);$('#secretLens circle').setAttribute('r',c.beamRadius||65);$('#secretHint circle').setAttribute('r',c.radius||24);$('#secretSymbol').setAttribute('transform',`translate(${c.center.join(' ')})`);$('#secretHint').setAttribute('transform',`translate(${c.center.join(' ')})`);makeSymbol(id);beam([x+w*.21,y+h*.63]);$('#play').hidden=true;ss.hidden=false;renderSecret();if(id==='bosc')sound.cue('bosc');else if(id==='cova')sound.cue('cova');}
function secretCancel(){if(!secretGesture)return;const id=secretGesture.id;secretGesture=null;try{if(surface.hasPointerCapture(id))surface.releasePointerCapture(id)}catch{}}
function closeSecret(){secretCancel();ss.hidden=true;$('#play').hidden=false;setMode('travel');updateTools();if(allClues()&&!state.treasureFound)say('TORNA AL CAMPAMENT!');}
function secretCoords(e){const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]}
function secretSample(p){beam(p);const c=d.secrets[secretRegion];if(secretGesture&&distance(p,c.center)<=c.radius)secretGesture.hit=true;}
function secretMove(e){const p=secretCoords(e),old=secretGesture.last,n=Math.max(1,Math.ceil(distance(p,old)/8));for(let i=1;i<=n;i++)secretSample([old[0]+(p[0]-old[0])*i/n,old[1]+(p[1]-old[1])*i/n]);secretGesture.last=p}
function findSecret(){if(secretPhase!=='search')return;state[foundKey(secretRegion)]=true;secretPhase='found';save();paint();renderSecret();sv.classList.remove('found-flash');void sv.offsetWidth;sv.classList.add('found-flash');const names={cova:'EL SOL',bosc:'LA FULLA',campament:'LA MEDALLA'};say('HEM TROBAT '+names[secretRegion]+'! MIRA EL QUADERN!');}
surface.addEventListener('pointerdown',e=>{if(secretPhase!=='search'||secretGesture||e.button!==0)return;e.preventDefault();const p=secretCoords(e);secretGesture={id:e.pointerId,last:p,hit:false};surface.setPointerCapture(e.pointerId);secretSample(p)});surface.addEventListener('pointermove',e=>{if(secretGesture?.id===e.pointerId)secretMove(e)});surface.addEventListener('pointerup',e=>{if(secretGesture?.id!==e.pointerId)return;secretMove(e);const hit=secretGesture.hit;secretClickGuard=performance.now();secretCancel();if(hit)findSecret()});for(const name of ['pointercancel','lostpointercapture'])surface.addEventListener(name,e=>{if(secretGesture?.id===e.pointerId)secretCancel()});window.addEventListener('blur',secretCancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)secretCancel()});
surface.addEventListener('keydown',e=>{if(secretPhase!=='search')return;const dirs={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]};if(dirs[e.key]){e.preventDefault();const[x,y,w,h]=d.secrets[secretRegion].viewBox;beam([Math.min(x+w,Math.max(x,secretPosition[0]+dirs[e.key][0])),Math.min(y+h,Math.max(y,secretPosition[1]+dirs[e.key][1]))]);}else if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();const c=d.secrets[secretRegion];if(distance(secretPosition,c.center)<=c.radius)findSecret()}});
// Touch and pen activation is committed on release; suppress the compatibility click.
// This also handles a tap immediately after a captured drag, for which Chromium may omit click.
function bindSecretButton(selector,fn){const b=$(selector);let pending=null,handled=false;
 b.addEventListener('pointerdown',e=>{handled=false;if(e.pointerType==='mouse'||e.button!==0||pending!==null)return;e.preventDefault();pending=e.pointerId;b.setPointerCapture(e.pointerId)});
 b.addEventListener('pointerup',e=>{if(pending!==e.pointerId)return;pending=null;handled=true;secretClickGuard=performance.now();e.preventDefault();const r=b.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)fn()});
 for(const t of ['pointercancel','lostpointercapture'])b.addEventListener(t,()=>{pending=null});
 b.addEventListener('click',e=>{if(e.detail!==0&&handled)return;fn()});}
bindSecretButton('#clueProgress',showBag);bindSecretButton('#bagTool',()=>{if(!bag.open||$('#bagTool').hidden)return;bag.close();if(['cova','bosc'].includes(state.node)||state.node==='campament'&&allClues())openSecretScene(state.node);else if(!state.revealed)setMode('reveal')});bindSecretButton('#bagClose',()=>{if(bag.open)bag.close()});bindSecretButton('#secretEnter',()=>{acknowledgeMission('secretEnter');openSecretScene(state.node)});bindSecretButton('#secretCard',()=>{if(secretPhase!=='intro')return;secretPhase='search';renderSecret()});bindSecretButton('#secretHelp',()=>{if(secretPhase!=='search')return;secretHelp=true;renderSecret();$('#secretStatus').textContent=d.secrets[secretRegion].hint||'MIRA EL MAPA DAMUNT LA SOCA!'});bindSecretButton('#secretBack',()=>{if(!ss.hidden)closeSecret()});bindSecretButton('#secretFinish',()=>{if(!ss.hidden&&secretPhase==='found')closeSecret()});
/* MAPA-05: read-only discovery album and independent postcard drawings. */
const journal=$('#journalScene'),journalCanvas=$('#journalCanvas'),jc=journalCanvas.getContext('2d');
const journalKey=production?'nostre-grans-expedicions-quadern-v1':'mapa05-quadern-aillat-v1',palette=['#6c3e91','#f1b727','#d95662','#278b65','#2c77bd','#563b29','#fff9ec'];
const pic=(asset,line)=>({asset,line}),symbol=(icon,line)=>({icon,line});
const memories=[
 {id:'water',name:'L’AIGUA DE LA VALL',ok:()=>waterEver||state.step===10,frames:[{asset:d.background,water:true,line:'HEM DUIT AIGUA A LA BASSA I AL JARDÍ!'}]},
 {id:'frog',name:'LA GRANOTA',ok:()=>state.frogFound,frames:d.nature.pond.stages.map(v=>pic(v.asset,v.name))},
 {id:'flower',name:'LA PLANTA',ok:()=>state.flowerFound,frames:d.nature.garden.plants.map((v,i)=>pic(v,['UNA PLANTETA','HAN SORTIT CAPOLLS!','HAN SORTIT FLORS!'][i]))},
 {id:'butterfly',name:'LA PAPALLONA',ok:()=>state.gardenFound,frames:d.nature.garden.insects.slice(0,3).map((v,i)=>pic(v,['L’ERUGA','LA CRISÀLIDE','LA PAPALLONA'][i]))},
 {id:'nest',name:'EL NIU',ok:()=>state.nestFound,frames:d.nature.nest.stages.map((v,i)=>pic(v,['CONSTRUÏM EL NIU','EL NIU JA ESTÀ FET!','HI HA OUS!','S’OBREN ELS OUS!','HAN NASCUT ELS POLLETS!'][i]))},
 {id:'sun',name:'EL SOL',ok:()=>state.caveFound,frames:[pic(d.emblems.sol,'HEM TROBAT EL SOL DINS LA COVA!')]},
 {id:'leaf',name:'LA FULLA',ok:()=>state.forestFound,frames:[pic(d.emblems.fulla,'HEM TROBAT LA FULLA DEL BOSC!')]},
 {id:'crystal',name:'EL CRISTALL',ok:()=>state.revealed,frames:[pic(d.emblems.cristall,'HEM TROBAT EL CRISTALL DE LA CASCADA!')]},
 {id:'treasure',name:'LA MEDALLA',ok:()=>state.treasureFound,frames:[pic(d.emblems.medalla,'LA MEDALLA DE LA VALL!')]}
];
let memory=null,memoryIndex=0,postcard='paper',ink=palette[0],eraser=false,drawing=null,photoToken=0;
const postIds=['paper','valley','forest','garden'];const pictures=Object.fromEntries(postIds.map(k=>[k,[]]));let waterEver=state.step===10;
function validStroke(s){return s&&palette.includes(s.color)&&typeof s.erase==='boolean'&&Array.isArray(s.points)&&s.points.length>0&&s.points.length<=800&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=960&&p[1]>=0&&p[1]<=540)}
try{const saved=JSON.parse(localStorage.getItem(journalKey)||'null');waterEver=waterEver||saved?.waterEver===true;for(const k of postIds)if(Array.isArray(saved?.[k])){let remaining=24000;for(const stroke of saved[k].slice(0,180).filter(validStroke)){if(stroke.points.length>remaining)break;pictures[k].push(stroke);remaining-=stroke.points.length;}}}catch{}
function persistJournal(){try{localStorage.setItem(journalKey,JSON.stringify({...pictures,waterEver}));journalSaveFailed=false;}catch(e){journalSaveFailed=true;throw e;}finally{storageStatus();}}
function saveDraw(explicit=false){try{persistJournal();$('#journalStatus').textContent=explicit?'DIBUIX GUARDAT!':'QUIN DIBUIX MÉS GUAPO!';return true}catch{$('#journalStatus').textContent='EL DIBUIX ÉS AQUÍ, PERÒ NO S’HA POGUT GUARDAR.';return false}}
function art(frame,parent){parent.replaceChildren();if(frame.water){const v=el('svg',{viewBox:'0 0 1600 900',role:'img','aria-label':frame.line,class:'memory-map'},parent);el('image',{href:d.background,width:1600,height:900},v);const [x,y,width,height]=d.water.pondArt.box;el('image',{href:d.water.pondArt.asset,x,y,width,height},v)}else if(frame.asset){const im=document.createElement('img');im.alt=frame.line;im.src=frame.asset;parent.append(im)}else if(frame.icon==='?'){const t=document.createElement('span');t.className='memory-icon';t.textContent='?';parent.append(t)}else{const v=el('svg',{viewBox:'-40 -40 80 80',role:'img','aria-label':frame.line,class:'memory-symbol'},parent);if(frame.icon==='☀'){el('circle',{r:15,fill:'#ffe29b',stroke:'#c58a29','stroke-width':3},v);for(let n=0;n<8;n++){const a=n*Math.PI/4;el('path',{d:`M${Math.cos(a)*21} ${Math.sin(a)*21} L${Math.cos(a)*30} ${Math.sin(a)*30}`,stroke:'#c58a29','stroke-width':4,'stroke-linecap':'round'},v)}}else if(frame.icon==='❧'){el('path',{d:'M-24 23 Q-32 -25 28 -30 Q34 19 -24 23Z',fill:'#b9e675',stroke:'#467a3f','stroke-width':2.8},v);el('path',{d:'M-26 28 L22 -22 M-10 10 L-15 -8 M4 -5 L21 -3',stroke:'#467a3f','stroke-width':3,fill:'none'},v)}else{if(frame.icon==='✦'){el('circle',{r:32,fill:'#ffe29b',stroke:'#915a28','stroke-width':3},v);el('circle',{r:26,fill:'#c8a05b',stroke:'#fff1b1','stroke-width':1.5},v)}el('path',{d:'M0 -23 L20 6 0 24 -20 6Z',fill:'#72d7c7',stroke:'#2d6c6d','stroke-width':2.5},v);el('path',{d:'M0 -23 L0 24 M-20 6 H20',stroke:'#d7fff1','stroke-width':1.8},v)}}}
function showMemories(){memory=null;$('#journalPages').hidden=false;$('#journalStudio').hidden=true;$('#journalDetail').hidden=true;$('#journalGrid').hidden=false;$('#journalMemories').setAttribute('aria-pressed','true');$('#journalDraw').setAttribute('aria-pressed','false');const grid=$('#journalGrid');grid.replaceChildren();let n=0;for(const m of memories){const found=m.ok();n+=Number(found);const b=document.createElement('button');b.className='memory-tile'+(found?'':' locked');b.dataset.memory=m.id;b.disabled=!found;const last=m.frames.at(-1),v=document.createElement('div');v.style.width='100%';art(found?last:{icon:'?'},v);const t=document.createElement('span');t.textContent=found?m.name:'PER DESCOBRIR';b.append(v,t);if(found)b.addEventListener('click',()=>{memory=m;memoryIndex=0;renderMemory()});grid.append(b)}$('#journalCount').textContent=n+' / '+memories.length+' RECORDS';}
function renderMemory(){if(!memory||!memory.ok())return;$('#journalGrid').hidden=true;$('#journalDetail').hidden=false;$('#memoryTitle').textContent=memory.name;const f=memory.frames[memoryIndex];art(f,$('#memoryArt'));$('#memoryLine').textContent=f.line;$('#memoryPage').textContent=(memoryIndex+1)+' / '+memory.frames.length;$('#memoryPrev').disabled=memoryIndex===0;$('#memoryNext').textContent=memoryIndex===memory.frames.length-1?'TORNA ALS RECORDS ›':'SEGÜENT ›';}
const inkLayer=document.createElement('canvas');inkLayer.width=960;inkLayer.height=540;const ic=inkLayer.getContext('2d');const previewInk=document.createElement('canvas');previewInk.width=960;previewInk.height=540;const pc=previewInk.getContext('2d');let photo=null,inkDirty=true;
function stroke(ctx,s){ctx.save();ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.erase?32:8;ctx.lineCap='round';ctx.lineJoin='round';const p=s.points;ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(const a of p.slice(1))ctx.lineTo(...a);if(p.length===1){ctx.arc(p[0][0],p[0][1],ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}else ctx.stroke();ctx.restore()}
function redraw(){jc.fillStyle='#fff5d9';jc.fillRect(0,0,960,540);if(photo&&postcard!=='paper'){const box=postcard==='forest'?[25,80,480,270]:postcard==='garden'?[990,465,600,337.5]:[0,0,1600,900];const [x,y,w,h]=box;const sx=photo.naturalWidth/1600,sy=photo.naturalHeight/900;jc.drawImage(photo,x*sx,y*sy,w*sx,h*sy,0,0,960,540)}if(inkDirty){ic.clearRect(0,0,960,540);for(const s of pictures[postcard])stroke(ic,s);inkDirty=false;}if(drawing){pc.clearRect(0,0,960,540);pc.drawImage(inkLayer,0,0);stroke(pc,drawing.stroke);jc.drawImage(previewInk,0,0);}else jc.drawImage(inkLayer,0,0);$('#journalUndo').disabled=pictures[postcard].length===0;$('#journalClear').disabled=pictures[postcard].length===0;journalCanvas.dataset.strokes=String(pictures[postcard].length);}
function selectPost(k){if(!postIds.includes(k))return;cancelDraw();postcard=k;inkDirty=true;for(const b of journal.querySelectorAll('[data-postcard]'))b.setAttribute('aria-pressed',String(b.dataset.postcard===k));const t=++photoToken;photo=null;redraw();if(k!=='paper'){const im=new Image();im.src=d.background;im.decode().then(()=>{if(t===photoToken){photo=im;redraw()}}).catch(()=>{$('#journalStatus').textContent='NO PUC CARREGAR LA POSTAL.'})}$('#journalStatus').textContent='DIBUIXA AMB EL DIT O EL LLAPIS!';}
function showStudio(){memory=null;$('#journalPages').hidden=true;$('#journalStudio').hidden=false;$('#journalMemories').setAttribute('aria-pressed','false');$('#journalDraw').setAttribute('aria-pressed','true');selectPost(postcard)}
function drawPoint(e){const r=journalCanvas.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(960,(e.clientX-r.left)*960/r.width))),Math.round(Math.max(0,Math.min(540,(e.clientY-r.top)*540/r.height)))];}
function addPoint(e){if(!drawing)return;const p=drawPoint(e),a=drawing.stroke.points;if(a.length<drawing.limit&&distance(p,a.at(-1))>=2)a.push(p);redraw()}
function cancelDraw(){if(drawing){const id=drawing.id;drawing=null;try{if(journalCanvas.hasPointerCapture(id))journalCanvas.releasePointerCapture(id)}catch{}redraw()}}
journalCanvas.addEventListener('pointerdown',e=>{if(drawing||e.button!==0||journal.hidden||$('#journalStudio').hidden)return;e.preventDefault();const remaining=24000-pictures[postcard].reduce((n,s)=>n+s.points.length,0);if(pictures[postcard].length>=180||remaining<=0){$('#journalStatus').textContent='EL FULL ÉS PLE! TRIA UNA ALTRA POSTAL.';return}drawing={id:e.pointerId,limit:Math.min(800,remaining),stroke:{color:ink,erase:eraser,points:[drawPoint(e)]}};journalCanvas.setPointerCapture(e.pointerId);redraw()});journalCanvas.addEventListener('pointermove',e=>{if(drawing?.id===e.pointerId)addPoint(e)});journalCanvas.addEventListener('pointerup',e=>{if(drawing?.id!==e.pointerId)return;addPoint(e);const s=drawing.stroke;drawing=null;pictures[postcard].push(s);inkDirty=true;secretClickGuard=performance.now();redraw();saveDraw()});for(const name of ['pointercancel','lostpointercapture'])journalCanvas.addEventListener(name,e=>{if(drawing?.id===e.pointerId)cancelDraw()});window.addEventListener('blur',cancelDraw);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDraw()});
for(const [i,c] of palette.entries()){const b=document.createElement('button');b.style.setProperty('--ink',c);b.setAttribute('aria-label',['LILA','GROC','VERMELL','VERD','BLAU','MARRÓ','BLANC'][i]);b.setAttribute('aria-pressed',String(i===0));b.addEventListener('click',()=>{ink=c;eraser=false;$('#journalErase').setAttribute('aria-pressed','false');for(const x of $('#journalColors').children)x.setAttribute('aria-pressed',String(x===b))});$('#journalColors').append(b)}
for(const b of journal.querySelectorAll('[data-postcard]'))b.addEventListener('click',()=>selectPost(b.dataset.postcard));
function journalAvailable(){return campRoom==='tenda'&&!$('#campInterior').hidden}
function syncJournal(){ if(state.step===10&&!waterEver){waterEver=true;try{persistJournal()}catch{}} }
if(waterEver)try{persistJournal()}catch{}
new MutationObserver(syncJournal).observe(map,{attributes:true,attributeFilter:['data-mode','data-busy','data-nest-step','data-step']});new MutationObserver(syncJournal).observe($('#play'),{attributes:true,attributeFilter:['hidden']});
function openCampJournal(){if(!journalAvailable())return;$('#campInterior').hidden=true;journal.hidden=false;showMemories()}bindSecretButton('#journalBack',()=>{if(journal.hidden)return;cancelDraw();journal.hidden=true;$('#campInterior').hidden=false;});bindSecretButton('#journalMemories',()=>{cancelDraw();showMemories()});/* MAPA-11.6: postcards retired from the journal UI. Stored drawings remain untouched. */bindSecretButton('#journalList',showMemories);bindSecretButton('#memoryPrev',()=>{if(memoryIndex>0){memoryIndex--;renderMemory()}});bindSecretButton('#memoryNext',()=>{if(!memory)return;if(memoryIndex+1<memory.frames.length){memoryIndex++;renderMemory()}else showMemories()});bindSecretButton('#journalUndo',()=>{cancelDraw();pictures[postcard].pop();inkDirty=true;redraw();saveDraw()});bindSecretButton('#journalErase',()=>{eraser=!eraser;$('#journalErase').setAttribute('aria-pressed',String(eraser))});bindSecretButton('#journalSave',()=>saveDraw(true));bindSecretButton('#journalClear',()=>{if(pictures[postcard].length)$('#journalConfirm').showModal()});bindSecretButton('#journalKeep',()=>$('#journalConfirm').close());bindSecretButton('#journalDelete',()=>{pictures[postcard]=[];inkDirty=true;$('#journalConfirm').close();redraw();saveDraw()});

// MAPA-10: physical camp objects and separate helper sprite. Navigation is local to this activity.
let campRoom=null,campLoad=0,campSpeech=0,campFarewell=false;
const campScene=$('#campInterior'),campView=$('#campView');
function mapBagAvailable(){return mode==='travel'&&!busy&&!gathering()&&!$('#play').hidden}
function helperHint(){if(!state.waterRestored)return 'ESCOLTA LA CASCADA. D’ALLÀ VE L’AIGUA!';if(!state.forestFound)return 'AL BOSC HI HA UN SECRET ENTRE LES ARRELS.';if(!state.caveFound)return 'DINS LA COVA, UNA LLUM POT REVELAR UN SECRET.';if(!state.revealed)return 'MIRA BÉ ELS CRISTALLS DE LA CASCADA.';if(!state.treasureFound)return 'TORNA AL CAMPAMENT. MIRA EL MAPA DAMUNT LA SOCA!';return 'QUINA GRAN AVENTURA! ENCARA QUEDEN SECRETS PER DESCOBRIR.';}
function campExitLocked(){return campRoom==='caseta'&&state.birdCare.phase===2;}
function syncCampExit(){const locked=campExitLocked();$('#campBack').disabled=locked;campView.dataset.exitLocked=String(locked);const door=$('[data-interior-object=door]');if(door){door.setAttribute('aria-disabled',String(locked));door.setAttribute('tabindex',locked?'-1':'0');}}
function campMessage(){syncCampExit();const status=$('#campStatus'),talk=$('#campTalk');talk.dataset.care='';campView.dataset.doorGuide='false';if(campRoom==='tenda'){status.textContent='EL NOSTRE REFUGI! TOCA EL QUADERN O LA MOTXILLA.';talk.hidden=true;return;}
 if(!state.punxetIntroduced){status.textContent='HOLA! SOM EN PUNXET. VISC EN AQUESTA CASETA DE PEDRA.';talk.hidden=false;talk.textContent='SEGÜENT ›';talk.dataset.care='intro';return;}
 if(campFarewell){status.textContent='ARA EM QUEDARÉ AQUÍ FENT LES MEVES FEINETES. FINS AVIAT!';talk.hidden=state.birdCare.phase===3;talk.textContent='ACABAR ›';if(!talk.hidden)talk.dataset.care='farewell';campView.dataset.doorGuide=String(state.birdCare.phase===3);return;}
 if(hasCropHarvest()&&state.birdCare.phase===0){status.textContent='QUINA COLLITA! TENC LLAVORS I AIGUA PER ALS OCELLS. ELS AJUDEM?';talk.hidden=false;talk.textContent='SÍ, ANEM-HI!';talk.dataset.care='start';return;}
 if(state.birdCare.phase===1){status.textContent=state.nestStep===10?'ANEM A L’ARBRE GRAN. OMPLIM ELS DOS PLATERETS!':'ANEM A L’ARBRE GRAN! PRIMER AJUDEM L’OCELLET A FER EL NIU.';talk.hidden=true;campView.dataset.doorGuide='true';return;}
 if(state.birdCare.phase===2){status.textContent='GRÀCIES PER AJUDAR-ME A DUR MENJAR I AIGUA ALS OCELLS!';talk.hidden=false;talk.textContent='SEGÜENT ›';talk.dataset.care='finish';return;}
 const lines=['BON DIA, EXPLORADORS!','CONEC MOLTS DE SECRETS D’AQUESTA VALL.',helperHint()];status.textContent=lines[Math.min(campSpeech,2)];talk.hidden=campSpeech>=2;talk.textContent=campSpeech===0?'SEGÜENT ›':'UNA PISTA? ›';campView.dataset.doorGuide=String(campSpeech>=2&&!state.waterRestored);}
function greetHelper(){const sprite=$('#campErico');sprite.classList.remove('greet');void sprite.getBoundingClientRect();sprite.classList.add('greet');if(campSpeech>=2)campMessage();}
function campHit(id,attrs,label,fn){
 const hit=el(id==='erico'?'rect':id==='door'?'polygon':'circle',{...attrs,'data-interior-object':id,fill:'transparent',role:'button',tabindex:'0','aria-label':label},$('#campHits'));
 const run=()=>{if(!campScene.hidden&&!bag.open)fn()};
 if(hit.tagName==='circle')bindRingClick(hit,run);
 else hit.addEventListener('click',run);
 hit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();run()}});
 return hit;
}
async function openCamp(room){if(!mapBagAvailable()||state.node!=='campament'||!campScene.hidden)return;const token=++campLoad,origin=epoch,c=d.campInteriors[room],paths=[c.background,...(room==='caseta'?[c.erico.asset]:[])];const ok=await Promise.all(paths.map(originalAsset));if(token!==campLoad||origin!==epoch||!mapBagAvailable()||state.node!=='campament'||!campScene.hidden)return;if(!ok.every(Boolean)){say('NO PUC CARREGAR EL LLOC. TORNA-HO A PROVAR.');return}cancel();stop();campRoom=room;campSpeech=0;campFarewell=false;campView.dataset.room=room;setImage($('#campBase'),c.background,[0,0,1600,900]);$('#campHits').replaceChildren();const sprite=$('#campErico');sprite.classList.remove('greet');sprite.setAttribute('visibility',room==='caseta'?'visible':'hidden');if(room==='tenda'){for(const [id,label,fn] of [['quadern','EL QUADERN',openCampJournal],['motxilla','LA MOTXILLA',showBag]]){const pts=c[id].hitPolygon;const x=pts.reduce((a,p)=>a+p[0],0)/pts.length,y=pts.reduce((a,p)=>a+p[1],0)/pts.length;campHit(id,{cx:x,cy:y,r:14.5},label,fn);el('circle',{cx:x,cy:y,r:13,class:'camp-cue','pointer-events':'none'},$('#campHits'));}}else{setImage(sprite,c.erico.asset,c.erico.box);const [x,y,width,height]=c.erico.hitBox;campHit('erico',{x,y,width,height},'EN PUNXET',greetHelper);
 const door='1360,590 1360,320 1370,268 1390,228 1420,200 1460,184 1500,184 1535,204 1570,230 1598,270 1598,610 1540,606 1460,592';
 el('polygon',{points:door,class:'punxet-door-halo','pointer-events':'none','aria-hidden':'true'},$('#campHits'));
 campHit('door',{points:door},'SORTIR DE LA CASETA',closeCamp);}campMessage();$('#play').hidden=true;campScene.hidden=false;sound.cue(room==='caseta'?'porta':'tenda');}
function closeCamp(){if(campScene.hidden||bag.open||campExitLocked())return;campLoad++;campScene.hidden=true;campRoom=null;$('#play').hidden=false;setMode('travel');if(state.birdCare.phase===1)say('ANEM A L’ARBRE GRAN!');}
bindSecretButton('#campBack',closeCamp);bindSecretButton('#campTalk',()=>{if(campRoom!=='caseta'||campScene.hidden)return;const action=$('#campTalk').dataset.care;if(action==='intro'){state.punxetIntroduced=true;campSpeech=1;save();campMessage();return;}if(action==='start'&&state.birdCare.phase===0&&hasCropHarvest()){state.birdCare={phase:1,filled:0};save();campMessage();greetHelper();return;}if(action==='finish'&&state.birdCare.phase===2){campFarewell=true;campSpeech=2;campMessage();greetHelper();return;}if(action==='farewell'&&campFarewell&&state.birdCare.phase===2){state.birdCare.phase=3;save();campMessage();greetHelper();return;}if(campSpeech<2&&!action){campSpeech++;campMessage();greetHelper()}});
/* MAPA-PETJADES01: optional exploration at the bridge. Only the nook discovery is saved. */
const trailPaths={
 splash:[[944,616],[915,672]],
 hide:[[996,537],[1053,505],[1120,495]]
};
const trailFirst=[940,554];
let trailProgress={start:false,splash:0,hide:0}, trailNote='', bubbleTimer=0, riberaPending=false, trailLensPoint=null;
const riberaScene=$('#riberaScene'), trailEnter=$('#trailEnter'), trailLayer=$('#trailLayer');
function trailAvailable(){return state.node==='pont'&&state.waterRestored&&!gathering()&&!busy&&!$('#play').hidden;}
function trailFoot(p,angle,kind){
 const g=el('g',{class:'trail-foot',transform:`translate(${p[0]} ${p[1]}) rotate(${angle})`,'data-kind':kind},trailLayer);
 const wet=el('g',{class:'trail-ink','aria-hidden':'true','pointer-events':'none'},g);
 const print='M-11 -3C-15 -8-12-17-7-17C-2-17 1-12 0-7C-1-2-6 2-11-3Z M-13 6C-16 3-13-1-9 1C-5 3-2 7-5 10C-8 13-12 10-13 6Z M-3 13C-6 11-2 6 1 7C5 9 5 13 3 15C0 17-2 16-3 13Z M2 3C0-1 2-7 6-7C11-7 13-2 11 3C9 7 5 7 2 3Z';
 for(const [x,y,a,k] of [[-11,6,-14,.78],[11,-7,14,.91]]){
  const pair=el('g',{transform:`translate(${x} ${y}) rotate(${a}) scale(${k})`},wet);
  el('path',{d:print,class:'trail-shapes'},pair);
  el('path',{d:'M-10 -10Q-9-13-7-13 M4-4Q8-6 9-2 M-11 5l3 2',class:'trail-wet-lines'},pair);
 }
 el('circle',{r:24,class:'trail-cue','pointer-events':'none'},g);
 const key=el('circle',{r:33,tabindex:-1,role:'button',fill:'transparent','pointer-events':'none',class:'trail-key'},g);
 key.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key)||e.repeat||key.getAttribute('tabindex')!=='0'||mode!=='reveal'||!trailAvailable())return;
  e.preventDefault(); const next={...trailProgress};placeMapLens(p);sampleTrail(p,next);finishTrail(next);
 });
 return {g,key,p};
}
const forkArt=trailFoot(trailFirst,-28,'start');
const trailArts={
 splash:trailPaths.splash.map((p,i)=>trailFoot(p,24+i*12,'splash')),
 hide:trailPaths.hide.map((p,i)=>trailFoot(p,-46+i*9,'hide'))
};
const trailNestMark=el('g',{transform:'translate(1120 495)','aria-hidden':'true','pointer-events':'none',class:'trail-nest-mark'},trailLayer);
el('path',{d:'M-14 3Q-7-17 15-17Q19 3 3 9Q-3 12-14 3Z',fill:'#8eac55',stroke:'#fff0a8','stroke-width':2.5},trailNestMark);
el('path',{d:'M-9 5Q2 -2 12 -13',fill:'none',stroke:'#f6efb5','stroke-width':1.7},trailNestMark);
const bubble=el('g',{transform:'translate(915 672)',class:'trail-bubbles','aria-hidden':'true','pointer-events':'none'},trailLayer);
for(const [x,y,r] of [[-11,4,5],[1,-4,8],[13,4,4]])el('circle',{cx:x,cy:y,r},bubble);
function trailRender(progress=trailProgress){
 const here=trailAvailable(), searching=here&&mode==='reveal', walking=here&&mode==='travel';
 trailLayer.dataset.searching=String(searching);
 trailLayer.dataset.here=String(here);
 function paintFoot(art,look,label){
  art.g.dataset.look=look;
  art.g.dataset.lit=String(!!(searching&&trailLensPoint&&distance(art.p,trailLensPoint)<=72));
  art.key.setAttribute('tabindex',look==='next'&&searching?'0':'-1');
  art.key.setAttribute('aria-label',label);
  art.key.setAttribute('aria-hidden',String(look!=='next'||!searching));
 }
 paintFoot(forkArt,searching?(progress.start?'seen':'next'):walking&&!state.riberaFound?'seed':'hide','MIRA LA PRIMERA PETJADA');
 for(const k of Object.keys(trailPaths))trailArts[k].forEach((art,i)=>paintFoot(art,!searching||!progress.start?'hide':i<progress[k]?'seen':i===progress[k]?'next':'hide',k==='splash'?'SEGUEIX EL RASTRE CAP A L’AIGUA':'SEGUEIX EL RASTRE CAP A LA FALGUERA'));
 trailNestMark.style.display=walking&&state.riberaFound?'':'none';
}
function resetTrail(){
 trailProgress={start:false,splash:0,hide:0};trailNote='';trailLensPoint=null;
 clearTimeout(bubbleTimer);bubble.classList.remove('pop');
}
function sampleTrail(p,progress){
 if(!progress||!trailAvailable())return;
 if(!progress.start){
  if(distance(p,trailFirst)<=34)progress.start=true;
  return;
 }
 for(const k of Object.keys(trailPaths)){
  const next=trailPaths[k][progress[k]];
  if(next&&distance(p,next)<=34)progress[k]++;
 }
}
function trailHint(){
 if(trailNote)return trailNote;
 return trailProgress.start?'DOS RASTRES! SEGUEIX-NE UN AMB LA LUPA.':'TOCA LA PRIMERA PETJADA DINS LA LUPA!';
}
function finishTrail(progress){
 if(!progress||!trailAvailable())return;
 const splash=progress.splash===trailPaths.splash.length&&progress.splash>trailProgress.splash;
 const hide=progress.hide===trailPaths.hide.length&&progress.hide>trailProgress.hide;
 trailProgress=progress;
 if(splash){bubble.classList.remove('pop');void bubble.getBoundingClientRect();bubble.classList.add('pop');clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>bubble.classList.remove('pop'),1250);sound.cue('aigua');}
 if(hide){if(!state.riberaFound){state.riberaFound=true;save();map.dataset.riberaFound='true';}trailNote='UN RACÓ AMAGAT! DEIXA LA LUPA PER ACOSTAR-T’HI.';}
 else if(splash&&!trailNote)trailNote='PLOP! AQUEST RASTRE ACABA A L’AIGUA. SEGUEIX L’ALTRE.';
 trailRender();say(trailHint());
}
const riberaBg='imagenes/mapa-expedicions/mapa-ribera-petjades.webp', riberaAnimal='imagenes/mapa-expedicions/mapa-caragol-ribera.webp';
function previewArt(p){return window.MAPA_PRIVATE_ART?.[p]||p;}
async function openRibera(){
 if(mode!=='travel'||!trailAvailable()||!state.riberaFound||!riberaScene.hidden||riberaPending)return;
 const token=epoch;riberaPending=true;
 trailEnter.disabled=true;const originalLabel=trailEnter.textContent;trailEnter.textContent='OBRINT EL RACÓ…';
 const images=await Promise.all([riberaBg,riberaAnimal,coverArt].map(p=>originalAsset(previewArt(p))));
 riberaPending=false;
 trailEnter.disabled=false;trailEnter.textContent=originalLabel;
 if(token!==epoch||!trailAvailable()||mode!=='travel'||!riberaScene.hidden)return;
 if(images.some(ok=>!ok)){say('NO PUC OBRIR EL RACÓ. TORNA-HO A PROVAR.');return;}
 stop();cancel();$('#play').hidden=true;riberaScene.hidden=false;
 $('#riberaBase').setAttribute('href',previewArt(riberaBg));
 $('#riberaSnail').setAttribute('href',previewArt(riberaAnimal));
 $('#refugiFullaArt').setAttribute('href',previewArt(coverArt));
 showRiberaPhase(state.riberaShelter?'home':'leaf',true);
}
function closeRibera(){
 if(riberaScene.hidden)return;releaseCover(false);riberaScene.hidden=true;$('#play').hidden=false;setMode('travel');
}
/* PETJADES R2: a practical little shelter. No new inventory or level. */
const coverArt='imagenes/mapa-expedicions/mapa-fulla-refugi.webp';
const coverStart=[871,712], coverEnd=[1175,609];
const coverProp=$('#refugiFulla'), coverHit=$('#refugiFullaHit'), shadeHit=$('#refugiPedresHit'), riverView=$('#riberaView');
let coverGesture=null;
function coverAt(p){coverProp.setAttribute('transform',`translate(${p[0]} ${p[1]})`);}
function showRiberaPhase(phase,focus=false,celebrate=false){
 riberaScene.dataset.phase=phase;
 riberaScene.dataset.celebrate=String(celebrate);
 const controls={leaf:['riberaLeafHit'],snail:['refugiFullaHit','riberaSnailHit'],carry:['refugiFullaHit','refugiPedresHit'],home:['riberaSnailHit']};
 for(const id of ['riberaLeafHit','riberaSnailHit','refugiFullaHit','refugiPedresHit']){
  const enabled=controls[phase].includes(id), item=$('#'+id);
  item.setAttribute('tabindex',enabled?'0':'-1');item.setAttribute('aria-hidden',String(!enabled));
 }
 $('#riberaStatus').textContent={
  leaf:'HI HA ALGÚ SOTA LA FULLA GROGA! TOCA-LA.',
  snail:'FEM OMBRA AL CARAGOL? AGAFA LA FULLA PETITA.',
  carry:'POSA LA FULLA DAMUNT LES DUES PEDRES.',
  home:celebrate?'JA TÉ OMBRA! MIRA COM S’ACOSTA AL REFUGI.':'EL CARAGOL ENCARA TÉ EL SEU REFUGI.'
 }[phase];
 coverAt(phase==='home'?[1183,570]:coverStart);
 if(focus&&!document.documentElement.hasAttribute('data-mapa-pointer')){
  const id=phase==='carry'?'refugiPedresHit':controls[phase][0];
  $('#'+id).focus();
 }
}
function completeCover(){
 if(riberaScene.hidden||riberaScene.dataset.phase!=='carry'||state.riberaShelter)return;
 state.riberaShelter=true;save();map.dataset.riberaShelter='true';
 showRiberaPhase('home',true,true);
 sound.cue('bosc');
}
function pickCover(){
 if(riberaScene.hidden||riberaScene.dataset.phase!=='snail')return;
 showRiberaPhase('carry',true);
}
function riverCoords(e){
 const p=riverView.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 const q=p.matrixTransform(riverView.getScreenCTM().inverse());
 return [q.x,q.y];
}
function releaseCover(commit,p=null){
 if(!coverGesture)return;
 const g=coverGesture;coverGesture=null;
 try{if(coverHit.hasPointerCapture(g.id))coverHit.releasePointerCapture(g.id)}catch{}
 delete riberaScene.dataset.dragging;
 if(commit&&p&&distance(p,coverEnd)<102){completeCover();return;}
 coverAt(coverStart);
 if(!commit&&!riberaScene.hidden&&riberaScene.dataset.phase==='carry')showRiberaPhase('snail');
}
coverHit.addEventListener('pointerdown',e=>{
 if(e.button!==0||coverGesture||!['snail','carry'].includes(riberaScene.dataset.phase))return;
 e.preventDefault();pickCover();
 coverGesture={id:e.pointerId};
 coverHit.setPointerCapture(e.pointerId);
});
coverHit.addEventListener('pointermove',e=>{
 if(coverGesture?.id!==e.pointerId)return;
 const p=riverCoords(e);
 if(distance(p,coverStart)>16||riberaScene.dataset.dragging==='true'){
  riberaScene.dataset.dragging='true';coverAt([Math.max(120,Math.min(1480,p[0])),Math.max(105,Math.min(805,p[1]))]);
 }
});
coverHit.addEventListener('pointerup',e=>{if(coverGesture?.id===e.pointerId)releaseCover(true,riverCoords(e));});
for(const evt of ['pointercancel','lostpointercapture'])coverHit.addEventListener(evt,e=>{if(coverGesture?.id===e.pointerId)releaseCover(false);});
window.addEventListener('blur',()=>releaseCover(false));
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseCover(false)});
coverHit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();if(riberaScene.dataset.phase==='snail')pickCover();else if(riberaScene.dataset.phase==='carry')shadeHit.focus();}});
shadeHit.addEventListener('click',completeCover);
shadeHit.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();completeCover();}});
function riberaTap(){
 if(riberaScene.hidden)return;
 if(riberaScene.dataset.phase==='leaf'){showRiberaPhase('snail',true);return;}
 if(!['snail','home'].includes(riberaScene.dataset.phase))return;
 const actor=$('#riberaSnailActor');actor.classList.remove('hello');void actor.getBoundingClientRect();actor.classList.add('hello');
 if(state.riberaShelter){riberaScene.dataset.celebrate='false';$('#riberaStatus').textContent='HOLA, CARAGOL! EL TEU RACÓ TÉ OMBRA.';}
}
trailEnter.addEventListener('click',openRibera);$('#riberaBack').addEventListener('click',closeRibera);
for(const id of ['riberaLeafHit','riberaSnailHit']){
 const target=$('#'+id);target.addEventListener('click',riberaTap);
 target.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();riberaTap();}});
}

$('#lupaIcon').src=d.lensAsset;for(const id of ['mission','pondEnter','gardenEnter','nestEnter','crystalEnter'])$('#'+id).addEventListener('click',()=>acknowledgeMission(id),true);

try{const probe=production?'nostre-grans-expedicions-prova-storage':'mapa06-prova-storage';localStorage.setItem(probe,'1');localStorage.removeItem?.(probe);}catch{progressSaveFailed=true;storageStatus();}for(const path of [...Object.values(d.sceneArtFuture),...Object.values(d.emblems),d.lensAsset])originalAsset(path);$('#loading').hidden=true;$('#play').hidden=false;setMode('travel');refreshFrogMap();refreshGardenMap();map.dataset.ready='true';showHeroIntro();sound.init();hostMessage('ready');
})().catch(e=>{console.error(e);document.querySelector('#loading').textContent='NO PUC CARREGAR EL MAPA.'});
