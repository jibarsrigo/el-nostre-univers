'use strict';
/* Etapa 4 — EL RACÓ DE PAPA: còpia i recuperació (només adult). */
const RACO_PAPA_SESSION='racopapa-adult-v1';
const RACO_PAPA_TAPS_NEEDED=7;
const RACO_PAPA_CODE='PAPA';
let racopapaTapCount=0;
let racopapaTapT=0;
const racopapa={draft:'',status:''};

function racopapaAdultOk(){try{return sessionStorage.getItem(RACO_PAPA_SESSION)==='1'}catch{return false}}
function racopapaSetAdult(ok){try{if(ok)sessionStorage.setItem(RACO_PAPA_SESSION,'1');else sessionStorage.removeItem(RACO_PAPA_SESSION)}catch{}}

function racopapaFooterTap(){
  if(state.place!=='map')return;
  const now=Date.now();
  if(!racopapaTapT||now-racopapaTapT>4500){racopapaTapCount=0}
  racopapaTapT=now;
  racopapaTapCount++;
  if(racopapaTapCount>=RACO_PAPA_TAPS_NEEDED){racopapaTapCount=0;racopapaOpenGate()}
}

function racopapaOpenGate(){state.previous='map';go('racopapa-gate')}

function racopapaGateScene(){
  return f2Scene('ACCES RESERVAT',`<label class="raco-label" for="raco-code">CODI SECRET (4 LLETRES)</label><input id="raco-code" class="f2-name raco-input" maxlength="12" autocomplete="off" spellcheck="false" placeholder="••••"><p class="raco-hint">NOMÉS PER A PARES I MARES. LA NENA NO HA DE VEURE AQUEST LLOC.</p>`,`<p id="raco-gate-msg" role="status"></p>`,f2btn('ENTRAR','raco-gate-enter')+f2btn('← MAPA','raco-gate-cancel'),'mapa','raco-gate')
}

function racopapaDiskPanel(){
  const o=UniversDibuixos.info();
  const status=o.loaded?(o.writable?'FITXER ACTIU':'FITXER EN LECTURA. REACTIVA EL PERMÍS.'):(o.enabled?'RECUPERA EL FITXER EXISTENT.':'ELS DIBUIXOS ENCARA ES DESEN AL NAVEGADOR.');
  const buttons=o.supported&&(o.enabled?'':f2btn('CREA EL FITXER DE DIBUIXOS','raco-disk-create'))||'';
  return '<section aria-label="Dibuixos al dispositiu"><h3>DIBUIXOS A LA TAULETA</h3><p>'+status+(o.name?' · '+strip(o.name):'')+'</p><p>Un fitxer per a tots els dibuixos. Si neteges les dades del navegador, recupera el mateix fitxer. No inclou criatures ni records.</p>'+buttons+(o.supported?f2btn('RECUPERA EL FITXER','raco-disk-open'):'')+(o.supported&&o.handle&&!o.writable?f2btn('PERMET GUARDAR','raco-disk-allow'):'')+'</section>';
 }
 async function racopapaDiskAction(actionId){
  try{
   if(actionId==='raco-disk-create')await UniversDibuixos.create(f3LegacyDrawings);
   if(actionId==='raco-disk-open')await UniversDibuixos.open(f3LegacyDrawings);
   if(actionId==='raco-disk-allow')await UniversDibuixos.allow();
   racopapaSetStatus(UniversDibuixos.info().writable?'FITXER ENLLAÇAT. JA POTS DESAR.':'FITXER LLEGIT. ACTIVA EL PERMÍS PER GUARDAR.');
  }catch(e){if(e.name!=='AbortError')racopapaSetStatus(e.message||'NO S’HA POGUT ENLLAÇAR ES FITXER.');}
  if(state.place==='racopapa')render();
 }
 let racopapaCreatures=null;
 function racopapaCreatureDisk(){return racopapaCreatures||(racopapaCreatures=makeUniversCriatures(InventemModel));}
 function racopapaSeedCreatures(){return InventemModel.read(localStorage).items.filter(x=>x.kind==='creature');}
 function racopapaCreaturePanel(){
  const o=racopapaCreatureDisk().info();
  const status=o.loaded?(o.writable?'FITXER ACTIU':'FITXER EN LECTURA. REACTIVA EL PERMÍS.'):(o.enabled?'RECUPERA EL FITXER EXISTENT.':'LES CRIATURES ENCARA ES DESEN AL NAVEGADOR.');
  const buttons=o.supported?((o.enabled?'':f2btn('CREA EL FITXER DE CRIATURES','raco-creature-create'))+f2btn('RECUPERA EL FITXER DE CRIATURES','raco-creature-open')+(o.handle&&!o.writable?f2btn('PERMET DESAR','raco-creature-allow'):'')):'';
  return '<section aria-label="Criatures al dispositiu"><h3>CRIATURES A LA TAULETA</h3><p>'+status+'</p><p>Un fitxer per a totes les criatures d’INVENTEM. No inclou invents ni records.</p>'+buttons+'</section>';
 }
 async function racopapaCreatureAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaCreatureDisk();
  try{
   if(id==='raco-creature-create')await disk.create(racopapaSeedCreatures);
   if(id==='raco-creature-open')await disk.open(racopapaSeedCreatures);
   if(id==='raco-creature-allow')await disk.allow();
   racopapaSetStatus(disk.info().writable?'FITXER DE CRIATURES ENLLAÇAT. JA POTS DESAR.':'FITXER DE CRIATURES LLEGIT. ACTIVA EL PERMÍS PER DESAR.');
  }catch(e){if(e.name!=='AbortError')racopapaSetStatus(e.message||'NO S’HA POGUT ENLLAÇAR EL FITXER.');}
  if(state.place==='racopapa')render();
 }
 let racopapaInvents=null;
 function racopapaInventDisk(){return racopapaInvents||(racopapaInvents=makeUniversInvents(InventemModel));}
 function racopapaSeedInvents(){return InventemModel.read(localStorage).items.filter(x=>x.kind==='object');}
 function racopapaInventPanel(){
  const o=racopapaInventDisk().info();
  const status=o.loaded?(o.writable?'FITXER ACTIU':'FITXER EN LECTURA. REACTIVA EL PERMÍS.'):(o.enabled?'RECUPERA EL FITXER EXISTENT.':'ELS INVENTS ENCARA ES DESEN AL NAVEGADOR.');
  const buttons=o.supported?((o.enabled?'':f2btn('CREA EL FITXER D’INVENTS','raco-invent-create'))+f2btn('RECUPERA EL FITXER D’INVENTS','raco-invent-open')+(o.handle&&!o.writable?f2btn('PERMET DESAR','raco-invent-allow'):'')):'';
  return '<section aria-label="Invents al dispositiu"><h3>INVENTS A LA TAULETA</h3><p>'+status+'</p><p>Un fitxer per a tots els invents d’INVENTEM. No inclou criatures ni records.</p>'+buttons+'</section>';
 }
 async function racopapaInventAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaInventDisk();
  try{
   if(id==='raco-invent-create')await disk.create(racopapaSeedInvents);
   if(id==='raco-invent-open')await disk.open(racopapaSeedInvents);
   if(id==='raco-invent-allow')await disk.allow();
   racopapaSetStatus(disk.info().writable?'FITXER D’INVENTS ENLLAÇAT. JA POTS DESAR.':'FITXER D’INVENTS LLEGIT. ACTIVA EL PERMÍS PER DESAR.');
  }catch(e){if(e.name!=='AbortError')racopapaSetStatus(e.message||'NO S’HA POGUT ENLLAÇAR EL FITXER.');}
  if(state.place==='racopapa')render();
 }
 let racopapaRecords=null;
 function racopapaRecordDisk(){return racopapaRecords||(racopapaRecords=makeUniversRecords(InventemModel));}
 function racopapaSeedRecords(){return InventemModel.read(localStorage).records;}
 function racopapaRecordPanel(){
  const o=racopapaRecordDisk().info();
  const status=o.loaded?(o.writable?'FITXER ACTIU':'FITXER EN LECTURA. REACTIVA EL PERMÍS.'):(o.enabled?'RECUPERA EL FITXER EXISTENT.':'ELS RECORDS ENCARA ES DESEN AL NAVEGADOR.');
  const buttons=o.supported?((o.enabled?'':f2btn('CREA EL FITXER DE RECORDS','raco-record-create'))+f2btn('RECUPERA EL FITXER DE RECORDS','raco-record-open')+(o.handle&&!o.writable?f2btn('PERMET DESAR','raco-record-allow'):'')):'';
  return '<section aria-label="Records al dispositiu"><h3>RECORDS A LA TAULETA</h3><p>'+status+'</p><p>Desa els records d’INVENTEM amb la seva foto. No inclou l’àlbum del Conill.</p>'+buttons+'</section>';
 }
 async function racopapaRecordAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaRecordDisk();
  try{
   if(id==='raco-record-create')await disk.create(racopapaSeedRecords);
   if(id==='raco-record-open')await disk.open(racopapaSeedRecords);
   if(id==='raco-record-allow')await disk.allow();
   racopapaSetStatus(disk.info().writable?'FITXER DE RECORDS ENLLAÇAT. JA POTS DESAR.':'FITXER DE RECORDS LLEGIT. ACTIVA EL PERMÍS PER DESAR.');
  }catch(e){if(e.name!=='AbortError')racopapaSetStatus(e.message||'NO S’HA POGUT ENLLAÇAR EL FITXER.');}
  if(state.place==='racopapa')render();
 }
 function racopapaPanelScene(){
  const msg=strip(racopapa.status||'');
  const estrella=typeof racopapaEstrellaSectionHtml==='function'?racopapaEstrellaSectionHtml():'';
  return f2Scene('EL RACÓ DE PAPA',`<p class="raco-lead">DESA I RECUPERA EL PROGRÉS DEL DISPOSITIU.</p><div class="raco-device-files">${racopapaDiskPanel()}${racopapaCreaturePanel()}${racopapaInventPanel()}${racopapaRecordPanel()}</div>${estrella}<textarea id="raco-json" class="raco-textarea" rows="9" spellcheck="false" placeholder="Enganxa aquí el JSON de la còpia de seguretat..." aria-label="JSON de la còpia">${strip(racopapa.draft)}</textarea><label class="raco-check"><input type="checkbox" id="raco-replace-ok"> <span>ENTENC QUE SUBSTITUIRÉ TOTES LES DADES LOCALS DEL JOC</span></label>`,`<p id="raco-panel-msg" class="raco-msg" role="status">${msg}</p>`,f2btn('📤 EXPORTAR CÒPIA','raco-export')+f2btn('📥 FUSIONAR','raco-import-merge')+f2btn('⚠️ SUBSTITUIR TOT','raco-import-replace')+f2btn('SORTIR','raco-exit'),'mapa','raco-panel')
}

function racopapaSetStatus(t){racopapa.status=String(t||'')}
function racopapaReadJson(){
  const el=app.querySelector('#raco-json');
  return el?String(el.value||'').trim():racopapa.draft
}
function racopapaSaveDraft(){
  racopapa.draft=racopapaReadJson()
}

function racopapaExport(){
  if(typeof progresBackupExportString!=='function')return racopapaSetStatus('NO ES POT EXPORTAR ARA.');
  const json=progresBackupExportString();
  racopapa.draft=json;
  racopapaSetStatus('CÒPIA LLESTA. REVISA EL TEXT I DESA’L EN UN LLOC SEGUR.');
  const el=app.querySelector('#raco-json');
  if(el)el.value=json;
  try{
    if(typeof navigator!=='undefined'&&navigator.clipboard?.writeText)navigator.clipboard.writeText(json).catch(()=>{})
  }catch{}
  try{
    const blob=new Blob([json],{type:'application/json'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='el-nostre-univers-copia.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),500);
  }catch{}
}

function racopapaImport(mode){
  racopapaSaveDraft();
  let pack;
  try{pack=JSON.parse(racopapa.draft)}catch{racopapaSetStatus('EL TEXT NO ÉS UN JSON VÀLID.');return}
  if(UniversDibuixos.active()&&Object.hasOwn(pack?.keys||{},F3_KEY)){
    racopapaSetStatus('ELS DIBUIXOS VAN AMB EL FITXER DE LA TAULETA. NO S’HA IMPORTAT AQUESTA CÒPIA.');
    return;
  }
  if(mode==='replace'){
    const ok=app.querySelector('#raco-replace-ok')?.checked;
    if(!ok){racopapaSetStatus('MARCA LA CASLLA DE CONFIRMACIÓ ABANS DE SUBSTITUIR TOT.');return}
    if(typeof window.confirm==='function'&&!window.confirm('SUBSTITUIR TOTES LES DADES LOCALS? AQUEST PAS NO ES POT DESFER FÀCILMENT.'))return;
  }
  if(typeof progresBackupImport!=='function'){racopapaSetStatus('NO ES POT IMPORTAR ARA.');return}
  const opts=mode==='replace'?{mode:'replace',replaceConfirmed:true}:{mode:'merge'};
  const r=progresBackupImport(pack,opts);
  if(!r.ok){
    const why=r.reason==='validacio'?'LA CÒPIA NO ÉS CORRECTA.':r.reason==='replace'?'CAL CONFIRMAR LA SUBSTITUCIÓ.':'NO S’HA POGUT DESAR.';
    racopapaSetStatus(why);
    return
  }
  racopapaSetStatus(mode==='replace'?'DADES SUBSTITUÏDES.':'DADES FUSIONADES CORRECTAMENT.')
}

function racopapaTryEnter(){
  const el=app.querySelector('#raco-code');
  const code=String(el?.value||'').trim().toUpperCase();
  const msg=app.querySelector('#raco-gate-msg');
  if(code!==RACO_PAPA_CODE){if(msg)msg.textContent='CODI INCORRECTE.';return}
  racopapaSetAdult(true);
  racopapaSetStatus('');
  nav('racopapa');
}

const actionRaco=action;
action=function(id){
  switch(id){
    case'raco-gate-enter':racopapaTryEnter();return;
    case'raco-gate-cancel':racopapaSetAdult(false);back();return;
    case'raco-disk-create':case'raco-disk-open':case'raco-disk-allow':void racopapaDiskAction(id);return;
    case'raco-creature-create':case'raco-creature-open':case'raco-creature-allow':void racopapaCreatureAction(id);return;
    case'raco-invent-create':case'raco-invent-open':case'raco-invent-allow':void racopapaInventAction(id);return;
    case'raco-record-create':case'raco-record-open':case'raco-record-allow':void racopapaRecordAction(id);return;
    case'raco-export':racopapaExport();render();return;
    case'raco-import-merge':racopapaImport('merge');render();return;
    case'raco-import-replace':racopapaImport('replace');render();return;
    case'raco-exit':racopapaSaveDraft();racopapaSetAdult(false);racopapaSetStatus('');back();return;
  }
  return actionRaco(id)
};

Object.assign(SCENES,{'racopapa-gate':racopapaGateScene,racopapa:racopapaPanelScene});

const renderRacoGate=render;
render=function(){
  if(state.place==='racopapa'&&!racopapaAdultOk()){nav('racopapa-gate');return}
  const out=renderRacoGate();
  if(state.place==='map'){
    const foot=app.querySelector('.footer');
    if(foot&&!foot.dataset.racoBound){foot.dataset.racoBound='1';foot.addEventListener('click',racopapaFooterTap)}
  }
  return out
};