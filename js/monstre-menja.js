'use strict';
/* EL MONSTRE QUE MENJA LLIBRES — Dona menjar (variant 1) */
const MONSTRE_MENJA_URL='data/monstre-menja.json';
const MONSTER_HUB_SS_KEY='nostre-monster-hub-v1';
const MONSTRE_SS_KEY='nostre-monstre-menja-session-v1';
const MM_LEVEL_NAMES=['EXPLORADORA','AVENTURERA','INVESTIGADORA','MESTRA DE LA MÀGIA'];
const MM_REACT_MS=2600;
const MM_CHEW_MS=700;
let mmReactTimer=null,mmDrag=null;

function mmHubUnlocked(){
  try{return sessionStorage.getItem(MONSTER_HUB_SS_KEY)==='1'}catch{return false}
}
function mmHubUnlock(){try{sessionStorage.setItem(MONSTER_HUB_SS_KEY,'1')}catch{}}

if(!jocs.monstreMenja){
  jocs.monstreMenja={
    data:null,load:null,phase:'pickLevel',playingLevel:0,roundIndex:0,stars:0,encerts:0,
    demanda:null,slotIds:[],revealed:{},pistaUsed:false,posture:'famolenc',reactionText:'',
    reactionBusy:false,blockInput:false,accessories:[],moviment:'',sessionId:null,
    context:{mode:'lliure'},usedDemandes:[],missionVictoryRecorded:false,levelVictoryRecorded:false
  };
}

function mmCfg(){return jocs.monstreMenja.data||{}}
function mmPoolMap(){const m={};(mmCfg().pool?.entrades||[]).forEach(e=>{m[e.id]=e});return m}
function mmPlayingLevel(){return Math.max(0,Math.min(3,Number.isInteger(jocs.monstreMenja.playingLevel)?jocs.monstreMenja.playingLevel:0))}
function mmOptCount(){return mmCfg().opcionsPerNivell?.[String(mmPlayingLevel()+1)]||3}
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
  const mm=jocs.monstreMenja;
  if(mm.data)return cb();
  if(mm.load){mm.load.then(cb);return}
  mm.load=fetch(MONSTRE_MENJA_URL).then(r=>r.json()).then(d=>{mm.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR EL MONSTRET');cb()});
}

function mmDemandesNivell(niv){
  return (mmCfg().demandes||[]).filter(d=>d.nivell===niv);
}
function mmPickDemanda(){
  const lvl=mmPlayingLevel()+1,pool=mmDemandesNivell(lvl),used=jocs.monstreMenja.usedDemandes;
  let cand=pool.filter(d=>!used.includes(d.id));
  if(!cand.length){jocs.monstreMenja.usedDemandes=[];cand=pool.slice()}
  if(!cand.length)return null;
  const pick=cand[Math.floor(Math.random()*cand.length)];
  jocs.monstreMenja.usedDemandes.push(pick.id);
  return pick;
}

function mmClearReactTimer(){if(mmReactTimer){clearTimeout(mmReactTimer);mmReactTimer=null}}

function mmSetupRound(){
  const mm=jocs.monstreMenja;
  mmClearReactTimer();
  const d=mmPickDemanda()||mmDemandesNivell(mmPlayingLevel()+1)[0];
  if(!d)return false;
  mm.demanda=d;
  mm.slotIds=d.opcions.slice();
  mm.revealed={};
  mm.pistaUsed=false;
  mm.posture='famolenc';
  mm.reactionText='';
  mm.reactionBusy=false;
  mm.blockInput=false;
  mm.accessories=[];
  mm.moviment='';
  mm.phase='playing';
  return true;
}

function mmStartLevel(idx,sessionIdOpt){
  mmClearReactTimer();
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
  return mmSetupRound();
}

function mmStartMission(opts){
  const o=opts||{};
  jocs.monstreMenja.context={mode:'missio',missioId:o.missioId||null,returnPlace:o.returnPlace||'granAventura',objectiuEncerts:o.objectiuEncerts??4};
  jocs.monstreMenja.encerts=0;
  jocs.monstreMenja.sessionId=o.sessionId||mmSessionIdNew();
  jocs.monstreMenja.missionVictoryRecorded=false;
  mmStartLevel(0,o.sessionId);
}

function mmPostureSrc(name){
  const p=mmCfg().postures||{};
  return strip(p[name]||p.famolenc||'imagenes/jocs-monstre/monstret-famolenc.webp');
}

function mmStarsRoundHtml(){
  const n=Math.min(3,jocs.monstreMenja.stars);
  return [0,1,2].map(i=>`<span class="ombres-star ${i<n?'ombres-star--on':''}" aria-hidden="true">${JOCS_SESSION_STAR_SVG}</span>`).join('');
}
function mmStarsSessionHtml(lit){
  return typeof jocsSessionLevelStarsHtml==='function'?jocsSessionLevelStarsHtml(lit,false):'';
}

function mmDecorHtml(){
  const decor=mmCfg().decorAnimable||[];
  return decor.map(d=>`<img class="monstre-menja-dec monstre-menja-dec--${strip(d.anim||'none')}" src="${strip(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;" draggable="false">`).join('');
}

function mmAccessoryHtml(a){
  const mode=strip(a.mode||'overlay');
  const x=a.ancoratgePct?.x??50,y=a.ancoratgePct?.y??50;
  const cls=mode==='al-costat'?'monstre-menja-acc monstre-menja-acc--costat':'monstre-menja-acc monstre-menja-acc--overlay';
  const extra=mode==='volant'?' monstre-menja-acc--volant':mode==='particules'?' monstre-menja-acc--particules':'';
  return `<img class="${cls}${extra}" src="${strip(a.fitxer)}" alt="" style="left:${x}%;top:${y}%;" draggable="false">`;
}

function mmFigureHtml(){
  const mm=jocs.monstreMenja,dz=mmCfg().dropZone||{};
  const postures=['famolenc','menjant','content','sorpres','fastic'];
  const layers=postures.map(p=>`<img class="monstre-menja-posture ${p===mm.posture?'is-on':''}" data-mm-posture="${p}" src="${mmPostureSrc(p)}" alt="" draggable="false">`).join('');
  const acc=(mm.accessories||[]).map(mmAccessoryHtml).join('');
  const mov=mm.moviment?` monstre-menja-figure--${strip(mm.moviment)}`:'';
  return `<div class="monstre-menja-figure-wrap"><div class="monstre-menja-figure${mov}" data-mm-figure><div class="monstre-menja-postures">${layers}</div>${acc}<div class="monstre-menja-drop" data-mm-drop style="left:${dz.xPct||48}%;top:${dz.yPct||38}%;width:${dz.wPct||18}%;height:${dz.hPct||12}%;" aria-hidden="true"></div></div></div>`;
}

function mmCardImgBlurClass(){
  const pl=mmPlayingLevel();
  if(pl<=0)return'';
  const byPl=['','monstre-menja-card-img--blur-2','monstre-menja-card-img--blur-3','monstre-menja-card-img--blur-4'];
  return byPl[pl]||'';
}
function mmCardHtml(id,idx){
  const mm=jocs.monstreMenja;
  const ent=mmPoolMap()[id],word=strip(ent?.paraula||id.toUpperCase()),rev=mm.revealed[id];
  const d=mm.demanda;
  let imgCls='monstre-menja-card-img';
  const blurCls=mmCardImgBlurClass();
  if(blurCls)imgCls+=` ${blurCls}`;
  if(rev&&d&&id===d.correcte)imgCls+=' monstre-menja-card-img--sharp';
  const img=ent?.img?`<img class="${imgCls}" src="${strip(ent.img)}" alt="" draggable="false">`:'';
  return `<button type="button" class="monstre-menja-card ${rev?'monstre-menja-card--revealed':''}" data-mm-card="${strip(id)}" data-mm-slot="${idx}" ${mm.blockInput?'disabled':''}><span class="monstre-menja-card-word">${word}</span>${img}</button>`;
}

function mmCardsHtml(){
  const ids=jocs.monstreMenja.slotIds,n=ids.length;
  return `<div class="monstre-menja-cards monstre-menja-cards--n${n}" data-mm-cards>${ids.map((id,i)=>mmCardHtml(id,i)).join('')}</div>`;
}

function mmBubbleHtml(){
  const d=jocs.monstreMenja.demanda;
  if(!d)return'';
  const pista=jocs.monstreMenja.pistaUsed?`<p class="monstre-menja-pista" role="note">${strip(d.pista||'')}</p>`:'';
  return `<div class="monstre-menja-bubble" role="status" aria-live="polite"><p class="monstre-menja-demand">${strip(d.text)}</p>${pista}</div>`;
}

function mmReactionHtml(){
  const t=strip(jocs.monstreMenja.reactionText);
  if(!t)return'';
  return `<div class="monstre-menja-reaction" role="status"><p>${t}</p></div>`;
}

function mmHudHtml(){
  const mm=jocs.monstreMenja,inGa=mmGaActive();
  const stars=inGa?`<span class="monstre-menja-ga-encerts">ENCERTS: ${mm.encerts} / ${mm.context?.objectiuEncerts||4}</span>`:`<div class="monstre-menja-stars" aria-label="Ronda">${mmStarsRoundHtml()}</div>`;
  const pistaBtn=!mm.pistaUsed&&mm.phase==='playing'&&!mm.blockInput?`<button type="button" class="f2-btn monstre-menja-pista-btn" data-action="mm-pista">UNA PISTA</button>`:'';
  return `<div class="monstre-menja-hud">${stars}${pistaBtn}</div>`;
}

function mmStageHtml(){
  const bg=strip(mmCfg().escenari?.fons||'imagenes/jocs-monstre/monstret-escenari-fons.webp');
  return `<div class="monstre-menja-stage" data-mm-stage style="--mm-bg:url('${bg}')">${mmDecorHtml()}${mmFigureHtml()}${mmBubbleHtml()}${mmCardsHtml()}${mmReactionHtml()}${mmHudHtml()}</div>`;
}

function mmPickLevelHtml(){
  mmEnsureSession();
  const max=f2.monstreSession?.levelUnlocked??0;
  let btns='';
  for(let i=0;i<=max;i++)btns+=ombresLevelBtn(`NIVELL ${i+1} · ${MM_LEVEL_NAMES[i]}`,`mm-play-level-${i}`,i===0&&!max?'primary':'secondary');
  const sessionStars=mmStarsSessionHtml(Math.min(4,(f2.monstreSession?.levelsCompleted||[]).length));
  return `<div class="dif-ready monstre-menja-pick" role="region"><div class="dif-ready-card"><p class="dif-ready-game">EL MONSTRE QUE MENJA LLIBRES</p><p class="dif-ready-title">DONA MENJAR AL MONSTRET!</p><div class="monstre-menja-session-stars" aria-label="Nivells completats">${sessionStars}</div><div class="dif-ready-btns ombres-level-btns"><div class="ombres-level-btns-primary"><div class="ombres-level-pick">${btns}</div></div></div></div></div>`;
}

function mmLevelDoneHtml(){
  const lvl=mmPlayingLevel();
  const stars=mmStarsSessionHtml(lvl+1);
  const head=lvl===3?'HAS SUPERAT TOTS ELS NIVELLS!':`NIVELL ${lvl+1} SUPERAT!`;
  const primary=ombresLevelBtn(lvl<3?`SEGÜENT NIVELL`:'NOVA AVENTURA',lvl<3?'mm-next-after-level':'mm-nova-aventura','primary');
  const sec=ombresLevelBtn('TORNA A JUGAR',`mm-play-level-${lvl}`,'secondary')+ombresLevelBtn('MENÚ MONSTRET','monster-hub-go','secondary');
  return `<div class="dif-done monstre-menja-done dif-done--round" role="region"><div class="dif-done-card dif-done-card--round"><p class="dif-done-headline">${head}</p><div class="dif-done-stars">${stars}</div><div class="ombres-level-btns dif-done-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div></div></div>`;
}

function mmGaVictoryHtml(){
  return typeof gaMissioVictoryHtml==='function'?`<div class="monstre-menja-done monstre-menja-done--ga">${gaMissioVictoryHtml('EL MONSTRET TÉ LA PANXA CONTENTA!')}</div>`:'';
}

function mmF2Wrap(stage,actions,prep){
  const prepCls=prep?' f2-scene--monstre-menja-prep':'';
  const title=mmGaActive()?'MONSTRET · LA GRAN AVENTURA':'EL MONSTRE QUE MENJA LLIBRES';
  return `<div class="f2-scene f2-scene--monstre-menja${prepCls}" style="background:#0a0614">${topbar(state.place)}<div class="f2-window f2-window--monstre-menja"><h2 class="monstre-menja-title">${title}</h2><div class="f2-illustrated f2-illustrated--monstre-menja">${stage}</div><div class="f2-actions f2-actions--monstre-menja">${actions}</div></div></div>`;
}

function monsterHubScene(){
  const art=art2('personatges/personatge-monstret.webp','El monstret de la biblioteca','f2-character');
  const body=`<div class="monstre-menja-hub"><div class="monstre-menja-hub-art">${art}</div><div class="monstre-menja-hub-btns"><button type="button" class="f2-btn f2-btn--cartes-primary" data-action="mm-open-joc">DONA MENJAR AL MONSTRET</button><button type="button" class="f2-btn" data-action="monster-open-story">LA HISTÒRIA DEL LLIBRE MOSSEGAT</button></div></div>`;
  return f2Scene('LLIBRES MOSSEGATS',body,'<p>EL MONSTRET TÉ FAM DE PARAULES!</p>',f2btn('← BIBLIOTECA','monster-hub-library'),'biblioteca','f2-monster-hub');
}

function jocsMonstreMenjaScene(){
  const mm=jocs.monstreMenja;
  if(!mm.data){ensureMonstreMenja(()=>{if(state.place==='jocsMonstreMenja')render()});return mmF2Wrap('<p class="conte-wait">CARREGANT...</p>',f2back(),true)}
  mmEnsureSession();
  const ph=mm.phase;
  let stage='',actions='',prep=ph==='pickLevel';
  if(ph==='pickLevel'){stage=mmPickLevelHtml();actions=prepTorreBtn?prepTorreBtn('monster-hub-go'):f2back()}
  else if(ph==='levelDone'){stage=mmLevelDoneHtml();actions=''}
  else if(ph==='gaVictory'){stage=mmGaVictoryHtml();actions=''}
  else stage=mmStageHtml();
  if(ph==='playing'&&!mmGaActive())actions=f2btn('← MENÚ MONSTRET','monster-hub-go');
  else if(ph==='playing'&&mmGaActive())actions=typeof ombresLevelBtn==='function'?ombresLevelBtn('TORNA A L\'AVENTURA','ga-return-hub','secondary'):'';
  return mmF2Wrap(stage,actions,prep||ph==='levelDone'||ph==='gaVictory');
}

function mmInDropZone(clientX,clientY){
  const el=app.querySelector('[data-mm-drop]');
  if(!el)return false;
  const r=el.getBoundingClientRect();
  const cx=r.left+r.width/2,cy=r.top+r.height/2,rx=r.width/2,ry=r.height/2;
  const nx=(clientX-cx)/rx,ny=(clientY-cy)/ry;
  return nx*nx+ny*ny<=1.05;
}

function mmReactionFor(wordId,ok){
  const rx=mmCfg().reaccionsPerParaula?.[wordId];
  const branch=rx?.[ok?'encert':'error']||rx?.encert||mmCfg().reaccionsGlobal?.fallback;
  return branch||{postura:'sorpres',text:'QUINA PARAULA MÉS CURIOSA!',accessoris:[],movimentProposat:'cap'};
}

function mmAfterReaction(ok){
  const mm=jocs.monstreMenja;
  mm.blockInput=false;
  mm.reactionBusy=false;
  if(mmGaActive()){
    if(ok&&mm.encerts>=(mm.context?.objectiuEncerts||4)){
      if(!mm.missionVictoryRecorded){
        mm.missionVictoryRecorded=true;
        const sid=mm.sessionId;
        if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,mode:'missio',missioId:mm.context?.missioId||null,nivell:0});
      }
      mm.phase='gaVictory';
      render();
      return;
    }
    if(ok)mmSetupRound();
    else mm.phase='playing';
    render();
    return;
  }
  if(ok){
    mm.stars++;
    mm.roundIndex++;
    if(mm.stars>=3){
      if(!mm.levelVictoryRecorded){
        mm.levelVictoryRecorded=true;
        mmApplyLevelUnlock(mmPlayingLevel());
        const sid=mm.sessionId;
        if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,nivell:mmPlayingLevel(),mode:'lliure'});
      }
      mm.phase='levelDone';
    }else mmSetupRound();
  }else mm.phase='playing';
  render();
}

function mmConfirmChoice(wordId){
  const mm=jocs.monstreMenja;
  if(mm.blockInput||mm.phase!=='playing'||!mm.demanda)return;
  mm.blockInput=true;
  mm.posture='menjant';
  mm.revealed[wordId]=true;
  render();
  const ok=wordId===mm.demanda.correcte;
  setTimeout(()=>{
    const react=mmReactionFor(wordId,ok);
    mm.posture=strip(react.postura||'content');
    mm.reactionText=strip(react.text||'');
    mm.accessories=Array.isArray(react.accessoris)?react.accessoris:[];
    mm.moviment=strip(react.movimentProposat||'');
    mm.reactionBusy=true;
    if(ok){mm.encerts++;if(!mmGaActive()){}}
    render();
    mmClearReactTimer();
    mmReactTimer=setTimeout(()=>mmAfterReaction(ok),MM_REACT_MS);
  },MM_CHEW_MS);
}

function mmBind(){
  const stage=app.querySelector('[data-mm-stage]');
  if(!stage||stage.dataset.mmBound)return;
  stage.dataset.mmBound='1';
  const onChoose=id=>{if(jocs.monstreMenja.blockInput)return;mmConfirmChoice(id)};
  stage.querySelectorAll('[data-mm-card]').forEach(btn=>{
    btn.addEventListener('click',()=>onChoose(btn.getAttribute('data-mm-card')));
    btn.addEventListener('pointerdown',e=>{
      if(e.button!==0&&e.pointerType==='mouse')return;
      if(jocs.monstreMenja.blockInput)return;
      mmDrag={id:btn.getAttribute('data-mm-card'),x:e.clientX,y:e.clientY,el:btn};
      btn.setPointerCapture(e.pointerId);
    });
    btn.addEventListener('pointerup',e=>{
      if(!mmDrag||mmDrag.el!==btn)return;
      const moved=Math.hypot(e.clientX-mmDrag.x,e.clientY-mmDrag.y);
      mmDrag=null;
      if(moved>12){
        if(mmInDropZone(e.clientX,e.clientY))onChoose(btn.getAttribute('data-mm-card'));
      }
    });
    btn.addEventListener('pointercancel',()=>{mmDrag=null});
  });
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
  case'monster-hub-go':go('monsterHub');return;
  case'monster-hub-library':nav('library');return;
  case'monster-open-story':state.step=0;go('monster');return;
  case'mm-open-joc':ensureMonstreMenja(()=>{jocs.monstreMenja.context={mode:'lliure'};jocs.monstreMenja.phase='pickLevel';go('jocsMonstreMenja')});return;
  case'mm-pista':if(!jocs.monstreMenja.pistaUsed){jocs.monstreMenja.pistaUsed=true;render()}return;
  case'mm-play-level-0':case'mm-play-level-1':case'mm-play-level-2':case'mm-play-level-3':{
    const n=Number(id.slice(-1));
    mmEnsureSession();
    if(n>(f2.monstreSession?.levelUnlocked??0)&&!mmGaActive())return;
    mmStartLevel(n);
    render();
    return}
  case'mm-next-after-level':{
    const lvl=mmPlayingLevel();
    if(lvl<3){mmStartLevel(lvl+1);render()}else{jocs.monstreMenja.phase='pickLevel';render()}
    return}
  case'mm-nova-aventura':jocs.monstreMenja.usedDemandes=[];jocs.monstreMenja.phase='pickLevel';f2.monstreSession={levelUnlocked:0,levelsCompleted:[]};mmSaveSession();render();return;
  case'end-monster':mmHubUnlock();return actionMonster(id);
  }
  return actionMonster(id);
};

const renderMonster=render;
render=function(){renderMonster();mmBind()};