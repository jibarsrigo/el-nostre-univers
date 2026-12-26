'use strict';
/* Escola d’encanteris. Progrés en clau pròpia, sense alterar les claus existents. */
(() => {
const app=document.getElementById('app');
// ENCANTERIS14: els dibuixos són una superfície de joc, no una selecció nativa.
const nativeEditable=e=>e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]');
for(const type of ['contextmenu','selectstart'])app.addEventListener(type,e=>{if(!nativeEditable(e))e.preventDefault();});
app.addEventListener('dragstart',e=>{if(!nativeEditable(e)&&e.target instanceof Element&&e.target.closest('img,svg'))e.preventDefault();});

// Coordenades sobre el WebP aprovat, 1672 x 941. Rectangles amplis, sense solapament.
const ZONES=[
 {id:'encanteris',name:'ESCOLA D’ENCANTERIS',rect:[113,183,371,350],dot:[232,252]},
 {id:'pocions',name:'EL LABORATORI MÀGIC',rect:[1313,254,1511,359],dot:[1401,315]},
 {id:'nombres',name:'EL NIU DELS DRACS',rect:[77,426,258,541],dot:[169,486]},
 {id:'escala',name:'L’ESCALA DE LES MIL PORTES',rect:[1005,352,1155,539],dot:[1085,444]},
 {id:'mirall',name:'EL MIRALL MÀGIC',rect:[61,557,239,820],dot:[153,683]},
 {id:'llibre-favorits',name:'EL MEU LLIBRE',rect:[698,769,1031,901],dot:[870,826]}
];
// Ordre visual del llibre (P1 i P2 per files).
const SPELLS=[
 {id:'llum',name:'LUMOS',instruction:'SEGUEIX EL CAMÍ AMB LA VARETA!',before:'EL FANALET ESTÀ APAGAT.',after:'HAS ENCÈS EL FANALET!',points:[[200,230],[200,192],[200,154],[200,116],[200,78]]},
 {id:'alohomora',name:'ALOHOMORA',instruction:'DIBUIXA UN DIAMANT AMB LA VARETA!',before:'QUÈ HI HA DINS LA PORTA?',after:'HAS OBERT LA PORTA SECRETA!',points:[[200,65],[300,150],[200,235],[100,150],[200,65]]},
 {id:'vola',name:'WINGARDIUM LEVIOSA',instruction:'DIBUIXA UN ARC DE LLUM!',before:'EL LLIBRE NO ES MOU.',after:'MIRA COM VOLA EL LLIBRE!',points:[[87,216],[112,166],[154,118],[200,100],[246,118],[288,166],[313,216]]},
 {id:'accio',name:'ACCIO',instruction:'ATREU ELS CRISTALLS AMB LA VARETA!',before:'HI HA 3 CRISTALLS ENFORA.',after:'ARA TENS ELS 3 CRISTALLS!',points:[[320,80],[267,110],[210,140],[150,170],[90,218]]},
 {id:'gel',name:'GLACIUS',instruction:'DIBUIXA UN ZIG-ZAG!',before:'EL CRISTALL TÉ CALOR.',after:'HAS FET UN CRISTALL DE GEL!',points:[[72,216],[136,90],[200,216],[264,90],[328,216]]},
 {id:'patronum',name:'EXPECTO PATRONUM',instruction:'DIBUIXA UNA ESPIRAL DE LLUM!',before:'HI HA UNA BOIRA FOSCA.',after:'HA ARRIBAT EL TEU PATRONUS!',points:[[84,202],[79,125],[137,76],[224,76],[291,132],[266,208],[185,212],[153,151],[205,132]]},
 {id:'protego',name:'PROTEGO',instruction:'DIBUIXA UN ESCUT DE LLUM!',before:'PROTEGEIX L’ESTRELLA!',after:'HAS FET UN ESCUT MÀGIC!',points:[[200,65],[290,87],[290,161],[255,223],[200,253],[145,223],[110,161],[110,87],[200,65]]},
 {id:'expelliarmus',name:'EXPELLIARMUS',instruction:'DIBUIXA UNA ZETA AMB LA VARETA!',before:'LA VARETA ESTÀ A PUNT.',after:'HAS DESARMAT LA VARETA!',points:[[82,83],[200,83],[314,83],[200,150],[82,217],[200,217],[314,217]]},
 {id:'stupefy',name:'STUPEFY',instruction:'SEGUEIX EL LLAMP!',before:'EL NINOT NO ATURA DE GIRAR.',after:'HAS ATURAT EL NINOT!',points:[[112,72],[245,72],[176,153],[290,153],[180,242]]},
 {id:'riddikulus',name:'RIDDIKULUS',instruction:'DIBUIXA UN CAMÍ QUE FA RIURE!',before:'MIRA AQUELLA ARANYA!',after:'ARA TÉ PATINS! HA, HA, HA!',points:[[70,164],[110,105],[160,164],[210,222],[260,164],[310,105],[342,164]]},
 {id:'obliviate',name:'OBLIVIATE',instruction:'DIBUIXA UNA ONADA SUAU!',before:'HI HA RECORDS DINS LES BIMBOLLES.',after:'ELS RECORDS S’HAN ESVAÏT!',points:[[65,110],[115,162],[170,204],[225,162],[278,110],[335,162]]}
];
const LEARN_KEY='nostre-castell-prototip-02-apresos';
let learned=new Set(),practice=false,practiceParent='book',bookPage=0,hintTimer=null;
try {const saved=JSON.parse(localStorage.getItem(LEARN_KEY)||'[]');if(Array.isArray(saved))learned=new Set(saved.filter(id=>SPELLS.some(s=>s.id===id)));} catch {}
function learn(id){learned.add(id);try{localStorage.setItem(LEARN_KEY,JSON.stringify([...learned]));}catch{}}
const firstUnlearned=()=>SPELLS.findIndex(s=>!learned.has(s.id));
const ASSETS=['imagenes/castell-magia.webp','imagenes/castell-elf.webp','imagenes/castell-llibre-encanteris.webp','imagenes/castell-llibre-encanteris-2.webp','imagenes/castell-llibre-fletxa.webp','imagenes/castell-vareta.webp','imagenes/castell-fx-vermell.webp'];
const REWARD={llum:'imagenes/castell-result-llum.webp',vola:'imagenes/castell-result-vola.webp',gel:'imagenes/castell-result-gel.webp',alohomora:'imagenes/castell-result-alohomora.webp',accio:'imagenes/castell-result-accio.webp',patronum:'imagenes/castell-result-patronum.webp',expelliarmus:'imagenes/castell-result-expelliarmus.webp',riddikulus:'imagenes/castell-result-riddikulus.webp',protego:'imagenes/castell-result-protego.webp',stupefy:'imagenes/castell-result-stupefy.webp',obliviate:'imagenes/castell-result-obliviate.webp'};
const ELF={happy:'imagenes/castell-elf-felic.webp',surprised:'imagenes/castell-elf-sorpres.webp',celebrate:'imagenes/castell-elf-celebra.webp',book:'imagenes/castell-elf-llibre.webp'};
const MAGIC={target:'imagenes/castell-fx-punt.webp',burst:'imagenes/castell-fx-celebracio.webp'};
const tol=26; let step=0,visited=0,success=false,active=null,last=null,ink=[],view='hub',tapMode=false;
let expectedWelcomeEntry=null,pendingWelcomeEntry=null,welcomedEntry=null,welcomeStep=0;
// Positions relative to the original 1672 x 941 artwork; no extra character sprites.
const WELCOME_LINES=[
 {speaker:'nena',line:'JA SOM AL CASTELL DE LA MÀGIA!',anchor:[635,386]},
 {speaker:'rosset',line:'ELS TEUS FAVORITS SÓN AL LLIBRE DE LA TAULA, AL MEU COSTAT!',anchor:[819,508]}
];
function dismissWelcome(){
 app.querySelector('.castell-welcome-overlay')?.remove();
 const hits=app.querySelector('.world.castell .hit-layer');
 if(hits){hits.removeAttribute('inert');hits.removeAttribute('aria-hidden');}
 welcomeStep=0;
}
function showWelcomeDialog(which){
 const world=app.querySelector('.world.castell'),art=world?.querySelector('.art');
 if(!art||which<1||which>2)return false;
 const spec=WELCOME_LINES[which-1],[ax,ay]=spec.anchor;
 welcomeStep=which;
 let overlay=art.querySelector('.castell-welcome-overlay');
 if(!overlay){
  overlay=document.createElement('div');overlay.className='castell-welcome-overlay';
  overlay.innerHTML='<button type="button" class="castell-welcome-bubble"><span class="castell-welcome-text"></span><span class="castell-welcome-next" aria-hidden="true"> →</span></button>';
  art.append(overlay);
  const button=overlay.querySelector('button');
  button.addEventListener('click',e=>{
   e.preventDefault();e.stopPropagation();
   if(welcomeStep===1)showWelcomeDialog(2);
   else if(welcomeStep===2)dismissWelcome();
  });
 }
 const button=overlay.querySelector('button');
 overlay.dataset.speaker=spec.speaker;
 button.style.left=`${ax/1672*100}%`;button.style.top=`${ay/941*100}%`;
 button.querySelector('.castell-welcome-text').textContent=spec.line;
 const hits=world.querySelector('.hit-layer');
 if(hits){hits.setAttribute('inert','');hits.setAttribute('aria-hidden','true');}
 button.focus({preventScroll:true});
 return true;
}
function tryStartWelcome(){
 if(window.parent===window||pendingWelcomeEntry!==expectedWelcomeEntry||!pendingWelcomeEntry||welcomedEntry!==null||view!=='hub')return;
 if(!showWelcomeDialog(1))return;
 welcomedEntry=pendingWelcomeEntry;pendingWelcomeEntry=null;
 const world=app.querySelector('.world.castell');
 world.classList.remove('castell-porta-staging');world.classList.add('castell-porta-arrived');
 window.parent.postMessage({type:'nostre-porta02',phase:'welcome-ready',entry:welcomedEntry},location.origin);
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||window.parent===window||e.source!==window.parent)return;
 const d=e.data;
 if(!d||d.type!=='nostre-porta02'||!Number.isSafeInteger(d.entry)||d.entry<=0)return;
 if(d.phase==='entry'&&expectedWelcomeEntry===null){expectedWelcomeEntry=d.entry;return;}
 if(d.phase==='salon-visible'&&d.entry===expectedWelcomeEntry&&welcomedEntry===null){pendingWelcomeEntry=d.entry;tryStartWelcome();}
});

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const star=(x,y,s=8)=>`<path class="cm-star" d="M${x} ${y-s}Q${x+2} ${y-2} ${x+s} ${y}Q${x+2} ${y+2} ${x} ${y+s}Q${x-2} ${y+2} ${x-s} ${y}Q${x-2} ${y-2} ${x} ${y-s}Z" fill="#ffe4a2"/>`;
const fsButton=()=>'<button class="pill" data-full aria-label="Pantalla completa">⛶</button>';
const turn=()=>'<div class="cm-turn">GIRA LA TAULETA EN HORITZONTAL</div>';
// The same-origin castle iframe shares the fullscreen state of the main page.
function fullDocument(){return window.parent!==window?window.parent.document:document;}
function syncFull(){const active=!!fullDocument().fullscreenElement;app.querySelectorAll('[data-full],[data-cp-full]').forEach(b=>{b.textContent=active?'⤢':'⛶';b.setAttribute('aria-label',active?'Sortir de pantalla completa':'Pantalla completa');});}
function full(){
 const failed=e=>{console.warn('Pantalla completa del castell:',e);syncFull();};
 try {
  const doc=fullDocument();
  // Call synchronously from the native click to preserve transient user activation.
  const operation=doc.fullscreenElement?null:doc.documentElement.requestFullscreen();
  Promise.resolve(operation).then(syncFull,failed);
 } catch(e){failed(e);}
}
window.nostreCastellFullscreen=Object.freeze({toggle:full,sync:syncFull});
document.addEventListener('fullscreenchange',syncFull);
// Pointer-up activation for touch/pen controls: click remains for mouse and keyboard.
// A touch that starts elsewhere or is cancelled cannot activate a button.
function bindButton(el,run){let start=null,lastTouch=-Infinity;el.addEventListener('pointerdown',e=>{if(e.isPrimary&&(e.pointerType==='touch'||e.pointerType==='pen')&&!el.disabled)start={id:e.pointerId,x:e.clientX,y:e.clientY};});el.addEventListener('pointercancel',()=>{start=null;});el.addEventListener('pointerup',e=>{if(start?.id!==e.pointerId)return;const p=start;start=null;const r=el.getBoundingClientRect();if(el.disabled||Math.hypot(e.clientX-p.x,e.clientY-p.y)>18||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;lastTouch=performance.now();e.preventDefault();run();});el.addEventListener('click',e=>{if(e.detail!==0&&(e.pointerType==='touch'||e.pointerType==='pen'||(!e.pointerType&&performance.now()-lastTouch<500)))return;if(!el.disabled)run();});}
function bindClickOnly(el,run){el.addEventListener('click',()=>{if(!el.disabled)run();});}
// ENCANTERIS03: internal school navigation must accept a complete touch/pen
// gesture even when the browser omits its click after drawing. The document
// survives a school render; suppress the compatibility click across that render.
// A fresh pointerdown is always a new intent. Keyboard and mouse still use click.
// Do NOT use this helper for leaving the iframe or for fullscreen activation.
let schoolClick=null;
document.addEventListener('pointerdown',e=>{if(e.isPrimary)schoolClick=null;},true);
document.addEventListener('click',e=>{
 if(e.detail!==0&&schoolClick&&schoolClick.until>performance.now()&&
    ((e.pointerId===schoolClick.id&&e.pointerType===schoolClick.type)||
     Math.hypot(e.clientX-schoolClick.x,e.clientY-schoolClick.y)<=24)){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);
function bindSchoolControl(el,run){
 let start=null;
 const isTouch=e=>e.pointerType==='touch'||e.pointerType==='pen';
 el.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&isTouch(e)&&!el.disabled)start={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 el.addEventListener('pointermove',e=>{
  if(start?.id===e.pointerId&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>18)start=null;
 });
 const cancel=e=>{if(start?.id===e.pointerId)start=null;};
 el.addEventListener('pointercancel',cancel);
 el.addEventListener('lostpointercapture',cancel);
 el.addEventListener('pointerup',e=>{
  if(start?.id!==e.pointerId)return;
  const p=start;start=null;const r=el.getBoundingClientRect();
  if(el.disabled||Math.hypot(e.clientX-p.x,e.clientY-p.y)>18||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  schoolClick={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY,until:performance.now()+750};
  e.preventDefault();run();
 });
 el.addEventListener('click',e=>{
  if(e.detail!==0&&(isTouch(e)||e.sourceCapabilities?.firesTouchEvents))return;
  if(!el.disabled)run();
 });
}

function bindFull(){app.querySelector('[data-full]')?.addEventListener('click',full);syncFull();}
function returnMap(){if(window.parent!==window)window.parent.postMessage('nostre-castell-sortir-al-mapa',location.origin);else showHub();}
function returnArrival(){if(window.parent!==window)window.parent.postMessage('nostre-castell-tornar-mapa',location.origin);}
// NIU44. Conservam el saló i la seva benvinguda fins que torni del niu.
function enterNiu(trigger){
 if(view!=='hub'||!trigger.isConnected||app.querySelector('.cm-pending'))return;
 view='niu';
 const stage=document.createElement('section');
 stage.className='cm-niu';
 stage.setAttribute('aria-label','EL NIU DELS DRACS');
 stage.innerHTML=`<div class="cm-niu-wait">
   <button type="button" class="pill" data-niu-back>← TORNAR</button>
   <div class="cm-niu-card"><p role="status">EL NIU DELS DRACS…</p>
   <button type="button" class="pill" data-niu-retry hidden>TORNA-HO A PROVAR</button></div>
 </div>`;
 const wait=stage.firstElementChild,back=wait.querySelector('[data-niu-back]');
 const retry=wait.querySelector('[data-niu-retry]'),status=wait.querySelector('p');
 let frame=null,timer,raf;
 function discard(){
   clearTimeout(timer);
   cancelAnimationFrame(raf);
   if(frame){
     frame.onload=frame.onerror=null;
     frame.remove();
     frame=null;
   }
 }
 function close(){
   if(!stage.isConnected)return;
   discard();
   stage.remove();
   view='hub';
   app.inert=false;
   trigger.focus({preventScroll:true});
 }
 function load(){
   if(frame||!stage.isConnected)return;
   retry.hidden=true;
   status.textContent='EL NIU DELS DRACS…';
   back.focus({preventScroll:true});
   const child=document.createElement('iframe');
   frame=child;
   child.title='EL NIU DELS DRACS';
   child.inert=true;
   child.src='niu/index.html';
   function fail(){
     if(frame!==child)return;
     discard();
     status.textContent='NO HEM POGUT OBRIR EL NIU.';
     retry.hidden=false;
     retry.focus({preventScroll:true});
   }
   timer=setTimeout(fail,75000);
   child.onerror=fail;
   child.onload=()=>{
     if(frame!==child)return;
     const doc=child.contentDocument,win=child.contentWindow;
     const exit=doc?.getElementById('back21'),screen=doc?.querySelector('button[aria-label="Pantalla completa"]');
     if(!exit||!screen||!doc.querySelector('canvas')||!win){fail();return;}
     // L'esdeveniment és local a la finestra del joc. No acceptam missatges externs.
     win.addEventListener('niu:tornar',e=>{
       if(frame!==child||child.contentDocument!==doc)return;
       e.preventDefault();
       close();
     },{once:true});
     // La pantalla completa correspon a l'univers, també després de sortir del niu.
     // La 44 també escolta pointerup. Només deixam que el clic natiu activi la pantalla.
     screen.addEventListener('pointerdown',e=>e.stopImmediatePropagation(),true);
     screen.addEventListener('click',e=>{
       e.preventDefault();
       e.stopImmediatePropagation();
       full();
     },true);
     // La càrrega del document no garanteix que el joc ja hagi pintat els dracs.
     const canvas=doc.querySelector('canvas');
     const sample=document.createElement('canvas');
     sample.width=48;
     sample.height=27;
     const ctx=sample.getContext('2d',{willReadFrequently:true});
     function reveal(){
       if(frame!==child||child.contentDocument!==doc)return;
       try{
         ctx.drawImage(canvas,0,0,48,27);
         const pixels=ctx.getImageData(0,0,48,27).data;
         if(!exit.onclick||!pixels.some((v,i)=>i%4===3&&v>128)){
           raf=requestAnimationFrame(reveal);
           return;
         }
       }catch{fail();return;}
       clearTimeout(timer);
       wait.hidden=true;
       child.inert=false;
       child.focus({preventScroll:true});
     }
     reveal();
   };
   stage.append(child);
 }
 back.onclick=close;
 retry.onclick=load;
 app.inert=true;
 document.body.append(stage);
 load();
}
// ESCALA-CASTELL-01. Mateix marc visual que el niu, amb el saló intacte.
function enterEscala(trigger){
 if(view!=='hub'||!trigger.isConnected||app.querySelector('.cm-pending'))return;
 view='escala';
 const stage=document.createElement('section');
 stage.className='cm-niu';
 stage.dataset.escala='';
 stage.setAttribute('aria-label','L’ESCALA DE LES MIL PORTES');
 stage.innerHTML=`<div class="cm-niu-wait">
   <button type="button" class="pill" data-niu-back>← TORNAR</button>
   <div class="cm-niu-card"><p role="status"></p>
   <button type="button" class="pill" data-retry hidden>TORNA-HO A PROVAR</button></div>
 </div>`;
 const wait=stage.firstElementChild,back=wait.querySelector('[data-niu-back]');
 const retry=wait.querySelector('[data-retry]'),status=wait.querySelector('p');
 const previous=app.inert;
 let frame=null,timer,observer;
 function stopWaiting(){
   clearTimeout(timer);
   observer?.disconnect();
   observer=null;
 }
 function discard(){
   stopWaiting();
   const old=frame;
   frame=null;
   if(!old)return;
   old.onload=old.onerror=null;
   try{old.contentWindow?.escalaCastell?.dispose();}finally{old.remove();}
 }
 function close(){
   if(!stage.isConnected)return;
   discard();
   stage.remove();
   app.inert=previous;
   view='hub';
   trigger.focus({preventScroll:true});
 }
 function load(){
   if(frame||!stage.isConnected)return;
   wait.hidden=false;
   retry.hidden=true;
   status.textContent='L’ESCALA DE LES MIL PORTES…';
   back.focus({preventScroll:true});
   const child=document.createElement('iframe');
   frame=child;
   child.inert=true;
   child.title='L’ESCALA DE LES MIL PORTES';
   child.src='escala/index.html?v=escala01';
   function fail(){
     if(frame!==child)return;
     discard();
     wait.hidden=false;
     status.textContent='NO HEM POGUT OBRIR L’ESCALA.';
     retry.hidden=false;
     retry.focus({preventScroll:true});
   }
   timer=setTimeout(fail,45000);
   child.onerror=fail;
   child.onload=()=>{
     if(frame!==child)return;
     const doc=child.contentDocument,win=child.contentWindow;
     const loading=doc?.getElementById('loading'),canvas=doc?.getElementById('gallery');
     if(!loading||!canvas||!win?.escalaCastell){fail();return;}
     win.addEventListener('escala:tornar',()=>{
       if(frame===child&&child.contentDocument===doc)close();
     },{once:true});
     function reveal(){
       if(frame!==child||child.contentDocument!==doc)return;
       if(!loading.hidden){
         if(loading.textContent.includes('NAVEGADOR'))fail();
         return;
       }
       stopWaiting();
       wait.hidden=true;
       child.inert=false;
       canvas.focus({preventScroll:true});
     }
     observer=new MutationObserver(reveal);
     observer.observe(loading,{attributes:true,childList:true});
     reveal();
   };
   stage.append(child);
 }
 back.onclick=close;
 retry.onclick=load;
 app.inert=true;
 document.body.append(stage);
 load();
}

function showHub(){view='hub';active=null;const zones=ZONES.map(z=>{const [x,y,x2,y2]=z.rect,[cx,cy]=z.dot;return `<rect tabindex="0" role="button" class="hit" data-hotspot="${z.id}" aria-label="${z.name}" x="${x}" y="${y}" width="${x2-x}" height="${y2-y}"><title>${z.name}</title></rect><g class="firefly" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="20"/><circle cx="${cx}" cy="${cy}" r="9"/></g>`;}).join('');app.innerHTML=`<div class="world castell"><div class="art"><img src="imagenes/castell-magia.webp" alt="EL CASTELL DE LA MÀGIA" draggable="false"><svg class="hit-layer" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid meet">${zones}</svg></div><div class="topbar"><div><button class="pill" data-home>${window.parent!==window?'← TORNAR':'⌂ CASTELL'}</button></div><div>${fsButton()}</div></div><div class="footer">EL CASTELL DE LA MÀGIA · TOCA ELS OBJECTES</div></div>${turn()}`;bindFull();const home=app.querySelector('[data-home]');if(window.parent!==window)bindClickOnly(home,returnMap);else bindButton(home,returnMap);app.querySelectorAll('[data-hotspot]').forEach(el=>{const run=()=>{if(welcomeStep||(expectedWelcomeEntry!==null&&welcomedEntry===null))return;const z=ZONES.find(x=>x.id===el.dataset.hotspot);if(z.id==='llibre-favorits'){if(window.parent!==window)window.parent.postMessage('nostre-castell-llibre-favorits',location.origin);else showPending(z,el,'Encara has de trobar el camí secret cap al castell.');}else if(z.id==='encanteris'){tapMode=false;bookPage=0;showSchoolWelcome();}else if(z.id==='pocions'&&window.CPLaboratori){window.CPLaboratori.enter(app,showHub);}else if(z.id==='nombres'){enterNiu(el);}else if(z.id==='escala'){enterEscala(el);}else showPending(z,el);};el.addEventListener('click',run);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();run();}});});tryStartWelcome();}
function showPending(z,el,message='AQUEST RACÓ ENCARA NO ESTÀ PREPARAT.'){if(app.querySelector('.cm-pending'))return;const overlay=document.createElement('div');overlay.className='cm-pending';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',z.name);overlay.innerHTML=`<div><h2>${z.name}</h2><p>${message}</p><button class="pill">TORNAR</button></div>`;app.querySelector('.world').append(overlay);const art=app.querySelector('.art'),bar=app.querySelector('.topbar');art.inert=true;bar.inert=true;const close=()=>{overlay.remove();art.inert=false;bar.inert=false;el.focus();};overlay.querySelector('button').onclick=close;overlay.addEventListener('keydown',e=>{if(e.key==='Escape')close();});overlay.querySelector('button').focus();}
// Percent hits per spell id (layout visual del llibre, independent de l’ordre SEGÜENT ENCANTERI).
const BOOK_HIT_1={llum:{hit:[13,12,34,21]},vola:{hit:[12,33,35,23]},gel:{hit:[12,56,35,23]},alohomora:{hit:[55,12,33,32]},accio:{hit:[54,44,34,35]}};
const BOOK_PAGE_1=['llum','vola','gel','alohomora','accio'];
// P2: percent hits + badge centers (ENCANTERIS07-LLIBRE-HARMONIA).
const BOOK_HIT_2={patronum:{hit:[13.5,12.533,34.5,24.8],badge:[93.623,9.677]},expelliarmus:{hit:[11.5,37.333,36.5,17.333],badge:[93.973,11.538]},riddikulus:{hit:[9.8,54.667,38.2,21.733],badge:[93.194,6.748]},protego:{hit:[51.6,12.533,36.5,23.867],badge:[87.945,10.056]},stupefy:{hit:[51.6,36.4,36.4,16.933],badge:[90.659,13.386]},obliviate:{hit:[51.6,53.333,38.2,23.067],badge:[87.696,9.249]}};
const BOOK_PAGE_2=['patronum','expelliarmus','riddikulus','protego','stupefy','obliviate'];
const BOOK_NAV_2={prev:[2.5,37,9,16],next:[88.5,37,9,16]};
const BOOK_IMG_2_V='?v=encanteris07harmonia';
const spellById=id=>SPELLS.find(s=>s.id===id);
const spellIndex=id=>SPELLS.findIndex(s=>s.id===id);
const pageFor=i=>i<5?0:1;
function progress(){return `★ ${learned.size}/${SPELLS.length}`;}
function goBookPage(next){if(next===bookPage||next<0||next>1)return;bookPage=next;showBook();}

function bookHitBtn(spellId,done){
 const bookHits=bookPage?BOOK_HIT_2:BOOK_HIT_1;
 const spec=bookHits[spellId],s=spellById(spellId);
 if(!spec||!s)return '';
 const [x,y,w,h]=spec.hit;
 const badge=spec.badge?`left:${spec.badge[0]}%;top:${spec.badge[1]}%;right:auto;transform:translate(-50%,-50%)`:'';
 return `<button class="cm-book-hit${done?' learned':''}" data-book-spell-id="${spellId}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="${s.name}${done?' · REPASSA':' · APRÈN'}"><span aria-hidden="true" style="${badge}">${done?'★':'✦'}</span></button>`;
}
function bookPageBtn(side){
 const [x,y,w,h]=BOOK_NAV_2[side];
 return `<button class="cm-book-page" data-page="${side}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="PÀGINA ANTERIOR"></button>`;
}
function bookPageNextDisabled(){
 const [x,y,w,h]=BOOK_NAV_2.next;
 return `<button class="cm-book-page cm-book-page-next cm-book-page-disabled" data-page="next" disabled aria-disabled="true" tabindex="-1" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" aria-label="PÀGINA SEGÜENT"></button>`;
}
function bookPageControls(){
 if(!bookPage)return `<button class="cm-book-page cm-book-page-next cm-book-page-overlay" data-page="next" aria-label="PÀGINA SEGÜENT"><img src="${ASSETS[4]}" alt="" draggable="false"></button>`;
 return bookPageBtn('prev')+bookPageNextDisabled();
}
// ENCANTERIS14: benvinguda abans d'obrir el llibre. Nom proposat: Na Nura.
function showSchoolWelcome(){
 view='school-welcome';active=null;
 app.innerHTML=`<section class="cm-game"><div class="cm-board cm-school-welcome"><header class="cm-head"><button class="pill" data-back>← TORNAR</button><h1>ESCOLA D’ENCANTERIS</h1><div class="cm-progress" aria-label="${learned.size} de ${SPELLS.length}">${progress()}</div></header><div class="cm-welcome-content"><img class="cm-welcome-guide" src="${ELF.book}" alt="NA NURA" draggable="false"><div class="cm-welcome-dialog"><p class="cm-cartela cm-welcome-lines"><span>HOLA! SOM NA NURA.</span><span>VOLS PRACTICAR UN ENCANTERI AMB JO?</span></p><button type="button" class="cm-welcome-play" data-open-book aria-label="OBRE EL LLIBRE"><span class="cm-welcome-play-icon" aria-hidden="true">▶</span></button></div></div></div></section>${turn()}`;
 bindSchoolControl(app.querySelector('[data-back]'),showHub);
 bindSchoolControl(app.querySelector('[data-open-book]'),showBook);
}
function showBook(){view='book';active=null;
const pageSpells=bookPage?BOOK_PAGE_2:BOOK_PAGE_1;
const bookZones=pageSpells.map(id=>bookHitBtn(id,learned.has(id))).join('');
const bookImg=ASSETS[bookPage?3:2]+(bookPage?BOOK_IMG_2_V:'');
const pageCtrls=bookPageControls();
app.innerHTML=`<section class="cm-game"><div class="cm-board cm-book-board"><header class="cm-head"><button class="pill" data-back>← TORNAR</button><h1>EL LLIBRE D’ENCANTERIS</h1><div class="cm-progress" aria-label="${learned.size} de ${SPELLS.length}">${progress()}</div></header><div class="cm-book-content"><div class="cm-book-space"><div class="cm-book-art${bookPage?' cm-book-art-second':''}"><img src="${bookImg}" alt="LLIBRE D’ENCANTERIS, PÀGINA ${bookPage+1} DE 2" draggable="false">${bookZones}${pageCtrls}<span class="cm-book-page-number" aria-hidden="true">${bookPage+1}/2</span></div></div></div><div class="cm-actions"><button class="gold" data-practice>PRÀCTICA LLIURE</button></div></div></section>${turn()}`;
bindSchoolControl(app.querySelector('[data-back]'),showHub);app.querySelectorAll('[data-page]:not([disabled])').forEach(b=>bindSchoolControl(b,()=>{if(b.dataset.page==='next')goBookPage(1);else if(b.dataset.page==='prev')goBookPage(0);}));app.querySelectorAll('[data-book-spell-id]').forEach(b=>bindSchoolControl(b,()=>{const id=b.dataset.bookSpellId;step=spellIndex(id);if(step<0)return;practice=false;practiceParent='book';tapMode=false;showSpell();}));const b=app.querySelector('[data-practice]');if(b)bindSchoolControl(b,showPractice);}
function showPractice(){view='practice';active=null;practice=false;practiceParent='book';
 window.CMPractica.open({app,spells:SPELLS,reward:REWARD,sceneArt,bind:bindSchoolControl,progress,learn,isLearned:id=>learned.has(id),back:showBook,turn});
}
function sceneArt(s){if(pageFor(SPELLS.indexOf(s)))return extraScene(s);const common=`<defs><radialGradient id="cm-halo"><stop stop-color="#ffdd81" stop-opacity=".9"/><stop offset="1" stop-color="#ffdc82" stop-opacity="0"/></radialGradient><linearGradient id="cm-metal" x1="0" x2="1"><stop stop-color="#77503b"/><stop offset=".45" stop-color="#f3d28e"/><stop offset=".7" stop-color="#a77b43"/><stop offset="1" stop-color="#6c452d"/></linearGradient><linearGradient id="cm-crystal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d5b9ff"/><stop offset=".5" stop-color="#8d63c8"/><stop offset="1" stop-color="#543476"/></linearGradient></defs><rect x="14" y="14" width="372" height="292" rx="105" fill="#20152f" stroke="#9874af" stroke-width="2"/><path d="M42 240Q200 280 358 240" fill="none" stroke="#a77b62" stroke-width="2"/><ellipse cx="200" cy="259" rx="105" ry="17" fill="#140e20" opacity=".8"/>`;
let object='';if(s.id==='llum') object=`<circle class="cm-fx" cx="200" cy="156" r="145" fill="url(#cm-halo)"/><g stroke="#e1bf80" stroke-width="3"><path d="M180 63V52Q200 19 220 52V63" fill="none" stroke-width="6"/><path d="M147 94L163 66H237L253 94Z" fill="url(#cm-metal)"/><path d="M149 94L163 235H237L251 94Z" fill="#48375a" class="cm-glow"/><path d="M150 94H250M163 235H237M171 96L180 235M229 96L220 235" fill="none" stroke-width="6"/><path d="M151 235H249L263 250H137Z" fill="url(#cm-metal)"/><path d="M200 119L211 150L243 155L218 174L225 207L200 190L175 207L182 174L157 155L189 150Z" fill="#d5af69" stroke="#80613c" stroke-width="2"/></g>`;
else if(s.id==='vola')object=`<g class="cm-float"><path d="M83 146Q146 125 200 151Q256 125 317 146L315 226Q254 212 200 239Q146 212 85 226Z" fill="#8155a1" stroke="#d5ac6d" stroke-width="5"/><path d="M94 139Q149 126 200 153Q251 126 306 139V215Q250 207 200 231Q150 207 94 215Z" fill="#f1dcae" stroke="#bd9b67" stroke-width="2"/><path d="M200 153V231M113 159Q151 150 182 166M113 174Q151 165 182 181M219 166Q249 150 286 159M219 181Q249 165 286 174" fill="none" stroke="#9c7658" stroke-width="3"/><path d="M200 161L205 177L223 181L210 192L213 210L200 200L187 210L190 192L177 181L195 177Z" fill="#c99753"/></g><g class="cm-fx" fill="none" stroke="#dab5ff" stroke-width="3" stroke-linecap="round"><path d="M112 228Q44 183 94 129M288 228Q356 183 306 129M151 249Q200 266 249 249"/></g>`;
else if(s.id==='gel')object=`<g stroke="#e0c3ff" stroke-width="2.5" stroke-linejoin="round"><path class="cm-ice" d="M200 54L251 117L236 244L200 268L164 244L149 117Z" fill="url(#cm-crystal)"/><path d="M200 54V268M149 117L200 143L251 117M164 244L200 143L236 244" fill="none"/><path class="cm-ice" d="M149 159L112 129L86 177L110 238L164 251Z" fill="#8059bd"/><path class="cm-ice" d="M252 157L282 124L310 171L290 235L236 252Z" fill="#8059bd"/></g><g class="cm-fx" stroke="#e6fcff" stroke-width="3" stroke-linecap="round">${[[95,87],[306,89],[201,27],[56,195],[343,200]].map(([x,y])=>`<path d="M${x-10} ${y}h20M${x} ${y-10}v20M${x-7} ${y-7}l14 14m-14 0l14 -14"/>`).join('')}</g>`;
else if(s.id==='alohomora')object=`<path d="M102 250V123Q102 48 200 29Q298 48 298 123V250Z" fill="#9a7766" stroke="#d7b18b" stroke-width="6"/><path class="cm-door-hole" d="M128 249V126Q128 72 200 54Q272 72 272 126V249Z" fill="#291838" stroke="#eac17f" stroke-width="3"/><g class="cm-fx"><circle cx="200" cy="155" r="100" fill="url(#cm-halo)"/>${star(200,153,43)}${star(170,110,12)}${star(235,195,14)}</g><g class="cm-door-left"><path d="M128 249V126Q128 72 200 54V249Z" fill="#73508a" stroke="#e7b66b" stroke-width="3"/><path d="M149 239V125Q149 92 184 75V239Z" fill="none" stroke="#b693bf" stroke-width="2"/><circle cx="189" cy="168" r="5" fill="#ffd987"/></g><g class="cm-door-right"><path d="M200 54Q272 72 272 126V249H200Z" fill="#805792" stroke="#e7b66b" stroke-width="3"/><path d="M216 75Q251 92 251 125V239H216Z" fill="none" stroke="#b693bf" stroke-width="2"/><circle cx="211" cy="168" r="5" fill="#ffd987"/></g><path d="M114 252H286" stroke="#efc58a" stroke-width="7"/>`;
else object=`<g class="cm-fx" fill="none" stroke="#ffdea1" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 12"><path d="M306 75Q195 58 92 211M306 140Q190 100 92 211M306 208Q200 240 92 211"/></g><g fill="#f2d69a" stroke="#b68b53" stroke-width="3"><path d="M43 213Q86 192 130 213L118 263H55Z"/><ellipse cx="86" cy="213" rx="44" ry="13" fill="#433153"/><path d="M43 213Q86 244 130 213L118 263H55Z" fill="#b58a54" fill-opacity=".65"/><path d="M60 236h52m-48 12h45"/></g>${[0,1,2].map((i)=>`<g class="cm-accio-gem cm-gem-${i}" style="--dx:${-235+i*21}px;--dy:${116-i*66}px"><path d="M306 ${53+i*66}l23 24-23 27-23-27Z" fill="${['#bcb1ff','#89dfff','#f8c784'][i]}" stroke="#fff0c4" stroke-width="2"/><path d="M306 ${53+i*66}v51M283 ${77+i*66}h46" stroke="#fff5e0" stroke-width="1.5"/></g>`).join('')}<text class="cm-fx" x="87" y="293" fill="#ffe6aa" font-size="25" font-weight="bold" text-anchor="middle">3!</text>`;
return `<svg viewBox="0 0 400 320" aria-hidden="true">${common}${object}<g class="cm-fx">${[[80,60,8],[320,68,12],[64,140,6],[340,158,8],[120,282,7],[288,282,8],[265,42,6],[152,36,7]].map(a=>star(...a)).join('')}</g></svg>`.replace(/cm-(halo|metal|crystal)/g,(_,id)=>`cm-${s.id}-${id}`);}
function extraScene(s){
 const backdrop=`<defs><radialGradient id="cm-extra-light"><stop stop-color="#fff"/><stop offset=".35" stop-color="#bceaff" stop-opacity=".85"/><stop offset="1" stop-color="#c4d7ff" stop-opacity="0"/></radialGradient></defs><rect x="14" y="14" width="372" height="292" rx="105" fill="#20152f" stroke="#9874af" stroke-width="2"/><ellipse cx="200" cy="262" rx="112" ry="17" fill="#140e20"/>`;
 const red=`<image class="cm-extra-red cm-fx" href="${ASSETS[6]}" x="22" y="70" width="350" height="180"/>`;
 const sparkles=`<g class="cm-fx">${[[65,65,8],[327,72,11],[80,235,8],[313,235,9],[200,45,7]].map(a=>star(...a)).join('')}</g>`;
 let art='';
 switch(s.id){
 case 'patronum':art=`<g class="cm-patronum-mist" fill="#6b568f" opacity=".55"><ellipse cx="145" cy="171" rx="97" ry="58"/><ellipse cx="245" cy="154" rx="98" ry="65"/><ellipse cx="200" cy="207" rx="128" ry="42"/></g><circle class="cm-fx cm-patronum-light" cx="200" cy="155" r="145" fill="url(#cm-extra-light)"/>`;break;
 case 'expelliarmus':art=`<g class="cm-extra-wand"><image href="${ASSETS[5]}" x="115" y="105" width="205" height="80"/></g>${red}`;break;
 case 'riddikulus':art=`<g class="cm-extra-spider" transform="translate(200 163)">${[-1,1].map(side=>[0,1,2,3].map(i=>`<path d="M${side*26} ${-21+i*14}Q${side*(60+i*7)} ${-76+i*25} ${side*(96+i*5)} ${-35+i*28}L${side*(116-i*5)} ${-10+i*29}" stroke="#74566b" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')).join('')}<ellipse cy="3" rx="45" ry="42" fill="#846079" stroke="#bd92a9" stroke-width="3"/><ellipse cy="-20" rx="33" ry="29" fill="#a27b85"/><g fill="#fbe3a1"><circle cx="-11" cy="-22" r="6"/><circle cx="11" cy="-22" r="6"/></g><g class="cm-fx" fill="#f2a5de" stroke="#ffde8e" stroke-width="2">${[-1,1].map(side=>[0,1,2,3].map(i=>`<g transform="translate(${side*(116-i*5)} ${-10+i*29})"><rect x="-10" y="-6" width="21" height="9" rx="4"/><circle cx="-5" cy="7" r="3"/><circle cx="6" cy="7" r="3"/></g>`).join('')).join('')}<path d="M-12 -7Q0 9 12 -7" fill="none" stroke="#fff0c1" stroke-width="4"/></g></g>`;break;
 case 'protego':art=`<path d="M200 86L220 134 272 140 233 173 246 225 200 197 154 225 167 173 128 140 180 134Z" fill="#e6b961" stroke="#fff0b0" stroke-width="4"/><g class="cm-fx cm-extra-shield"><circle cx="200" cy="157" r="126" fill="#73a9f5" fill-opacity=".2" stroke="#cceeff" stroke-width="6"/><circle cx="200" cy="157" r="116" fill="none" stroke="#f8edff" stroke-width="2" stroke-dasharray="5 10"/></g>`;break;
 case 'stupefy':art=`<g class="cm-extra-dummy"><path d="M200 174V250M151 250H249" stroke="#b89462" stroke-width="10" stroke-linecap="round"/><circle cx="200" cy="120" r="58" fill="#caa06a" stroke="#f3d9a2" stroke-width="5"/><circle cx="200" cy="120" r="37" fill="#8b5274"/><path d="M200 66V174M146 120H254" stroke="#f3d9a2" stroke-width="4"/><circle cx="200" cy="120" r="13" fill="#ffe3a2"/></g>${red}`;break;
 case 'obliviate':art=`<g class="cm-extra-memory">${[[112,128,'★'],[207,99,'☾'],[288,168,'✿'],[168,221,'♪']].map(([x,y,t],i)=>`<g class="cm-memory-bubble" style="--i:${i}"><circle cx="${x}" cy="${y}" r="35" fill="#a88bd6" fill-opacity=".45" stroke="#eee3ff" stroke-width="2"/><text x="${x}" y="${y+10}" fill="#ffe7a4" font-size="29" text-anchor="middle">${t}</text></g>`).join('')}</g><circle class="cm-fx" cx="200" cy="155" r="120" fill="url(#cm-extra-light)"/>`;break;
 }
 return `<svg viewBox="0 0 400 320" aria-hidden="true">${backdrop}${art}${sparkles}</svg>`;
}
function nextInBook(i){return i<SPELLS.length-1?i+1:-1;}
function showSpell(){if(hintTimer){clearTimeout(hintTimer);hintTimer=null;}view='spell';visited=0;success=false;active=null;last=null;ink=[];const s=SPELLS[step];const points=s.points.map(p=>p.join(',')).join(' ');const learnMode=!practice;const nextStep=nextInBook(step);app.innerHTML=`<section class="cm-game"><div class="cm-board${practice?' cm-spell-practice':''}"><header class="cm-head"><button class="pill" data-back>← TORNAR</button><h1>ESCOLA D’ENCANTERIS</h1><div class="cm-progress" aria-label="${learned.size} de ${SPELLS.length}">${progress()}</div></header><p class="cm-cartela" aria-live="polite">${s.instruction}</p><div class="cm-content"><section class="cm-panel cm-paper"><h2 class="cm-spell-name${s.name.length>15?' cm-long':''}">${s.name}</h2><svg class="cm-trace" viewBox="0 0 400 300" aria-label="EL CAMÍ DE LA VARETA"><polyline class="cm-guide" points="${points}"/><g class="cm-wand-fx" aria-hidden="true"><polyline class="cm-ink-glow" points=""/><polyline class="cm-ink" points=""/><polyline class="cm-ink-core" points=""/><g class="cm-wand-bursts"/></g><g class="cm-wand-tip" aria-hidden="true" display="none"><circle r="19" fill="#efbbff" opacity=".28"/><circle r="8" fill="#fff4bf" stroke="#a868a8" stroke-width="1.5"/><path d="M0 -16L3 -4 13 0 3 4 0 16 -3 4 -13 0 -3 -4Z" fill="#fffbea" stroke="#b87e38" stroke-width="1"/></g>${s.points.map(([x,y],i)=>`<g data-node-group="${i}"><image class="cm-node-emblem" href="${MAGIC.target}" x="${x-26}" y="${y-26}" width="52" height="52" display="none" pointer-events="none"/><circle class="cm-node-halo" cx="${x}" cy="${y}" r="18" fill="#ffdc71" stroke="#b57a21" stroke-width="1.5" opacity=".8" display="none" pointer-events="none"/><circle class="cm-node" data-node="${i}" cx="${x}" cy="${y}" r="12"/><text class="cm-node-label" x="${x}" y="${y}">${i+1}</text></g>`).join('')}</svg></section><section class="cm-panel cm-result" data-spell="${s.id}"><div class="cm-vector">${sceneArt(s)}</div><img class="cm-reward-art" src="${REWARD[s.id]}" alt="" draggable="false"><img class="cm-reward-burst" src="${MAGIC.burst}" alt="" draggable="false"><img class="cm-spell-elf" src="${ASSETS[1]}" alt="" draggable="false"><p>${s.before}</p></section></div><div class="cm-actions">${practice?'<button class="cm-hint-btn" data-hint>PISTA</button>':''}${learnMode?`<button data-mode>${tapMode?'DIBUIXAR':'TOCAR ELS PUNTS'}</button>`:''}<button data-retry>TORNAR A PROVAR</button>${practiceParent!=='practice'?'<button data-book-done hidden>TORNA AL LLIBRE</button>':''}${learnMode&&nextStep>=0?'<button class="gold" data-next-spell hidden>SEGÜENT ENCANTERI</button>':''}${practiceParent==='practice'?'<button class="gold" data-practice-done hidden>TORNAR A PRÀCTICA</button>':''}</div></div></section>${turn()}`;
bindSchoolControl(app.querySelector('[data-back]'),practice&&practiceParent==='practice'?showPractice:showBook);bindSchoolControl(app.querySelector('[data-retry]'),showSpell);const modeBtn=app.querySelector('[data-mode]');if(modeBtn)bindSchoolControl(modeBtn,()=>{tapMode=!tapMode;showSpell();});const hintBtn=app.querySelector('[data-hint]');if(hintBtn)bindSchoolControl(hintBtn,()=>{const board=app.querySelector('.cm-board');board.classList.add('cm-hint-on');if(hintTimer)clearTimeout(hintTimer);hintTimer=setTimeout(()=>{board.classList.remove('cm-hint-on');hintTimer=null;},2400);});const bookDone=app.querySelector('[data-book-done]');if(bookDone)bindSchoolControl(bookDone,()=>{if(!success)return;bookPage=pageFor(step);showBook();});const nextSpell=app.querySelector('[data-next-spell]');if(nextSpell)bindSchoolControl(nextSpell,()=>{if(!success||nextStep<0)return;step=nextStep;bookPage=pageFor(step);practice=false;practiceParent='book';tapMode=false;showSpell();});const practiceDone=app.querySelector('[data-practice-done]');if(practiceDone)bindSchoolControl(practiceDone,()=>{if(!success)return;showPractice();});if(tapMode)app.querySelector('.cm-cartela').textContent='TOCA ELS PUNTS PER ORDRE!';bindTrace();}
function bindTrace(){const svg=app.querySelector('.cm-trace'),s=SPELLS[step],guide=s.points;const toPoint=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y];};
// Show one marker per coordinate; repeated closing points appear only when reached.
const groups=[...svg.querySelectorAll('[data-node-group]')];
// Visual only. At most one burst per accepted point; all nodes disappear on navigation/retry.
const layers=[...svg.querySelectorAll('.cm-ink-glow,.cm-ink,.cm-ink-core')];
const magic=window.CMVareta?.mount(app.querySelector('.cm-result'),s.id,false,bindSchoolControl);
const screen=([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM());return [p.x,p.y]};
const bursts=svg.querySelector('.cm-wand-bursts'),tip=svg.querySelector('.cm-wand-tip');
function spark(p){const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','cm-wand-burst');g.setAttribute('transform',`translate(${p[0]} ${p[1]})`);g.innerHTML=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+.2;return `<g class="cm-wand-spark" style="--sx:${Math.cos(a)*38}px;--sy:${Math.sin(a)*38}px"><path d="M0 -5 1.5 -1.5 5 0 1.5 1.5 0 5 -1.5 1.5 -5 0 -1.5 -1.5Z" fill="${i%2?'#df9afb':'#fff1ae'}" stroke="#a87958" stroke-width=".6"/></g>`;}).join('');bursts.append(g);}
function showTip(p){tip.setAttribute('display',p&&!success?'inline':'none');if(p)tip.setAttribute('transform',`translate(${p[0]} ${p[1]})`);}
function draw(){const path=(success?[...ink,guide.at(-1)]:ink).map(p=>p.join(',')).join(' ');layers.forEach(el=>el.setAttribute('points',path));const visible=new Map();guide.forEach((p,i)=>{const key=p.join(',');if(!visible.has(key)||i<=visited)visible.set(key,i);});groups.forEach((group,i)=>{const shown=visible.get(guide[i].join(','))===i,next=i===visited;group.setAttribute('display',shown?'inline':'none');const el=group.querySelector('[data-node]');el.classList.toggle('done',i<visited);el.classList.toggle('next',next);group.querySelector('.cm-node-halo').setAttribute('display',next?'inline':'none');group.querySelector('.cm-node-emblem').setAttribute('display',next?'inline':'none');});}
draw();
function finish(){if(success)return;success=true;magic?.cast(screen(guide.at(-1)));showTip(null);const wasNew=!learned.has(s.id);learn(s.id);active=null;last=null;const result=app.querySelector('.cm-result');result.querySelector('.cm-spell-elf').src=wasNew&&learned.size===SPELLS.length?ELF.celebrate:['alohomora','gel'].includes(s.id)?ELF.surprised:ELF.happy;result.classList.add('is-magic');app.querySelector('.cm-result p').textContent=s.after;if(practice)app.querySelector('.cm-cartela').textContent='MOLT BÉ!';else app.querySelector('.cm-cartela').textContent=s.after;app.querySelector('.cm-progress').textContent=progress();app.querySelector('.cm-progress').setAttribute('aria-label',`${learned.size} de ${SPELLS.length}`);if(practiceParent!=='practice')app.querySelector('[data-book-done]')?.removeAttribute('hidden');if(!practice&&nextInBook(step)>=0)app.querySelector('[data-next-spell]')?.removeAttribute('hidden');if(practiceParent==='practice')app.querySelector('[data-practice-done]')?.removeAttribute('hidden');app.querySelector('[data-hint]')?.setAttribute('hidden','');app.querySelector('[data-mode]')?.setAttribute('disabled','');}
function accept(p){if(visited<guide.length&&dist(p,guide[visited])<=tol){spark(guide[visited]);visited++;magic?.trace(screen(p),visited/guide.length);if(visited===guide.length)finish();} }
function segment(a,b){const length=dist(a,b);const n=Math.max(1,Math.ceil(length/8));for(let i=1;i<=n&&!success;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];accept(p);if(ink.length<3000)ink.push(p);}draw();}
function down(e){if(success||active!==null||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;const p=toPoint(e);if(dist(p,guide[visited])>tol){app.querySelector('.cm-cartela').textContent='COMENÇA PEL PUNT QUE BRILLA!';return;}e.preventDefault();if(tapMode){accept(p);ink=guide.slice(0,visited);draw();return;}active=e.pointerId;last=p;ink.push(p);accept(p);draw();showTip(p);if(!success)svg.setPointerCapture(e.pointerId);}
function move(e){if(e.pointerId!==active||success)return;e.preventDefault();const p=toPoint(e);segment(last,p);last=p;showTip(p);}
function stop(e){if(e.pointerId!==active)return;if(e.type==='pointerup'&&!success&&last)segment(last,toPoint(e));active=null;last=null;showTip(null);magic?.trace(null);if(!success)app.querySelector('.cm-cartela').textContent='CONTINUA DEL PUNT QUE BRILLA!';}
svg.addEventListener('pointerdown',down);svg.addEventListener('pointermove',move);for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,stop);}
if(window.parent!==window){app.innerHTML='<div class="world"><button class="pill" data-loading-back style="position:absolute;top:12px;left:12px">← TORNAR</button><p>LA MÀGIA JA ARRIBA...</p></div>';bindClickOnly(app.querySelector('[data-loading-back]'),returnArrival);}
const rushFromBook = window.parent !== window && new URLSearchParams(location.search).get('entrada') === 'llibre';
const castleWarmSources = [...ASSETS,...Object.values(REWARD),...Object.values(ELF),...Object.values(MAGIC),...window.CMPractica.assets];
const decodeCastleAsset = src => {const image=new Image();image.src=src;return image.decode();};
Promise.all((rushFromBook ? [ASSETS[0]] : castleWarmSources).map(decodeCastleAsset)).then(()=>{
 showHub();
 if(rushFromBook) {
   const later = window.requestIdleCallback || ((fn)=>setTimeout(fn,440));
   later(()=>{for(const src of castleWarmSources.slice(1)) decodeCastleAsset(src).catch(()=>{});});
 }
}).catch(()=>{app.innerHTML='<div class="world"><p>NO PUC CARREGAR EL CASTELL.</p><button class="pill" data-load-retry>TORNAR A PROVAR</button>'+(window.parent!==window?'<button class="pill" data-loading-back>← TORNAR</button>':'')+'</div>';bindButton(app.querySelector('[data-load-retry]'),()=>location.reload());const back=app.querySelector('[data-loading-back]');if(back)bindClickOnly(back,returnArrival);});
})();
