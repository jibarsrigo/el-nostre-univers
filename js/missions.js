'use strict';
/* Etapa 3d — registre de missions LA GRAN AVENTURA (sense UI). */
const MISSIONS_URL='data/gran-aventura-missions-v1.json?v=estels1';
const MISSIONS_REG_V=1;
const missionsCatalog={list:null,ready:false,failed:false};
function missionsNormalizeId(id){return String(id||'').trim()}
function missionsLoadCatalog(cb){if(missionsCatalog.list)return cb(missionsCatalog.list);if(missionsCatalog.failed)return cb(null);if(typeof fetch!=='function'){missionsCatalog.failed=true;return cb(null)}fetch(MISSIONS_URL).then(r=>r.json()).then(d=>{missionsCatalog.list=Array.isArray(d?.missions)?d.missions:[];missionsCatalog.ready=true;cb(missionsCatalog.list)}).catch(()=>{missionsCatalog.failed=true;cb(null)})}
function missionsById(id){const mid=missionsNormalizeId(id);return(missionsCatalog.list||[]).find(m=>m.id===mid)||null}
function missioDefinicio(id,bloc){
  const direct=missionsById(id);
  if(direct)return{registreId:missionsNormalizeId(id),def:direct,plantillaId:direct.id};
  if(typeof granAventuraMissioInstancia==='function'){const g=granAventuraMissioInstancia(id,bloc);if(g&&g.def)return g}
  return null
}
function missioRegistreLoad(){const p=typeof progresLoad==='function'?progresLoad():{missions:{registre:{}}};const r=p.missions?.registre;return r&&typeof r==='object'&&!Array.isArray(r)?{...r}:{}}
function missioEdicio(id){
  const ed=progresObreEdicio();
  if(!ed)return {ok:false,reason:'lectura'};
  const bloc=ed.p.granAventura||{};
  if(bloc.lap==null)bloc.lap=1;
  const pack=missioDefinicio(id,bloc);
  if(!pack)return {ok:false,reason:'missio'};
  if(pack.instanciaId&&!granAventuraCatalegCobreix(ed.p))return {ok:false,reason:'cataleg'};
  const reg=ed.p.missions?.registre||{};
  ed.p.missions={...ed.p.missions,v:MISSIONS_REG_V,registre:reg};
  const rid=pack.registreId,e=missioGetEntrada(reg,rid);
  return {ok:true,ed,bloc,pack,reg,rid,e};
}
function missioEntradaBuida(){return{estat:'pendent',completacions:[],sessioActiva:null,recompensaClaimed:false}}
function missioGetEntrada(reg,mid){return reg[mid]||missioEntradaBuida()}
function missioAbracaAltres(reg,exceptMid){Object.keys(reg).forEach(k=>{if(k===exceptMid)return;const e=reg[k];if(e&&e.estat==='en_curs'){e.estat='pendent';e.sessioActiva=null;reg[k]=e}})}
function missioIdEnCurs(reg){const ids=Object.keys(reg).filter(k=>reg[k]?.estat==='en_curs');return ids.length===1?ids[0]:ids.length?ids[0]:null}
function missioInicia(missioId,sessionId){
  const m=missioEdicio(missioId);
  if(!m.ok)return m;
  if(!sessionId)return {ok:false,reason:'missio'};
  const {ed,bloc,pack,reg,rid,e}=m;
  if(e.estat==='completada')return {ok:false,reason:'ja_completada'};
  if(pack.instanciaId){
    const g=granAventuraPotIniciarInstancia(pack.instanciaId,bloc);
    if(!g.ok)return g;
  }
  missioAbracaAltres(reg,rid);
  e.estat='en_curs';e.sessioActiva=sessionId;reg[rid]=e;
  const desat=progresDesaEdicio(ed);
  return desat.ok?{ok:true,registreId:rid}:desat;
}
function missioAbandona(missioId,sessionId){
  const m=missioEdicio(missioId);
  if(!m.ok)return m;
  const {ed,e}=m;
  if(e.estat!=='en_curs'||sessionId&&e.sessioActiva!==sessionId)return {ok:false,reason:'estat'};
  e.estat='pendent';e.sessioActiva=null;
  return progresDesaEdicio(ed);
}
function missioActivitatCompleta(missioId,activitatId,detail){
  const m=missioEdicio(missioId);
  if(!m.ok)return m;
  const {ed,bloc,pack,reg,rid,e}=m;
  if(pack.def.activitatId!==activitatId)return {ok:false,reason:'activitat'};
  if(detail?.mode!=='missio')return {ok:false,reason:'lliure'};
  if(pack.def.modeRequerit&&detail.mode!==pack.def.modeRequerit)return {ok:false,reason:'mode'};
  const sid=detail.sessionId;
  if(!sid||detail.registreId&&detail.registreId!==rid)return {ok:false,reason:'sessio'};
  const st=pack.instanciaId&&bloc.aventures?.[granAventuraClau(pack.aventuraId,bloc.lap)];
  const feta=()=>({ok:true,registreId:rid,slots:st?.slots?.slice()});
  const completacions=e.completacions||[];
  // Un reintent després d'una lectura interrompuda pot trobar els dos canvis ja desats.
  if(detail.reintent&&e.estat==='completada'&&!e.sessioActiva&&st?.slots?.length===3&&
    st.slots[pack.slotIndex]&&st.estat===(st.slots.every(Boolean)?'completada':'en_curs')&&
    completacions.some(c=>c.sessionId===sid&&c.activitatId===activitatId))return feta();
  if(e.estat!=='en_curs')return {ok:false,reason:'no_activa'};
  if(e.sessioActiva!==sid)return {ok:false,reason:'sessio_activa'};
  if(missioIdEnCurs(reg)!==rid)return {ok:false,reason:'altra_activa'};
  if(completacions.some(c=>c.sessionId===sid))return {ok:false,reason:'duplicat'};
  const ts=Date.now();
  if(pack.instanciaId){
    const g=granAventuraPotIniciarInstancia(pack.instanciaId,bloc);
    if(!g.ok)return g;
    granAventuraMarcaSlotFet(bloc,pack,ts);
  }
  e.estat='completada';e.sessioActiva=null;
  e.completacions=[...completacions,{sessionId:sid,activitatId,ts}];
  const desat=progresDesaEdicio(ed);
  return desat.ok?feta():desat;
}
function missioEsCompletada(missioId){
  const pack=missioDefinicio(missioId);
  if(!pack)return false;
  const e=missioGetEntrada(missioRegistreLoad(),pack.registreId);
  return e.estat==='completada'
}
function missioContextLliure(mode){return mode!=='missio'}