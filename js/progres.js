'use strict';
/* Etapa 3a — progrés permanent (B) i clau futura missions (C). Sense migració retroactiva. */
const PROGRES_LS_KEY='nostre-univers-progres-v1';
const PROGRES_SCHEMA=1;
const PROGRES_FONTS_AMIC=new Set(['cartes','ombres','diferencies','fase1','manual']);
function progresEmpty(){return{v:PROGRES_SCHEMA,permanent:{amics:[],fonts:{}},missions:{v:0,registre:{}},granAventura:{v:1,lap:1,aventuraActiva:null,aventures:{},recompensesInventem:{}},meta:{updatedAt:0}}}
function progresNormalizeGrup(g){const s=String(g||'').trim().toLowerCase();return s||''}
function progresNormalizeFont(f){const s=String(f||'').trim().toLowerCase();return PROGRES_FONTS_AMIC.has(s)?s:''}
function progresLoadRaw(){try{const raw=localStorage.getItem(PROGRES_LS_KEY);if(!raw)return null;return JSON.parse(raw)}catch{return null}}
function progresCoerce(data){const out=progresEmpty();if(!data||typeof data!=='object')return out;const v=Number(data.v);if(v!==PROGRES_SCHEMA)return out;const amics=data.permanent?.amics??data.amics;if(Array.isArray(amics)){const set=new Set();amics.forEach(g=>{const n=progresNormalizeGrup(g);if(n)set.add(n)});out.permanent.amics=[...set].sort()}const fonts=data.permanent?.fonts;if(fonts&&typeof fonts==='object'){Object.keys(fonts).forEach(k=>{const g=progresNormalizeGrup(k);if(!g)return;const arr=fonts[k];if(!Array.isArray(arr))return;out.permanent.fonts[g]=[...new Set(arr.map(progresNormalizeFont).filter(Boolean))];})}if(data.missions&&typeof data.missions==='object'){out.missions.v=Number.isInteger(data.missions.v)?data.missions.v:0;const reg=data.missions.registre;if(reg&&typeof reg==='object')out.missions.registre={...reg}}if(data.granAventura&&typeof granAventuraCoerceBloc==='function')out.granAventura=granAventuraCoerceBloc(data.granAventura);return out}
function progresLoad(){return progresCoerce(progresLoadRaw())}
// Per escriure no podem confondre una lectura fallida amb una partida nova.
// Cada canvi parteix d'una única lectura i conserva les altres dades de la clau.
function progresObreEdicio(){
  try{
    const raw=localStorage.getItem(PROGRES_LS_KEY)??null;
    const p=raw===null?progresEmpty():JSON.parse(raw);
    if(!p||p.v!==PROGRES_SCHEMA||
      (typeof granAventuraDadesValides==='function'&&!granAventuraDadesValides(p))||
      (p.missions?.v!=null&&![0,1].includes(p.missions.v)))return null;
    return {raw,p};
  }catch{return null}
}
function progresDesaEdicio(ed){
  let escrit=false;
  try{
    ed.p.meta={...ed.p.meta,updatedAt:Date.now()};
    const text=JSON.stringify(ed.p);
    if((localStorage.getItem(PROGRES_LS_KEY)??null)!==ed.raw)return {ok:false,reason:'conflicte'};
    localStorage.setItem(PROGRES_LS_KEY,text);
    escrit=true;
    if(localStorage.getItem(PROGRES_LS_KEY)!==text)return {ok:false,reason:'confirmacio'};
    return {ok:true};
  }catch(e){
    return {ok:false,reason:escrit?'confirmacio':e?.name==='QuotaExceededError'?'espai':'escriptura'};
  }
}
function progresGrupsDescoberts(){return progresLoad().permanent.amics.slice()}
function progresTeGrup(grup){const g=progresNormalizeGrup(grup);return g?progresGrupsDescoberts().includes(g):false}
function progresGrupDesDePersonatge(p){if(!p||typeof p!=='object')return '';return progresNormalizeGrup(p.grup||p.id)}
function progresGrupDesDePersonatgeId(id,metaFn){if(typeof metaFn!=='function')return progresNormalizeGrup(id);const m=metaFn(id);return progresGrupDesDePersonatge(m)||progresNormalizeGrup(id)}
function progresRegistraDescobert(grup,font){
  const g=progresNormalizeGrup(grup),f=progresNormalizeFont(font);
  if(!g)return false;
  const ed=progresObreEdicio();
  if(!ed)return false;
  const {amics,fonts}=progresCoerce(ed.p).permanent;
  if(amics.includes(g)&&(!f||fonts[g]?.includes(f)))return true;
  if(!amics.includes(g)){amics.push(g);amics.sort()}
  if(f&&!fonts[g]?.includes(f))fonts[g]=[...(fonts[g]||[]),f];
  ed.p.permanent={...ed.p.permanent,amics,fonts};
  return progresDesaEdicio(ed).ok;
}
function progresGrupsJugables(personatgeList){const set=new Set();(personatgeList||[]).filter(p=>p&&p.enabled!==false).forEach(p=>{const g=progresGrupDesDePersonatge(p);if(g)set.add(g)});return[...set].sort()}
function progresQuedenPerDescobrir(personatgeList){const have=new Set(progresGrupsDescoberts());return progresGrupsJugables(personatgeList).filter(g=>!have.has(g)).length}
function progresSnapshot(){return progresLoad()}
function progresSenseMigracioRetroactiva(){return true}
function progresPersonatgeIdSecretOmbres(secret){return secret&&(secret.personatgeId||secret.id)||''}
function progresPersonatgePerId(id,list){return (list||[]).find(p=>p&&p.id===id)||null}
function progresGrupDesDeSecretOmbres(secret,personatgeList){const pid=progresPersonatgeIdSecretOmbres(secret);if(!pid)return '';const p=progresPersonatgePerId(pid,personatgeList);return p?progresGrupDesDePersonatge(p):progresNormalizeGrup(pid)}
function progresRegistraCartesTauler(ids,metaFn){if(typeof progresRegistraDescobert!=='function')return;(ids||[]).forEach(id=>{const m=typeof metaFn==='function'?metaFn(id):null;const g=m?progresGrupDesDePersonatge(m):progresNormalizeGrup(id);if(g)progresRegistraDescobert(g,'cartes')})}
function progresRegistraOmbresObjectiu(secret,personatgeList){const g=progresGrupDesDeSecretOmbres(secret,personatgeList);if(!g)return false;return progresRegistraDescobert(g,'ombres')}
const BACKUP_VERSION=1,BACKUP_APP='el-nostre-univers';
const BACKUP_KEYS=['nostre-fase1-records','nostre-creacions-v3','nostre-univers-progres-v1','nostre-activitats-sessions-v1'];
const BACKUP_SESSIONS_CAP=24;
// La còpia v1 conserva el format dels quatre magatzems originals. No aplicam
// valors per defecte a dades malmeses abans de decidir si es poden substituir.
function progresImatgeLocal(src){
  return typeof src==='string'&&src.length<=5_000_000&&
    /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(src);
}
function progresValidaV1(keys){
  const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const te=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const camps=(x,oblig,opc=[])=>obj(x)&&oblig.every(k=>te(x,k))&&
    Object.keys(x).every(k=>oblig.includes(k)||opc.includes(k));
  const id=s=>typeof s==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._:~-]{0,159}$/.test(s)&&!(s in Object.prototype);
  const unic=(a,valid)=>Array.isArray(a)&&a.every(valid)&&new Set(a).size===a.length;
  const data=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
  const color=s=>typeof s==='string'&&/^#[a-fA-F0-9]{6}$/.test(s);
  const activitat=s=>['cartes','ombres','diferencies','monstre-menja','bola-magica',
    'telescopi','mirador-bosc','portades','constellacio'].includes(s);
  function creacio(x){
    if(!obj(x)||!id(x.id)||typeof x.name!=='string'||!x.name.trim()||x.name.length>120)return false;
    const comuns=['id','kind','name'];
    if(x.kind==='drawing')return camps(x,[...comuns,'image'])&&progresImatgeLocal(x.image);
    if(x.kind==='object')return camps(x,[...comuns,'shape','gem','power'])&&color(x.gem)&&
      ['vareta','escut','cristall'].includes(x.shape)&&['llum','protecció','curar'].includes(x.power);
    return x.kind==='creature'&&camps(x,[...comuns,'species','body','belly','wings','ears','tail','mark'])&&
      color(x.body)&&color(x.belly)&&['drac','conill','monstret'].includes(x.species)&&
      ['ales','papallona','cap'].includes(x.wings)&&['banyes','orelles','punxes'].includes(x.ears)&&
      ['llarga','rodona','punxa'].includes(x.tail)&&['estrelles','cors','taques'].includes(x.mark);
  }
  function progr(p){
    // Les còpies de les etapes 3 i 4 encara no duien el bloc granAventura.
    if(!camps(p,['v','permanent','missions','meta'],['granAventura'])||p.v!==1||
      !camps(p.permanent,['amics','fonts'])||!camps(p.missions,['v','registre'])||
      !camps(p.meta,[],['updatedAt'])||(te(p.meta,'updatedAt')&&!data(p.meta.updatedAt)))return false;
    const {amics,fonts}=p.permanent,{v,registre}=p.missions,g=p.granAventura;
    if(!unic(amics,s=>id(s)&&s===s.toLowerCase())||!obj(fonts))return false;
    const grups=new Set(amics);
    if(!Object.entries(fonts).every(([k,list])=>grups.has(k)&&unic(list,f=>PROGRES_FONTS_AMIC.has(f))))return false;
    if(![0,1].includes(v)||!obj(registre)||(v===0&&Object.keys(registre).length))return false;
    const estat=s=>['pendent','en_curs','completada'].includes(s);
    function clau(k,sobre){
      const m=(sobre?/^ga-dia-\d{3}-slot-\d+~L([1-9]\d*)$/:/^ga-dia-\d{3}~L([1-9]\d*)$/).exec(k);
      return m&&Number.isSafeInteger(+m[1])&&+m[1]<=g.lap;
    }
    if(te(p,'granAventura')){
      if(!camps(g,['v','lap','aventuraActiva','aventures','recompensesInventem'])||g.v!==1||
        !Number.isSafeInteger(g.lap)||g.lap<1||!obj(g.aventures)||!obj(g.recompensesInventem))return false;
      if(g.aventuraActiva!==null&&(!id(g.aventuraActiva)||
        g.aventures[g.aventuraActiva+'~L'+g.lap]?.estat!=='en_curs'))return false;
      for(const [k,a] of Object.entries(g.aventures)){
        if(!clau(k,false)||!camps(a,['estat','slots','completadaAt','recompensaClaimed'])||
          !estat(a.estat)||!Array.isArray(a.slots)||a.slots.length!==3||
          !a.slots.every(s=>typeof s==='boolean')||!data(a.completadaAt))return false;
        const feta=a.estat==='completada';
        if(feta!==a.slots.every(Boolean)||feta!==(a.completadaAt>0)||
          (a.estat==='pendent'&&a.slots.some(Boolean))||a.recompensaClaimed!==te(g.recompensesInventem,k))return false;
      }
      for(const [k,premi] of Object.entries(g.recompensesInventem)){
        if(!clau(k,false)||!id(premi)||g.aventures[k]?.estat!=='completada')return false;
      }
    }
    let obertes=0;
    for(const [k,m] of Object.entries(registre)){
      if(k.includes('~')?(!g||!clau(k,true)):(!id(k)||!/^ga-[a-z0-9-]+$/.test(k)))return false;
      if(!camps(m,['estat','completacions','sessioActiva','recompensaClaimed'])||
        !estat(m.estat)||!Array.isArray(m.completacions)||m.recompensaClaimed!==false)return false;
      if(m.estat==='en_curs'?(!id(m.sessioActiva)||++obertes>1):m.sessioActiva!==null)return false;
      const ids=new Set();
      for(const c of m.completacions){
        if(m.estat!=='completada'||!camps(c,['sessionId','activitatId','ts'])||
          !id(c.sessionId)||ids.has(c.sessionId)||!activitat(c.activitatId)||!data(c.ts)||!c.ts)return false;
        ids.add(c.sessionId);
      }
      // La reparació 0A4 pot reconstruir una entrada sense inventar sessions.
      if(m.estat==='completada'&&!ids.size&&!k.includes('~'))return false;
    }
    return true;
  }
  if(!obj(keys)||!Object.keys(keys).length)return false;
  for(const [k,x] of Object.entries(keys)){
    if(k==='nostre-fase1-records'){
      if(!obj(x)||!Object.entries(x).every(([nom,m])=>id(nom)&&m===true))return false;
    }else if(k==='nostre-creacions-v3'){
      if(!Array.isArray(x)||!x.every(creacio)||new Set(x.map(c=>c.id)).size!==x.length)return false;
    }else if(k==='nostre-activitats-sessions-v1'){
      if(!obj(x)||!Object.entries(x).every(([nom,s])=>activitat(nom)&&camps(s,['completedSessionIds'])&&
        unic(s.completedSessionIds,id)&&s.completedSessionIds.length<=BACKUP_SESSIONS_CAP))return false;
    }else if(k!==PROGRES_LS_KEY||!progr(x))return false;
  }
  return true;
}

// Només imatges del mateix JSON, d'una en una. Comprovam també el final del
// fitxer perquè el descodificador pot tolerar un JPEG o un PNG incomplet.
async function progresVerificaImatges(galeria){
  if(!Array.isArray(galeria))return false;
  let pixels=0,quantitat=0;
  try{
    for(const x of galeria){
      if(x.kind!=='drawing')continue;
      const src=x.image;
      if(!progresImatgeLocal(src)||++quantitat>1000)return false;
      const inici=src.indexOf(',')+1,n=src.length-inici;
      if(n<32||n%4!==0)return false;
      const cap=atob(src.slice(inici,inici+32)),final=atob(src.slice(-20));
      if(src.startsWith('data:image/png;')){
        if(!cap.startsWith('\x89PNG\r\n\x1a\n\0\0\0\rIHDR')||!final.endsWith('\0\0\0\0IEND\xaeB\x60\x82'))return false;
      }else if(src.startsWith('data:image/jpeg;')){
        if(!cap.startsWith('\xff\xd8\xff')||!final.endsWith('\xff\xd9'))return false;
      }else{
        const mida=[4,5,6,7].reduceRight((m,i)=>m*256+cap.charCodeAt(i),0);
        if(!cap.startsWith('RIFF')||cap.slice(8,12)!=='WEBP'||mida+8!==(n-20)*3/4+final.length)return false;
      }
      const img=new Image();
      try{
        await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=src});
        const w=img.naturalWidth,h=img.naturalHeight;
        if(!w||!h||w>4096||h>4096||w*h>4194304||(pixels+=w*h)>268435456)return false;
        await img.decode();
      }finally{img.removeAttribute('src')}
    }
    return true;
  }catch{return false}
}

function progresBackupValidaPack(pack){
  const ok=pack?.backupVersion===BACKUP_VERSION&&pack.app===BACKUP_APP&&
    Object.keys(pack).every(k=>['backupVersion','app','exportedAt','keys'].includes(k))&&
    (!('exportedAt' in pack)||Number.isSafeInteger(pack.exportedAt)&&pack.exportedAt>=0)&&
    progresValidaV1(pack.keys);
  return {ok,errors:ok?[]:['format']};
}
function progresBackupParse(raw){try{const o=typeof raw==='string'?JSON.parse(raw):raw;return progresBackupValidaPack(o).ok?o:null}catch{return null}}
function progresBackupExport(){
  const keys={};
  for(const k of BACKUP_KEYS){
    const raw=localStorage.getItem(k);
    if(raw!==localStorage.getItem(k)||(raw===null&&Object.keys(localStorage).includes(k)))throw Error('Lectura incerta');
    if(raw!=null)keys[k]=JSON.parse(raw);
  }
  return {backupVersion:BACKUP_VERSION,app:BACKUP_APP,exportedAt:Date.now(),keys};
}
function progresBackupExportString(){return JSON.stringify(progresBackupExport())}
// Detectam les dades encara que el navegador no hagi carregat el motor de l'aventura.
function granAventuraTeDades(p){
  const g=p?.granAventura;
  return !!g?.aventuraActiva || g?.lap>1 || Object.keys(g?.aventures||{}).length>0 ||
    Object.keys(g?.recompensesInventem||{}).length>0 ||
    Object.keys(p?.missions?.registre||{}).some(k=>/~L\d+$/.test(k));
}
function progresMergeProgres(a,b){
  const pa=progresCoerce(a),pb=progresCoerce(b);
  const amics=new Set([...pa.permanent.amics,...pb.permanent.amics]);
  const fonts={...pa.permanent.fonts};
  for(const [g,llista] of Object.entries(pb.permanent.fonts)){
    fonts[g]=[...new Set([...(fonts[g]||[]),...llista])];
  }
  const {registre,granAventura}=typeof granAventuraFusiona==='function'
    ? granAventuraFusiona(pa,pb)
    : {registre:{...pa.missions.registre,...pb.missions.registre},granAventura:pa.granAventura};
  // Les missions directes anteriors als sobres no duen el sufix de volta.
  // Una còpia anterior no pot anul·lar una compleció ni substituir-ne la llista.
  for(const [k,u] of Object.entries(pa.missions.registre)){
    const v=pb.missions.registre[k];
    if(!v||k.includes('~'))continue;
    const sessions=new Map();
    for(const c of [...u.completacions,...v.completacions]){
      if(!sessions.has(c.sessionId))sessions.set(c.sessionId,c);
    }
    if(sessions.size){
      registre[k]={...u,estat:'completada',completacions:[...sessions.values()],sessioActiva:null};
    }else if(u.estat==='en_curs'){
      if(v.estat==='en_curs'&&v.sessioActiva!==u.sessioActiva)throw Error('Sessions incompatibles');
      registre[k]=u;
    }
  }
  return {v:PROGRES_SCHEMA,permanent:{amics:[...amics].sort(),fonts},
    missions:{v:Math.max(pa.missions.v,pb.missions.v),registre},granAventura,meta:{updatedAt:Date.now()}};
}
function progresMergeRecords(a,b){const o={...(a||{})};Object.keys(b||{}).forEach(k=>{if(b[k])o[k]=true});return o}
function progresGaleriaAmbIds(galeria){
  return galeria.every(x=>typeof x.id==='string'&&x.id.trim())&&
    new Set(galeria.map(x=>x.id)).size===galeria.length;
}
function progresMergeCreacions(a,b){
  const perId=new Map((a||[]).map(x=>[x.id,x]));
  for(const x of b){
    const anterior=perId.get(x.id);
    if(anterior){
      const camps=new Set([...Object.keys(x),...Object.keys(anterior)]);
      if([...camps].some(k=>JSON.stringify(anterior[k])!==JSON.stringify(x[k])))return null;
    }else perId.set(x.id,x);
  }
  return [...perId.values()];
}
function progresMergeSessions(a,b){const o={...(a||{})};Object.keys(b||{}).forEach(id=>{const ids=new Set([...(o[id]?.completedSessionIds||[]),...(b[id]?.completedSessionIds||[])]);o[id]={completedSessionIds:[...ids].slice(-BACKUP_SESSIONS_CAP)}});return o}
// La galeria antiga pot contenir dibuixos, criatures i invents. Quan hi ha
// un fitxer vinculat, ni la fusió ni la substitució han de tocar aquesta clau.
const BACKUP_GALERIA='nostre-creacions-v3';
function progresBackupAbast(pack){
  const valid=progresBackupValidaPack(pack);
  if(!valid.ok)return {ok:false,reason:'validacio',errors:valid.errors};
  const protegida=pack.keys[BACKUP_GALERIA]!=null&&
    typeof UniversDibuixos!=='undefined'&&UniversDibuixos.active();
  const claus=BACKUP_KEYS.filter(k=>pack.keys[k]!=null&&!(protegida&&k===BACKUP_GALERIA));
  if(!claus.length)return {ok:false,reason:protegida?'nomesGaleria':'buida'};
  if(claus.includes(BACKUP_GALERIA)&&!progresGaleriaAmbIds(pack.keys[BACKUP_GALERIA])){
    return {ok:false,reason:'validacio'};
  }
  return {ok:true,claus,protegida};
}
function progresBackupCompute(mode,pack,claus,snap){
  const out={};
  for(const k of claus){
    const entrant=pack.keys[k];
    if(mode==='replace'){out[k]=entrant;continue}
    const local=JSON.parse(snap[k]);
    if(local!=null&&!progresBackupValidaPack({...pack,keys:{[k]:local}}).ok)throw Error('Dades locals');
    if(k===PROGRES_LS_KEY)out[k]=progresMergeProgres(local||progresEmpty(),entrant);
    if(k==='nostre-fase1-records')out[k]=progresMergeRecords(local,entrant);
    if(k===BACKUP_GALERIA){
      if(local&&!progresGaleriaAmbIds(local))throw Error('Galeria local');
      out[k]=progresMergeCreacions(local,entrant);
      if(!out[k])return null;
    }
    if(k==='nostre-activitats-sessions-v1')out[k]=progresMergeSessions(local,entrant);
  }
  return out;
}
function progresBackupSyncRuntime(out){
  const rec=out['nostre-fase1-records'],gal=out[BACKUP_GALERIA];
  if(rec&&typeof state!=='undefined'&&state.unlocked)state.unlocked={...rec};
  if(out['nostre-activitats-sessions-v1']&&typeof activitatsResetMem==='function')activitatsResetMem();
  if(Array.isArray(gal)){
    if(typeof f3LoadGalleryFromStorage==='function')f3LoadGalleryFromStorage(gal);
    else if(typeof f3!=='undefined'&&Array.isArray(f3.gallery))f3.gallery=gal.slice();
  }
}

// Comparam amb el catàleg real. No deduïm l'ordre dels sobres a partir del número.
function progresComprovaAventura(p,estricte){
  if(!p)return true;
  const g=p.granAventura,reg=p.missions.registre;
  if(!granAventuraTeDades(p)&&!Object.keys(reg).length)return true;
  if(!granAventuraCatalegCobreix(p))return false;
  for(const [k,m] of Object.entries(reg)){
    const ref=granAventuraParseClau(k);
    const slot=ref&&granAventuraInstanciaSlot(ref.aventuraId);
    const def=missionsById(ref?slot?.slot.plantillaMissioId:k);
    if(!def||m.completacions.some(c=>c.activitatId!==def.activitatId))return false;
    if(ref){
      const a=g.aventures[granAventuraClau(slot.aventura.id,ref.lap)];
      const fet=a?.slots[slot.slotIndex]===true;
      if(m.estat==='completada'&&!fet&&(estricte||!m.completacions.length))return false;
      if(estricte&&(!a||m.estat==='en_curs'&&(g.aventuraActiva!==slot.aventura.id||ref.lap!==g.lap)))return false;
    }
  }
  for(const [k,a] of Object.entries(g?.aventures||{})){
    const ref=granAventuraParseClau(k),dia=granAventuraById(ref.aventuraId);
    if(a.recompensaClaimed&&g.recompensesInventem[k]!==dia.recompensaInventemId)return false;
    if(estricte&&dia.slots.some((s,i)=>a.slots[i]!==
      (reg[granAventuraClau(s.instanciaId,ref.lap)]?.estat==='completada')))return false;
  }
  return true;
}
async function progresBackupImport(pack,opts={}){
  const mode=opts.mode||'merge';
  if(!['merge','replace'].includes(mode)||mode==='replace'&&!opts.replaceConfirmed)return {ok:false,reason:'replace'};
  const pla=progresBackupAbast(pack);
  if(!pla.ok)return pla;
  const {claus,protegida}=pla;
  if(protegida!==!!opts.senseGaleria)return {ok:false,reason:'galeria'};
  const vigent=opts.vigent||(()=>true);
  return Restauracio.aplica(async()=>{
    if(!vigent())return {ok:false,reason:'canvi'};
    if(progresBackupAbast(pack).protegida!==protegida)return {ok:false,reason:'galeria'};
    const snap={};
    let computed,local;
    try{
      for(const k of claus){
        snap[k]=Restauracio.llegeix(k);
        if(opts.anteriors&&opts.anteriors[k]!==snap[k])return {ok:false,reason:'canvi'};
        if(snap[k]!==null&&!progresValidaV1({[k]:JSON.parse(snap[k])}))return {ok:false,reason:'locals'};
      }
      if(claus.includes(PROGRES_LS_KEY)){
        local=JSON.parse(snap[PROGRES_LS_KEY]);
        const entrant=pack.keys[PROGRES_LS_KEY];
        const dades=mode==='merge'?[local,entrant]:[entrant];
        if(dades.some(x=>x&&(granAventuraTeDades(x)||Object.keys(x.missions.registre).length))){
          if(typeof granAventuraFusiona!=='function'||typeof missionsById!=='function')return {ok:false,reason:'motor'};
          if(!granAventuraDies().length||!missionsCatalog.list?.length)return {ok:false,reason:'cataleg'};
          if(!dades.every(x=>progresComprovaAventura(x,mode==='replace')))return {ok:false,reason:'incompatible'};
        }
      }
      computed=progresBackupCompute(mode,pack,claus,snap);
    }catch{return {ok:false,reason:'lectura'}}
    if(!computed)return {ok:false,reason:'conflicte'};
    if(!progresValidaV1(computed)||!progresComprovaAventura(computed[PROGRES_LS_KEY],true)||
      !await progresVerificaImatges(computed[BACKUP_GALERIA]||[]))return {ok:false,reason:'validacio'};
    const despres=Object.fromEntries(claus.map(k=>[k,JSON.stringify(computed[k])]));
    const r=await Restauracio.desa(snap,despres,vigent);
    if(!r.ok)return r;
    if(!r.igual)Restauracio.avisa(racopapaAbast(claus)+(protegida?' El fitxer de dibuixos i la galeria no han canviat.':''));
    return {ok:true,mode,claus,igual:r.igual===true};
  });
}
