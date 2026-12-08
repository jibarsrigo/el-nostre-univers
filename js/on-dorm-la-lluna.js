'use strict';
/* EN PROVA · ON DORM LA LLUNA? — memòria posicional (biblioteca) */
const ODLL_ALL_SYMS=['estrella','luna','flor','hoja','seta'];
const ODLL_OK_MS=440;
const ODLL_PEEK_MS=900;
const ODLL_PEEK_REDUCED_MS=650;
const ODLL_PREP_IMG='imagenes/jocs-cartes/on-dorm-la-lluna-prep.webp';
// The restored historical night is the CSS tint + stars, not a missing WebP.
const ODLL_NIGHTFALL_MS=850;
const ODLL_NIGHTFALL_REDUCED_MS=160;

if(!jocs.onDormLluna){
  jocs.onDormLluna={
    accessSeen:false,roundNum:1,phase:'memorize',roundWon:false,
    deal:[],goals:[],goalIdx:0,awake:[],peekSlot:null,
    blockInput:false,lanternReward:false,timers:[],liveAnnounce:'',wakeLast:false,
    isNight:false
  };
}

function odllShuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function odllMotionMs(normal,reduced){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?reduced:normal}
function odllGoalQuestion(symId){
  switch(symId){
  case'estrella':return 'ON DORM L\'ESTRELLA?';
  case'seta':return 'ON DORM EL BOLET?';
  case'luna':return 'ON DORM LA LLUNA?';
  case'flor':return 'ON DORM LA FLOR?';
  case'hoja':return 'ON DORM LA FULLA?';
  default:return 'ON DORM LA CARTA?';
  }
}
function odllBuildRound(n){
  if(n===1)return {deal:['seta','luna','flor'],goals:['luna'],guided:true,wakeLast:false};
  if(n<=3){
    const deal=odllShuffle(ODLL_ALL_SYMS).slice(0,4);
    const goals=odllShuffle([...deal]).slice(0,2);
    return {deal,goals,guided:false,wakeLast:false};
  }
  const deal=odllShuffle([...ODLL_ALL_SYMS]);
  const goals=odllShuffle([...deal]).slice(0,4);
  return {deal,goals,guided:false,wakeLast:true};
}
function odllClearTimers(){
  const q=jocs.onDormLluna;
  q.timers.forEach(t=>clearTimeout(t));
  q.timers=[];
  q.blockInput=false;
  q.peekSlot=null;
}
function odllLater(fn,ms){const t=setTimeout(fn,ms);jocs.onDormLluna.timers.push(t);return t}

function odllStartRound(n){
  odllClearTimers();
  const q=jocs.onDormLluna;
  const cfg=odllBuildRound(n);
  q.roundNum=n;
  q.deal=[...cfg.deal];
  q.goals=[...cfg.goals];
  q.goalIdx=0;
  q.awake=cfg.deal.map(()=>false);
  q.phase='memorize';
  q.roundWon=false;
  q.lanternReward=false;
  q.liveAnnounce='';
  q.peekSlot=null;
  q.wakeLast=!!cfg.wakeLast;
  q.isNight=false;
}
function odllNewRound(){odllStartRound(1)}
function odllAdvanceRound(){odllStartRound(jocs.onDormLluna.roundNum+1)}

function odllFaceUp(slot){
  const q=jocs.onDormLluna;
  if(q.phase==='memorize'||q.phase==='nightfall'||q.phase==='won')return true;
  if(q.awake[slot])return true;
  if(q.peekSlot===slot)return true;
  return false;
}
function odllCardHalo(slot){
  const q=jocs.onDormLluna;
  if(q.phase==='memorize'||q.phase==='nightfall')return false;
  return !!q.awake[slot];
}
function odllBgStackHtml(){
  return `<div class="odll-bg-stack" aria-hidden="true"><img class="odll-bg-layer odll-bg-day qcf-mesa-bg" src="${QCF_MESA_BG}" alt="" decoding="async" draggable="false"><span class="odll-night-veil" aria-hidden="true"></span><span class="odll-window-stars" aria-hidden="true"></span></div>`;
}
function odllCurrentGoal(){const q=jocs.onDormLluna;return q.goals[q.goalIdx]||null}

function odllRowCls(n){
  if(n===3)return 'f2-cards qcf-cards qcf-cards--row qcf-cards--row3 odll-cards';
  if(n===5)return 'f2-cards qcf-cards qcf-cards--row qcf-cards--row5 odll-cards';
  return 'f2-cards qcf-cards qcf-cards--row odll-cards';
}
function odllCardsRowHtml(){
  const q=jocs.onDormLluna;
  const canTap=(q.phase==='seek'||q.phase==='lastWake')&&!q.blockInput&&!q.roundWon;
  return q.deal.map((symId,slot)=>{
    const up=odllFaceUp(slot);
    const cls=['f2-card','qcf-card',up?'revealed':'',odllCardHalo(slot)?'odll-card--halo':''].filter(Boolean).join(' ');
    const figLabel=qcfSym(symId)?strip(qcfSym(symId).label):'Carta';
    const label=up?figLabel:`CARTA ${slot+1}`;
    const face=qcfCardFaceHtml(symId,up);
    if(canTap&&!q.awake[slot])return `<button type="button" class="${cls}" data-odll-slot="${slot}" aria-label="${label}">${face}</button>`;
    return `<div class="${cls}" aria-label="${label}">${face}</div>`;
  }).join('');
}
function odllGoalPanelHtml(){
  const q=jocs.onDormLluna;
  if(q.phase!=='seek'||q.roundWon)return '';
  const symId=odllCurrentGoal();
  if(!symId)return '';
  const qtxt=strip(odllGoalQuestion(symId));
  const face=qcfCardFaceHtml(symId,true);
  const card=`<div class="odll-goal-card-wrap" aria-hidden="true"><div class="f2-card qcf-card revealed odll-goal-card">${face}</div></div>`;
  return `<div class="odll-goal-panel" role="group" aria-labelledby="odll-goal-q">${card}<p id="odll-goal-q" class="odll-goal-q">${qtxt}</p></div>`;
}
function odllClueLayerHtml(n){
  const clue=odllGoalPanelHtml();
  if(!clue)return '';
  const mod=n===5?'5':n===3?'3':'4';
  return `<div class="odll-clue-layer odll-clue-layer--${mod}">${clue}</div>`;
}
function odllLanternZoneHtml(){
  const q=jocs.onDormLluna;
  if(!q.isNight&&q.phase!=='nightfall')return '';
  return `<div class="odll-lantern-wrap odll-lantern-wrap--halo" aria-hidden="true"></div>`;
}
function odllHintLine(){
  const q=jocs.onDormLluna;
  if(q.roundWon)return 'BON DIA!';
  if(q.phase==='lastWake')return 'DESPERTA L\'ÚLTIMA!';
  if(q.phase==='memorize')return 'MIRA ON ÉS CADA CARTA';
  return '';
}
function odllWoodActionsHtml(){
  const q=jocs.onDormLluna;
  if(q.blockInput&&!q.roundWon)return '';
  if(q.roundWon)return qcfBtnSec('UNA ALTRA?','odll-another');
  if(q.phase==='memorize')return qcfBtnPri('BONA NIT!','odll-bona-nit');
  return '';
}
function odllMatDockHtml(){
  const hint=strip(odllHintLine());
  const btn=odllWoodActionsHtml();
  const hintEl=hint?`<p class="odll-mat-hint" role="status" aria-live="polite">${hint}</p>`:'';
  const btnEl=btn?`<div class="odll-mat-actions">${btn}</div>`:'';
  const reserved=!hint&&!btn?' odll-mat-dock--reserved':'';
  return `<div class="odll-mat-dock${reserved}"${reserved?' aria-hidden="true"':''}>${hintEl}${btnEl}</div>`;
}
function odllStageHtml(){
  const q=jocs.onDormLluna;
  const n=q.deal.length;
  const cards=odllCardsRowHtml();
  const rowCls=odllRowCls(n);
  const clueLayer=odllClueLayerHtml(n);
  const nightVisual=q.isNight||q.phase==='nightfall';
  const stageCls=['qcf-mesa-stage','qcf-mesa-stage--odll',
    nightVisual?'odll-stage--night':'',
    q.phase==='nightfall'?'odll-stage--nightfall':'',
    q.roundWon?'odll-stage--dawn':'',
    q.lanternReward?'qcf-mesa-stage--lantern-reward':''].filter(Boolean).join(' ');
  const dock=odllMatDockHtml();
  const matInner=`<div class="odll-mat-play"><div class="odll-row-wrap">${clueLayer}<div class="${rowCls} odll-row">${cards}</div></div></div>${dock}`;
  const announce=q.liveAnnounce?`<p class="visually-hidden" role="status" aria-live="polite">${strip(q.liveAnnounce)}</p>`:'';
  const hubHtml=`<div class="qcf-ui-hub">${qcfBtnSec('← HUB CARTES','qcf-hub')}</div>`;
  return `<div class="${stageCls}" role="group" aria-label="On dorm la lluna">${odllBgStackHtml()}<div class="qcf-mesa-fx"><div class="qcf-mat qcf-mat--odll">${matInner}</div>${odllLanternZoneHtml()}${announce}${hubHtml}</div></div>`;
}

function odllHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--odll" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--qcf" src="${ODLL_PREP_IMG}" alt="" decoding="async" draggable="false"></span>`;
}
function odllPrepHtml(){
  const titleId='odll-prep-title';
  const primary=qcfBtnPri('COMENÇAR','odll-prep-begin');
  const demo=`<div class="qcf-prep-demo-wrap" aria-hidden="true"><img class="qcf-prep-demo-img" src="${ODLL_PREP_IMG}" alt="" decoding="async" draggable="false"></div>`;
  return `<div class="dif-ready dif-ready--entremaliades-entry dif-ready--odll-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">EN PROVA</p><p id="${titleId}" class="dif-ready-title">ON DORM LA LLUNA?</p>${demo}${qcfGuideHtml('MIRA ON ÉS CADA CARTA ABANS DE LA BONA NIT!')}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}
function odllPrepScene(){
  return f2Scene('',odllPrepHtml(),'',qcfBtnSec('← HUB CARTES','qcf-hub'),'biblioteca','f2-scene--qcf-prep f2-scene--odll-prep');
}
function jocsOnDormLlunaScene(){
  const q=jocs.onDormLluna;
  if(!q.accessSeen)return odllPrepScene();
  if(!q.deal.length)odllNewRound();
  return f2Scene('',odllStageHtml(),'','','biblioteca','f2-scene--qcf f2-scene--qcf-full f2-scene--odll-full');
}

function odllBonNit(){
  const q=jocs.onDormLluna;
  if(q.phase!=='memorize'||q.blockInput)return;
  q.blockInput=true;
  q.phase='nightfall';
  render();
  odllLater(()=>{
    q.isNight=true;
    q.phase='seek';
    q.blockInput=false;
    render();
  },odllMotionMs(ODLL_NIGHTFALL_MS,ODLL_NIGHTFALL_REDUCED_MS));
}
function odllDawnWin(){
  const q=jocs.onDormLluna;
  q.isNight=false;
  q.roundWon=true;
  q.lanternReward=true;
  q.phase='won';
}
function odllOnSlotTap(slot){
  const q=jocs.onDormLluna;
  if((q.phase!=='seek'&&q.phase!=='lastWake')||q.blockInput||q.roundWon)return;
  const idx=Number(slot);
  if(!Number.isInteger(idx)||idx<0||idx>=q.deal.length)return;
  if(q.awake[idx])return;
  if(q.phase==='lastWake'){
    q.awake[idx]=true;
    q.blockInput=true;
    q.liveAnnounce=qcfSym(q.deal[idx])?strip(qcfSym(q.deal[idx]).label):'';
    render();
    odllLater(()=>{
      q.liveAnnounce='';
      odllDawnWin();
      q.blockInput=false;
      render();
    },odllMotionMs(ODLL_OK_MS,280));
    return;
  }
  const sym=q.deal[idx];
  const target=odllCurrentGoal();
  if(!target)return;
  if(sym===target){
    q.awake[idx]=true;
    q.blockInput=true;
    q.liveAnnounce=qcfSym(sym)?strip(qcfSym(sym).label):'';
    render();
    odllLater(()=>{
      q.goalIdx+=1;
      q.liveAnnounce='';
      if(q.goalIdx>=q.goals.length&&q.wakeLast&&q.deal.length===5){
        q.phase='lastWake';
      }else if(q.goalIdx>=q.goals.length){
        odllDawnWin();
      }
      q.blockInput=false;
      render();
    },odllMotionMs(ODLL_OK_MS,280));
    return;
  }
  q.blockInput=true;
  q.peekSlot=idx;
  q.liveAnnounce=qcfSym(sym)?strip(qcfSym(sym).label):'';
  render();
  odllLater(()=>{
    q.peekSlot=null;
    q.liveAnnounce='';
    q.blockInput=false;
    render();
  },odllMotionMs(ODLL_PEEK_MS,ODLL_PEEK_REDUCED_MS));
}
function odllBind(){
  app.querySelectorAll('[data-odll-slot]').forEach(el=>{
    el.addEventListener('click',()=>{
      if(jocs.onDormLluna.blockInput)return;
      odllOnSlotTap(el.dataset.odllSlot);
    });
  });
}

const bindExtrasOdll=bindExtras;
bindExtras=function(){bindExtrasOdll();odllBind()};

Object.assign(SCENES,{jocsOnDormLluna:jocsOnDormLlunaScene});

const actionOdll=action;
action=function(id){
  switch(id){
  case'odll-open':jocs.onDormLluna.accessSeen=false;odllClearTimers();go('jocsOnDormLluna');return;
  case'odll-prep-begin':jocs.onDormLluna.accessSeen=true;odllNewRound();render();return;
  case'odll-bona-nit':odllBonNit();render();return;
  case'odll-another':odllAdvanceRound();render();return;
  }
  if(id==='home'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  if(id==='back'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  return actionOdll(id);
};
