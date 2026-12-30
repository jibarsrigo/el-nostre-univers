'use strict';
/* Etapa 5b — LA GRAN AVENTURA (hub visual, primer dia). */
const gaUi={cartaSlot:null,ready:false,err:false};
const GA_STAR='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M32 2 37 22 52 12 42 27 62 32 42 37 52 52 37 42 32 62 27 42 12 52 22 37 2 32 22 27 12 12 27 22Z"/></svg>';

function gaTicket(){
 return `<div class="ga7" style="${universVidreSceneBg('biblioteca')}"><section class="g7panel g7prize" role="dialog" aria-labelledby="g7title">${universVidreCloseBtn("library-chest-close")}
 <div class="g7shine">✦　★　✦</div><h2 id="g7title">HAS TROBAT EL PASSE DE LA GRAN AVENTURA!</h2>
 <div class="g7ticket"><img src="imagenes/personatges/personatge-pipa.webp" alt="Na Pipa">
 <div>✦ ENTRADA ESPECIAL ✦<b>LA GRAN AVENTURA</b>VÀLID PER A UNA AVENTURA</div><span>★</span></div>
 <p>SET ESTRELLES HAN CAIGUT DINS ELS CONTES.<br>CERCA LA GRAN AVENTURA AL MAPA I AJUDA’NS A TORNAR-LES AL CEL!</p>
 <button class="g7gold" data-action="ga-accept">ACCEPT EL PASSE</button></section></div>`;
}
function gaSky(av,st){
 const all=granAventuraDies(),i=all.indexOf(av),done=st.slots.every(Boolean);
 const finished=granAventuraTotesCompletadesLap(granAventuraBloc().lap);
 const route=all.map((a,k)=>`<span class="${granAventuraUiClauEstat(a).st.estat==='completada'?'lit':k===i?'here':''}">★</span>`).join('');
 const cards=av.slots.map((s,k)=>{
  const em=granAventuraUiEmissorMeta(s.emissorId);
  return `<button data-ga-sobre="${s.instanciaId}" ${st.slots[k]?'disabled':''}>
  <img src="${em.img}" alt=""><b>${strip(em.label.toUpperCase())}</b><small>${st.slots[k]?'★ MISSIÓ FETA':granAventuraUiActivitatLabel(s.plantillaMissioId)}</small></button>`;
 }).join('');
 const cta=finished?'ENCÉN EL CEL':'CAPÍTOL SEGÜENT ›';
 return gaPanel(`${gaPassePostals(granAventuraBloc()).length?'<button class="gp-btn gp-album" data-action="gp-album">LES MEVES POSTALS</button>':''}<div class="g7label">LA GRAN AVENTURA　·　${i+1} / ${all.length}</div>
 <h2>${finished?'HAS COMPLETAT LA GRAN AVENTURA!':av.titol}</h2>
 <div class="g7sky" role="img" aria-label="${all.filter(d=>granAventuraUiClauEstat(d).st.estat==='completada').length} de 7 estrelles">${route}</div>
 <p>${done?av.final:av.intro}</p>
 <div class="g7cards">${cards}</div>
 ${done?`<button class="g7gold" data-action="ga-nova-aventura">${cta}</button>`:universNavGuide('TRIA UN AMIC I OBRE LA SEVA CARTA!')}`,'map-go');
}
function gaPanel(body,exit){
 return `<div class="ga7" style="${universVidreSceneBg('mapa')}"><section class="g7panel">${universVidreCloseBtn(exit)}${body}</section></div>`;
}
// Una llavor ja existent permet recuperar la mateixa baralla sense desar res.
// La carta de na Pipa del capítol 1 ja està resolta quan arriben les portades i el Monstret.
function gaBaralla(items,tag,lap){
 const id=granAventuraDies()[0].slots[0].instanciaId;
 const seed=progresLoad().missions.registre[granAventuraRegistreMissioId(id,lap)]?.completacions?.[0]?.sessionId||lap;
 let n=2166136261;
 for(const c of tag+'|'+seed)n=Math.imul(n^c.charCodeAt(0),16777619);
 const out=items.slice();
 for(let i=out.length-1;i>0;i--){
  n=(Math.imul(n,1664525)+1013904223)>>>0;
  const j=Math.floor(n/4294967296*(i+1));
  [out[i],out[j]]=[out[j],out[i]];
 }
 return out;
}
function gaDiaIndex(){
 return granAventuraDies().findIndex(d=>d.id===f2.granMissio?.aventuraId);
}
function gaAmicsCartes(){
 const ids=['pipa','bruna','troc','boira','bosc','conill','nus','cervol','guineu','moix','monstret','buho'];
 const start=(gaDiaIndex()/2+granAventuraBloc().lap-1)%3*4;
 return jocsShuffle(ids.slice(start,start+4));
}
function gaPortades(ids,n){
 const lap=granAventuraBloc().lap;
 const torn=[1,2,4,6].indexOf(n);
 const tots=gaBaralla(ids,'contes',lap);
 // Dues tandes de sis. A la segona canvien els companys de cada grup.
 const ordre=torn<2?tots:[tots[1],tots[4],tots[0],tots[5],tots[2],tots[3]];
 const start=torn%2*3;
 return ordre.slice(start,start+3);
}
function gaPreguntes(pool){
 const lap=granAventuraBloc().lap,inici=lap-(lap-1)%2;
 // 24 preguntes en sis grups de quatre. Separam les dues preguntes de cada resposta repetida.
 const grups=new Map();
 for(const d of gaBaralla(pool,'monstret',inici)){
  if(!grups.has(d.correcte))grups.set(d.correcte,[]);
  grups.get(d.correcte).push(d);
 }
 const i=[1,3,5].indexOf(gaDiaIndex()),volta=lap-inici;
 // Un mot i una pista de l'escena, i dues sorpreses. Les cartes no depenen de l'ordre dels sobres.
 const mot=['mapa','tassa','fulla'];
 const pistes=[['barca','vela'],['olla','fum'],['lluna','coet']];
 const tema=gaBaralla(pistes[i],'pista'+i,inici)[volta];
 const lliures=[...grups].filter(([id])=>!mot.includes(id)&&!pistes.flat().includes(id));
 const dobles=lliures.filter(([,a])=>a.length===2);
 const simples=lliures.filter(([,a])=>a.length===1);
 const tria=[grups.get(mot[i])?.[volta],grups.get(tema)?.[0],
   dobles[(i+volta)%3]?.[1][volta],simples[i+3*volta]?.[1][0]];
 return tria.every(Boolean)?tria:[];
}
// Quatre missions de tres ombres. Reservam les tres primeres per al dia 1,
// quan encara no hi ha cap identificador de victòria que serveixi de llavor.
function gaOmbres(ids){
 const lap=granAventuraBloc().lap,offset=((lap-1)%ids.length)*3%ids.length;
 const grup=ids.slice(offset).concat(ids.slice(0,offset));
 const dia=gaDiaIndex()/2;
 if(!dia)return jocsShuffle(grup.slice(0,3));
 return gaBaralla(grup.slice(3),'ombres',lap).slice(3*dia-3,3*dia);
}
function gaMiniStart(act){
 const books=act==='portades';
 const ids=['pipa','bruna','troc','boira','nus','bosc'];
 const n=gaDiaIndex();
 const heroes=books?gaPortades(ids,n):[ids[0]];
 const rounds=heroes.map(id=>({id,choices:jocsShuffle([id,...jocsShuffle(ids.filter(x=>x!==id)).slice(0,2)])}));
 gaUi.mini={books,rounds,pos:0,wrong:false,path:[],show:!books};
 if(!books){
  gaUi.mini.path=jocsShuffle([0,1,2,3,4]).slice(0,2+Math.floor(n/2));
 }
 render();
}
function gaMiniView(m){
 const {id,choices}=m.rounds[m.books?m.pos:0],em=granAventuraUiEmissorMeta(id);
 const progress=m.books?m.pos+'/3':m.pos+'/'+m.path.length;
 const prompt=m.books?'ON ÉS EL MEU CONTE?':m.show?'MIRA EL CAMÍ I RECORDA ELS NÚMEROS.':'TOCA ELS ESTELS EN EL MATEIX ORDRE.';
 const options=m.books?choices.map((key,i)=>`<button data-action="ga-pick-${i}"><img src="${key}-portada.webp" alt="${SHELF.find(s=>s[0]===key)[1]}"></button>`).join(''):
 [0,1,2,3,4].map(i=>{
  const k=m.path.indexOf(i),lit=k>=0&&(m.show||k<m.pos);
  return `<button class="${lit?'lit':''}" aria-label="Estel ${i+1}${lit?', pas '+(k+1):''}" data-action="ga-pick-${i}" ${m.show||lit?'disabled':''}>${lit?k+1:'✦'}</button>`;
 }).join('');
 return gaPanel(`<div class="g7label">LA GRAN AVENTURA · ${progress}</div>
 <h2>${m.books?'CADA AMIC AL SEU CONTE':'EL CAMÍ DELS ESTELS'}</h2>
 ${m.books?`<figure class="g7friend"><img class="g7hero" src="${em.img}" alt=""><figcaption>${strip(em.label.toUpperCase())}</figcaption></figure>`:''}
 <p aria-live="polite">${m.wrong?'TORNA-HO A PROVAR! ':''}${prompt}</p>
 <div class="${m.books?'g7books':'g7path'}">${options}</div>
 ${m.books?'':`<button class="g7gold" data-action="ga-reveal">${m.show?'JA HO SÉ!':'TORNA A MIRAR'}</button>`}`,'ga-mini-exit');
}
function gaMiniTap(i){
 const m=gaUi.mini,g=f2.granMissio;
 if(!m||m.show||!g||state.place!=='granAventura')return;
 if(!m.books&&m.path.slice(0,m.pos).includes(i))return;
 const r=m.rounds[m.pos];
 m.wrong=m.books?r.choices[i]!==r.id:m.path[m.pos]!==i;
 if(!m.wrong&&++m.pos===(m.books?3:m.path.length)){
  gaDesaMissio(g.activitatId,{missioId:g.missioId,sessionId:g.sessionId,mode:'missio'});
 }
 render();
}
function granAventuraUiAventuraHub(){
  const bloc=typeof granAventuraBloc==='function'?granAventuraBloc():{};
  if(bloc.aventuraActiva){const av=typeof granAventuraById==='function'?granAventuraById(bloc.aventuraActiva):null;if(av)return av}
  const dies=typeof granAventuraDies==='function'?granAventuraDies():[];
  for(const av of [...dies].reverse()){
    if(typeof granAventuraDiaPreparat==='function'&&!granAventuraDiaPreparat(av))continue;
    const clau=typeof granAventuraClau==='function'?granAventuraClau(av.id,bloc.lap):'';
    const st=typeof granAventuraAventuraEstat==='function'?granAventuraAventuraEstat(clau):{estat:'pendent',slots:[]};
    if(st.estat==='en_curs'||st.estat==='completada')return av;
  }
  return granAventuraUiAventuraActiva();
}
// La victòria depèn de la comprovació de la missió i el sobre, no del recompte visual.
function gaDesaMissio(id,detail){
  const g=f2.granMissio;
  if(!g||id!==g.activitatId||g.sessionId!==detail.sessionId||g.missioId!==detail.missioId){
    return {ok:false,reason:'sessio'};
  }
  const result=missioActivitatCompleta(g.missioId,id,{...detail,registreId:g.registreId});
  if(!result.ok){
    g.pendent={detail,reason:result.reason};
    return result;
  }
  g.pendent=null;
  g.slots=result.slots;
  if(gaUi.mini){gaUi.mini=null;granAventuraUiClearMissio()}
  return result;
}
function gaReintentaDesar(){
  const g=f2.granMissio;
  if(!g?.pendent)return;
  const detail={...g.pendent.detail,reintent:true};
  if(gaUi.mini)gaDesaMissio(g.activitatId,detail);
  else if(activitatCompleta(g.activitatId,detail)&&g.activitatId==='cartes')jocsCartesOnWin();
  render();
}
function gaAvisDesament(reason){
  const incert=reason==='confirmacio'||reason==='lectura';
  const titol=incert?'NO HEM POGUT COMPROVAR EL DESAMENT':'NO S’HA DESAT LA MISSIÓ';
  const text=reason==='espai'?'FALTA ESPAI. DEMANA AJUDA A UN ADULT.':
    ['conflicte','sessio','sessio_activa','no_activa','aventura_inactiva'].includes(reason)?
    'LA PARTIDA HA CANVIAT. DEMANA AJUDA A UN ADULT.':'DEMANA AJUDA A UN ADULT SI CAL.';
  return gaPanel(`<div class="g7label">LA GRAN AVENTURA</div>
    <h2 class="ga-save-warning" role="alert">${titol}</h2>
    <p>${text}</p><p>DEIXA AQUESTA PANTALLA OBERTA PER TORNAR-HO A PROVAR.</p>
    <button type="button" class="g7gold" data-action="ga-retry">TORNA-HO A PROVAR</button>`,'ga-discard');
}
function gaDiaProgresStarsHtml(done,total,pop){
  const n=Math.max(1,Math.floor(total)||3);
  const lit=Math.min(n,Math.max(0,Math.floor(done)||0));
  const popIdx=pop&&lit>0?lit-1:-1;
  return Array.from({length:n},(_,i)=>`<span class="ombres-star ga-dia-star ${i<lit?'ombres-star--on':''} ${i===popIdx?'ombres-star--pop':''}" aria-hidden="true"><svg class="ombres-star-svg" viewBox="0 0 64 64"><path d="M32 5 39 25 61 27 45 42 51 63 32 52 13 63 19 42 3 27 25 25Z"/></svg></span>`).join('');
}
function gaMissioVictoryHtml(subtitle){
  const sub=strip(String(subtitle||'MOLT BÉ!').toUpperCase());
  const slots=f2.granMissio?.slots;
  if(!slots)return '';
  const prog={done:slots.filter(Boolean).length,total:slots.length};
  const stars=`<div class="ga-dia-progres-stars" aria-label="${prog.done} de ${prog.total} missions de l'aventura">${gaDiaProgresStarsHtml(prog.done,prog.total,true)}</div>`;
  const btn=typeof ombresLevelBtn==='function'?ombresLevelBtn('TORNA A L\'AVENTURA','ga-return-hub','primary'):'';
  return `<div class="ga-missio-victoria" role="region" aria-labelledby="ga-missio-title"><div class="ga-missio-victoria-card cartes-party-card cartes-party-card--gran-missio">${stars}<p id="ga-missio-title" class="cartes-party-title">MISSIÓ FETA!</p><p class="cartes-party-sub">${sub}</p><div class="cartes-party-btns ombres-level-btns"><div class="ombres-level-btns-primary">${btn}</div></div></div></div>`;
}

function granAventuraUiEmissorMeta(id){
  if(typeof jocsPairMeta==='function'){const m=jocsPairMeta(id);if(m)return m}
  return{id,label:String(id||'').toUpperCase(),img:''}
}

function granAventuraUiActivitatLabel(plantillaId){
  const def=typeof missionsById==='function'?missionsById(plantillaId):null;
  const map={cartes:'CARTES',ombres:'OMBRES',diferencies:'DIFERÈNCIES','monstre-menja':'MONSTRET',portades:'PORTADES',constellacio:'ESTELS'};
  return map[def?.activitatId]||'MISSIÓ'
}

function granAventuraUiAventuraActiva(){
  const bloc=typeof granAventuraBloc==='function'?granAventuraBloc():{};
  let avId=bloc.aventuraActiva;
  if(!avId){
    const r=typeof granAventuraReprendre==='function'?granAventuraReprendre():{ok:false};
    if(r.ok&&r.aventuraId)avId=r.aventuraId;
  }
  if(!avId){
    const prep=typeof granAventuraProperaAventuraId==='function'?granAventuraProperaAventuraId():'ga-dia-001';
    if(prep&&typeof granAventuraInicia==='function')granAventuraInicia(prep);
    avId=prep||'ga-dia-001';
  }
  return typeof granAventuraById==='function'?granAventuraById(avId):null;
}

function granAventuraUiClauEstat(av){
  const bloc=typeof granAventuraBloc==='function'?granAventuraBloc():{};
  const clau=typeof granAventuraClau==='function'?granAventuraClau(av.id,bloc.lap):'';
  const st=typeof granAventuraAventuraEstat==='function'?granAventuraAventuraEstat(clau):{slots:[false,false,false]};
  return{clau,st,lap:bloc.lap};
}

function granAventuraUiClearMissio(){f2.granMissio=null}

function granAventuraUiCartaPortalClear(){document.getElementById('ga-carta-portal')?.remove()}

function gaLeaveGame(){
  const act=f2.granMissio?.activitatId;
  if(act==='diferencies'){difClearAuto();jocs.diferencies.context=difContextLliure()}
  if(act==='ombres')ombresClearAuto();
  if(act==='monstre-menja'){
    if(mmLmState.overlay==='ga'){
      dismissSuccessOverlay();
      if(f2.granMissio?.pendent)return false;
    }
    clearGameTimers();
  }
  if(act==='cartes')clearTimeout(f2.pairsTimer);
  granAventuraUiAbandonMissio();
  return true;
}
function granAventuraUiReturnHub(){
  if(!gaLeaveGame())return;
  if(state.history.at(-1)==='granAventura')state.history.pop();
  gaUi.cartaSlot=null;
  granAventuraUiCartaPortalClear();
  gaUi.ready=typeof granAventuraDies==='function'&&granAventuraDies().length>0;
  nav('granAventura');
}

function granAventuraUiAbandonMissio(){
  const gm=f2.granMissio;
  if(gm?.missioId&&!gm.slots&&!gm.pendent&&typeof missioAbandona==='function')missioAbandona(gm.missioId,gm.sessionId);
  granAventuraUiClearMissio();
}

function granAventuraUiIniciaMissio(instanciaId){
  const can=typeof granAventuraPotIniciarInstancia==='function'?granAventuraPotIniciarInstancia(instanciaId):{ok:false};
  if(!can.ok)return notify('AQUEST SOBRE NO ESTÀ A PUNT ARA.');
  const meta=can.meta||granAventuraMissioInstancia(instanciaId);
  if(!meta)return;
  const def=typeof missionsById==='function'?missionsById(meta.plantillaId):meta.def;
  const sid=typeof activitatsSessionId==='function'?activitatsSessionId():`ga${Date.now().toString(36)}`;
  const ini=typeof missioInicia==='function'?missioInicia(instanciaId,sid):{ok:false};
  if(!ini.ok)return notify(ini.reason==='ja_completada'?'DEMANA A UN ADULT QUE REVISI EL PROGRÉS AL RACÓ DE PAPÀ.':
    ini.reason==='espai'?'FALTA ESPAI. DEMANA AJUDA A UN ADULT.':'NO PUC COMENÇAR LA MISSIÓ ARA.');
  f2.granMissio={instanciaId,registreId:ini.registreId,missioId:instanciaId,activitatId:def?.activitatId||null,sessionId:sid,aventuraId:meta.aventuraId||null};
  gaUi.cartaSlot=null;
  const act=def?.activitatId;
  if(act==='portades'||act==='constellacio')return gaMiniStart(act);
  if(act==='cartes'){
    ensurePersonatges(()=>{
      if(f2.granMissio?.sessionId!==sid)return;
      jocsCartesEnsureAdventure();
      f2.pairsLevel=0;
      f2.flipped=[];
      f2.matched=[];
      f2.busy=false;
      f2.pairsAnim={};
      f2.match=[];
      setupPairs();
      f2.sessionId=sid;
      go('pairs');
    });
    return;
  }
  if(act==='ombres'){
    ensureOmbres(()=>{if(f2.granMissio?.sessionId!==sid)return;ombresStartLevel(0,sid);go('jocsOmbres')});
    return;
  }
  if(act==='diferencies'){
    ensureDiferencies(()=>{if(f2.granMissio?.sessionId!==sid)return;
      if(typeof difDiferenciesStartMission==='function')difDiferenciesStartMission({missioId:instanciaId,sceneId:granAventuraInstanciaSlot(instanciaId).slot.escenaId||'biblioteca',roundsGoal:1,returnPlace:'granAventura',sessionId:sid});
      resetDiferencies();
      jocs.diferencies.sessionId=sid;
      go('jocsDiferencies');
    });
    return;
  }
  if(act==='monstre-menja'){
    ensureMonstreMenja(()=>{if(f2.granMissio?.sessionId!==sid)return;
      if(typeof mmStartMission==='function')mmStartMission({missioId:instanciaId,returnPlace:'granAventura',sessionId:sid,objectiuEncerts:4});
      go('jocsMonstreMenja');
    });
    return;
  }
  granAventuraUiAbandonMissio();
  notify('MISSIÓ DESCONEGUDA.');
}

function granAventuraUiCartaHtml(slot){
  const em=granAventuraUiEmissorMeta(slot.emissorId);
  const txt=strip(String(slot.cartaText||'').toUpperCase());
  const img=em.img?`<img class="ga-carta-portrait" src="${strip(em.img)}" alt="" draggable="false">`:'';
  const lines=txt.split('\n').map(l=>`<span class="ga-carta-line">${l}</span>`).join('');
  return `<div class="ga-carta-mask" role="dialog" aria-modal="true" aria-labelledby="ga-carta-nom"><button type="button" class="ga-carta-fond" data-action="ga-carta-tanca" aria-label="Tancar la carta"></button><div class="ga-carta"><div class="ga-carta-scroll">${img}<p id="ga-carta-nom" class="ga-carta-nom">${strip(String(em.label||'').toUpperCase())}</p><div class="ga-carta-text">${lines}</div><div class="ga-carta-actions">${f2btn('✉️ T\'AJUDO!','ga-missio-start')}${f2btn('TANCA','ga-carta-tanca')}</div></div></div></div>`;
}

function granAventuraUiCartaPortalSync(){
  const id='ga-carta-portal';
  document.getElementById(id)?.remove();
  if(state.place!=='granAventura'||!gaUi.cartaSlot)return;
  const el=document.createElement('div');
  el.id=id;
  el.innerHTML=granAventuraUiCartaHtml(gaUi.cartaSlot);
  el.querySelectorAll('[data-action]').forEach(bt=>bt.addEventListener('click',()=>action(bt.dataset.action)));
  document.body.append(el);
}

function granAventuraHubScene(){
  if(gaUi.err)return f2Scene('LA GRAN AVENTURA','<p class="ga-wait">NO PUC CARREGAR LES AVENTURES.</p>','',f2btn('🗺️ EXPLORA LLIUREMENT','map-go')+f2back(),'mapa','f2-gran-aventura');
  if(!gaUi.ready)return f2Scene('LA GRAN AVENTURA','<p class="ga-wait">CARREGANT...</p>','',f2back(),'mapa','f2-gran-aventura');
  const ed=granAventuraEdicio();
  if(!ed)return gaPanel('<p>NO PUC LLEGIR LA PARTIDA. TORNA-HO A PROVAR.</p>','map-go');
  const vista=gpVista(ed.p.granAventura);
  if(vista)return vista;
  if(!bibHasGaPass(gaPasseEstat(ed.p.granAventura)))return gaPanel('<p>CERCA EL PASSE AL COFRE DE LLEGIM.</p>','map-go');
  const av=granAventuraUiAventuraHub();
  if(!av||!granAventuraDiaPreparat(av)){
    return f2Scene('LA GRAN AVENTURA','<p class="ga-wait">AVIAT HI HAURÀ MÉS AVENTURES!</p>','<small>ESTEM PREPARANT LES SEGÜENTS CARTES.</small>',f2btn('🗺️ EXPLORA LLIUREMENT','map-go')+f2back(),'mapa','f2-gran-aventura');
  }
  const {st}=granAventuraUiClauEstat(av);
  if(gaUi.mini)return gaMiniView(gaUi.mini);
  return gaSky(av,st);
}

function granAventuraUiEnsure(cb){
  const after=()=>{
    if(typeof ensurePersonatges==='function')ensurePersonatges(()=>{gaUi.ready=true;cb?.()});else{gaUi.ready=true;cb?.()}
  };
  if(typeof missionsLoadCatalog==='function'&&!missionsCatalog.list){
    missionsLoadCatalog(()=>granAventuraLoad(list=>{if(!list){gaUi.err=true;cb?.();return}after()}));
    return;
  }
  granAventuraLoad(list=>{if(!list){gaUi.err=true;cb?.();return}after()});
}

function granAventuraUiOpen(instanciaId){
  if(gaUi.postal||!bibHasGaPass())return;
  const av=granAventuraUiAventuraActiva();
  if(!av)return;
  const slot=av.slots?.find(s=>s.instanciaId===instanciaId);
  if(!slot)return;
  const {st}=granAventuraUiClauEstat(av);
  const idx=av.slots.findIndex(s=>s.instanciaId===instanciaId);
  if(st.slots[idx])return;
  gaUi.cartaSlot=slot;
  render();
}

const actionGaUi=action;
action=function(id){
  if(f2.granMissio?.pendent){
    if(id==='ga-retry')return gaReintentaDesar();
    if(['ga-discard','ga-return-hub','back','home','map-go'].includes(id)&&
       window.confirm('VOLS SORTIR SENSE TORNAR-HO A PROVAR? POT SER QUE HAGIS DE REPETIR LA MISSIÓ.')){
      gaUi.mini=null;
      granAventuraUiReturnHub();
    }
    return;
  }
  if(f2.granMissio&&!gaUi.mini){
    if(['back','end-jocs-ombres','end-jocs-diferencies','end-pairs'].includes(id))return granAventuraUiReturnHub();
    if((id==='home'||id==='map-go')&&!gaLeaveGame())return;
  }
  if(gaUi.mini){
    if(/^ga-pick-[0-4]$/.test(id))return gaMiniTap(Number(id.slice(-1)));
    if(id==='ga-reveal'){
      const m=gaUi.mini;m.show=!m.show;m.pos=0;m.wrong=false;render();return;
    }
    if(id==='ga-mini-exit'||id==='back'){gaUi.mini=null;granAventuraUiAbandonMissio();render();return}
  }
  if(id.startsWith('gp-'))return gpAccio(id);
  if(id==='back'&&state.place==='granAventura'&&gaUi.postal)return action('map-go');
  switch(id){
    case'open-gran-aventura':gaUi.postal=null;if(!bibVolta()){notify('NO PUC LLEGIR LA PARTIDA. TORNA-HO A PROVAR.');return}if(!bibCofreObert()){notify('PRIMER HAS DE TROBAR EL PASSE DEL COFRE DE LA BIBLIOTECA!');return}gaUi.cartaSlot=null;granAventuraUiCartaPortalClear();granAventuraUiEnsure(()=>go('granAventura'));return;
    case'open-quest':goF2('quest');return;
    case'ga-missio-start':if(gaUi.cartaSlot&&!f2.granMissio)granAventuraUiIniciaMissio(gaUi.cartaSlot.instanciaId);return;
    case'ga-carta-tanca':gaUi.cartaSlot=null;granAventuraUiCartaPortalClear();render();return;
    case'ga-return-hub':granAventuraUiReturnHub();return;
    case'ga-nova-aventura':{
      if(state.place!=='granAventura'||gaUi.postal||!bibHasGaPass()||f2.granMissio)return;
      const g=granAventuraBloc();
      if(granAventuraTotesCompletadesLap(g.lap,g)){gpObre(g.lap);render();return}
      if(g.aventuraActiva||!granAventuraIniciaPropera().ok){notify('NO PUC COMENÇAR EL CAPÍTOL.');return}
      render();return;
    }
    case'map-go':gaUi.postal=null;gaUi.cartaSlot=null;granAventuraUiCartaPortalClear();nav('map');return;
  }
  return actionGaUi(id);
};

Object.assign(SCENES,{granAventura:granAventuraHubScene});

const renderGaUi=render;
render=function(){
  if(f2.granMissio?.pendent){
    granAventuraUiCartaPortalClear();
    app.innerHTML=gaAvisDesament(f2.granMissio.pendent.reason);
    // El toc que acaba el joc no ha de prémer un botó que acaba d'aparèixer davall el dit.
    app.querySelectorAll('button[data-action]').forEach(bt=>{
      let iniciat=false;
      bt.addEventListener('pointerdown',()=>{iniciat=true});
      bt.addEventListener('pointercancel',()=>{iniciat=false});
      bt.addEventListener('click',e=>{
        if(iniciat||e.detail===0)action(bt.dataset.action);
        iniciat=false;
      });
    });
    return;
  }
  if(gaUi.mini&&state.place!=='granAventura'){gaUi.mini=null;granAventuraUiAbandonMissio()}
  const out=renderGaUi();
  // En tàctil, el clic del dit que ha trobat l'ombra pot arribar al botó acabat de crear.
  if(f2.granMissio?.activitatId==='ombres'&&jocs.ombres.phase==='found'){
    app.querySelectorAll('.ombres-pop [data-action]').forEach(btn=>{
      let iniciat=false;
      btn.addEventListener('pointerdown',()=>{iniciat=true});
      btn.addEventListener('pointercancel',()=>{iniciat=false});
      btn.addEventListener('click',e=>{
        if(!iniciat&&(e.pointerType||e.detail))e.stopImmediatePropagation();
        iniciat=false;
      },true);
    });
  }

  if(f2.granMissio)app.querySelectorAll('[data-action="end-jocs-ombres"],[data-action="end-jocs-diferencies"]').forEach(btn=>{
    if(!btn.textContent.includes('TORRE'))return;
    btn.textContent="TORNA A L’AVENTURA";
  });
  if(state.place==='granAventura')granAventuraUiCartaPortalSync();
  else granAventuraUiCartaPortalClear();
  app.querySelectorAll('[data-ga-sobre]').forEach(el=>{
    if(el.dataset.gaBound)return;
    el.dataset.gaBound='1';
    el.addEventListener('click',()=>granAventuraUiOpen(el.dataset.gaSobre));
  });
  return out;
};

/* Un dibuix opcional per volta. No atorga ni desbloqueja cap premi. */
const gpAmics=[
 ['pipa','ARA TOTES LES CARTES TENEN PARELLA!'],['bruna','HEM TROBAT LES OMBRES!'],
 ['bosc','CADA CONTE TÉ LA SEVA PORTADA!'],['monstret','M’HAS AJUDAT A LLEGIR!'],
 ['nus','HAS TROBAT LES DIFERÈNCIES!'],['boira','JA VEIG LES ESTRELLES!'],['troc','MIRA QUIN CEL QUE HEM DIBUIXAT!']
];
function gpOrdre(lap){
 bibActualitzaPasse();
 const prefix='ga-cel-L'+lap+'-';
 return Object.keys(state.unlocked).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length))
   .filter(s=>/^[1-7]{7}$/.test(s)&&new Set(s).size===7).sort()[0]||'';
}
function gpObre(lap,album=false){
 gaUi.postal={lap,album,ordre:gpOrdre(lap)||(album?'1234567':''),record:'',error:''};
}
function gpVista(g){
 const llista=gaPassePostals(g),segellat=gaPasseEstat(g).segellat;
 if(segellat&&!gaUi.postal&&llista.length)gpObre(llista[0],true);
 const s=gaUi.postal;
 if(!s)return segellat?gaPanel('<h2>EL PASSE ESTÀ SEGELLAT</h2><p>CERCA EL COFRE A LLEGIM.</p>','map-go'):'';
 const {lap,ordre,album}=s,pos=llista.indexOf(lap),perfil=(lap-1)%3;
 const punts=[[9,53],[21,21],[35,66],[49,29],[64,77],[78,27],[91,56]];
 const traç=[...ordre].map(n=>punts[n-1].join(',')).join(' ');
 const cel=['EL CEL DE MEL','EL CEL DE LA MAR','EL CEL DE LA ROSADA'][perfil];
 const cares=gpAmics.map(([id],i)=>{
  const em=granAventuraUiEmissorMeta(id),encès=ordre.includes(String(i+1));
  return `<button class="gp-star${encès?' gp-lit':''}" style="left:${punts[i][0]}%;top:${punts[i][1]}%" data-action="gp-star-${i+1}" aria-label="${strip(em.label)}${encès&&!album?', estrella encesa':''}" ${encès&&!album?'disabled':''}><img src="${em.img}" alt="">${GA_STAR}</button>`;
 }).join('');
 const btn=(id,t,cls='gp-btn')=>`<button class="${cls}" data-action="gp-${id}">${t}</button>`;
 const pista=album?s.record||'TOCA UN AMIC I RECORDA L’AVENTURA.':ordre.length===7?'JA HI SÓN TOTS!':'TOCA ELS SET AMICS EN L’ORDRE QUE VULGUIS.';
 const mou=llista.length>1&&album;
 return gaPanel(`<div class="g7label">${album?'LES MEVES POSTALS　·　'+lap:'LA GRAN AVENTURA　·　'+ordre.length+' / 7'}</div>
 <h2>${album?cel:'DIBUIXA EL TEU CEL'}</h2>
 <div class="gp-sky gp-sky${perfil}"><svg class="gp-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
 <path fill="#130d36" opacity=".6" d="M0 70 Q12 82 21 90 T50 91 Q65 105 76 88 T100 75 V100 H0Z"/>
 <polyline stroke="#fff2b7" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none" stroke-width="3" points="${traç}"/></svg>${cares}</div>
 <p role="status">${s.error||pista}</p>
 <div class="gp-row">${mou&&pos<llista.length-1?btn('prev','‹ ANTERIOR'):''}
 ${album?(segellat?btn('map','TORNA AL MAPA','g7gold'):btn('close','TORNA A L’AVENTURA','g7gold')):ordre.length===7?(s.error&&!gpOrdre(lap)?btn('retry','TORNA-HO A PROVAR','g7gold'):btn('claim','RECULL LA POSTAL','g7gold')):btn('redraw','TORNA A DIBUIXAR')}
 ${mou&&pos>0?btn('next','SEGÜENT ›'):''}</div>
 ${segellat?'<p class="gp-seal">PASSE SEGELLAT　·　PER TORNAR A JUGAR, CERCA EL COFRE A LLEGIM.</p>':''}`,'map-go');
}
function gpAccio(id,intent=null){
 if(intent&&!bibPasseVigent(intent))return;
 if(state.place!=='granAventura'||f2.granMissio||gaUi.cartaSlot)return;
 const ed=granAventuraEdicio(),g=ed?.p.granAventura;
 if(!g)return notify('NO PUC LLEGIR LA PARTIDA. TORNA-HO A PROVAR.');
 const s=gaUi.postal,ls=gaPassePostals(g);
 if(id==='gp-map')return action('map-go');
 if(id==='gp-album'&&ls.length){gpObre(ls[0],true);render();return}
 if(!s)return;
 const i=ls.indexOf(s.lap),n=/^gp-star-([1-7])$/.exec(id)?.[1];
 if(!intent&&!s.album&&(id==='gp-claim'||id==='gp-retry'||n&&s.ordre.length===6)){
  const torn=bibIntentPasse('.g7panel'),ordre=s.ordre;
  return bibTornPasse(torn,()=>{
   if(gaUi.postal===s&&s.ordre===ordre&&!s.album)gpAccio(id,torn);
  });
 }
 if(s.album){
  if(id==='gp-close')gaUi.postal=null;
  if(n)s.record=gpAmics[n-1][1];
  if(id==='gp-prev'&&ls[i+1])gpObre(ls[i+1],true);
  if(id==='gp-next'&&ls[i-1])gpObre(ls[i-1],true);
 }else if(i>=0){gpObre(s.lap,true);bibGastaClau()}
 else if(g.lap===s.lap&&granAventuraTotesCompletadesLap(s.lap,g)){
  if(id==='gp-redraw'&&s.ordre.length<7)s.ordre='';
  if(n&&!s.ordre.includes(n))s.ordre+=n;
  if((n||id==='gp-retry')&&s.ordre.length===7){
   const existent=gpOrdre(s.lap);
   if(existent)s.ordre=existent;
   s.error=existent||bibDesaDistintius('ga-cel-L'+s.lap+'-'+s.ordre)?'':'NO S’HA POGUT DESAR EL DIBUIX.';
   if(!bibPasseVigent(intent))return;
  }
  if(id==='gp-claim'&&s.ordre.length===7&&gpOrdre(s.lap)){
   const r=gaPasseRecull(s.lap);
   if(!bibPasseVigent(intent))return;
   if(!r.ok){s.error='NO S’HA POGUT CONFIRMAR. TORNA A TOCAR «RECULL LA POSTAL».';render();return}
   bibGastaClau();gpObre(s.lap,true);
  }
 }
 render();
 if(n&&!s.album)app.querySelector('.gp-star:not(:disabled),[data-action="gp-claim"],[data-action="gp-retry"]')?.focus({preventScroll:true});
}
