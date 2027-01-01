'use strict';
(() => {
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', KEY='nostre-conill-cau-v1';
const q=new URLSearchParams(location.search), hosted=q.get('host')==='1'&&window.parent!==window&&/^[a-zA-Z0-9_-]{1,80}$/.test(q.get('s')||'');
const session=q.get('s')||'', reduced=matchMedia('(prefers-reduced-motion: reduce)');
const COLORS=['#69423c','#d84e71','#e8a43c','#7fa44e','#5386b9','#8d65b2','#ffffff','#24202b'];
const HATS=['cap','estrella','fulla','flor','llac','corona','bolet','lluna','papallona'];
const FOODS={hay:'FENC',carrot:'PASTANAGA',leaf:'FULLA VERDA',herbs:'HERBETES',berry:'MADUIXA',apple:'TROS DE POMA'};
const TOYS={ball:'PILOTA',wool:'CABDELL',wood:'JUGUETA DE FUSTA',drawing:'LA MEVA JUGUETA'};
const MOMENTS={trobat:'ENS HEM TROBAT!',caricia:'UNA CARÍCIA',fenc:'EL FENC',aigua:'UNA MICA D’AIGUA',dorm:'BONA NIT!',pilota:'JUGAM A PILOTA',papallona:'LA PAPALLONA',flor:'UNA FLOR PER A TU',dibuix:'LA MEVA JUGUETA',ball:'EL NOSTRE BALL',tunnel:'EL TÚNEL',foto:'EL MEU CONILL',cami:'EL CAMÍ DE BOTS'};
const PICS={negre:{seu:[349,458],ensuma:[428,327],dorm:[410,244],cap:[349,293]},blanc:{seu:[348,470],ensuma:[438,331],dorm:[415,246],cap:[348,300]}};
const SPOTS=[
 {id:'pillow',label:'COIXÍ',shape:'M258 666 Q470 613 729 680 Q771 805 697 876 Q476 947 258 876Z',cx:484,cy:789,r:150},
 {id:'hay',label:'CISTELL DE FENC',shape:'M0 733H232V1031H0Z',cx:109,cy:883,r:116},
 {id:'window',label:'FINESTRA',shape:'M475 88 A214 214 0 1 1 474.9 88Z',cx:476,cy:302,r:205},
 {id:'lamp',label:'FANALET',shape:'M647 402H759V568H647Z',cx:705,cy:485,r:83},
 {id:'basket',label:'CISTELL DE JUGUETES',shape:'M1386 406H1640V559H1386Z',cx:1514,cy:480,r:112},
 {id:'book',label:'EL NOSTRE ÀLBUM',shape:'M1642 481L1846 472L1849 571L1638 577Z',cx:1745,cy:525,r:103},
 {id:'box',label:'CAIXA',shape:'M2053 354H2346V550H2053Z',cx:2140,cy:466,r:89},
 {id:'tunnel',label:'TÚNEL',shape:'M1980 550L2398 550V827H1980Z',cx:2100,cy:688,r:104},
 {id:'bench',label:'DAVALL EL BANC',shape:'M1419 605H1802V754H1419Z',cx:1580,cy:687,r:115},
 {id:'water',label:'AIGUA',shape:'M1851 945Q2010 918 2197 955V1168H1851Z',cx:2025,cy:1055,r:132},
 {id:'jug',label:'GERRO D’AIGUA',shape:'M2187 841H2399V1057H2187Z',cx:2293,cy:947,r:100}
];
const HIDE={box:{clip:'boxclip',x:2080,y:402,w:126,h:135,delta:65,exit:[1780,960]},tunnel:{clip:'tunnelclip',x:2015,y:615,w:172,h:173,delta:91,exit:[1780,970]},pillow:{clip:'pillowclip',x:420,y:550,w:170,h:170,delta:75,exit:[780,1005]},bench:{clip:'benchclip',x:1530,y:620,w:150,h:142,delta:67,exit:[1510,960]}};
const SAFE={minX:165,maxX:2235,minY:890,maxY:1275};
const cleanName=v=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,20):'';
const validToy=v=>typeof v==='string'&&v.length<180000&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(v);
let stored,pendingSave;
function read(){
 let p={};
 try{
  const raw=localStorage.getItem(KEY),value=raw===null?{}:JSON.parse(raw);
  if(value&&typeof value==='object'&&!Array.isArray(value)&&(value.v==null||value.v===1)){
   p=value;stored=raw;
  }
 }catch{} // Si no podem llegir la partida, no la substituïm pels valors inicials.
 return {v:1,coat:p.coat==='blanc'?'blanc':'negre',name:cleanName(p.name),hat:HATS.includes(p.hat)?p.hat:'cap',visits:Number.isSafeInteger(p.visits)&&p.visits>=0&&p.visits<100000?p.visits:0,met:p.met===true,chosen:p.chosen===true,lastHide:Object.hasOwn(HIDE,p.lastHide)?p.lastHide:null,mem:Array.isArray(p.mem)?[...new Set(p.mem.filter(x=>Object.hasOwn(MOMENTS,x)))]:[],toy:validToy(p.toy)?p.toy:'',toyVisible:p.toyVisible!==false,photo:p.photo&&['blanc','negre'].includes(p.photo.coat)&&['seu','ensuma','dorm'].includes(p.photo.pose)?{coat:p.photo.coat,pose:p.photo.pose}:null};}
let prefs=read();
function saveError(text){
 const note=modal.open&&$('modal-body').querySelector('.modal-copy');
 if(note){
  note.dataset.warning='1';
  note.setAttribute('role','alert');
  note.textContent=text;
 }else{
  $('save-status').textContent=pendingSave?'NO HEM POGUT CONFIRMAR EL DESAMENT.':'NO S’HA POGUT DESAR EL CANVI';
  $('save-status').dataset.warning='1';
 }
 return false;
}
// Si la lectura de comprovació va fallar, reconeixem només l'escriptura exacta.
// No repetim l'escriptura ni substituïm els canvis d'una altra pestanya.
function checkSave(){
 const current=localStorage.getItem(KEY);
 if(pendingSave&&current===pendingSave.raw){
  const before=prefs;
  prefs=pendingSave.next;
  stored=current;
  if(prefs.toy!==before.toy||prefs.toyVisible!==before.toyVisible){
   S.toy=!!prefs.toy&&prefs.toyVisible;
   toyPos();
  }
  if(prefs.coat!==before.coat||prefs.hat!==before.hat){
   drawRabbit();
   if(S.mode!=='free')updatePeek();
   for(const a of modal.querySelectorAll('[data-coat]'))a.setAttribute('aria-pressed',String(a.dataset.coat===prefs.coat));
  }
 }
 pendingSave=null;
 return current;
}
// L'escena i els records només canvien després de comprovar el desament.
function save(changes){
 try{
  if(stored===undefined)return saveError('NO PODEM LLEGIR LES DADES DEL CAU. NO S’HA DESAT EL CANVI.');
  const current=checkSave(),next={...prefs,...changes};
  if(changes.mem)next.mem=[...new Set([...prefs.mem,...changes.mem])];
  const raw=JSON.stringify(next);
  if(current!==raw){
   if(current!==stored)return saveError('EL CAU HA CANVIAT. NO S’HA DESAT. DEMANA AJUDA A UN ADULT.');
   localStorage.setItem(KEY,raw);
   pendingSave={raw,next};
   if(localStorage.getItem(KEY)!==raw)return saveError('NO HEM POGUT CONFIRMAR EL DESAMENT.');
   pendingSave=null;
  }
  stored=raw;
  prefs=next;
 }catch(e){
  if(pendingSave)return saveError('NO HEM POGUT CONFIRMAR EL DESAMENT.');
  return saveError(e?.name==='QuotaExceededError'?'NO S’HA DESAT. FALTA ESPAI. DEMANA AJUDA A UN ADULT.':'NO S’HA POGUT DESAR EL CANVI. TORNA-HO A PROVAR.');
 }
 const status=$('save-status');
 if(status.dataset.warning){delete status.dataset.warning;status.textContent='✦ EL NOSTRE UNIVERS ✦'}
 return true;
}
function post(act){if(hosted)parent.postMessage({type:'nostre:conill:v1',session,act},location.origin)}
function memories(key){return prefs.mem.includes(key)?prefs.mem:[...prefs.mem,key]}
function remember(key){return prefs.mem.includes(key)||save({mem:memories(key)})}
function met(){
 if(!prefs.met||!prefs.mem.includes('trobat'))save({met:true,mem:memories('trobat')});
 if(!S.metSent){S.metSent=true;post('met')}
}
const world=$('room'),rabbit=$('rabbit'),modal=$('modal'),msg=$('message');
const S={mode:'free',spot:null,pose:'seu',x:1250,y:1120,face:1,night:false,weather:0,butterfly:0,ball:false,bx:1350,by:1180,toy:false,tx:1200,ty:1050,gift:false,gx:1350,gy:1100,kindness:0,given:false,moving:false,token:0,raf:0,disposed:false,pet:null,drag:null,modal:'',draftToy:null,ready:false,trail:null,wrong:0,metSent:false,petLast:0,guide:0,water:2,extra:null,ex:1320,ey:1150,hideGame:false,basketTab:'adorns',idleAt:performance.now(),idlePhase:0,idleSniff:false,cameraToken:0};
const set=(el,attrs)=>{for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
function svg(tag,attrs={},parent){const e=document.createElementNS(NS,tag);set(e,attrs);if(parent)parent.append(e);return e}
function show(el,yes,focus=false){el.setAttribute('visibility',yes?'visible':'hidden');if(focus)el.setAttribute('tabindex',yes?'0':'-1');}
function say(t){msg.textContent=t;S.idleAt=performance.now();updateGuide()}
function updateGuide(){const b=$('guide');if(!b)return;const hidden=S.mode==='hidden',peek=S.mode==='peek';b.hidden=!!S.trail;b.textContent=hidden?'👀 MIRA!':peek?'♡ VINE!':'✦ QUÈ FEIM?';b.setAttribute('aria-label',hidden?'Mostra una pista':peek?'Crida el conill':'Mostra una idea per jugar');}
function hello(){return prefs.name?`HOLA, ${prefs.name.toLocaleUpperCase('ca')}! VOLS JUGAR?`:'HOLA, CONILLET! VOLS JUGAR?'}
function pathArt(pose=S.pose,coat=prefs.coat){return `art/${coat}-${pose}.webp`}
function hatMarkup(hat){if(hat==='estrella')return '<path d="M0-38L11-13 39-12 18 7 24 35 0 21-24 35-18 7-39-12-11-13Z" fill="#f7cb65" stroke="#ad783d" stroke-width="3"/><path d="M0-30L4-12 18-9 5-3 0 15-6-3-18-9-4-12Z" fill="#fff1ae"/>';if(hat==='fulla')return '<path d="M-30 20Q-42-34 34-32Q37 19-30 20Z" fill="#8dab57" stroke="#526a36" stroke-width="3"/><path d="M-32 26Q-11 0 28-24" stroke="#e1e3a8" stroke-width="3" fill="none"/>';if(hat==='flor')return '<g fill="#f09ab9" stroke="#b86d95" stroke-width="2"><ellipse cy="-22" rx="14" ry="24"/><ellipse cx="22" rx="24" ry="14"/><ellipse cy="22" rx="14" ry="24"/><ellipse cx="-22" rx="24" ry="14"/><circle r="15" fill="#f5cb6d"/></g>';if(hat==='llac')return '<path d="M0 0Q-48-45-49-8Q-45 32 0 0Q48-45 49-8Q45 32 0 0Z" fill="#e791a6" stroke="#a45373" stroke-width="3"/><circle r="10" fill="#ffd5da"/>';if(hat==='corona')return '<path d="M-43-26L-25 4 0-33 25 4 43-26 31 25H-31Z" fill="#f0ca6c" stroke="#9f743a" stroke-width="3"/><circle cy="5" r="8" fill="#bd76bd"/>';if(hat==='bolet')return '<path d="M-42 9Q-38-37 0-38Q38-37 42 9Z" fill="#b95649" stroke="#843e37" stroke-width="3"/><ellipse cy="10" rx="42" ry="9" fill="#ead6b0"/><g fill="#fff0ce"><circle cx="-18" cy="-11" r="7"/><circle cx="9" cy="-24" r="6"/><circle cx="23" cy="-5" r="5"/></g>';if(hat==='lluna')return '<path d="M17-36A39 39 0 1 0 34 24A32 32 0 0 1 17-36Z" fill="#f8d57d" stroke="#b68a4b" stroke-width="3"/>';if(hat==='papallona')return '<path d="M0 0Q-38-43-43-5Q-40 24 0 10Q40 24 43-5Q38-43 0 0Z" fill="#bb9ad9" stroke="#775694" stroke-width="3"/><ellipse ry="15" rx="4" fill="#67503f"/>';return '<path d="M-23 0H23" stroke="#e9c995" stroke-width="4" stroke-linecap="round"/>'}
function drawRabbit(){
 const size=PICS[prefs.coat][S.pose];const h=S.pose==='seu'?425:S.pose==='ensuma'?250:181;const w=h*size[0]/size[1];
 set(rabbit,{transform:`translate(${S.x} ${S.y})`});set($('rabbit-direction'),{transform:`scale(${S.face} 1)`});
 set($('rabbit-img'),{href:pathArt(),x:-w/2,y:-h,width:w,height:h});set($('shadow'),{rx:w*.44,ry:Math.max(14,w*.06)});
 set($('pet-hit'),{x:-w/2-13,y:-h-9,width:w+26,height:h+20});
 const hat=$('hat-art');hat.innerHTML=S.pose==='seu'&&prefs.hat!=='cap'?hatMarkup(prefs.hat):'';
 set(hat,{transform:`translate(${w*.065} ${-h*.765}) scale(.64)`});
 rabbit.classList.toggle('breathing',S.pose==='dorm');rabbit.classList.toggle('idle',S.pose==='seu');show(rabbit,S.mode==='free',true);glints();
}
function clearEffects(){ $('floating').replaceChildren();$('hint-layer').replaceChildren();$('effects').replaceChildren();rabbit.classList.remove('petting','nibbling','curious');show($('ripples'),false);show($('pour'),false);show($('hay-art'),false);$('hay-art').style.opacity='1'}
const timeouts=new Set();function later(fn,ms){const id=setTimeout(()=>{timeouts.delete(id);if(!S.disposed)fn()},ms);timeouts.add(id);return id}
function cancelMove(){S.token++;if(S.raf)cancelAnimationFrame(S.raf);S.raf=0;S.moving=false;$('hop').removeAttribute('transform');}
function cancelActions(){aturaCerca();stopPass();if(S.idleSniff){S.idleSniff=false;S.pose='seu';drawRabbit()}cancelMove();for(const t of timeouts)clearTimeout(t);timeouts.clear();clearEffects();}
function transformPoint(e){const p=world.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=world.getScreenCTM();return m?p.matrixTransform(m.inverse()):{x:1250,y:1100}}
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function safe(x,y,kind='rabbit'){
 const margin=kind==='rabbit'?165:kind==='drawing'?92:65;
 x=clamp(x,margin,2400-margin);y=clamp(y,kind==='rabbit'?890:820,kind==='rabbit'?1275:1270);
 // The painted furniture is solid; foreground is continuous, including the rug.
 if(x<740&&y<970)y=970;if(x<245&&y<1100)y=1100;
 if(x>1800&&y<1205){if(x<2220&&y>920)y=1210;else if(x>=2220)y=1220;else x=1800;}
 return [x,y];
}
function setPos(x,y){S.x=x;S.y=y;set(rabbit,{transform:`translate(${x} ${y})`})}
function pathMove(points,after=()=>{},style='hop'){
 cancelMove();const token=S.token;S.moving=true;S.pose='seu';drawRabbit();let idx=0;
 function next(){if(token!==S.token||S.disposed)return;if(idx>=points.length){S.moving=false;S.raf=0;$('hop').removeAttribute('transform');drawRabbit();after();return}
  const [tx,ty]=points[idx++],sx=S.x,sy=S.y,dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);if(Math.abs(dx)>10)S.face=dx>0?-1:1;drawRabbit();
  if(reduced.matches||d<5){setPos(tx,ty);next();return}const duration=clamp(d*1.35,320,1250),start=performance.now();
  function tick(now){if(token!==S.token||S.disposed)return;const t=clamp((now-start)/duration,0,1),e=t*t*(3-2*t);setPos(sx+dx*e,sy+dy*e);const hops=Math.max(1,Math.ceil(d/170)),lift=style==='hop'?Math.abs(Math.sin(t*Math.PI*hops))*32:0;set($('hop'),{transform:`translate(0 ${-lift})`});if(t<1)S.raf=requestAnimationFrame(tick);else next()}
  S.raf=requestAnimationFrame(tick);
 }
 next();
}
function goto(x,y,after){let p=[];if(S.y<940||S.x<750||S.x>1840)p.push([S.x>1840?Math.min(S.x,2225):clamp(S.x,280,1760),S.x>1840?1230:1010]);if(x>1840&&y>=1200)p.push([Math.min(1775,x),1230]);else if(y<940||x<750||x>1840)p.push([clamp(x,300,1760),1010]);p.push([x,y]);pathMove(p,after)}
function spark(x,y,type='heart',n=5){for(let i=0;i<n;i++){const g=svg('g',{transform:`translate(${x+(i-(n-1)/2)*41} ${y+Math.abs(i-(n-1)/2)*13})`},$('floating'));svg('path',{class:type==='heart'?'heart':'starfx',d:type==='heart'?'M0 11Q-29-8-16-21Q-5-31 0-17Q5-31 16-21Q29-8 0 11Z':'M0-23L6-7 23 0 6 7 0 23-6 7-23 0-6-7Z'},g);later(()=>g.remove(),reduced.matches?850:1450)}}
function noteKindness(){S.kindness++;if(S.kindness>=4&&!S.given&&!S.gift&&S.mode==='free'){S.given=true;S.gift=true;S.gx=clamp(S.x+(S.x>1350?-210:210),900,1700);S.gy=clamp(S.y+55,1030,1200);set($('gift'),{transform:`translate(${S.gx} ${S.gy})`});show($('gift'),true,true);spark(S.gx,S.gy-65,'star',3);}}
function revealFree(){if(S.mode==='free')return;let ex=HIDE[S.spot]?.exit||[1250,1120];S.mode='free';S.hideGame=false;S.pose='seu';S.x=ex[0];S.y=ex[1];S.face=1;show($('peek-layer'),false);drawRabbit();met()}
function makeFree(){endTrail();cancelActions();revealFree();S.pose='seu';drawRabbit()}
function pet(){if(S.mode!=='free')return;endTrail();cancelActions();if(S.pose==='dorm'){S.pose='seu';drawRabbit();say('BON DIA, CONILLET!')}else{S.pose='seu';drawRabbit();say(['LI AGRADEN LES CARÍCIES!','QUINA MIMADA MÉS BONA!','T’ESTIMA MOLT!'][Math.floor(S.kindness/3)%3])}rabbit.classList.add('petting');later(()=>rabbit.classList.remove('petting'),700);spark(S.x,S.y-230);met();remember('caricia');noteKindness()}
function come(x=1250,y=1110){makeFree();met();const [tx,ty]=safe(x,y);say('VINE, CONILLET!');goto(tx,ty,()=>{say(hello());spark(S.x,S.y-245,'star',3);noteKindness()})}
function glints(){for(const el of $('spots').querySelectorAll('[data-do]')){const m=el.querySelector('.quiet-glint');if(m)m.setAttribute('visibility',S.mode==='hidden'?(Object.hasOwn(HIDE,el.dataset.do)?'visible':'hidden'):S.mode==='peek'?(el.dataset.do===S.spot?'visible':'hidden'):'visible')}}
function updatePeek(){const p=HIDE[S.spot];if(!p)return;show($('peek-layer'),true);set($('peek-clip'),{'clip-path':`url(#${p.clip})`});set($('peek-art'),{href:pathArt('cap'),x:p.x,y:p.y+(S.mode==='hidden'?p.delta:0),width:p.w,height:p.h});show(rabbit,false,true);glints();}
function startHide(initial=false){endTrail();cancelActions();S.wrong=0;const keys=Object.keys(HIDE).filter(x=>x!==prefs.lastHide);S.spot=initial&&prefs.visits===1?'box':keys[Math.floor(Math.random()*keys.length)];save({lastHide:S.spot});S.mode='hidden';S.hideGame=true;S.pose='seu';updatePeek();say('ON S’HA FICAT? CERCA LES ORELLES!');$('hint-layer').replaceChildren()}
function find(id){if(S.mode!=='hidden')return false;if(!HIDE[id])return false;if(id!==S.spot){const p=SPOTS.find(x=>x.id===id);spark(p.cx,p.cy,'star',2);S.wrong++;say('NO HI ÉS! PROVA UN ALTRE RACÓ.');if(S.wrong>=2)hint();return true}S.mode='peek';updatePeek();met();spark(SPOTS.find(x=>x.id===id).cx,SPOTS.find(x=>x.id===id).cy-25,'star',5);say('T’HE TROBAT! TOCA’M I SORTIRÉ!');$('guide').focus({preventScroll:true});return true}
function sleep(){makeFree();say('ANAM A DESCANSAR?');goto(491,831,()=>{S.pose='dorm';S.face=1;drawRabbit();remember('dorm');say('BONA NIT, CONILLET. TOCA’L PER DESPERTAR-LO.');const z=svg('text',{x:S.x+76,y:S.y-115,class:'sleepfx'},$('floating'));z.textContent='Z z';});}
function foodMarkup(type){
 if(type==='hay'||type==='herbs'){let out='';for(let i=0;i<20;i++){const x=-40+(i*19)%72,y=-4+(i*11)%24,dx=10+(i*23)%40,dy=-8-(i*9)%25;out+=`<path d="M${x} ${y}q${dx*.5} ${dy*.25} ${dx} ${dy}" stroke="${(type==='hay'?['#80652e','#b08c43','#e4c16e']:['#568448','#88a75b','#b2c47a'])[i%3]}" stroke-width="5" fill="none" stroke-linecap="round"/>`}return out}
 if(type==='carrot')return '<g transform="rotate(-35)"><path d="M-16-9Q0-17 16-9L3 55Q0 65-4 55Z" fill="#e59243" stroke="#9d653a" stroke-width="2"/><path d="M0-8Q-28-39-22-47Q0-35 0-8Q3-50 13-54Q24-35 0-8Q38-40 40-23Q20-13 0-8Z" fill="#66914d"/><path d="M-12 8l12 2M0 24l9 1" stroke="#bb7135" stroke-width="2"/></g>';
 if(type==='leaf')return '<path d="M-34 25Q-57-12-25-37Q0-58 39-35Q55 5 15 35Z" fill="#8ab565" stroke="#4d7b42" stroke-width="3"/><path d="M-32 31L31-30M-9 10L-30-10M7-5L30 1" stroke="#dbe7ae" stroke-width="3" fill="none"/>';
 if(type==='berry')return '<path d="M-32-14Q-39-38 0-31Q39-38 32-14Q26 10 0 35Q-26 10-32-14Z" fill="#c94f59" stroke="#913b44" stroke-width="3"/><path d="M0-27L-28-44-11-43 0-52 11-43 28-44Z" fill="#68904e"/><g fill="#fbe3a2"><circle cx="-15" cy="-7" r="3"/><circle cx="14" cy="-8" r="3"/><circle cy="12" r="3"/></g>';
 return '<path d="M-38 12Q-39-19 0-33Q39-19 38 12Q0 39-38 12Z" fill="#f4dda9" stroke="#c05c4b" stroke-width="7"/><path d="M-10-2Q0-12 10-2" stroke="#795440" stroke-width="3" fill="none"/>';
}
function toyMarkup(kind){if(kind==='wool')return '<circle r="46" fill="#b78ac8" stroke="#795189" stroke-width="4"/><path d="M-39-20Q5-40 36 25M-43 7Q5-20 37 31M-29-33Q-4 9 23 37M-34 26Q3 37 34 10M32 36Q59 51 50 62" stroke="#ead1ed" stroke-width="6" fill="none" stroke-linecap="round"/>';if(kind==='wood')return '<path d="M-41 24L-41-22 0-43 42-22 42 25 0 45Z" fill="#c99258" stroke="#865533" stroke-width="4"/><path d="M-41-22L0 0 42-22M0 0V45" stroke="#f3cd8d" stroke-width="4" fill="none"/><path d="M-21 6l12 7m22 3l14-7" stroke="#95613b" stroke-width="3"/>';return '<circle r="45" fill="#ad7fba" stroke="#795189" stroke-width="3"/><path d="M-40-14Q0 24 40-14M-23-37Q0 0-23 37" fill="none" stroke="#f6d29a" stroke-width="7"/>'}
function noseOffset(){const black=prefs.coat==='negre';return [(black?75-428/2:75-438/2)*250/(black?327:331),(black?307-327:312-331)*250/(black?327:331)]}
function feed(type='hay'){if(!Object.hasOwn(FOODS,type))return;makeFree();met();const [nx,ny]=noseOffset(),foodX=type==='hay'?315:1120,foodY=type==='hay'?1074:1110;const g=$('hay-art');g.innerHTML=`<g transform="translate(${foodX-28} ${foodY}) scale(.95)"><ellipse rx="35" ry="8" fill="#5b3b24" opacity=".18"/>${foodMarkup(type)}</g>`;show(g,true);say(type==='hay'?'POSAM UN POC DE FENC DAMUNT L’ESTORA!':`UNA MICA DE ${FOODS[type]}!`);goto(foodX-nx,foodY-ny,()=>{S.pose='ensuma';S.face=1;drawRabbit();rabbit.classList.add('nibbling');remember('fenc');noteKindness();say('NYAM, NYAM!');later(()=>g.style.opacity='.55',1050);later(()=>g.style.opacity='.2',1950);later(()=>{show(g,false);g.style.opacity='1';rabbit.classList.remove('nibbling');S.pose='seu';drawRabbit();say('MOLTES GRÀCIES!')},2900)})}
function renderWater(){set($('empty-water'),{opacity:S.water===2?0:1});set($('half-water'),{opacity:S.water===1?1:0});$('water-level').dataset.level=String(S.water)}
function water(){if(!S.water){cancelActions();say('OMPLIM EL BOL D’AIGUA?');const p=SPOTS.find(x=>x.id==='jug');svg('circle',{cx:p.cx,cy:p.cy,r:p.r,class:'hint-ring'},$('hint-layer'));return}makeFree();met();say('UNA MICA D’AIGUA!');const [nx,ny]=noseOffset();goto(1928+nx,1030-ny,()=>{S.pose='ensuma';S.face=-1;drawRabbit();show($('ripples'),true);rabbit.classList.add('nibbling');remember('aigua');noteKindness();say('GLUP, GLUP!');later(()=>{S.water=Math.max(0,S.water-1);renderWater();show($('ripples'),false);rabbit.classList.remove('nibbling');S.pose='seu';drawRabbit();say(S.water?'QUE BONA!':'EL BOL ÉS BUIT. OMPLIM-LO AMB EL GERRO?')},2700)})}
function refill(){if(S.water===2){say('EL BOL JA ÉS PLE!');return}cancelActions();say('OMPLIM EL BOL!');show($('ripples'),true);if(S.water===0)later(()=>{S.water=1;renderWater()},350);later(()=>{S.water=2;renderWater()},760);later(()=>{show($('ripples'),false);say('JA TENIM AIGUA FRESCA!')},1120)}
function shelter(id){makeFree();say(id==='tunnel'?'A VEURE QUÈ HI HA DINS EL TÚNEL!':id==='box'?'ANAM A LA CAIXA!':'DAVALL EL BANC S’HI ESTÀ BEN BÉ!');goto(...HIDE[id].exit,()=>{if(id==='tunnel')remember('tunnel');S.mode='peek';S.hideGame=false;S.spot=id;updatePeek();say('SOM AQUÍ! TOCA’M PER SORTIR.');spark(SPOTS.find(x=>x.id===id).cx,SPOTS.find(x=>x.id===id).cy,'star',3)})}
function tunnel(){shelter('tunnel')}
function lamp(){S.night=!S.night;$('dark').setAttribute('opacity',S.night?'.76':'0');$('lamplight').setAttribute('opacity',S.night?'0':'.55');say(S.night?'QUINA CALMETA… ENCÉN EL FANALET QUAN VULGUIS.':'JA TENIM LLUM!')}
function rainInit(){const g=$('rain');for(let i=0;i<22;i++){let x=280+(i*83)%410,y=80+(i*67)%445;const a=svg('path',{d:`M${x} ${y}l-16 42`,class:'rain-drop'},g);a.style.animationDelay=`-${(i%9)*.13}s`}}
const flyPoints=[[490,275],[405,220],[550,350],[480,185],[420,370]];
function butterflyMove(){if(S.trail)endTrail();S.butterfly=(S.butterfly+1)%flyPoints.length;const [x,y]=flyPoints[S.butterfly];set($('butterfly'),{transform:`translate(${x} ${y}) scale(.68)`});remember('papallona');say('MIRA, HA VOLAT!');spark(x,y,'star',2);if(S.mode==='free'){cancelActions();spark(x,y,'star',2);S.pose='seu';drawRabbit();goto(775,970,()=>{S.face=1;drawRabbit();say('MIRA LA PAPALLONA!')})}}
function windowAct(){S.weather=(S.weather+1)%3;show($('butterfly'),S.weather===1,true);show($('rain'),S.weather===2);if(S.weather===1){const [x,y]=flyPoints[0];S.butterfly=0;set($('butterfly'),{transform:`translate(${x} ${y}) scale(.68)`});say('OH, UNA PAPALLONA! TOCA-LA!')}else say(S.weather===2?'PLOU DEFORA. QUE BÉ QUE S’ESTÀ AQUÍ!':'HA SORTIT EL SOL!')}
function toyPos(){document.querySelector('[data-cmd=ball]').setAttribute('aria-pressed',String(S.ball));set($('ball'),{transform:`translate(${S.bx} ${S.by})`});set($('drawing-toy'),{transform:`translate(${S.tx} ${S.ty})`});show($('ball'),S.ball&&!S.trail,true);show($('drawing-toy'),S.toy&&!!prefs.toy&&!S.trail,true);set($('extra-toy'),{transform:`translate(${S.ex} ${S.ey})`});show($('extra-toy'),!!S.extra&&!S.trail,true);$('extra-art').innerHTML=S.extra?toyMarkup(S.extra):'';if(prefs.toy)$('toy-img').setAttribute('href',prefs.toy)}
function ballToggle(){endTrail();if(S.ball){cancelActions();S.ball=false;toyPos();say('GUARDAM LA PILOTA.');return}S.ball=true;S.bx=1400;S.by=1160;toyPos();makeFree();say('EMPENY LA PILOTA AMB EL DIT O EL LLAPIS!')}
// The head and ears are cut from the same seated pose. All coordinates
// below are native pixels. The paws, haunches and contact shadow stay put.
function nodRig(){
 const white=prefs.coat==='blanc', [w,h]=PICS[prefs.coat].seu, z=425/h;
 const [nx,ny]=white?[64,220]:[60,213], [ex,ey]=white?[161,158]:[158,146];
 const chin=white?'M0 246L78 269Q152 307 212 243L340 232':
                       'M0 238L86 261Q159 288 211 230L340 224';
 const brow=white?'M0 105L112 130Q163 133 207 173L311 164':
                       'M0 106L113 124Q157 120 204 169L312 159';
 const body=white?'M0 294L85 287C160 287 185 243 236 251L350 234':
                       'M0 285L85 277C160 279 185 231 236 239L350 226';
 const root=$('rabbit-pose'), img=$('rabbit-img'), hat=$('hat-art'), initial=hat.getAttribute('transform');
 const defs=svg('defs',{},root), basis='translate('+(-w*z/2)+' -425) scale('+z+')';
 function clip(id,d,transform){
  const mask=svg('clipPath',{id,clipPathUnits:'userSpaceOnUse'},defs);
  svg('path',{d,transform},mask);
  return 'url(#'+id+')';
 }
 const neck=svg('g',{transform:basis,'pointer-events':'none'},root);
 const head=svg('g',{},neck);
 const ears=svg('g',{},head);
 const art={href:pathArt(),width:w,height:h};
 svg('image',{...art,'clip-path':clip('pilota-orelles',white?'M109 0V132Q147 164 202 177L315 159V0Z':'M112 0V122Q159 152 200 166L302 147V0Z','')},ears);
 svg('image',{...art,'clip-path':clip('pilota-cap',chin+'V0H0Z '+brow+'V0H0Z','')},head);
 defs.lastChild.firstChild.setAttribute('clip-rule','evenodd');
 img.setAttribute('clip-path',clip('pilota-cos',body+'V480H0Z',basis));
 root.append(hat);
 const u=(nx-w/2)*z, v=(ny-h)*z;
 return {
  pose(f,turn,lag){
   const x=u+f*(turn.x-u), y=v+f*(turn.y-v), angle=turn.angle*f;
   const m='translate('+(x/z+w/2)+' '+(y/z+h)+') rotate('+angle+') translate('+(-nx)+' '+(-ny)+')';
   head.setAttribute('transform',m);
   ears.setAttribute('transform','rotate('+(-angle*.59+lag)+' '+ex+' '+ey+')');
   if(hat.childElementCount)hat.setAttribute('transform',basis+' '+m+' translate('+(w*.565)+' '+(h*.235)+') scale('+.64/z+')');
  },
  clear(){img.removeAttribute('clip-path');defs.remove();neck.remove();hat.setAttribute('transform',initial)}
 };
}
let pass=null;
function stopPass(catchBall=false){
 if(!pass)return;
 const p=pass;pass=null;
 cancelAnimationFrame(p.raf);p.rig?.clear();
 if(catchBall)[S.bx,S.by]=[p.x,p.y];
 set($('ball'),{transform:'translate('+S.bx+' '+S.by+')'});
}
function ballChase(x0=S.bx,y0=S.by){
 if(!S.ball)return;
 makeFree();met();
 const x=S.bx,y=S.by, [tx,ty]=safe(x+(x>1200?-155:155),y+45);
 const [bx,by]=safe(x+(x>tx?120:-120),y-22,'ball');
 function deliver(){
  [S.bx,S.by]=[bx,by];toyPos();
  remember('pilota');noteKindness();say('ARA TE TOCA A TU!');
 }
 say('VA, CONILLET!');
 if(reduced.matches){goto(tx,ty,()=>{S.face=x>S.x?-1:1;drawRabbit();deliver();spark(bx,by-30,'star',3)});return}
 const b=$('ball'), seam=b.querySelector('path'), rad=180/(52*Math.PI);
 const p=pass={x:x0,y:y0,raf:0,arrival:0,done:false,rig:null};
 const start=performance.now(), roll=Math.min(206,Math.hypot(x0-x,y0-y)*1.8);
 const retreat=Math.abs(tx-S.x)<=205&&S.x>750&&S.x<1800&&S.y>=940&&tx<=1800&&tx>=750&&ty>=940;
 const face=x>tx?-1:1, offset=face*(x-tx), drop=y-ty;
 const turn={x:clamp(offset+29,-141,-93),y:clamp(drop-43,-235,-62),angle:clamp(-(drop+226)*.232,-42,0)};
 const canNod=offset<-123&&offset>-189&&drop>=-182&&drop<20;
 const angle0=Number(seam.dataset.roll||0);
 const ease=t=>t*t*(3-2*t);
 function move(a,c){
  p.x=a;p.y=c;
  const angle=angle0+(a-x0)*rad;
  set(b,{transform:'translate('+a+' '+c+')'});
  set(seam,{transform:'rotate('+angle+')'});seam.dataset.roll=String(angle%360);
 }
 function frame(now){
  if(pass!==p||S.disposed)return;
  const skip=reduced.matches, t=skip||!roll?1:clamp((now-start)/roll,0,1);
  if(t<1){const left=(1-t)**2;move(x+(x0-x)*left,y+(y0-y)*left)}
  else if(!p.arrival){move(x,y);p.raf=0;return}
  else {
   const ms=skip?1000:Math.max(0,now-Math.max(start+roll,p.arrival));
   const hit=canNod?218:0;
   if(canNod&&ms<560){
    p.rig??=nodRig();
    const f=ms<58?-.045*ease(ms/58):ms<hit?-.045+1.045*ease((ms-58)/160):
     ms<270?1+.07*ease((ms-hit)/52):ms<495?1.07-1.09*ease((ms-270)/225):-.02+.02*ease((ms-495)/65);
    p.rig.pose(f,turn,Math.sin(ms*Math.PI/140)*Math.min(1,ms/90,(560-ms)/150)*6);
   }else if(p.rig){p.rig.clear();p.rig=null}
   if(ms>=hit&&!p.done){p.done=true;deliver()}
   const r=clamp((ms-hit-(canNod?34:0))/374,0,1),dist=1-(1-r)**2;
   move(x+(bx-x)*dist,y+(by-y)*dist);
   if(r===1){stopPass();spark(bx,by-30,'star',3);return}
  }
  p.raf=requestAnimationFrame(frame);
 }
 move(x0,y0);
 p.raf=requestAnimationFrame(frame);
 goto(tx,ty,()=>{
  if(pass!==p)return;
  S.face=face;drawRabbit();p.arrival=performance.now();
  if(!p.raf)p.raf=requestAnimationFrame(frame);
 });
 if(retreat&&S.face!==face){S.face=face;set($('rabbit-direction'),{transform:'scale('+face+' 1)'})}
}

// La nina amaga la seva jugueta. La pista només dura durant aquest joc.
const caus = {
 bench:{x:1548,y:720,rx:207,ry:100,feet:[1390,920],landing:[1285,985]},
 tunnel:{x:2062,y:775,rx:215,ry:135,feet:[1770,960],landing:[1625,945]},
 box:{x:2104,y:522,rx:191,ry:108,feet:[1770,960],landing:[1610,950]}
};
let cerca=null;
let darrerCau=null; // Només per a aquesta visita. El primer amagatall és el que recorda.
const pistes=svg('g',{'pointer-events':'none'});
world.insertBefore(pistes,$('peek-layer'));
function marcaCaus(id){
 pistes.replaceChildren();
 for(const [key,c] of Object.entries(caus)){
  const triat=id===key;
  svg('ellipse',{cx:c.x+26,cy:c.y-46,rx:key==='bench'?138:78,ry:65,
   fill:'#ffe888','fill-opacity':triat?.32:.065,stroke:triat?'#fffbd9':'#ffdb93',
   'stroke-width':triat?8:5,'stroke-dasharray':triat?'none':'13 14'},pistes);
 }
}
function cauProp(x,y){
 let dist=1,tria=null;
 for(const [key,c] of Object.entries(caus)){
  const spot=SPOTS.find(p=>p.id===key);
  const d=Math.hypot((x-spot.cx)/c.rx,(y-spot.cy)/c.ry);
  if(d<dist){dist=d;tria=key}
 }
 return tria;
}
function mouJugueta(x,y,scale=1,angle=0){
 S.tx=x;S.ty=y;
 set($('drawing-toy'),{transform:'translate('+x+' '+y+') scale('+scale+') rotate('+angle+')'});
}
function animaCerca(ms,pinta,fi){
 const joc=cerca,inici=performance.now();
 function pas(ara){
  if(!joc||joc!==cerca)return;
  const t=reduced.matches?1:clamp((ara-inici)/ms,0,1);
  pinta(t);
  if(t<1)joc.raf=requestAnimationFrame(pas);
  else{joc.raf=0;fi()}
 }
 pas(inici);
}
function aturaCerca(){
 pistes.replaceChildren();
 if(!cerca)return;
 const joc=cerca;cerca=null;
 cancelAnimationFrame(joc.raf);
 $('drawing-toy').querySelector('.hit').removeAttribute('transform');
 show($('peek-layer'),false);
 $('peek-art').removeAttribute('transform');
 $('drawing-toy').firstElementChild.style.opacity='';
 [S.tx,S.ty]=caus[joc.lloc].landing;toyPos();
 S.pose='seu';drawRabbit();
}
function cercaJugueta(lloc,primera=lloc){
 makeFree();met();
 const c=caus[lloc];
 cerca={lloc,raf:0};
 $('drawing-toy').firstElementChild.style.opacity='0';
 mouJugueta(c.x,c.y,.67,-13);
 $('drawing-toy').querySelector('.hit').setAttribute('transform','scale(1.35 1.55)');
 S.face=S.x<caus[primera].feet[0]?-1:1;drawRabbit();
 rabbit.classList.add('curious');
 say('ON ÉS LA MEVA JUGUETA?');
 later(()=>visitaCau(primera),600);
}
function visitaCau(id){
 const c=caus[id],h=HIDE[id];
 rabbit.classList.remove('curious');
 goto(...c.feet,()=>{
  S.face=-1;S.pose='ensuma';drawRabbit();rabbit.classList.add('nibbling');
  later(()=>{
   rabbit.classList.remove('nibbling');
   show(rabbit,false,true);show($('peek-layer'),true);
   set($('peek-clip'),{'clip-path':'url(#'+h.clip+')'});
   const cap=$('peek-art');
   set(cap,{href:pathArt('cap'),x:h.x,y:h.y,width:h.w,height:h.h});
   animaCerca(470,t=>cap.setAttribute('y',h.y+h.delta*(1-t)**2),()=>{
    if(cerca.lloc!==id){
     say('UI! ERA AQUÍ…');
     animaCerca(1290,t=>{
      const angle=13*Math.sin(2*Math.PI*t);
      cap.setAttribute('transform','rotate('+angle+' '+(h.x+h.w/2)+' '+(h.y+h.h)+')');
     },()=>{
      cap.removeAttribute('transform');
      show($('peek-layer'),false);S.pose='seu';S.face=cerca.lloc==='bench'?1:-1;drawRabbit();
      rabbit.classList.add('curious');
      later(()=>visitaCau(cerca.lloc),640);
     });
    }else{
     // La punta del dibuix surt un poc abans de la resta.
     animaCerca(480,u=>mouJugueta(c.x-18*u,c.y+11*u,.67,-13+12*Math.sin(u*Math.PI)),()=>treuJugueta(c));
    }
   });
  },450);
 });
}
function treuJugueta(c){
 const [x,y]=c.landing;
 const cap=$('peek-art');
 const impuls=+cap.getAttribute('y');
 const [dx,dy]=noseOffset();
 const nas=x-dx+35;
 say('L’HE TROBADA!');
 // El cap empeny el dibuix pel caire. El conill l’espera a baix.
 animaCerca(870,t=>{
  cap.setAttribute('y',impuls+18*Math.sin(Math.PI*Math.min(1,t*4))+104*t*t);
  mouJugueta(c.x-18+(x-c.x+18)*t,c.y+11+(y-c.y-11)*t*t-34*Math.sin(t*Math.PI),.67+.33*t,27*t-13);
  if(t>.57){
   show($('peek-layer'),false);
   if(S.pose!=='seu'){S.face=1;S.pose='seu';drawRabbit()}
   const sortida=(t-.57)/.43;
   setPos(c.feet[0]+(nas-c.feet[0])*sortida,c.feet[1]+(y-dy-c.feet[1])*sortida);
   $('hop').setAttribute('transform','translate(0 '+(-40*Math.sin(Math.PI*sortida))+')');
  }
 },()=>{
  $('hop').removeAttribute('transform');
  $('drawing-toy').querySelector('.hit').removeAttribute('transform');
  $('drawing-toy').firstElementChild.style.opacity='';
  S.face=1;S.pose='ensuma';setPos(nas,y-dy);drawRabbit();
  rabbit.classList.add('nibbling');
  later(()=>{
   rabbit.classList.remove('nibbling');
   animaCerca(820,t=>{
    const u=1-(1-t)**2;
    setPos(nas-31*Math.sin(Math.PI*Math.min(1,t*2)),y-dy);
    mouJugueta(x-325*u,y+154*u-78*Math.abs(Math.sin(t*2*Math.PI))*(1-t),1,14*(1-u)-25*Math.sin(t*Math.PI));
   },()=>{
    darrerCau=cerca.lloc;cerca=null;S.pose='seu';S.face=1;drawRabbit();
    spark(x-325,y+46,'heart',2);say('ON L’AMAGARÀS ARA?');
   });
  },580);
 });
}

function toyInspect(kind='drawing'){if(kind==='drawing'&&!S.toy||kind==='extra'&&!S.extra)return;makeFree();met();const [x,y]=kind==='extra'?[S.ex,S.ey]:[S.tx,S.ty];const [nx,ny]=noseOffset();const direction=x>1200?-1:1;const [tx,ty]=safe(x-nx*direction,y-ny+12);goto(tx,ty,()=>{S.pose='ensuma';S.face=direction;drawRabbit();if(kind==='drawing')remember('dibuix');noteKindness();say(kind==='drawing'?'AMAGA-LA A LA CAIXA, AL TÚNEL O DAVALL EL BANC!':'QUINA JUGUETA MÉS GUAPA!');spark(x,y-90);later(()=>{S.pose='seu';drawRabbit()},1800)})}
function dance(){makeFree();met();say('UN, DOS, TRES… BOT!');const x=clamp(S.x,1040,1510),y=clamp(S.y,1020,1160);goto(x,y,()=>pathMove([[x-110,y],[x+110,y],[x,y-75],[x,y],[x+135,y-45],[x-135,y-45],[x,y+65],[x,y]],()=>{remember('ball');noteKindness();spark(x,y-240,'star',6);say('VISCA! HEM BALLAT JUNTS!')}))}
function gift(){if(!S.gift||S.trail)return;if(!remember('flor')){say('NO S’HA DESAT LA FLOR. TORNA-LA A TOCAR.');return}S.gift=false;show($('gift'),false,true);spark(S.gx,S.gy-50);say('UNA FLOR PER A TU! LA POTS VEURE A L’ÀLBUM.')}
const IDEAS=[['rabbit','FES-LI UNA CARÍCIA!'],['hay','TOCA EL FENC. NYAM, NYAM!'],['water','TOCA EL BOL D’AIGUA!'],['tunnel','TOCA EL TÚNEL!'],['pillow','TOCA EL COIXÍ PER DESCANSAR.'],['basket','OBRI EL CISTELL DE LES SORPRESES!'],['window','MIRA PER LA FINESTRA!'],['book','OBRI EL NOSTRE ÀLBUM!']];
let hintSerial=0;
function hint(){const layer=$('hint-layer');layer.replaceChildren();let p;const token=++hintSerial;
 if(S.trail){say('TRIA UNA PETJADA QUE ENCARA BRILLA!');return}
 if(S.mode==='hidden'){p=SPOTS.find(z=>z.id===S.spot);say('MIRA BÉ AQUEST RACÓ!')}
 else if(S.mode==='peek'){p=SPOTS.find(z=>z.id===S.spot);say('TOCA’M I SORTIRÉ!')}
 else{const [id,label]=IDEAS[S.guide++%IDEAS.length];p=id==='rabbit'?{cx:S.x,cy:S.y-140,r:150}:SPOTS.find(z=>z.id===(id==='water'&&!S.water?'jug':id));say(id==='water'&&!S.water?'OMPLIM EL BOL AMB EL GERRO?':label)}
 svg('circle',{cx:p.cx,cy:p.cy,r:p.r,class:'hint-ring'},layer);later(()=>{if(token===hintSerial)layer.replaceChildren()},4200)}
// A child chooses three different footprints; the rabbit follows each one.
// No timer, score, sequence penalty, or mandatory reading.
const TRAIL_POINTS=[[925,1100],[1330,1190],[1670,1030]];
function resetGestures(){pistes.replaceChildren();const p=S.pet,d=S.drag;S.pet=null;S.drag=null;if(p&&rabbit.hasPointerCapture(p.id))rabbit.releasePointerCapture(p.id);if(d){const el=$(d.kind==='ball'?'ball':d.kind==='extra'?'extra-toy':'drawing-toy');if(el.hasPointerCapture(d.id))el.releasePointerCapture(d.id);if(d.kind==='ball')[S.bx,S.by]=d.old;else if(d.kind==='extra')[S.ex,S.ey]=d.old;else [S.tx,S.ty]=d.old;toyPos()}}
function endTrail(){if(!S.trail)return;S.trail=null;cancelActions();$('trail-layer').replaceChildren();$('trail-layer').setAttribute('visibility','hidden');$('trail-btn').setAttribute('aria-pressed','false');toyPos();show($('gift'),S.gift,true);updateGuide()}
function startTrail(){if(S.trail){endTrail();say(hello());return}makeFree();met();S.trail={done:new Set(),busy:false};toyPos();show($('gift'),false,true);$('trail-btn').setAttribute('aria-pressed','true');set($('trail-layer'),{visibility:'visible'});renderTrail();say('TOCA UNA PETJADA! EL CONILL HI FARÀ UN BOT.');}
function renderTrail(){const layer=$('trail-layer');layer.replaceChildren();if(!S.trail)return;TRAIL_POINTS.forEach(([x,y],i)=>{const done=S.trail.done.has(i);const g=svg('g',{transform:`translate(${x} ${y})`,'data-trail':i,role:'button',tabindex:done||S.trail.busy?'-1':'0','aria-label':done?'Petjada visitada':`Petjada ${i+1}`,'aria-disabled':String(done||S.trail.busy),class:`trail-pad${done?' visited':''}${S.trail.busy?' busy':''}`},layer);svg('ellipse',{rx:98,ry:77,class:'pad-halo'},g);if(done){svg('path',{d:'M-24 0L-5 20 33-20',class:'pad-check'},g)}else{for(const [a,b] of [[-25,-20],[0,-30],[25,-20]])svg('ellipse',{cx:a,cy:b,rx:11,ry:15,fill:'#fff1c0'},g);svg('ellipse',{cy:13,rx:28,ry:23,fill:'#fff1c0'},g)}})}
function trailTap(i){const t=S.trail;if(!t||t.busy||t.done.has(i)||!TRAIL_POINTS[i])return;t.busy=true;renderTrail();const [x,y]=TRAIL_POINTS[i];say('UN BOTET!');goto(x,y,()=>{if(S.trail!==t)return;t.done.add(i);t.busy=false;renderTrail();spark(x,y-130,'star',4);if(t.done.size===3){remember('cami');say('QUIN CAMÍ MÉS GUAPO! HEM FET TRES BOTS!');later(()=>{if(S.trail===t){endTrail();say('HO PODEM TORNAR A FER!')}},1600)}else say('ARA UNA ALTRA PETJADA!')})}
function cropDrawing(canvas){const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas,d=ctx.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>8){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}if(x1<0)return '';const b=document.createElement('canvas');b.width=x1-x0+9;b.height=y1-y0+9;b.getContext('2d').drawImage(canvas,x0,y0,x1-x0+1,y1-y0+1,4,4,x1-x0+1,y1-y0+1);return b.toDataURL('image/png')}
function renderBasket(){const b=$('modal-body');const tabs=[['adorns','ADORNS'],['food','MENJAR'],['toys','JUGUETES']];const item=(attr,key,label,art,pressed=false)=>`<button class="basket-item" data-${attr}="${key}" aria-pressed="${pressed}"><svg viewBox="-70 -70 140 140" aria-hidden="true">${art}</svg><span>${label}</span></button>`;let inner='';if(S.basketTab==='adorns')inner=HATS.map(h=>item('hat',h,({cap:'SENSE ADORN',llac:'LLAÇ',bolet:'BARRET DE BOLET'})[h]||h.toUpperCase(),hatMarkup(h),prefs.hat===h)).join('');else if(S.basketTab==='food')inner=Object.entries(FOODS).map(([id,label])=>item('food',id,label,foodMarkup(id))).join('');else inner=Object.entries(TOYS).filter(([id])=>id!=='drawing'||prefs.toy).map(([id,label])=>item('toy',id,id==='drawing'?(S.toy?'GUARDA LA JUGUETA':'LA MEVA JUGUETA'):id==='ball'&&S.ball?'LA PILOTA ÉS AQUÍ':S.extra===id?'GUARDA '+label:label,id==='drawing'?`<image href="${prefs.toy}" x="-60" y="-60" width="120" height="120"/>`:toyMarkup(id),id==='drawing'?S.toy:id==='ball'?S.ball:S.extra===id)).join('');b.innerHTML=`<div class="basket-tabs">${tabs.map(([id,label])=>`<button data-tab="${id}" aria-pressed="${S.basketTab===id}">${label}</button>`).join('')}</div><p class="modal-copy">${S.basketTab==='adorns'?'TRIA UN ADORN':S.basketTab==='food'?'QUÈ LI DONAM?':'TRIA UNA JUGUETA'}</p><div class="basket-grid">${inner}</div>${S.basketTab==='food'?'<p class="small-note">EL FENC ÉS EL MENJAR PREFERIT. LES LLEPOLIES, NOMÉS UN TROSSET!</p>':''}`}
const ALBUM_DB='nostre-conill-album-v1', MAX_PHOTOS=20;
let dbPromise;function albumDB(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('IndexedDB unavailable'));return}const r=indexedDB.open(ALBUM_DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('photos'))r.result.createObjectStore('photos',{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('blocked'))});return dbPromise}
async function dbOp(mode,fn){const db=await albumDB();return new Promise((resolve,reject)=>{let v;const tx=db.transaction('photos',mode);const r=fn(tx.objectStore('photos'));r.onsuccess=()=>{v=r.result};tx.oncomplete=()=>resolve(v);tx.onerror=()=>reject(tx.error||r.error);tx.onabort=()=>reject(tx.error||Error('aborted'))})}
let photosDisk,photoSession={pending:null,saving:false,fileBusy:false};
try{
 if(hosted&&typeof parent.racopapaConillPhotoDisk==='function'){
  photosDisk=parent.racopapaConillPhotoDisk();
  if(typeof parent.racopapaConillPhotoDraft==='function')photoSession=parent.racopapaConillPhotoDraft();
 }
}catch{}
if(!photosDisk)photosDisk=makeUniversConillPhotos();
async function readPhotos(){
 await photosDisk.ready;
 if(!photosDisk.active())return readConillLegacyAlbum();
 if(!photosDisk.info().loaded)throw Error('Recupera el fitxer de fotos del Conill.');
 return photosDisk.list();
}
async function deletePhoto(id){
 await photosDisk.ready;
 const expected=photosDisk.list().find(p=>p.id===id);
 if(!await photosDisk.browserWrite(()=>dbOp('readwrite',s=>s.delete(id))))await photosDisk.remove(id,expected);
}
function putBrowserPhoto(item){return albumDB().then(db=>new Promise((resolve,reject)=>{
 const tx=db.transaction('photos','readwrite'),st=tx.objectStore('photos'),c=st.count();
 let limit=false;
 c.onsuccess=()=>{if(c.result>=MAX_PHOTOS){limit=true;tx.abort();return;}st.add(item);};
 tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error('storage'));tx.onabort=()=>reject(Error(limit?'limit':'storage'));
}));}
async function putPhoto(data,label){
 if(photoSession.saving||photoSession.fileBusy||photoSession.pending)throw Error('pending');
 if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data)||data.length>1200000)throw Error('image too large');
 const item={id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,data,label,when:Date.now()};
 photoSession.saving=true;
 try{
  await photosDisk.ready;
  if(await photosDisk.browserWrite(()=>putBrowserPhoto(item)))return;
  photoSession.pending=item;
  await saveSamePendingPhoto();
 }finally{photoSession.saving=false;}
}
async function saveSamePendingPhoto(){
 const item=photoSession.pending;
 if(!item)return false;
 await photosDisk.save(item);
 if(photoSession.pending===item)photoSession.pending=null;
 return true;
}
async function resumePhotoAfterReturn(){
 if(!photoSession.pending||photoSession.saving||photoSession.fileBusy)return;
 photoSession.fileBusy=true;
 let saved=false,error='';
 try{
  await photosDisk.ready;
  if(S.disposed)return;
  if(photosDisk.info().writable)saved=await saveSamePendingPhoto();
 }catch(e){error=e.message==='limit'?'L’àlbum és ple.':e.message||'No s’ha pogut desar la foto.';}
 finally{photoSession.fileBusy=false;}
 if(S.disposed||(!saved&&!photoSession.pending))return;
 openModal('album');
 if(saved)say('FOTO DESADA A L’ÀLBUM.');
 else if(error){
  const target=$('modal-body').querySelector('[data-photo-recovery] [role="status"]')||$('album-status');
  if(target)target.textContent=error;
 }
}
function showPhotoRecovery(){
 const b=$('modal-body');b.querySelector('[data-photo-recovery]')?.remove();
 if(!modal.open&&S.modal!=='album')return;
 const i=photosDisk.info(),blocked=i.enabled&&!i.writable;
 if(!blocked&&!photoSession.pending)return;
 const box=document.createElement('div');box.dataset.photoRecovery='';box.className='album-actions';
 const msg=document.createElement('p');msg.setAttribute('role','status');
 msg.textContent=photoSession.pending?'La foto encara no s’ha desat.':i.handle?'Chrome necessita permís per desar les fotos.':'Recupera el mateix fitxer de fotos.';
 box.append(msg);
 const button=(label,kind,container=box)=>{
  const el=document.createElement('button');el.type='button';el.textContent=label;el.dataset.photoFile=kind;container.append(el);
 };
 if(blocked){
  if(i.handle){
   button('PERMET DESAR','allow');
   const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Si no pots donar permís';
   d.append(summary);button('RECUPERA EL MATEIX FITXER','open',d);box.append(d);
  }else button('RECUPERA EL MATEIX FITXER','open');
 }else button('TORNA A DESAR LA FOTO','retry');
 if(photoSession.pending){
  const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Més opcions';
  d.append(summary);button('DESCARTA LA FOTO PENDENT','discard',d);box.append(d);
 }
 b.append(box);
}
async function conillPhotoFileAction(kind){
 if(photoSession.fileBusy||photoSession.saving)return;
 photoSession.fileBusy=true;
 try{
  if(kind==='discard'){photoSession.pending=null;showPhotoRecovery();return;}
  if(kind==='allow')await photosDisk.allow();
  if(kind==='open')await photosDisk.open(readConillLegacyAlbum);
  if(photoSession.pending&&photosDisk.info().writable){
   await saveSamePendingPhoto();
   if(modal.open)openModal('album');return;
  }
  if(modal.open&&S.modal==='album')await renderAlbum();else showPhotoRecovery();
 }catch(e){
  if(e.name!=='AbortError'&&modal.open){
   showPhotoRecovery();
   const message=e.message==='limit'?'L’àlbum és ple.':e.message||'No s’ha pogut desar la foto.';
   const target=$('modal-body').querySelector('[data-photo-recovery] [role="status"]')||$('album-status');
   if(target)target.textContent=message;
  }
 }finally{photoSession.fileBusy=false;}
}
function makeCard(grid,data,label,id){const c=document.createElement('article');c.className='photo-card';const im=document.createElement('img');im.src=data;im.alt=label;c.append(im);const l=document.createElement('span');l.textContent=label;c.append(l);if(id){const del=document.createElement('button');del.dataset.deletePhoto=id;del.textContent='ESBORRA';del.setAttribute('aria-label','Esborra aquesta foto');c.append(del)}grid.append(c)}
async function renderAlbum(){const b=$('modal-body');b.innerHTML='<div class="album-actions"><button class="primary" data-modal="camera">📷 FOTO JUNTS!</button><button data-modal="photo">RETRAT DEL CONILL</button></div><p class="small-note">LES FOTOS QUEDEN NOMÉS EN AQUEST DISPOSITIU. POTS ESBORRAR-LES.</p><div id="album-status" role="status" class="modal-copy">OBRIM L’ÀLBUM…</div><div id="album-photos" class="photo-grid"></div>';const grid=$('album-photos'),status=$('album-status');try{const photos=await readPhotos();if(!grid.isConnected||S.modal!=='album')return;status.textContent=photos.length?'': 'FEIM EL NOSTRE PRIMER RECORD?';for(const p of photos.sort((a,b)=>b.when-a.when)){if(typeof p.data==='string'&&p.data.startsWith('data:image/jpeg;base64,'))makeCard(grid,p.data,p.label,p.id)}}catch{if(grid.isConnected)status.textContent='NO PODEM OBRIR EL DESAMENT DE FOTOS.'}if(!grid.isConnected||S.modal!=='album')return;showPhotoRecovery();if(prefs.toy){makeCard(grid,prefs.toy,'LA DARRERA JUGUETA');const saveDraw=document.createElement('button');saveDraw.dataset.modal='album-drawing';saveDraw.textContent='DESA EL DIBUIX';grid.lastElementChild.append(saveDraw)}if(prefs.mem.includes('flor')){const c=document.createElement('article');c.className='photo-card';c.innerHTML=`<svg viewBox="-64 -100 128 140" aria-label="Una flor del conill">${$('gift').innerHTML.replace(/<rect class="hit"[^>]*\/>/,'')}</svg><span>LA FLOR QUE M’HA REGALAT</span>`;grid.append(c)}}
async function saveAlbumDrawing(btn){btn.disabled=true;const source=prefs.toy,token=S.cameraToken;try{const im=await loadImg(source),c=document.createElement('canvas');c.width=640;c.height=480;const cx=c.getContext('2d');cx.fillStyle='#fff3d8';cx.fillRect(0,0,640,480);const scale=Math.min(560/im.naturalWidth,400/im.naturalHeight);const w=im.naturalWidth*scale,h=im.naturalHeight*scale;cx.drawImage(im,(640-w)/2,(480-h)/2,w,h);if(!modal.open||S.modal!=='album'||token!==S.cameraToken)return;await putPhoto(c.toDataURL('image/jpeg',.84),'LA MEVA JUGUETA');if(modal.open&&S.modal==='album'&&token===S.cameraToken)renderAlbum()}catch(e){if(btn.isConnected){btn.disabled=false;$('album-status').textContent=e.message==='limit'?'L’ÀLBUM ÉS PLE.':'NO S’HA POGUT DESAR EL DIBUIX.';showPhotoRecovery();}}}
function loadImg(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('image'));im.src=src})}
function cameraActive(token){return !S.disposed&&modal.open&&S.modal==='camera'&&token===S.cameraToken}
let camera={stream:null,source:null,side:'right',frame:true,busy:false};
function stopLive(){const snap=$('snap');if(snap)snap.hidden=true;if(camera.stream){camera.stream.getTracks().forEach(t=>t.stop());camera.stream=null}const v=$('live-video');if(v){v.srcObject=null;v.hidden=true}const layer=$('live-layer');if(layer)layer.hidden=true}
function stopCamera(){S.cameraToken++;stopLive();camera.source=null;camera.busy=false}
function camStatus(text){const e=$('camera-status');if(e)e.textContent=text}
function renderCamera(){camera.side='right';camera.frame=true;camera.source=null;$('modal-body').innerHTML=`<p class="small-note">AMB PERMÍS D’UN ADULT. LA FOTO NO S’ENVIA ENLLOC.</p><div class="camera-area"><div id="camera-placeholder">📷<br>FES UNA FOTO O TRIA'N UNA.</div><div id="live-layer" hidden><video id="live-video" autoplay playsinline muted></video><img id="live-bunny" src="${pathArt('seu')}" alt="El conill"></div><canvas id="camera-canvas" width="960" height="720" hidden></canvas></div><div class="modal-buttons camera-controls"><button data-modal="live-camera" ${window.isSecureContext&&navigator.mediaDevices?.getUserMedia?'':'hidden'}>OBRI LA CÀMERA</button><button data-modal="snap" id="snap" hidden>FER FOTO</button><label class="file-choice">FES O TRIA UNA FOTO<input id="photo-file" type="file" accept="image/*" capture="user" aria-label="Fes o tria una foto"></label></div><div class="modal-buttons"><button data-camera-side="left">CONILL A L’ESQUERRA</button><button data-camera-side="right" aria-pressed="true">CONILL A LA DRETA</button><button data-camera-frame="1" aria-pressed="true">MARC</button><button data-camera-frame="0">SENSE MARC</button></div><p id="camera-status" role="status" class="modal-copy">${window.isSecureContext?'TRIA COM VOLS FER LA FOTO.':'EN AQUESTA LAN, FES O TRIA LA FOTO AMB EL BOTÓ.'}</p><div class="modal-buttons"><button data-modal="album-back">TORNA A L’ÀLBUM</button><button data-modal="retake">TORNA A PROVAR</button><button data-modal="camera-save" id="camera-save" class="primary" disabled>DESA A L’ÀLBUM</button></div>`;
 $('photo-file').addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;stopLive();camera.busy=false;const token=++S.cameraToken;camera.source=null;$('camera-save').disabled=true;try{if(f.size>25000000||!f.type.startsWith('image/'))throw Error('format');const u=URL.createObjectURL(f);try{const im=await loadImg(u);if(!cameraActive(token))return;camera.source=boundedSource(im);await updateCameraPreview();camStatus('QUINA FOTO MÉS GUAPA!')}finally{URL.revokeObjectURL(u)}}catch{if(cameraActive(token))camStatus('NO PODEM OBRIR AQUESTA FOTO. PROVA’N UNA ALTRA.')}finally{if(e.target.isConnected)e.target.value=''}})}
function boundedSource(im){const w=im.videoWidth||im.naturalWidth,h=im.videoHeight||im.naturalHeight;if(!w||!h)throw Error('image');const c=document.createElement('canvas'),s=Math.min(1,1280/Math.max(w,h));c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
function livePosition(){const b=$('live-bunny');if(b){b.style.left=camera.side==='left'?'3%':'auto';b.style.right=camera.side==='right'?'3%':'auto';b.style.transform=camera.side==='left'?'scaleX(-1)':''}}
async function startCamera(){if(camera.busy||!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)return;stopLive();const token=++S.cameraToken;camera.busy=true;camera.source=null;$('camera-save').disabled=true;try{const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:1280},height:{ideal:960}},audio:false});if(!cameraActive(token)){stream.getTracks().forEach(t=>t.stop());return}camera.stream=stream;const v=$('live-video');v.srcObject=stream;v.hidden=false;$('live-layer').hidden=false;$('camera-placeholder').hidden=true;$('camera-canvas').hidden=true;livePosition();await v.play();if(cameraActive(token)){$('snap').hidden=false;camStatus('MIRA, SOM AQUÍ AMB TU!')}}catch{if(cameraActive(token)){stopLive();camStatus('NO PODEM OBRIR LA CÀMERA. FES O TRIA UNA FOTO.')}}finally{if(cameraActive(token))camera.busy=false}}
async function captureLive(){const v=$('live-video');if(!camera.stream||!v?.videoWidth)return;try{camera.source=boundedSource(v);stopLive();$('snap').hidden=true;await updateCameraPreview();camStatus('QUINA FOTO MÉS GUAPA!')}catch{camStatus('TORNA A PROVAR LA FOTO.')}}
async function drawPhotoRabbit(ctx,im,x,y,h,face=1,hat='cap'){const w=h*im.naturalWidth/im.naturalHeight;ctx.save();ctx.translate(x,y);ctx.scale(face,1);ctx.drawImage(im,-w/2,-h,w,h);if(hat!=='cap'){try{const a=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-54 -54 108 108">${hatMarkup(hat)}</svg>`));ctx.drawImage(a,w*.065-h*.08,-h*.765-h*.08,h*.16,h*.16)}catch{}}ctx.restore()}
let renderSeq=0;async function updateCameraPreview(){for(const b of modal.querySelectorAll('[data-camera-side]'))b.setAttribute('aria-pressed',String(b.dataset.cameraSide===camera.side));for(const b of modal.querySelectorAll('[data-camera-frame]'))b.setAttribute('aria-pressed',String((b.dataset.cameraFrame==='1')===camera.frame));livePosition();if(!camera.source)return;const token=S.cameraToken,seq=++renderSeq,source=camera.source,side=camera.side,frame=camera.frame,canvas=$('camera-canvas');$('camera-save').disabled=true;try{const im=await loadImg(pathArt('seu'));if(!cameraActive(token)||seq!==renderSeq)return;const temp=document.createElement('canvas');temp.width=960;temp.height=720;const ctx=temp.getContext('2d');const scale=Math.min(960/source.width,720/source.height);const w=source.width*scale,h=source.height*scale;ctx.fillStyle='#332636';ctx.fillRect(0,0,960,720);ctx.drawImage(source,(960-w)/2,(720-h)/2,w,h);await drawPhotoRabbit(ctx,im,side==='left'?192:768,692,300,side==='left'?-1:1,prefs.hat);if(frame){ctx.strokeStyle='#e7c589';ctx.lineWidth=18;ctx.strokeRect(12,12,936,696);ctx.fillStyle='#fff0c8';ctx.font='bold 22px Georgia';ctx.fillText('JO I EL MEU CONILL',30,42)}if(!cameraActive(token)||seq!==renderSeq)return;canvas.getContext('2d').drawImage(temp,0,0);canvas.hidden=false;$('camera-placeholder').hidden=true;$('camera-save').disabled=false}catch{if(cameraActive(token))camStatus('NO PODEM PREPARAR LA FOTO.')}}
async function saveCamera(){if(camera.busy||!camera.source||$('camera-save').disabled)return;const token=S.cameraToken;camera.busy=true;$('camera-save').disabled=true;try{await putPhoto($('camera-canvas').toDataURL('image/jpeg',.84),'JO I EL MEU CONILL');if(cameraActive(token))openModal('album')}catch(e){if(cameraActive(token)){camStatus(e.message==='limit'?'L’ÀLBUM ÉS PLE. ESBORRA UNA FOTO SI VOLS.':'NO S’HA POGUT DESAR LA FOTO.');$('camera-save').disabled=false;showPhotoRecovery();}}finally{if(cameraActive(token))camera.busy=false}}
async function roomPhoto(){const token=++S.cameraToken,kind=S.modal,b=$('modal-body');if(b.dataset.saving==='1')return;b.dataset.saving='1';const btn=b.querySelector('[data-modal="photo"]');if(btn)btn.disabled=true;try{const bg=await loadImg($('background').getAttribute('href')),pose=S.mode==='free'?S.pose:'seu',im=await loadImg(pathArt(pose));const c=document.createElement('canvas');c.width=960;c.height=540;const ctx=c.getContext('2d');ctx.drawImage(bg,0,0,960,540);const x=S.mode==='free'?S.x:1250,y=S.mode==='free'?S.y:1120,h=pose==='seu'?425:pose==='ensuma'?250:181;await drawPhotoRabbit(ctx,im,x*.4,y*.4,h*.4,S.face,pose==='seu'?prefs.hat:'cap');if(S.disposed||!modal.open||S.modal!==kind||S.cameraToken!==token)return;await putPhoto(c.toDataURL('image/jpeg',.84),'EL MEU CONILL AL CAU');if(!S.disposed&&modal.open&&S.modal===kind&&S.cameraToken===token)openModal('album')}catch(e){if(modal.open&&S.modal===kind){let t=b.querySelector('.album-error');if(!t){t=document.createElement('p');t.className='album-error';b.append(t)}t.textContent=e.message==='limit'?'L’ÀLBUM ÉS PLE. ESBORRA UNA FOTO SI VOLS.':'NO S’HA POGUT DESAR EL RETRAT.';showPhotoRecovery();}}finally{delete b.dataset.saving;if(btn?.isConnected)btn.disabled=false}}

function openModal(kind){stopCamera();resetGestures();endTrail();if(modal.open)modal.close();cancelActions();S.modal=kind;const b=$('modal-body');b.replaceChildren();const t=$('modal-title');
 if(kind==='profile'){t.textContent=prefs.chosen?'EL MEU CONILL':'QUIN CONILL T’AGRADA?';b.innerHTML=`<div class="choice-row">${['negre','blanc'].map(coat=>`<button class="coat-choice" data-coat="${coat}" aria-pressed="${coat===prefs.coat}"><img src="${pathArt('seu',coat)}" alt=""><span>${coat.toUpperCase()}</span></button>`).join('')}</div><div class="name-line"><label for="pet-name">COM LI VOLS DIR?</label><input id="pet-name" maxlength="20" autocomplete="off" placeholder="CONILLET"></div><p class="modal-copy">POTS CANVIAR DE CONILL SEMPRE QUE VULGUIS.</p><div class="modal-buttons"><button data-modal="photo">FEIM UN RETRAT</button><button data-modal="save-profile" class="primary">JUGAM!</button></div>`;$('pet-name').value=prefs.name}
 else if(kind==='hats'){t.textContent='CISTELL';renderBasket()}
 else if(kind==='album'){t.textContent='EL NOSTRE ÀLBUM';renderAlbum()}
 else if(kind==='camera'){t.textContent='FEIM UNA FOTO JUNTS!';renderCamera()}
 else if(kind==='draw'){t.textContent='DIBUIXA UNA JUGUETA!';b.innerHTML=`<div class="draw-wrap"><p id="draw-note" class="modal-copy" aria-live="polite">DIBUIXA AMB EL DIT O EL LLAPIS.</p><canvas id="draw-canvas" width="480" height="240" aria-label="Espai per dibuixar"></canvas><div class="colors">${COLORS.map((c,i)=>`<button class="color" style="background:${c}" data-ink="${i}" aria-label="Color ${i+1}" aria-pressed="${i===0}"></button>`).join('')}</div><div class="modal-buttons"><button data-width="5" class="draw-width">FI</button><button data-width="14" class="draw-width" aria-pressed="true">GRUIXAT</button><button data-modal="clear">ESBORRA</button><button data-modal="save-draw" class="primary">DONA-LI VIDA!</button></div></div>`;setupDraw()}
 modal.showModal();
}
function setupDraw(){const canvas=$('draw-canvas'),ctx=canvas.getContext('2d',{alpha:true});ctx.lineCap='round';ctx.lineJoin='round';S.draftToy={canvas,ctx,ink:COLORS[0],width:14,id:null,last:null,has:false};const D=S.draftToy;
 function coords(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]}
 function paint(a,b){ctx.strokeStyle=D.ink;ctx.fillStyle=D.ink;ctx.lineWidth=D.width;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.beginPath();ctx.arc(b[0],b[1],D.width/2,0,Math.PI*2);ctx.fill();D.has=true}
 canvas.addEventListener('pointerdown',e=>{if(D.id!==null||e.button!==0)return;e.preventDefault();D.id=e.pointerId;canvas.setPointerCapture(e.pointerId);D.last=coords(e);paint(D.last,D.last)});canvas.addEventListener('pointermove',e=>{if(D.id!==e.pointerId)return;const p=coords(e);paint(D.last,p);D.last=p});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(D.id===e.pointerId){D.id=null;D.last=null}});
}
function canLeaveEditor(clear=false){
 const drawing=S.modal==='draw'&&S.draftToy?.failed;
 if(pendingSave){
  let current;
  try{current=checkSave()}catch{} // Sense lectura no sabem si la jugueta ha quedat desada.
  if(drawing&&(current===undefined||current!==stored)){
   return window.confirm('NO HEM POGUT CONFIRMAR EL DESAMENT. '+(clear?'VOLS ESBORRAR EL DIBUIX DE LA PANTALLA?':'VOLS TANCAR EL DIBUIX?'));
  }
  if(drawing&&prefs.toy===cropDrawing(S.draftToy.canvas)&&S.toy){
   say('LA JUGUETA ESTÀ DESADA.');
   return true;
  }
 }
 if(!drawing)return true;
 return window.confirm('ELS DARRERS CANVIS NO ESTAN DESATS. ELS VOLS DESCARTAR?');
}
function saveProfile(){return save({name:cleanName($('pet-name').value),chosen:true})}
function playWithProfile(){if(!saveProfile())return;modal.close();say(S.mode==='hidden'?'ON S’HA FICAT? CERCA LES ORELLES!':S.mode==='peek'?'T’HE TROBAT! DIGUES-LI VINE!':hello())}
function modalAction(e){const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.photoFile){void conillPhotoFileAction(btn.dataset.photoFile);return;}
 if(btn.dataset.coat){
  if(!save({coat:btn.dataset.coat,chosen:true}))return;
  const note=modal.querySelector('.modal-copy');
  if(note.dataset.warning){delete note.dataset.warning;note.removeAttribute('role');note.textContent='POTS CANVIAR DE CONILL SEMPRE QUE VULGUIS.'}
  for(const a of modal.querySelectorAll('[data-coat]'))a.setAttribute('aria-pressed',String(a===btn));drawRabbit();if(S.mode!=='free')updatePeek();return}
 if(btn.dataset.tab){S.basketTab=btn.dataset.tab;renderBasket();return}
 if(btn.dataset.hat){if(!save({hat:btn.dataset.hat}))return;modal.close();makeFree();spark(S.x,S.y-290,'star',3);say(prefs.hat==='cap'?'JA NO DU CAP ADORN.':'QUIN ADORN MÉS GUAPO!');return}
 if(btn.dataset.food){modal.close();feed(btn.dataset.food);return}
 if(btn.dataset.toy){const k=btn.dataset.toy;
  if(k==='drawing'&&!save({toyVisible:!S.toy}))return;
  modal.close();if(k==='ball'){if(!S.ball)ballToggle();else say('LA PILOTA JA ÉS AQUÍ!')}else if(k==='drawing'){S.toy=prefs.toyVisible;toyPos();say(S.toy?'LA TEVA JUGUETA!':'HEM GUARDAT LA JUGUETA.')}else{S.extra=S.extra===k?null:k;toyPos();say(S.extra?'JUGAM AMB LA JUGUETA!':'HEM GUARDAT LA JUGUETA.')}return}
 if(btn.dataset.deletePhoto){const id=btn.dataset.deletePhoto;btn.disabled=true;deletePhoto(id).then(()=>{if(modal.open&&S.modal==='album')renderAlbum()}).catch(()=>{btn.disabled=false;say('NO S’HA POGUT ESBORRAR LA FOTO.');if(modal.open&&S.modal==='album')showPhotoRecovery()});return}
 if(btn.dataset.cameraSide){if(camera.busy)return;camera.side=btn.dataset.cameraSide;updateCameraPreview();return}
 if(btn.dataset.cameraFrame){if(camera.busy)return;camera.frame=btn.dataset.cameraFrame==='1';updateCameraPreview();return}
 if(btn.dataset.ink!==undefined&&S.draftToy){S.draftToy.ink=COLORS[Number(btn.dataset.ink)];for(const a of modal.querySelectorAll('[data-ink]'))a.setAttribute('aria-pressed',String(a===btn));return}
 if(btn.dataset.width&&S.draftToy){S.draftToy.width=Number(btn.dataset.width);for(const a of modal.querySelectorAll('[data-width]'))a.setAttribute('aria-pressed',String(a===btn));return}
 switch(btn.dataset.modal){case 'save-profile':playWithProfile();break;case 'photo':if(S.modal!=='profile'||saveProfile())roomPhoto();break;case 'album-drawing':saveAlbumDrawing(btn);break;case 'camera':openModal('camera');break;case 'retake':openModal('camera');break;case 'live-camera':startCamera();break;case 'snap':captureLive();break;case 'camera-save':saveCamera();break;case 'album-back':openModal('album');break;case 'done':modal.close();break;case 'carrot':modal.close();feed('carrot');break;case 'draw':modal.close();openModal('draw');break;
  case 'clear':
   if(S.draftToy&&canLeaveEditor(true)){
    S.draftToy.failed=false;
    S.draftToy.ctx.clearRect(0,0,480,240);S.draftToy.has=false;
    const note=$('draw-note');delete note.dataset.warning;note.removeAttribute('role');
    note.textContent='DIBUIXA AMB EL DIT O EL LLAPIS.';
    modal.querySelector('[data-modal="save-draw"]').textContent='DONA-LI VIDA!';
   }
   break;
  case 'save-draw':{
   if(!S.draftToy?.has){$('draw-note').textContent='PRIMER FES UN PETIT DIBUIX.';return}
   const data=cropDrawing(S.draftToy.canvas);
   if(!validToy(data)){$('draw-note').textContent='EL DIBUIX ÉS MASSA GRAN. PROVA UN DE MÉS PETIT.';return}
   if(!save({toy:data,toyVisible:true,mem:memories('dibuix')})){
    S.draftToy.failed=true;
    btn.textContent='TORNA-HO A PROVAR';
    return;
   }
   darrerCau=null;S.toy=true;S.tx=1250;S.ty=1070;toyPos();modal.close();toyInspect();break;
  }
 }
}
function act(id,e){if(!S.ready||S.disposed||modal.open||S.pet||S.drag)return;if(cerca&&caus[id])return cercaJugueta(cerca.lloc,id);if(S.trail&&id==='floor'){say('TRIA UNA PETJADA QUE ENCARA BRILLA!');return}if(S.trail)endTrail();if(S.mode==='hidden'&&find(id))return;if(S.mode==='peek'&&id===S.spot){come();return}
 switch(id){case 'floor':{const p=e&&Number.isFinite(e.clientX)?transformPoint(e):{x:1250,y:1100};come(p.x,p.y);break}case 'pillow':sleep();break;case 'hay':feed();break;case 'water':water();break;case 'jug':refill();break;case 'box':shelter('box');break;case 'tunnel':tunnel();break;case 'bench':shelter('bench');break;case 'lamp':lamp();break;case 'window':windowAct();break;case 'basket':openModal('hats');break;case 'book':openModal('album');break;}
}
function cmd(id){if(!S.ready||S.disposed||modal.open)return;resetGestures();switch(id){case 'come':come();break;case 'hide':startHide();break;case 'ball':ballToggle();break;case 'draw':openModal('draw');break;case 'dance':dance();break;case 'trail':startTrail();break;case 'craft':makeFree();met();post('craft');spark(S.x,S.y-200,'star',8);say('UNA MICA DE MÀGIA PER AL CONILL!');break}}
function bind(){for(const p of SPOTS){const g=svg('g',{class:'touchzone','data-do':p.id,role:'button',tabindex:'0','aria-label':p.label},$('spots'));svg('path',{class:'hit',d:p.shape},g);svg('circle',{class:'spot-mark',cx:p.cx,cy:p.cy,r:p.r},g);svg('path',{class:'quiet-glint',d:'M0-15L4-4 15 0 4 4 0 15-4 4-15 0-4-4Z',transform:`translate(${p.cx-28} ${p.cy-34})`},g)}
 world.addEventListener('click',e=>{const pad=e.target.closest('[data-trail]');if(pad){trailTap(Number(pad.dataset.trail));return}const el=e.target.closest('[data-do]');if(el)act(el.dataset.do,e)});
 world.addEventListener('keydown',e=>{if(!['Enter',' '].includes(e.key))return;e.preventDefault();const pad=e.target.closest('[data-trail]');if(pad){trailTap(Number(pad.dataset.trail));return}const el=e.target.closest('[data-do]');if(el){act(el.dataset.do);return}switch(e.target.id){case 'rabbit':pet();break;case 'ball':ballChase();break;case 'drawing-toy':toyInspect();break;case 'extra-toy':toyInspect('extra');break;case 'gift':gift();break;case 'butterfly':butterflyMove();break}});
 rabbit.addEventListener('pointerdown',e=>{if(!S.ready||S.mode!=='free'||S.pet||S.drag||S.trail||e.button!==0||modal.open)return;e.preventDefault();cancelActions();rabbit.setPointerCapture(e.pointerId);S.pet={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};});rabbit.addEventListener('pointermove',e=>{if(S.pet?.id!==e.pointerId)return;const a=S.pet;a.d+=Math.hypot(e.clientX-a.x,e.clientY-a.y);a.x=e.clientX;a.y=e.clientY;if(a.d>25&&performance.now()-S.petLast>180){a.d=0;S.petLast=performance.now();spark(S.x,S.y-235,'heart',2);rabbit.classList.add('petting');say('LI AGRADEN LES CARÍCIES!')}});rabbit.addEventListener('pointerup',e=>{if(S.pet?.id!==e.pointerId)return;S.pet=null;pet()});for(const ev of ['pointercancel','lostpointercapture'])rabbit.addEventListener(ev,e=>{if(S.pet?.id===e.pointerId)S.pet=null});
 function dragStart(e,kind){if(!S.ready||S.drag||S.pet||S.trail||e.button!==0||modal.open)return;e.preventDefault();const el=kind==='ball'?$('ball'):kind==='extra'?$('extra-toy'):$('drawing-toy');el.setPointerCapture(e.pointerId);if(kind==='ball')stopPass(true);const pos=kind==='ball'?[S.bx,S.by]:kind==='extra'?[S.ex,S.ey]:[S.tx,S.ty];S.drag={id:e.pointerId,kind,old:pos,startX:e.clientX,startY:e.clientY,moved:false};
  const a=S.drag;
  a.anterior=cerca?.lloc;
  cancelActions();
  if(kind==='drawing'){
   if(a.anterior){
    a.old=[S.tx,S.ty];
    const p=transformPoint(e);mouJugueta(p.x,p.y);
   }
   marcaCaus(null);
  }
 }
 function dragMove(e){const a=S.drag;if(!a||e.pointerId!==a.id)return;const p=transformPoint(e),[x,y]=safe(p.x,p.y,a.kind);if(Math.hypot(e.clientX-a.startX,e.clientY-a.startY)>5)a.moved=true;if(a.kind==='drawing'&&a.moved){
   const id=cauProp(p.x,p.y);
   marcaCaus(id);
   if(p.y<820||id){
    mouJugueta(clamp(p.x,78,2322),clamp(p.y,56,1250),1.05,-8);return;
   }
  }
  if(a.kind==='ball'){a.vx=x-S.bx;a.vy=y-S.by;S.bx=x;S.by=y}else if(a.kind==='extra'){S.ex=x;S.ey=y}else{S.tx=x;S.ty=y}toyPos()}
 function dragEnd(e,cancel=false){const a=S.drag;if(!a||e.pointerId!==a.id)return;S.drag=null;
  pistes.replaceChildren();
  if(!cancel&&a.kind==='drawing'){
   const p=transformPoint(e),id=a.moved?cauProp(p.x,p.y):a.anterior;
   if(id)return cercaJugueta(id,a.anterior||darrerCau||id);
   [S.tx,S.ty]=safe(S.tx,S.ty,'drawing');toyPos();
  }
  if(cancel){if(a.kind==='ball')[S.bx,S.by]=a.old;else if(a.kind==='extra')[S.ex,S.ey]=a.old;else [S.tx,S.ty]=a.old;toyPos();return}if(a.kind==='ball'){const from=[S.bx,S.by];if(!a.moved){[S.bx,S.by]=safe(S.bx+(S.bx>1320?-130:130),S.by,'ball');toyPos()}else{[S.bx,S.by]=safe(S.bx+clamp((a.vx||0)*2,-90,90),S.by+clamp((a.vy||0)*2,-60,60),'ball');toyPos()}ballChase(...from)}else toyInspect(a.kind)}
 for(const [id,kind] of [['ball','ball'],['drawing-toy','drawing'],['extra-toy','extra']]){const e=$(id);e.addEventListener('pointerdown',v=>dragStart(v,kind));e.addEventListener('pointermove',dragMove);e.addEventListener('pointerup',v=>dragEnd(v));e.addEventListener('pointercancel',v=>dragEnd(v,true));e.addEventListener('lostpointercapture',v=>dragEnd(v,true))}
 $('gift').addEventListener('click',gift);$('butterfly').addEventListener('click',butterflyMove);
 document.querySelectorAll('[data-cmd]').forEach(b=>b.addEventListener('click',()=>cmd(b.dataset.cmd)));$('profile').addEventListener('click',()=>{if(S.ready)openModal('profile')});$('help').addEventListener('click',()=>{if(S.ready)hint()});$('guide').addEventListener('click',()=>{if(S.ready){if(S.mode==='peek')come();else hint()}});
 $('close').addEventListener('click',()=>{
  if(!canLeaveEditor())return;
  const first=S.modal==='profile'&&!prefs.chosen;
  modal.close();if(first)save({chosen:true});
 });
 $('modal-body').addEventListener('click',modalAction);
 modal.addEventListener('close',()=>{if(!modal.open){stopCamera();S.modal='';S.draftToy=null}});
 modal.addEventListener('cancel',e=>{
  if(!canLeaveEditor()){e.preventDefault();return}
  stopCamera();S.modal='';S.draftToy=null;
 });
 $('exit').addEventListener('click',()=>leave('exit'));$('home').addEventListener('click',()=>leave('home'));$('full').addEventListener('click',async()=>{try{const doc=hosted?parent.document:document;if(!doc.fullscreenElement)await doc.documentElement.requestFullscreen()}catch{say('PANTALLA COMPLETA NO DISPONIBLE.')}});
 if(q.get('craft')==='1'&&hosted)$('craft').hidden=false;
 window.addEventListener('pagehide',dispose);document.addEventListener('visibilitychange',()=>{if(document.hidden){resetGestures();endTrail();cancelActions();if(camera.stream||camera.busy){S.cameraToken++;camera.busy=false;stopLive();if(S.modal==='camera')camStatus('TORNA A OBRIR LA CÀMERA O TRIA UNA FOTO.')}}});
}
function dispose(){stopCamera();clearInterval(idleTimer);S.disposed=true;resetGestures();endTrail();cancelActions()}
function leave(kind){dispose();if(hosted){post(kind);return}location.href='../index.html'}
async function preload(){const urls=['../imagenes/cau-conill-fons.webp'];for(const c of ['negre','blanc'])for(const p of ['seu','ensuma','dorm','cap'])urls.push(pathArt(p,c));const results=await Promise.allSettled(urls.map(async src=>{const img=new Image();img.src=src;await img.decode();if(!img.naturalWidth)throw Error(src);return img}));const bad=results.findIndex(r=>r.status==='rejected');if(bad>=0)throw Error(urls[bad]);}
function visit(){const n=prefs.visits%5;save({visits:prefs.visits+1});S.mode='free';S.pose='seu';if(n===0||n===3){startHide(true)}else if(n===1){S.x=491;S.y=831;S.pose='dorm';drawRabbit();say('EL CONILL DESCANSA. TOCA’L PER SALUDAR-LO.')}else if(n===2){S.x=1260;S.y=1115;drawRabbit();say(hello())}else{S.x=1720;S.y=1090;S.pose='ensuma';S.face=-1;drawRabbit();say('HOLA, JA ETS AQUÍ!')}if(prefs.toy){S.toy=prefs.toyVisible;toyPos()}renderWater();updateGuide()}
async function init(){bind();rainInit();show(rabbit,false,true);for(const id of ['ball','drawing-toy','gift','butterfly'])show($(id),false,true);$('load-note').hidden=false;try{await preload();if(S.disposed)return;S.ready=true;$('load-note').hidden=true;visit();post('ready');if(photoSession.pending)void resumePhotoAfterReturn();else if(!prefs.chosen)openModal('profile')}catch(e){$('load-note').textContent='NO HEM POGUT OBRIR EL CAU. TORNA-HO A PROVAR.';say('POTS TORNAR ENRERE.');console.error('CONILL load:',e.message)}}
const idleTimer=setInterval(()=>{if(!S.ready||S.disposed||document.hidden||modal.open||S.mode!=='free'||S.moving||S.pet||S.drag||S.trail||S.pose!=='seu'||timeouts.size||performance.now()-S.idleAt<13000)return;S.idleAt=performance.now();const phase=S.idlePhase++%3;if(phase===1){S.idleSniff=true;S.pose='ensuma';drawRabbit();rabbit.classList.add('nibbling');later(()=>{S.idleSniff=false;S.pose='seu';rabbit.classList.remove('nibbling');drawRabbit()},1400)}else if(phase===2&&!reduced.matches){const [x,y]=safe(S.x+(S.face===1?-55:55),S.y);pathMove([[x,y]],()=>{})}else{rabbit.classList.add('curious');later(()=>rabbit.classList.remove('curious'),1200)}},2000);
init();
})();
