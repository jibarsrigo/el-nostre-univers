'use strict';
/* EN PROVA · QUINA CARTA FALTA? — 12 seqüències (biblioteca) */
const QCF_MANCA_ROUNDS=[
  {slots:['luna','estrella','luna','estrella','luna',null],gap:5,options:['estrella','flor','seta'],solution:'estrella'},
  {slots:['flor','hoja',null,'hoja','flor','hoja'],gap:2,options:['luna','flor','hoja'],solution:'flor'},
  {slots:['seta','seta','luna','seta',null,'luna'],gap:4,options:['hoja','luna','seta'],solution:'seta'},
  {slots:[null,'flor','hoja','estrella','flor','hoja'],gap:0,options:['flor','estrella','seta'],solution:'estrella'},
  {slots:['hoja','flor','hoja',null,'hoja','flor'],gap:3,options:['seta','flor','luna'],solution:'flor'},
  {slots:[null,'estrella','seta','estrella','seta','estrella'],gap:0,options:['seta','hoja','estrella'],solution:'seta'},
  {slots:['luna','luna','estrella','luna',null,'estrella'],gap:4,options:['estrella','flor','luna'],solution:'luna'},
  {slots:['flor','seta',null,'flor','seta','hoja'],gap:2,options:['luna','hoja','seta'],solution:'hoja'},
  {slots:['estrella','hoja','hoja','estrella','hoja',null],gap:5,options:['hoja','estrella','flor'],solution:'hoja'},
  {slots:['seta',null,'flor','seta','luna','flor'],gap:1,options:['flor','seta','luna'],solution:'luna'},
  {slots:['flor','flor','luna','luna','seta',null],gap:5,options:['luna','seta','flor'],solution:'seta'},
  {slots:['hoja','seta','estrella',null,'seta','estrella'],gap:3,options:['hoja','seta','estrella'],solution:'hoja'}
];
const QCF_MANCA_ROUND_COUNT=QCF_MANCA_ROUNDS.length;
const QCF_MANCA_DEMO_IMG='imagenes/jocs-cartes/quina-carta-falta-prep-r1.webp';
const QCF_MANCA_SHINE_MS=320;
const QCF_MANCA_WOBBLE_MS=420;

if(!jocs.quinaCartaManca){
  jocs.quinaCartaManca={
    accessSeen:false,roundNum:1,roundWon:false,blockInput:false,timers:[],
    slots:[],gap:0,options:[],solution:'',
    filled:false,shineAt:-1,wrongOpt:null,phase:'play',
    sessionQueue:[],lastRoundNum:0
  };
}

function qcfMancaRoundCfg(n){return QCF_MANCA_ROUNDS[(n-1+QCF_MANCA_ROUND_COUNT)%QCF_MANCA_ROUND_COUNT]}
function qcfMancaShuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function qcfMancaRefillQueue(){
  const q=jocs.quinaCartaManca;
  q.sessionQueue=qcfMancaShuffle([1,2,3,4,5,6,7,8,9,10,11,12]);
  if(q.lastRoundNum>0&&q.sessionQueue[0]===q.lastRoundNum&&q.sessionQueue.length>1){
    [q.sessionQueue[0],q.sessionQueue[1]]=[q.sessionQueue[1],q.sessionQueue[0]];
  }
}
function qcfMancaClearTimers(){
  const q=jocs.quinaCartaManca;
  q.timers.forEach(t=>clearTimeout(t));
  q.timers=[];
  q.blockInput=false;
}
function qcfMancaLater(fn,ms){const t=setTimeout(fn,ms);jocs.quinaCartaManca.timers.push(t);return t}

function qcfMancaStartRound(n){
  qcfMancaClearTimers();
  const q=jocs.quinaCartaManca;
  const cfg=qcfMancaRoundCfg(n);
  q.roundNum=n;
  q.roundWon=false;
  q.filled=false;
  q.shineAt=-1;
  q.wrongOpt=null;
  q.phase='play';
  q.slots=cfg.slots.map(id=>id);
  q.gap=cfg.gap;
  q.options=[...cfg.options];
  q.solution=cfg.solution;
}
function qcfMancaNewRound(){
  const q=jocs.quinaCartaManca;
  q.lastRoundNum=0;
  qcfMancaRefillQueue();
  const next=q.sessionQueue.shift();
  qcfMancaStartRound(next);
  q.lastRoundNum=next;
}
function qcfMancaAdvanceRound(){
  const q=jocs.quinaCartaManca;
  if(!q.sessionQueue.length)qcfMancaRefillQueue();
  const next=q.sessionQueue.shift();
  qcfMancaStartRound(next);
  q.lastRoundNum=next;
}

function qcfMancaHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--qcf-manca" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--qcf" src="${QCF_MANCA_DEMO_IMG}" alt="" decoding="async" draggable="false"></span>`;
}
function qcfMancaPrepHtml(){
  const titleId='qcf-manca-prep-title';
  const primary=qcfBtnPri('COMENÇAR','qcf-manca-prep-begin');
  return `<div class="dif-ready dif-ready--entremaliades-entry dif-ready--manca-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">EN PROVA</p><p id="${titleId}" class="dif-ready-title">QUINA CARTA FALTA?</p><div class="qcf-prep-demo-wrap" aria-hidden="true"><img class="qcf-prep-demo-img" src="${QCF_MANCA_DEMO_IMG}" alt="" decoding="async" draggable="false"></div>${qcfGuideHtml('MIRA LA SÈRIE. QUINA CARTA HI FALTA?')}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}
function qcfMancaPrepScene(){
  return f2Scene('',qcfMancaPrepHtml(),'',qcfBtnSec('← HUB CARTES','qcf-hub'),'biblioteca','f2-scene--qcf-prep f2-scene--qcf-manca-prep');
}
function qcfMancaObserveRowHtml(){
  const q=jocs.quinaCartaManca;
  let out='';
  for(let i=0;i<q.slots.length;i++){
    const shine=q.shineAt===i?' qcf-card--manca-shine':'';
    if(i===q.gap&&!q.filled){
      out+=`<div class="f2-card qcf-card qcf-card--gap revealed${shine}" data-manca-obs="${i}"><span class="qcf-manca-gap" aria-label="Falta una carta"></span></div>`;
      continue;
    }
    const id=i===q.gap&&q.filled?q.solution:q.slots[i];
    const label=qcfSym(id)?strip(qcfSym(id).label):'Carta';
    out+=`<div class="f2-card qcf-card qcf-card--manca revealed${shine}" data-manca-obs="${i}" aria-label="${label}">${qcfCardFaceHtml(id)}</div>`;
  }
  return out;
}
function qcfMancaPickRowHtml(){
  const q=jocs.quinaCartaManca;
  if(q.roundWon||q.phase==='shine')return '';
  return q.options.map((symId,i)=>{
    const wrong=q.wrongOpt===i?' qcf-card--manca-wrong':'';
    const label=qcfSym(symId)?strip(qcfSym(symId).label):'Carta';
    return `<button type="button" class="f2-card qcf-card qcf-card--manca qcf-card--manca-opt revealed${wrong}" data-qcf-manca-opt="${i}" aria-label="${label}">${qcfCardFaceHtml(symId)}</button>`;
  }).join('');
}
function qcfMancaHint(){
  const q=jocs.quinaCartaManca;
  if(q.roundWon)return 'MOLT BÉ!';
  if(q.phase==='shine')return '';
  return 'QUINA CARTA HI FALTA?';
}
function qcfMancaStageHtml(){
  const q=jocs.quinaCartaManca;
  const observe=qcfMancaObserveRowHtml();
  const pick=qcfMancaPickRowHtml();
  const matInner=`<div class="qcf-manca-rows"><p class="qcf-manca-label qcf-manca-label--obs" aria-hidden="true">SÈRIE</p><div class="f2-cards qcf-cards qcf-cards--row qcf-cards--row6 qcf-manca-row--obs">${observe}</div><p class="qcf-manca-label qcf-manca-label--pick" aria-hidden="true">TRIA</p><div class="f2-cards qcf-cards qcf-cards--row qcf-cards--row3 qcf-manca-row--pick">${pick}</div></div>`;
  const hint=strip(qcfMancaHint());
  const hintHtml=hint?`<p class="qcf-ui-hint" role="status" aria-live="polite">${hint}</p>`:'';
  const wood=q.roundWon?qcfBtnPri('UNA ALTRA?','qcf-manca-another'):'';
  const woodHtml=wood?`<div class="qcf-ui-wood">${wood}</div>`:'';
  const hubHtml=`<div class="qcf-ui-hub">${qcfBtnSec('← HUB CARTES','qcf-hub')}</div>`;
  return `<div class="qcf-mesa-stage qcf-mesa-stage--manca" role="group" aria-label="Quina carta falta"><img class="qcf-mesa-bg" src="${QCF_MESA_BG}" alt="" decoding="async" draggable="false"><div class="qcf-mesa-fx"><div class="qcf-mat qcf-mat--manca">${matInner}</div><div class="qcf-lantern-spot" aria-hidden="true"></div>${hintHtml}${woodHtml}${hubHtml}</div></div>`;
}
function jocsQuinaCartaMancaScene(){
  const q=jocs.quinaCartaManca;
  if(!q.accessSeen)return qcfMancaPrepScene();
  if(!q.slots.length)qcfMancaNewRound();
  return f2Scene('',qcfMancaStageHtml(),'','','biblioteca','f2-scene--qcf f2-scene--qcf-full f2-scene--qcf-manca-full');
}
function qcfMancaRunShine(from){
  const q=jocs.quinaCartaManca;
  if(from>=q.slots.length){
    q.shineAt=-1;
    q.roundWon=true;
    q.phase='won';
    q.blockInput=false;
    render();
    return;
  }
  q.shineAt=from;
  render();
  qcfMancaLater(()=>qcfMancaRunShine(from+1),QCF_MANCA_SHINE_MS);
}
function qcfMancaOnPick(idx){
  const q=jocs.quinaCartaManca;
  if(q.roundWon||q.blockInput||q.phase==='shine')return;
  const symId=q.options[idx];
  if(!symId)return;
  if(symId===q.solution){
    q.blockInput=true;
    q.filled=true;
    q.wrongOpt=null;
    q.phase='shine';
    render();
    qcfMancaLater(()=>qcfMancaRunShine(0),280);
    return;
  }
  q.wrongOpt=idx;
  q.blockInput=true;
  render();
  qcfMancaLater(()=>{
    q.wrongOpt=null;
    q.blockInput=false;
    render();
  },QCF_MANCA_WOBBLE_MS);
}
function qcfMancaBind(){
  app.querySelectorAll('[data-qcf-manca-opt]').forEach(el=>{
    el.addEventListener('click',()=>{
      if(jocs.quinaCartaManca.blockInput)return;
      qcfMancaOnPick(Number(el.dataset.qcfMancaOpt));
    });
  });
}

const bindExtrasManca=bindExtras;
bindExtras=function(){bindExtrasManca();qcfMancaBind()};

Object.assign(SCENES,{jocsQuinaCartaManca:jocsQuinaCartaMancaScene});

const actionManca=action;
action=function(id){
  switch(id){
  case'qcf-manca-open':jocs.quinaCartaManca.accessSeen=false;qcfMancaClearTimers();go('jocsQuinaCartaManca');return;
  case'qcf-manca-prep-begin':jocs.quinaCartaManca.accessSeen=true;qcfMancaNewRound();render();return;
  case'qcf-manca-another':qcfMancaAdvanceRound();render();return;
  }
  if(id==='home'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  if(id==='back'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  return actionManca(id);
};
