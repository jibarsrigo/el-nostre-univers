'use strict';
/* EN PROVA · QUINA CARTA FALTA? — 12 seqüències (biblioteca) */
// Cada fila indica el patró i la posició del buit. Les figures varien a cada partida.
const QCF_MANCA_ROUNDS=[
 ['010101',5],['010101',2],['010101',0],
 ['001122',5],['001122',2],['001122',1],
 ['001001',4],['011011',1],['012012',3],
 ['01210121',6],['01020102',1],['01220122',4]
];
const QCF_MANCA_DEMO_IMG='imagenes/jocs-cartes/quina-carta-falta-prep-r1.webp';
const QCF_MANCA_SHINE_MS=155;
const QCF_MANCA_WOBBLE_MS=420;

if(!jocs.quinaCartaManca){
  jocs.quinaCartaManca={
    accessSeen:false,roundNum:1,roundWon:false,blockInput:false,timers:[],
    slots:[],gap:0,options:[],solution:'',
    filled:false,shineAt:-1,wrongOpt:null,phase:'play',
    similar:0
  };
}

function qcfMancaRoundCfg(n){
 const [pattern,gap]=QCF_MANCA_ROUNDS[n-1];
 const symbols=qcfMancaShuffle(QCF_SYMBOLS.map(s=>s.id));
 const slots=[...pattern].map(x=>symbols[Number(x)]);
 const solution=slots[gap];
 slots[gap]=null;
 const twin=n<=9?3:4;
 const similar=n<=6?slots.indexOf(solution):(gap+twin)%slots.length;
 const options=qcfMancaShuffle(symbols.slice(0,n<=3?2:n<=9?3:4));
 return {slots,solution,options,gap,similar};
}
function qcfMancaShuffle(arr){
  const a=[...arr];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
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
  q.gap=cfg.gap;q.similar=cfg.similar;
  q.options=[...cfg.options];
  q.solution=cfg.solution;
}
function qcfMancaHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--qcf-manca" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--qcf" src="${QCF_MANCA_DEMO_IMG}" alt="" decoding="async" draggable="false"></span>`;
}
function qcfMancaPrepHtml(){
  const titleId='qcf-manca-prep-title';
  const primary=qcfBtnPri('COMENÇAR','qcf-manca-prep-begin');
  return `<div class="dif-ready dif-ready--entremaliades-entry dif-ready--manca-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="visually-hidden">QUINA CARTA FALTA?</p><div class="qcf-prep-demo-wrap" aria-hidden="true"><img class="qcf-prep-demo-img" src="${QCF_MANCA_DEMO_IMG}" alt="" decoding="async" draggable="false"></div>${qcfGuideHtml('MIRA LA SÈRIE. QUINA CARTA HI FALTA?')}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}
function qcfMancaPrepScene(){
  return universVidrePrepScene('QUINA CARTA FALTA?',qcfMancaPrepHtml(),'biblioteca','f2-scene--qcf-prep f2-scene--qcf-manca-prep');
}
function qcfMancaObserveRowHtml(){
  const q=jocs.quinaCartaManca;
  let out='';
  for(let i=0;i<q.slots.length;i++){
    const shine=q.clue&&i===q.similar&&!q.filled?' lc-lit':q.shineAt===i?' qcf-card--manca-shine':'';
    if(i===q.gap&&!q.filled){
      out+=`<div class="f2-card qcf-card qcf-card--gap revealed${shine}" data-manca-obs="${i}"><span class="qcf-manca-gap" aria-label="Falta una carta">?</span></div>`;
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
  return q.clue?'CERCA LA CARTA QUE BRILLA!':q.wrongOpt!=null?'TORNA A MIRAR LA SÈRIE!':'QUINA CARTA HI FALTA?';
}
function qcfMancaStageHtml(){
  const q=jocs.quinaCartaManca;
  const observe=qcfMancaObserveRowHtml();
  const pick=qcfMancaPickRowHtml();
  const matInner=`<div class="qcf-manca-rows" style="--slots:${q.slots.length};--opts:${q.options.length}"><p class="qcf-manca-label qcf-manca-label--obs" aria-hidden="true">SÈRIE</p><div class="f2-cards qcf-cards qcf-cards--row qcf-cards--row6 qcf-manca-row--obs">${observe}</div><p class="qcf-manca-label qcf-manca-label--pick" aria-hidden="true">TRIA</p><div class="f2-cards qcf-cards qcf-cards--row qcf-cards--row3 qcf-manca-row--pick">${pick}</div></div>`;
  const hint=strip(qcfMancaHint());
  const hintHtml=hint?`<p class="qcf-ui-hint" role="status" aria-live="polite">${hint}</p>`:'';
  const wood=q.roundWon?lcNext(q):q.phase==='play'?qcfBtnSec(q.clue?'AMAGA LA PISTA':'UNA PISTA','lc-clue'):'';
  const woodHtml=wood?`<div class="qcf-ui-wood">${wood}</div>`:'';
  const hubHtml=lcBar(q);
  return `<div class="qcf-mesa-stage qcf-mesa-stage--manca" role="group" aria-label="Quina carta falta"><img class="qcf-mesa-bg" src="${QCF_MESA_BG}" alt="" decoding="async" draggable="false"><div class="qcf-mesa-fx"><div class="qcf-mat qcf-mat--manca">${matInner}</div><div class="qcf-lantern-spot" aria-hidden="true"></div>${hintHtml}${woodHtml}${hubHtml}</div></div>`;
}
function jocsQuinaCartaMancaScene(){
  const q=jocs.quinaCartaManca;
  if(!q.accessSeen)return qcfMancaPrepScene();
  if(q.phase==='levels'||q.phase==='celebrate')return lcChoice(q);
  return f2Scene('',qcfMancaStageHtml(),'','','biblioteca','f2-scene--qcf f2-scene--qcf-full f2-scene--qcf-manca-full');
}
function qcfMancaRunShine(from){
  const q=jocs.quinaCartaManca;
  if(from>=q.slots.length){
    q.shineAt=-1;
    q.roundWon=true;lcWin(q);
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
  case'qcf-manca-prep-begin':lcMenu();return;
  }
  if(id==='home'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  if(id==='back'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place)&&typeof qcfBibClearAllTimers==='function')qcfBibClearAllTimers();
  return actionManca(id);
};
