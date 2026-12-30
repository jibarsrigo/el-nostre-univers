'use strict';
/* LES CARTES · quatre nivells de tres rondes */
const QCF_SYMBOLS=[
  {id:'estrella',label:'ESTRELLA',face:'imagenes/jocs-cartes/carta-estrella-cara.webp'},
  {id:'luna',label:'LLUNA',face:'imagenes/jocs-cartes/carta-lluna-cara.webp'},
  {id:'flor',label:'FLOR',face:'imagenes/jocs-cartes/carta-flor-cara.webp'},
  {id:'hoja',label:'FULLA',face:'imagenes/jocs-cartes/carta-hoja-cara.webp'},
  {id:'seta',label:'BOLET',face:'imagenes/jocs-cartes/carta-seta-cara.webp'}
];
const QCF_SYM_BY_ID=Object.fromEntries(QCF_SYMBOLS.map(s=>[s.id,s]));
// LES CARTES · tres rondes per nivell. Les estrelles duren fins a recarregar la pàgina.
const lcGames={
 jocsQuinaCarta:{
  title:'LES CARTES ENTREMALIADES', key:'quinaCarta', start:qcfStartRound,
  labels:['4 CARTES · PARELLES','4 CARTES DIFERENTS','5 CARTES · 2 CANVIS','5 CARTES · 3 CANVIS'],
  help:'MIRA BÉ LES CARTES. DESPRÉS, TOCA’N DUES PER INTERCANVIAR-LES.'
 },
 jocsQuinaCartaManca:{
  title:'QUINA CARTA FALTA?', key:'quinaCartaManca', start:n=>qcfMancaStartRound(n),
  labels:['UNA I UNA','CARTES BESSONES','GRUPS DE TRES','GRUPS DE QUATRE'],
  help:'CERCA EL GRUP QUE ES REPETEIX I TRIA LA CARTA QUE HI FALTA.'
 },
 jocsOnDormLluna:{
  title:'ON DORM LA LLUNA?', key:'onDormLluna', start:n=>odllStartRound(n),
  labels:['3 CARTES · TROBA’N 1','4 CARTES · TROBA’N 2','5 CARTES · TROBA’N 3','DESPERTA-LES TOTES'],
  help:'MIRA ON DORM CADA CARTA. DE NIT ET DEMANARÉ QUE LES TROBIS.'
 }
};
function lcMenu(){
 qcfBibClearAllTimers();
 const game=lcGames[state.place];
 if(!game)return;
 const q=jocs[game.key];
 q.accessSeen=true;
 q.phase='levels';
 q.roundWon=false;
 q.stars??=[0,0,0,0];
 render();
}
function lcStars(n){
 return `<span class="lc-stars" aria-label="${n} de 3 estrelles">${[1,2,3].map(i=>`<span aria-hidden="true" class="${i<=n?'lit':''}">★</span>`).join('')}</span>`;
}
function lcChoice(q){
 const game=lcGames[state.place],end=q.phase==='celebrate';
 const finished=q.stars.every(n=>n===3);
 const next=q.stars.findIndex((n,i)=>i>=q.level&&n<3);
 const target=next<0?q.stars.findIndex(n=>n<3):next;
 const level=q.level||1;
 const art=['luna','flor','hoja','estrella'];
 const cards=game.labels.map((label,i)=>`<button class="lc-pick" data-action="lc-start-${i+1}">
 <strong>NIVELL ${i+1}</strong><img alt="" src="${qcfSym(art[i]).face}" draggable="false">
 <span>${label}</span>${lcStars(q.stars[i])}</button>`).join('');
 const done=end?`<div class="lc-end">
  <img alt="" src="imagenes/personatges/personatge-guineu.webp">
  <div><h3>${finished?'HAS SUPERAT TOTS ELS NIVELLS!':`NIVELL ${level} SUPERAT!`}</h3>
  ${lcStars(3)}<p>${q.stars.reduce((a,b)=>a+b,0)} DE 12 ESTRELLES</p></div></div>
  <div class="lc-choices">${qcfBtnSec('NIVELLS','lc-menu')}${qcfBtnPri(finished?'TORNA A JUGAR':'NIVELL '+(target+1)+' ➜','lc-start-'+(finished?1:target+1))}</div>`:'';
 return `<div class="f2-scene univers-vidre-hub lc-scene" style="${universVidreSceneBg('biblioteca')}">
  <div class="f2-window univers-vidre-panel">${universVidreCloseBtn('qcf-hub')}${universVidreHeading(game.title)}
  ${end?done:`<p class="lc-invite">TRIA UN NIVELL</p><div class="lc-grid">${cards}</div>${universNavGuide(game.help)}`}
  </div></div>`;
}
function lcRound(q,level,round){
 qcfBibClearAllTimers();
 q.level=level;q.turn=round;q.clue=false;
 lcGames[state.place].start((level-1)*3+round);
 render();
}
function lcWin(q){
 q.stars[q.level-1]=Math.max(q.turn,q.stars[q.level-1]);
}
function lcNext(q){
 return qcfBtnPri(q.turn===3?'VEURE LES ESTRELLES':'SEGÜENT RONDA','lc-next');
}
function lcBar(q){
 const n=q.turn-(q.roundWon?0:1);
 return `<div class="lc-score${q.roundWon?' lc-earned':''}"><span>NIVELL ${q.level} · RONDA ${q.turn}/3</span>${lcStars(n)}</div>
 <div class="qcf-ui-hub">${qcfBtnSec('NIVELLS','lc-menu')}</div>`;
}
function lcAction(id){
 const game=lcGames[state.place];
 if(!game)return;
 const q=jocs[game.key];
 if(id==='lc-menu')return lcMenu();
 if(/^lc-start-[1-4]$/.test(id)&&['levels','celebrate'].includes(q.phase))return lcRound(q,Number(id.slice(-1)),1);
 if(id==='lc-next'&&q.roundWon&&q.phase==='won'){
  if(q.turn<3)return lcRound(q,q.level,q.turn+1);
  q.phase='celebrate';render();return;
 }
 if(id!=='lc-clue'||q.blockInput||q.roundWon)return;
 if(game.key==='quinaCartaManca'&&q.phase==='play'){q.clue=!q.clue;render()}
 if(game.key==='onDormLluna'&&q.phase==='seek'){
  q.blockInput=true;q.peekSlot=q.deal.indexOf(odllCurrentGoal());render();
  odllLater(()=>{q.blockInput=false;q.peekSlot=null;render()},1450);
 }
}

function qcfRoundCfg(n){
 const level=Math.ceil(n/3),i=(n-1)%3;
 const syms=qcfMancaShuffle(QCF_SYMBOLS.map(s=>s.id));
 const templates=[
  [[0,1,0,1],[0,0,1,1],[0,1,1,0]],
  Array(3).fill([0,1,2,3]),
  Array(3).fill([0,1,2,3,4]),
  Array(3).fill([0,1,2,3,4])
 ];
 const model=templates[level-1][i].map(j=>syms[j]);
 // Intercanvis disjunts al nivell 3, i un cicle de tres més una parella al 4.
 const positions=qcfMancaShuffle(model.map((_,i)=>i));
 const [a,b,c,d,e]=positions;
 const other=positions.find(k=>model[k]!==model[a]);
 const hidden=level<=2?[[a,other]]:level===3?[[a,b],[c,d]]:[[a,b],[b,c],[d,e]];
 return {model,hidden};
}
const QCF_ANIM_MS=440;
const QCF_GAME_TITLE='EN PROVA · LES CARTES ENTREMALIADES';
const QCF_MESA_BG='imagenes/jocs-cartes/jocs-cartes-mesa-fons.webp';
const QCF_DEMO_IMG='imagenes/jocs-cartes/cartes-entremaliades-partida-post-comencar-1024.webp';

if(!jocs.quinaCarta){
  jocs.quinaCarta={
    accessSeen:false,phase:'observe',ordreInicial:[],ordreActual:[],ordreDesordenat:[],
    selected:null,peeking:false,roundWon:false,
    blockInput:false,timers:[],lanternBlackout:false,lanternReward:false,swapFlash:null,
    roundNum:1
  };
}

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
  q.swaps=cfg.hidden;
  q.phase='observe';
  q.roundWon=false;
  q.selected=null;
  q.peeking=false;

  q.lanternReward=false;
  q.ordreInicial=[...cfg.model];
  q.ordreActual=[...cfg.model];
  q.ordreDesordenat=[];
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
  return `<div class="dif-ready dif-ready--entremaliades-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="visually-hidden">${head}</p>${qcfPrepDemoHtml()}${qcfGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}

function qcfHubThumbHtml(){
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--qcf" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--qcf" src="${QCF_DEMO_IMG}" alt="" decoding="async" draggable="false"></span>`;
}
function quinaCartaHubScene(){
  const mancaThumb=typeof qcfMancaHubThumbHtml==='function'?qcfMancaHubThumbHtml():'';
  const odllThumb=typeof odllHubThumbHtml==='function'?odllHubThumbHtml():'';
  const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('qcf-open','LES CARTES ENTREMALIADES',qcfHubThumbHtml())}${jocsLupaCard('qcf-manca-open','QUINA CARTA FALTA?',mancaThumb)}${jocsLupaCard('odll-open','ON DORM LA LLUNA?',odllThumb)}${jocsLupaCard('darrera-open','LA DARRERA CARTA',darreraThumbHtml())}</div>`;
  return f2Scene('LES CARTES',menu,'<p>TRIA UNA AVENTURA!</p>','','biblioteca','jocs-lupa qcf-hub');
}

function qcfPrepScene(){
  return universVidrePrepScene('LES CARTES ENTREMALIADES',qcfPrepReadyHtml(),'biblioteca','f2-scene--qcf-prep');
}

function qcfHintLine(){
  const q=jocs.quinaCarta;
  if(q.roundWon)return 'MOLT BÉ! HAS ENDREÇAT LES CARTES!';
  if(q.peeking)return 'AIXÍ ESTAVEN ABANS QUE S’APAGÉS EL FANAL.';
  if(q.phase==='blackout')return 'EL FANAL S’APAGA UN MOMENT...';
  if(q.phase==='play'){
    if(q.selected!=null)return 'ARA TOCA LA SEGONA CARTA.';
    const count=q.ordreActual.filter((v,i)=>v!==q.ordreInicial[i]).length;
    return count+' CARTES FORA DE LLOC. TOCA’N DUES!';
  }
  if(q.phase==='observe')return 'MIRA BÉ L’ORDRE DE LES CARTES';
  return '';
}

function qcfWoodActionsHtml(){
  const q=jocs.quinaCarta;
  if(q.blockInput&&!q.roundWon)return '';
  if(q.roundWon)return lcNext(q);
  if(q.phase==='observe')return qcfBtnPri('JA HO TENC!','qcf-ready');
  if(q.phase==='play')return q.peeking?qcfBtnSec('CONTINUAR','qcf-peek'):qcfBtnSec('MIRA L’ORDRE','qcf-peek');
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
  const rowCls=['f2-cards','qcf-cards','qcf-cards--row','qcf-entremaliades',n===5?'qcf-cards--row5':''].filter(Boolean).join(' ');
  const matCls=['qcf-mat',q.peeking?'qcf-mat--peek':''].filter(Boolean).join(' ');
  const hint=strip(qcfHintLine());
  const hintHtml=hint?`<p class="qcf-ui-hint" role="status" aria-live="polite">${hint}</p>`:'';
  const wood=qcfWoodActionsHtml();
  const woodHtml=wood?`<div class="qcf-ui-wood">${wood}</div>`:'';
  const hubHtml=lcBar(q);
  return `<div class="${stageCls}" role="group" aria-label="Taula de cartes"><img class="qcf-mesa-bg" src="${QCF_MESA_BG}" alt="" decoding="async" draggable="false"><div class="qcf-mesa-fx"><div class="${matCls}"><div class="${rowCls}">${cards}</div></div><div class="qcf-lantern-spot" aria-hidden="true"></div>${hintHtml}${woodHtml}${hubHtml}</div></div>`;
}

function jocsQuinaCartaScene(){
  const q=jocs.quinaCarta;
  if(!q.accessSeen)return qcfPrepScene();
  if(q.phase==='levels'||q.phase==='celebrate')return lcChoice(q);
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
    q.ordreDesordenat=qcfApplyHidden(q.ordreInicial,q.swaps);
    q.ordreActual=[...q.ordreDesordenat];
    q.lanternBlackout=false;
    q.phase='play';
    q.selected=null;

    q.peeking=false;
    q.blockInput=false;
    render();
  },950);
}

// Només Les cartes entremaliades. Conservam la taula i les cares ja carregades.
function qcfPaintTurn(){
  const q=jocs.quinaCarta;
  const row=app.querySelector('.qcf-entremaliades');
  const cards=row&&Array.from(row.children);
  const stage=row?.closest('.qcf-mesa-stage');
  const hint=stage?.querySelector('.qcf-ui-hint');
  const wood=stage?.querySelector('.qcf-ui-wood');
  if(!hint||!wood||cards.length!==q.ordreActual.length)return render();
  const pair=q.swapFlash;
  if(pair){
    const [a,b]=pair,lo=Math.min(a,b),hi=Math.max(a,b);
    const after=cards[hi].nextSibling;
    row.insertBefore(cards[hi],cards[lo]);
    row.insertBefore(cards[lo],after);
    for(const i of pair){
      const el=cards[i];
      el.dataset.qcfCami=i===a?'alt':'baix';
      el.style.setProperty('--passos',2*i-a-b);
      el.classList.add('qcf-card--flash');
      el.classList.toggle('qcf-short',hi-lo===1);
    }
  }
  cards.forEach((el,i)=>{
    const picked=i===q.selected;
    el.classList.toggle('qcf-card--picked',picked);
    el.setAttribute('aria-pressed',String(picked));
    if(pair){
      el.disabled=true;
      el.removeAttribute('data-qcf-slot');
    }else if(el.disabled){
      el.disabled=false;
      el.dataset.qcfSlot=i;
      el.classList.remove('qcf-card--flash','qcf-short');
      delete el.dataset.qcfCami;
      el.style.removeProperty('--passos');
    }
  });
  stage.classList.toggle('qcf-in-flight',!!pair);
  hint.textContent=qcfHintLine();
}

function qcfOnSlotTap(slot){
  const q=jocs.quinaCarta;
  if(q.phase!=='play'||q.blockInput||q.peeking||q.roundWon)return;
  const idx=Number(slot);
  if(!Number.isInteger(idx)||idx<0||idx>=q.ordreActual.length)return;
  if(q.selected==null){q.selected=idx;qcfPaintTurn();return}
  if(q.selected===idx){q.selected=null;qcfPaintTurn();return}
  const a=q.selected,b=idx;
  const trial=qcfSwapOrder(q.ordreActual,a,b);
  if(qcfOrdersEqual(trial,q.ordreInicial)){
    q.blockInput=true;
    q.swapFlash=[a,b];
    q.ordreActual=trial;
    q.selected=null;
    qcfPaintTurn();
    qcfLater(()=>{
      q.swapFlash=null;
      q.roundWon=true;lcWin(q);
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
  qcfPaintTurn();
  qcfLater(()=>{
    q.swapFlash=null;

    q.blockInput=false;
    qcfPaintTurn();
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

// Quart joc de cartes. La partida és independent i les estrelles són de sessió, com a la resta de Les Cartes.
const darreraSessionStars=[0,0,0,0];
function darreraThumbHtml(){
 return '<span class="jocs-lupa-card-thumb" aria-hidden="true"><img class="jocs-lupa-card-bg" src="imagenes/jocs-cartes/darrera-carta-prep.webp" alt="" draggable="false"></span>';
}
function darreraCartaScene(){
 return '<div class="darrera-host"><iframe data-darrera-frame title="LA DARRERA CARTA" src="jocs-cartes/darrera/index.html?v=darrera01"></iframe><button type="button" class="pill icon univers-nav-close darrera-fallback" data-action="qcf-hub" aria-label="Tancar">×</button></div>';
}
window.addEventListener('message',e=>{
 if(state.place!=='jocsDarreraCarta'||e.origin!==location.origin)return;
 const frame=app.querySelector('[data-darrera-frame]');
 if(!frame||e.source!==frame.contentWindow||!e.data||typeof e.data!=='object')return;
 if(e.data.type==='nostre:darrera:ready:v1'){
  frame.contentWindow.postMessage({type:'nostre:darrera:stars:v1',stars:[...darreraSessionStars]},location.origin);
  const close=app.querySelector('.darrera-fallback');if(close)close.hidden=true;
 }else if(e.data.type==='nostre:darrera:exit:v1'){
  qcfBibClearAllTimers();leaveTo('quinaCartaHub');
 }else if(e.data.type==='nostre:darrera:stars:v1'){
  const stars=e.data.stars;
  if(Array.isArray(stars)&&stars.length===4&&stars.every(n=>Number.isInteger(n)&&n>=0&&n<=3))stars.forEach((n,i)=>darreraSessionStars[i]=Math.max(n,darreraSessionStars[i]));
 }
});
Object.assign(SCENES,{quinaCartaHub:quinaCartaHubScene,jocsQuinaCarta:jocsQuinaCartaScene,jocsDarreraCarta:darreraCartaScene});

const actionQcf=action;
action=function(id){
  if(typeof id==='string'&&id.startsWith('lc-'))return lcAction(id);
  switch(id){
  case'darrera-open':qcfBibClearAllTimers();go('jocsDarreraCarta');return;
  case'qcf-open':jocs.quinaCarta.accessSeen=false;qcfClearTimers();go('jocsQuinaCarta');return;
  case'qcf-prep-begin':lcMenu();return;
  case'qcf-letter':go('letter');return;
  case'qcf-ready':qcfOnReady();return;
  case'qcf-peek':qcfTogglePeek();return;
  case'qcf-hub':qcfBibClearAllTimers();leaveTo('quinaCartaHub');return;
  }
  if(id==='back'&&['jocsQuinaCarta','quinaCartaHub','jocsQuinaCartaManca','jocsOnDormLluna'].includes(state.place))qcfBibClearAllTimers();
  return actionQcf(id);
};