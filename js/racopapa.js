'use strict';
/* Etapa 4 — EL RACÓ DE PAPA: còpia i recuperació (només adult). */
const RACO_PAPA_SESSION='racopapa-adult-v1';
const RACO_PAPA_CODE='PAPA';
const racopapa={draft:'',status:'',fileStatus:Object.create(null)};

function racopapaAdultOk(){try{return sessionStorage.getItem(RACO_PAPA_SESSION)==='1'}catch{return false}}
function racopapaSetAdult(ok){try{if(ok)sessionStorage.setItem(RACO_PAPA_SESSION,'1');else sessionStorage.removeItem(RACO_PAPA_SESSION)}catch{}}

// Accés explícit des de l'engranatge del mapa; el codi d'adult es manté.
function racopapaOpenGate(){
  if(state.place!=='map')return;
  racopapaSetAdult(false);
  state.previous='map';go('racopapa-gate');
}
function racopapaClose(){
  if(state.place==='racopapa')racopapaSaveDraft();
  racopapaSetAdult(false);racopapaSetStatus('');leaveTo('map');
}
function racopapaGateScene(){
  return f2Scene('ACCES RESERVAT',`<label class="raco-label" for="raco-code">CODI SECRET (4 LLETRES)</label><input id="raco-code" class="f2-name raco-input" maxlength="12" autocomplete="off" spellcheck="false" placeholder="••••"><p class="raco-hint">NOMÉS PER A PARES I MARES. LA NENA NO HA DE VEURE AQUEST LLOC.</p>`,`<p id="raco-gate-msg" role="status"></p>`,f2btn('ENTRAR','raco-gate-enter')+f2btn('← MAPA','raco-gate-cancel'),'mapa','raco-gate')
}

// A file card is not allowed to announce a missing link before its existing boot finishes.
const racopapaBootWatch=new WeakSet(),racopapaBootReady=new WeakSet();
function racopapaWatchBoot(disk,options){
 if(racopapaBootWatch.has(disk))return;
 racopapaBootWatch.add(disk);
 const finish=()=>{
  racopapaBootReady.add(disk);
  if(state.place!=='racopapa'||!racopapaAdultOk())return;
  const selector='[data-raco-file="'+options.key+'"]',card=app.querySelector(selector);
  if(!card)return;
  // Replace only this card: leave the draft, scroll and voice controls untouched.
  card.outerHTML=racopapaFileCard(disk,options);
  app.querySelector(selector)?.querySelectorAll('[data-action]').forEach(el=>el.addEventListener('click',()=>action(el.dataset.action)));
 };
 Promise.resolve(disk.ready).then(finish,finish);
}
// Keep file feedback by its own controls, separate from the legacy backup actions.
function racopapaFileCard(disk,options){
 const {key,label,title,create,description}=options,o=disk.info();
 racopapaWatchBoot(disk,options);
  let stateText,buttons='';
  const open=f2btn('RECUPERA EL MATEIX FITXER',key+'-open');
  if(!o.supported){
    stateText='Obre la web en Chrome per enllaçar el fitxer.';
  }else if(o.loaded&&o.writable){
    stateText='FITXER ACTIU · Ja pots desar.';
  }else if(!racopapaBootReady.has(disk)){
    stateText='CARREGANT EL FITXER…';
  }else if(o.handle){
    stateText='Chrome recorda el fitxer, però necessita permís per desar.';
    buttons=f2btn('PERMET DESAR',key+'-allow')+'<details><summary>Si no pots donar permís</summary>'+open+'</details>';
  }else if(o.enabled){
    stateText='Chrome ha perdut l’enllaç. Selecciona el mateix fitxer de la tauleta.';
    buttons=open;
  }else{
    stateText='Encara es desa al navegador. Si ja tens un fitxer, recupera’l.';
    buttons=f2btn(create,key+'-create')+open;
  }
  const msg=strip(racopapa.fileStatus[key]||'');
  return '<section data-raco-file="'+key+'" aria-label="'+label+'"><h3>'+title+'</h3><p>'+stateText+(o.name?' · '+strip(o.name):'')+'</p>'+
    buttons+(msg?'<p role="status">'+msg+'</p>':'')+'<p>'+description+'</p></section>';
}
function racopapaDiskPanel(){
  return racopapaFileCard(UniversDibuixos,{key:'raco-disk',label:'Dibuixos al dispositiu',title:'DIBUIXOS A LA TAULETA',create:'CREA EL FITXER DE DIBUIXOS',description:'Un fitxer per a tots els dibuixos. No inclou criatures ni records.'});
 }
 async function racopapaDiskAction(actionId){
  racopapaSetStatus('');racopapa.fileStatus['raco-disk']='';
  try{
   if(actionId==='raco-disk-create')await UniversDibuixos.create(f3LegacyDrawings);
   if(actionId==='raco-disk-open')await UniversDibuixos.open(f3LegacyDrawings);
   if(actionId==='raco-disk-allow')await UniversDibuixos.allow();
  }catch(e){if(e.name!=='AbortError')racopapa.fileStatus['raco-disk']=e.message||'No s’ha pogut enllaçar el fitxer.';}
  if(state.place==='racopapa')render();
 }
 let racopapaCreatures=null;
 function racopapaCreatureDisk(){return racopapaCreatures||(racopapaCreatures=makeUniversCriatures(InventemModel));}
 function racopapaSeedCreatures(){return InventemModel.read(localStorage).items.filter(x=>x.kind==='creature');}
 function racopapaCreaturePanel(){
  return racopapaFileCard(racopapaCreatureDisk(),{key:'raco-creature',label:'Criatures al dispositiu',title:'CRIATURES A LA TAULETA',create:'CREA EL FITXER DE CRIATURES',description:'Un fitxer per a totes les criatures d’INVENTEM. No inclou invents ni records.'});
 }
 async function racopapaCreatureAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaCreatureDisk();
  racopapaSetStatus('');racopapa.fileStatus['raco-creature']='';
  try{
   if(id==='raco-creature-create')await disk.create(racopapaSeedCreatures);
   if(id==='raco-creature-open')await disk.open(racopapaSeedCreatures);
   if(id==='raco-creature-allow')await disk.allow();
  }catch(e){if(e.name!=='AbortError')racopapa.fileStatus['raco-creature']=e.message||'No s’ha pogut enllaçar el fitxer.';}
  if(state.place==='racopapa')render();
 }
 let racopapaInvents=null;
 function racopapaInventDisk(){return racopapaInvents||(racopapaInvents=makeUniversInvents(InventemModel));}
 function racopapaSeedInvents(){return InventemModel.read(localStorage).items.filter(x=>x.kind==='object');}
 function racopapaInventPanel(){
  return racopapaFileCard(racopapaInventDisk(),{key:'raco-invent',label:'Invents al dispositiu',title:'INVENTS A LA TAULETA',create:'CREA EL FITXER D’INVENTS',description:'Un fitxer per a tots els invents d’INVENTEM. No inclou criatures ni records.'});
 }
 async function racopapaInventAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaInventDisk();
  racopapaSetStatus('');racopapa.fileStatus['raco-invent']='';
  try{
   if(id==='raco-invent-create')await disk.create(racopapaSeedInvents);
   if(id==='raco-invent-open')await disk.open(racopapaSeedInvents);
   if(id==='raco-invent-allow')await disk.allow();
  }catch(e){if(e.name!=='AbortError')racopapa.fileStatus['raco-invent']=e.message||'No s’ha pogut enllaçar el fitxer.';}
  if(state.place==='racopapa')render();
 }
 let racopapaRecords=null;
 function racopapaRecordDisk(){return racopapaRecords||(racopapaRecords=makeUniversRecords(InventemModel));}
 function racopapaSeedRecords(){return InventemModel.read(localStorage).records;}
 function racopapaRecordPanel(){
  return racopapaFileCard(racopapaRecordDisk(),{key:'raco-record',label:'Records al dispositiu',title:'RECORDS A LA TAULETA',create:'CREA EL FITXER DE RECORDS',description:'Desa els records d’INVENTEM amb la seva foto. No inclou l’àlbum del Conill.'});
 }
 async function racopapaRecordAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaRecordDisk();
  racopapaSetStatus('');racopapa.fileStatus['raco-record']='';
  try{
   if(id==='raco-record-create')await disk.create(racopapaSeedRecords);
   if(id==='raco-record-open')await disk.open(racopapaSeedRecords);
   if(id==='raco-record-allow')await disk.allow();
  }catch(e){if(e.name!=='AbortError')racopapa.fileStatus['raco-record']=e.message||'No s’ha pogut enllaçar el fitxer.';}
  if(state.place==='racopapa')render();
 }
 // The parent page outlives the Conill iframe. Never persist its unsaved photo.
 const racopapaConillPhotoSession={pending:null,saving:false,fileBusy:false};
 function racopapaConillPhotoDraft(){return racopapaConillPhotoSession;}
 let racopapaConillPhotos=null;
 function racopapaConillPhotoDisk(){return racopapaConillPhotos||(racopapaConillPhotos=makeUniversConillPhotos());}
 function racopapaConillPanel(){
  return racopapaFileCard(racopapaConillPhotoDisk(),{key:'raco-conill',label:'Fotos del Conill al dispositiu',title:'FOTOS DEL CONILL A LA TAULETA',create:'CREA EL FITXER DE FOTOS',description:'Només les fotos de l’àlbum del Conill. No inclou els records d’INVENTEM.'});
 }
 async function racopapaConillAction(id){
  if(!racopapaAdultOk())return;
  const disk=racopapaConillPhotoDisk();
  racopapaSetStatus('');racopapa.fileStatus['raco-conill']='';
  try{
   if(id==='raco-conill-create')await disk.create(readConillLegacyAlbum);
   if(id==='raco-conill-open')await disk.open(readConillLegacyAlbum);
   if(id==='raco-conill-allow')await disk.allow();
  }catch(e){if(e.name!=='AbortError')racopapa.fileStatus['raco-conill']=e.message||'No s’ha pogut enllaçar el fitxer.';}
  if(state.place==='racopapa')render();
 }
 function racopapaPanelScene(){
  const msg=strip(racopapa.status||'');
  const estrella=typeof racopapaEstrellaSectionHtml==='function'?racopapaEstrellaSectionHtml():'';
  return f2Scene('EL RACÓ DE PAPA',`<p class="raco-lead">DESA I RECUPERA EL PROGRÉS DEL DISPOSITIU.</p><div class="raco-device-files">${racopapaDiskPanel()}${racopapaCreaturePanel()}${racopapaInventPanel()}${racopapaRecordPanel()}${racopapaConillPanel()}</div>${estrella}<textarea id="raco-json" class="raco-textarea" rows="9" spellcheck="false" placeholder="Enganxa aquí el JSON de la còpia de seguretat..." aria-label="JSON de la còpia">${strip(racopapa.draft)}</textarea><label class="raco-check"><input type="checkbox" id="raco-replace-ok"> <span>ENTENC QUE SUBSTITUIRÉ TOTES LES DADES LOCALS DEL JOC</span></label>`,`<p id="raco-panel-msg" class="raco-msg" role="status">${msg}</p>`,f2btn('📤 EXPORTAR CÒPIA','raco-export')+f2btn('📥 FUSIONAR','raco-import-merge')+f2btn('⚠️ SUBSTITUIR TOT','raco-import-replace')+f2btn('SORTIR','raco-exit'),'mapa','raco-panel')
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
  if((id==='back'||id==='home')&&(state.place==='racopapa'||state.place==='racopapa-gate')){racopapaClose();return}
  switch(id){
    case'raco-open':racopapaOpenGate();return;
    case'raco-gate-enter':racopapaTryEnter();return;
    case'raco-gate-cancel':racopapaClose();return;
    case'raco-disk-create':case'raco-disk-open':case'raco-disk-allow':void racopapaDiskAction(id);return;
    case'raco-creature-create':case'raco-creature-open':case'raco-creature-allow':void racopapaCreatureAction(id);return;
    case'raco-invent-create':case'raco-invent-open':case'raco-invent-allow':void racopapaInventAction(id);return;
    case'raco-record-create':case'raco-record-open':case'raco-record-allow':void racopapaRecordAction(id);return;
    case'raco-conill-create':case'raco-conill-open':case'raco-conill-allow':void racopapaConillAction(id);return;
    case'raco-export':racopapaExport();render();return;
    case'raco-import-merge':racopapaImport('merge');render();return;
    case'raco-import-replace':racopapaImport('replace');render();return;
    case'raco-exit':racopapaClose();return;
  }
  return actionRaco(id)
};

Object.assign(SCENES,{'racopapa-gate':racopapaGateScene,racopapa:racopapaPanelScene});

const renderRacoGate=render;
render=function(){
  if(state.place==='racopapa'&&!racopapaAdultOk()){nav('racopapa-gate');return}
  const out=renderRacoGate();
  if(state.place==='racopapa'&&racopapaAdultOk())window.VeusLocals?.panel(app.querySelector('.raco-device-files'));
  return out
};