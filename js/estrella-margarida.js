'use strict';
/* L'ESTRELLA DE LA PADRINA — afecte al mapa; retrat públic + opció localStorage (Racó de PAPA). */
const ESTRELLA_RETRAT_LS='nostre-estrella-padrina-retrat-v1';
const ESTRELLA_RETRAT_DEFAULT='imagenes/univers-assets/estrella-padrina-retrat.webp';
const ESTRELLA_MAX_BYTES=2621440;
let estrellaModalOpen=false;

function estrellaRetratRead(){
  try{
    const v=localStorage.getItem(ESTRELLA_RETRAT_LS);
    if(!v||typeof v!=='string')return '';
    if(!/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(v))return '';
    return v;
  }catch{return ''}
}
function estrellaRetratSave(dataUrl){
  try{if(!dataUrl)localStorage.removeItem(ESTRELLA_RETRAT_LS);else localStorage.setItem(ESTRELLA_RETRAT_LS,String(dataUrl));return true}catch{return false}
}
function estrellaRetratClear(){return estrellaRetratSave('')}

function racopapaEstrellaSectionHtml(){
  const has=!!estrellaRetratRead();
  const uploadLbl=has?'SUBSTITUIR RETRAT':'PUJAR RETRAT';
  return `<section class="raco-estrella" aria-labelledby="raco-estrella-h"><h3 id="raco-estrella-h" class="raco-estrella-title">✦ L'ESTRELLA DE LA PADRINA</h3><p class="raco-estrella-hint">La web mostra el retrat per defecte. Opcionalment pots posar-ne un només en aquest dispositiu (no el puja a internet).</p><input type="file" id="raco-estrella-file" class="raco-estrella-file" accept="image/jpeg,image/png,image/webp" hidden><p id="raco-estrella-msg" class="raco-estrella-msg" role="status"></p><div class="raco-estrella-actions">${f2btn('🖼 '+uploadLbl,'raco-estrella-pick')}${has?f2btn('TREURE RETRAT D’AQUEST DISPOSITIU','raco-estrella-clear'):''}</div></section>`;
}

function estrellaRacoSetMsg(t){const el=app.querySelector('#raco-estrella-msg');if(el)el.textContent=String(t||'')}

function estrellaRacoPick(){
  const inp=app.querySelector('#raco-estrella-file');
  if(inp)inp.click();
}

function estrellaRacoOnFile(file){
  if(!file||!file.type||!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)){estrellaRacoSetMsg('NOMÉS IMATGES (JPG, PNG O WEBP).');return}
  if(file.size>ESTRELLA_MAX_BYTES){estrellaRacoSetMsg('LA IMATGE ÉS MASSA GRAN (MÀX. ~2,5 MB).');return}
  const reader=new FileReader();
  reader.onload=()=>{
    const data=String(reader.result||'');
    if(!/^data:image\//i.test(data)){estrellaRacoSetMsg('NO S’HA POGUT LLEGIR LA IMATGE.');return}
    if(!estrellaRetratSave(data)){estrellaRacoSetMsg('NO S’HA POGUT DESAR.');return}
    estrellaRacoSetMsg('RETRAT DESAT. TORNA AL MAPA I TOCA L’ESTRELLA.');
    render();
  };
  reader.onerror=()=>estrellaRacoSetMsg('ERROR LLEGINT LA IMATGE.');
  reader.readAsDataURL(file);
}

function estrellaRacoClear(){
  if(typeof window.confirm==='function'&&!window.confirm('ELIMINAR EL RETRAT D’AQUEST DISPOSITIU?'))return;
  estrellaRetratClear();
  estrellaRacoSetMsg('RETRAT LOCAL ELIMINAT. ES MOSTRA EL PER DEFECTE.');
  render();
}

function estrellaBindRacoPanel(){
  if(state.place!=='racopapa')return;
  const inp=app.querySelector('#raco-estrella-file');
  if(inp&&!inp.dataset.estrellaBound){
    inp.dataset.estrellaBound='1';
    inp.addEventListener('change',()=>{const f=inp.files&&inp.files[0];inp.value='';if(f)estrellaRacoOnFile(f)});
  }
}

function estrellaPortraitSrc(){
  const local=estrellaRetratRead();
  return local||ESTRELLA_RETRAT_DEFAULT;
}

function estrellaPortraitHtml(){
  const src=estrellaPortraitSrc();
  return `<img class="estrella-portrait-img" src="${strip(src)}" alt="La padrina" draggable="false">`;
}

/* PADRINA-01 · Estat lleuger de rotació i favorits; cap fitxer de Papà. */
const ESTRELLA_ROTACIO_LS='nostre-padrina-rotacio-v1';
const ESTRELLA_FAVORITS_ANTICS_LS='nostre-padrina-favorits-v1';
const ESTRELLA_FAVORITS_LS='nostre-padrina-favorits-v2';
const estrellaCatalog=new Map(PADRINA_MISSATGES.map(m=>[m.id,m]));
// Els favorits antics amb text revisat tenen una identitat separada del missatge nou.
const estrellaCatalogFavorits=new Map([
  ...PADRINA_MISSATGES.map(m=>[m.id,m.text]),
  ...Object.entries(PADRINA_MISSATGES_ANTICS).map(([id,text])=>[id+'-v1',text])
]);
const estrellaPoses=new Map();
let estrellaRotation=null;
let estrellaFavorites=null;
let estrellaFavoritesReadable=true;
let estrellaVisit=null;

function estrellaShuffle(last,firstVisit=false){
  const ids=[...estrellaCatalog.keys()];
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];
  }
  if(ids.length>1&&ids[0]===last){
    const j=1+Math.floor(Math.random()*(ids.length-1));[ids[0],ids[j]]=[ids[j],ids[0]];
  }
  // Només la primera visita comença amb el cor. No es desa fins que es mostra.
  if(firstVisit && estrellaCatalog.has('p081')){
    ids.splice(ids.indexOf('p081'),1);
    ids.unshift('p081');
  }
  // Si és possible, alternam gestos sense duplicar cap missatge.
  for(let i=0;i<ids.length;i++){
    const prev=estrellaCatalog.get(i?ids[i-1]:last)?.pose;
    if(prev!==estrellaCatalog.get(ids[i]).pose)continue;
    const j=ids.findIndex((id,k)=>k>i&&id!==last&&estrellaCatalog.get(id).pose!==prev);
    if(j>=0)[ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return ids;
}
function estrellaReadRotation(){
  if(estrellaRotation)return estrellaRotation;
  let raw=null;try{raw=JSON.parse(localStorage.getItem(ESTRELLA_ROTACIO_LS)||'null')}catch{}
  const last=raw&&estrellaCatalog.has(raw.last)?raw.last:null;
  if(raw&&Array.isArray(raw.pending)&&raw.pending.every(id=>typeof id==='string')&&
      new Set(raw.pending).size===raw.pending.length&&!raw.pending.includes(last)){
    estrellaRotation={pending:raw.pending.filter(id=>estrellaCatalog.has(id)),last};
  }else estrellaRotation={pending:estrellaShuffle(last,raw===null),last};
  return estrellaRotation;
}
function estrellaNext(){
  const old=estrellaReadRotation();
  const ids=old.pending.length?old.pending.slice():estrellaShuffle(old.last);
  const id=ids.shift();
  return {message:estrellaCatalog.get(id),next:{pending:ids,last:id}};
}
function estrellaSaveRotation(next){
  estrellaRotation=next;
  try{localStorage.setItem(ESTRELLA_ROTACIO_LS,JSON.stringify(next))}catch{}
}
function estrellaNormalizeFavorites(ids,catalog=estrellaCatalogFavorits){
  return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&catalog.has(id)))]:[];
}
function estrellaReadFavorites(){
  if(estrellaFavorites)return estrellaFavorites;
  let stored=null,legacy=[];
  estrellaFavoritesReadable=false;
  try{stored=localStorage.getItem(ESTRELLA_FAVORITS_LS)}catch{return []}
  if(stored!==null){
    try{const parsed=JSON.parse(stored);if(Array.isArray(parsed)){
      estrellaFavoritesReadable=true;
      estrellaFavorites=estrellaNormalizeFavorites(parsed);
      return estrellaFavorites;
    }}catch{}
  }
  // Migració idempotent: no es modifica ni s'esborra el registre v1.
  let rawLegacy;
  try{rawLegacy=localStorage.getItem(ESTRELLA_FAVORITS_ANTICS_LS)}catch{return []}
  estrellaFavoritesReadable=true;
  try{legacy=JSON.parse(rawLegacy||'[]')}catch{}
  const ids=estrellaNormalizeFavorites(legacy,estrellaCatalog).map(id=>
    estrellaCatalogFavorits.has(id+'-v1')?id+'-v1':id);
  estrellaFavorites=ids;
  try{localStorage.setItem(ESTRELLA_FAVORITS_LS,JSON.stringify(ids))}catch{}
  return estrellaFavorites;
}
function estrellaSaveFavorites(next){
  try{
    localStorage.setItem(ESTRELLA_FAVORITS_LS,JSON.stringify(next));
    estrellaFavorites=next;
    return true;
  }catch{return false}
}
function estrellaFavorite(id){
  if(!estrellaCatalog.has(id))return false;
  estrellaFavorites=null;
  const ids=estrellaReadFavorites();
  if(!estrellaFavoritesReadable)return false;
  const next=ids.includes(id)?ids.filter(i=>i!==id):[...ids,id];
  return estrellaSaveFavorites(next);
}
function estrellaPaintFavorite(button,id){
  const selected=estrellaReadFavorites().includes(id);
  button.setAttribute('aria-pressed',String(selected));
  button.setAttribute('aria-label',selected?'Llevar de favorits':'Guardar com a favorit');
  button.textContent=selected?'★':'☆';
}
window.nostrePadrinaFavoriteEntries=function(){
  return estrellaReadFavorites().slice().reverse().map(id=>({id,text:estrellaCatalogFavorits.get(id)}));
};
window.nostrePadrinaFavoriteMessages=function(){
  return window.nostrePadrinaFavoriteEntries().map(entry=>entry.text);
};
window.nostreRemovePadrinaFavorite=function(id){
  if(!estrellaCatalogFavorits.has(id))return false;
  estrellaFavorites=null;
  const ids=estrellaReadFavorites();
  if(!estrellaFavoritesReadable)return false;
  if(!ids.includes(id))return true;
  return estrellaSaveFavorites(ids.filter(i=>i!==id));
};
window.addEventListener('storage',e=>{
  if(e.key===ESTRELLA_ROTACIO_LS||e.key===null)estrellaRotation=null;
  if(e.key===ESTRELLA_FAVORITS_LS||e.key===ESTRELLA_FAVORITS_ANTICS_LS||e.key===null){
    estrellaFavorites=null;
    const v=estrellaVisit;if(v?.id)estrellaPaintFavorite(v.dialog.querySelector('.estrella-favorit'),v.id);
  }
});
function estrellaLoadPose(pose){
  if(estrellaPoses.has(pose))return estrellaPoses.get(pose);
  const image=new Image();image.decoding='async';
  const p=new Promise(resolve=>{
    image.onload=()=>resolve(image);image.onerror=()=>resolve(null);
    image.src='imagenes/padrina/'+pose+'.webp?v=padrina01r2';
  });
  estrellaPoses.set(pose,p);return p;
}
function estrellaPreload(){
  for(const pose of new Set(PADRINA_MISSATGES.map(m=>m.pose)))estrellaLoadPose(pose);
}
function estrellaModalHtml(){
  return `<div class="estrella-overlay estrella-padrina" role="dialog" aria-modal="true" aria-label="La padrina" tabindex="-1">
    <button type="button" class="estrella-overlay-backdrop" data-action="estrella-close" aria-label="Tancar" tabindex="-1"></button>
    <div class="estrella-scene">
      <div class="estrella-sparkles" aria-hidden="true">${Array.from({length:8},(_,i)=>'<i style="--i:'+i+'">✦</i>').join('')}</div>
      <div class="estrella-personatge"></div>
      <div class="estrella-cartela" hidden>
        <svg class="estrella-cua" aria-hidden="true" focusable="false"><path fill="#fff3dc" stroke="#c79d55" stroke-width="2" stroke-linejoin="round"/></svg>
        <button type="button" class="estrella-text" data-action="estrella-next"><span id="estrella-msg"></span><span class="estrella-arrow" aria-hidden="true">›</span></button>
        <button type="button" class="estrella-favorit" aria-label="Guardar com a favorit" aria-pressed="false">☆</button>
      </div>
    </div>
  </div>`;
}

function estrellaMapBtnHtml(){
  return `<button type="button" class="estrella-map-hit" data-action="estrella-open" aria-label="L'estrella de la padrina"></button>`;
}

function estrellaInjectMap(){
  const art=app.querySelector('.world.is-map .art');
  if(!art)return;
  estrellaPreload();
  let hit=art.querySelector('.estrella-map-hit');
  if(!hit){
    const wrap=document.createElement('div');
    wrap.className='estrella-map-anchor';
    // Contorn de l'estrella pintada a mapa.webp (1672 × 941).
    wrap.innerHTML=estrellaMapBtnHtml()+`<svg class="estrella-map-glow" viewBox="52 113 80 80" aria-hidden="true" focusable="false">
      <path d="M 67.5 152.5 Q 74 149 83 145.5 L 85.5 129 Q 87 124 90.5 129 L 98.5 140.5 L 114 137.5 Q 117 137 115 141 L 108.5 153 Q 113 159 117 170.5 Q 107 169 98.5 165.5 L 84 179 L 83 160 Z" fill="none" stroke="#fff9cd" stroke-width="2.6" stroke-linejoin="round"/>
    </svg>`;
    art.appendChild(wrap);
    hit=wrap.querySelector('.estrella-map-hit');
  }
  if(hit&&!hit.dataset.estrellaBound){hit.dataset.estrellaBound='1';hit.addEventListener('click',e=>{e.stopPropagation();estrellaOpen()})}
}

function estrellaCua(scene){
  const card=scene.querySelector('.estrella-cartela');
  if(card.hidden)return;
  const portrait=scene.querySelector('.estrella-personatge');
  const path=card.querySelector('.estrella-cua path');
  if(!portrait.querySelector('img')){path.removeAttribute('d');return}
  // Coordenades locals sense transformacions de les animacions d'entrada.
  const side=Math.min(portrait.offsetWidth,portrait.offsetHeight);
  const x=portrait.offsetLeft+portrait.offsetWidth/2+side*.31-card.offsetLeft-card.clientLeft;
  const y=portrait.offsetTop+side*.39-card.offsetTop-card.clientTop;
  const half=Math.max(6,Math.min(11,side*.075,(card.clientHeight-24)/2));
  const mid=Math.min(card.clientHeight-12-half,Math.max(12+half,y-side*.18));
  path.setAttribute('d',x < -3 ? `M 1 ${mid-half} L ${x} ${y} L 1 ${mid+half}` : '');
}
function estrellaLayout(){
  const v=estrellaVisit,art=app.querySelector('.world.is-map .art');
  if(!v||!art)return;
  const r=art.getBoundingClientRect(), star=art.querySelector('.estrella-map-hit')?.getBoundingClientRect();
  const scene=v.dialog.querySelector('.estrella-scene');
  Object.assign(scene.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  if(star){
    scene.style.setProperty('--star-x',(star.left+star.width/2-r.left)+'px');
    scene.style.setProperty('--star-y',(star.top+star.height/2-r.top)+'px');
  }
  estrellaCua(scene);
}
function estrellaRemoveModal(){
  const v=estrellaVisit;
  if(v){
    clearTimeout(v.timer);
    window.removeEventListener('resize',estrellaLayout);
    document.removeEventListener('fullscreenchange',estrellaLayout);
    v.dialog.remove();app.inert=v.oldInert;
    if(v.trigger?.isConnected&&!app.inert)v.trigger.focus({preventScroll:true});
  }
  estrellaVisit=null;estrellaModalOpen=false;
}
async function estrellaOpen(){
  if(estrellaModalOpen||state.place!=='map'||app.inert)return;
  estrellaModalOpen=true;
  const el=document.createElement('div');el.innerHTML=estrellaModalHtml();
  const dialog=el.firstElementChild;
  const visit={dialog,oldInert:app.inert,trigger:app.querySelector('.estrella-map-hit'),closing:false,loading:false,timer:null,id:null};
  estrellaVisit=visit;app.inert=true;document.body.appendChild(dialog);
  estrellaLayout();window.addEventListener('resize',estrellaLayout);document.addEventListener('fullscreenchange',estrellaLayout);
  dialog.querySelectorAll('[data-action="estrella-close"]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();estrellaClose()}));
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();estrellaClose()}
    else if(e.key==='Tab'){
      e.preventDefault();
      const buttons=[...dialog.querySelectorAll('.estrella-cartela:not([hidden]) button')];
      const index=buttons.indexOf(document.activeElement);
      (buttons.length?buttons[(index+(e.shiftKey?-1:1)+buttons.length)%buttons.length]:dialog).focus({preventScroll:true});
    }
  });
  const next=dialog.querySelector('[data-action="estrella-next"]');
  next.addEventListener('click',e=>{e.stopPropagation();estrellaShowNext(visit)});
  const favorite=dialog.querySelector('.estrella-favorit');
  favorite.addEventListener('click',e=>{
    e.stopPropagation();if(visit.closing||!visit.id)return;
    estrellaFavorite(visit.id);estrellaPaintFavorite(favorite,visit.id);
  });
  dialog.focus({preventScroll:true});
  await estrellaShowNext(visit);
}
async function estrellaShowNext(visit){
  if(!visit||estrellaVisit!==visit||visit.closing||visit.loading||state.place!=='map')return;
  visit.loading=true;
  const dialog=visit.dialog;
  try{
    const pick=estrellaNext();
    let img=await estrellaLoadPose(pick.message.pose);
    if(!img)img=await estrellaLoadPose('calma');
    // No consumir el missatge si la visita ha acabat durant la càrrega.
    if(estrellaVisit!==visit||visit.closing||state.place!=='map')return;
    const portrait=dialog.querySelector('.estrella-personatge');
    if(img){
      const picture=img.cloneNode();picture.alt='La padrina';picture.draggable=false;
      portrait.replaceChildren(picture);
    }else portrait.replaceChildren();
    const cartela=dialog.querySelector('.estrella-cartela'),favorite=cartela.querySelector('.estrella-favorit');
    const first=!visit.id;
    dialog.querySelector('#estrella-msg').textContent=pick.message.text;visit.id=pick.message.id;
    dialog.dataset.messageId=pick.message.id;dialog.dataset.pose=pick.message.pose;
    estrellaPaintFavorite(favorite,visit.id);
    // Mantenir la mateixa visita oberta; només canvien les paraules i el gest.
    cartela.hidden=false;estrellaCua(dialog.querySelector('.estrella-scene'));dialog.classList.add('estrella-visible');estrellaSaveRotation(pick.next);
    if(first)cartela.querySelector('.estrella-text').focus({preventScroll:true});
  }finally{visit.loading=false}
}
function estrellaClose(){
  const v=estrellaVisit;if(!v||v.closing)return;
  v.closing=true;v.dialog.classList.add('estrella-sortida');
  // No activar cap hotspot subjacent durant el comiat.
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced)estrellaRemoveModal();
  else v.timer=setTimeout(()=>{if(estrellaVisit===v)estrellaRemoveModal()},250);
}

function estrellaAfterRender(){
  if(state.place==='map'){estrellaInjectMap();if(estrellaVisit)estrellaLayout()}
  else estrellaRemoveModal();
  estrellaBindRacoPanel();
}

const actionEstrella=typeof action==='function'?action:null;
if(actionEstrella){
  action=function(id){
    if(id==='estrella-open'){estrellaOpen();return}
    if(id==='estrella-close'){estrellaClose();return}
    if(id==='estrella-next'){estrellaShowNext(estrellaVisit);return}
    if(id==='raco-estrella-pick'){estrellaRacoPick();return}
    if(id==='raco-estrella-clear'){estrellaRacoClear();return}
    return actionEstrella(id);
  };
}

const renderEstrellaHook=typeof render==='function'?render:null;
if(renderEstrellaHook){
  render=function(){
    const out=renderEstrellaHook.apply(this,arguments);
    estrellaAfterRender();
    return out;
  };
}