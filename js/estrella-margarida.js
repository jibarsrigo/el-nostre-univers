'use strict';
/* L'ESTRELLA DE SA PADRINA — afecte al mapa; retrat públic + opció localStorage (Racó de PAPA). */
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
  return `<section class="raco-estrella" aria-labelledby="raco-estrella-h"><h3 id="raco-estrella-h" class="raco-estrella-title">✦ L'ESTRELLA DE SA PADRINA</h3><p class="raco-estrella-hint">La web mostra el retrat per defecte. Opcionalment pots posar-ne un només en aquest dispositiu (no el puja a internet).</p><input type="file" id="raco-estrella-file" class="raco-estrella-file" accept="image/jpeg,image/png,image/webp" hidden><p id="raco-estrella-msg" class="raco-estrella-msg" role="status"></p><div class="raco-estrella-actions">${f2btn('🖼 '+uploadLbl,'raco-estrella-pick')}${has?f2btn('TREURE RETRAT D’AQUEST DISPOSITIU','raco-estrella-clear'):''}</div></section>`;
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
  return `<img class="estrella-portrait-img" src="${strip(src)}" alt="Sa padrina" draggable="false">`;
}

function estrellaModalHtml(){
  return `<div class="estrella-overlay" role="dialog" aria-modal="true" aria-labelledby="estrella-title"><button type="button" class="estrella-overlay-backdrop" data-action="estrella-close" aria-label="Tancar"></button><div class="estrella-card"><button type="button" class="estrella-close" data-action="estrella-close" aria-label="Tancar">✕</button><div class="estrella-portrait-wrap">${estrellaPortraitHtml()}<span class="estrella-heart" aria-hidden="true">♥</span></div><h2 id="estrella-title" class="estrella-title">L'ESTRELLA DE SA PADRINA</h2><p class="estrella-msg">T'ESTIM MOLT, PETITA!</p></div></div>`;
}

function estrellaMapBtnHtml(){
  return `<button type="button" class="estrella-map-hit" data-action="estrella-open" aria-label="L'estrella de sa padrina"><span class="estrella-map-glyph" aria-hidden="true">★</span><span class="estrella-map-glow" aria-hidden="true"></span></button>`;
}

function estrellaInjectMap(){
  const art=app.querySelector('.world.is-map .art');
  if(!art)return;
  let hit=art.querySelector('.estrella-map-hit');
  if(!hit){
    const wrap=document.createElement('div');
    wrap.className='estrella-map-anchor';
    wrap.innerHTML=estrellaMapBtnHtml();
    art.appendChild(wrap);
    hit=wrap.querySelector('.estrella-map-hit');
  }
  if(hit&&!hit.dataset.estrellaBound){hit.dataset.estrellaBound='1';hit.addEventListener('click',e=>{e.stopPropagation();estrellaOpen()})}
}

function estrellaRemoveModal(){
  document.querySelector('.estrella-overlay')?.remove();
  estrellaModalOpen=false;
}

function estrellaOpen(){
  if(estrellaModalOpen)return;
  estrellaModalOpen=true;
  const el=document.createElement('div');
  el.innerHTML=estrellaModalHtml();
  const dlg=el.firstElementChild;
  document.body.appendChild(dlg);
  dlg.querySelectorAll('[data-action="estrella-close"]').forEach(b=>b.addEventListener('click',estrellaClose));
}

function estrellaClose(){estrellaRemoveModal()}

function estrellaAfterRender(){
  if(state.place==='map')estrellaInjectMap();
  else estrellaRemoveModal();
  estrellaBindRacoPanel();
}

const actionEstrella=typeof action==='function'?action:null;
if(actionEstrella){
  action=function(id){
    if(id==='estrella-open'){estrellaOpen();return}
    if(id==='estrella-close'){estrellaClose();return}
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