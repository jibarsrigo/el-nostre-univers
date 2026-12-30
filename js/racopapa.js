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
// Només carregam el catàleg quan l'operació necessita comparar sobres i missions.
async function racopapaCatalegGA(boto){
  if(granAventuraDies().length)return true;
  boto.disabled=true;
  const titol=boto.textContent;
  boto.textContent='UN MOMENT…';
  granAventuraCat.failed=false;
  const dies=await new Promise(resolve=>granAventuraLoad(resolve));
  boto.disabled=false;
  boto.textContent=titol;
  return !!dies?.length;
}

const RACO_GA_ANTERIOR='nostre-gran-aventura-abans-reparacio-v1';
function racopapaPanellGA(){
  let anterior=false;
  try{anterior=!!localStorage.getItem(RACO_GA_ANTERIOR)}catch{}
  return `<section class="raco-ga">
    ${f2btn('REVISA EL PROGRÉS DE L’AVENTURA','raco-ga-revisa')}
    <p id="raco-ga-estat" role="status"></p>
    <a id="raco-ga-anterior" download="progres-abans-de-reparar.json" href="#" ${anterior?'':'hidden'}>Descarrega la còpia del progrés anterior a la reparació</a>
  </section>`;
}

async function racopapaRevisaGA(){
  const missatge=app.querySelector('#raco-ga-estat');
  if(!missatge||!racopapaAdultOk())return;
  function informa(text){
    missatge.textContent=text;
    missatge.scrollIntoView({block:'nearest'});
  }
  try{
    const llest=await racopapaCatalegGA(app.querySelector('[data-action="raco-ga-revisa"]'));
    if(!missatge.isConnected||!racopapaAdultOk())return;
    if(!llest)return informa('No s’ha pogut llegir el catàleg. Torna-ho a provar.');
    const text=localStorage.getItem(PROGRES_LS_KEY),original=JSON.parse(text);
    if(!granAventuraDadesValides(original))return informa('No s’ha pogut revisar el progrés. No s’ha canviat res.');
    if(!granAventuraTeDades(original))return informa('Encara no hi ha cap aventura per revisar.');
    if(!granAventuraCatalegCobreix(original))return informa('El catàleg no inclou tot el progrés. No s’ha canviat res.');
    const abans=progresCoerce(original);
    const {registre,granAventura}=granAventuraFusiona(abans,progresEmpty());
    // L'ordre de les claus d'un JSON no és cap discrepància de progrés.
    const ordenat=v=>JSON.stringify(v,(_,d)=>d&&typeof d==='object'&&!Array.isArray(d)
      ? Object.fromEntries(Object.keys(d).sort().map(k=>[k,d[k]])) : d);
    if(ordenat(abans.granAventura)===ordenat(granAventura)&&
       ordenat(abans.missions.registre)===ordenat(registre)){
      return informa('Els sobres i les missions de la Gran Aventura coincideixen.');
    }
    const anterior=localStorage.getItem(RACO_GA_ANTERIOR);
    const avis=anterior?' La còpia local de la reparació anterior se substituirà.':'';
    if(!window.confirm('Els sobres i les missions no coincideixen. Vols guardar una còpia del progrés actual en aquest navegador i reparar la Gran Aventura?'+avis)){
      return informa('No s’ha canviat res.');
    }
    if(!racopapaAdultOk()||!missatge.isConnected)return;
    const nou={...original,granAventura,missions:{...original.missions,registre},
      meta:{...original.meta,updatedAt:Date.now()}};
    const copia=JSON.stringify({backupVersion:BACKUP_VERSION,app:BACKUP_APP,exportedAt:Date.now(),keys:{[PROGRES_LS_KEY]:original}});
    if(localStorage.getItem(PROGRES_LS_KEY)!==text||localStorage.getItem(RACO_GA_ANTERIOR)!==anterior){
      return informa('El progrés ha canviat. Torna a revisar-lo.');
    }
    localStorage.setItem(RACO_GA_ANTERIOR,copia);
    if(localStorage.getItem(RACO_GA_ANTERIOR)!==copia)return informa('No s’ha pogut verificar la còpia. No s’ha reparat res.');
    app.querySelector('#raco-ga-anterior').hidden=false;
    const resultat=JSON.stringify(nou);
    if(localStorage.getItem(PROGRES_LS_KEY)!==text)return informa('El progrés ha canviat. Torna a revisar-lo.');
    localStorage.setItem(PROGRES_LS_KEY,resultat);
    informa(localStorage.getItem(PROGRES_LS_KEY)===resultat?'Progrés reparat. Ja pots continuar la Gran Aventura.':'Torna a revisar el progrés. No s’ha pogut confirmar la reparació.');
  }catch{informa('No s’ha pogut completar la revisió. Comprova l’espai disponible i torna-ho a provar.')}
}

function racopapaPanelScene(){
  const msg=strip(racopapa.status||'');
  const estrella=typeof racopapaEstrellaSectionHtml==='function'?racopapaEstrellaSectionHtml():'';
  return f2Scene('EL RACÓ DE PAPA',`<p class="raco-lead">CÒPIA DEL PROGRÉS I DE LA GALERIA ANTIGA. NO INCLOU TOTS ELS JOCS NI ELS FITXERS DE LA TAULETA.</p><div class="raco-device-files">${racopapaDiskPanel()}${racopapaCreaturePanel()}${racopapaInventPanel()}${racopapaRecordPanel()}${racopapaConillPanel()}</div>${estrella}${racopapaPanellGA()}<textarea id="raco-json" class="raco-textarea" rows="9" spellcheck="false" placeholder="Enganxa aquí el JSON de la còpia de seguretat..." aria-label="JSON de la còpia">${strip(racopapa.draft)}</textarea><label class="raco-check"><input type="checkbox" id="raco-replace-ok"> <span>SUBSTITUEIX NOMÉS LES CATEGORIES INCLOSES. HE TANCAT LES ALTRES PESTANYES.</span></label>`,`<p id="raco-panel-msg" class="raco-msg" role="status">${msg}</p>`,f2btn('📤 EXPORTAR CÒPIA','raco-export')+f2btn('📥 FUSIONAR','raco-import-merge')+f2btn('⚠️ SUBSTITUIR','raco-import-replace')+f2btn('SORTIR','raco-exit'),'mapa','raco-panel')
}

function racopapaSetStatus(t){racopapa.status=String(t||'')}
function racopapaReadJson(){
  const el=app.querySelector('#raco-json');
  return el?String(el.value||'').trim():racopapa.draft
}
function racopapaSaveDraft(){
  racopapa.draft=racopapaReadJson()
}

function racopapaAbast(claus){
  const noms=['desbloquejos','galeria antiga','progrés i missions','sessions de joc'];
  return 'Inclou '+claus.length+' de 4 categories ('+noms.filter((_,i)=>claus.includes(BACKUP_KEYS[i])).join(', ')+').';
}
async function racopapaExport(){
  const camp=app.querySelector('#raco-json');
  if(!camp||camp.readOnly)return;
  camp.readOnly=true;
  try{
    await UniversDibuixos.ready;
    if(!Restauracio.disponible())throw Error();
    const pack=progresBackupExport();
    if(!Object.keys(pack.keys).length)return racopapaSetStatus('NO HI HA CATEGORIES DE LA CÒPIA GENERAL PER EXPORTAR.');
    if(!progresBackupValidaPack(pack).ok||!await progresVerificaImatges(pack.keys[F3_KEY]||[]))throw Error();
    const progres=pack.keys[PROGRES_LS_KEY];
    if(progres&&(granAventuraTeDades(progres)||Object.keys(progres.missions.registre).length)){
      if(!await racopapaCatalegGA(app.querySelector('[data-action="raco-export"]')))throw Error();
      missionsCatalog.failed=false;
      await new Promise(resolve=>missionsLoadCatalog(resolve));
      if(!progresComprovaAventura(progres,true))throw Error();
    }
    if(!camp.isConnected||!racopapaAdultOk())return;
    if(!Restauracio.disponible()||JSON.stringify(progresBackupExport().keys)!==JSON.stringify(pack.keys))throw Error();
    const json=JSON.stringify(pack);
    racopapa.draft=json;
    camp.value=json;
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    a.download='el-nostre-univers-copia.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    try{navigator.clipboard?.writeText(json).catch(()=>{})}catch{}
    const avis=UniversDibuixos.active()?' Els dibuixos del fitxer van a part. Els del navegador poden ser antics.':'';
    racopapaSetStatus('COMPROVA LA DESCÀRREGA. '+racopapaAbast(Object.keys(pack.keys))+avis);
  }catch{
    racopapaSetStatus('NO HEM POGUT VERIFICAR LA CÒPIA. CONSERVA L’ANTERIOR.');
  }finally{
    camp.readOnly=false;
    if(camp.isConnected&&racopapaAdultOk()){
      render();
      app.querySelector('#raco-panel-msg')?.scrollIntoView({block:'nearest'});
    }
  }
}

function racopapaConfirmaParcial(mode,claus,galeria){
  const substituir=mode==='replace';
  const noms={'nostre-fase1-records':'Desbloquejos',[PROGRES_LS_KEY]:'Progrés i missions',
    'nostre-activitats-sessions-v1':'Sessions de joc'};
  const accio=substituir?'SUBSTITUEIX':'FUSIONA';
  const singular={drawing:'el dibuix',creature:'la criatura',object:'l’invent'};
  const resum=galeria.length===0?'La galeria de la còpia és buida.':
    galeria.length===1?'No s’importarà '+singular[galeria[0].kind]+' de la còpia.':
    'No s’importaran les '+galeria.length+' creacions de la còpia.';
  const panell=document.createElement('dialog');
  panell.className='raco-parcial';
  panell.setAttribute('aria-labelledby','raco-parcial-titol');
  panell.innerHTML=`<form method="dialog">
    <h2 id="raco-parcial-titol">Conserva els dibuixos</h2>
    <p>Els dibuixos estan vinculats a un fitxer de la tauleta. El fitxer i la galeria actual quedaran intactes.</p>
    <p>${resum}</p>
    <div><strong>${substituir?'Se substituiran només aquestes dades':'Es fusionaran només aquestes dades'}</strong>
    <ul>${claus.map(k=>'<li>'+noms[k]+'</li>').join('')}</ul></div>
    <footer><button class="f2-btn" value="cancel" autofocus>CANCEL·LA</button>
    <button class="f2-btn" value="ok">${accio}</button></footer>
  </form>`;
  app.append(panell);
  return new Promise(resolve=>{
    panell.onclose=()=>{panell.remove();resolve(panell.returnValue==='ok')};
    panell.showModal();
  });
}

function racopapaErrorImport(r){
  const missatges={
    rebut:'NO S’HA POGUT PROTEGIR LA RECUPERACIÓ. NO S’HA IMPORTAT RES. CONSERVA LA CÒPIA ORIGINAL.',
    espai:'NO HI HA ESPAI PER PROTEGIR LES DADES. ES CONSERVEN LES ANTERIORS.',
    locals:'NO PODEM VALIDAR LES DADES ACTUALS. NO S’HA SUBSTITUÏT RES.',
    pestanyes:'TANCA LES ALTRES PESTANYES DEL JOC I TORNA-HO A PROVAR.',
    suport:'OBRE EL JOC A CHROME AMB UNA CONNEXIÓ SEGURA PER RECUPERAR LA CÒPIA.',
    pendent:'CAL REVISAR LA RECUPERACIÓ ABANS DE CONTINUAR.',
    escriptura:'NO S’HA POGUT DESAR. ES CONSERVEN LES DADES ANTERIORS.',
    motor:'EL MOTOR DE L’AVENTURA NO ESTÀ DISPONIBLE. NO S’HA FUSIONAT RES.',
    incompatible:'EL PROGRÉS NO COINCIDEIX AMB LES MISSIONS. NO S’HA IMPORTAT RES.',
    cataleg:'NO S’HA POGUT LLEGIR EL CATÀLEG. NO S’HA IMPORTAT RES.',
    validacio:'LA CÒPIA NO ÉS CORRECTA.',
    buida:'LA CÒPIA NO CONTÉ DADES QUE ES PUGUIN RECUPERAR.',
    nomesGaleria:'AQUESTA CÒPIA NOMÉS CONTÉ LA GALERIA. NO S’HA CANVIAT RES.',
    galeria:'HA CANVIAT L’ENLLAÇ DELS DIBUIXOS. TORNA-HO A PROVAR.',
    conflicte:'HI HA CREACIONS DIFERENTS AMB EL MATEIX IDENTIFICADOR. NO S’HA CANVIAT RES.',
    canvi:'LES DADES HAN CANVIAT. TORNA A REVISAR LA CÒPIA.',
    lectura:'NO S’HAN POGUT LLEGIR LES DADES LOCALS. NO S’HA CANVIAT RES.',
    replace:'MARCA LA CASELLA DE CONFIRMACIÓ ABANS DE SUBSTITUIR LES DADES.'
  };
  racopapaSetStatus(missatges[r.reason]||'NO S’HA POGUT DESAR.')
}

async function racopapaImport(mode){
  const camp=app.querySelector('#raco-json'),text=camp.value;
  const vigent=()=>camp.isConnected&&camp.value===text&&racopapaAdultOk();
  const substituir=mode==='replace';
  racopapaSaveDraft();
  let pack;
  try{pack=JSON.parse(racopapa.draft)}catch{racopapaSetStatus('EL TEXT NO ÉS UN JSON VÀLID.');return}
  if(typeof progresBackupAbast!=='function')return racopapaSetStatus('NO ES POT IMPORTAR ARA.');
  await UniversDibuixos.ready;
  if(!vigent())return;
  const pla=progresBackupAbast(pack);
  if(!pla.ok)return racopapaErrorImport(pla);
  const marcat=()=>app.querySelector('#raco-replace-ok')?.checked;
  if(substituir&&!marcat())return racopapaErrorImport({reason:'replace'});
  const anteriors=Object.fromEntries(pla.claus.map(k=>[k,Restauracio.llegeix(k)]));
  if(pla.protegida){
    if(!await racopapaConfirmaParcial(mode,pla.claus,pack.keys[F3_KEY])){
      if(vigent())racopapaSetStatus('NO S’HA CANVIAT RES.');
      return;
    }
  }else if(substituir&&!window.confirm('SUBSTITUIR LES DADES INCLOSES A LA CÒPIA? AQUEST PAS NO ES POT DESFER FÀCILMENT.'))return racopapaSetStatus('NO S’HA CANVIAT RES.');
  const opts={mode,replaceConfirmed:substituir,senseGaleria:pla.protegida,anteriors,
    vigent:()=>vigent()&&(!substituir||marcat())};
  let r=await progresBackupImport(pack,opts);
  if(!vigent())return;
  if(r?.reason==='cataleg'){
    const boto=app.querySelector('[data-action="raco-import-'+mode+'"]');
    const llest=await racopapaCatalegGA(boto);
    if(!vigent())return;
    if(llest&&typeof missionsLoadCatalog==='function'){
      missionsCatalog.failed=false;
      await new Promise(resolve=>missionsLoadCatalog(resolve));
      if(vigent())r=await progresBackupImport(pack,opts);
    }
  }
  if(!r||!vigent())return;
  if(!r.ok)return racopapaErrorImport(r);
  const ambit=racopapaAbast(r.claus);
  const nota=pla.protegida?' EL FITXER DE DIBUIXOS I LA GALERIA NO HAN CANVIAT.':'';
  racopapaSetStatus((r.igual?'LES DADES JA COINCIDEIXEN. ':'APLICADA EN AQUESTA SESSIÓ. PENDENT DE COMPROVAR. ')+ambit+nota);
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
    case'raco-export':void racopapaExport();return;
    case'raco-ga-revisa':void racopapaRevisaGA();return;
    case'raco-import-merge':case'raco-import-replace':{
      const camp=app.querySelector('#raco-json'),text=camp.value;
      if(!racopapaAdultOk()||!camp.isConnected||camp.readOnly)return;
      camp.readOnly=true;
      racopapaSetStatus('');
      const missatge=app.querySelector('#raco-panel-msg');
      if(missatge)missatge.textContent='';
      racopapaImport(id==='raco-import-merge'?'merge':'replace').catch(()=>{
        if(camp.isConnected)racopapaSetStatus('NO S’HA POGUT CONFIRMAR LA IMPORTACIÓ. REVISA LES DADES.');
      }).finally(()=>{
        camp.readOnly=false;
        if(!camp.isConnected||camp.value!==text||!racopapaAdultOk())return;
        render();
        app.querySelector('#raco-panel-msg')?.scrollIntoView({block:'nearest'});
      });
      return;
    }
    case'raco-exit':racopapaClose();return;
  }
  return actionRaco(id)
};

Object.assign(SCENES,{'racopapa-gate':racopapaGateScene,racopapa:racopapaPanelScene});

const renderRacoGate=render;
render=function(){
  if(state.place==='racopapa'&&!racopapaAdultOk()){nav('racopapa-gate');return}
  const out=renderRacoGate();
  if(state.place==='racopapa'&&racopapaAdultOk()){
    window.VeusLocals?.panel(app.querySelector('.raco-device-files'));
    const link=app.querySelector('#raco-ga-anterior');
    if(link)link.onclick=e=>{
      try{
        const copia=localStorage.getItem(RACO_GA_ANTERIOR);
        if(!copia||!racopapaAdultOk())throw Error();
        const url=URL.createObjectURL(new Blob([copia],{type:'application/json'}));
        link.href=url;
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch{e.preventDefault();app.querySelector('#raco-ga-estat').textContent='No s’ha pogut llegir la còpia anterior.'}
    };
  }
  return out
};