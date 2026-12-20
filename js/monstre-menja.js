'use strict';
/* EL MONSTRET MENJA PARAULES — LLEGIR FA MÀGIA v2 (biblioteca) */
const MONSTRE_MENJA_URL='data/monstre-menja.json';
const MONSTER_HUB_SS_KEY='nostre-monster-hub-v1';
const MONSTRE_SS_KEY='nostre-monstre-menja-session-v1';
const MM_LEVEL_NAMES=['EXPLORADORA','AVENTURERA','INVESTIGADORA','MESTRA DE LA MÀGIA'];

function mmHubUnlocked(){
  try{return sessionStorage.getItem(MONSTER_HUB_SS_KEY)==='1'}catch{return false}
}
function mmHubUnlock(){try{sessionStorage.setItem(MONSTER_HUB_SS_KEY,'1')}catch{}}

if(!jocs.monstreMenja){
  jocs.monstreMenja={
    data:null,load:null,phase:'pickLevel',playingLevel:0,roundIndex:0,stars:0,encerts:0,
    demanda:null,slotIds:[],revealed:{},pistaUsed:false,posture:'famolenc',reactionText:'',
    reactionBusy:false,blockInput:false,accessories:[],moviment:'',sessionId:null,
    context:{mode:'lliure'},usedDemandes:[],missionVictoryRecorded:false,levelVictoryRecorded:false,
    accessSeen:false
  };
}

function mmGaActive(){return f2.granMissio?.activitatId==='monstre-menja'}
function mmSessionIdNew(){return typeof activitatsSessionId==='function'?activitatsSessionId():`mm${Date.now().toString(36)}`}

function mmSaveSession(){
  if(typeof sessionStorage==='undefined')return;
  if(!f2.monstreSession)f2.monstreSession={levelUnlocked:0,levelsCompleted:[]};
  try{sessionStorage.setItem(MONSTRE_SS_KEY,JSON.stringify(f2.monstreSession))}catch{}
}
function mmLoadSession(){
  try{const raw=sessionStorage.getItem(MONSTRE_SS_KEY);if(!raw)return null;const s=JSON.parse(raw);return s&&Number.isInteger(s.levelUnlocked)?s:null}catch{return null}
}
function mmEnsureSession(){
  const s=mmLoadSession();
  f2.monstreSession=s?{levelUnlocked:Math.min(3,Math.max(0,s.levelUnlocked)),levelsCompleted:Array.isArray(s.levelsCompleted)?s.levelsCompleted:[]}:{levelUnlocked:0,levelsCompleted:[]};
}
function mmApplyLevelUnlock(lvl){
  mmEnsureSession();
  if(!f2.monstreSession.levelsCompleted.includes(lvl))f2.monstreSession.levelsCompleted.push(lvl);
  f2.monstreSession.levelUnlocked=Math.max(f2.monstreSession.levelUnlocked,Math.min(3,lvl+1));
  mmSaveSession();
}

function ensureMonstreMenja(cb){
  if(typeof mmLmEnsureData==='function'){mmLmEnsureData(cb);return}
  const mm=jocs.monstreMenja;
  if(mm.data)return cb();
  if(mm.load){mm.load.then(cb);return}
  mm.load=fetch(MONSTRE_MENJA_URL).then(r=>r.json()).then(d=>{mm.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR EL MONSTRET');cb()});
}

function mmStartLevel(idx,sessionIdOpt){
  mmEnsureSession();
  const mm=jocs.monstreMenja;
  const lvl=mmGaActive()?0:Math.max(0,Math.min(3,idx));
  mm.playingLevel=lvl;
  mm.roundIndex=0;
  mm.stars=0;
  if(!mmGaActive())mm.encerts=0;
  mm.sessionId=sessionIdOpt||mm.sessionId||mmSessionIdNew();
  mm.missionVictoryRecorded=false;
  mm.levelVictoryRecorded=false;
  mm.phase='playing';
  if(typeof mmLmStartLevel==='function'){
    mmLmStartLevel(lvl);
    render();
    return;
  }
}

function mmStartMission(opts){
  const o=opts||{};
  jocs.monstreMenja.context={mode:'missio',missioId:o.missioId||null,returnPlace:o.returnPlace||'granAventura',objectiuEncerts:o.objectiuEncerts??4};
  jocs.monstreMenja.encerts=0;
  jocs.monstreMenja.sessionId=o.sessionId||mmSessionIdNew();
  jocs.monstreMenja.missionVictoryRecorded=false;
  mmStartLevel(0,o.sessionId);
}

function mmStarsSessionHtml(lit){
  return typeof jocsSessionLevelStarsHtml==='function'?jocsSessionLevelStarsHtml(lit,false):'';
}

const MM_HUB_SCENE='imagenes/jocs-monstre/monstret-hub-fons.webp';
const MM_HUB_THUMB=MM_HUB_SCENE;
const MM_PREP_THUMB=MM_HUB_SCENE;
const MM_BIB_BG=`background-image:linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${IMG('biblioteca')}');background-size:cover;background-position:center`;

function mmPrepHubBtn(){
  return typeof ombresLevelBtn==='function'?ombresLevelBtn('↩ MENÚ MONSTRET','monster-hub-go','secondary'):f2back();
}
function mmPrepGuideHtml(){
  const img='imagenes/personatges/personatge-guineu.webp',msg='LLEGEIX QUÈ VOL I TOCA LA PARAULA O ARROSSEGA-LA A LA BOCA.';
  return `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${img}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`;
}
function mmPrepThumbHtml(){
  return `<div class="mm-prep-thumb-wrap" aria-hidden="true"><img class="mm-prep-thumb mm-prep-thumb--scene" src="${MM_PREP_THUMB}" alt="" decoding="async" draggable="false"></div>`;
}
function mmPrepReadyHtml(){
  const titleId='mm-prep-title',head='LLEGIR FA MÀGIA',game='EL MONSTRET MENJA PARAULES';
  const primary=ombresLevelBtn('COMENÇAR','mm-prep-begin','primary');
  return `<div class="dif-ready dif-ready--monstre-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">${game}</p><p id="${titleId}" class="dif-ready-title">${head}</p>${mmPrepThumbHtml()}${mmPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}
function mmNeedsPrep(){return !mmGaActive()&&!jocs.monstreMenja.accessSeen}
function mmPickLevelHtml(){
  mmEnsureSession();
  const max=f2.monstreSession?.levelUnlocked??0;
  const levels=MM_LEVEL_NAMES.map((name,i)=>{
    const done=f2.monstreSession.levelsCompleted.includes(i);
    return `<button class="mos-level" data-action="mm-play-level-${i}" ${i>max?'disabled':''}>
      <strong>${done?'★ ':''}NIVELL ${i+1}</strong>${name}
      <small>${i>max?'SUPERA EL NIVELL '+i: (i<2?'3':'4')+' PARAULES PER TRIAR'}</small></button>`;
  }).join('');
  return `<div class="mos-picker"><div class="mos-grid">${levels}</div><button class="mos-party" data-action="mm-party">✦ LA FESTA DEL MONSTRET · TRES PARAULES</button><p>ACONSEGUEIX TRES ESTRELLES A CADA NIVELL!</p></div>`;
}

function mmLevelDoneHtml(){
  const lvl=jocs.monstreMenja.playingLevel;
  const stars=mmStarsSessionHtml(lvl+1);
  const head=lvl===3?'HAS SUPERAT TOTS ELS NIVELLS!':`NIVELL ${lvl+1} SUPERAT!`;
  const primary=ombresLevelBtn(lvl<3?`SEGÜENT NIVELL`:'TRIA NIVELL',lvl<3?'mm-next-after-level':'mos-levels','primary');
  const sec=ombresLevelBtn('TORNA A JUGAR',`mm-play-level-${lvl}`,'secondary')+ombresLevelBtn('MENÚ MONSTRET','monster-hub-go','secondary');
  return `<div class="dif-done monstre-menja-done dif-done--round" role="region"><div class="dif-done-card dif-done-card--round"><p class="dif-done-headline">${head}</p><div class="dif-done-stars">${stars}</div><div class="ombres-level-btns dif-done-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div></div></div>`;
}

function mmGaVictoryHtml(){
  return typeof gaMissioVictoryHtml==='function'?`<div class="monstre-menja-done monstre-menja-done--ga">${gaMissioVictoryHtml('EL MONSTRET TÉ LA PANXA CONTENTA!')}</div>`:'';
}

function mmF2WrapOriginal(stage,actions,prep){
  const prepCls=prep?' f2-scene--monstre-menja-prep':'';
  const title=prep?'':mmGaActive()?'MONSTRET · LA GRAN AVENTURA':'EL MONSTRET MENJA PARAULES';
  const titleHtml=title?`<h2 class="monstre-menja-title">${title}</h2>`:'';
  const bg=MM_BIB_BG;
  return `<div class="f2-scene f2-scene--monstre-menja f2-scene--monstre-lm${prepCls}" style="${bg}">${topbar(state.place)}<div class="f2-window f2-window--monstre-menja">${titleHtml}<div class="f2-illustrated f2-illustrated--monstre-menja f2-illustrated--monstre-lm">${stage}</div><div class="f2-actions f2-actions--monstre-menja">${actions}</div></div></div>`;
}

function mmF2Wrap(stage,actions,prep){
  if (jocs.monstreMenja.phase==='pickLevel') return universVidrePrepScene('TRIA EL TEU NIVELL',stage,'biblioteca','mos-picker-scene');
  if (!mmGaActive() && jocs.monstreMenja.phase==='playing') {
    const mm=jocs.monstreMenja;
    return `<div class="f2-scene mos-board" style="${MM_BIB_BG}">${topbar(state.place)}
      <header><button data-action="mos-levels">‹ NIVELLS</button> ${mmLmState.partyMode?'LA FESTA':'NIVELL '+(mm.playingLevel+1)} · PARAULA ${Math.min(3,mm.stars+(mmLmState.overlay?0:1))}/3 <button class="mos-sound" data-action="mm-sound" aria-pressed="${mmLmState.soundEnabled}" aria-label="So del Monstret">${mmLmState.soundEnabled?'🔊':'🔇'}</button></header>
      <div class="mos-table">${stage}</div></div>`;
  }
  if(prep){
    const ph=jocs.monstreMenja.phase;
    const head=ph==='pickLevel'?'EL MONSTRET MENJA PARAULES':'DONA MENJAR AL MONSTRET';
    return universVidrePrepScene(head,stage,'biblioteca','f2-scene--monstre-menja f2-scene--monstre-lm f2-scene--monstre-menja-prep');
  }
  const title=mmGaActive()?'MONSTRET · LA GRAN AVENTURA':'EL MONSTRET MENJA PARAULES';
  const titleHtml=`<h2 class="monstre-menja-title">${title}</h2>`;
  const bg=MM_BIB_BG;
  return `<div class="f2-scene f2-scene--monstre-menja f2-scene--monstre-lm" style="${bg}">${topbar(state.place)}<div class="f2-window f2-window--monstre-menja">${titleHtml}<div class="f2-illustrated f2-illustrated--monstre-menja f2-illustrated--monstre-lm">${stage}</div><div class="f2-actions f2-actions--monstre-menja">${actions}</div></div></div>`;
}

function mmHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--monstre" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--monstre" src="${MM_HUB_THUMB}" alt="" decoding="async" draggable="false"></span>`;
}
function monsterHubScene(){
  const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('mm-open-joc','DONA MENJAR AL MONSTRET',mmHubThumbHtml())}</div>`;
  return f2Scene('LLIBRES MOSSEGATS',menu,'','','biblioteca','jocs-lupa');
}

function jocsMonstreMenjaScene(){
  const mm=jocs.monstreMenja;
  if(typeof mmLmEnsureData==='function'){
    if(typeof mmLmHasData==='function'?!mmLmHasData():!mm.data){
      ensureMonstreMenja(()=>{if(state.place==='jocsMonstreMenja')render()});
      return mmF2Wrap('<p class="conte-wait">CARREGANT...</p>',f2back(),true);
    }
  }else if(!mm.data){
    ensureMonstreMenja(()=>{if(state.place==='jocsMonstreMenja')render()});
    return mmF2Wrap('<p class="conte-wait">CARREGANT...</p>',f2back(),true);
  }
  mmEnsureSession();
  const ph=mm.phase;
  let stage='',actions='',prep=false;
  if(mmNeedsPrep()&&ph==='pickLevel')mm.phase='prep';
  if(ph==='prep'){stage=mmPrepReadyHtml();prep=true}
  else if(ph==='pickLevel'){stage=mmPickLevelHtml();prep=true}
  else if(ph==='levelDone'){stage=mmLevelDoneHtml();actions=''}
  else if(ph==='gaVictory'){stage=mmGaVictoryHtml();actions=''}
  else stage=`<div class="mmpt-prod-host" data-mm-lm-host>${typeof mmLmBuildStageHtml==='function'?mmLmBuildStageHtml():''}</div>`;
  if(ph==='playing'&&!mmGaActive())actions=f2btn('← MENÚ MONSTRET','monster-hub-go');
  else if(ph==='playing'&&mmGaActive())actions=typeof ombresLevelBtn==='function'?ombresLevelBtn('TORNA A L\'AVENTURA','ga-return-hub','secondary'):'';
  return mmF2Wrap(stage,actions,prep);
}

window.mmLmOnNeedRender=function(){if(state.place==='jocsMonstreMenja')render()};

function mmBind(){
  const host=app.querySelector('[data-mm-lm-host]');
  if(!host||jocs.monstreMenja.phase!=='playing')return;
  const stage=host.querySelector('[data-stage]');
  if(stage)delete stage.dataset.bound;
  if(typeof mmLmBindPlay==='function')mmLmBindPlay();
}

const hotspotMonster=hotspot;
hotspot=function(id){
  if(state.place==='library'&&id==='monster'){f2.pieces.clear();go('monsterHub');return}
  return hotspotMonster(id);
};

Object.assign(SCENES,{monsterHub:monsterHubScene,jocsMonstreMenja:jocsMonstreMenjaScene});

const actionMonster=action;
action=function(id){
  switch(id){
  case'monster-skip-story':mmHubUnlock();state.step=0;go('monsterHub');return;
  case'monster-hub-go':leaveTo('monsterHub');return;
  case'monster-hub-library':leaveTo('library');return;
  case'mm-party':mmLmStartParty();return;
  case'mm-sound':{mmLmState.soundEnabled=!mmLmState.soundEnabled;if(!mmLmState.soundEnabled)mmLmStopFx();const b=app.querySelector('[data-action=mm-sound]');if(b){b.setAttribute('aria-pressed',String(mmLmState.soundEnabled));b.textContent=mmLmState.soundEnabled?'🔊':'🔇';}return;}
  case'mos-levels':clearGameTimers();mmLmState.partyMode=false;mmLmState.partyProps=[];jocs.monstreMenja.phase='pickLevel';render();return;
  case'mm-prep-begin':jocs.monstreMenja.accessSeen=true;jocs.monstreMenja.phase='pickLevel';render();return;
  case'mm-open-joc':ensureMonstreMenja(()=>{if(state.place!=='monsterHub')return;jocs.monstreMenja.context={mode:'lliure'};jocs.monstreMenja.accessSeen=false;jocs.monstreMenja.phase='prep';go('jocsMonstreMenja')});return;
  case'mm-play-level-0':case'mm-play-level-1':case'mm-play-level-2':case'mm-play-level-3':{
    const n=Number(id.slice(-1));
    mmEnsureSession();
    if(n>(f2.monstreSession?.levelUnlocked??0)&&!mmGaActive())return;
    mmStartLevel(n);
    return}
  case'mm-next-after-level':{
    const lvl=jocs.monstreMenja.playingLevel;
    if(lvl<3){mmStartLevel(lvl+1)}else{jocs.monstreMenja.phase='pickLevel';render()}
    return}
  case'mm-nova-aventura':jocs.monstreMenja.phase='pickLevel';f2.monstreSession={levelUnlocked:0,levelsCompleted:[]};mmSaveSession();render();return;
  case'end-monster':mmHubUnlock();return actionMonster(id);
  }
  return actionMonster(id);
};

const renderMonster=render;
render=function(){
  if (state.place!=='jocsMonstreMenja' && app.querySelector('[data-mm-lm-host]')) clearGameTimers();
  renderMonster();
  mmBind();
};