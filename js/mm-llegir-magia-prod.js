'use strict';
/* LLEGIR FA MÀGIA v2 — motor producció (integrat biblioteca) */
const MM_LM_UI = 'imagenes/jocs-monstre/ui/';
const MM_LM_DATA_URL = 'data/monstre-menja.json';
const MM_LM_DEMANDES_URL = 'data/demandes-llegir-magia-v1.json';
const MM_LM_REACTIONS_URL = 'data/monstre-menja-reaccions-prototip.json';
const MM_LM_LAYOUT_URL = 'data/monstre-menja-layout.json';
function mmLmAsset(name){return MM_LM_UI + name;}
function mmLmRepoUrl(rel){
  if(!rel)return '';
  const s=String(rel).replace(/^\//,'');
  if(/^https?:\/\//i.test(s))return s;
  return s;
}

const FLY_MS = 300;
const CHEW_MS = 350;
const REACTION_MS = 650;
const REACTION_MS_FASTIC = 900;
const WRONG_SHAKE_MS = 420;
const MM_LM_STENCH_OVERLAY = {
  fitxer: 'imagenes/jocs-monstre/monstret-acc-nuvolet-olor.webp',
  mode: 'overlay',
  clau: 'nuvolet-olor',
  ancoratgePct: { x: 60, y: 24 },
};
function accessoryHasStench(acc) {
  const f = String(acc?.fitxer || '').toLowerCase();
  return f.includes('nuvolet-olor') || f.includes('fum-nasal');
}
function ensureFasticStenchAccessories(react) {
  if (!react || react.postura !== 'fastic') return;
  if (!Array.isArray(react.accessoris)) react.accessoris = [];
  if (react.accessoris.some(accessoryHasStench)) return;
  react.accessoris = [MM_LM_STENCH_OVERLAY, ...react.accessoris];
}
function reactionDurationMs(postura) {
  return postura === 'fastic' ? REACTION_MS_FASTIC : REACTION_MS;
}
let mmLmGameTimers = [];
function clearGameTimers() {
  mmLmGameTimers.forEach((t) => clearTimeout(t));
  mmLmGameTimers = [];
}
function scheduleGame(ms, fn) {
  const id = setTimeout(fn, ms);
  mmLmGameTimers.push(id);
  return id;
}
function mergeReactionBranch(base, patch) {
  const out = { ...(base || {}) };
  if (!patch) return out;
  if (patch.postura) out.postura = patch.postura;
  if (patch.text) out.text = patch.text;
  if (patch.movimentProposat && (!out.movimentProposat || out.movimentProposat === 'cap')) {
    out.movimentProposat = patch.movimentProposat;
  }
  if (Array.isArray(patch.accessoris) && patch.accessoris.length && !(out.accessoris?.length)) {
    out.accessoris = patch.accessoris;
  }
  if (!out.accessoris) out.accessoris = [];
  if (!out.movimentProposat) out.movimentProposat = 'cap';
  return out;
}
function mergePrototypeReactions(official, proto) {
  const merged = JSON.parse(JSON.stringify(official?.reaccionsPerParaula || {}));
  for (const [id, branches] of Object.entries(proto?.reaccionsPerParaula || {})) {
    merged[id] = merged[id] || {};
    for (const branch of ['encert', 'error']) {
      merged[id][branch] = mergeReactionBranch(merged[id][branch], branches[branch]);
    }
  }
  return merged;
}
function mmLmRequestRender() {
  mmLmProdRender();
}
function mmLmHasData() {
  return !!(mmLmState.data && mmLmState.layout);
}
const LEVEL_NAMES = ['EXPLORADORA', 'AVENTURERA', 'INVESTIGADORA', 'MESTRA DE LA MÀGIA'];
const CARD_SKINS = {
  default: 'assets/monstret-ui-card-frame.svg',
  focus: 'assets/monstret-ui-card-focus.svg',
  drag: 'assets/monstret-ui-card-drag.svg',
  correcte: 'assets/monstret-ui-card-correcte.svg',
  incorrecte: 'assets/monstret-ui-card-incorrecte.svg',
  revelada: 'assets/monstret-ui-card-revelada.svg'
};

const mmLmState = {
  data: null,
  layout: null,
  screen: 'menu',
  level: 0,
  roundStars: 0,
  roundIndex: 0,
  sessionCompleted: [],
  demanda: null,
  slotIds: [],
  revealed: {},
  pistaUsed: false,
  posture: 'famolenc',
  reactionText: '',
  blockInput: false,
  accessories: [],
  moviment: '',
  usedDemandes: [],
  focusCard: null,
  drag: null,
  showHelp: false,
  devNavOpen: false,
  chewPhase: false,
  reactionPhase: false,
  eatenCardId: null,
  lastVerdictOk: null,
  reactionCanContinue: false,
  reactionVerdictOk: null,
  pendingReactionOk: null,
  overlay: null,
  demandHadError: false,
  gaMode: false,
  gaEncerts: 0,
  lastSuccessWordId: null,
  errorBanner: false,
  wrongPickCardId: null,
  postWrongShake: false
};

function mmLmRoot(){return app.querySelector('[data-mm-lm-host]');}
const root = { get innerHTML(){return mmLmRoot()?.innerHTML||''}, set innerHTML(v){const el=mmLmRoot();if(el)el.innerHTML=v}, querySelector(s){return mmLmRoot()?.querySelector(s)}, querySelectorAll(s){return mmLmRoot()?.querySelectorAll(s)||[]}};
const mmLmNavStub = { get innerHTML(){return ''}, set innerHTML(_){}, querySelector(){return null}, querySelectorAll(){return []}};

function pctBox(box, refW, refH) {
  const [x, y, w, h] = box;
  return {
    left: (x / refW) * 100,
    top: (y / refH) * 100,
    width: (w / refW) * 100,
    height: (h / refH) * 100
  };
}

function cardWordClass(word) {
  const t = String(word || '');
  if (t.includes(' ')) return ' mmpt-card-word--multiline';
  if (t.length >= 10) return ' mmpt-card-word--wide';
  if (t.length >= 7) return ' mmpt-card-word--med';
  return '';
}

/** Màxim 2 línies: salt només entre paraules (mai partir lletres). */
function formatCardWord(word) {
  const t = String(word || '').trim().toUpperCase();
  if (!t.includes(' ')) return t;
  const parts = t.split(/ +/).filter(Boolean);
  if (parts.length <= 2) return parts.join('\n');
  const mid = Math.ceil(parts.length / 2);
  return `${parts.slice(0, mid).join(' ')}\n${parts.slice(mid).join(' ')}`;
}

function poolMap() {
  const m = {};
  (mmLmState.data?.pool?.entrades || []).forEach((e) => { m[e.id] = e; });
  return m;
}

function demandesNivell(n) {
  return (mmLmState.protoDemandes || mmLmState.data?.demandes || []).filter((d) => d.nivell === n);
}

function pickDemanda() {
  const lvl = mmLmState.gaMode ? (mmLmState.protoGa?.nivellForcat || 1) : mmLmState.level + 1;
  const pool = demandesNivell(lvl);
  const qaFix = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('qaDemanda') : '';
  if (qaFix) {
    const fix = pool.find((d) => d.id === qaFix);
    if (fix) {
      if (!mmLmState.usedDemandes.includes(fix.id)) mmLmState.usedDemandes.push(fix.id);
      return fix;
    }
  }
  let cand = pool.filter((d) => !mmLmState.usedDemandes.includes(d.id));
  if (!cand.length) {
    mmLmState.usedDemandes = [];
    cand = pool.slice();
  }
  const pick = cand[Math.floor(Math.random() * cand.length)];
  if (pick) mmLmState.usedDemandes.push(pick.id);
  return pick;
}

function reactionFor(wordId, ok) {
  const rx = mmLmState.data?.reaccionsPerParaula?.[wordId];
  const branch = rx?.[ok ? 'encert' : 'error'] || (ok ? rx?.encert : rx?.error);
  if (branch) return { ...branch };
  return ok
    ? { postura: 'content', accessoris: [], movimentProposat: 'cap' }
    : { postura: 'fastic', accessoris: [], movimentProposat: 'shake' };
}

/** Només postura, accessoris i moviment — sense globus de text JSON. */
function applyReactionVisual(react) {
  const branch = react
    ? { ...react, accessoris: Array.isArray(react.accessoris) ? react.accessoris.slice() : [] }
    : { accessoris: [] };
  ensureFasticStenchAccessories(branch);
  mmLmState.reactionText = '';
  mmLmState.posture = branch.postura || mmLmState.posture;
  mmLmState.accessories = branch.accessoris;
  mmLmState.moviment = branch.movimentProposat || '';
}

function clearReactionVisual() {
  mmLmState.reactionPhase = false;
  mmLmState.reactionText = '';
  mmLmState.accessories = [];
  mmLmState.moviment = '';
  mmLmState.reactionVerdictOk = null;
}

function dismissSuccessOverlay() {
  if (!mmLmState.overlay) return;
  clearGameTimers();
  const kind = mmLmState.overlay;
  mmLmState.overlay = null;
  mmLmState.blockInput = false;
  mmLmApplyToJocs();
  const mm=jocs.monstreMenja;
  if (kind === 'ga') {
    if(!mm.missionVictoryRecorded){
      mm.missionVictoryRecorded=true;
      const sid=mm.sessionId;
      if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,mode:'missio',missioId:mm.context?.missioId||null,nivell:0});
    }
    mm.phase='gaVictory';
    mmLmRequestRender();
    return;
  }
  if (kind === 'level') {
    if(!mm.levelVictoryRecorded){
      mm.levelVictoryRecorded=true;
      mmApplyLevelUnlock(mmLmState.level);
      const sid=mm.sessionId;
      if(sid&&typeof activitatCompleta==='function')activitatCompleta('monstre-menja',{sessionId:sid,nivell:mmLmState.level,mode:'lliure'});
    }
  }
  if (kind === 'level') {
    if (mmLmState.level < 3) {
      mmLmStartLevel(mmLmState.level + 1);
      return;
    }
    mm.phase='levelDone';
    mmLmRequestRender();
    return;
  }
  setupRound();
  mmLmRequestRender();
}

function postureSrc(name) {
  const p = mmLmState.data?.postures?.[name];
  return mmLmRepoUrl(p || `imagenes/jocs-monstre/monstret-${name}.webp`);
}

function optCount() {
  const ov = mmLmState.protoOpcions || mmLmState.data?.opcionsPerNivell;
  return ov?.[String(mmLmState.level + 1)] || 3;
}

function layoutSlots() {
  const n = optCount();
  const key = String(Math.min(6, Math.max(3, mmLmState.slotIds.length || n)));
  return mmLmState.layout?.cards?.[key] || mmLmState.layout.cards['6'];
}

function setupRound() {
  const d = pickDemanda() || demandesNivell(mmLmState.level + 1)[0];
  if (!d) return false;
  mmLmState.demanda = d;
  const ids = d.opcions.slice();
  for (let i = ids.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  mmLmState.slotIds = ids;
  mmLmState.revealed = {};
  mmLmState.pistaUsed = false;
  mmLmState.posture = 'famolenc';
  mmLmState.reactionText = '';
  mmLmState.blockInput = false;
  mmLmState.accessories = [];
  mmLmState.moviment = '';
  mmLmState.focusCard = null;
  mmLmState.chewPhase = false;
  mmLmState.reactionPhase = false;
  mmLmState.eatenCardId = null;
  mmLmState.lastVerdictOk = null;
  mmLmState.reactionCanContinue = false;
  mmLmState.pendingReactionOk = null;
  mmLmState.demandHadError = false;
  mmLmState.overlay = null;
  mmLmState.errorBanner = false;
  mmLmState.wrongPickCardId = null;
  mmLmState.lastSuccessWordId = null;
  clearGameTimers();
  return true;
}

function mmLmStartLevel(idx) {
  clearGameTimers();
  const mmGa = jocs.monstreMenja;
  mmLmState.gaMode = typeof mmGaActive === 'function' ? mmGaActive() : false;
  mmLmState.gaEncerts = mmGa?.encerts || 0;
  mmLmState.level = Math.max(0, Math.min(3, idx));
  mmLmState.roundStars = 0;
  mmLmState.roundIndex = 0;
  mmLmState.screen = 'play';
  const mm=jocs.monstreMenja;
  mm.playingLevel=mmLmState.level;
  mm.stars=0;
  mm.phase='playing';
  mm.levelVictoryRecorded=false;
  setupRound();
  mmLmRequestRender();
}

function renderNav() {
  const extra = mmLmState.devNavOpen
    ? `
    <button type="button" data-nav="menu">MENÚ PROVA</button>
    <button type="button" data-nav="gallery">35 PARAULES</button>
    <button type="button" data-nav="0">NIVELL 1</button>
    <button type="button" data-nav="1">NIVELL 2</button>
    <button type="button" data-nav="2">NIVELL 3</button>
    <button type="button" data-nav="3">NIVELL 4</button>`
  : '';
  mmLmNavStub.innerHTML = `
    <button type="button" data-nav="toggle-dev" aria-expanded="${mmLmState.devNavOpen}">PROVA</button>${extra}
  `;
  mmLmNavStub.querySelector('[data-nav="toggle-dev"]')?.addEventListener('click', () => {
    mmLmState.devNavOpen = !mmLmState.devNavOpen;
    });
  mmLmNavStub.querySelectorAll('button[data-nav]:not([data-nav="toggle-dev"])').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-nav');
      if (v === 'menu') { clearGameTimers(); mmLmState.screen = 'menu'; mmLmRequestRender(); return; }
      if (v === 'gallery') { mmLmState.screen = 'gallery'; mmLmRequestRender(); return; }
      startLevel(Number(v));
    });
  });
}

function renderMenu() {
  return `
    <div class="mmpt-stage-wrap mmpt-stage-wrap--prod">
      <div class="mmpt-panel mmpt-gallery" style="max-width:560px;margin:20px auto">
        <h2>LLEGIR FA MÀGIA — prototip aïllat</h2>
        <p>Targetes només paraula · encert pantalla Ombres · error amb banner · pista després del primer error.</p>
        <div class="mmpt-panel-btns">
          ${[0, 1, 2, 3].map((i) => `<button type="button" data-lvl="${i}">NIVELL ${i + 1} · ${LEVEL_NAMES[i]}</button>`).join('')}
        </div>
        <p style="margin-top:14px"><button type="button" data-go="ga">MODE GRAN AVENTURA (simulat)</button></p>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-lvl]').forEach((b) => b.addEventListener('click', () => {
    mmLmState.gaMode = false;
    startLevel(Number(b.getAttribute('data-lvl')));
  }));
  root.querySelector('[data-go="ga"]')?.addEventListener('click', () => {
    mmLmState.gaMode = true;
    mmLmState.gaEncerts = 0;
    startLevel(0);
  });
}

function renderGallery() {
  const entries = mmLmState.data?.pool?.entrades || [];
  root.innerHTML = `
    <div class="mmpt-gallery">
      <h2>35 paraules — lectura en targeta (majúscules, fins 2 línies)</h2>
      <div class="mmpt-gallery-grid">
        ${entries.map((e) => `<div class="mmpt-gallery-item${cardWordClass(e.paraula)}">${formatCardWord(e.paraula)}</div>`).join('')}
      </div>
    </div>
  `;
}

function starsHtml(lit, max = 3) {
  return [0, 1, 2].slice(0, max).map((i) =>
    `<span class="mmpt-lm-star ${i < lit ? 'mmpt-lm-star--on' : ''}" aria-hidden="true"></span>`
  ).join('');
}

function sessionStarsHtml(lit) {
  return [0, 1, 2, 3].map((i) =>
    `<span class="mmpt-lm-star mmpt-lm-star--sess ${i < lit ? 'mmpt-lm-star--on' : ''}" aria-hidden="true"></span>`
  ).join('');
}

function renderLevelDone() {
  const lvl = mmLmState.level;
  const head = lvl === 3 ? 'HAS SUPERAT TOTS ELS NIVELLS!' : `NIVELL ${lvl + 1} SUPERAT!`;
  return `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-lm-done" role="region">
        <div class="mmpt-lm-done-card">
          <p class="mmpt-lm-headline">${head}</p>
          <div class="mmpt-lm-stars" aria-label="Nivells">${sessionStarsHtml(lvl + 1)}</div>
          <div class="mmpt-lm-btns">
            ${lvl < 3 ? '<button type="button" data-next="1">SEGÜENT NIVELL</button>' : ''}
            <button type="button" data-next="menu">TORNA AL MENÚ</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('[data-next="1"]')?.addEventListener('click', () => startLevel(lvl + 1));
  root.querySelector('[data-next="menu"]')?.addEventListener('click', () => { mmLmState.screen = 'menu'; mmLmState.gaMode = false; mmLmRequestRender(); });
}

function boxStyle(box) {
  const refW = mmLmState.layout.stage[0];
  const refH = mmLmState.layout.stage[1];
  const p = pctBox(box, refW, refH);
  return `left:${p.left}%;top:${p.top}%;width:${p.width}%;height:${p.height}%`;
}

function mmLmBuildPlayHtml() {
  const L = mmLmState.layout;
  const refW = L.stage[0];
  const refH = L.stage[1];
  const bg = mmLmRepoUrl(mmLmState.data?.escenari?.fons || 'imagenes/jocs-monstre/monstret-escenari-fons.webp');
  const slots = layoutSlots();
  const pmap = poolMap();
  const demandTail = L.demandTail;
  const tailP = pctBox([demandTail[0], demandTail[1], demandTail[2], demandTail[3]], refW, refH);

  const decors = (mmLmState.data?.decorAnimable || []).map((d, i) =>
    `<img class="mmpt-dec mmpt-dec--${d.anim || 'none'}" src="${mmLmRepoUrl(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;--mmpt-dec-delay:${(i * 0.32).toFixed(2)}s" draggable="false">`
  ).join('');

  const postures = ['famolenc', 'menjant', 'content', 'sorpres', 'fastic'];
  const postureLayers = postures.map((p) =>
    `<img class="mmpt-posture ${p === mmLmState.posture ? 'is-on' : ''}" data-posture="${p}" src="${postureSrc(p)}" alt="" draggable="false">`
  ).join('');

  const accHtml = mmLmState.accessories.map((a) => {
    const x = a.ancoratgePct?.x ?? 50;
    const y = a.ancoratgePct?.y ?? 50;
    let cls = 'mmpt-acc';
    if (a.mode === 'overlay') cls += ' mmpt-acc--overlay';
    if (a.clau === 'bigotis') cls += ' mmpt-acc--bigotis';
    if (a.clau === 'catalog-mini') cls += ' mmpt-acc--catalog-mini';
    if (a.clau === 'nuvolet-olor' || accessoryHasStench(a)) cls += ' mmpt-acc--stench';
    if (a.mode === 'al-costat') cls += ' mmpt-acc--costat';
    if (a.mode === 'volant' || a.mode === 'particules') cls += ' mmpt-acc--volant';
    if (a.variant === 'error') cls += ' mmpt-acc--error';
    const postureAttr = mmLmState.posture ? ` data-posture="${mmLmState.posture}"` : '';
    return `<img class="${cls}"${postureAttr} src="${mmLmRepoUrl(a.fitxer)}" alt="" style="left:${x}%;top:${y}%" draggable="false">`;
  }).join('');

  let movCls = '';
  if (mmLmState.chewPhase) movCls = ' mmpt-figure--chew';
  else if (mmLmState.moviment && mmLmState.moviment !== 'cap') movCls = ` mmpt-figure--${mmLmState.moviment}`;

  const cards = mmLmState.slotIds.map((id, idx) => {
    const ent = pmap[id];
    const wordRaw = ent?.paraula || id.toUpperCase();
    const word = formatCardWord(wordRaw);
    const box = slots[idx] || slots[slots.length - 1];
    let extra = ' mmpt-card--llegir';
    if (mmLmState.focusCard === id) extra += ' mmpt-card--focus';
    if (mmLmState.drag?.moved && mmLmState.drag?.id === id) extra += ' mmpt-card--drag';
    if (mmLmState.eatenCardId === id) extra += ' mmpt-card--eaten';
    if (mmLmState.wrongPickCardId === id) extra += ' mmpt-card--wrong-pick f2-pick-shake';
    return `<button type="button" class="mmpt-card${extra}" data-card="${id}" style="${boxStyle(box)}" ${mmLmState.blockInput || mmLmState.overlay ? 'disabled' : ''}><span class="mmpt-card-word mmpt-card-word--llegir${cardWordClass(wordRaw)}">${word}</span></button>`;
  }).join('');

  const pista = mmLmState.pistaUsed && mmLmState.demanda?.pista
    ? `<p class="mmpt-pista-text">${mmLmState.demanda.pista}</p>` : '';

  const hudStars = mmLmState.gaMode
    ? `<span class="mmpt-hud-ga">ENCERTS: ${mmLmState.gaEncerts} / ${mmLmState.protoGa?.objectiuEncerts || 4}</span>`
    : starsHtml(mmLmState.roundStars);

  const hintStyle = boxStyle(L.hint);
  const pistaHidden = mmLmState.gaMode ? !mmLmState.demandHadError : !mmLmState.demanda?.pista;
  const pistaCls = `mmpt-btn-pista mmpt-layer--interactive${pistaHidden ? ' mmpt-btn-pista--ocult' : ''}`;

  const stageCls = [
    'mmpt-stage--llegir',
    mmLmState.reactionPhase ? 'mmpt-stage--reaction' : '',
    mmLmState.reactionPhase && mmLmState.reactionVerdictOk === false ? 'mmpt-stage--verdict-error' : '',
    mmLmState.reactionPhase && mmLmState.posture ? `mmpt-stage--posture-${mmLmState.posture}` : '',
    mmLmState.chewPhase ? 'mmpt-stage--chew' : '',
    mmLmState.overlay ? 'mmpt-stage--overlay' : '',
    (mmLmState.reactionPhase && mmLmState.reactionVerdictOk === false) || mmLmState.postWrongShake
      ? 'f2-stage-shake'
      : ''
  ].filter(Boolean).join(' ');

  return `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-stage${stageCls ? ` ${stageCls}` : ''}" data-stage>
        <img class="mmpt-bg" src="${bg}" alt="" draggable="false" decoding="async">
        ${decors}
        <div class="mmpt-figure-wrap" style="${boxStyle(L.figure)}">
          <div class="mmpt-figure${movCls}" data-figure>
            <div class="mmpt-postures">${postureLayers}</div>
            ${accHtml}
          </div>
        </div>
        <div class="mmpt-demand-box mmpt-layer" style="${boxStyle(L.demand)}">
          <p class="mmpt-demand-text">${mmLmState.demanda?.text || ''}</p>${pista}
        </div>
        <img class="mmpt-tail-demand mmpt-layer" src="${mmLmAsset('monstret-ui-globus-cua-demand.svg')}" alt="" style="left:${tailP.left}%;top:${tailP.top}%;width:${tailP.width}%" draggable="false">
        <div class="mmpt-hud mmpt-hud--min mmpt-layer" style="${boxStyle(L.hud)}">${hudStars}</div>
        <button type="button" class="${pistaCls}" style="${hintStyle}" ${mmLmState.pistaUsed || mmLmState.blockInput || pistaHidden ? 'disabled' : ''} data-pista>UNA PISTA</button>
        ${cards}
        ${successOverlayHtml()}
      </div>
    </div>
  `;
}

let decorPulseLoopStarted = false;

/** Decor ocasional sense distreure (només prototip). */
function scheduleDecorPulse() {
  if (decorPulseLoopStarted) return;
  decorPulseLoopStarted = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const decs = () => [...(root.querySelector('[data-stage]')?.querySelectorAll('.mmpt-dec') || [])];
  const tick = () => {
    if (mmLmState.screen !== 'play' || mmLmState.reactionPhase || mmLmState.chewPhase || mmLmState.focusCard || mmLmState.drag) {
      setTimeout(tick, 4000 + Math.random() * 5000);
      return;
    }
    const list = decs();
    if (list.length) {
      const el = list[Math.floor(Math.random() * list.length)];
      el.classList.add('mmpt-dec--pulse-once');
      setTimeout(() => el.classList.remove('mmpt-dec--pulse-once'), 1400);
    }
    setTimeout(tick, 5500 + Math.random() * 6500);
  };
  setTimeout(tick, 3200);
}

/** Actualitza focus de targetes sense re-render (evita trencar pointer/touch). */
function syncCardFocusVisual(stage, activeBtn) {
  if (!stage) return;
  const activeId = activeBtn?.getAttribute?.('data-card') || mmLmState.focusCard;
  stage.querySelectorAll('[data-card]').forEach((c) => {
    const isDrag = mmLmState.drag?.id === c.getAttribute('data-card') && mmLmState.drag.moved;
    const isFocus = !isDrag && activeId === c.getAttribute('data-card');
    c.classList.toggle('mmpt-card--drag', isDrag);
    c.classList.toggle('mmpt-card--focus', isFocus);
  });
}

function mouthTargetEl() {
  return root.querySelector('[data-drop]') || root.querySelector('[data-figure]');
}

function inDropZone(clientX, clientY) {
  const el = mouthTargetEl();
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const nx = (clientX - cx) / (r.width / 2);
  const ny = (clientY - cy) / (r.height / 2);
  return nx * nx + ny * ny <= 1.08;
}

function flyCard(btn, onDone) {
  const round = mmLmState.slotIds;
  let settled = false;
  const finish = () => {
    if (settled || round !== mmLmState.slotIds || state.place !== 'jocsMonstreMenja' ||
        jocs.monstreMenja.phase !== 'playing') return;
    settled = true;
    onDone();
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return;
  }
  const drop = mouthTargetEl();
  if (!drop || !btn.animate) {
    finish();
    return;
  }
  const safety = scheduleGame(FLY_MS + 120, finish);
  try {
    const br = btn.getBoundingClientRect();
    const dr = drop.getBoundingClientRect();
    const dx = dr.left + dr.width / 2 - (br.left + br.width / 2);
    const dy = dr.top + dr.height / 2 - (br.top + br.height / 2);
    const anim = btn.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.72)`, opacity: 0.92 }
      ],
      { duration: FLY_MS, easing: 'cubic-bezier(0.2, 0.88, 0.22, 1)', fill: 'forwards' }
    );
    anim.onfinish = () => {
      mmLmGameTimers = mmLmGameTimers.filter((t) => t !== safety);
      clearTimeout(safety);
      finish();
    };
    anim.oncancel = () => {
      mmLmGameTimers = mmLmGameTimers.filter((t) => t !== safety);
      clearTimeout(safety);
      finish();
    };
  } catch {
    mmLmGameTimers = mmLmGameTimers.filter((t) => t !== safety);
    clearTimeout(safety);
    finish();
  }
}

function showSuccessOverlay() {
  const gaTarget = mmLmState.protoGa?.objectiuEncerts || 4;
  if (mmLmState.gaMode) {
    mmLmState.overlay = mmLmState.gaEncerts >= gaTarget ? 'ga' : null;
    return;
  }
  if (mmLmState.roundStars >= 3) {
    if (!mmLmState.sessionCompleted.includes(mmLmState.level)) mmLmState.sessionCompleted.push(mmLmState.level);
    mmLmState.overlay = 'level';
    return;
  }
  mmLmState.overlay = 'success';
}

function afterSuccessCelebrationReady() {
  if (mmLmState.gaMode && !mmLmState.overlay) {
    clearReactionVisual();
    mmLmState.posture = 'famolenc';
    setupRound();
    mmLmState.blockInput = false;
    mmLmRequestRender();
    return;
  }
  mmLmState.blockInput = true;
  mmLmRequestRender();
}

function confirmChoice(wordId, btn) {
  if (mmLmState.blockInput || mmLmState.reactionPhase || mmLmState.overlay || !mmLmState.demanda) return;
  clearGameTimers();
  mmLmState.errorBanner = false;
  mmLmState.wrongPickCardId = null;
  mmLmState.postWrongShake = false;
  mmLmState.blockInput = true;
  mmLmState.focusCard = null;
  mmLmState.drag = null;

  const ok = wordId === mmLmState.demanda.correcte;
  mmLmState.lastVerdictOk = ok;
  mmLmState.chewPhase = true;
  mmLmState.reactionPhase = false;
  mmLmState.reactionText = '';
  mmLmState.posture = 'menjant';
  mmLmState.eatenCardId = wordId;
  mmLmRequestRender();
  if (btn) flyCard(btn, () => {});

  scheduleGame(CHEW_MS, () => {
    mmLmState.chewPhase = false;
    mmLmState.eatenCardId = null;
    mmLmState.lastVerdictOk = null;
    const react = reactionFor(wordId, ok);
    applyReactionVisual(react);
    mmLmState.reactionVerdictOk = ok;
    mmLmState.reactionPhase = true;
    mmLmRequestRender();
    scheduleGame(reactionDurationMs(mmLmState.posture), () => {
      clearReactionVisual();
      if (ok) {
        if (!mmLmState.gaMode) mmLmState.roundStars++;
        mmLmState.roundIndex++;
        if (mmLmState.gaMode) mmLmState.gaEncerts++;
        mmLmApplyToJocs();
        mmLmState.lastSuccessWordId = wordId;
        mmLmState.posture = 'content';
        showSuccessOverlay();
        afterSuccessCelebrationReady();
        return;
      }
      if (!mmLmState.gaMode && mmLmState.demandHadError) mmLmState.pistaUsed = true;
      mmLmState.demandHadError = true;
      mmLmState.errorBanner = false;
      mmLmState.wrongPickCardId = wordId;
      mmLmState.posture = 'famolenc';
      const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        mmLmState.postWrongShake = false;
        mmLmState.blockInput = false;
        mmLmRequestRender();
        return;
      }
      mmLmState.postWrongShake = true;
      mmLmState.blockInput = true;
      mmLmRequestRender();
      scheduleGame(WRONG_SHAKE_MS, () => {
        mmLmState.postWrongShake = false;
        mmLmState.blockInput = false;
        mmLmRequestRender();
      });
    });
  });
}

function successOverlayHtml() {
  if (!mmLmState.overlay) return '';
  const pmap = poolMap();
  const wid = mmLmState.lastSuccessWordId || mmLmState.demanda?.correcte;
  const ent = pmap[wid];
  const word = formatCardWord(ent?.paraula || wid);
  if (mmLmState.overlay === 'ga') {
    return `
      <div class="mmpt-lm-done mmpt-lm-done--ga mmpt-layer--interactive" role="dialog" aria-labelledby="mmpt-lm-title">
        <div class="mmpt-lm-done-card">
          <p class="mmpt-lm-headline" id="mmpt-lm-title">MISSIÓ COMPLETADA!</p>
          <p class="mmpt-lm-sub">EL MONSTRET ESTÀ CONTENT A LA GRAN AVENTURA.</p>
          <p class="mmpt-lm-word">${word}</p>
          <div class="mmpt-lm-stars" aria-label="Progrés GA">${sessionStarsHtml(mmLmState.gaEncerts)}</div>
          <div class="mmpt-lm-btns"><button type="button" data-lm-continue>CONTINUAR</button></div>
        </div>
      </div>`;
  }
  const levelDone = mmLmState.overlay === 'level';
  const headline = levelDone ? `NIVELL ${mmLmState.level+1} SUPERAT!` : 'MOLT BÉ!';
  const sub = levelDone ? '' : 'EL MONSTRET HA MENJAT LA PARAULA:';
  const starsLit = levelDone ? 3 : mmLmState.roundStars;
  return `
    <div class="mmpt-lm-done mmpt-layer--interactive" role="dialog" aria-labelledby="mmpt-lm-title">
      <div class="mmpt-lm-done-card">
        <p class="mmpt-lm-headline" id="mmpt-lm-title">${headline}</p>
        ${ent?.img ? `<img class="mos-reward" src="${ent.img}" alt="">` : ''}
        ${sub ? `<p class="mmpt-lm-sub">${sub}</p>` : ''}
        <p class="mmpt-lm-word">${word}</p>
        <div class="mmpt-lm-stars" aria-label="Encerts ronda">${starsHtml(starsLit)}</div>
        <div class="mmpt-lm-btns"><button type="button" data-lm-continue>${levelDone ? (mmLmState.level<3 ? "SEGÜENT NIVELL" : "RESULTATS") : "SEGÜENT PARAULA"}</button></div>
      </div>
    </div>`;
}

function mmLmBindPlay() {
  const stage = root.querySelector('[data-stage]');
  if (!stage || stage.dataset.bound) return;
  stage.dataset.bound = '1';

  const onPista = () => {
    if (!mmLmState.pistaUsed && !mmLmState.blockInput && mmLmState.demanda?.pista) {
      mmLmState.pistaUsed = true;
      mmLmRequestRender();
    }
  };
  const pistaBtn = stage.querySelector('[data-pista]');
  pistaBtn?.addEventListener('click', onPista);

  stage.querySelectorAll('[data-lm-continue]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      dismissSuccessOverlay();
    });
  });

  stage.querySelectorAll('[data-card]').forEach((btn) => {
    const id = btn.getAttribute('data-card');
    const TAP_SLOP_PX = 14;

    const tryConfirmFromGesture = () => {
      if (mmLmState.reactionPhase || mmLmState.blockInput) return false;
      btn.dataset.dragged = '1';
      confirmChoice(id, btn);
      return true;
    };

    btn.addEventListener('click', (e) => {
      if (mmLmState.reactionPhase || mmLmState.blockInput || btn.dataset.dragged === '1') {
        btn.dataset.dragged = '';
        return;
      }
      confirmChoice(id, btn);
    });
    btn.addEventListener('pointerdown', (e) => {
      if (mmLmState.blockInput || mmLmState.reactionPhase) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      mmLmState.focusCard = id;
      mmLmState.drag = { id, x: e.clientX, y: e.clientY, el: btn, moved: false };
      try { btn.setPointerCapture(e.pointerId); } catch { /* */ }
      syncCardFocusVisual(stage, btn);
    });
    btn.addEventListener('pointermove', (e) => {
      if (!mmLmState.drag || mmLmState.drag.el !== btn) return;
      if (Math.hypot(e.clientX - mmLmState.drag.x, e.clientY - mmLmState.drag.y) > TAP_SLOP_PX) {
        mmLmState.drag.moved = true;
        syncCardFocusVisual(stage, btn);
      }
    });
    btn.addEventListener('pointerup', (e) => {
      if (!mmLmState.drag || mmLmState.drag.el !== btn) return;
      const moved = mmLmState.drag.moved || Math.hypot(e.clientX - mmLmState.drag.x, e.clientY - mmLmState.drag.y) > TAP_SLOP_PX;
      try { btn.releasePointerCapture(e.pointerId); } catch { /* */ }
      btn.classList.remove('mmpt-card--drag');
      mmLmState.drag = null;
      mmLmState.focusCard = null;
      syncCardFocusVisual(stage, null);
      if (moved && inDropZone(e.clientX, e.clientY)) {
        tryConfirmFromGesture();
      } else if (!moved) {
        tryConfirmFromGesture();
      }
    });
    btn.addEventListener('pointercancel', (e) => {
      try { btn.releasePointerCapture(e.pointerId); } catch { /* */ }
      btn.classList.remove('mmpt-card--drag');
      mmLmState.drag = null;
      mmLmState.focusCard = null;
      syncCardFocusVisual(stage, null);
    });
    btn.addEventListener('focus', () => {
      mmLmState.focusCard = id;
      if (!mmLmState.drag) syncCardFocusVisual(stage, btn);
    });
    btn.addEventListener('blur', () => {
      if (mmLmState.focusCard === id && !mmLmState.drag) {
        mmLmState.focusCard = null;
        syncCardFocusVisual(stage, null);
      }
    });
  });
}

function mmLmProdRender(){
  mmLmApplyToJocs();
  if(typeof window.mmLmOnNeedRender==='function')window.mmLmOnNeedRender();
}

async function verifyResources(data) {
  const must = [
    mmLmRepoUrl(data?.escenari?.fons),
    mmLmRepoUrl(data?.postures?.famolenc),
    mmLmAsset('monstret-ui-card-frame.svg'),
    mmLmAsset('monstret-ui-btn-pista.webp')
  ];
  const bad = [];
  await Promise.all(must.map(async (url) => {
    try {
      const r = await fetch(url, { method: 'HEAD' });
      if (!r.ok) bad.push(url);
    } catch {
      bad.push(url);
    }
  }));
  if (bad.length) console.error('[mm-ui-prototype] recursos fallits:', bad);
  return bad;
}



function mmLmEnsureData(cb){
  if(mmLmState.data&&mmLmState.layout)return cb();
  if(mmLmEnsureData.loading){mmLmEnsureData.queue=mmLmEnsureData.queue||[];mmLmEnsureData.queue.push(cb);return;}
  mmLmEnsureData.loading=true;
  Promise.all([
    fetch(MM_LM_DATA_URL).then(r=>r.json()),
    fetch(MM_LM_DEMANDES_URL).then(r=>r.json()),
    fetch(MM_LM_REACTIONS_URL).then(r=>r.json()),
    fetch(MM_LM_LAYOUT_URL).then(r=>r.json())
  ]).then(([data,protoDemandes,protoRx,layout])=>{
    data.reaccionsPerParaula=mergePrototypeReactions(data,protoRx);
    mmLmState.protoDemandes=protoDemandes.demandes;
    mmLmState.protoOpcions=protoDemandes.opcionsPerNivell;
    mmLmState.protoGa=protoDemandes.granAventura;
    mmLmState.data=data;
    mmLmState.layout=layout;
    if(typeof jocs!=='undefined'&&jocs.monstreMenja)jocs.monstreMenja.data=data;
    mmLmEnsureData.loading=false;
    const q=mmLmEnsureData.queue||[];mmLmEnsureData.queue=[];cb();q.forEach(f=>f());
  }).catch(()=>{notify('NO PUC CARREGAR EL MONSTRET');mmLmEnsureData.loading=false;cb();});
}

function mmLmSyncFromJocs(){
  const mm=jocs.monstreMenja;
  mmLmState.level=mm.playingLevel||0;
  mmLmState.roundStars=mm.stars||0;
  mmLmState.gaMode=mmGaActive();
  mmLmState.gaEncerts=mm.encerts||0;
  mmLmState.screen=mm.phase==='playing'?'play':'play';
}

function mmLmApplyToJocs(){
  const mm=jocs.monstreMenja;
  mm.stars=mmLmState.roundStars;
  mm.encerts=mmLmState.gaEncerts;
  mm.playingLevel=mmLmState.level;
}

function mmLmBuildStageHtml(){
  if(!mmLmState.data||!mmLmState.layout)return '<p class="conte-wait">CARREGANT…</p>';
  mmLmSyncFromJocs();
  return mmLmBuildPlayHtml();
}
window.mmLmHasData = mmLmHasData;
