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
function progresSave(data){const d=progresCoerce(data);d.meta.updatedAt=Date.now();try{localStorage.setItem(PROGRES_LS_KEY,JSON.stringify(d));return true}catch{return false}}
function progresGrupsDescoberts(){return progresLoad().permanent.amics.slice()}
function progresTeGrup(grup){const g=progresNormalizeGrup(grup);return g?progresGrupsDescoberts().includes(g):false}
function progresGrupDesDePersonatge(p){if(!p||typeof p!=='object')return '';return progresNormalizeGrup(p.grup||p.id)}
function progresGrupDesDePersonatgeId(id,metaFn){if(typeof metaFn!=='function')return progresNormalizeGrup(id);const m=metaFn(id);return progresGrupDesDePersonatge(m)||progresNormalizeGrup(id)}
function progresRegistraDescobert(grup,font){const g=progresNormalizeGrup(grup);if(!g)return false;const f=progresNormalizeFont(font);const data=progresLoad();const amics=data.permanent.amics;if(!amics.includes(g)){amics.push(g);amics.sort()}if(f){if(!data.permanent.fonts[g])data.permanent.fonts[g]=[];const fonts=data.permanent.fonts[g];if(!fonts.includes(f))fonts.push(f)}return progresSave(data)}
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
function progresBackupReadKey(key){try{const raw=localStorage.getItem(key);if(raw==null)return null;return JSON.parse(raw)}catch{return null}}
function progresBackupValidaRecords(o){return o&&typeof o==='object'&&!Array.isArray(o)}
function progresBackupValidaCreacions(a){return Array.isArray(a)&&a.every(x=>x&&typeof x==='object'&&['creature','drawing','object'].includes(x.kind))}
function progresBackupValidaSessions(o){if(!o||typeof o!=='object'||Array.isArray(o))return false;return Object.values(o).every(b=>!b||(typeof b==='object'&&!Array.isArray(b)&&(!b.completedSessionIds||Array.isArray(b.completedSessionIds))))}
function progresBackupValidaPack(pack){const err=[];if(!pack||typeof pack!=='object')return{ok:false,errors:['format']};if(pack.backupVersion!==BACKUP_VERSION||pack.app!==BACKUP_APP)err.push('versio');const keys=pack.keys;if(!keys||typeof keys!=='object'||Array.isArray(keys))return{ok:false,errors:['keys']};if(keys[PROGRES_LS_KEY]!=null){const pr=keys[PROGRES_LS_KEY];if(!pr||typeof pr!=='object'||Number(pr.v)!==PROGRES_SCHEMA||!progresCoerce(pr).permanent)err.push('progres')}if(keys['nostre-fase1-records']!=null&&!progresBackupValidaRecords(keys['nostre-fase1-records']))err.push('records');if(keys['nostre-creacions-v3']!=null&&!progresBackupValidaCreacions(keys['nostre-creacions-v3']))err.push('creacions');if(keys['nostre-activitats-sessions-v1']!=null&&!progresBackupValidaSessions(keys['nostre-activitats-sessions-v1']))err.push('sessions');return err.length?{ok:false,errors:err}:{ok:true,errors:[]}}
function progresBackupParse(raw){try{const o=typeof raw==='string'?JSON.parse(raw):raw;return progresBackupValidaPack(o).ok?o:null}catch{return null}}
function progresBackupExport(){const keys={};BACKUP_KEYS.forEach(k=>{const v=progresBackupReadKey(k);if(v!=null)keys[k]=v});return{backupVersion:BACKUP_VERSION,app:BACKUP_APP,exportedAt:Date.now(),keys}}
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
  return {v:PROGRES_SCHEMA,permanent:{amics:[...amics].sort(),fonts},
    missions:{v:Math.max(pa.missions.v,pb.missions.v),registre},granAventura,meta:{updatedAt:Date.now()}};
}
function progresMergeRecords(a,b){const o={...(a||{})};Object.keys(b||{}).forEach(k=>{if(b[k])o[k]=true});return o}
function progresMergeCreacions(a,b){const m=new Map();(a||[]).forEach(x=>{if(x?.id)m.set(x.id,x)});(b||[]).forEach(x=>{if(x?.id&&!m.has(x.id))m.set(x.id,x)});return[...m.values()]}
function progresMergeSessions(a,b){const o={...(a||{})};Object.keys(b||{}).forEach(id=>{const ids=new Set([...(o[id]?.completedSessionIds||[]),...(b[id]?.completedSessionIds||[])]);o[id]={completedSessionIds:[...ids].slice(-BACKUP_SESSIONS_CAP)}});return o}
function progresBackupCompute(mode,pack){const cur={};BACKUP_KEYS.forEach(k=>{cur[k]=progresBackupReadKey(k)});const imp=pack.keys,out={};if(mode==='replace'){BACKUP_KEYS.forEach(k=>{if(imp[k]!=null)out[k]=imp[k]});return out}out[PROGRES_LS_KEY]=progresMergeProgres(cur[PROGRES_LS_KEY]||progresEmpty(),imp[PROGRES_LS_KEY]||progresEmpty());out['nostre-fase1-records']=progresMergeRecords(cur['nostre-fase1-records'],imp['nostre-fase1-records']);out['nostre-creacions-v3']=progresMergeCreacions(cur['nostre-creacions-v3'],imp['nostre-creacions-v3']);out['nostre-activitats-sessions-v1']=progresMergeSessions(cur['nostre-activitats-sessions-v1'],imp['nostre-activitats-sessions-v1']);return out}
function progresBackupSnapshot(){const s={};BACKUP_KEYS.forEach(k=>{s[k]=localStorage.getItem(k)});return s}
function progresBackupRestoreSnapshot(s){BACKUP_KEYS.forEach(k=>{if(s[k]==null)localStorage.removeItem(k);else localStorage.setItem(k,s[k])})}
function progresBackupWriteAll(out){const snap=progresBackupSnapshot();try{for(const k of BACKUP_KEYS){if(out[k]==null)continue;localStorage.setItem(k,JSON.stringify(out[k]))}return true}catch{progresBackupRestoreSnapshot(snap);return false}}
function progresBackupSyncRuntime(){try{const rec=progresBackupReadKey('nostre-fase1-records');if(rec&&typeof state!=='undefined'&&state.unlocked)Object.assign(state.unlocked,rec)}catch{}try{const gal=progresBackupReadKey('nostre-creacions-v3');if(Array.isArray(gal)&&typeof f3LoadGalleryFromStorage==='function')f3LoadGalleryFromStorage(gal);else if(Array.isArray(gal)&&typeof f3!=='undefined'&&Array.isArray(f3.gallery))f3.gallery=gal.filter(x=>x&&['creature','drawing','object'].includes(x.kind))}catch{}}
function progresBackupImport(pack,opts){
  const o=opts||{},mode=o.mode==='replace'?'replace':'merge';
  if(mode==='replace'&&!o.replaceConfirmed)return {ok:false,reason:'replace'};
  const valid=progresBackupValidaPack(pack);
  if(!valid.ok)return {ok:false,reason:'validacio',errors:valid.errors};
  if(mode==='merge'){
    let local;
    try{local=JSON.parse(localStorage.getItem(PROGRES_LS_KEY))}catch{return {ok:false,reason:'validacio'}}
    const dades=[local,pack.keys[PROGRES_LS_KEY]];
    if(typeof granAventuraDadesValides==='function'&&!dades.every(granAventuraDadesValides)){
      return {ok:false,reason:'validacio'};
    }
    if(dades.some(granAventuraTeDades)){
      if(typeof granAventuraFusiona!=='function'||typeof granAventuraCatalegCobreix!=='function'){
        return {ok:false,reason:'motor'};
      }
      if(!granAventuraDies().length)return {ok:false,reason:'cataleg'};
      if(!dades.every(granAventuraCatalegCobreix))return {ok:false,reason:'incompatible'};
    }
  }
  const computed=progresBackupCompute(mode,pack);
  if(!progresBackupWriteAll(computed))return {ok:false,reason:'escriptura'};
  progresBackupSyncRuntime();
  return {ok:true,mode}
}
