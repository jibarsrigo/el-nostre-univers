'use strict';
/* EN PROVA · LES CARTES ENTREMALIADES — 4 rondes (biblioteca) */
const QCF_SYMBOLS=[
  {id:'estrella',label:'ESTRELLA',face:'imagenes/jocs-cartes/carta-estrella-cara.webp'},
  {id:'luna',label:'LLUNA',face:'imagenes/jocs-cartes/carta-lluna-cara.webp'},
  {id:'flor',label:'FLOR',face:'imagenes/jocs-cartes/carta-flor-cara.webp'},
  {id:'hoja',label:'FULLA',face:'imagenes/jocs-cartes/carta-hoja-cara.webp'},
  {id:'seta',label:'BOLET',face:'imagenes/jocs-cartes/carta-seta-cara.webp'}
];
const QCF_SYM_BY_ID=Object.fromEntries(QCF_SYMBOLS.map(s=>[s.id,s]));
const QCF_ROUNDS=[
  {model:['luna','estrella','luna','estrella'],hidden:[[1,2]]},
  {model:['flor','seta','flor','seta'],hidden:[[1,2]]},
  {model:['estrella','hoja','seta','luna'],hidden:[[0,3]]},
  {model:['estrella','luna','flor','hoja','seta'],hidden:[[0,1],[2,4]]}
];
const QCF_ANIM_MS=440;
const QCF_GAME_TITLE='EN PROVA · LES CARTES ENTREMALIADES';
const QCF_MESA_BG='imagenes/jocs-cartes/jocs-cartes-mesa-fons.webp';
const QCF_DEMO_IMG='imagenes/jocs-cartes/cartes-entremaliades-partida-post-comencar-1024.webp';

if(!jocs.quinaCarta){
  jocs.quinaCarta={
    accessSeen:false,phase:'observe',ordreInicial:[],ordreActual:[],ordreDesordenat:[],
    selected:null,peeking:false,showWrongHint:false,roundWon:false,
    blockInput:false,timers:[],lanternBlackout:false,lanternReward:false,swapFlash:null,
    roundNum:1
  };
}

function qcfRoundCfg(n){return QCF_ROUNDS[(n-1+QCF_ROUNDS.length)%QCF_ROUNDS.length]}
function qcfApplyHidden(order,pairs){
  let n=[...order];
  pairs.forEach(([a,b])=>{n=qcfSwapOrder(n,a,b)});
  return n;
}

function qcfSym(id){return QCF_SYM_BY_ID[id]}
function qcfBtnPri(txt,act){return typeof ombresLevelBtn==='function'?ombresLevelBtn(txt,act,'primary'):f2btn(txt,act)}
function qcfBtnSec(txt,act){return typeof ombresLevelBtn==='function'?ombresLevelBtn(txt,act,'secondary'):f2btn(txt,act)}

function qcfClearTimers(){
  const q=jocs.quinaCarta;
  q.timers.forEach(t=>clearTimeout(t));
  q.timers=[];
  q.blockInput=false;
  q.lanternBlackout=false;
  q.swapFlash=null;
}
function qcfBibClearAllTimers(){
  qcfClearTimers();
  if(typeof qcfMancaClearTimers==='function')qcfMancaClearTimers();
  if(typeof odllClearTimers==='function')odllClearTimers();
}
function qcfLater(fn,ms){const t=setTimeout(fn,ms);jocs.quinaCarta.timers.push(t);return t}

function qcfSwapOrder(order,a,b){const n=[...order];[n[a],n[b]]=[n[b],n[a]];return n}
function qcfOrdersEqual(a,b){return a.length===b.length&&a.every((id,i)=>id===b[i])}

function qcfCardFace(symId){
  const sym=qcfSym(symId);
  if(!sym)return '<span class="f2-card-inner"><span class="f2-card-face f2-card-back" aria-hidden="true"></span><span class="f2-card-face f2-card-front" aria-hidden="true"></span></span>';
  const src=sym.face||'';
  const front=src?`<img class="qcf-card-face-img" src="${src}" alt="" decoding="async" draggable="false">`:'';
  return `<span class="f2-card-inner"><span class="f2-card-face f2-card-back" aria-hidden="true"></span><span class="f2-card-face f2-card-front f2-card-front--qcf-art" aria-hidden="true">${front}</span></span>`;
}
function qcfCardFaceHtml(symId,revealed){
  const sym=qcfSym(symId);
  if(!sym)return '<span class="f2-card-inner"><span class="f2-card-face f2-card-back" aria-hidden="true"></span><span class="f2-card-face f2-card-front" aria-hidden="true"></span></span>';
  const src=sym.face||'';
  const front=src?`<img class="qcf-card-face-img" src="${src}" alt="" decoding="async" draggable="false">`:'';
  const rev=revealed===false?'':' revealed';
  return `<span class="f2-card-inner${rev}"><span class="f2-card-face f2-card-back" aria-hidden="true"></span><span class="f2-card-face f2-card-front f2-card-front--qcf-art" aria-hidden="true">${front}</span></span>`;
}

function qcfStartRound(n){
  qcfClearTimers();
  const q=jocs.quinaCarta;
  const cfg=qcfRoundCfg(n);
  q.roundNum=n;
  q.phase='observe';
  q.roundWon=false;
  q.selected=null;
  q.peeking=false;
  q.showWrongHint=false;
  q.lanternReward=false;
  q.ordreInicial=[...cfg.model];
  q.ordreActual=[...cfg.model];
  q.ordreDesordenat=[];
}
function qcfNewRound(){qcfStartRound(1)}
function qcfAdvanceRound(){
  const q=jocs.quinaCarta;
  qcfStartRound((q.roundNum%QCF_ROUNDS.length)+1);
}

function qcfDisplayOrder(){
  const q=jocs.quinaCarta;
  if(q.peeking)return q.ordreInicial;
  return q.ordreActual;
}

function qcfGuideHtml(msg){
  const m=typeof cartesGuideMeta==='function'?cartesGuideMeta():{img:'imagenes/personatges/personatge-guineu.webp'};
  const text=strip(msg||'MIRA L\'ORDRE DE LES CARTES ABANS QUE S\'APAGI EL FANAL!');
  return `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${strip(m.img)}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${text}</p></div></div>`;
}

function qcfPrepDemoHtml(){
  return `<div class="qcf-prep-demo-wrap" aria-hidden="true"><img class="qcf-prep-demo-img" src="${QCF_DEMO_IMG}" alt="" decoding="async" draggable="false"></div>`;
}

function qcfPrepReadyHtml(){
  const titleId='qcf-prep-title';
  const head='LES CARTES ENTREMALIADES';
  const primary=qcfBtnPri('COMENÇAR','qcf-prep-begin');
  return `<div class="dif-ready dif-ready--entremaliades-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">EN PROVA</p><p id="${titleId}" class="dif-ready-title">${head}</p>${qcfPrepDemoHtml()}${qcfGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}

function qcfHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--qcf" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--qcf" src="${QCF_DEMO_IMG}" alt="" decoding="async" draggable="false"></span>`;
}
function quinaCartaHubScene(){
  const mancaThumb=typeof qcfMancaHubThumbHtml==='function'?qcfMancaHubThumbHtml():'';
  const odllThumb=typeof odllHubThumbHtml==='function'?odllHubThumbHtml():'';
  const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('qcf-open','LES CARTES ENTREMALIADES',qcfHubThumbHtml())}${jocsLupaCard('qcf-manca-open','QUINA CARTA FALTA?',mancaThumb)}${jocsLupaCard('odll-open','ON DORM LA LLUNA?',odllThumb)}</div>`;
  return f2Scene('LES CARTES',menu,'<p>TRIA UNA AVENTURA!</p>',bibBackBtn(),'biblioteca','jocs-lupa qcf-hub');
}

function qcfPrepScene(){
  return f2Scene('',qcfPrepReadyHtml(),'',qcfBtnSec('← HUB CARTES','qcf-hub'),'biblioteca','f2-scene--qcf-prep');
}

function qcfHintLine(){
  const q=jocs.quinaCarta;
  if(q.roundWon)return 'MOLT BÉ! HAS ENDREÇAT LES CARTES!';
  if(q.peeking)return 'AIXÍ ESTAVEN ABANS QUE S’APAGÉS EL FANAL.';
  if(q.phase==='blackout')return 'EL FANAL S’APAGA UN MOMENT...';
  if(q.phase==='play')return 'DUES CARTES HAN CANVIAT DE LLOC. TOCA-LES!';
  if(q.phase==='observe')return 'MIRA BÉ L’ORDRE DE LES CARTES';
  return '';
}

function qcfWoodActionsHtml(){
  const q=jocs.quinaCarta;
  if(q.blockInput&&!q.roundWon)return '';
  if(q.roundWon)return qcfBtnPri('UNA ALTRA?','qcf-another');
  if(q.phase==='observe')return qcfBtnPri('JA HO TENC!','qcf-ready');
  if(q.phase==='play'&&(q.showWrongHint||q.peeking))return q.peeking?qcfBtnSec('CONTINUAR','qcf-peek'):qcfBtnSec('TORNA-HO A MIRAR','qcf-peek');
  return '';
}

function qcfCardsRowHtml(order,canTap){
  return order.map((symId,slot)=>{
    const picked=jocs.quinaCarta.selected===slot;
    const flash=jocs.quinaCarta.swapFlash&&jocs.quinaCarta.swapFlash.includes(slot);
    const cls=['f2-card','qcf-card','revealed',picked?'qcf-card--picked':'',flash?'qcf-card--flash':''].filter(Boolean).join(' ');
    const label=qcfSym(symId)?strip(qcfSym(symId).label):'Carta';
    if(canTap)return `<button type="button" class="${cls}" data-qcf-slot="${slot}" aria-pressed="${picked?'true':'false'}" aria-label="${label}">${qcfCardFace(symId)}</button>`;
    return `<div class="${cls}" aria-label="${label}">${qcfCardFace(symId)}</div>`;
  }).join('');
}

function qcfMesaStageHtml(){
  const q=jocs.quinaCarta;
  const order=qcfDisplayOrder();
  const canTap=q.phase==='play'&&!q.blockInput&&!q.peeking&&!q.roundWon;
  const cards=qcfCardsRowHtml(order,canTap);
  const stageCls=['qcf-mesa-stage',q.lanternBlackout?'qcf-mesa-stage--blackout':'',q.lanternReward?'qcf-mesa-stage--lantern-reward':''].filter(Boolean).join(' ');
  const n=order.length;
  const rowCls=['f2-cards','qcf-cards','qcf-cards--row',n===5?'qcf-cards--row5':''].filter(Boolean).join(' ');
  const matCls=['qcf-mat',q.peeking?'qcf-mat--peek':''].filter(Boolean).join(' ');
  const hint=strip(qcfHintLine());
  const hintHtml=hint?`<p class="qcf-ui-hint" role="status" aria-live="polite">${hint}</p>`:'';
  const wood=qcfWoodActionsHtml();
  const woodHtml=wood?`<div class="qcf-ui-wood">${wood}</div>`:'';
  const hubHtml=`<div class="qcf-ui-hub">${qcfBtnSec('← HUB CARTES','qcf-hub')}</div>`;
  return `<div class="${stageCls}" role="group" aria-label="Taula de cartes"><img class="qcf-mesa-bg" src="${QCF_MESA_BG}" alt="" decoding="async" draggable="false"><div class="qcf-mesa-fx"><div class="${matCls}"><div class="${rowCls}">${cards}</div></div><div class="qcf-lantern-spot" aria-hidden="true"></div>${hintHtml}${woodHtml}${hubHtml}</div></div>`;
}

function jocsQuinaCartaScene(){
  const q=jocs.quinaCarta;
  if(!q.accessSeen)return qcfPrepScene();
  if(!q.ordreInicial.length)qcfNewRound();
  return f2Scene('',qcfMesaStageHtml(),'','','biblioteca','f2-scene--qcf f2-scene--qcf-full');
}

function qcfOnReady(){
  const q=jocs.quinaCarta;
  if(q.phase!=='observe'||q.blockInput)return;
  q.blockInput=true;
  q.phase='blackout';
  q.lanternBlackout=true;
  render();
  qcfLater(()=>{
    const cfg=qcfRoundCfg(q.roundNum);
    q.ordreDesordenat=qcfApplyHidden(q.ordreInicial,cfg.hidden);
    q.ordreActual=[...q.ordreDesordenat];
    q.lanternBlackout=false;
    q.phase='play';
    q.selected=null;
    q.showWrongHint=false;
    q.peeking=false;
    q.blockInput=false;
    render();
  },950);
}

function qcfOnSlotTap(slot){
  const q=jocs.quinaCarta;
  if(q.phase!=='play'||q.blockInput||q.peeking||q.roundWon)return;
  const idx=Number(slot);
  if(!Number.isInteger(idx))return;
  if(q.selected==null){q.selected=idx;q.showWrongHint=false;render();return}
  if(q.selected===idx){q.selected=null;render();return}
  const a=q.selected,b=idx;
  const trial=qcfSwapOrder(q.ordreActual,a,b);
  if(qcfOrdersEqual(trial,q.ordreInicial)){
    q.blockInput=true;
    q.swapFlash=[a,b];
    q.ordreActual=trial;
    q.selected=null;
    render();
    qcfLater(()=>{
      q.swapFlash=null;
      q.roundWon=true;
      q.lanternReward=true;
      q.phase='won';
      q.blockInput=false;
      render();
    },QCF_ANIM_MS);
    return;
  }
  q.blockInput=true;
  q.swapFlash=[a,b];
  q.ordreActual=trial;
  q.selected=null;
  render();
  qcfLater(()=>{
    q.swapFlash=null;
    q.showWrongHint=true;
    q.blockInput=false;
    render();
  },QCF_ANIM_MS);
}

function qcfTogglePeek(){
  const q=jocs.quinaCarta;
  if(q.phase!=='play'||q.blockInput||q.roundWon)return;
  q.peeking=!q.peeking;
  q.selected=null;
  render();
}

function qcfBind(){
  app.querySelectorAll('[data-qcf-slot]').forEach(el=>{
    el.addEventListener('click',()=>{
      if(jocs.quinaCarta.blockInput)return;
      qcfOnSlotTap(el.dataset.qcfSlot);
    });
  });
}

const bindExtrasQcf=bindExtras;
bindExtras=function(){bindExtrasQcf();qcfBind()};

Object.assign(SCENES,{quinaCartaHub:quinaCartaHubScene,jocsQuinaCarta:jocsQuinaCartaScene});

const actionQcf=action;
action=function(id){
  switch(id){
  case'qcf-open':jocs.quinaCarta.accessSeen=false;qcfClearTimers();go('jocsQuinaCarta');return;
  case'qcf-prep-begin':jocs.quinaCarta.accessSeen=true;qcfNewRound();render();return;
  case'qcf-letter':go('letter');return;
  case'qcf-ready':qcfOnReady();render();return;
  case'qcf-another':qcfAdvanceRound();render();return;
  case'qcf-peek':qcfTogglePeek();return;
  case'qcf-hub':qcfBibClearAllTimers();leaveTo('quinaCartaHub');return;
  }
  if(id==='back'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place))qcfBibClearAllTimers();
  return actionQcf(id);
};