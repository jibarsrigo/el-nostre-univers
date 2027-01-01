'use strict';
/* FASE 2 — aventures il·lustrades, jocs i escola màgica. Reutilitza el mapa de Fase 1. */
const f2={match:[],flipped:[],busy:false,attempts:0,word:'',letters:new Set(),find:new Set(),pieces:new Set(),starlit:new Set(),school:0,libraryKeySession:false,bibForestKey:false,bibForestHide:'forest',bibForestKeySpot:null,bibForestKeyAnchor:null,bibForestChestPrompt:false,rabbitCau:{found:false,wrong:null}};
const BIB_LIBRARY_CTX=new Set(['library','attic','libraryChest','libraryChestHub','marPipa','book','letter','window','libraryForest','bibForestCabin','bibForestBird','bibForestWater','monsterHub','rabbit','contes','lector','monster','jocsMonstreMenja','jocsMaquinaFrases','jocsTraductorMagic','quinaCartaHub','jocsQuinaCarta','jocsQuinaCartaManca','jocsOnDormLluna','jocsDarreraCarta']);
const BIB_FOREST_HIDES=['forest','cabin','bird','water'];
const BIB_FOREST_KEY_SPOTS=[[72,448,152,518],[128,358,208,428],[248,428,328,498],[388,448,468,518],[638,372,718,442],[692,488,772,558],[872,478,952,548]];
function bibInLibraryContext(prev){if(BIB_LIBRARY_CTX.has(prev))return true;return prev==='jocsPuzle'&&(jocs.puzle.viaChestHub||state.history.includes('libraryChestHub'))}
function bibHasLibraryKey(){return !!(f2.bibForestKey||f2.libraryKeySession)}
// El cofre i els seus jocs són permanents. El passe és per a una sola volta.
function bibVolta(){
 const ed=progresObreEdicio();
 return ed?gaPasseEstat(ed.p.granAventura):null;
}
function bibCofreObert(v=bibVolta()){
 return !!(state.unlocked['library-chest']||state.unlocked['library-ga-pass']||v?.iniciada||v?.segellat);
}
function bibHasGaPass(v=bibVolta()){return !!v&&!v.segellat&&bibCofreObert(v)}
function bibDesaDistintius(...noms){
 try{
  const raw=localStorage.getItem(KEY),antics=JSON.parse(raw??'{}');
  if(!progresValidaV1({[KEY]:antics}))return false;
  const nous={...antics};
  for(const nom of noms)nous[nom]=true;
  const txt=JSON.stringify(nous);
  if(!progresValidaV1({[KEY]:nous})||localStorage.getItem(KEY)!==raw)return false;
  if(!noms.every(k=>antics[k]))localStorage.setItem(KEY,txt);
  if(localStorage.getItem(KEY)!==txt)return false;
  Object.assign(state.unlocked,nous);
  return true;
 }catch{return false}
}
function bibGastaClau(){f2.libraryKeySession=false;bibResetForestSession()}
// El permís de 0A7 només dura fins al primer avís o fins a sortir de la pàgina.
// El comprovant també detecta un canvi que encara no ha emès «storage».
const bibMarcaPasse='nostre-restauracio-verificada-v2';
let bibSessioPasse=new AbortController();
const bibVersioPasse=(()=>{
 try{return localStorage.getItem(bibMarcaPasse)}catch{return undefined}
})();
function bibAturaPasse(){bibSessioPasse.abort()}
window.addEventListener('pagehide',bibAturaPasse,{once:true});
window.addEventListener('storage',e=>{
 if(e.storageArea===localStorage&&[null,bibMarcaPasse,'nostre-restauracio-v1'].includes(e.key))bibAturaPasse();
});
// Hi ha diàlegs que també fan inert el joc. Quan es tanquen, només
// s'admeten gestos nous. Els anteriors conserven el senyal cancel·lat.
new MutationObserver(()=>{
 bibAturaPasse();
 if(!document.getElementById('app').inert)bibSessioPasse=new AbortController();
}).observe(document.getElementById('app'),{attributes:true,attributeFilter:['inert']});
function bibIntentPasse(selector){
 return {vista:app.querySelector(selector),signal:bibSessioPasse.signal};
}
function bibPasseVigent(intent){
 try{
  return !!intent?.vista&&app.contains(intent.vista)&&!intent.signal.aborted&&!app.inert&&
   document.getElementById('restauracio').hidden&&Restauracio.disponible()&&
   bibVersioPasse!==undefined&&localStorage.getItem(bibMarcaPasse)===bibVersioPasse;
 }catch{return false}
}
// Només les escriptures del passe necessiten exclusió entre pestanyes.
// Dins el torn rellegim la volta i el traçat i escrivim sense cap espera.
async function bibTornPasse(intent,fn){
 if(!bibPasseVigent(intent))return;
 const avisa=text=>{
  if(!bibPasseVigent(intent))return;
  const p=intent.vista.querySelector('p');
  if(p){p.setAttribute('role','status');p.textContent=text}else notify(text);
 };
 try{
  if(typeof navigator.locks?.request!=='function'){
   avisa('NO S’HA DESAT. PER SEGURETAT, EMPRA UN NAVEGADOR ACTUALITZAT.');
   return;
  }
  await navigator.locks.request('univers-ga-passe-v1',{signal:intent.signal},pany=>{
   if(!pany||pany.mode!=='exclusive')return avisa('NO S’HA POGUT CONFIRMAR. TORNA-HO A PROVAR.');
   if(bibPasseVigent(intent))fn();
  });
 }catch{avisa('NO S’HA POGUT CONFIRMAR. TORNA-HO A PROVAR.')}
}
function bibActualitzaPasse(){
 try{
  const fitxes=JSON.parse(localStorage.getItem(KEY)??'{}');
  if(!progresValidaV1({[KEY]:fitxes}))return;
  for(const nom of Object.keys(fitxes)){
   if(nom==='library-chest'||nom==='library-ga-pass'||nom.startsWith('ga-cel-L'))state.unlocked[nom]=true;
  }
 }catch{}
}
window.addEventListener('storage',e=>{
 if(e.key===KEY)bibActualitzaPasse();
 if(e.key===PROGRES_LS_KEY&&bibHasLibraryKey()){
  try{
   const abans=JSON.parse(e.oldValue)?.granAventura?.lap||1;
   const ara=JSON.parse(e.newValue)?.granAventura?.lap||1;
   if(ara>abans)bibGastaClau();
  }catch{}
 }
});
function bibAcceptaPasse(){
 if(state.place!=='libraryChest'||!bibHasLibraryKey())return;
 const lap=f2.passeVolta,intent=bibIntentPasse('.g7prize');
 if(!bibPasseVigent(intent))return;
 if(lap===1&&state.step!==2)return;
 const acaba=ok=>{
  if(!bibPasseVigent(intent))return;
  if(!ok){notify('NO S’HA POGUT CONFIRMAR EL PASSE. TORNA-HO A PROVAR.');return}
  f2.passeVolta=null;bibGastaClau();leaveTo('libraryChestHub');
 };
 const accepta=()=>bibTornPasse(intent,()=>{
  if(state.place!=='libraryChest'||f2.passeVolta!==lap||!bibHasLibraryKey())return;
  if(lap===1)return acaba(state.step===2&&bibVolta()?.lap===1&&bibDesaDistintius('library-chest','library-ga-pass'));
  acaba(gaPasseRenova(lap).ok);
 });
 if(lap===1)return accepta();
 if(lap>1)granAventuraUiEnsure(accepta);
}
function bibPasseCard(){
 if(!bibVolta()?.segellat)return '';
 return jocsLupaCard('ga-passe-nou',bibHasLibraryKey()?'OBRE EL PASSE':'PASSE NOU',
  `<span class="jocs-lupa-card-thumb gp-key"><img src="${BIB_KEY_ART}" alt=""></span>`);
}
function bibPickKeyAnchor(hide){const pool=BIB_KEY_ANCHOR_POOLS[hide];return pool?pool[Math.floor(Math.random()*pool.length)]:null}
function bibResetForestSession(){f2.bibForestKey=false;f2.bibForestChestPrompt=false;f2.bibForestHide=BIB_FOREST_HIDES[Math.floor(Math.random()*BIB_FOREST_HIDES.length)];f2.bibForestKeySpot=BIB_FOREST_KEY_SPOTS[Math.floor(Math.random()*BIB_FOREST_KEY_SPOTS.length)];f2.bibForestKeyAnchor=f2.bibForestHide==='forest'?null:bibPickKeyAnchor(f2.bibForestHide)}
function bibEnsureKeyAnchor(){if(f2.bibForestHide==='forest')return;if(!f2.bibForestKeyAnchor)f2.bibForestKeyAnchor=bibPickKeyAnchor(f2.bibForestHide)}
function bibForestGoChest(){f2.bibForestChestPrompt=false;bibCofreObert()?go('libraryChestHub'):go('libraryChest')}
function bibOnEnterLibrary(){const p=state.previous;if(bibInLibraryContext(p))return;f2.libraryKeySession=false;bibResetForestSession();let migrated=false;if(state.unlocked['library-chest-key']){delete state.unlocked['library-chest-key'];migrated=true}if(state.unlocked['library-chest']&&!state.unlocked['library-ga-pass']){state.unlocked['library-ga-pass']=true;migrated=true}if(migrated)persist()}
const esc2=strip;
const f2Pics={monster:['monstret.svg','monstret-2.svg','monstret-3.svg'],rabbit:['conill-0.svg','conill-1.svg','conill-2.svg','conill-3.svg'],nest:['niu-0.svg','niu-1.svg','niu-2.svg','niu-3.svg']};
const names2={school:'L’ESCOLA DE LA LLUM',monster:'EL MONSTRET MENJAPÀGINES',rabbit:'EL CONILL VALENT',nest:'EL NIU DEL BOSC',pairs:'LES PARELLES MÀGIQUES',words:'PARAULES SECRETES',search:'EL BOSC AMAGAT',spell:'LA SALA DELS ENCANTERIS',quest:'LA LLUM DEL BOSC',finale:'LA FESTA DE LES ESTRELLES'};
const actionOld=actionF1, hotspotOld=hotspotF1;
// Entrades noves col·locades sobre elements visibles de la il·lustració original.
hotspots.library.push(['monster','LLIBRES MOSSEGATS AL TERRA','rect',[298,712,492,868]],['rabbit','EL CONILL QUE DORM','rect',[55,755,285,932]]);
hotspots.tower.push(['nest','EL MIRADOR MÀGIC','rect',[308,50,630,228]],['pairs','ELS OBJECTES MÀGICS','rect',[900,570,1065,805]],['experiments','EL LLIBRE DELS EXPERIMENTS','rect',[8,24,220,420]],['lupa','LA LUPA MÀGICA','rect',[680,600,870,780]]);
hotspots.workshop.push(['search','LA CAPSA DE JOCS','rect',[1235,310,1455,445]]);
// El mussol de la torre condueix a l'escola (la carta antiga és a la biblioteca).
function hotspot(id){if(state.place==='library'&&id==='owl'){if(typeof mussolTryOwl==='function'&&mussolTryOwl('L'))return;return hotspotOld(id)}if(state.place==='tower'&&id==='owl'){if(typeof mussolTryOwl==='function'&&mussolTryOwl('I'))return;return go('school')}if(state.place==='library'&&id==='ladder'){if(typeof lxOnLadder==='function')lxOnLadder();return goF2('attic')}if(state.place==='library'&&id==='chest')return bibCofreObert()?go('libraryChestHub'):go('libraryChest');if(state.place==='library'&&id==='window')return goF2('libraryForest');if(state.place==='library'&&id==='cards'){go('quinaCartaHub');return}if(state.place==='library'&&id==='monster'){f2.pieces.clear();go('monsterHub');return}if(state.place==='library'&&id==='rabbit')return go('rabbit');if(state.place==='tower'&&id==='experiments')return openExperimentsBook();if(state.place==='tower'&&['school','pairs'].includes(id))return go(id);if(state.place==='workshop'&&id==='search')return go(id);return hotspotOld(id)}
// Manté la torre muntada mentre el llibre és obert. Les anotacions viuen dins el marc.
function openExperimentsBook(){
 const entry=app.querySelector('[data-hotspot="experiments"]');
 const room=entry?.closest('.world');
 if(!room||room.inert||document.querySelector('dialog[open]'))return;
 const panel=document.createElement('dialog');
 panel.setAttribute('aria-label','El llibre dels experiments');
 panel.style.cssText='position:fixed;z-index:1000;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#211734;color:#ffecbc;overflow:hidden';
 const back=document.createElement('button');
 back.type='button';
 back.className='pill';
 back.textContent='← TORRE';
 back.style.cssText='position:absolute;top:max(5px,env(safe-area-inset-top));left:max(7px,env(safe-area-inset-left));min-height:44px;padding:5px 12px;z-index:1';
 const info=document.createElement('p');
 info.setAttribute('role','status');
 info.style.cssText='position:absolute;top:45%;width:100%;text-align:center';
 info.textContent='OBRIM EL LLIBRE…';
 const focusLife=new AbortController();
 const frame=document.createElement('iframe');
 frame.title='El llibre dels experiments';
 frame.style.cssText='display:block;width:100%;height:100%;border:0';
 frame.onload=()=>{
  const doc=frame.contentDocument;
  if(!doc?.getElementById('book')){
   frame.remove();
   info.textContent='NO S’HA POGUT OBRIR EL LLIBRE.';
   return;
  }
  info.remove();
  // El botó global torna el focus al marc. Conservam també el control de dins.
  let left, resume;
  doc.addEventListener('focusout',e=>{left=e.target});
  doc.addEventListener('focusin',()=>{left=resume=null});
  document.addEventListener('focusin',e=>{
   const target=resume;
   resume=e.target.matches('[data-enu-fullscreen-recover]')?left:null;
   left=null;
   if(e.target===frame&&document.fullscreenElement&&panel.open&&frame.isConnected&&
      doc.activeElement===doc.body&&target?.isConnected&&!target.closest('[hidden],[inert],:disabled')){
    target.focus({preventScroll:true});
   }
  },{signal:focusLife.signal});
  frame.contentWindow.addEventListener('pagehide',()=>focusLife.abort(),{once:true});
  // Esc dins el quadern primer cancel·la el gest o tanca COMPARA.
  doc.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||e.repeat||doc.querySelector('#album[open],#touch.moving'))return;
   e.preventDefault();
   panel.close();
  },true);
 };
 frame.src='experiments/index.html?v=experiments01-r3-ombres-calc-p2';
 back.onclick=()=>panel.close();
 panel.onkeydown=e=>{if(e.key==='Escape'&&!e.repeat){e.preventDefault();panel.close()}};
 panel.onclose=()=>{
  focusLife.abort();
  panel.remove();
  room.inert=false;
  if(entry.isConnected)entry.focus({preventScroll:true});
 };
 panel.append(info,frame,back);
 room.after(panel);
 room.inert=true;
 // Un diàleg modal quedaria darrere l’arrel quan es recuperàs la pantalla completa.
 panel.show();
 back.focus({preventScroll:true});
}
function goF2(place){if(place==='rabbit')f2.rabbitCau={found:false,wrong:null};go(place)}
function art2(file,alt='',cls='story-illustration'){return `<img class="${cls}" src="imagenes/${file}" alt="${esc2(alt)}">`}
/* MEJORA01 + FIX01: marc vidre, capçalera i X d’accés/hub. No toca state ni action/back globals. */
function universVidreSceneBg(bg) {
  return `background-image:url('${IMG(bg)}');background-size:cover;background-position:center`;
}
function universVidreCloseBtn(action) {
  if (!action) return '';
  return `<button type="button" class="univers-vidre-close" data-action="${action}" aria-label="Tancar">×</button>`;
}
function universNavGuide(text) {
  return `<div class="univers-vidre-footer"><div class="univers-vidre-guide"><img src="imagenes/personatges/personatge-guineu.webp" alt="EN ROSSET" draggable="false" decoding="async"><p class="univers-vidre-bubble" role="note">${strip(text)}</p></div></div>`;
}
function universVidreHeading(title) {
  const t = strip(title || '');
  return `<div class="f2-heading univers-vidre-heading"><span class="f2-kicker">✦ EL NOSTRE UNIVERS ✦</span>${t ? `<h2>${t}</h2>` : ''}</div>`;
}
function universVidreHubCloseAction() {
  const map = {
    jocsLupa: 'end-jocs-lupa',
    bolaMagicaHub: 'bm-exit-tower',
    quinaCartaHub: 'back',
    monsterHub: 'back',
    libraryChestHub: 'library-chest-hub-exit',
    jocs: 'back',
  };
  return map[state.place] || null;
}
function universVidrePrepCloseAction(explicit) {
  if (explicit) return explicit;
  const p = state.place;
  if (p === 'jocsDetectiu') return 'pd-back-lupa';
  if (p === 'pairs') return 'end-pairs';
  if (p === 'jocsQuinaCarta' || p === 'jocsQuinaCartaManca' || p === 'jocsOnDormLluna') return 'qcf-hub';
  if (p === 'jocsMonstreMenja' || p === 'jocsMaquinaFrases') return 'monster-hub-go';
  if (p === 'jocsTraductorMagic') return 'traductor-library';
  if (p === 'bolaMagicaPrep') return 'bm-exit-tower';
  if (p === 'miradorBoscPrep') return 'mb-exit-tower';
  if (p === 'telescope') return 'back';
  if (p === 'jocsOmbres') return 'end-jocs-ombres';
  if (p === 'jocsDiferencies') return 'end-jocs-diferencies';
  return null;
}
function universVidrePrepInjectChrome(innerHtml, title, closeAction) {
  const act = universVidrePrepCloseAction(closeAction);
  const chrome = universVidreCloseBtn(act) + universVidreHeading(title);
  const cardOpen = /<div class="dif-ready-card(?:\s[^"]*)?">/;
  if (cardOpen.test(innerHtml)) {
    return innerHtml.replace(cardOpen, (open) => {
      const tagged = open.includes('univers-vidre-prep-card')
        ? open
        : open.replace('dif-ready-card', 'dif-ready-card univers-vidre-prep-card');
      return tagged.replace(/>$/, `>${chrome}`);
    });
  }
  return `<div class="dif-ready dif-ready--uv-fallback"><div class="dif-ready-card univers-vidre-prep-card">${chrome}${innerHtml}</div></div>`;
}
function universVidrePrepScene(title, innerHtml, bg, extraCls, closeAction) {
  const body = universVidrePrepInjectChrome(innerHtml, title, closeAction);
  const cls = `f2-scene univers-vidre-prep ${extraCls || ''}`.trim();
  return `<div class="${cls}" style="${universVidreSceneBg(bg || 'biblioteca')}">${body}</div>`;
}
function universVidreHubFooter(cls, artHTML, caption, actions) {
  const tokens = new Set(String(cls).split(/\s+/));
  const kind = state.place;
  const rules = {
    jocsLupa: { cls:'jocs-lupa', menu:'jocs-lupa-menu', back:'end-jocs-lupa', msg:'TRIA UNA AVENTURA DE LA TORRE!' },
    quinaCartaHub: { cls:'qcf-hub', menu:'jocs-lupa-menu', back:'back', msg:'TRIA UNA AVENTURA!' },
    monsterHub: { cls:'jocs-lupa', menu:'jocs-lupa-menu', back:null, msg:'TRIA UNA AVENTURA!' },
    libraryChestHub: { cls:'jocs-chest-hub', menu:'jocs-lupa-menu', back:null, msg:'TRIA UN JOC DEL COFRE!' },
    bolaMagicaHub: { cls:'bm-scene--hub', menu:'bm-hub-menu', back:'bm-exit-tower', msg:null },
    jocs: { cls:'jocs-hub', menu:'jocs-menu', back:'back', msg:'TRIA UN JOC!' }
  };
  const r = Object.hasOwn(rules, kind) ? rules[kind] : null;
  if (!r || !tokens.has(r.cls) || !String(artHTML).includes(r.menu)) return null;
  // Preserve all unexpected caption markup / actions (future changes fail closed).
  const c = String(caption || '').trim(), a = String(actions || '').trim();
  const simple = c.match(/^<p>([^<>]+)<\/p>$/);
  if (c && !simple) return null;
  if (r.msg && simple && simple[1] !== r.msg) return null;
  const text = simple ? simple[1] : r.msg;
  if (!text) return null;
  const ids = [...a.matchAll(/\bdata-action="([^"]+)"/g)].map(m=>m[1]);
  // A return is removed only for one expected original button; real actions stay intact.
  const simpleBack = a.match(/^<button\b[^<>]*>[^<>]*<\/button>$/);
  const reserve = !!(c && r.back && simpleBack && ids.length === 1 && ids[0] === r.back &&
    (a.match(/<button\b/g)||[]).length === 1);
  const guide = `<div class="univers-vidre-guide"><img src="imagenes/personatges/personatge-guineu.webp" alt="EN ROSSET" draggable="false" decoding="async"><p class="univers-vidre-bubble" role="note">${text}</p></div>`;
  if (reserve) {
    // Keep the approved R5 geometry. These hidden boxes have NO action and are inert.
    const spacer = a.replace(/\sdata-action="[^"]*"/g,'');
    return `<div class="univers-vidre-footer univers-vidre-footer--reserve"><div class="f2-story univers-vidre-space" inert aria-hidden="true">${c}</div><div class="f2-actions univers-vidre-space" inert aria-hidden="true">${spacer}</div>${guide}</div>`;
  }
  // Hubs previously without enough footer space use a normal flow row, not overlap.
  return `<div class="univers-vidre-footer">${guide}</div>${a ? `<div class="f2-actions">${a}</div>` : ''}`;
}
function f2Scene(title,artHTML,caption,actions,bg='biblioteca',cls=''){const vidre=universVidreHubFooter(cls,artHTML,caption,actions);if(vidre){const closeAct=universVidreHubCloseAction();return `<div class="f2-scene ${cls} univers-vidre-hub" style="${universVidreSceneBg(bg)}"><div class="f2-window univers-vidre-panel">${universVidreCloseBtn(closeAct)}${universVidreHeading(title)}<div class="f2-illustrated">${artHTML}</div>${vidre}</div></div>`}const background=IMG(bg);return `<div class="f2-scene ${cls}" style="background-image:linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${background}')">${topbar(state.place)}<div class="f2-window"><div class="f2-heading"><span class="f2-kicker">✦ EL NOSTRE UNIVERS ✦</span><h2>${title}</h2></div><div class="f2-illustrated">${artHTML}</div><div class="f2-story" aria-live="polite">${caption}</div><div class="f2-actions">${actions}</div></div></div>`}
const f2btn=(txt,act)=>`<button type="button" class="f2-btn" data-action="${act}">${txt}</button>`;
const f2back=()=>f2btn('← TORNAM','back');
const PAIRS_STAR='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 2 37 22 52 12 42 27 62 32 42 37 52 52 37 42 32 62 27 42 12 52 22 37 2 32 22 27 12 12 27 22Z"/></svg>';
const svgWrap=(inside,view='0 0 880 450')=>`<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Il·lustració interactiva">${inside}</svg>`;
const glow=(x,y,n=1)=>`<g transform="translate(${x} ${y}) scale(${n})" fill="#ffed99"><circle r="7"/><path d="M0-23L5-5 23 0 5 5 0 23-5 5-23 0-5-5Z"/></g>`;
function monsterIllustration(stage){const repaired=stage>=3;const body=art2(f2Pics.monster[Math.min(stage,2)],'Monstret travesser de les pàgines','f2-character');return `<div class="f2-comic"><div class="f2-paper ${repaired?'fixed':''}"><div class="f2-rip">${repaired?'📖':'📄'}</div><div class="f2-lines"></div><span>${repaired?'EL CONTE ESTÀ CURAT!':'OH! FALTEN PÀGINES!'}</span></div>${stage===2?`<div class="f2-pieces">${['📄','📃','📜'].map((v,i)=>`<button class="f2-piece" data-piece="${i}" ${f2.pieces.has(i)?'disabled':''} aria-label="Trobar pàgina ${i+1}">${f2.pieces.has(i)?'✓':v}</button>`).join('')}</div>`:''}${body}<span class="f2-spark">✦ ✧ ✦</span></div>`}
function monsterScene(){const s=state.step,done=state.unlocked.monster;let text=['ALGÚ HA MOSSEGAT UN CONTE!','MIRA! ÉS UN MONSTRET!','BUSQUEM LES PÀGINES!','HEM ARREGLAT EL CONTE!','ARA EL PODEM LLEGIR JUNTS!'][Math.min(s,4)];let controls=s===0?f2btn('📚 MIREM EL LLIBRE','next'):s===1?f2btn('🕵️ CERCAM LES PÀGINES','next'):s===2?`<span class="f2-progress">PÀGINES: ${f2.pieces.size} / 3</span>`:s===3?f2btn('💖 LI CONTAM UN CONTE','next'):f2btn('✨ VISCA!','end-monster');if(s===0||s===1)controls+=f2btn('⏭️ SALTA LA HISTÒRIA','monster-skip-story');return f2Scene('EL MONSTRET MENJAPÀGINES',monsterIllustration(s),`<p>${text}</p>${s===2?'<small>EL MONSTRET NO VOLIA FER MAL. TENIA FAM D’HISTÒRIES!</small>':''}`,controls+f2back(),'biblioteca','f2-monster')}
const CAU_FONS='imagenes/cau-conill-fons.webp',CAU_PAR='xMidYMid slice';
const CAU_EAR_NEGRA='imagenes/cau-conill-orella-negra.webp',CAU_HEAD_NEGRA='imagenes/cau-conill-cap-negra.webp';
const CAU_EAR_BLANC='imagenes/cau-conill-orella-blanc.webp',CAU_HEAD_BLANC='imagenes/cau-conill-cap-blanc.webp';
let CAU_ART='negra';
try{const q=new URLSearchParams(location.search).get('cauArt');if(q==='blanc'||q==='negra')CAU_ART=q}catch(_){}
function rabbitCauEarSrc(){return CAU_ART==='blanc'?CAU_EAR_BLANC:CAU_EAR_NEGRA}
function rabbitCauHeadSrc(){return CAU_ART==='blanc'?CAU_HEAD_BLANC:CAU_HEAD_NEGRA}
const CAU_BOX_ANCHOR={x:2140,y:465},CAU_EAR_ANCHOR={x:2135,y:478},CAU_HEAD_OFFSET_Y=40;
const CAU_CONILL_HOTSPOTS=[['coixi','COIXÍ LILA',[710,900,970,960]],['cistell','CISTELL DE FENC',[100,970,320,1185]],['caixa','CAIXA',[1680,400,2280,1040]]];
function rabbitCauPct(x,y){return`left:${x/24}%;top:${y/13.5}%`}
function rabbitCauEarStyle(){const sc=CAU_ART==='blanc'?1.06:1.2;return`${rabbitCauPct(CAU_EAR_ANCHOR.x,CAU_EAR_ANCHOR.y)};--cau-ear-scale:${sc}`}
function conillCauStage(){const found=!!f2.rabbitCau.found,wrong=f2.rabbitCau.wrong;const zones=CAU_CONILL_HOTSPOTS.map(([id,label,p])=>{const x=p[0],y=p[1],w=p[2]-p[0],h=p[3]-p[1],wc=wrong===id&&!found?' conill-cau-hit--wrong conill-cau-hit--shake':'';return`<rect tabindex="0" role="button" aria-label="${esc2(label)}" data-conill-cau="${id}" class="conill-cau-hit${wc}" x="${x}" y="${y}" width="${w}" height="${h}"><title>${esc2(label)}</title></rect>`}).join('');const prop=found?`<img class="conill-cau-prop conill-cau-prop--head conill-cau-prop--head-img" src="${rabbitCauHeadSrc()}" alt="" draggable="false" style="${rabbitCauPct(CAU_BOX_ANCHOR.x,CAU_BOX_ANCHOR.y+CAU_HEAD_OFFSET_Y)}">`:`<img class="conill-cau-prop conill-cau-prop--ear conill-cau-prop--ear-img" src="${rabbitCauEarSrc()}" alt="" draggable="false" style="${rabbitCauEarStyle()}">`;return`<div class="conill-cau-stage" aria-label="On s'ha ficat el conill?"><img class="conill-cau-bg" src="${CAU_FONS}" alt="Cau amb coixí, cistell i caixa de cartró" draggable="false"><svg class="conill-cau-hit-layer" width="100%" height="100%" viewBox="0 0 2400 1350" preserveAspectRatio="${CAU_PAR}">${zones}</svg>${prop}</div>`}
function conillCauTap(id){if(f2.rabbitCau.found)return;if(id==='caixa'){f2.rabbitCau.found=true;f2.rabbitCau.wrong=null;remember('rabbit');return}f2.rabbitCau.wrong=id}
function rabbitScene(){const found=!!f2.rabbitCau.found;const caption=found?'<p>T’HE TROBAT!</p><small>EL CONILL ERA DINS LA CAIXA!</small>':'<p>BUSCA ON S’HA AMAGAT!</p><small>TOCA EL COIXÍ, EL CISTELL O LA CAIXA.</small>';const actions=found?f2btn('TORNAR A JUGAR?','rabbit-cau-replay')+bibBackBtn():bibBackBtn();return f2Scene('ON S’HA FICAT?',conillCauStage(),caption,actions,'biblioteca','f2-scene--conill-cau f2-scene--conill-cau-full')}
function nestScene(){const s=Math.min(state.step,3),text=['FA VENT! EL NIU NECESSITA AJUDA.','POSEM RAMETES AL COSTAT.','ARA EL TAPAM AMB FULLES.','ELS POLLETS ESTAN PROTEGITS!'];return f2Scene('EL NIU DEL BOSC',`<div class="f2-landscape">${art2(f2Pics.nest[s],'Niu que es construeix pas a pas','f2-animal')}<span class="f2-decor">${s===3?'💛 ✨':'🍃'}</span></div>`,`<p>${text[s]}</p>`,[f2btn('🪵 PORTAM RAMETES','next'),f2btn('🍃 POSEM FULLES','next'),f2btn('🪺 MIREM EL NIU','next'),f2btn('🌟 HO HEM ACONSEGUIT!','end-nest')][s]+f2back(),'torre','f2-nest')}
function schoolArt(){return svgWrap(`<defs><linearGradient id="sky2" x2="0" y2="1"><stop stop-color="#101735"/><stop offset="1" stop-color="#79529b"/></linearGradient><linearGradient id="stone2" x2=".3" y2="1"><stop stop-color="#c5abac"/><stop offset="1" stop-color="#766081"/></linearGradient><radialGradient id="glow2"><stop stop-color="#ffe5a0"/><stop offset="1" stop-color="#ffe5a0" stop-opacity="0"/></radialGradient></defs><rect width="880" height="450" fill="url(#sky2)"/>${Array.from({length:32},(_,i)=>glow((i*67+37)%880,(i*107+29)%260,.18+(i%3)*.06)).join('')}<circle cx="734" cy="72" r="62" fill="url(#glow2)"/><circle cx="734" cy="72" r="24" fill="#ffe8ac"/><path d="M0 346Q170 220 315 330Q520 180 880 319V450H0Z" fill="#293a4d"/><path d="M0 385Q190 287 340 374Q590 260 880 370V450H0Z" fill="#43566b"/><g stroke="#e8c89e" stroke-width="6" fill="url(#stone2)"><path d="M162 353V161l130-117 130 117v192Z"/><path d="M337 350V125l104-96 104 96v225Z"/><path d="M509 354V162l137-120 137 120v192Z"/></g><g fill="#473557" stroke="#d8b57d" stroke-width="7"><path d="M192 153l100-87 102 87Z"/><path d="M358 120l82-72 84 72Z"/><path d="M538 156l108-92 111 92Z"/></g><g fill="#ffdf90" stroke="#815368" stroke-width="5">${[225,280,350,548,605,677,732].map((x,i)=>`<path d="M${x} ${i<3?186:194}v72h37v-72q-17-27-37 0"/>`).join('')}<path d="M420 168q21-33 44 0v120h-44Z"/></g><path d="M387 355v-75q54-94 108 0v75Z" fill="#41284b" stroke="#ffd382" stroke-width="8"/><circle cx="483" cy="313" r="7" fill="#ffe3a1"/><path d="M0 425Q420 355 880 425" stroke="#d4ad76" stroke-width="45" fill="none"/>${glow(430,47,.65)}${glow(134,142,.45)}${glow(812,190,.35)}<g transform="translate(765 270)"><ellipse cx="0" cy="42" rx="26" ry="39" fill="#8d6143"/><circle cy="-3" r="31" fill="#a67854"/><circle cx="-15" cy="-8" r="11" fill="#fff4cd"/><circle cx="15" cy="-8" r="11" fill="#fff4cd"/><circle cx="-15" cy="-8" r="4"/><circle cx="15" cy="-8" r="4"/><path d="M-10 5h20L0 20Z" fill="#f5bc66"/><path d="M-18-24l-15-22 5 38M18-24l15-22-5 38" fill="#a67854"/></g>`, '0 0 880 450')}
function schoolScene(){let complete=state.unlocked.spell&&state.unlocked.rabbit&&state.unlocked.nest;const art=`<div class="f2-school-art">${schoolArt()}<div class="f2-school-links"><button data-action="school-spell" aria-label="Entrar a la sala dels encanteris">✦ SALA DE MÀGIA</button><button data-action="school-rabbit">🐇 PATI DEL CONILL</button><button data-action="school-nest">🪺 JARDÍ SECRET</button></div></div>`;const actions=f2btn('🌟 LA LLUM DEL BOSC','open-quest')+f2btn('✨ LA GRAN AVENTURA','open-gran-aventura');return `<div class="f2-scene f2-school univers-vidre-hub nav-school-hub" style="${universVidreSceneBg('torre')}"><div class="f2-window univers-vidre-panel">${universVidreCloseBtn('back')}${universVidreHeading('L’ESCOLA DE LA LLUM')}<div class="f2-illustrated">${art}</div><div class="f2-story" aria-live="polite"><p>${complete?'LA LLUM TORNA A BRILLAR!':'EL MUSSOL ENS HA OBERT LA PORTA!'}</p></div>${universNavGuide('TRIA UN LLOC PER VISITAR.') }<div class="f2-actions">${actions}</div></div></div>`}
const lights2=[{x:19,y:22},{x:48,y:14},{x:75,y:28}];
function spellScene(){const s=Math.min(state.step,3);let stars=svgWrap(`<defs><radialGradient id="magicbg"><stop stop-color="${s>0?'#58338c':'#24152b'}"/><stop offset="1" stop-color="#10102e"/></radialGradient></defs><rect width="880" height="450" fill="url(#magicbg)"/><path d="M180 400Q430 285 690 402" fill="none" stroke="#c5a16e" stroke-width="18"/><path d="M410 400Q390 225 430 110" stroke="#d6a276" stroke-width="10" fill="none"/>${Array.from({length:s},(_,i)=>glow([165,435,702][i],[110,62,148][i],1.2)).join('')}${s===3?`<circle cx="430" cy="245" r="132" fill="#fbe7a3" opacity=".18"/>${glow(430,215,2)}`:''}<g fill="#fce8ae" opacity=".6">${Array.from({length:28},(_,i)=>`<circle cx="${(i*73)%840+20}" cy="${(i*83)%400+20}" r="${i%3+1}"/>`).join('')}</g>`);return f2Scene('LA SALA DELS ENCANTERIS',`<div class="f2-spells">${stars}<div class="f2-star-buttons">${[0,1,2].map(i=>`<button data-spark="${i}" class="f2-star ${f2.starlit.has(i)?'lit':''}" ${f2.starlit.has(i)?'disabled':''} aria-label="Encendre estrella ${i+1}">${f2.starlit.has(i)?'🌟':'✦'}</button>`).join('')}</div></div>`,`<p>${['LA SALA ÉS FOSCA...','UNA ESTRELLA!','ENCARA EN FALTEN!','HEM ENCÈS LA LLUM!'][s]}</p>`,s<3?'<span class="f2-progress">TOCA LES TRES ESTRELLES!</span>':f2btn('🌟 MÀGIA ACONSEGUIDA!','end-spell')+f2btn('🎓 TORNAM A L’ESCOLA','school-go'),f2back(),'torre','f2-spell')}
function pairsNivellActual(){if(typeof jocsPairLevels==='function'&&typeof jocsPairLevelIndex==='function'){const l=jocsPairLevels()[jocsPairLevelIndex()];return l?.id||'base'}return 'base'}
function pairsGridLayout(idx){const g=[[4,2],[5,2],[6,2],[8,2]];const p=g[Math.max(0,Math.min(g.length-1,idx))]||g[0];return{cols:p[0],rows:p[1]}}
const f2btnPri=(txt,act)=>`<button type="button" class="f2-btn f2-btn--cartes-primary" data-action="${act}">${txt}</button>`;
const f2btnSec=(txt,act)=>`<button type="button" class="f2-btn f2-btn--cartes-secondary" data-action="${act}">${txt}</button>`;
const bibBackBtn=()=>`<button type="button" class="f2-btn f2-btn--cartes-secondary f2-btn--bib-back" data-action="back">← BIBLIOTECA</button>`;
const BIB_KEY_ART='imagenes/univers-assets/obj-clau-cofre-biblioteca.webp';
const BIB_LOCK_ART='imagenes/univers-assets/obj-pany-cofre-biblioteca.webp';
const BIB_FOREST_IMG='imagenes/biblioteca-finestra-bosc.webp?v=finestra1';
const BIB_CABIN_IMG='imagenes/biblioteca-finestra-cabana.webp';
const BIB_BIRD_IMG='imagenes/biblioteca-finestra-ocellera.webp';
const BIB_WATER_IMG='imagenes/biblioteca-finestra-cascada.webp?v=cova2';
const BIB_FOREST_SUB_FULL='f2-scene--bib-forest f2-scene--bib-forest-full f2-scene--bib-forest-sub-full';
const BIB_FOREST_HOTSPOTS=[['cabin','LA CABANA DE FUSTA',274,206],['water','LA CASCADA',591,224],['bird','L’OCELLERA',906,200]];
const BIB_FOREST_PAR='xMidYMid slice';
// Posicions clau % (art 2400×1350; escala ladder ~880×450 dins wrap)
const BIB_KEY_ANCHOR_POOLS={
  cabin:[{x:16,y:80},{x:21,y:64},{x:34,y:47},{x:52,y:41},{x:64,y:34},{x:81,y:56},{x:47,y:68}],
  bird:[{x:20,y:56},{x:31,y:74},{x:43,y:61},{x:50,y:37},{x:70,y:44},{x:77,y:70},{x:57,y:77}],
  water:[{x:37,y:71},{x:51,y:59},{x:27,y:49},{x:73,y:43},{x:49,y:33},{x:63,y:69},{x:34,y:63}],
  attic:[{x:79.5,y:20},{x:62,y:38},{x:44,y:58},{x:71,y:52},{x:55,y:24},{x:35,y:42},{x:68,y:68}],
};
function bibForestChestPromptHtml(){
 if(!f2.bibForestChestPrompt||!f2.bibForestKey)return '';
 return `<div class="bib-forest-chest-prompt" role="region" aria-labelledby="bib-key-title">
   <div class="bib-key-prize">
     <div class="bib-key-halo" aria-hidden="true"><img src="${BIB_KEY_ART}" alt="" draggable="false"></div>
     <h2 id="bib-key-title">HAS TROBAT LA CLAU!</h2>
     ${f2btnPri('ANEM AL COFRE','bib-forest-go-chest')}
   </div>
 </div>`;
}
function bibForestFirefly(cx,cy){return `<g class="firefly firefly--sm bib-forest-hit" aria-hidden="true"><circle cx="${cx}" cy="${cy}" r="12"></circle><circle cx="${cx}" cy="${cy}" r="5"></circle></g>`}
function bibForestKeyG(){if(f2.bibForestHide!=='forest'||f2.bibForestKey||bibHasLibraryKey())return '';const s=f2.bibForestKeySpot||BIB_FOREST_KEY_SPOTS[0],cx=(s[0]+s[2])/2,cy=(s[1]+s[3])/2,w=52,h=52;return `<g class="bib-forest-key-g" data-bib-forest="key" tabindex="0" role="button" aria-label="Cercar la clau amagada"><rect class="hit bib-forest-key-hit" x="${s[0]}" y="${s[1]}" width="${s[2]-s[0]}" height="${s[3]-s[1]}" rx="8"/><image class="bib-forest-key-img" href="${BIB_KEY_ART}" x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}"/></g>`}
function bibForestStage(hint=''){
 const zones=BIB_FOREST_HOTSPOTS.map(([id,label,cx,cy])=>
   `<circle tabindex="0" role="button" aria-label="${strip(label)}" data-bib-forest="${id}" class="hit" cx="${cx}" cy="${cy}" r="22.5"><title>${strip(label)}</title></circle>${bibForestFirefly(cx,cy)}`
 ).join('');
 const al=hint?` aria-label="${strip(hint)}"`:'';return `<div class="bib-forest-stage"${al}><img class="bib-forest-bg" src="${BIB_FOREST_IMG}" alt="Bosc vist des de la finestra de la biblioteca" draggable="false"><svg class="bib-forest-hit-layer hit-layer" viewBox="0 0 1024 576" preserveAspectRatio="${BIB_FOREST_PAR}">${window.bibWindow?.details||""}${zones}${bibForestKeyG()}</svg>${bibForestChestPromptHtml()}</div>`}
function bibForestKeyInScene(kind){if(f2.bibForestHide!==kind||f2.bibForestKey||bibHasLibraryKey())return '';bibEnsureKeyAnchor();const a=f2.bibForestKeyAnchor;if(!a)return '';return `<button type="button" class="bib-forest-key-prop" data-bib-forest-key style="left:${a.x}%;top:${a.y}%" aria-label="Agafar la clau daurada"><span class="bib-forest-key-prop-spark" aria-hidden="true">✦</span><img src="${BIB_KEY_ART}" alt="" draggable="false"></button>`}
function bibForestSubStage(img,alt,kind){return `<div class="bib-forest-stage bib-forest-sub-stage bib-forest-sub-stage--${kind}"><img class="bib-forest-bg" src="${img}" alt="${esc2(alt)}" draggable="false">${kind==='water'?(window.bibWindow?.cave()||''):''}${bibForestKeyInScene(kind)}${bibForestChestPromptHtml()}</div>`}
function bibForestCabinStage(){return bibForestSubStage(BIB_CABIN_IMG,'Interior de la cabana de fusta','cabin')}
function bibForestBirdStage(){return bibForestSubStage(BIB_BIRD_IMG,'Interior de l\'ocellera','bird')}
function bibForestWaterStage(){return bibForestSubStage(BIB_WATER_IMG,'Cascada i cova del bosc','water')}
function libraryForestScene(){const hint=bibHasLibraryKey()?'Ja tens la clau — pots obrir el cofre':'Explora el bosc: cabana, ocellera i herba';return f2Scene('EL BOSC DE LA FINESTRA',bibForestStage(hint),'','','biblioteca','f2-scene--bib-forest f2-scene--bib-forest-full')}
function bibForestCabinScene(){return f2Scene('LA CABANA DE FUSTA',bibForestCabinStage(),'','','biblioteca',BIB_FOREST_SUB_FULL)}
function bibForestBirdScene(){return f2Scene('L’OCELLERA',bibForestBirdStage(),'','','biblioteca',BIB_FOREST_SUB_FULL)}
function bibForestWaterScene(){return f2Scene('LA CASCADA',bibForestWaterStage(),'','','biblioteca',BIB_FOREST_SUB_FULL)}
function bibKeySparkles(){return `<span class="bib-spark bib-spark--a" aria-hidden="true">✦</span><span class="bib-spark bib-spark--b" aria-hidden="true">✧</span><span class="bib-spark bib-spark--c" aria-hidden="true">✦</span>`}
function bibLadderArt(){return svgWrap(`<defs><linearGradient id="bibShelf" x2="0" y2="1"><stop stop-color="#6d4a32"/><stop offset="1" stop-color="#3f2818"/></linearGradient></defs><rect width="880" height="450" fill="#1a1028"/><rect x="80" y="60" width="720" height="330" rx="12" fill="url(#bibShelf)" stroke="#cba568" stroke-width="6"/><g stroke="#e8c878" stroke-width="3" opacity=".55">${[120,200,280,360,440,520,600,680].map(y=>`<line x1="100" y1="${y}" x2="780" y2="${y}"/>`).join('')}</g><g stroke="#f5d89a" stroke-width="14" stroke-linecap="round"><line x1="360" y1="380" x2="360" y2="120"/><line x1="520" y1="380" x2="520" y2="100"/><line x1="290" y1="200" x2="430" y2="200"/><line x1="310" y1="280" x2="450" y2="280"/><line x1="450" y1="160" x2="590" y2="160"/></g>${glow(700,90,.9)}`)}
function bibChestLockArt(){return `<figure class="bib-chest-lock-art" role="img" aria-label="Panell del pany tancat del cofre de la biblioteca"><img class="bib-chest-lock-art-img" src="${BIB_LOCK_ART}" alt="" draggable="false"></figure>`}
function bibChestTreasure(done,hasPass){
 const art=`<div class="bib-hoard"><img src="imagenes/univers-assets/cofre-biblioteca-obert.webp" alt="" draggable="false" fetchpriority="high">
   <i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
 const hint=done
   ?(hasPass?'EL PASSE DE LA GRAN AVENTURA JA ÉS TEU!':'LA CARTA VELLA RECORDA UN CONTE PERDUT.')
   :'CLIC! UNA CARTA, UNA ESTRELLA DE POLS I… UN PASSE DAURAT!';
 return access02Scene('EL COFRE DE LA BIBLIOTECA','biblioteca',art,hint,
   done?'library-chest-hub-go':'library-chest-done','library-chest-close',done?'ENTRAR ALS JOCS':'VEURE EL PASSE');
}
function atticSecretScene(){return typeof llibresXiuxiuegenAtticScene==='function'?llibresXiuxiuegenAtticScene():f2Scene('L’ESCALA SECRETA','<p class="conte-wait">CARREGANT...</p>','',bibBackBtn(),'biblioteca','f2-scene--bib-secret')}
function libraryChestScene(){const hasKey=bibHasLibraryKey(),done=bibCofreObert(),open=done||state.step>=1,hasPass=bibHasGaPass();
 if(open&&hasKey&&(!done&&state.step===2||done&&bibVolta()?.segellat)){
  f2.passeVolta=bibVolta()?.lap;
  return gaTicket();
 }
 if(!open){
  const key=hasKey?`<img src="${BIB_KEY_ART}" alt="" draggable="false">`:'';
  const preview=`<div class="ac03-lock"><img src="${BIB_LOCK_ART}" alt="" draggable="false">${key}</div>`;
  return access02Scene('EL COFRE DE LA BIBLIOTECA','biblioteca',preview,
   hasKey?'JA TENS LA CLAU! OBRIM EL COFRE?':'CERCA LA CLAU AL BOSC QUE ES VEU PER LA FINESTRA!',
   hasKey?'library-chest-use-key':'bib-forest-go','library-chest-close',hasKey?'OBRIR EL COFRE':'MIRAR LA FINESTRA');
 }

 return bibChestTreasure(done,hasPass);}
function pairsTxtSubstitute(s,n){return strip(String(s||'').replaceAll('{n}',String(n)))}
function setupPairs(){if(f2.pairsTimer){clearTimeout(f2.pairsTimer);f2.pairsTimer=0}if(typeof jocsSetupPairsRound==='function')jocsSetupPairsRound();const p=typeof jocsPairIds==='function'?jocsPairIds():['🐇','🦊','🐉'];f2.match=[...p,...p];for(let i=f2.match.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[f2.match[i],f2.match[j]]=[f2.match[j],f2.match[i]];}f2.flipped=[];f2.matched=[];f2.busy=false;f2.attempts=0;const gmSid=f2.granMissio?.activitatId==='cartes'?f2.granMissio.sessionId:null;f2.sessionId=gmSid||(typeof activitatsSessionId==='function'?activitatsSessionId():`p${Date.now().toString(36)}`)}
function ensurePairsReady(cb){if(typeof ensurePersonatges==='function'){ensurePersonatges(()=>{if(typeof jocsCartesEnsureAdventure==='function')jocsCartesEnsureAdventure();cb()});return}cb()}
function pairCardFace(val){const meta=typeof jocsPairMeta==='function'?jocsPairMeta(val):null;const front=meta?`<img class="f2-card-img" src="${meta.img}" alt="" draggable="false"><span class="f2-card-name">${strip(meta.label)}</span>`:`<span class="f2-card-emoji">${val}</span>`;return `<span class="f2-card-inner"><span class="f2-card-face f2-card-back" aria-hidden="true">${PAIRS_STAR}</span><span class="f2-card-face f2-card-front" aria-hidden="true">${front}</span></span>`}
function pairsScene(){if(!jocs.personatges){ensurePairsReady(()=>{if(state.place==='pairs')render()});return f2Scene('CARTES DE L’UNIVERS','<p class="conte-wait">CARREGANT...</p>','',f2back(),'torre','f2-pairs')}if(typeof jocsCartesEnsureAdventure==='function')jocsCartesEnsureAdventure();const inGa=!!(f2.granMissio?.activitatId==='cartes');if(!inGa&&typeof cartesNeedsPrep==='function'&&cartesNeedsPrep()){const pj=jocs.personatges||{},head=strip(pj.title||'CARTES DE L\'UNIVERS').toUpperCase();const inner=typeof cartesReadyHtml==='function'?cartesReadyHtml():'';const cls=typeof cartesPairsSceneCls==='function'?cartesPairsSceneCls(inGa,true):'f2-pairs f2-pairs--prep';return universVidrePrepScene(head,inner,'torre',cls)} if(!f2.match.length)setupPairs();const t=typeof jocsPairTexts==='function'?jocsPairTexts():{},anim=f2.pairsAnim||{},total=f2.match.length/2,got=(f2.matched||[]).length/2,done=total>0&&got===total;f2.pairsAnim={};const cards=f2.match.map((em,i)=>{const matched=f2.matched?.includes(i),revealed=matched||f2.flipped.includes(i);const label=revealed&&(typeof jocsPairMeta==='function'?jocsPairMeta(em)?.label:em)||'Carta amagada';const cls=['f2-card',revealed?'revealed':'',matched?'f2-card--matched':'',anim.flip?.includes(i)?'f2-card--flip':'',anim.unflip?.includes(i)?'f2-card--unflip':'',anim.match?.includes(i)?'f2-card--pop':''].filter(Boolean).join(' ');return `<button type="button" class="${cls}" data-card="${i}" aria-label="${strip(label)}" ${revealed?'disabled':''}>${pairCardFace(em)}</button>`}).join('');const levels=typeof jocsPairLevels==='function'?jocsPairLevels():[],lvlIdx=typeof jocsPairLevelIndex==='function'?jocsPairLevelIndex():0,grid=pairsGridLayout(lvlIdx),dense=lvlIdx>=2;const maxUnl=typeof jocsPairLevelUnlocked==='function'?jocsPairLevelUnlocked():levels.length-1;const lvl=!inGa&&levels.length?`<div class="f2-pairs-levels" role="group" aria-label="Nivell">${levels.map((l,i)=>i>maxUnl?'':`<button type="button" class="f2-btn f2-pairs-level${i===lvlIdx?' f2-pairs-level--on':''}" data-action="pairs-level-${i}" aria-pressed="${i===lvlIdx}" aria-label="Nivell ${i+1}, ${strip(l.label)}">NIVELL ${i+1}</button>`).join('')}</div>`:'';const stars=`<div class="f2-pairs-stars" aria-hidden="true">${Array.from({length:total},(_,i)=>`<span class="f2-pairs-star${i<got?' on':''}">${PAIRS_STAR}</span>`).join('')}</div>`;const progress=strip((t.progress||'{n} DE {t} PARELLES').replace('{n}',got).replace('{t}',total));const partyBtns=done&&typeof cartesPartyBtnsHtml==='function'?cartesPartyBtnsHtml(lvlIdx):'';const party=done?(inGa&&typeof gaMissioVictoryHtml==='function'?`<div class="f2-pairs-party f2-pairs-party--gran-missio">${gaMissioVictoryHtml('JA HAS TROBAT LES PARELLES!')}</div>`:inGa?`<div class="f2-pairs-party f2-pairs-party--gran-missio" role="region"><div class="cartes-party-card cartes-party-card--gran-missio"><span class="ga-sobre-star f2-pairs-party-star" aria-hidden="true">${PAIRS_STAR}</span><p class="cartes-party-title">MISSIÓ FETA!</p><p class="cartes-party-sub">JA HAS TROBAT LES PARELLES!</p>${partyBtns||''}</div></div>`:(typeof jocsPairPartyHtml==='function'?jocsPairPartyHtml(lvlIdx,partyBtns):'')):'';const caption=done?'':`${stars}<p>${progress}</p><small>${strip(t.hint||'TROBA DUES CARTES IGUALS!')}</small>`;const novaTxt=strip(t.novaAventuraBtn||'✨ NOVA AVENTURA');const actions=done?'':inGa?'':f2btn('↻ TORNA A JUGAR','reset-pairs')+f2btn(novaTxt,'pairs-nova-aventura')+f2back();const board=`<div class="f2-pairs-board${dense?' f2-pairs-board--dense':''}${done?' f2-pairs-board--won':''}"><div class="f2-cards f2-cards--contes" style="--cols:${grid.cols};--rows:${grid.rows}">${cards}</div>${party}</div>`;const compact=done&&!inGa,prep=compact||(!inGa&&typeof cartesNeedsPrep==='function'&&cartesNeedsPrep()),pairCls=`${typeof cartesPairsSceneCls==='function'?cartesPairsSceneCls(inGa,prep):`f2-pairs${inGa?' f2-pairs--gran-missio':''}`}${done?' f2-pairs--won':''}`,headTitle=inGa?'CARTES · LA GRAN AVENTURA':(compact?'':'CARTES DE L’UNIVERS');return f2Scene(headTitle,`${done?'':lvl}${board}`,caption,actions,'torre',pairCls)}
function clickCard(i){if(f2.busy||f2.flipped.includes(i)||f2.matched?.includes(i))return;f2.flipped.push(i);f2.pairsAnim={flip:[i]};const visible=f2.flipped.filter(k=>!f2.matched?.includes(k));if(visible.length===2){const [a,b]=visible;f2.attempts++;if(f2.match[a]===f2.match[b]){f2.matched=[...(f2.matched||[]),a,b];f2.pairsAnim.match=[a,b];if(f2.matched.length===f2.match.length){const gm=f2.granMissio,detail={sessionId:f2.sessionId,nivell:pairsNivellActual()};if(gm?.activitatId==='cartes'){detail.mode='missio';detail.missioId=gm.missioId}if(typeof activitatCompleta==='function')activitatCompleta('cartes',detail);else remember('pairs');if(!gm?.pendent&&typeof jocsCartesOnWin==='function')jocsCartesOnWin()}}else{f2.busy=true;render();f2.pairsTimer=setTimeout(()=>{f2.pairsTimer=0;f2.flipped=f2.flipped.filter(k=>k!==a&&k!==b);f2.busy=false;f2.pairsAnim={unflip:[a,b]};if(state.place==='pairs')render()},1500);return}}render()}
// MILLORA-ACCESSOS-02: presentació comuna, sense iniciar la partida.
function access02Scene(title,bg,preview,hint,start,close,label='COMENÇAR'){
 const body=`<div class="dif-ready"><div class="dif-ready-card">
  <div class="access02-art" aria-hidden="true">${preview}</div>
  ${universNavGuide(hint)}
  <button type="button" class="f2-btn ombres-level-btn ombres-level-btn--primary" data-action="${start}">${strip(label)}</button>
 </div></div>`;
 return universVidrePrepScene(title,body,bg,'access02',close);
}
function wordsPrep(){
 const e=wordsCfg().eater,cat=wordsCfg().words.find(x=>x.word==='GAT');
 const preview=`<div class="access02-troc"><img src="${strip(e.img)}" alt="">
 <div>${`<img src="${strip(e.treat)}" alt="">`.repeat(3)}</div></div>
 <div class="access02-clue"><img src="${strip(cat?.img||'imagenes/personatges/personatge-gat.webp')}" alt="">
 <div><b>G</b><b>?</b><b>T</b></div></div>`;
 return access02Scene('PARAULES SECRETES','biblioteca',preview,
  'TRIA LLETRES I ENDEVINA LA PARAULA ABANS QUE EN TROC ES MENGI TOTES LES MAGDALENES!',
  'words-begin','end-words');
}
function wordsFinish(){
 if(f2.wg?.stars)remember('words');
 f2.wg=null;
}
const PARAULES_URL='data/paraules.json?v=34r4';let wordsRecent=[];
function ensureParaules(cb){if(f2.paraules)return cb();if(f2.paraulesLoad){f2.paraulesLoad.then(cb);return}f2.paraulesLoad=fetch(PARAULES_URL).then(r=>r.json()).then(d=>{f2.paraules=d;cb()}).catch(()=>{notify('NO PUC CARREGAR LES PARAULES');cb()})}
function wordsCfg(){return f2.paraules||{words:[]}}
function wordsMax(){return wordsCfg().maxErrors||6}
function wordsPick(n){const all=wordsCfg().words||[],fresh=all.filter(w=>!wordsRecent.includes(w.word)),pool=[...(fresh.length>=n?fresh:all)];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const pick=pool.slice(0,n);wordsRecent=[...wordsRecent,...pick.map(w=>w.word)].slice(-Math.max(0,all.length-n));return pick}
function setupWords(){f2.wg={list:wordsPick(wordsCfg().perSession||3),idx:0,stars:0,found:[],done:false};setupWord()}
function setupWord(){const e=f2.wg?.list[f2.wg.idx];f2.word=e?.word||'';f2.wordImg=e?.img||'';f2.wg.hint=false;f2.wg.suggested='';f2.wg.bites=[];f2.letters=new Set()}
function wordsState(){const uniq=[...new Set(f2.word)],hits=uniq.filter(x=>f2.letters.has(x)).length,missed=[...f2.letters].filter(x=>!f2.word.includes(x)).length;return {missed,won:uniq.length>0&&hits===uniq.length,lost:missed>=wordsMax(),reveal:uniq.length?hits/uniq.length:0}}
function wordsGuess(l){const st=wordsState();if(f2.letters.has(l)||st.won||st.lost)return;f2.letters.add(l);
 if(!f2.word.includes(l))f2.wg.bites.push(performance.now());
 if(wordsState().won){f2.wg.stars++;f2.wg.found.push(f2.word)}}
function wordsStarsHtml(){const n=f2.wg.list.length;return `<div class="w-stars" aria-label="${f2.wg.stars} de ${n} estrelles">${[...Array(n)].map((_,i)=>`<span class="w-star${i<f2.wg.stars?' w-star--on':''}">★</span>`).join('')}</div>`}
// El teclat es torna a crear a cada toc. Repren només els mossets en curs.
function wordsBites(){
 const bites=f2.wg?.bites, now=performance.now(), duration=1050;
 if(!bites?.length||now-bites[bites.length-1]>=duration||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const box=app.querySelector('.w-playing .w-eater');
 if(!box?.animate)return;
 const troc=box.querySelector('.w-eater-char'), treats=box.querySelectorAll('.w-treat');
 box.style.position='relative';
 const size=troc.offsetWidth, x=troc.offsetLeft+size*.57, y=troc.offsetTop+troc.offsetHeight*.55;
 function play(node,frames,age,ms=duration){
  const a=node.animate(frames,{duration:ms,easing:'linear',fill:node===troc?'none':'forwards'});
  a.currentTime=age;
  if(node!==troc)a.onfinish=()=>node.remove();
 }
 bites.forEach((start,i)=>{
  const age=now-start;
  if(age>=duration)return;
  const snack=treats[treats.length-1-i],w=snack.offsetWidth,h=snack.offsetHeight;
  const dx=snack.offsetLeft+w/2-x,dy=snack.offsetTop+h/2-y;
  function sprite(tag){
   const el=document.createElement(tag);
   el.setAttribute('aria-hidden','true');
   el.style.cssText=`position:absolute;pointer-events:none;left:${x}px;top:${y}px;z-index:2`;
   return el;
  }
  if(age<620){
   const cake=sprite('img');
   cake.src=snack.src;
   cake.style.width=w+'px';cake.style.height=h+'px';
   box.append(cake);
   const pose=(offset,a,b,r,k)=>({offset,transform:`translate(-50%,-50%) translate(${a}px,${b}px) rotate(${r}deg) scale(${k})`});
   play(cake,[pose(0,dx,dy,0,1),pose(.15,dx,dy-6,12,1.18),
    pose(.44,dx*.58,-size*.39,-12,1.08),pose(.62,dx*.28,-size*.32,-28,1.04),
    pose(.8,0,0,-45,.94),pose(.9,0,0,-48,.78),pose(1,0,0,-50,0)],age,620);
  }
  for(const [a,b] of [[-.35,-.19],[.32,-.27],[.43,.04],[-.26,.15],[.19,.21]]){
   const crumb=sprite('span');
   Object.assign(crumb.style,{width:'6px',height:'6px',borderRadius:'50%',background:'#ffda74',boxShadow:'0 0 5px #ffae32'});
   box.append(crumb);
   play(crumb,[{opacity:0},{offset:.53,opacity:0,transform:'translate(0,0)'},{offset:.72,opacity:1,transform:`translate(${a*size}px,${b*size}px)`},{opacity:0,transform:`translate(${a*size*1.25}px,${(b+.22)*size}px)`}],age);
  }
 });
 const age=now-bites[bites.length-1];
 play(troc,[{transform:'none'},{offset:.32,transform:'rotate(7deg) scale(1.05)'},{offset:.49,transform:'scale(1.06,1.12)'},{offset:.59,transform:'scale(1.14,.83)'},{offset:.7,transform:'scale(.96,1.07)'},{offset:.82,transform:'scale(1.07,.93)'},{transform:'none'}],age);
}
function wordsEaterHtml(missed){const e=wordsCfg().eater||{},max=wordsMax();return `<div class="w-eater"><img class="w-eater-char" src="${strip(e.img||'')}" alt="${strip(e.name||'')}" draggable="false"><div class="w-treats" aria-label="${max-missed} magdalenes">${[...Array(max)].map((_,i)=>`<img class="w-treat${i>=max-missed?' w-treat--eaten':''}" src="${strip(e.treat||'')}" alt="" draggable="false">`).join('')}</div></div>`}
function wordsDoneScene(){const wg=f2.wg,e=wordsCfg().eater||{};const found=wg.list.map(w=>`<figure class="w-done-word${wg.found.includes(w.word)?'':' w-done-word--missed'}"><img src="${strip(w.img)}" alt="" draggable="false"><figcaption>${strip(w.word)}</figcaption></figure>`).join('');return f2Scene('PARAULES SECRETES',`<div class="w-done"><img class="w-done-char" src="${strip(e.img||'')}" alt="${strip(e.name||'')}" draggable="false"><div class="w-done-body"><h3 class="w-done-title">HAS TROBAT ${wg.stars} DE ${wg.list.length} PARAULES!</h3>${wordsStarsHtml()}<div class="w-done-words">${found}</div></div></div>`,'',f2btn('↻ TORNA A JUGAR','reset-word'),'biblioteca','f2-words')}
const wordClues={
 CONILL:'TENC ORELLES LLARGUES I FAIG BOTS.',
 CLAU:'GIR DINS EL PANY I OBR LA PORTA.',
 PANY:'SOM A LA PORTA I HI FIQUES LA CLAU.',
 PASTISSET:'SOM PETIT I DOLÇ, AMB UNA CIRERA.',
 MAGDALENA:'EN TROC EM MENJA SI FALLES UNA LLETRA.',
 ANEGUET:'FAIG QUAC I SUR DINS LA BANYERA.',
 BARRET:'EM POSES DAMUNT EL CAP DE LA BRUIXA.',
 BOLET:'TENC UN PEU I UN CAPELL AMB PIQUETS.',
 PEIX:'TENC ALETES I NED DINS LA MAR.',
 GLOBUS:'EM BUFES I EM FAIG GROS.',
 LUPA:'SI MIRES A TRAVÉS MEU, HO VEUS MÉS GROS.',
 FLOR:'TENC PÈTALS I AGRAD A LES ABELLES.',
 LLUNA:'DE NIT EM VEUS RODONA O COM UNA FALÇ.',
 MONSTRE:'SOM PELUT I LILA I M’ENCANTEN ELS LLIBRES.',
 CLAUER:'DUC UN GRAPAT DE CLAUS PENJADES.',

 GAT:'FAIG MÈU I TENC BIGOTIS.', DRAC:'TENC ALES I TREC FOC PER LA BOCA.',
 SETA:'DUC UN CAPELL I CRESC DINS EL BOSC.', NENA:'SOM UNA AL·LOTA PETITA.',
 MUSSOL:'FAIG UH-UH QUAN ÉS DE NIT.', GUINEU:'SOM ASTUTA I TENC LA COA VERMELLOSA.',
 OLLA:'TENC DUES ANSES I SERVESC PER FER SOPA.', MAPA:'T’ENSENY EL CAMÍ FINS AL TRESOR.',
 FULLA:'VISC A L’ARBRE I CAIC A LA TARDOR.', TASSA:'TENC UNA ANSA I HI BEUS LA LLET.',
 PLOMA:'SOM D’UN OCELL I SERVESC PER ESCRIURE.', CORONA:'EL REI EM DU DAMUNT EL CAP.',
 SABATA:'ME DUS AL PEU QUAN CAMINES.', PILOTA:'BOT I RODOL QUAN EM XUTES.',
 TARONJA:'SOM UNA FRUITA AMB SUC I DON NOM A UN COLOR.',
 CULLERA:'AMB MI ET MENGES LA SOPA.', BOMBETA:'FAIG LLUM QUAN PITGES L’INTERRUPTOR.',
 ESTRELLA:'BRILL EN EL CEL DE NIT.', PASTANAGA:'CRESC DAVALL TERRA I AGRAD ALS CONILLS.'
};
function wordsScene(){if(!f2.paraules){ensureParaules(()=>{if(state.place==='words')render()});return f2Scene('PARAULES SECRETES','<p class="conte-wait">CARREGANT...</p>','','','biblioteca','f2-words')}if(!f2.wg)return wordsPrep();if(f2.wg.done)return wordsDoneScene();
 const {missed,won,lost,reveal}=wordsState(),over=won||lost,last=f2.wg.idx===f2.wg.list.length-1;
 const slots=[...f2.word].map(x=>`<span class="f2-letter${lost&&!f2.letters.has(x)?' f2-letter--shown':''}">${f2.letters.has(x)||lost?x:'_'}</span>`).join('');
 const suggested=over||f2.letters.has(f2.wg.suggested)?'':f2.wg.suggested;
 const keys='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(x=>{const used=f2.letters.has(x),hit=used&&f2.word.includes(x);return `<button class="f2-key${x===suggested?' w-suggested':''}${hit?' f2-key--hit':used?' f2-key--miss':''}" data-letter="${x}" ${used||over?'disabled':''} aria-label="${x}${hit?', hi és':used?', no hi és':''}">${x}</button>`}).join('');
 const clue=wordClues[f2.word],blur=over?0:Math.round((f2.wg.hint?5:14)*(1-reveal));
 const left=[...f2.word].filter(x=>!f2.letters.has(x)).length;
 const recent=[...f2.letters].pop();
 const feedback=!recent?'TRIA UNA LLETRA':f2.word.includes(recent)?'MOLT BÉ! '+recent+' HI ÉS!':recent+' NO HI ÉS. TORNA-HO A PROVAR!';
 const msg=won?'MOLT BÉ! HAS TROBAT '+f2.word+'!':lost?'ERA '+f2.word+'. SEGUIM JUGANT!':feedback;
 const help=over?f2btn(last?'VEURE LES ESTRELLES ➜':'SEGÜENT PARAULA ➜','next-word'):
   f2.wg.hint?`<span role="status">${clue}</span>`:clue?'<button class="w-ask" data-action="words-hint">✦ UNA PISTA</button>':'';
 return f2Scene('PARAULES SECRETES',`
 <div class="f2-word-game">
  <div class="w-top">
   ${wordsEaterHtml(missed)}
   <div class="w-guide">
    <div class="w-caption">${wordsStarsHtml()} ${!over&&f2.wg.hint&&!f2.wg.suggested?'<button class="w-ask w-more" data-action="words-letter">UNA LLETRA</button>':suggested?'PROVA LA '+suggested:`PARAULA ${f2.wg.idx+1} DE ${f2.wg.list.length}`}</div>
    <div class="w-help">${help}</div>
   </div>
   <div class="w-orb"><img class="w-hint" src="${strip(f2.wordImg)}" alt="${over?f2.word:'Pista'}" draggable="false" style="filter:blur(${blur}px)"></div>
  </div>
  <div class="f2-slots">${slots}</div>
  <div class="f2-keyboard">${keys}</div>
 </div>`,`<p>${msg}${over?'':` · ${left===1?'FALTA 1 LLETRA':'FALTEN '+left+' LLETRES'}`}</p>`,'','biblioteca','f2-words w-playing')
}
function searchScene(){const found=f2.find.size;const objects=[['⭐',15,19],['🔑',67,61],['🐇',43,77],['🦋',79,24],['🍄',23,65]];const nodes=objects.map(([e,x,y],i)=>`<button type="button" class="f2-hidden ${f2.find.has(i)?'found':''}" style="left:${x}%;top:${y}%" data-find="${i}" aria-label="Trobar ${e}" ${f2.find.has(i)?'disabled':''}>${f2.find.has(i)?'✓':e}</button>`).join('');return f2Scene('EL BOSC AMAGAT',`<div class="f2-findland">${nodes}</div>`,`<p>${found===5?'HAS DESCOBERT ELS 5 SECRETS!':`BUSCA ELS OBJECTES! ${found} / 5`}</p>`,(found===5?f2btn('✨ SECRET TROBAT!','end-search'):'')+f2btn('↻ TORNAM A CERCAR','reset-search')+f2back(),'taller','f2-search')}
const questMarks=[['book','UN LLIBRE MÀGIC','📖'],['monster','EL MONSTRET','🐛'],['spell','LA MÀGIA DE LA LLUM','✨'],['rabbit','EL CONILL','🐇'],['nest','EL NIU','🪺'],['pairs','LES PARELLES','🃏']];
function questScene(){let n=questMarks.filter(([k])=>state.unlocked[k]).length;let rows=questMarks.map(([key,label,icon])=>`<div class="f2-quest-item ${state.unlocked[key]?'ok':''}"><span>${icon}</span><strong>${label}</strong><span>${state.unlocked[key]?'★':'○'}</span></div>`).join('');return f2Scene('LA LLUM DEL BOSC',`<div class="f2-quest-board">${rows}</div>`,`<p>${n===6?'LA LLUM HA TORNAT!':`ENS FALTEN ${6-n} ESTRELLES!`}</p><small>LES TROBAM EXPLORANT ELS MONS.</small>`,(n===6?f2btn('🌠 CELEBREM-HO!','open-finale'):f2btn('🗺️ SEGUIM EXPLORANT','map-go'))+f2back(),'mapa','f2-quest')}
function finaleScene(){return f2Scene('LA FESTA DE LES ESTRELLES',`<div class="f2-ending"><div>🌟 ✨ 🌟</div><img src="${IMG('mapa')}" alt="El món màgic torna a brillar"><div class="f2-fox">🦊 🐇 🐉</div></div>`,`<p>HEM AJUDAT TOT EL BOSC!</p><small>LES AVENTURES CONTINUEN...</small>`,f2btn('✦ TORNAM AL NOSTRE UNIVERS','map-go')+f2btn('↻ REPETIM LA FESTA','open-finale'),'mapa','f2-finale')}
Object.assign(SCENES,{school:schoolScene,spell:spellScene,monster:monsterScene,rabbit:rabbitScene,nest:nestScene,pairs:pairsScene,words:wordsScene,search:searchScene,quest:questScene,finale:finaleScene,attic:atticSecretScene,libraryChest:libraryChestScene,libraryForest:libraryForestScene,bibForestCabin:bibForestCabinScene,bibForestBird:bibForestBirdScene,bibForestWater:bibForestWaterScene});
// Extensió de l'entrada de la torre: es pot arribar al col·legi pel mussol.
function action(id){switch(id){
case'next':if(['monster','rabbit','nest','spell'].includes(state.place)){state.step=Math.min(state.step+1,state.place==='monster'?4:3);render();return}break;
case'school-go':nav('school');return;
case'school-spell':f2.starlit.clear();goF2('spell');return;
case'school-rabbit':goF2('rabbit');return;
case'school-nest':goF2('nest');return;
case'open-quest':goF2('quest');return;
case'open-gran-aventura':if(!bibHasGaPass()){notify('PRIMER HAS DE TROBAR EL PASSE DEL COFRE DE LA BIBLIOTECA!');return}if(typeof granAventuraUiEnsure==='function'){granAventuraUiEnsure(()=>go('granAventura'));return}notify('NO PUC OBRIR LA GRAN AVENTURA.');return;
case'open-finale':remember('finale');goF2('finale');return;
case'end-monster':remember('monster');nav('library');return;
case'end-rabbit':remember('rabbit');nav('school');return;
case'end-nest':remember('nest');nav('school');return;
case'end-spell':remember('spell');nav('school');return;
case'end-pairs':if(typeof jocsCartesSave==='function')jocsCartesSave();if(typeof jocsReturnToTower==='function')jocsReturnToTower();else nav('tower');return;
case'words-letter':
 if(state.place==='words'&&f2.wg?.hint&&!f2.wg.done&&!f2.wg.suggested&&!wordsState().lost){
  f2.wg.suggested=[...f2.word].find(l=>!f2.letters.has(l))||'';render();
 }
 return;
case'words-hint':
 if(state.place==='words'&&f2.wg&&!f2.wg.done&&!wordsState().won&&!wordsState().lost){f2.wg.hint=true;render()}
 return;
case'words-open':if(state.place==='monsterHub')go('words');return;
case'words-begin':if(state.place==='words'&&!f2.wg){setupWords();render()}return;
case'end-words':
 if(state.place!=='words')return;
 wordsFinish();
 if(state.history[state.history.length-1]==='monsterHub')state.history.pop();
 nav('monsterHub');return;
case'next-word':f2.wg.idx++;if(f2.wg.idx>=f2.wg.list.length)f2.wg.done=true;else setupWord();render();return;
case'end-search':remember('search');nav('workshop');return;
case'pairs-begin':if(typeof cartesOnSessionBegin==='function')cartesOnSessionBegin();setupPairs();f2.matched=[];render();return;
case'reset-pairs':setupPairs();f2.matched=[];render();return;
case'pairs-next-level':{const lv=typeof jocsPairLevels==='function'?jocsPairLevels():[];const i=typeof jocsPairLevelIndex==='function'?jocsPairLevelIndex():0;const ul=typeof jocsPairLevelUnlocked==='function'?jocsPairLevelUnlocked():3;if(i<lv.length-1&&i+1<=ul){f2.pairsLevel=i+1;setupPairs();f2.matched=[];if(typeof jocsCartesSave==='function')jocsCartesSave();render()}return}
case'pairs-nova-aventura':if(typeof jocsCartesNovaAventura==='function')jocsCartesNovaAventura();setupPairs();f2.matched=[];render();return;
case'pairs-level-0':case'pairs-level-1':case'pairs-level-2':case'pairs-level-3':{const n=Number(id.slice(-1));if(typeof jocsPairLevelUnlocked==='function'&&n>jocsPairLevelUnlocked())return;f2.pairsLevel=n;setupPairs();f2.matched=[];if(typeof jocsCartesSave==='function')jocsCartesSave();render();return}
case'reset-word':setupWords();render();return;
case'reset-search':f2.find.clear();render();return;
case'finish-library-key':f2.libraryKeySession=true;notify('HAS AGAFAT LA CLAU DAURADA!');back();return;
case'home':if(state.place==='words')wordsFinish();break;
case'back':if(state.place==='words')return action('end-words');if(state.place==='attic'&&typeof lxHandleBack==='function'&&lxHandleBack())return;if(state.place==='attic'&&typeof lxOnLeaveAttic==='function')lxOnLeaveAttic();back();return;
case'library-ladder-go':goF2('attic');return;
case'bib-forest-go':goF2('libraryForest');return;
case'bib-forest-back':goF2('libraryForest');return;
case'bib-forest-take-key':if(f2.bibForestKey||bibHasLibraryKey())return;f2.bibForestKey=true;f2.bibForestChestPrompt=true;render();return;
case'bib-forest-go-chest':bibForestGoChest();return;
case'library-chest-close':leaveTo('library');return
case'library-chest-use-key':if(!bibHasLibraryKey()){notify('NECESSITES LA CLAU D’AQUESTA VISITA!');return}state.step=1;render();return;
case'library-chest-open':if(!bibHasLibraryKey()){notify('NECESSITES LA CLAU D’AQUESTA VISITA!');return}state.step=1;render();return;
case'library-chest-done':
 if(state.place!=='libraryChest'||state.step!==1||!bibHasLibraryKey())return;
 state.step=2;render();return;
case'ga-passe-nou':
 if(state.place!=='libraryChestHub'||!bibVolta()?.segellat)return;
 if(bibHasLibraryKey())go('libraryChest');else goF2('libraryForest');return;
case'ga-accept':bibAcceptaPasse();return;
case'library-chest-hub-go':goF2('libraryChestHub');return;
case'rabbit-cau-replay':f2.rabbitCau={found:false,wrong:null};render();return;
case'lx-shelf':case'lx-drac-replay':case'lx-drac-farina-replay':case'lx-eric-replay':case'lx-eric-eruga-replay':case'lx-peix-replay':case'lx-peix-pedreta-replay':if(typeof lxAction==='function'&&lxAction(id))return;break;
}return actionOld(id)}
function bibForestTap(id){if(id==='key')return action('bib-forest-take-key');if(id==='cabin')return goF2('bibForestCabin');if(id==='bird')return goF2('bibForestBird');if(id==='water')return goF2('bibForestWater');}
function bindExtras(){window.bibWindow?.sync();
 if(f2.bibForestChestPrompt){
  const prize=app.querySelector('.bib-forest-chest-prompt');
  if(prize){
   prize.parentElement.querySelector('.bib-forest-hit-layer')?.setAttribute('inert','');
   const claim=prize.querySelector('button');
   claim.setAttribute('aria-describedby','bib-key-title');
   claim.focus({preventScroll:true});
  }
 }
 if(state.place==='words')wordsBites();app.querySelectorAll('[data-piece]').forEach(el=>el.addEventListener('click',()=>{f2.pieces.add(Number(el.dataset.piece));if(f2.pieces.size>=3)state.step=3;render()}));app.querySelectorAll('[data-spark]').forEach(el=>el.addEventListener('click',()=>{f2.starlit.add(Number(el.dataset.spark));state.step=f2.starlit.size;render()}));app.querySelectorAll('[data-card]').forEach(el=>el.addEventListener('click',()=>clickCard(Number(el.dataset.card))));app.querySelectorAll('[data-letter]').forEach(el=>el.addEventListener('click',()=>{wordsGuess(el.dataset.letter);render()}));app.querySelectorAll('[data-find]').forEach(el=>el.addEventListener('click',()=>{f2.find.add(Number(el.dataset.find));render()}));app.querySelectorAll('[data-bib-forest]').forEach(el=>{const run=()=>{bibForestTap(el.dataset.bibForest);render()};el.addEventListener('click',run);el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();run()}})});app.querySelectorAll('[data-bib-forest-key]').forEach(el=>{const run=()=>{action('bib-forest-take-key');render()};el.addEventListener('click',run);el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();run()}})});app.querySelectorAll('[data-conill-cau]').forEach(el=>{const run=()=>{conillCauTap(el.dataset.conillCau);render()};el.addEventListener('click',run);el.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();run()}})});if(state.place==='attic'&&typeof lxBindExtras==='function')lxBindExtras();if(typeof mussolOnRender==='function')mussolOnRender()}
// Campanya visible des del mapa (no substitueix cap altre hotspot de la il·lustració).
const navBibOrig=nav;
nav=function(place){if(place==='library')bibOnEnterLibrary();navBibOrig(place)};
const renderOld=renderF1;
function render(){if(state.place==='map'){renderOld();const foot=app.querySelector('.footer');if(foot){let b=foot.querySelector('.f2-map-quest');if(!b){b=document.createElement('button');b.type='button';b.className='f2-map-quest';b.textContent='✨ LA GRAN AVENTURA';foot.append(b)}b.onclick=()=>action('open-gran-aventura')}return}return renderOld()}
render();
