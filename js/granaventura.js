'use strict';
/* Etapa 5a — motor d’instàncies LA GRAN AVENTURA (sense UI). */
const GRAN_AVENTURA_DIES_URL='data/gran-aventura-dies-v1.json?v=estels1-set01';
const GRAN_AVENTURA_V=1;
const granAventuraCat={list:null,ready:false,failed:false};

function granAventuraNormalizeId(id){return String(id||'').trim()}
// El catàleg v1 conté set capítols. Una resposta parcial no pot decidir el final de la volta.
function granAventuraCatalegValid(dies){
  return Array.isArray(dies)&&dies.length===7&&dies.every(a=>a?.id&&Array.isArray(a.slots)&&
    a.slots.length===3&&a.slots.every(s=>s?.instanciaId&&s.plantillaMissioId))&&
    new Set(dies.map(a=>a.id)).size===dies.length&&
    new Set(dies.flatMap(a=>a.slots.map(s=>s.instanciaId))).size===3*dies.length;
}
function granAventuraLoad(cb){
  if(granAventuraCat.list)return cb(granAventuraCat.list);
  if(granAventuraCat.failed)return cb(null);
  if(typeof fetch!=='function'){granAventuraCat.failed=true;return cb(null)}
  fetch(GRAN_AVENTURA_DIES_URL).then(r=>r.ok===false?null:r.json()).then(d=>{
    const dies=d?.aventures;
    if(d?.versio!==1||!granAventuraCatalegValid(dies))throw Error('Catàleg incomplet');
    granAventuraCat.list=dies;
    granAventuraCat.ready=true;
    cb(dies);
  }).catch(()=>{granAventuraCat.failed=true;cb(null)})
}
function granAventuraDies(){return granAventuraCat.list||[]}
function granAventuraById(avId){const id=granAventuraNormalizeId(avId);return granAventuraDies().find(a=>a.id===id)||null}
function granAventuraInstanciaSlot(instanciaId){
  const iid=granAventuraNormalizeId(instanciaId);
  for(const av of granAventuraDies()){const slots=av.slots||[];const idx=slots.findIndex(s=>s?.instanciaId===iid);if(idx>=0)return{aventura:av,slot:slots[idx],slotIndex:idx}}
  return null
}
function granAventuraClau(aventuraId,lap){return`${granAventuraNormalizeId(aventuraId)}~L${Math.max(1,Math.floor(lap)||1)}`}
function granAventuraParseClau(clau){const m=String(clau||'').match(/^(.+)~L(\d+)$/);return m?{aventuraId:m[1],lap:Number(m[2])}:null}
function granAventuraEmptyBloc(){return{v:GRAN_AVENTURA_V,lap:1,aventuraActiva:null,aventures:{},recompensesInventem:{}}}
function granAventuraCoerceBloc(g){
  const out=granAventuraEmptyBloc();
  if(!g||typeof g!=='object')return out;
  out.lap=Math.max(1,Math.floor(Number(g.lap))||1);
  out.aventuraActiva=g.aventuraActiva?granAventuraNormalizeId(g.aventuraActiva):null;
  const av=g.aventures;
  if(av&&typeof av==='object'){Object.keys(av).forEach(k=>{const x=av[k];if(!x||typeof x!=='object')return;const slots=Array.isArray(x.slots)?x.slots.map(s=>!!s):[false,false,false];while(slots.length<3)slots.push(false);out.aventures[k]={estat:x.estat==='completada'?'completada':x.estat==='en_curs'?'en_curs':'pendent',slots:slots.slice(0,3),completadaAt:Number(x.completadaAt)||0,recompensaClaimed:!!x.recompensaClaimed}})}
  const re=g.recompensesInventem;
  if(re&&typeof re==='object')out.recompensesInventem={...re};
  return out
}

function granAventuraDadesValides(p){
  if(p==null)return true;
  const g=p.granAventura;
  const objecte=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  if(!objecte(p)||p.v!==1||g!=null&&(!objecte(g)||g.v!=null&&g.v!==GRAN_AVENTURA_V))return false;
  if(p.missions!=null&&!objecte(p.missions))return false;
  if(g?.lap!=null&&(!Number.isSafeInteger(g.lap)||g.lap<1))return false;
  if(![g?.aventures,g?.recompensesInventem,p.missions?.registre].every(x=>x==null||objecte(x)))return false;
  for(const a of Object.values(g?.aventures||{})){
    if(!objecte(a)||a.slots!=null&&(!Array.isArray(a.slots)||a.slots.length>3||
      a.slots.some(s=>typeof s!=='boolean')))return false;
  }
  for(const [k,m] of Object.entries(p.missions?.registre||{})){
    if(!granAventuraParseClau(k))continue;
    if(!objecte(m)||m.completacions!=null&&(!Array.isArray(m.completacions)||
      m.completacions.some(c=>!objecte(c)||typeof c.sessionId!=='string'||!c.sessionId)))return false;
  }
  return true;
}

// També comprovam els identificadors desats abans de fusionar o reparar.
function granAventuraCatalegCobreix(p){
  const dies=granAventuraDies(),g=p?.granAventura;
  if(!granAventuraCatalegValid(dies))return false;
  const capitols=new Set(dies.map(d=>d.id));
  const instancies=new Set(dies.flatMap(d=>d.slots.map(s=>s.instanciaId)));
  function inclosa(k,ids){
    const c=granAventuraParseClau(k);
    return c&&Number.isSafeInteger(c.lap)&&c.lap>0&&ids.has(c.aventuraId)&&
      k===granAventuraClau(c.aventuraId,c.lap);
  }
  return (!g?.aventuraActiva||capitols.has(g.aventuraActiva))&&
    [...Object.keys(g?.aventures||{}),...Object.keys(g?.recompensesInventem||{})].every(k=>inclosa(k,capitols))&&
    Object.keys(p?.missions?.registre||{}).every(k=>!granAventuraParseClau(k)||inclosa(k,instancies));
}

// El número del sobre no indica la seva posició. La defineix el catàleg de cada dia.
function granAventuraFusiona(local,copia){
  const a=local.granAventura,b=copia.granAventura;
  const ra=local.missions.registre,rb=copia.missions.registre;
  const registre={...ra,...rb},lap=Math.max(a.lap,b.lap);
  const aventures={...a.aventures,...b.aventures};
  const premis={...b.recompensesInventem,...a.recompensesInventem};
  const voltes=new Set();
  for(const k of [...Object.keys(aventures),...Object.keys(registre)]){
    const clau=granAventuraParseClau(k);
    if(clau&&Number.isSafeInteger(clau.lap)&&clau.lap>0)voltes.add(clau.lap);
  }
  const obertes=[],enCurs=[];
  for(const volta of voltes)for(const dia of granAventuraDies()){
    const k=granAventuraClau(dia.id,volta),x=a.aventures[k],y=b.aventures[k];
    const ids=dia.slots.map(s=>granAventuraRegistreMissioId(s.instanciaId,volta));
    if(!x&&!y&&!ids.some(id=>registre[id]))continue;
    const acabada=x?.estat==='completada'||y?.estat==='completada';
    let darrera=0;
    const slots=ids.map((id,i)=>{
      const u=ra[id],v=rb[id];
      const feta=acabada||x?.slots[i]||y?.slots[i]||u?.estat==='completada'||v?.estat==='completada';
      if(!feta&&!u&&!v)return false;
      const sessions=new Map();
      for(const c of [...(u?.completacions||[]),...(v?.completacions||[])]){
        if(!sessions.has(c.sessionId))sessions.set(c.sessionId,c);
        if(Number.isFinite(c.ts))darrera=Math.max(darrera,c.ts);
      }
      const oberta=[u,v].find(m=>m?.estat==='en_curs'&&m.sessioActiva);
      registre[id]={...v,...u,estat:feta?'completada':'pendent',sessioActiva:null,
        completacions:[...sessions.values()],recompensaClaimed:!!(u?.recompensaClaimed||v?.recompensaClaimed)};
      if(!feta&&oberta&&volta===lap)enCurs.push({id,dia:dia.id,sessio:oberta.sessioActiva});
      return feta;
    });
    const completa=slots.every(Boolean);
    const iniciada=slots.some(Boolean)||x?.estat==='en_curs'||y?.estat==='en_curs'||
      ids.some(id=>ra[id]?.estat==='en_curs'||rb[id]?.estat==='en_curs');
    const estat=completa?'completada':iniciada?'en_curs':'pendent';
    const recompensaClaimed=!!(x?.recompensaClaimed||y?.recompensaClaimed||premis[k]);
    if(recompensaClaimed&&dia.recompensaInventemId&&!premis[k])premis[k]=dia.recompensaInventemId;
    const completadaAt=completa?Math.max(x?.completadaAt||0,y?.completadaAt||0)||darrera:0;
    aventures[k]={estat,slots,completadaAt,recompensaClaimed};
    if(volta===lap&&estat==='en_curs')obertes.push(dia.id);
  }
  // No avançam de volta ni repetim premis. La celebració final espera el toc de la nina.
  const actual=[a,b].find(g=>g.lap===lap&&obertes.includes(g.aventuraActiva));
  const aventuraActiva=actual?.aventuraActiva||obertes[0]||null;
  const activa=enCurs.find(m=>m.dia===aventuraActiva);
  if(activa&&!Object.values(registre).some(m=>m?.estat==='en_curs')){
    registre[activa.id].estat='en_curs';
    registre[activa.id].sessioActiva=activa.sessio;
  }
  return {registre,granAventura:{v:GRAN_AVENTURA_V,lap,aventuraActiva,aventures,recompensesInventem:premis}};
}

function granAventuraBloc(){
  const p=typeof progresLoad==='function'?progresLoad():{};
  return granAventuraCoerceBloc(p.granAventura)
}
function granAventuraEdicio(){
  const ed=progresObreEdicio();
  if(!ed||!granAventuraCatalegCobreix(ed.p))return null;
  const bloc=ed.p.granAventura??={};
  for(const [k,v] of Object.entries(granAventuraEmptyBloc()))bloc[k]??=v;
  return ed;
}
function granAventuraRegistreMissioId(instanciaId,lap){return`${granAventuraNormalizeId(instanciaId)}~L${lap}`}
function granAventuraMissioInstancia(instanciaId,bloc=granAventuraBloc()){
  const hit=granAventuraInstanciaSlot(instanciaId);
  if(!hit||!hit.slot?.plantillaMissioId)return null;
  const def=typeof missionsById==='function'?missionsById(hit.slot.plantillaMissioId):null;
  if(!def)return null;
  const regId=granAventuraRegistreMissioId(instanciaId,bloc.lap);
  return{registreId:regId,def,plantillaId:hit.slot.plantillaMissioId,instanciaId:granAventuraNormalizeId(instanciaId),aventuraId:hit.aventura.id,slotIndex:hit.slotIndex,emissorId:hit.slot.emissorId||null}
}
function granAventuraAventuraEstat(clau){
  const bloc=granAventuraBloc();
  return bloc.aventures[clau]||{estat:'pendent',slots:[false,false,false],completadaAt:0,recompensaClaimed:false}
}
function granAventuraDiaPreparat(av){
  if(!av||!Array.isArray(av.slots)||av.slots.length<3)return false;
  return av.slots.every(s=>String(s.cartaText||'').trim().length>0)
}
function granAventuraProperaAventuraId(){
  const bloc=granAventuraBloc();
  const dies=granAventuraDies();
  for(const av of dies){
    if(!granAventuraDiaPreparat(av))continue;
    const clau=granAventuraClau(av.id,bloc.lap);const e=granAventuraAventuraEstat(clau);if(e.estat!=='completada')return av.id
  }
  return null
}
function granAventuraTotesCompletadesLap(lap,blocOpt){
  const dies=granAventuraDies();
  if(!dies.length)return false;
  const bloc=blocOpt||granAventuraBloc();
  const avents=bloc.aventures||{};
  return dies.every(av=>((avents[granAventuraClau(av.id,lap)]||{}).estat==='completada'))
}
function granAventuraInicia(aventuraId,ed=granAventuraEdicio(),ambClau=false){
  const avId=granAventuraNormalizeId(aventuraId);
  if(!granAventuraById(avId))return {ok:false,reason:'aventura'};
  if(!ed)return {ok:false,reason:'lectura'};
  const bloc=ed.p.granAventura;
  if(!ambClau&&gaPasseEstat(bloc).segellat)return {ok:false,reason:'passe'};
  if(bloc.aventuraActiva&&bloc.aventuraActiva!==avId){
    const act=bloc.aventures[granAventuraClau(bloc.aventuraActiva,bloc.lap)];
    if(act?.estat==='en_curs')return {ok:false,reason:'altra_activa',aventuraId:bloc.aventuraActiva};
  }
  const clau=granAventuraClau(avId,bloc.lap);
  const cur=bloc.aventures[clau];
  if(cur?.estat==='completada')return {ok:false,reason:'ja_completada'};
  bloc.aventuraActiva=avId;
  bloc.aventures[clau]={completadaAt:0,recompensaClaimed:false,...cur,estat:'en_curs',
    slots:[0,1,2].map(i=>!!cur?.slots?.[i])};
  const desat=progresDesaEdicio(ed);
  return desat.ok?{ok:true,clau,lap:bloc.lap,aventuraId:avId}:desat;
}
function granAventuraIniciaPropera(){
  const bloc=granAventuraBloc();
  if(bloc.aventuraActiva){const clau=granAventuraClau(bloc.aventuraActiva,bloc.lap);const e=granAventuraAventuraEstat(clau);if(e.estat==='en_curs')return granAventuraInicia(bloc.aventuraActiva)}
  const id=granAventuraProperaAventuraId();
  if(!id)return{ok:false,reason:'sense_aventures'};
  return granAventuraInicia(id)
}
// El número de la volta és el rebut. Les voltes acabades anteriors
// tenen postal. La següent queda reservada, sense obrir cap capítol.
function gaPasseEstat(g){
 const lap=g?.lap||1, a=g?.aventures||{};
 const iniciada=!!g?.aventuraActiva||Object.keys(a).some(k=>k.endsWith('~L'+lap)&&a[k].estat!=='pendent');
 return {lap,iniciada,segellat:lap>1&&!iniciada};
}
function gaPassePostals(g){
 const vols=new Set(Object.keys(g.aventures).map(k=>granAventuraParseClau(k)?.lap));
 return [...vols].filter(l=>l>0&&l<g.lap&&granAventuraTotesCompletadesLap(l,g)).sort((a,b)=>b-a);
}
function gaPasseRecull(lap){
 const ed=granAventuraEdicio(),g=ed?.p.granAventura;
 if(!g||!Number.isSafeInteger(lap)||lap<1||!Number.isSafeInteger(lap+1)||
    !granAventuraTotesCompletadesLap(lap,g))return {ok:false,reason:'volta'};
 if(g.lap>lap)return {ok:true,repetida:true};
 if(g.lap!==lap||g.aventuraActiva)return {ok:false,reason:'conflicte'};
 // Les caselles i el registre han de correspondre a la mateixa lectura.
 if(granAventuraDies().length!==7||!granAventuraDies().every(d=>{
   const a=g.aventures[granAventuraClau(d.id,lap)];
   return d.slots.length===3&&d.slots.every((s,i)=>a.slots?.[i]===true&&
     ed.p.missions?.registre?.[granAventuraClau(s.instanciaId,lap)]?.estat==='completada');
 }))return {ok:false,reason:'registre'};
 g.lap=lap+1;
 return progresDesaEdicio(ed);
}
function gaPasseRenova(lap){
 const ed=granAventuraEdicio(),g=ed?.p.granAventura;
 if(!g||g.lap!==lap||lap<2||!granAventuraTotesCompletadesLap(lap-1,g))return {ok:false,reason:'volta'};
 if(!gaPasseEstat(g).segellat)return {ok:true,repetida:true};
 return granAventuraInicia(granAventuraDies()[0].id,ed,true);
}
function granAventuraReprendre(){
  const bloc=granAventuraBloc();
  if(!bloc.aventuraActiva)return granAventuraIniciaPropera();
  const clau=granAventuraClau(bloc.aventuraActiva,bloc.lap);
  const e=granAventuraAventuraEstat(clau);
  if(e.estat==='completada')return granAventuraIniciaPropera();
  if(e.estat!=='en_curs')return granAventuraInicia(bloc.aventuraActiva);
  return{ok:true,aventuraId:bloc.aventuraActiva,clau,lap:bloc.lap,reprendre:true}
}
function granAventuraPotIniciarInstancia(instanciaId,bloc=granAventuraBloc()){
  const meta=granAventuraMissioInstancia(instanciaId,bloc);
  if(!meta)return {ok:false,reason:'instancia'};
  if(bloc.aventuraActiva!==meta.aventuraId)return {ok:false,reason:'aventura_inactiva'};
  const clau=granAventuraClau(meta.aventuraId,bloc.lap);
  const st=bloc.aventures?.[clau];
  if(st?.estat!=='en_curs'||st.slots?.length!==3)return {ok:false,reason:'aventura_estat'};
  if(st.slots[meta.slotIndex])return {ok:false,reason:'slot_fet'};
  return {ok:true,meta,clau};
}
// Preparam el sobre dins la mateixa edició que la missió. Aquí no escrivim res.
function granAventuraMarcaSlotFet(bloc,meta,ts){
  const clau=granAventuraClau(meta.aventuraId,bloc.lap);
  const st=bloc.aventures[clau];
  st.slots[meta.slotIndex]=true;
  if(st.slots.every(Boolean)){
    st.estat='completada';
    st.completadaAt=ts;
    bloc.aventuraActiva=null;
  }
}
function granAventuraReclamaInventem(aventuraId,lap){
  const avId=granAventuraNormalizeId(aventuraId);
  const av=granAventuraById(avId);
  if(!av||!av.recompensaInventemId)return{ok:false,reason:'sense_recompensa'};
  const ed=granAventuraEdicio();
  if(!ed)return {ok:false,reason:'lectura'};
  const bloc=ed.p.granAventura;
  const clau=granAventuraClau(avId,lap);
  const st=bloc.aventures[clau];
  if(st?.estat!=='completada')return{ok:false,reason:'incompleta'};
  const key=`${clau}`;
  if(bloc.recompensesInventem[key])return{ok:false,reason:'duplicat'};
  bloc.recompensesInventem[key]=av.recompensaInventemId;
  bloc.aventures[clau]={...st,recompensaClaimed:true};
  return progresDesaEdicio(ed).ok?{ok:true,id:av.recompensaInventemId}:{ok:false,reason:'escriptura'}
}