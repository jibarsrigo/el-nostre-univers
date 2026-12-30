'use strict';
/* Activitats i jocs — memòria, comptar, puzles. Els contes els fa Jose al PC. */
const PERSONATGES_URL='data/personatges.json';
const OMBRES_URL='data/ombres-trapelles.json';
let pairsRoundIds=[],pairsLastSig='';
const DIFERENCIES_URL='data/diferencies.json';
const OMBRES_BRICKS='<svg class="ombres-brick" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ombg" x2="0" y2="1"><stop stop-color="#30243E"/><stop offset="1" stop-color="#0a0614"/></linearGradient></defs><rect width="800" height="500" fill="url(#ombg)"/><g fill="none" stroke="#572039" stroke-width="2" opacity=".45">'+Array.from({length:9},(_,row)=>Array.from({length:14},(_,col)=>{const w=56,h=28,x=(col*w)+(row%2?w/2:0)-20,y=row*h+18;return`<rect x="${x}" y="${y}" width="${w-4}" height="${h-4}" rx="3"/>`}).join('')).join('')+'</g></svg>';
const OMBRES_LEVEL_SIZES=[[4,5,6],[5,6,7],[6,7,8],[8,9,10]];
const OMBRES_SS_KEY='nostre-ombres-session-v1';
const OMBRES_MIN_POS_DIST=15;
const DIF_MIN_SPOT_DIST=11;
let difRecentScenes=[],ombresLastTargetId=null,ombresAutoTimer=null,difLastSig='',difLastSceneId='',difAutoTimer=null,difPreloadTimer=null,difPreloadToken=0;
const DIF_PRELOAD_MS=15000;
function difClearPreload(){if(difPreloadTimer){clearTimeout(difPreloadTimer);difPreloadTimer=null}difPreloadToken++}
function difNeedsStartBtn(){const d=jocs.diferencies;return d.missionIndex===0&&d.stars===0}
function difRoundUrls(){const sc=difScene(),urls=[],pend=jocs.diferencies.pendingRound,act=pend?.active||jocs.diferencies.active,dec=pend?.decoys||jocs.diferencies.decoys||[];if(sc?.base)urls.push(strip(sc.base));act.forEach(p=>{if(p?.img)urls.push(strip(p.img))});dec.forEach(p=>{if(p?.img)urls.push(strip(p.img))});return[...new Set(urls.filter(Boolean))]}
function difOnPreloadComplete(){const d=jocs.diferencies;d.assetsReady=true;const ph=d.phase;if(ph==='ready'){if(state.place==='jocsDiferencies')render();return}if(ph==='sceneDone'){if(state.place==='jocsDiferencies')render();return}const pending=d.pendingRound;if(pending){d.active=pending.active;d.decoys=pending.decoys;d.pendingRound=null;d.found=new Set()}if(ph==='found')d.phase='searching';else if(difNeedsStartBtn())d.phase='ready';else d.phase='searching';if(state.place==='jocsDiferencies')render()}
function difPreloadRound(){jocs.diferencies.assetsReady=false;const token=++difPreloadToken;if(difPreloadTimer){clearTimeout(difPreloadTimer);difPreloadTimer=null}const urls=difRoundUrls(),finish=()=>{if(token!==difPreloadToken)return;difPreloadTimer=null;difOnPreloadComplete()};if(!urls.length){finish();return}if(typeof Image==='undefined'){finish();return}let left=urls.length;const step=()=>{if(--left<=0)finish()};difPreloadTimer=setTimeout(finish,DIF_PRELOAD_MS);urls.forEach(src=>{const im=new Image();im.onload=im.onerror=step;im.src=src})}
const OMBRES_NOPE_MS=400;
const OMBRES_WRONG_MSG_MS=1500;
function difClearAuto(){if(difAutoTimer){clearTimeout(difAutoTimer);difAutoTimer=null}difClearPreload()}
function difRoundsGoalEffective(){const ctx=jocs.diferencies?.context;return ctx?.mode==='missio'&&ctx.roundsGoal!=null?Math.max(1,Math.min(4,Math.floor(ctx.roundsGoal))):difRoundsGoal()}
function difSessionIdNew(){return typeof activitatsSessionId==='function'?activitatsSessionId():`s${Date.now().toString(36)}${Math.random().toString(36).slice(2,10)}`}
function difActivitatsRuntimeOn(){return typeof activitatsReg!=='undefined'&&activitatsReg.ready&&!activitatsReg.failed}
function difContextLliure(){return {mode:'lliure',forcedSceneId:null,roundsGoal:null,returnPlace:null}}
function difPrepareFreeSession(){jocs.diferencies.context=difContextLliure()}
function difDiferenciesStartMission(opts){const o=opts||{};jocs.diferencies.context={mode:'missio',missioId:o.missioId||null,forcedSceneId:o.sceneId||null,roundsGoal:o.roundsGoal??1,returnPlace:o.returnPlace||null};jocs.diferencies.sessionId=o.sessionId||jocs.diferencies.sessionId||difSessionIdNew();jocs.diferencies.sessionVictoryRecorded=false}
function difRegisterSessionVictory(){if(jocs.diferencies.sessionVictoryRecorded)return;if(jocs.diferencies.context?.mode==='missio')return;jocs.diferencies.sessionVictoryRecorded=true;const sid=jocs.diferencies.sessionId;if(!sid)return;if(typeof activitatCompleta==='function')activitatCompleta('diferencies',{sessionId:sid,sceneId:jocs.diferencies.sceneId,ambit:'sessio',mode:'lliure'});else if(typeof remember==='function')remember('jocs-diferencies')}
function difRegisterMissionVictory(){if(jocs.diferencies.sessionVictoryRecorded)return;if(jocs.diferencies.context?.mode!=='missio')return;jocs.diferencies.sessionVictoryRecorded=true;const sid=jocs.diferencies.sessionId;if(!sid)return;const ctx=jocs.diferencies.context||{};if(typeof activitatCompleta==='function')activitatCompleta('diferencies',{sessionId:sid,sceneId:jocs.diferencies.sceneId,ambit:'ronda',mode:'missio',missioId:ctx.missioId||null})}
function difScheduleAdvance(){difClearAuto();const goal=difRoundsGoalEffective();const ms=jocs.diferencies.stars>=goal?1500:1100;difAutoTimer=setTimeout(()=>{difAutoTimer=null;if(state.place!=='jocsDiferencies'||jocs.diferencies.phase!=='found')return;if(jocs.diferencies.stars>=goal)jocs.diferencies.phase='completed';else difAdvanceRound();render()},ms)}
function ombresNopeBump(pic){if(!pic)return;pic.style.animation='none';void pic.offsetWidth;pic.style.removeProperty('animation')}
function ombresClearNopeFig(el){if(!el)return;const id=el.getAttribute('data-ombres-id');if(id&&jocs.ombres.nopeShake)jocs.ombres.nopeShake.delete(id);if(el._ombresNopeT){clearTimeout(el._ombresNopeT);el._ombresNopeT=null}ombresNopeBump(el.querySelector('.ombres-fig-pic'))}
function ombresClearAllNope(){jocs.ombres.nopeShake=new Set();const wall=app.querySelector('[data-ombres-wall]');if(!wall)return;wall.querySelectorAll('[data-ombres-id]').forEach(ombresClearNopeFig)}
function ombresClearWrongMsg(){if(jocs.ombres?.wrongMsgTimer){clearTimeout(jocs.ombres.wrongMsgTimer);jocs.ombres.wrongMsgTimer=null}if(jocs.ombres)jocs.ombres.wrongMsgId=null}
function ombresClearAuto(){if(ombresAutoTimer){clearTimeout(ombresAutoTimer);ombresAutoTimer=null}ombresClearAllNope();ombresClearWrongMsg()}
function ombresCfg(){return jocs.ombres.data||{missions:{},secrets:[]}}
function ombresMissions(){return ombresCfg().missions||{}}
function ombresAllSecrets(){return ombresCfg().secrets||[]}
function ombresSecrets(){if(jocs.ombres.activeSecrets.length)return jocs.ombres.activeSecrets;const ph=jocs.ombres?.phase;if(ph==='pickLevel'||ph==='briefing')return[];return ombresAllSecrets()}
function ombresObjective(id){return strip((ombresMissions().objectives||{})[id]||'BUSCA!')}
function ombresFoundLabel(id){return strip((ombresMissions().foundLabels||{})[id]||ombresObjective(id).replace(/^BUSCA/,'HAS TROBAT'))}
function ombresTargetText(id){return jocs.ombres.phase==='found'?ombresFoundLabel(id):ombresObjective(id)}
function ombresPlayingLevel(){return Math.max(0,Math.min(3,Number.isInteger(jocs.ombres.playingLevel)?jocs.ombres.playingLevel:0))}
function ombresMissionSize(){const lv=OMBRES_LEVEL_SIZES[ombresPlayingLevel()]||OMBRES_LEVEL_SIZES[0];return lv[Math.min(2,Math.max(0,jocs.ombres.missionIndex))]||lv[0]}
function ombresSaveSession(){if(typeof sessionStorage==='undefined'||!f2.ombresSession)return;try{sessionStorage.setItem(OMBRES_SS_KEY,JSON.stringify(f2.ombresSession))}catch(_){}}
function ombresLoadSession(){if(typeof sessionStorage==='undefined')return null;try{const raw=sessionStorage.getItem(OMBRES_SS_KEY);if(!raw)return null;const s=JSON.parse(raw);return s&&Number.isInteger(s.levelUnlocked)?s:null}catch(_){return null}}
function ombresEnsureSession(){const s=ombresLoadSession();f2.ombresSession=s?{levelUnlocked:Math.min(3,Math.max(0,s.levelUnlocked)),playingLevel:Math.min(3,Math.max(0,s.playingLevel||0)),levelsCompleted:Array.isArray(s.levelsCompleted)?s.levelsCompleted:[],adventureTargets:Array.isArray(s.adventureTargets)?s.adventureTargets:[]}: {levelUnlocked:0,playingLevel:0,levelsCompleted:[],adventureTargets:[]}}
function ombresPositionsOk(list){for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const dx=list[i].x-list[j].x,dy=list[i].y-list[j].y;if(Math.hypot(dx,dy)<OMBRES_MIN_POS_DIST)return false}return true}
function ombresGreedyPositions(secrets,pos){for(let a=0;a<80;a++){const pool=jocsShuffle(pos),placed=[];let fail=false;for(const s of secrets){let hit=null;for(const p of pool){const trial={...s,x:p.x,y:p.y};if(placed.every(q=>Math.hypot(trial.x-q.x,trial.y-q.y)>=OMBRES_MIN_POS_DIST)){hit=trial;break}}if(!hit){fail=true;break}placed.push(hit)}if(!fail&&ombresPositionsOk(placed))return placed}return null}
function ombresShufflePositions(secrets){const pos=ombresAllSecrets().map(s=>({x:s.x,y:s.y}));for(let t=0;t<100;t++){const sh=jocsShuffle(pos),placed=secrets.map((s,i)=>({...s,x:sh[i].x,y:sh[i].y}));if(ombresPositionsOk(placed))return placed}const g=ombresGreedyPositions(secrets,pos);if(g)return g;return secrets.map((s,i)=>({...s,x:pos[i%pos.length].x,y:pos[i%pos.length].y}))}
function ombresPickTarget(exclude){
 if(jocsOmbresGaActive()){
  const ga=f2.granMissio;
  ga.ombres??=gaOmbres(ombresAllSecrets().map(s=>s.id));
  const id=ga.ombres[jocs.ombres.stars];
  if(id)return id;
 }
 ombresEnsureSession();const all=ombresAllSecrets().map(s=>s.id),adv=f2.ombresSession.adventureTargets||[];let pool=all.filter(id=>!jocs.ombres.usedTargets.includes(id)&&id!==exclude);if(!pool.length)pool=all.filter(id=>id!==exclude);const fresh=pool.filter(id=>!adv.includes(id));if(fresh.length)pool=fresh;if(jocs.ombres.missionIndex===0&&!jocs.ombres.usedTargets.length&&ombresLastTargetId&&pool.length>1)pool=pool.filter(id=>id!==ombresLastTargetId);return pool[Math.floor(Math.random()*pool.length)]}
function ombresTeachTap(){return ombresPlayingLevel()===0&&jocs.ombres.missionIndex===0&&jocs.ombres.stars===0}
function ombresLightClear(lx,ly,list){for(const s of list){if(Math.hypot(s.x-lx,s.y-ly)<=s.r*1.35+.4)return false}return true}
function ombresResetLight(){const list=ombresSecrets();if(!list.length){jocs.ombres.lx=12;jocs.ombres.ly=18;return}const cand=[[12,18],[88,18],[12,82],[88,82],[50,12],[50,88],[18,50],[82,50],[6,28],[94,72]];for(const [lx,ly] of cand){if(ombresLightClear(lx,ly,list)){jocs.ombres.lx=lx;jocs.ombres.ly=ly;jocs.ombres.inLightWrong=new Set();return}}let best=[12,18],bestD=-1;cand.forEach(([lx,ly])=>{const minD=Math.min(...list.map(s=>Math.hypot(s.x-lx,s.y-ly)-s.r*1.35));if(minD>bestD){bestD=minD;best=[lx,ly]}});jocs.ombres.lx=best[0];jocs.ombres.ly=best[1];jocs.ombres.inLightWrong=new Set()}
function ombresPrepMission(phase){const all=ombresAllSecrets(),n=Math.min(ombresMissionSize(),all.length),targetId=jocs.ombres.nextTargetId||(jocs.ombres.targetId||ombresPickTarget());jocs.ombres.targetId=targetId;jocs.ombres.nextTargetId=null;const others=jocsShuffle(all.filter(s=>s.id!==targetId)).slice(0,n-1),chosen=[all.find(s=>s.id===targetId),...others];jocs.ombres.activeSecrets=ombresShufflePositions(chosen);jocs.ombres.found=new Set();jocs.ombres.inLightWrong=new Set();jocs.ombres.nopeShake=new Set();jocs.ombres.wrongMsgId=null;ombresClearWrongMsg();jocs.ombres.phase=phase==='searching'?'searching':'briefing';ombresResetLight()}
function ombresHasProgress(){ombresEnsureSession();const s=f2.ombresSession||{};return(s.levelUnlocked||0)>0||(s.levelsCompleted||[]).length>0}
function ombresSessionIdNew(){return typeof activitatsSessionId==='function'?activitatsSessionId():`s${Date.now().toString(36)}${Math.random().toString(36).slice(2,10)}`}
function ombresApplyLevelUnlock(lvl){ombresEnsureSession();if(!f2.ombresSession.levelsCompleted.includes(lvl))f2.ombresSession.levelsCompleted.push(lvl);f2.ombresSession.levelUnlocked=Math.max(f2.ombresSession.levelUnlocked,Math.min(3,lvl+1));ombresSaveSession()}
function ombresRegisterLevelVictory(){if(jocs.ombres.levelVictoryRecorded)return;jocs.ombres.levelVictoryRecorded=true;const lvl=ombresPlayingLevel(),sid=jocs.ombres.sessionId;if(!sid)return;ombresApplyLevelUnlock(lvl);const gm=f2.granMissio,detail={sessionId:sid,nivell:lvl};if(gm?.activitatId==='ombres'){detail.mode='missio';detail.missioId=gm.missioId}if(typeof activitatCompleta==='function')activitatCompleta('ombres',detail);else if(lvl===3&&typeof remember==='function')remember('jocs-ombres')}
function ombresActivitatsRuntimeOn(){return typeof activitatsReg!=='undefined'&&activitatsReg.ready&&!activitatsReg.failed}
function ombresNovaAventura(){ombresClearAuto();ombresEnsureSession();f2.ombresSession={levelUnlocked:0,playingLevel:0,levelsCompleted:[],adventureTargets:[]};ombresSaveSession();ombresLastTargetId=null;ombresStartLevel(0)}
function ombresStartLevel(idx,sessionIdOpt){ombresClearAuto();ombresEnsureSession();const lvl=Math.max(0,Math.min(3,idx));jocs.ombres.playingLevel=lvl;f2.ombresSession.playingLevel=lvl;jocs.ombres.missionIndex=0;jocs.ombres.stars=0;jocs.ombres.usedTargets=[];jocs.ombres.activeSecrets=[];jocs.ombres.found=new Set();jocs.ombres.inLightWrong=new Set();jocs.ombres.nopeShake=new Set();jocs.ombres.wrongMsgId=null;ombresClearWrongMsg();jocs.ombres.starPop=false;jocs.ombres.sessionId=sessionIdOpt||jocs.ombres.sessionId||ombresSessionIdNew();jocs.ombres.levelVictoryRecorded=false;jocs.ombres.targetId=(!jocsOmbresGaActive()&&jocs.ombres.nextTargetId)||ombresPickTarget();jocs.ombres.nextTargetId=null;jocs.ombres.phase='briefing';jocs.ombres.lx=42;jocs.ombres.ly=52;ombresSaveSession()}
const JOCS_SESSION_STAR_SVG='<svg class="ombres-star-svg" viewBox="0 0 64 64"><path d="M32 5 39 25 61 27 45 42 51 63 32 52 13 63 19 42 3 27 25 25Z"/></svg>';
function jocsSessionLevelStarsHtml(litCount,pop){const n=Math.min(4,Math.max(0,Math.floor(litCount)||0)),popOn=!!pop;return [0,1,2,3].map(i=>`<span class="ombres-star ${i<n?'ombres-star--on':''} ${i===n-1&&popOn?'ombres-star--pop':''}" aria-hidden="true">${JOCS_SESSION_STAR_SVG}</span>`).join('')}
function jocsSessionLevelStarsAriaLabel(litCount){const n=Math.min(4,Math.max(0,Math.floor(litCount)||0));return `${n} de 4 estrelles`}
function ombresStarsHtml(){const n=jocs.ombres.stars,pop=jocs.ombres.starPop;return [0,1,2].map(i=>`<span class="ombres-star ${i<n?'ombres-star--on':''} ${i===n-1&&pop?'ombres-star--pop':''}" aria-hidden="true">${JOCS_SESSION_STAR_SVG}</span>`).join('')}
function ombresTargetRow(){const id=jocs.ombres.targetId,s=ombresAllSecrets().find(x=>x.id===id);if(!s||jocs.ombres.phase==='completed')return'';const done=jocs.ombres.phase==='found';return `<div class="ombres-objective ${done?'ombres-objective--found':''}"><img class="ombres-objective-thumb" src="${strip(s.img)}" alt=""><p class="ombres-objective-text">${ombresTargetText(id)}</p></div>`}
function ombresHeadHtml(){const m=ombresMissions();const ph=jocs.ombres.phase;if(ph==='completed'||ph==='levelDone'||ph==='pickLevel'||ph==='briefing')return'';const showGoal=ph==='found'||ph==='searching';const hint=strip(m.hint||'');return `<div class="ombres-head"${hint?` aria-label="${hint}"`:''}><div class="ombres-head-main">${showGoal?ombresTargetRow():''}<div class="ombres-stars" aria-label="${strip(m.starsLabel||'Estrelles')}">${ombresStarsHtml()}</div></div></div>`}
function ombresCelebrateTowerSrc(){return strip(ombresMissions().celebrateTower||'imagenes/torre.webp')}
function ombresBriefingPrepSrc(){const w=strip(ombresCfg().wall||'');return w||ombresCelebrateTowerSrc()}
function ombresGaTitle(){return f2.granMissio?.activitatId==='ombres'?'OMBRES · LA GRAN AVENTURA':strip(ombresMissions().title||'LES OMBRES TRAPELLES')}
function ombresGuideSecret(){const m=ombresMissions(),id=strip(m.guideId||'guineu');return ombresAllSecrets().find(s=>s.id===id)||ombresAllSecrets().find(s=>s.id==='guineu')}
function ombresTeachSecret(id){const m=ombresMissions(),tid=strip(id||m.teachSecretId||'pipa');return ombresAllSecrets().find(s=>s.id===tid)||ombresAllSecrets()[0]}
function ombresPrepObjectiveHtml(s){if(!s)return'';return `<div class="ombres-objective ombres-prep-objective"><img class="ombres-objective-thumb" src="${strip(s.img)}" alt=""><p class="ombres-objective-text">${ombresObjective(s.id)}</p></div>`}
function ombresPrepEntryLightHtml(){const cfg=ombresCfg(),src=ombresBriefingPrepSrc();const light=`<div class="ombres-prep-light-anchor" aria-hidden="true"><div class="ombres-prep-light-glow"></div>${ombresLupa(cfg)}</div>`;return `<div class="ombres-prep-stage ombres-prep-stage--entry-light"><img class="dif-prep-scene ombres-briefing-preview" src="${src}" alt="" decoding="async" draggable="false">${light}</div>`}
function ombresPrepStageDemoHtml(s){const src=ombresBriefingPrepSrc();if(!s)return `<div class="ombres-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${src}" alt="" decoding="async" draggable="false"></div>`;const tap=strip(ombresMissions().tapHint||"TOCA'M!");return `<div class="ombres-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${src}" alt="" decoding="async" draggable="false"><div class="ombres-prep-stage-screen" aria-hidden="true"><figure class="ombres-fig ombres-fig--target ombres-fig--lit ombres-fig--sway" style="left:${s.x}%;top:${s.y}%;--sway:${s.sway||4}s"><div class="ombres-fig-pic"><img class="ombres-silueta" src="${strip(s.img)}" alt="" decoding="async" draggable="false"></div><figcaption>${tap}</figcaption></figure></div></div>`}
function ombresGuideHtml(hint){const g=ombresGuideSecret(),msg=strip(hint||ombresMissions().hint||'MOU LA LLUM I TROBA L\'OMBRA!');if(!g)return msg?`<p class="dif-ready-hint">${msg}</p>`:'';return `<div class="ombres-prep-guide"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid"><img src="${strip(g.color||g.img)}" alt="" decoding="async" draggable="false"><figcaption>${strip(g.name||'EN ROSSET')}</figcaption></figure>${msg?`<p class="ombres-prep-bubble" role="note">${msg}</p>`:''}</div></div>`}
function ombresReadyCardHtml({title,where,objective,demo,guide,btns}){const game=ombresGaTitle(),head=strip(title||ombresMissions().startTitle||'PREPARA\'T!'),room=where?`<p class="dif-ready-scene ombres-briefing-room">${strip(where)}</p>`:'',goal=objective||'',stage=demo||'',friend=guide||'',actions=btns?`<div class="dif-ready-btns ombres-level-btns">${btns}</div>`:'';return `<div class="dif-ready" role="region"><div class="dif-ready-card"><p class="dif-ready-game">${game}</p><p class="dif-ready-title">${head}</p>${room}${goal}${stage}${friend}${actions}</div></div>`}
function ombresBuscaBtn(id,act){const s=ombresAllSecrets().find(x=>x.id===id);if(!s)return'';return `<button type="button" class="f2-btn ombres-pop-next-btn" data-action="${act}" aria-label="${strip(ombresObjective(id))}"><img class="ombres-pop-next-btn-img" src="${strip(s.img)}" alt="" decoding="async" draggable="false"><span class="ombres-pop-next-btn-text">${strip(ombresObjective(id))}</span></button>`}
function ombresFullPrepEntry(){return jocs.ombres.phase==='pickLevel'&&!ombresHasProgress()}
function ombresBriefingCompactHtml(){const m=ombresMissions(),where=strip(m.briefingRoom||m.subtitle||'LA TORRE');return `<div class="ombres-pop ombres-pop--briefing" role="dialog" aria-modal="true"><div class="ombres-pop-card ombres-pop-card--briefing"><p class="dif-ready-scene ombres-briefing-room">${where}</p>${ombresPrepStageDemoHtml(null)}${ombresBuscaBtn(jocs.ombres.targetId,'ombres-begin-search')}</div></div>`}
function ombresBriefingHtml(){return ombresBriefingCompactHtml()}
function ombresFullPrepEntryGuideHtml(){const g=ombresGuideSecret(),m=ombresMissions(),msg=strip(m.hint||'MOU LA LLUM I TROBA L\'OMBRA!');if(!g||!msg)return'';return `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${strip(g.color||g.img)}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`}
function ombresFullPrepEntryHtml(_teach,levelBtns){const m=ombresMissions(),head=strip(m.title||'LES OMBRES TRAPELLES'),titleId='ombres-prep-title',core=`<div class="ombres-prep-core">${ombresPrepEntryLightHtml()}</div>`;return `<div class="dif-ready dif-ready--ombres-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="dif-ready-title visually-hidden">${head}</p>${core}${ombresFullPrepEntryGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry">${levelBtns}</div></div></div>`}
function ombresPickLevelHtml(){ombresEnsureSession();const max=f2.ombresSession?.levelUnlocked??0,fresh=ombresFullPrepEntry();let btns='';for(let i=0;i<=max;i++)btns+=ombresLevelBtn(fresh&&i===0&&!max?'COMENÇAR NIVELL 1':`NIVELL ${i+1}`,`ombres-play-level-${i}`,fresh&&i===0&&!max?'primary':'secondary');const nova=ombresHasProgress()?`<div class="ombres-level-pick-nova">${ombresLevelBtn('NOVA AVENTURA','ombres-nova-aventura','secondary')}</div>`:'';if(!fresh)return `<div class="ombres-pop ombres-pop--levels" role="dialog" aria-modal="true"><div class="ombres-pop-card ombres-pop-card--levels"><div class="ombres-level-pick">${btns}</div>${nova}</div></div>`;const teach=ombresTeachSecret(),levelBtns=`<div class="ombres-level-btns-primary"><div class="ombres-level-pick">${btns}</div>${nova}</div>`;return ombresFullPrepEntryHtml(teach,levelBtns)}
function ombresLevelBtn(txt,act,kind){return `<button type="button" class="f2-btn ombres-level-btn ombres-level-btn--${kind}" data-action="${act}">${strip(txt)}</button>`}
function jocsEnteredViaLupa(){return state.history.includes('jocsLupa')}
function jocsOmbresGaActive(){return !!(f2.granMissio?.activitatId==='ombres')}
function prepLupaBtn(act){return ombresLevelBtn('↩ TORNA A LA LUPA',act,'secondary')}
function prepTorreBtn(act){return ombresLevelBtn('↩ TORNAR A LA TORRE',act,'secondary')}
function jocsTowerTrailBackBtn(endAction){if(jocsEnteredViaLupa()&&!jocsOmbresGaActive()&&!(typeof difGaMissioActiva==='function'&&difGaMissioActiva()))return prepLupaBtn(endAction);return prepTorreBtn(endAction)}
function jocsTrailSecReturnBtn(act){if(jocsEnteredViaLupa()&&!jocsOmbresGaActive())return prepLupaBtn(act);return ombresLevelBtn('TORNA A LA TORRE',act,'secondary')}
function difGaReturnBtn(){const ctx=jocs.diferencies.context;if(ctx?.returnPlace==='granAventura')return ombresLevelBtn('TORNA A L\'AVENTURA','ga-return-hub','primary');if(jocsEnteredViaLupa())return prepLupaBtn('end-jocs-diferencies');return ombresLevelBtn('TORNA A LA TORRE','end-jocs-diferencies','secondary')}
function ombresLevelDoneTitle(lvl){const titles=ombresMissions().levelDoneTitles||{},t=titles[String(lvl)]||titles[lvl];return strip(t||`NIVELL ${lvl+1} SUPERAT!`)}
function ombresLevelDoneHtml(){const gm=f2.granMissio;if(gm?.activitatId==='ombres'){const inner=typeof gaMissioVictoryHtml==='function'?gaMissioVictoryHtml('HAS TROBAT TOTES LES OMBRES!'):'';return `<div class="ombres-level-done ombres-level-done--gran-missio">${inner}</div>`}const m=ombresMissions(),tower=strip(m.celebrateTower||'imagenes/torre.webp'),lvl=ombresPlayingLevel(),msg=strip(m.completedMsg||'LA TORRE BRILLA GRÀCIES A TU!'),wall=strip(ombresCfg().wall||''),bgStyle=wall?` style="--dif-done-bg:url('${wall}')"`:'';const doneBtns=(primary,sec)=>`<div class="ombres-level-btns dif-done-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div>`;const sessionLit=Math.min(4,lvl+1),sessionStars=lit=>`<div class="ombres-celebrate-stars dif-done-stars${lit===4?' ombres-celebrate-stars--all-levels':''}" aria-label="${jocsSessionLevelStarsAriaLabel(lit)}">${jocsSessionLevelStarsHtml(lit)}</div>`;if(lvl===3){const titleId='ombres-nivell-title',stars=sessionStars(4),primary=ombresLevelBtn('NOVA AVENTURA','ombres-nova-aventura','primary'),sec=ombresLevelBtn('TORNA A JUGAR','ombres-replay-level','secondary')+jocsTrailSecReturnBtn('end-jocs-ombres');return `<div class="ombres-level-done ombres-level-done--all-final dif-done dif-done--final" role="region" aria-labelledby="${titleId}"${bgStyle}><div class="dif-done-card dif-done-card--final"><p id="${titleId}" class="dif-done-headline">HAS SUPERAT TOTS ELS NIVELLS!</p>${stars}<p class="dif-done-final ombres-level-done-msg">${msg}</p><img class="dif-done-tower" src="${tower}" alt="" draggable="false">${doneBtns(primary,sec)}</div></div>`}const titleId='ombres-nivell-title',head=ombresLevelDoneTitle(lvl),stars=sessionStars(sessionLit),primary=ombresLevelBtn(`JUGA AL NIVELL ${lvl+2}`,`ombres-play-level-${lvl+1}`,'primary'),sec=ombresLevelBtn('TORNA A JUGAR','ombres-replay-level','secondary')+jocsTrailSecReturnBtn('end-jocs-ombres'),wallImg=wall?`<img class="dif-prep-scene" src="${wall}" alt="" decoding="async" draggable="false">`:'',nextBlock=`<div class="dif-done-next"><p class="dif-done-next-kicker">SEGÜENT NIVELL</p><p class="dif-ready-scene">NIVELL ${lvl+2}</p>${wallImg}</div>`;return `<div class="ombres-level-done ombres-level-done--mid dif-done dif-done--round" role="region" aria-labelledby="${titleId}"${bgStyle}><div class="dif-done-card dif-done-card--round"><p id="${titleId}" class="dif-done-headline">${head}</p>${stars}${nextBlock}${doneBtns(primary,sec)}</div></div>`}
function ombresCelebrateHtml(){const m=ombresMissions(),tower=strip(m.celebrateTower||'imagenes/torre.webp'),all=ombresAllSecrets(),ids=[...new Set([...jocs.ombres.usedTargets,jocs.ombres.targetId])].filter(Boolean);const cards=ids.map(id=>all.find(s=>s.id===id)).filter(Boolean).map((s,i)=>`<figure class="ombres-premi-card" style="--pi:${i}"><div class="ombres-premi-pic"><img class="ombres-premi-shadow" src="${strip(s.img)}" alt="" draggable="false"><img class="ombres-premi-color" src="${strip(s.color||s.img)}" alt="" draggable="false"></div><figcaption>${strip(s.name||'')}</figcaption></figure>`).join('');return `<div class="ombres-celebrate ombres-celebrate--premi" role="region" aria-labelledby="ombres-celebrate-title"><img class="ombres-premi-tower" src="${tower}" alt="" draggable="false"><div class="ombres-celebrate-stars" aria-hidden="true">${ombresStarsHtml()}</div><p id="ombres-celebrate-title" class="ombres-premi-title">${strip(m.completedTitle||'')}</p><div class="ombres-premi-cards">${cards}</div><p class="ombres-celebrate-msg">${strip(m.completedMsg||'')}</p></div>`}
function ombresFoundPopHtml(){const m=ombresMissions(),all=ombresAllSecrets(),s=all.find(x=>x.id===jocs.ombres.targetId);if(!s)return'';const next=jocs.ombres.nextTargetId?all.find(x=>x.id===jocs.ombres.nextTargetId):null;const follow=next?ombresBuscaBtn(next.id,'ombres-next-mission'):`<div class="ombres-pop-actions">${f2btn(strip(m.finishBtn||'✨ CONTINUA'),'ombres-finish-level')}</div>`;return `<div class="ombres-pop" role="dialog" aria-modal="true" aria-labelledby="ombres-pop-title"><div class="ombres-pop-card"><p id="ombres-pop-title" class="ombres-pop-title">${ombresFoundLabel(s.id)}</p><img class="ombres-pop-img" src="${strip(s.color||s.img)}" alt="" draggable="false">${follow}</div></div>`}
function ombresOnLevelComplete(){jocs.ombres.starPop=false;jocs.ombres.phase='levelDone'}
function ombresAdvanceMission(){jocs.ombres.usedTargets.push(jocs.ombres.targetId);jocs.ombres.missionIndex=Math.min(2,jocs.ombres.missionIndex+1);ombresPrepMission('searching')}
function ensureOmbres(cb){
 if(jocs.ombres.data)return cb();
 if(jocs.ombres.load){jocs.ombres.load.then(cb);return}
 jocs.ombres.load=fetch(OMBRES_URL).then(r=>r.json()).then(d=>{jocs.ombres.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR LES OMBRES');cb()});
}
function personatgeList(){return jocs.personatges?.personatges||[]}
function personatgePool(){return personatgeList().filter(p=>p.enabled!==false&&strip(p.img))}
function jocsPairMeta(id){return personatgeList().find(p=>p.id===id)||null}
function jocsPairLevels(){const l=jocs.personatges?.nivells;return Array.isArray(l)&&l.length?l:[{id:'base',label:'',parelles:jocs.personatges?.pairsPerRound||5}]}
function jocsPairLevelIndex(){const l=jocsPairLevels(),i=Number.isInteger(f2.pairsLevel)?f2.pairsLevel:Number(jocs.personatges?.nivellInicial)||0;return Math.max(0,Math.min(l.length-1,i))}
function jocsPairTexts(){return jocs.personatges?.textos||{}}
function jocsPairsPerRound(){const n=jocsPairLevels()[jocsPairLevelIndex()].parelles;return Math.max(2,Math.min(8,Math.floor(n)||5))}
function jocsUniqueGroups(list){const seen=new Set();return list.filter(p=>{const g=p.grup||p.id;if(seen.has(g))return false;seen.add(g);return true})}
const CARTES_SS_KEY='nostre-cartes-aventura-v1',CARTES_ROSTER_N=[4,5,6,8],CARTES_ADD_AFTER=[1,1,2,0];
function cartesAdventureId(){return typeof activitatsSessionId==='function'?activitatsSessionId():`a${Date.now().toString(36)}`}
function cartesPickFour(pool,avoidSig){for(let t=0;t<40;t++){const pick=jocsUniqueGroups(jocsShuffle(pool)).slice(0,4),sig=pick.map(p=>p.id).sort().join('|');if(sig!==avoidSig||!avoidSig||t>30)return {ids:pick.map(p=>p.id),sig}}const pick=jocsUniqueGroups(jocsShuffle(pool)).slice(0,4);return {ids:pick.map(p=>p.id),sig:pick.map(p=>p.id).sort().join('|')}}
function cartesRosterBlocked(){const av=f2.cartesAventura,blocked=new Set();(av?.roster||[]).forEach(id=>{const m=jocsPairMeta(id);blocked.add(m?.grup||id)});return blocked}
function cartesAddFromPool(n){const av=f2.cartesAventura;if(!av||n<1)return;const pool=personatgePool(),have=new Set(av.roster),blocked=cartesRosterBlocked();for(let i=0;i<n;i++){const cand=jocsUniqueGroups(pool.filter(p=>!have.has(p.id)&&!blocked.has(p.grup||p.id)));if(!cand.length)break;const p=cand[Math.floor(Math.random()*cand.length)];av.roster.push(p.id);have.add(p.id);blocked.add(p.grup||p.id)}}
function jocsCartesSave(){if(typeof sessionStorage==='undefined'||!f2.cartesAventura)return;try{sessionStorage.setItem(CARTES_SS_KEY,JSON.stringify({adventureId:f2.cartesAventura.adventureId,roster:f2.cartesAventura.roster,levelUnlocked:f2.cartesAventura.levelUnlocked,levelsCompleted:f2.cartesAventura.levelsCompleted,discoveredIds:f2.cartesAventura.discoveredIds,lastInitialSig:f2.cartesAventura.lastInitialSig,pairsLevel:f2.pairsLevel,sessionStarted:!!f2.cartesAventura.sessionStarted}))}catch(_){}}
function cartesLoadSession(){if(typeof sessionStorage==='undefined')return null;try{const raw=sessionStorage.getItem(CARTES_SS_KEY);if(!raw)return null;const d=JSON.parse(raw);if(!d||!Array.isArray(d.roster)||!d.adventureId)return null;return d}catch(_){return null}}
function jocsCartesNovaAventura(){const prevSig=f2.cartesAventura?.lastInitialSig||f2.cartesAventura?.roster?.slice().sort().join('|')||'';const {ids,sig}=cartesPickFour(personatgePool(),prevSig);f2.cartesAventura={adventureId:cartesAdventureId(),roster:ids,levelUnlocked:0,levelsCompleted:[],discoveredIds:[],lastInitialSig:sig,nouIds:[],sessionStarted:false};f2.pairsLevel=0;f2.match=[];jocsCartesSave()}
function jocsCartesEnsureAdventure(){if(f2.cartesAventura?.roster?.length)return;const saved=cartesLoadSession();if(saved){const started=!!saved.sessionStarted||(saved.levelsCompleted||[]).length>0;f2.cartesAventura={adventureId:saved.adventureId,roster:saved.roster,levelUnlocked:Math.min(3,Math.max(0,saved.levelUnlocked||0)),levelsCompleted:Array.isArray(saved.levelsCompleted)?saved.levelsCompleted:[],discoveredIds:Array.isArray(saved.discoveredIds)?saved.discoveredIds:[],lastInitialSig:saved.lastInitialSig||'',nouIds:[],sessionStarted:started};const pl=Number.isInteger(saved.pairsLevel)?saved.pairsLevel:0;f2.pairsLevel=Math.min(f2.cartesAventura.levelUnlocked,Math.max(0,pl));if(!f2.cartesAventura.roster.length)jocsCartesNovaAventura();return}const {ids,sig}=cartesPickFour(personatgePool(),'');f2.cartesAventura={adventureId:cartesAdventureId(),roster:ids,levelUnlocked:0,levelsCompleted:[],discoveredIds:[],lastInitialSig:sig,nouIds:[],sessionStarted:false};if(!Number.isInteger(f2.pairsLevel))f2.pairsLevel=0;jocsCartesSave()}
function cartesGaActiva(){return f2.granMissio?.activitatId==='cartes'}
function cartesNeedsPrep(){return !cartesGaActiva()&&!f2.cartesAventura?.sessionStarted}
function cartesGuideMeta(){const t=jocsPairTexts(),id=strip(t.guideId||'guineu');return jocsPairMeta(id)||{id:'guineu',label:'En Rosset',img:'imagenes/personatges/personatge-guineu.webp'}}
function cartesGuideHtml(hint){const m=cartesGuideMeta(),msg=strip(hint||jocsPairTexts().startHint||jocsPairTexts().hint||'');if(!msg)return'';return `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${strip(m.img)}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`}
function cartesPrepDemoId(){const r=f2.cartesAventura?.roster||[];for(const id of r){if(jocsPairMeta(id))return id}return cartesGuideMeta().id}
function cartesPrepCardHtml(id,revealed,extra){if(typeof pairCardFace!=='function'||!jocsPairMeta(id))return'';const cls=['f2-card','f2-card--prep',revealed?'revealed f2-card--matched':'',extra||''].filter(Boolean).join(' ');return `<div class="${cls}">${pairCardFace(id)}</div>`}
function cartesPrepDemoHtml(){const id=cartesPrepDemoId();if(!id)return'';const card=cartesPrepCardHtml(id,false,'f2-card--prep-hint');return `<div class="cartes-prep-wrap" aria-hidden="true"><div class="cartes-prep-demo">${card}</div></div>`}
function cartesPairsSceneCls(inGa,prep){const c=`f2-pairs${inGa?' f2-pairs--gran-missio':''}`;return prep?`${c} f2-pairs--prep`:c}
function cartesReadyHtml(){const pj=jocs.personatges||{},t=jocsPairTexts(),head=strip(pj.title||'CARTES DE L\'UNIVERS').toUpperCase(),titleId='cartes-prep-title',demo=cartesPrepDemoHtml(),guide=cartesGuideHtml(),primary=ombresLevelBtn(strip(t.startBtn||'COMENÇAR'),'pairs-begin','primary');return `<div class="dif-ready dif-ready--cartes-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="dif-ready-title visually-hidden">${head}</p>${demo}${guide}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`}
function cartesOnSessionBegin(){const av=f2.cartesAventura;if(!av)return;av.sessionStarted=true;jocsCartesSave()}
function jocsPairLevelUnlocked(){return f2.cartesAventura?.levelUnlocked??0}
function cartesRosterForLevel(idx){if(cartesGaActiva())return f2.granMissio.amics??=gaAmicsCartes();const n=CARTES_ROSTER_N[Math.max(0,Math.min(3,idx))]||4;return (f2.cartesAventura?.roster||[]).slice(0,n)}
function jocsPairPartyIds(idx){return cartesRosterForLevel(idx)}
function jocsPairNouIds(){return Array.isArray(f2.cartesAventura?.nouIds)?f2.cartesAventura.nouIds:[]}
function jocsPairDoneTitle(idx){const t=jocsPairTexts(),k=['doneTitleN1','doneTitleN2','doneTitleN3','doneTitleN4'][idx];return strip(t[k]||t.doneTitle||'HAS TROBAT TOTS ELS AMICS!')}
function jocsPairNouTag(){const t=jocsPairTexts(),n=jocsPairNouIds().length;return n>1?strip(t.nousAmics||'NOUS AMICS!'):strip(t.nouAmic||'NOU AMIC!')}
function jocsPairPartyFriend(id,cls,i){const m=jocsPairMeta(id);if(!m)return'';return`<figure class="f2-pairs-friend ${cls}" style="--fi:${i}"><img src="${m.img}" alt="" draggable="false"><figcaption>${strip(m.label)}</figcaption></figure>`}
function cartesLevelStarsHtml(){const n=Math.min(4,(f2.cartesAventura?.levelsCompleted||[]).length);return jocsSessionLevelStarsHtml(n)}
function cartesPartyBtnsHtml(lvlIdx){if(f2.granMissio?.activitatId==='cartes')return `<div class="cartes-party-btns ombres-level-btns"><div class="ombres-level-btns-primary">${ombresLevelBtn('TORNA A L\'AVENTURA','ga-return-hub','primary')}</div></div>`;const t=jocsPairTexts(),replay=ombresLevelBtn('TORNA A JUGAR','reset-pairs','secondary'),torre=ombresLevelBtn('TORNA A LA TORRE','end-pairs','secondary');if(lvlIdx>=3){const nova=strip(t.novaAventuraBtn||'NOVA AVENTURA').replace(/^✨\s*/,'').trim();return `<div class="cartes-party-btns ombres-level-btns"><div class="ombres-level-btns-primary">${ombresLevelBtn(nova,'pairs-nova-aventura','primary')}</div><div class="ombres-level-btns-sec">${replay}${torre}</div></div>`}return `<div class="cartes-party-btns ombres-level-btns"><div class="ombres-level-btns-primary">${ombresLevelBtn(`JUGA AL NIVELL ${lvlIdx+2}`,'pairs-next-level','primary')}</div><div class="ombres-level-btns-sec">${replay}${torre}</div></div>`}
function jocsPairPartyHtml(lvlIdx,btnsHtml){const t=jocsPairTexts(),partyIds=jocsPairPartyIds(lvlIdx),nouSet=new Set(jocsPairNouIds()),repeat=!nouSet.size,lit=Math.min(4,(f2.cartesAventura?.levelsCompleted||[]).length),stars=`<div class="ombres-celebrate-stars cartes-party-stars" aria-label="${jocsSessionLevelStarsAriaLabel(lit)}">${cartesLevelStarsHtml()}</div>`;if(lvlIdx>=3){const titleId='f2-pairs-party-title',head='HAS COMPLETAT L\'AVENTURA!',sub=strip(jocsPairDoneTitle(3)),tower=strip(t.celebrateTower||'imagenes/torre.webp'),r1=partyIds.slice(0,4).map((id,i)=>jocsPairPartyFriend(id,'f2-pairs-friend--grid',i)).join(''),r2=partyIds.slice(4,8).map((id,i)=>jocsPairPartyFriend(id,'f2-pairs-friend--grid',i+4)).join(''),grid=`<div class="cartes-party-grid" aria-hidden="true"><div class="cartes-party-grid-row">${r1}</div><div class="cartes-party-grid-row">${r2}</div></div>`;return `<div class="f2-pairs-party f2-pairs-party--final" role="region" aria-labelledby="${titleId}"><div class="cartes-party-card cartes-party-card--celebrate cartes-party-card--final">${stars}<p id="${titleId}" class="cartes-party-headline">${head}</p><p class="cartes-party-sub">${sub}</p>${grid}<img class="dif-done-tower cartes-party-tower" src="${tower}" alt="" decoding="async" draggable="false">${btnsHtml||''}</div></div>`}const titleId='f2-pairs-party-title',title=repeat?strip(t.doneTitleRepeat||'QUINA MEMÒRIA MÀGICA!'):jocsPairDoneTitle(lvlIdx);let heroes='';if(repeat)heroes=`<div class="f2-pairs-party-friends f2-pairs-party-friends--balance">${partyIds.map((id,i)=>jocsPairPartyFriend(id,'f2-pairs-friend--mid',i)).join('')}</div>`;else if(lvlIdx===0)heroes=`<div class="f2-pairs-party-friends f2-pairs-party-friends--heroes">${partyIds.map((id,i)=>jocsPairPartyFriend(id,'f2-pairs-friend--hero f2-pairs-friend--nou',i)).join('')}</div>`;else{let fi=0;const knownList=partyIds.filter(id=>!nouSet.has(id)),nouList=partyIds.filter(id=>nouSet.has(id));if(knownList.length){const k=knownList.map(id=>jocsPairPartyFriend(id,'f2-pairs-friend--known',fi++)).join('');heroes+=`<div class="cartes-party-amics-coneguts"><p class="f2-pairs-known-label">${strip(t.elsTeusAmics||'ELS TEUS AMICS')}</p><div class="f2-pairs-party-friends f2-pairs-party-friends--known">${k}</div></div>`}if(nouList.length){heroes+=`<div class="cartes-party-amics-nous"><p class="f2-pairs-known-label f2-pairs-nou-label">${jocsPairNouTag()}</p><div class="f2-pairs-party-friends f2-pairs-party-friends--heroes">${nouList.map(id=>jocsPairPartyFriend(id,'f2-pairs-friend--hero f2-pairs-friend--nou',fi++)).join('')}</div></div>`}}return `<div class="f2-pairs-party f2-pairs-party--round" role="region" aria-labelledby="${titleId}"><div class="cartes-party-card cartes-party-card--celebrate cartes-party-card--round">${stars}<p id="${titleId}" class="cartes-party-title">${title}</p>${heroes}${btnsHtml||''}</div></div>`}
function jocsCartesOnWin(){const av=f2.cartesAventura;if(!av)return;const idx=jocsPairLevelIndex(),slice=cartesRosterForLevel(idx),first=!av.levelsCompleted.includes(idx);if(first){const before=new Set(av.discoveredIds);av.nouIds=slice.filter(id=>!before.has(id));slice.forEach(id=>{if(!av.discoveredIds.includes(id))av.discoveredIds.push(id)});av.levelsCompleted.push(idx);const add=CARTES_ADD_AFTER[idx]||0;if(add)cartesAddFromPool(add);av.levelUnlocked=Math.max(av.levelUnlocked,Math.min(3,idx+1))}else av.nouIds=[];if(typeof progresRegistraCartesTauler==='function')progresRegistraCartesTauler(slice,jocsPairMeta);jocsCartesSave()}
function jocsSetupPairsRound(){jocsCartesEnsureAdventure();pairsRoundIds=cartesRosterForLevel(jocsPairLevelIndex());if(f2.cartesAventura)f2.cartesAventura.nouIds=[]}
function jocsPairIds(){if(!pairsRoundIds.length)jocsSetupPairsRound();return pairsRoundIds}
function ensurePersonatges(cb){if(jocs.personatges)return cb();if(jocs.personatgesLoad){jocs.personatgesLoad.then(cb);return}jocs.personatgesLoad=fetch(PERSONATGES_URL).then(r=>r.json()).then(d=>{jocs.personatges=d;cb()}).catch(()=>{notify('NO PUC CARREGAR LES CARTES');cb()})}
const jocs={count:{items:[],touched:new Set(),goal:0,picked:null},puzle:{order:[0,1,2,3],gridSize:2,img:'pipa-portada.webp',viaChestHub:false},pocio:{data:null,load:null,sel:[],mixing:false,result:null},ombres:{data:null,load:null,lx:42,ly:52,found:new Set(),stars:0,missionIndex:0,phase:'pickLevel',targetId:null,usedTargets:[],activeSecrets:[],inLightWrong:new Set(),nopeShake:new Set(),wrongMsgId:null,wrongMsgTimer:null,playingLevel:0,starPop:false,sessionId:null,levelVictoryRecorded:false},personatges:null,personatgesLoad:null,diferencies:{data:null,load:null,sceneId:null,active:[],decoys:[],found:new Set(),stars:0,missionIndex:0,phase:'ready',starPop:false,lastMsg:'',sessionId:null,sessionVictoryRecorded:false,context:null,assetsReady:false,pendingRound:null}}
const POCIO_URL='data/pocio-reaccions.json';
const JOCS_COMPTAR_POOL=[
 ['🌟','🌟','🌟'],
 ['🐚','🐚','🐚','🐚'],
 ['🦊','🦊','🦊','🦊','🦊'],
 ['✨','✨','✨','✨','✨','✨'],
 ['🐚','🐚','🐚','🦊','🦊','🦊','🌟'],
 ['🐚','🐚','🐚','🐚','🦊','🦊','🦊','🌟'],
 ['✨','✨','✨','✨','🐚','🐚','🐚','🐚','🦊'],
 ['🌟','🌟','🌟','🌟','🌟','🐚','🐚','🐚','🐚','🐚']
];
function jocsShuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function setupJocsCount(){const items=JOCS_COMPTAR_POOL[Math.floor(Math.random()*JOCS_COMPTAR_POOL.length)];jocs.count={items,touched:new Set(),goal:items.length,picked:null}}
function jocsPuzleCovers(){
 return SHELF.map(([id,title])=>({img:id+'-portada.webp',title}));
}
function setupJocsPuzle(){
 const p=jocs.puzle,tiles=Array.from({length:p.gridSize**2},(_,i)=>i);
 p.order=jocsShuffle(tiles);
 if(p.order.every((v,i)=>v===i))p.order.push(p.order.shift());
 p.pick=false;p.hint=[];jocsPuzleSel=null;
}
function jocsPuzleHint(){
 const p=jocs.puzle,i=p.order.findIndex((v,k)=>v!==k);
 if(i<0)return;
 p.hint=[i,p.order[i]];jocsPuzleSel=null;render();
}
function jocsPuzlePick(p,covers){
 const books=covers.map(({img,title},i)=>`<button data-action="puz-book-${i}" aria-pressed="${img===p.img}"><img src="${img}" alt="${title}" draggable="false"></button>`).join('');
 const levels=[2,3,4].map(n=>`<button class="pz-btn" data-action="jocs-puzle-level-${n}" aria-pressed="${n===p.gridSize}"><i style="--cells:${n}"></i>${n*n} PECES</button>`).join('');
 return `<section class="pz-panel pz-pick">${universVidreCloseBtn('back')}${universVidreHeading('PUZZLE DE PORTADA')}
 <div class="pz-books" role="group" aria-label="Portades">${books}</div>
 <strong aria-live="polite">${covers.find(c=>c.img===p.img).title}</strong>
 <div class="pz-levels" role="group" aria-label="Dificultat">${levels}</div>
 ${universNavGuide('TRIA UNA PORTADA I QUANTES PECES VOLS.')}
 <button class="pz-btn pz-gold" data-action="reset-jocs-puzle">COMENÇAR</button></section>`;
}
function jocsPuzleScene(){
 const p=jocs.puzle,covers=jocsPuzleCovers(),n=p.gridSize;
 const frame=body=>`<div class="puz01" style="${universVidreSceneBg(jocsEnteredViaChestHub()?'biblioteca':'taller')}">${body}</div>`;
 if(p.pick)return frame(jocsPuzlePick(p,covers));
 const count=p.order.filter((v,i)=>i===v).length,won=count===n*n;
 const pieces=p.order.map((v,i)=>`<button data-jocs-puz="${i}" aria-label="Peça ${i+1}" aria-pressed="${i===jocsPuzleSel}" class="${p.hint.includes(i)?'pz-hint':''}" style="background-image:url('${p.img}');background-position:${100*(v%n)/(n-1)}% ${100*Math.floor(v/n)/(n-1)}%"></button>`).join('');
 const title=covers.find(c=>c.img===p.img).title;
 const guide=p.hint.length?'INTERCANVIA LES DUES PECES AMB ESTRELLA.':jocsPuzleSel===null?'TOCA DUES PECES PER CANVIAR-LES DE LLOC.':'ARA TOCA UNA ALTRA PEÇA.';
 return frame(`<section class="pz-panel pz-game">${universVidreCloseBtn('back')}
 <div class="pz-space"><div class="pz-board" style="--cells:${n}">${won?`<img src="${p.img}" alt="${title}">`:pieces}</div></div>
 <div class="pz-side">${universVidreHeading(won?'HO HAS ACONSEGUIT!':'PUZZLE DE PORTADA')}
 ${won?`<div class="pz-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span></div><strong>${title}</strong>
 ${universNavGuide('MOLT BÉ! HAS COMPLETAT LA PORTADA!')}
 <button class="pz-btn pz-gold" data-action="puz-next">SEGÜENT PORTADA ›</button>`:
 `<img class="pz-model" src="${p.img}" alt="${title}"><strong aria-live="polite">${count} / ${n*n} PECES AL SEU LLOC</strong>
 ${universNavGuide(guide)}<button class="pz-btn pz-gold" data-action="puz-hint">✦ UNA PISTA</button>`}
 <button class="pz-btn" data-action="puz-pick">TRIA PORTADA I NIVELL</button></div></section>`);
}
let jocsPuzleSel=null;
function jocsPuzleTap(i){
 const p=jocs.puzle,a=jocsPuzleSel;
 if(p.pick||p.order.every((v,k)=>v===k))return;
 if(a===null)jocsPuzleSel=i;
 else{
  jocsPuzleSel=null;
  [p.order[a],p.order[i]]=[p.order[i],p.order[a]];
  p.hint=[];
 }
 render();
}
function jocsMenuScene(){return f2Scene('LA CAPSA DE JOCS','<div class="jocs-menu">'+[['jocs-search','🌲 EL BOSC AMAGAT'],['jocs-count','🔢 COMPTEM JUNTS']].map(([a,t])=>`<button type="button" class="f2-btn jocs-menu-btn" data-action="${a}">${t}</button>`).join('')+'</div>','<p>TRIA UN JOC!</p>',f2back(),'taller','jocs-hub')}
function jocsEnteredViaChestHub(){return !!(jocs.puzle.viaChestHub||state.history.includes('libraryChestHub'))}
function jocsChestPuzleThumbHtml(){const img='pipa-portada.webp';const grid=[0,1,2,3].map(o=>{const row=Math.floor(o/2),col=o%2;return `<span class="jocs-puzle-piece jocs-chest-puzle-mini" style="background-image:url('${img}');background-size:200% 200%;background-position:${col?'100%':'0%'} ${row?'100%':'0%'}" aria-hidden="true"></span>`}).join('');return `<span class="jocs-lupa-card-thumb jocs-chest-puzle-thumb" aria-hidden="true"><span class="jocs-puzle-grid jocs-chest-puzle-grid" style="--n:2">${grid}</span></span>`}
function libraryChestHubScene(){const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('jocs-chest-puzle','PUZZLE DE PORTADA',jocsChestPuzleThumbHtml())}${typeof marPipa!=='undefined'?jocsLupaCard('mar-pipa','LA MAR DE NA PIPA',marPipa.thumb()):''}${bibPasseCard()}</div>`;return f2Scene('EL COFRE DE JOCS',menu,'<p>TRIA UN JOC DEL COFRE!</p>','','biblioteca','jocs-lupa jocs-chest-hub')}
const JOCS_LUPA_OMBRES_WALL='imagenes/jocs-ombres/jocs-ombres-paret.webp';
const JOCS_LUPA_OMBRES_SHADOWS=[{src:'imagenes/jocs-ombres/jocs-ombres-silueta-GAT.webp',x:26,y:36,w:20},{src:'imagenes/jocs-ombres/jocs-ombres-silueta-DRAC.webp',x:66,y:54,w:24},{src:'imagenes/jocs-ombres/jocs-ombres-silueta-CONILL.webp',x:46,y:70,w:18}];
const JOCS_LUPA_DIF_BASE='imagenes/jocs-diferencies/jocs-diferencies-torre-base.webp';
const JOCS_LUPA_DIF_MARKS=[{x:30,y:26,w:9},{x:56,y:20,w:8},{x:42,y:52,w:10},{x:70,y:46,w:9}];
function jocsLupaPosStyle(x,y,w){return `left:${x}%;top:${y}%;width:${w}%;transform:translate(-50%,-50%)`}
function jocsLupaOmbresThumbHtml(){const shadows=JOCS_LUPA_OMBRES_SHADOWS.map(s=>`<img class="jocs-lupa-shadow" src="${s.src}" alt="" decoding="async" draggable="false" style="${jocsLupaPosStyle(s.x,s.y,s.w)}">`).join('');return `<span class="jocs-lupa-card-thumb" aria-hidden="true"><img class="jocs-lupa-card-bg" src="${JOCS_LUPA_OMBRES_WALL}" alt="" decoding="async" draggable="false">${shadows}</span>`}
function jocsLupaDifThumbHtml(){const marks=JOCS_LUPA_DIF_MARKS.map(m=>`<span class="dif-mark jocs-lupa-dif-mark" style="${jocsLupaPosStyle(m.x,m.y,m.w)}" aria-hidden="true"></span>`).join('');return `<span class="jocs-lupa-card-thumb" aria-hidden="true"><img class="jocs-lupa-card-bg" src="${JOCS_LUPA_DIF_BASE}" alt="" decoding="async" draggable="false">${marks}</span>`}
function jocsLupaCard(action,label,thumb){return `<button type="button" class="jocs-lupa-card" data-action="${action}">${thumb}<span class="jocs-lupa-card-label">${strip(label)}</span></button>`}
function jocsLupaMenuScene(){const detThumb=typeof jocsLupaDetectiuThumbHtml==='function'?jocsLupaDetectiuThumbHtml():'';const detCard=detThumb?jocsLupaCard('jocs-lupa-detectiu','EL PETIT DETECTIU',detThumb):'';const menu=`<div class="jocs-lupa-menu">${jocsLupaCard('jocs-lupa-ombres','LES OMBRES TRAPELLES',jocsLupaOmbresThumbHtml())}${jocsLupaCard('jocs-lupa-diferencies','TROBA LES 7 DIFERÈNCIES',jocsLupaDifThumbHtml())}${detCard}</div>`;return f2Scene('LA LUPA MÀGICA',menu,'<p>TRIA UNA AVENTURA DE LA TORRE!</p>',f2btn('← TORNA A LA TORRE','end-jocs-lupa'),'torre','jocs-lupa')}
function pocioKey(a,b){return [a,b].sort().join('|')}
function ensurePocio(cb){
 if(jocs.pocio.data)return cb();
 if(jocs.pocio.load){jocs.pocio.load.then(cb);return}
 jocs.pocio.load=fetch(POCIO_URL).then(r=>r.json()).then(d=>{jocs.pocio.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR LA POCIÓ');cb()});
}
function pocioPrep(d){
 const ingredient=id=>{
  const item=d.ingredients.find(x=>x.id===id);
  return item?`<img class="access02-ingredient" src="${strip(item.img)}" alt="">`:'';
 };
 const preview=`${ingredient('barret')}<img class="access02-pot" src="${strip(d.caldero)}" alt="">${ingredient('ploma')}`;
 return access02Scene('LA POCIÓ EQUIVOCADA','torre',preview,
  'TRIA DOS INGREDIENTS I MESCLA’LS. QUINA SORPRESA T’ESPERA?',
  'pocio-begin','pocio-close');
}
function pocioExit(){
 resetPocio();
 const i=state.history.lastIndexOf('bolaMagicaHub');
 if(i>=0)state.history.length=i;
 nav('bolaMagicaHub');
}
function resetPocio(){clearTimeout(jocs.pocio.timer);jocs.pocio.sel=[];jocs.pocio.mixing=false;jocs.pocio.result=null}
// Receptes descobertes durant aquesta sessió de joc.
const pocioBook=new Set();
function jocsPocioScene(){
 const d=jocs.pocio.data;
 if(!d){ensurePocio(()=>{if(state.place==='jocsPocio')render()});return f2Scene('LA POCIÓ EQUIVOCADA','<p class="conte-wait">CARREGANT...</p>','','','torre','jocs-pocio')}
 if(!jocs.pocio.playing)return pocioPrep(d);
 const {sel,mixing,result}=jocs.pocio;
 const count=Object.keys(d.reaccions).length;
 const recipe=sel.map(id=>d.ingredients.find(ing=>ing.id===id));
 const known=sel.length===2&&pocioBook.has(pocioKey(...sel));
 const progress=`${pocioBook.size} DE ${count} POCIONS`;
 const hint=mixing?'XUP-XUP…':!sel.length?'TRIA DOS INGREDIENTS.':sel.length===1?'TRIA’N UN ALTRE.':known?'JA LA CONEIXES. LA REPETIM?':'UNA MESCLA NOVA!';
 let art='';
 if(jocs.pocio.result){
  const r=jocs.pocio.result;
  art=`<div class="pocio-stage"><div class="pocio-recipe">${recipe.map(o=>strip(o.nom)).join(" + ")}</div><img class="pocio-fx" src="${strip(r.img)}" alt=""><p class="pocio-text">${strip(r.text)}</p></div>`;
 }else{
  const drops=mixing?recipe.map(o=>`<img class="pocio-drop" src="${strip(o.img)}" alt="">`).join(''):'';
  const cal=d.caldero?`<div class="pocio-brew"><img class="pocio-caldero" src="${strip(d.caldero)}" alt="Calderó">${drops}</div>`:'';
  const freshIds=d.ingredients.filter(o=>sel.length===1&&o.id!==sel[0]&&!pocioBook.has(pocioKey(sel[0],o.id))).map(o=>o.id);
  const tip=sel.length!==1?hint:freshIds.length?'✦ MESCLA NOVA · '+hint:'JA HAS PROVAT TOTES LES MESCLES AMB AQUEST INGREDIENT.';
  const ings=d.ingredients.map(ing=>{const on=sel.includes(ing.id);
   const fresh=freshIds.includes(ing.id);
   return `<button type="button" class="pocio-ing ${on?'chosen':''}" data-pocio-ing="${ing.id}" aria-pressed="${on}" ${mixing?'disabled':''}>${fresh?'<span class="pocio-new" aria-label="Mescla nova">✦</span>':''}<img src="${strip(ing.img)}" alt=""><span>${strip(ing.nom)}</span></button>`}).join('');
  art=`<div class="pocio-stage ${jocs.pocio.mixing?'pocio-stage--mix':''}">${cal}<div class="pocio-ing-wrap">${ings}</div><p class="pocio-hint">${tip}</p></div>`;
 }
 const actions=jocs.pocio.result?(f2btn('↻ UNA ALTRA','reset-jocs-pocio')+f2btn('✨ GENIAL!','end-jocs-pocio')):`<button class="f2-btn" data-action="jocs-pocio-mix" ${sel.length!==2||mixing?'disabled':''}>MESCLAR!</button>`+f2btn('↻ NETEJA','reset-jocs-pocio');
 return f2Scene('LA POCIÓ EQUIVOCADA',art,`<p>${pocioBook.size===count?'✦ HAS DESCOBERT TOTES LES POCIONS!':result&&jocs.pocio.discovery?'✦ NOVA! · '+progress:progress}</p>`,actions,'torre','jocs-pocio');
}
function pocioPick(id){
 if(jocs.pocio.mixing||jocs.pocio.result||!jocs.pocio.data)return;
 const i=jocs.pocio.sel.indexOf(id);
 if(i>=0){jocs.pocio.sel.splice(i,1);render();return}
 if(jocs.pocio.sel.length>=2)jocs.pocio.sel.shift();
 jocs.pocio.sel.push(id);render();
}
function pocioMix(){
 const d=jocs.pocio.data;
 if(!d||jocs.pocio.result||jocs.pocio.mixing||jocs.pocio.sel.length!==2)return;
 const k=pocioKey(jocs.pocio.sel[0],jocs.pocio.sel[1]);
 jocs.pocio.mixing=true;render();
 jocs.pocio.timer=setTimeout(()=>{if(state.place!=='jocsPocio')return;jocs.pocio.discovery=!pocioBook.has(k);if(d.reaccions[k])pocioBook.add(k);jocs.pocio.result=d.reaccions[k]||d.defecte;jocs.pocio.mixing=false;render()},920);
}
function jocsCountScene(){if(!jocs.count.items.length)setupJocsCount();const n=jocs.count.touched.size,g=jocs.count.goal;const items=jocs.count.items.map((em,i)=>`<button type="button" class="jocs-count-item ${jocs.count.touched.has(i)?'touched':''}" data-jocs-count="${i}" aria-label="Objecte ${i+1}" ${jocs.count.touched.has(i)?'disabled':''}>${em}</button>`).join('');const opts=jocsShuffle([g,Math.max(1,g-1),g+1].filter((v,i,a)=>a.indexOf(v)===i)).slice(0,3).map(v=>`<button type="button" class="f2-btn" data-jocs-pick="${v}">${v}</button>`).join('');const won=jocs.count.picked===g;return f2Scene('COMPTEM JUNTS!',`<div class="jocs-count-stage">${items}</div><div class="jocs-count-ask"><p>QUANTS N’HI HA?</p><div class="jocs-count-opts">${opts}</div></div>`,`<p>${won?'MOLT BÉ! ERA '+g+'!':jocs.count.picked&&jocs.count.picked!==g?'PROVA UNA ALTRA XIFRA!':'TOCA CADA OBJECTE I DESPRÉS TRIA EL NÚMERO.'}</p>`,(won?f2btn('🌟 MOLT BÉ!','end-jocs-count'):'')+f2btn('↻ UNA ALTRA','reset-jocs-count')+f2back(),'taller','jocs-count')}
function resetOmbres(){ombresClearAuto();const {data,load}=jocs.ombres;if(jocs.ombres.targetId)ombresLastTargetId=jocs.ombres.targetId;ombresEnsureSession();jocs.ombres={data,load,lx:42,ly:52,found:new Set(),stars:0,missionIndex:0,phase:'pickLevel',targetId:null,usedTargets:[],activeSecrets:[],inLightWrong:new Set(),nopeShake:new Set(),wrongMsgId:null,wrongMsgTimer:null,playingLevel:0,starPop:false,sessionId:null,levelVictoryRecorded:false}}
function difCfg(){return jocs.diferencies.data||{}}
function difScenes(){const c=difCfg();if(Array.isArray(c.scenes)&&c.scenes.length)return c.scenes;if(c.scene)return [{id:'biblioteca',label:'La biblioteca',...c.scene}];return[]}
function difSceneDiffs(s){return Array.isArray(s?.diffs)?s.diffs:[]}
function difDefsActives(list){return (list||[]).filter(d=>!d.decoyOnly)}
function difDefsDecoys(list){return (list||[]).filter(d=>d.decoyOnly)}
function difScenePlayable(s){const n=s?.perRound??difCfg().perRound??5;return difDefsActives(difSceneDiffs(s)).length>=n}
function difPickSceneId(){const scenes=difScenes().filter(difScenePlayable);if(!scenes.length)return null;const forced=jocs.diferencies.context?.mode==='missio'&&jocs.diferencies.context.forcedSceneId;if(forced&&scenes.some(s=>s.id===forced))return forced;if(scenes.length===1)return scenes[0].id;let pool=scenes.map(s=>s.id);const fresh=pool.filter(id=>!difRecentScenes.includes(id));if(fresh.length)pool=fresh;const id=pool[Math.floor(Math.random()*pool.length)];difLastSceneId=id;difRecentScenes=[id,...difRecentScenes.filter(x=>x!==id)].slice(0,Math.min(difRoundsGoal(),scenes.length-1));return id}
function difScene(){const scenes=difScenes(),id=jocs.diferencies.sceneId||scenes[0]?.id;return scenes.find(s=>s.id===id)||scenes[0]||null}
function difAll(){return difDefsActives(difSceneDiffs(difScene()))}
function difDecoyPool(){return difDefsDecoys(difSceneDiffs(difScene()))}
function difSpots(d){return d?.spots?.length?d.spots:(d?.x!=null?[{x:d.x,y:d.y,w:d.w,r:d.r||8}]:[])}
function difSampleZone(z){const loX=Math.min(z.x0,z.x1),hiX=Math.max(z.x0,z.x1),loY=Math.min(z.y0,z.y1),hiY=Math.max(z.y0,z.y1);return {x:loX+Math.random()*(hiX-loX),y:loY+Math.random()*(hiY-loY),w:z.w,r:z.r||8}}
function difBuildPlacement(d){if(d.zones?.length){const z=d.zones[Math.floor(Math.random()*d.zones.length)],s=difSampleZone(z);return {id:d.id,img:d.img,message:d.message,...s}}const spots=difSpots(d),s=spots[Math.floor(Math.random()*spots.length)];return {id:d.id,img:d.img,message:d.message,x:s.x,y:s.y,w:s.w,r:s.r||8}}
function difSpotDist(){const sc=difScene();return sc?.minSpotDist||difCfg().minSpotDist||DIF_MIN_SPOT_DIST}
function difPerRound(){const sc=difScene();return sc?.perRound||difCfg().perRound||5}
function difRoundsGoal(){const c=difCfg();return Math.min(4,Math.max(1,Math.floor(c.roundsPerSession)||4))}
function difSessionRoundIndex(){const d=jocs.diferencies||{};return Math.max(0,Math.min(3,Math.max(Number.isFinite(d.missionIndex)?d.missionIndex:0,Number.isFinite(d.stars)?d.stars:0)))}
function difPerRoundDecoys(){const sc=difScene(),v=sc?.perRoundDecoys??difCfg().perRoundDecoys??1,floor=Math.max(0,Math.min(4,Math.floor(v))),fromSession=Math.min(4,difSessionRoundIndex()+1);return Math.max(floor,fromSession)}
function difPlacementsOk(list){const minD=difSpotDist();for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const dx=list[i].x-list[j].x,dy=list[i].y-list[j].y;if(Math.hypot(dx,dy)<minD)return false}return true}
function difSig(list){const sc=jocs.diferencies.sceneId||'';return sc+'|'+list.map(p=>`${p.id}@${Math.round(p.x)}@${Math.round(p.y)}`).sort().join('|')}
function difPickRound(){const pool=difAll(),decPool=difDecoyPool(),n=Math.min(difPerRound(),pool.length),dcN=Math.min(difPerRoundDecoys(),decPool.length);for(let t=0;t<300;t++){const sh=jocsShuffle(pool),picked=sh.slice(0,n),active=picked.map(difBuildPlacement);if(!difPlacementsOk(active))continue;let decoys=[];if(dcN>0){const shD=jocsShuffle(decPool),decoysP=shD.slice(0,dcN).map(difBuildPlacement);if(!difPlacementsOk(active.concat(decoysP)))continue;decoys=decoysP}const sig=difSig(active.concat(decoys));if(sig!==difLastSig||t>200){difLastSig=sig;return {active,decoys}}}return difGreedyRound(pool,decPool,n,dcN)}
function difGreedyRound(activePool,decPool,n,dcN){let bestA=[],bestD=[];for(let t=0;t<200&&(bestA.length<n||bestD.length<dcN);t++){const placedA=[];for(const d of jocsShuffle(activePool)){if(placedA.length>=n)break;for(let k=0;k<12;k++){const p=difBuildPlacement(d);if(difPlacementsOk(placedA.concat(p))){placedA.push(p);break}}}let placedD=[];for(const d of jocsShuffle(decPool)){if(placedD.length>=dcN)break;for(let k=0;k<12;k++){const p=difBuildPlacement(d);if(difPlacementsOk(placedA.concat(placedD).concat(p))){placedD.push(p);break}}}if(placedA.length>bestA.length||(placedA.length===bestA.length&&placedD.length>bestD.length)){bestA=placedA;bestD=placedD}}return {active:bestA.slice(0,n),decoys:bestD.slice(0,dcN)}}
function difNextRoundBtnLabel(){const cfg=difCfg(),n=jocs.diferencies.stars+1,tpl=cfg.nextRoundBtn||'BUSCA MÉS SECRETS NIVELL {n}';return strip(tpl.replace(/\{n\}/g,String(n)))}
function difStartRound(){const d=jocs.diferencies,{data,load,stars,missionIndex,phase:prevPh}=d,sceneId=difPickSceneId();d.sceneId=sceneId;const round=difPickRound(),first=difNeedsStartBtn(),holdDone=!first&&(prevPh==='sceneDone'||prevPh==='found'),phase=first?'ready':(holdDone?'sceneDone':'loading');d.pendingRound=holdDone?round:null;Object.assign(d,{data,load,sceneId,stars,missionIndex,phase,starPop:false,lastMsg:'',assetsReady:false});if(!holdDone){d.active=round.active;d.decoys=round.decoys;d.found=new Set()}difPreloadRound()}
function difAdvanceRound(){const goal=difRoundsGoalEffective();if(jocs.diferencies.stars>=goal){jocs.diferencies.phase='completed';return}jocs.diferencies.missionIndex=Math.min(goal-1,jocs.diferencies.missionIndex+1);difStartRound()}
function resetDiferencies(){difClearAuto();const {data,load,context,sessionId:prevSid}=jocs.diferencies;const ctx=context?.mode==='missio'?context:difContextLliure();const keepSid=ctx.mode==='missio'?(f2.granMissio?.sessionId||prevSid):null;jocs.diferencies={data,load,context:ctx,sceneId:null,active:[],decoys:[],found:new Set(),stars:0,missionIndex:0,phase:'ready',starPop:false,lastMsg:'',sessionId:keepSid||difSessionIdNew(),sessionVictoryRecorded:false,assetsReady:false,pendingRound:null};difStartRound()}
function ensureDiferencies(cb){if(jocs.diferencies.data)return cb();if(jocs.diferencies.load){jocs.diferencies.load.then(cb);return}jocs.diferencies.load=fetch(DIFERENCIES_URL).then(r=>r.json()).then(d=>{jocs.diferencies.data=d;cb()}).catch(()=>{notify('NO PUC CARREGAR LES DIFERÈNCIES');cb()})}
function difStarsHtml(){const n=jocs.diferencies.stars,pop=jocs.diferencies.starPop,slots=Math.max(1,difRoundsGoal());return Array.from({length:slots},(_,i)=>i).map(i=>`<span class="ombres-star ${i<n?'ombres-star--on':''} ${i===n-1&&pop?'ombres-star--pop':''}" aria-hidden="true"><svg class="ombres-star-svg" viewBox="0 0 64 64"><path d="M32 5 39 25 61 27 45 42 51 63 32 52 13 63 19 42 3 27 25 25Z"/></svg></span>`).join('')}
function difHeadHtml(){const cfg=difCfg(),ph=jocs.diferencies.phase;if(ph==='completed'||ph==='sceneDone'||ph==='loading'||ph==='ready')return'';const n=jocs.diferencies.active.length,f=jocs.diferencies.found.size,count=n?`<p class="dif-round-count">${f} / ${n}</p>`:'';return `<div class="dif-head"><div class="dif-head-row"><div class="ombres-stars" aria-label="${strip(cfg.starsLabel||'Estrelles')}">${difStarsHtml()}</div>${count}</div></div>`}
function difStartBtnHtml(){const cfg=difCfg(),ready=!!jocs.diferencies.assetsReady,lbl=strip(cfg.startBtn||'COMENÇAR NIVELL 1'),dis=ready?'':' disabled',busy=ready?'':' aria-busy="true"';return `<button type="button" class="f2-btn ombres-level-btn ombres-level-btn--primary" data-action="dif-start-round"${dis}${busy}>${lbl}</button>`}
function difGuideFriend(){const cfg=difCfg(),sc=difScene()||{};return {img:strip(cfg.guideChar||sc.doneChar||'imagenes/personatges/personatge-guineu.webp'),name:strip(cfg.guideCharName||sc.doneCharName||'En Rosset')}}
function difGuideHtml(msg){const g=difGuideFriend(),hint=strip(msg||difCfg().startHint||difCfg().hint||'MIRA ELS DOS QUADRES. TOCA LA DIFERÈNCIA!');if(!hint)return'';return `<div class="ombres-prep-guide ombres-prep-guide--entry dif-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${g.img}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`}
function difPrepDemoSpots(sc){return difDefsActives(difSceneDiffs(sc)).slice(0,2).map(d=>{const spots=difSpots(d),s=spots[0];if(!s)return null;return {id:d.id,img:d.img,x:s.x,y:s.y,w:s.w,r:s.r||8}}).filter(Boolean)}
function difPrepPanelDemoHtml(side,base,spots){const extra=side==='right'?spots.map(s=>`<img class="dif-overlay" src="${strip(s.img)}" alt="" decoding="async" draggable="false" style="${difOverlayStyle(s)}">`).join(''):'';const marks=side==='right'?spots.map(difMarkHtml).join(''):'';return `<div class="dif-prep-panel dif-prep-panel--${side}" aria-hidden="true"><span class="dif-prep-frame"><img class="dif-prep-base" src="${strip(base)}" alt="" decoding="async" draggable="false">${extra}${marks}</span></div>`}
function difPrepStageDemoHtml(){const sc=difScene()||{},base=strip(sc.base||''),spots=difPrepDemoSpots(sc);if(!base||!spots.length)return'';return `<div class="dif-prep-stage" aria-hidden="true">${difPrepPanelDemoHtml('left',base,spots)}${difPrepPanelDemoHtml('right',base,spots)}</div>`}
function difReadyHtml(){const cfg=difCfg(),head=strip(cfg.title||'TROBA LES 7 DIFERÈNCIES'),hint=strip(cfg.startHint||cfg.hint||'MIRA ELS DOS QUADRES. TOCA LA DIFERÈNCIA!'),titleId='dif-prep-title',core=`<div class="dif-prep-core">${difPrepStageDemoHtml()}</div>`,primary=difStartBtnHtml();return `<div class="dif-ready dif-ready--dif-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="dif-ready-title visually-hidden">${head}</p>${core}${difGuideHtml(hint)}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`}
function difOverlayStyle(d){return `left:${d.x}%;top:${d.y}%;width:${d.w}%;transform:translate(-50%,-50%)`}
function difMarkHtml(d){return `<span class="dif-mark" style="${difOverlayStyle(d)}" aria-hidden="true"></span>`}
function difDecoysHtml(decoys){return (decoys||[]).map(d=>`<img class="dif-overlay dif-overlay--pair" src="${strip(d.img)}" alt="" draggable="false" style="${difOverlayStyle(d)}">`).join('')}
function difPanelHtml(side,base,overlays,decoys){const marks=overlays.filter(d=>jocs.diferencies.found.has(d.id)).map(difMarkHtml).join('');const extra=side==='right'?overlays.filter(d=>!jocs.diferencies.found.has(d.id)).map(d=>`<img class="dif-overlay" src="${strip(d.img)}" alt="" draggable="false" style="${difOverlayStyle(d)}">`).join(''):'';return `<button type="button" class="dif-panel" data-dif-panel="${side}" aria-label="${side==='left'?'Quadre esquer':'Quadre dret'}"><span class="dif-frame"><img class="dif-base" src="${strip(base)}" alt="" draggable="false">${difDecoysHtml(decoys)}${extra}${marks}</span></button>`}
function difGaMissionDoneHtml(){
  const sc=difScene()||{};
  const where=sc.label?strip(sc.label).toUpperCase():'LA BIBLIOTECA';
  const inner=typeof gaMissioVictoryHtml==='function'?gaMissioVictoryHtml(`HAS TROBAT LES 7 DIFERÈNCIES A ${where}!`):'';
  return `<div class="dif-done dif-done--gran-missio">${inner}</div>`;
}
function difGaMissioActiva(){const ctx=jocs.diferencies?.context||{};return ctx.returnPlace==='granAventura'||f2.granMissio?.activitatId==='diferencies'}
function difDoneHtml(final){const cfg=difCfg(),sc=difScene()||{},ga=difGaMissioActiva();if(ga)return difGaMissionDoneHtml();const bg=strip(sc.base||''),bgStyle=bg?` style="--dif-done-bg:url('${bg}')"`:"",lit=jocs.diferencies.stars,stars=`<div class="ombres-celebrate-stars dif-done-stars" aria-label="${jocsSessionLevelStarsAriaLabel(lit)}">${jocsSessionLevelStarsHtml(lit,jocs.diferencies.starPop)}</div>`,sec=difGaReturnBtn();if(final){const titleId='dif-done-title',tower=strip(cfg.celebrateTower||'imagenes/torre.webp'),head=strip(cfg.completedTitle||'QUATRE ESTRELLES MÀGIQUES!'),sub=strip(cfg.completedMsg||'HAS COMPLETAT ELS QUATRE NIVELLS! LA TORRE BRILLA GRÀCIES A TU!');const primary=ombresLevelBtn('TORNA A JUGAR','dif-replay-session','primary'),btns=`<div class="dif-done-btns ombres-level-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div>`;return `<div class="dif-done dif-done--final" role="region" aria-labelledby="${titleId}"${bgStyle}><div class="dif-done-card dif-done-card--final"><p id="${titleId}" class="dif-done-headline">${head}</p>${stars}<p class="dif-done-final">${sub}</p><img class="dif-done-tower" src="${tower}" alt="" draggable="false">${btns}</div></div>`}const secretsId='dif-done-secrets',nextAct=jocs.diferencies.pendingRound?.active||[],secretsLbl=strip(cfg.nextSecretsLabel||'CERCA AQUESTS SECRETS:'),previews=nextAct.map(d=>`<img class="dif-done-obj dif-done-obj--preview" src="${strip(d.img)}" alt="" draggable="false">`).join(''),secretsBlock=nextAct.length?`<div class="dif-done-secrets"><p id="${secretsId}" class="dif-done-secrets-label">${secretsLbl}</p><div class="dif-done-objs dif-done-objs--row dif-done-objs--preview" aria-labelledby="${secretsId}">${previews}</div></div>`:'',primary=ombresLevelBtn(difNextRoundBtnLabel(),'dif-next','primary'),btns=`<div class="dif-done-btns ombres-level-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div>`,regionLbl=nextAct.length?`aria-labelledby="${secretsId}"`:`aria-label="${strip(cfg.roundDoneTitle||'Nivell completat')}"`;return `<div class="dif-done dif-done--round" role="region" ${regionLbl}><div class="dif-done-card dif-done-card--round">${stars}${secretsBlock}${btns}</div></div>`}
function difDist(px,py,d){return Math.hypot(px-d.x,py-d.y)}
function difTryTap(clientX,clientY,panel){if(jocs.diferencies.phase!=='searching')return false;const r=(panel.querySelector('.dif-frame')||panel).getBoundingClientRect();const x=(clientX-r.left)/r.width*100,y=(clientY-r.top)/r.height*100;const active=jocs.diferencies.active.filter(d=>!jocs.diferencies.found.has(d.id));for(const d of active){if(difDist(x,y,d)<=d.r){jocs.diferencies.found.add(d.id);jocs.diferencies.lastMsg=d.message||'';const goal=jocs.diferencies.active.length;if(jocs.diferencies.found.size>=goal){const goalR=difRoundsGoalEffective();jocs.diferencies.stars=Math.min(goalR,jocs.diferencies.stars+1);jocs.diferencies.starPop=true;jocs.diferencies.phase='found';const ctx=jocs.diferencies.context||difContextLliure();if(ctx.mode==='missio')difRegisterMissionVictory();else if(jocs.diferencies.stars>=difRoundsGoal())difRegisterSessionVictory();difScheduleAdvance()}return true}}return false}
function difJocsSceneCls(ga,prep,compact){const c=ga?'jocs-diferencies jocs-diferencies--gran-missio':'jocs-diferencies';if(prep)return `${c} jocs-diferencies--prep`;if(compact)return `${c} jocs-diferencies--round-done`;return c}
function jocsDiferenciesScene(){const cfg=difCfg(),ga=difGaMissioActiva();const title=ga?'DIFERÈNCIES · LA GRAN AVENTURA':strip(cfg.title||'TROBA LES 7 DIFERÈNCIES');if(!jocs.diferencies.data){ensureDiferencies(()=>{if(state.place==='jocsDiferencies')render()});return f2Scene('','<p class="conte-wait">CARREGANT...</p>','',f2back(),'torre',difJocsSceneCls(ga,true))}if(!jocs.diferencies.active.length)resetDiferencies();const ph=jocs.diferencies.phase,d=jocs.diferencies;if(ph==='loading')return f2Scene('','<p class="conte-wait">CARREGANT...</p>','',jocsTowerTrailBackBtn('end-jocs-diferencies'),'torre',difJocsSceneCls(ga,true));const sc=difScene(),base=sc?.base||'',overlays=d.active,decoys=d.decoys||[],completed=ph==='completed',done=ph==='sceneDone',celebrating=completed||done,preloadHold=done&&d.pendingRound&&!d.assetsReady,sceneTitle=celebrating||ga?'':(sc?.label?` · ${strip(sc.label)}`:'');if(ph==='ready'){const head=strip(cfg.title||'TROBA LES 7 DIFERÈNCIES');return universVidrePrepScene(head,difReadyHtml(),'torre',difJocsSceneCls(ga,true))}const panels=`<div class="dif-stage">${difPanelHtml('left',base,overlays,decoys)}${difPanelHtml('right',base,overlays,decoys)}</div>`;let doneH=celebrating?difDoneHtml(completed):'';if(preloadHold)doneH=doneH.replace(/class="dif-done/,'class="dif-done dif-done--preloading');const stage=celebrating?doneH:`<div class="dif-play">${difHeadHtml()}${panels}</div>`;const actions=celebrating?'':jocsTowerTrailBackBtn('end-jocs-diferencies'),compact=celebrating&&!ga;return f2Scene(compact?'':title+sceneTitle,stage,'',actions,'torre',difJocsSceneCls(ga,false,compact))}
function ombresDist(s){const dx=s.x-jocs.ombres.lx,dy=s.y-jocs.ombres.ly;return Math.hypot(dx,dy)}
function ombresInRadius(s){return ombresDist(s)<=s.r}
function ombresIsTarget(s){return s.id===jocs.ombres.targetId}
function ombresLight(s,prev){const d=ombresDist(s),r=s.r,p=prev||'dim';if(ombresIsTarget(s)){if(jocs.ombres.found.has(s.id))return'lit';if(d<=r)return'lit';if(p==='peek'){if(d<=r*1.7)return'peek';return'dim'}if(d<=r*1.35)return'peek';return'dim'}if(d<=r)return'near';if(d<=r*1.35)return'peek';return'dim'}
function ombresFigBody(s){const color=ombresIsTarget(s)&&s.color?`<img class="ombres-color" src="${strip(s.color)}" alt="" decoding="async" draggable="false">`:'';return `<div class="ombres-fig-pic"><img class="ombres-silueta" src="${strip(s.img)}" alt="" decoding="async" draggable="false">${color}</div>`}
function ombresFigClass(s,st){const t=ombresIsTarget(s),scoped=!t&&jocs.ombres.inLightWrong&&jocs.ombres.inLightWrong.has(s.id),wrongMsg=!t&&jocs.ombres.wrongMsgId===s.id,nope=!t&&jocs.ombres.nopeShake&&jocs.ombres.nopeShake.has(s.id),sway=t?' ombres-fig--sway':'',noTeach=t&&jocs.ombres.phase==='searching'&&!ombresTeachTap();return `ombres-fig ombres-fig--${st}${sway}${t?' ombres-fig--target':' ombres-fig--distractor'}${t&&jocs.ombres.phase==='found'?' ombres-fig--got':''}${noTeach?' ombres-fig--no-teach':''}${scoped?' ombres-fig--scoped':''}${wrongMsg?' ombres-fig--wrong-msg':''}${nope?' ombres-fig--nope':''}`}
function ombresFigCap(s,st){if(!ombresIsTarget(s)){if(jocs.ombres.wrongMsgId===s.id)return strip(ombresMissions().wrong||'UPS! NO SOM JO!');return''}if(st==='lit'&&!jocs.ombres.found.has(s.id))return ombresTeachTap()?strip(ombresMissions().tapHint||"TOCA'M!"):'';return st==='lit'?strip(s.reveal||''):st==='peek'?strip(s.peek||''):''}
function ombresFigHtml(s){const st=ombresLight(s);return `<figure data-ombres-id="${strip(s.id)}" data-ombres-st="${st}" class="${ombresFigClass(s,st)}" style="left:${s.x}%;top:${s.y}%;--sway:${s.sway||4}s">${ombresFigBody(s)}<figcaption>${ombresFigCap(s,st)}</figcaption></figure>`}
function ombresPaintFig(el,s,st){const cn=ombresFigClass(s,st);if(el.className!==cn)el.className=cn;const prevSt=el.getAttribute('data-ombres-st');if(prevSt!==st)el.setAttribute('data-ombres-st',st);const capText=ombresFigCap(s,st),cap=el.querySelector('figcaption');if(cap&&cap.textContent!==capText)cap.textContent=capText}
function ombresNopeStart(id,wall){const el=wall.querySelector(`[data-ombres-id="${id}"]`);if(!el)return;const shake=jocs.ombres.nopeShake||(jocs.ombres.nopeShake=new Set()),s=ombresSecrets().find(x=>x.id===id);if(el._ombresNopeT){clearTimeout(el._ombresNopeT);el._ombresNopeT=null}shake.add(id);ombresNopeBump(el.querySelector('.ombres-fig-pic'));if(s)ombresPaintFig(el,s,el.getAttribute('data-ombres-st')||'dim');el._ombresNopeT=setTimeout(()=>{shake.delete(id);el._ombresNopeT=null;if(s)ombresPaintFig(el,s,el.getAttribute('data-ombres-st')||'dim');ombresNopeBump(el.querySelector('.ombres-fig-pic'))},OMBRES_NOPE_MS)}
function ombresTrackWrongLight(){const tid=jocs.ombres.targetId,prevIn=jocs.ombres.inLightWrong||new Set(),nextIn=new Set(),shake=[],exited=[];ombresSecrets().forEach(s=>{if(s.id!==tid&&ombresInRadius(s))nextIn.add(s.id)});nextIn.forEach(id=>{if(!prevIn.has(id))shake.push(id)});prevIn.forEach(id=>{if(!nextIn.has(id))exited.push(id)});jocs.ombres.inLightWrong=nextIn;return {shake,exited}}
function ombresPaintFoot(){}
function ombresPaintLight(){const wall=app.querySelector('[data-ombres-wall]');if(!wall)return;wall.style.setProperty('--lx',jocs.ombres.lx+'%');wall.style.setProperty('--ly',jocs.ombres.ly+'%');const w=wall.clientWidth,h=wall.clientHeight,anchor=wall.querySelector('[data-ombres-anchor]');if(anchor&&w&&h)anchor.style.transform=`translate3d(${jocs.ombres.lx/100*w}px,${jocs.ombres.ly/100*h}px,0)`;const wrong=jocs.ombres.phase==='searching'?ombresTrackWrongLight():{shake:[],exited:[]};ombresSecrets().forEach(s=>{const el=wall.querySelector(`[data-ombres-id="${s.id}"]`);if(!el)return;const prev=el.getAttribute('data-ombres-st')||'dim',st=ombresLight(s,prev);ombresPaintFig(el,s,st)});wrong.exited.forEach(id=>{const el=wall.querySelector(`[data-ombres-id="${id}"]`);ombresClearNopeFig(el);const s=ombresSecrets().find(x=>x.id===id);if(el&&s)ombresPaintFig(el,s,el.getAttribute('data-ombres-st')||'dim')});wrong.shake.forEach(id=>ombresNopeStart(id,wall))}
function ombresBack(cfg){const w=cfg.wall?`<img class="ombres-brick-art" src="${strip(cfg.wall)}" alt="" decoding="async" draggable="false">`:'';return `<div class="ombres-back">${OMBRES_BRICKS}${w}</div>`}
function ombresPrepBackdropHtml(){return '<div class="ombres-prep" aria-hidden="true"></div>'}
function ombresPlayWallHtml(cfg,list){const figs=list.map(ombresFigHtml).join('');const lightCore=`<div class="ombres-glow"></div><div class="ombres-sparkles">${[0,1,2,3,4].map(i=>`<span style="--mi:${i}"></span>`).join('')}</div>${ombresLupa(cfg)}`;return `<div class="ombres-wall" data-ombres-wall style="--lx:${jocs.ombres.lx}%;--ly:${jocs.ombres.ly}%">${ombresBack(cfg)}<div class="ombres-screen">${figs}</div><div class="ombres-veil-base" aria-hidden="true"></div><div class="ombres-light-anchor" data-ombres-anchor aria-hidden="true">${lightCore}</div><div class="ombres-curtain ombres-curtain--l" aria-hidden="true"></div><div class="ombres-curtain ombres-curtain--r" aria-hidden="true"></div></div>`}
function ombresTryFind(tap){if(jocs.ombres.phase!=='searching'||!tap)return false;const tid=jocs.ombres.targetId,s=ombresSecrets().find(x=>x.id===tid);if(!s||!ombresInRadius(s)||jocs.ombres.found.has(tid))return false;jocs.ombres.found.add(tid);jocs.ombres.stars=Math.min(3,jocs.ombres.stars+1);jocs.ombres.starPop=true;jocs.ombres.phase='found';ombresEnsureSession();if(!f2.ombresSession.adventureTargets.includes(tid))f2.ombresSession.adventureTargets.push(tid);ombresSaveSession();if(typeof progresRegistraOmbresObjectiu==='function')progresRegistraOmbresObjectiu(s,personatgeList());if(jocs.ombres.stars===3)ombresRegisterLevelVictory();else jocs.ombres.nextTargetId=ombresPickTarget(tid);return true}
function ombresTapWrong(clientX,clientY){if(jocs.ombres.phase!=='searching')return false;const wall=app.querySelector('[data-ombres-wall]');if(!wall)return false;const r=wall.getBoundingClientRect(),px=(clientX-r.left)/r.width*100,py=(clientY-r.top)/r.height*100,tid=jocs.ombres.targetId,hit=ombresSecrets().find(s=>s.id!==tid&&Math.hypot(s.x-px,s.y-py)<=s.r);if(!hit)return false;jocs.ombres.wrongMsgId=hit.id;if(jocs.ombres.wrongMsgTimer)clearTimeout(jocs.ombres.wrongMsgTimer);ombresNopeStart(hit.id,wall);jocs.ombres.wrongMsgTimer=setTimeout(()=>{jocs.ombres.wrongMsgId=null;jocs.ombres.wrongMsgTimer=null;if(state.place==='jocsOmbres')ombresPaintLight()},OMBRES_WRONG_MSG_MS);return true}
function ombresReveal(){if(ombresTryFind(true))render();else ombresPaintLight()}
function ombresMove(clientX,clientY,tap){const wall=app.querySelector('[data-ombres-wall]');if(!wall)return;const r=wall.getBoundingClientRect();jocs.ombres.lx=Math.max(3,Math.min(97,(clientX-r.left)/r.width*100));jocs.ombres.ly=Math.max(3,Math.min(97,(clientY-r.top)/r.height*100));if(ombresTryFind(tap)){render();return}if(tap&&ombresTapWrong(clientX,clientY)){ombresPaintLight();return}ombresPaintLight()}
function ombresLupa(cfg){const src=cfg.lupa?`<img class="ombres-lupa-art" src="${strip(cfg.lupa)}" alt="" draggable="false">`:'';return `${src}<span class="ombres-lantern" aria-hidden="true"></span>`}
function ombresTorreSceneBg(){return `background-image:linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${IMG('torre')}');background-size:cover;background-position:center`}
function ombresF2Scene(headHTML,stageHTML,footHTML,actions,prep){if(prep){const m=ombresMissions(),head=strip(m.title||'LES OMBRES TRAPELLES'),inner=`${headHTML}${stageHTML}`;return universVidrePrepScene(head,inner,'torre','f2-scene--ombres f2-scene--ombres-prep')}const title=`<h2 class="ombres-title">${ombresGaTitle()}</h2>`;const bg=ombresTorreSceneBg();return `<div class="f2-scene f2-scene--ombres" style="${bg}">${topbar(state.place)}<div class="f2-window f2-window--ombres">${title}${headHTML}<div class="f2-illustrated f2-illustrated--ombres">${stageHTML}</div><div class="f2-story f2-story--ombres">${footHTML}</div><div class="f2-actions f2-actions--ombres">${actions}</div></div></div>`}
function jocsOmbresScene(){
 const cfg=ombresCfg();
 const inGa=!!(f2.granMissio?.activitatId==='ombres');
 if(!jocs.ombres.data){ensureOmbres(()=>{if(state.place==='jocsOmbres')render()});return ombresF2Scene('','<p class="conte-wait">CARREGANT...</p>','',f2back(),true)}
 ombresEnsureSession();
 const ph=jocs.ombres.phase;
 if(!jocs.ombres.activeSecrets.length&&ph!=='pickLevel'&&ph!=='briefing')ombresPrepMission();
 const list=ombresSecrets(),levelDone=ph==='levelDone',pickLevel=ph==='pickLevel',found=ph==='found',prep=ombresFullPrepEntry(),compactDone=levelDone&&!inGa;
 let stage='';
 if(levelDone)stage=ombresLevelDoneHtml();
 else if(pickLevel)stage=ombresPickLevelHtml();
 else if(ph==='briefing')stage=ombresBriefingHtml();
 else stage=ombresPlayWallHtml(cfg,list)+(found?ombresFoundPopHtml():'');
 const head=ombresHeadHtml();
 let actions='';
 if(levelDone)actions='';
 else if(pickLevel)actions=jocsTowerTrailBackBtn('end-jocs-ombres');
 else actions=jocsTowerTrailBackBtn('end-jocs-ombres');
 const sceneHtml=ombresF2Scene(head,stage,'',actions,prep||compactDone);
 return inGa?sceneHtml.replace('f2-scene--ombres','f2-scene--ombres f2-scene--gran-missio'):sceneHtml;
}
const JOCS_TOWER_TRAIL=new Set(['jocsLupa','jocsOmbres','jocsDiferencies','jocsDetectiu','jocs','jocsCount','jocsPuzle','jocsPocio','pairs','bolaMagicaHub','bolaAmaga','bolaMida','bolaInreves','bolaDisbarats']);
function trimHistoryBeforeTower(){while(state.history.length&&JOCS_TOWER_TRAIL.has(state.history[state.history.length-1]))state.history.pop();if(state.history[state.history.length-1]==='tower')state.history.pop()}
function jocsReturnToLupa(){while(state.history.length&&state.history[state.history.length-1]!=='jocsLupa')state.history.pop();nav('jocsLupa')}
function leaveTo(place){if(place==='jocsLupa'){jocsReturnToLupa();return}nav(place)}
function jocsReturnToTower(){trimHistoryBeforeTower();nav('tower')}
Object.assign(SCENES,{marPipa:()=>marPipa.scene(),jocs:jocsMenuScene,jocsCount:jocsCountScene,jocsPuzle:jocsPuzleScene,jocsPocio:jocsPocioScene,jocsOmbres:jocsOmbresScene,jocsLupa:jocsLupaMenuScene,jocsDiferencies:jocsDiferenciesScene,libraryChestHub:libraryChestHubScene});
const hotspotJocs=hotspot;
hotspot=function(id){if(state.place==='workshop'&&id==='search'){go('jocs');return}if(state.place==='tower'&&id==='lupa'){go('jocsLupa');return}return hotspotJocs(id)};
const actionJocs=action;
action=function(id){switch(id){
case'jocs-search':go('search');return;
case'jocs-count':go('jocsCount');return;
case'jocs-puzle':jocs.puzle.viaChestHub=false;jocs.puzle.pick=true;go('jocsPuzle');return;
case'mar-pipa':if(state.place==='libraryChestHub'&&bibCofreObert())marPipa.intro();return;
case'mar-play':if(state.place==='marPipa')marPipa.begin();return;
case'mar-exit':if(state.place==='marPipa')marPipa.exit();return;
case'jocs-chest-puzle':jocs.puzle.viaChestHub=true;jocs.puzle.pick=true;go('jocsPuzle');return;
case'library-chest-hub-exit':back();return;
case'jocs-puzle-back-hub':leaveTo('libraryChestHub');return;
case'pocio-begin':if(state.place==='jocsPocio'){jocs.pocio.playing=true;render()}return;
case'pocio-close':pocioExit();return;
case'back':if(state.place==='jocsPocio')return pocioExit();break;
case'home':if(state.place==='jocsPocio')resetPocio();break;
case'jocs-pocio':resetPocio();jocs.pocio.playing=false;go('jocsPocio');return;
case'jocs-pocio-mix':pocioMix();return;
case'end-jocs-pocio':remember('jocs-pocio');pocioExit();return;
case'reset-jocs-pocio':resetPocio();render();return;
case'end-jocs-count':notify('HAS COMPTAT MOLT BÉ!');remember('jocs-count');nav('workshop');return;
case'end-jocs-puzle':notify('PUZZLE FET!');remember('jocs-puzle');if(jocsEnteredViaChestHub()){leaveTo('libraryChestHub');return}nav('workshop');return;
case'reset-jocs-count':setupJocsCount();jocsPuzleSel=null;render();return;
case'jocs-puzle-level-2':case'jocs-puzle-level-3':case'jocs-puzle-level-4':
 jocs.puzle.gridSize=Number(id.slice(-1));render();return;
case'puz-book-0':case'puz-book-1':case'puz-book-2':case'puz-book-3':
case'puz-book-4':case'puz-book-5':case'puz-book-6':
 jocs.puzle.img=jocsPuzleCovers()[Number(id.slice(-1))].img;render();return;
case'puz-pick':jocs.puzle.pick=true;render();return;
case'puz-hint':jocsPuzleHint();return;
case'puz-next':{
 const covers=jocsPuzleCovers(),i=covers.findIndex(c=>c.img===jocs.puzle.img);
 jocs.puzle.img=covers[(i+1)%covers.length].img;
 setupJocsPuzle();render();return;
}
case'reset-jocs-puzle':setupJocsPuzle();render();return;
case'end-jocs-ombres':ombresClearAuto();ombresEnsureSession();ombresSaveSession();if(!ombresActivitatsRuntimeOn()&&f2.ombresSession.levelsCompleted?.includes(3)&&!state.unlocked['jocs-ombres']){notify(strip(ombresMissions().completedTitle||'TRES ESTRELLES!'));remember('jocs-ombres')}if(jocsEnteredViaLupa()&&!jocsOmbresGaActive()){leaveTo('jocsLupa');return}jocsReturnToTower();return;
case'ombres-begin-search':ombresClearAuto();if(!jocs.ombres.activeSecrets.length)ombresPrepMission('searching');else{jocs.ombres.phase='searching';ombresResetLight()}render();return;
case'ombres-nova-aventura':ombresNovaAventura();render();return;
case'ombres-next-mission':ombresClearAuto();jocs.ombres.starPop=false;ombresAdvanceMission();render();return;
case'ombres-finish-level':ombresClearAuto();jocs.ombres.starPop=false;ombresOnLevelComplete();render();return;
case'ombres-replay-level':ombresStartLevel(ombresPlayingLevel());render();return;
case'ombres-replay-all':ombresNovaAventura();render();return;
case'ombres-replay-session':ombresStartLevel(ombresPlayingLevel());render();return;
case'ombres-play-level-0':ombresStartLevel(0);render();return;
case'ombres-play-level-1':ombresStartLevel(1);render();return;
case'ombres-play-level-2':ombresStartLevel(2);render();return;
case'ombres-play-level-3':ombresStartLevel(3);render();return;
case'reset-jocs-ombres':resetOmbres();render();return;
case'jocs-lupa-ombres':resetOmbres();ensureOmbres(()=>go('jocsOmbres'));return;
case'jocs-lupa-diferencies':ensureDiferencies(()=>{difPrepareFreeSession();resetDiferencies();go('jocsDiferencies')});return;
case'jocs-lupa-detectiu':if(typeof pdEnterFromLupa==='function')pdEnterFromLupa();else go('jocsDetectiu');return;
case'pd-back-lupa':if(typeof pdLeaveScene==='function')pdLeaveScene();else go('jocsLupa');return;
case'pd-comencar':if(typeof pdComencar==='function')pdComencar();return;
case'pd-pick-aventura-1':if(typeof pdPickAventura==='function')pdPickAventura('1');return;
case'pd-pick-aventura-2':if(typeof pdPickAventura==='function')pdPickAventura('2');return;
case'pd-continua-aventura-2':if(typeof pdContinuaNousMisteris==='function')pdContinuaNousMisteris();else if(typeof pdPickAventura==='function')pdPickAventura('2');return;
case'pd-seguent-cas':if(typeof pdSeguentCas==='function')pdSeguentCas();return;
case'end-jocs-lupa':jocsReturnToTower();return;
case'end-jocs-diferencies':difClearAuto();if(jocs.diferencies.context?.returnPlace==='granAventura'){if(typeof granAventuraUiReturnHub==='function'){granAventuraUiReturnHub();return}}if(!difActivitatsRuntimeOn()&&jocs.diferencies.stars>=difRoundsGoal()&&!state.unlocked['jocs-diferencies']){notify(strip(difCfg().completedTitle||'QUATRE ESTRELLES MÀGIQUES!'));remember('jocs-diferencies')}if(jocsEnteredViaLupa()&&!difGaMissioActiva()){leaveTo('jocsLupa');return}jocsReturnToTower();return;
case'dif-start-round':if(!jocs.diferencies.assetsReady)return;difClearAuto();jocs.diferencies.phase='searching';render();return;
case'dif-next':if(!jocs.diferencies.assetsReady)return;difClearAuto();{const pr=jocs.diferencies.pendingRound;if(pr){jocs.diferencies.active=pr.active;jocs.diferencies.decoys=pr.decoys;jocs.diferencies.pendingRound=null;jocs.diferencies.found=new Set();jocs.diferencies.phase='searching';render();return}}difAdvanceRound();render();return;
case'dif-replay-session':difClearAuto();difPrepareFreeSession();resetDiferencies();render();return;
case'dif-replay':difClearAuto();resetDiferencies();render();return;
}return actionJocs(id)};
const backJocs=back;
back=function(){if(state.place==='jocsPuzle'&&jocsEnteredViaChestHub()){leaveTo('libraryChestHub');return}backJocs()};
const renderJocs=render;
render=function(){renderJocs();jocsBind();if(typeof pdBind==='function')pdBind()};
let ombresRaf=0,ombresPtr=null;
function jocsBind(){if(typeof marPipa!=='undefined')marPipa.bind();app.querySelectorAll('[data-jocs-count]').forEach(el=>el.addEventListener('click',()=>{jocs.count.touched.add(Number(el.dataset.jocsCount));render()}));app.querySelectorAll('[data-jocs-pick]').forEach(el=>el.addEventListener('click',()=>{if(jocs.count.touched.size<jocs.count.goal){notify('PRIMER TOCA TOTS ELS OBJECTES!');return}jocs.count.picked=Number(el.dataset.jocsPick);render()}));app.querySelectorAll('[data-jocs-puz]').forEach(el=>el.addEventListener('click',()=>jocsPuzleTap(Number(el.dataset.jocsPuz))));app.querySelectorAll('[data-pocio-ing]').forEach(el=>el.addEventListener('click',()=>pocioPick(el.dataset.pocioIng)));const wall=app.querySelector('[data-ombres-wall]');if(wall&&!wall.dataset.ombresBound){wall.dataset.ombresBound='1';const ombresWallOk=()=>jocs.ombres.phase==='searching';const flush=()=>{ombresRaf=0;if(ombresPtr){ombresMove(ombresPtr[0],ombresPtr[1]);ombresPtr=null}};const mv=e=>{if(!ombresWallOk())return;if(e.pointerType==='mouse'&&e.buttons===0)return;ombresPtr=[e.clientX,e.clientY];if(!ombresRaf)ombresRaf=requestAnimationFrame(flush)};let tap0=null;const dragOff=()=>wall.classList.remove('ombres-wall--drag');wall.addEventListener('pointerdown',e=>{if(!ombresWallOk())return;tap0=[e.clientX,e.clientY];wall.classList.add('ombres-wall--drag');wall.setPointerCapture(e.pointerId);ombresMove(e.clientX,e.clientY)});wall.addEventListener('pointermove',mv);wall.addEventListener('pointerup',e=>{dragOff();if(!ombresWallOk())return;const t=tap0;tap0=null;if(t&&Math.hypot(e.clientX-t[0],e.clientY-t[1])<14)ombresMove(e.clientX,e.clientY,true)});wall.addEventListener('pointercancel',dragOff);if(ombresWallOk())ombresPaintLight();if(jocs.ombres.starPop)setTimeout(()=>{jocs.ombres.starPop=false;const el=app.querySelector('.ombres-star--pop');if(el)el.classList.remove('ombres-star--pop')},700)}
app.querySelectorAll('[data-dif-panel]').forEach(el=>{if(el.dataset.difBound)return;el.dataset.difBound='1';el.addEventListener('pointerdown',e=>{if(difTryTap(e.clientX,e.clientY,el)){render();if(jocs.diferencies.starPop)setTimeout(()=>{jocs.diferencies.starPop=false;render()},700)}})})}