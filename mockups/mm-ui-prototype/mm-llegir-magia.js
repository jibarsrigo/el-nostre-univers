'use strict';

/** Versió visible a Jose (canvia URL ?v= igual) */
const PROTOTYPE_VERSION = '2026-11-30-llegir-magia-v2';

const DATA_URL = new URL('../../data/monstre-menja.json', import.meta.url).href;
const DEMANDES_PROTO_URL = new URL('./demandes-prototip-v1.json', import.meta.url).href;
const REACTIONS_PROTO_URL = new URL('./dades-reaccions-prototip.json', import.meta.url).href;
const LAYOUT_URL = new URL('./layout-proposta.json', import.meta.url).href;
const ASSET = (name) => new URL(`./assets/${name}`, import.meta.url).href;

/** Paths del JSON (imagenes/…) → des de mockups/mm-ui-prototype/ */
function repoUrl(rel) {
  if (!rel) return '';
  const s = String(rel).replace(/^\//, '');
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith('../')) return new URL(s, import.meta.url).href;
  return new URL(`../../${s}`, import.meta.url).href;
}
/** Seqüència «LLEGIR FA MÀGIA» (ms) — tap→result ~1300 */
const FLY_MS = 300;
const CHEW_MS = 350;
const REACTION_MS = 650;

let gameTimers = [];

function scheduleGame(ms, fn) {
  const id = setTimeout(() => {
    gameTimers = gameTimers.filter((t) => t !== id);
    fn();
  }, ms);
  gameTimers.push(id);
  return id;
}

function clearGameTimers() {
  gameTimers.forEach((id) => clearTimeout(id));
  gameTimers = [];
}

/** Fusiona branca de reacció: prototip omple buits (cap sense accessoris). */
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
const LEVEL_NAMES = ['EXPLORADORA', 'AVENTURERA', 'INVESTIGADORA', 'MESTRA DE LA MÀGIA'];
const CARD_SKINS = {
  default: 'assets/monstret-ui-card-frame.svg',
  focus: 'assets/monstret-ui-card-focus.svg',
  drag: 'assets/monstret-ui-card-drag.svg',
  correcte: 'assets/monstret-ui-card-correcte.svg',
  incorrecte: 'assets/monstret-ui-card-incorrecte.svg',
  revelada: 'assets/monstret-ui-card-revelada.svg'
};

const state = {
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
  pendingReactionOk: null,
  overlay: null,
  demandHadError: false,
  gaMode: false,
  gaEncerts: 0,
  lastSuccessWordId: null,
  errorBanner: false
};

const root = document.getElementById('mmpt-root');
const nav = document.getElementById('mmpt-nav');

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
  (state.data?.pool?.entrades || []).forEach((e) => { m[e.id] = e; });
  return m;
}

function demandesNivell(n) {
  return (state.protoDemandes || state.data?.demandes || []).filter((d) => d.nivell === n);
}

function pickDemanda() {
  const lvl = state.gaMode ? (state.protoGa?.nivellForcat || 1) : state.level + 1;
  const pool = demandesNivell(lvl);
  const qaFix = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('qaDemanda') : '';
  if (qaFix) {
    const fix = pool.find((d) => d.id === qaFix);
    if (fix) {
      if (!state.usedDemandes.includes(fix.id)) state.usedDemandes.push(fix.id);
      return fix;
    }
  }
  let cand = pool.filter((d) => !state.usedDemandes.includes(d.id));
  if (!cand.length) {
    state.usedDemandes = [];
    cand = pool.slice();
  }
  const pick = cand[Math.floor(Math.random() * cand.length)];
  if (pick) state.usedDemandes.push(pick.id);
  return pick;
}

function reactionFor(wordId, ok) {
  const rx = state.data?.reaccionsPerParaula?.[wordId];
  const branch = rx?.[ok ? 'encert' : 'error'] || (ok ? rx?.encert : rx?.error);
  if (branch) return { ...branch };
  return ok
    ? { postura: 'content', accessoris: [], movimentProposat: 'cap' }
    : { postura: 'fastic', accessoris: [], movimentProposat: 'shake' };
}

/** Només postura, accessoris i moviment — sense globus de text JSON. */
function applyReactionVisual(react) {
  state.reactionText = '';
  state.posture = react?.postura || state.posture;
  state.accessories = Array.isArray(react?.accessoris) ? react.accessoris : [];
  state.moviment = react?.movimentProposat || '';
}

function clearReactionVisual() {
  state.reactionPhase = false;
  state.reactionText = '';
  state.accessories = [];
  state.moviment = '';
}

function dismissSuccessOverlay() {
  if (!state.overlay) return;
  clearGameTimers();
  const kind = state.overlay;
  state.overlay = null;
  state.blockInput = false;
  if (kind === 'ga') {
    state.gaMode = false;
    state.gaEncerts = 0;
    state.screen = 'menu';
    render();
    return;
  }
  if (kind === 'level') {
    if (state.level < 3) startLevel(state.level + 1);
    else {
      state.screen = 'levelDone';
      render();
    }
    return;
  }
  setupRound();
  render();
}

function postureSrc(name) {
  const p = state.data?.postures?.[name];
  return repoUrl(p || `imagenes/jocs-monstre/monstret-${name}.webp`);
}

function optCount() {
  const ov = state.protoOpcions || state.data?.opcionsPerNivell;
  return ov?.[String(state.level + 1)] || 3;
}

function layoutSlots() {
  const n = optCount();
  const key = String(Math.min(6, Math.max(3, state.slotIds.length || n)));
  return state.layout?.cards?.[key] || state.layout.cards['6'];
}

function setupRound() {
  const d = pickDemanda() || demandesNivell(state.level + 1)[0];
  if (!d) return false;
  state.demanda = d;
  state.slotIds = d.opcions.slice();
  state.revealed = {};
  state.pistaUsed = false;
  state.posture = 'famolenc';
  state.reactionText = '';
  state.blockInput = false;
  state.accessories = [];
  state.moviment = '';
  state.focusCard = null;
  state.chewPhase = false;
  state.reactionPhase = false;
  state.eatenCardId = null;
  state.lastVerdictOk = null;
  state.reactionCanContinue = false;
  state.pendingReactionOk = null;
  state.demandHadError = false;
  state.overlay = null;
  state.errorBanner = false;
  state.lastSuccessWordId = null;
  clearGameTimers();
  return true;
}

function startLevel(idx) {
  clearGameTimers();
  state.level = Math.max(0, Math.min(3, idx));
  state.roundStars = 0;
  state.roundIndex = 0;
  state.screen = 'play';
  setupRound();
  render();
}

function renderNav() {
  const extra = state.devNavOpen
    ? `
    <button type="button" data-nav="menu">MENÚ PROVA</button>
    <button type="button" data-nav="gallery">35 PARAULES</button>
    <button type="button" data-nav="0">NIVELL 1</button>
    <button type="button" data-nav="1">NIVELL 2</button>
    <button type="button" data-nav="2">NIVELL 3</button>
    <button type="button" data-nav="3">NIVELL 4</button>`
  : '';
  nav.innerHTML = `
    <button type="button" data-nav="toggle-dev" aria-expanded="${state.devNavOpen}">PROVA</button>${extra}
  `;
  nav.querySelector('[data-nav="toggle-dev"]')?.addEventListener('click', () => {
    state.devNavOpen = !state.devNavOpen;
    renderNav();
  });
  nav.querySelectorAll('button[data-nav]:not([data-nav="toggle-dev"])').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.getAttribute('data-nav');
      if (v === 'menu') { clearGameTimers(); state.screen = 'menu'; render(); return; }
      if (v === 'gallery') { state.screen = 'gallery'; render(); return; }
      startLevel(Number(v));
    });
  });
}

function renderMenu() {
  root.innerHTML = `
    <div class="mmpt-stage-wrap">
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
    state.gaMode = false;
    startLevel(Number(b.getAttribute('data-lvl')));
  }));
  root.querySelector('[data-go="ga"]')?.addEventListener('click', () => {
    state.gaMode = true;
    state.gaEncerts = 0;
    startLevel(0);
  });
}

function renderGallery() {
  const entries = state.data?.pool?.entrades || [];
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
  const lvl = state.level;
  const head = lvl === 3 ? 'HAS SUPERAT TOTS ELS NIVELLS!' : `NIVELL ${lvl + 1} SUPERAT!`;
  root.innerHTML = `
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
  root.querySelector('[data-next="menu"]')?.addEventListener('click', () => { state.screen = 'menu'; state.gaMode = false; render(); });
}

function boxStyle(box) {
  const refW = state.layout.stage[0];
  const refH = state.layout.stage[1];
  const p = pctBox(box, refW, refH);
  return `left:${p.left}%;top:${p.top}%;width:${p.width}%;height:${p.height}%`;
}

function renderPlay() {
  const L = state.layout;
  const refW = L.stage[0];
  const refH = L.stage[1];
  const bg = repoUrl(state.data?.escenari?.fons || 'imagenes/jocs-monstre/monstret-escenari-fons.webp');
  const slots = layoutSlots();
  const pmap = poolMap();
  const demandTail = L.demandTail;
  const tailP = pctBox([demandTail[0], demandTail[1], demandTail[2], demandTail[3]], refW, refH);

  const decors = (state.data?.decorAnimable || []).map((d, i) =>
    `<img class="mmpt-dec mmpt-dec--${d.anim || 'none'}" src="${repoUrl(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;--mmpt-dec-delay:${(i * 0.32).toFixed(2)}s" draggable="false">`
  ).join('');

  const postures = ['famolenc', 'menjant', 'content', 'sorpres', 'fastic', 'confos'];
  const postureLayers = postures.map((p) =>
    `<img class="mmpt-posture ${p === state.posture ? 'is-on' : ''}" data-posture="${p}" src="${postureSrc(p)}" alt="" draggable="false">`
  ).join('');

  const accHtml = state.accessories.map((a) => {
    const x = a.ancoratgePct?.x ?? 50;
    const y = a.ancoratgePct?.y ?? 50;
    let cls = 'mmpt-acc';
    if (a.mode === 'al-costat') cls += ' mmpt-acc--costat';
    if (a.mode === 'volant' || a.mode === 'particules') cls += ' mmpt-acc--volant';
    return `<img class="${cls}" src="${repoUrl(a.fitxer)}" alt="" style="left:${x}%;top:${y}%" draggable="false">`;
  }).join('');

  let movCls = '';
  if (state.chewPhase) movCls = ' mmpt-figure--chew';
  else if (state.moviment && state.moviment !== 'cap') movCls = ` mmpt-figure--${state.moviment}`;

  const cards = state.slotIds.map((id, idx) => {
    const ent = pmap[id];
    const wordRaw = ent?.paraula || id.toUpperCase();
    const word = formatCardWord(wordRaw);
    const box = slots[idx] || slots[slots.length - 1];
    let extra = ' mmpt-card--llegir';
    if (state.focusCard === id) extra += ' mmpt-card--focus';
    if (state.drag?.moved && state.drag?.id === id) extra += ' mmpt-card--drag';
    if (state.eatenCardId === id) extra += ' mmpt-card--eaten';
    return `<button type="button" class="mmpt-card${extra}" data-card="${id}" style="${boxStyle(box)}" ${state.blockInput || state.overlay ? 'disabled' : ''}><span class="mmpt-card-word mmpt-card-word--llegir${cardWordClass(wordRaw)}">${word}</span></button>`;
  }).join('');

  const pista = state.pistaUsed && state.demanda?.pista
    ? `<p class="mmpt-pista-text">${state.demanda.pista}</p>` : '';

  const errBanner = state.errorBanner
    ? '<p class="mmpt-lm-err-banner" role="alert">PROVA UNA ALTRA PARAULA!</p>' : '';

  const hudStars = state.gaMode
    ? `<span class="mmpt-hud-ga">ENCERTS: ${state.gaEncerts} / ${state.protoGa?.objectiuEncerts || 4}</span>`
    : starsHtml(state.roundStars);

  const hintStyle = boxStyle(L.hint);
  const pistaHidden = !state.demandHadError;
  const pistaCls = `mmpt-btn-pista mmpt-layer--interactive${pistaHidden ? ' mmpt-btn-pista--ocult' : ''}`;

  const stageCls = [
    'mmpt-stage--llegir',
    state.reactionPhase ? 'mmpt-stage--reaction' : '',
    state.chewPhase ? 'mmpt-stage--chew' : '',
    state.overlay ? 'mmpt-stage--overlay' : ''
  ].filter(Boolean).join(' ');

  root.innerHTML = `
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
          <p class="mmpt-demand-text">${state.demanda?.text || ''}</p>${pista}
        </div>
        <img class="mmpt-tail-demand mmpt-layer" src="${ASSET('monstret-ui-globus-cua-demand.svg')}" alt="" style="left:${tailP.left}%;top:${tailP.top}%;width:${tailP.width}%" draggable="false">
        <div class="mmpt-hud mmpt-hud--min mmpt-layer" style="${boxStyle(L.hud)}">${hudStars}</div>
        <button type="button" class="${pistaCls}" style="${hintStyle}" ${state.pistaUsed || state.blockInput || pistaHidden ? 'disabled' : ''} data-pista>UNA PISTA</button>
        ${errBanner}
        ${cards}
        ${successOverlayHtml()}
      </div>
    </div>
  `;

  bindPlay();
  scheduleDecorPulse();
}

let decorPulseLoopStarted = false;

/** Decor ocasional sense distreure (només prototip). */
function scheduleDecorPulse() {
  if (decorPulseLoopStarted) return;
  decorPulseLoopStarted = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const decs = () => [...(root.querySelector('[data-stage]')?.querySelectorAll('.mmpt-dec') || [])];
  const tick = () => {
    if (state.screen !== 'play' || state.reactionPhase || state.chewPhase || state.focusCard || state.drag) {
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
  const activeId = activeBtn?.getAttribute?.('data-card') || state.focusCard;
  stage.querySelectorAll('[data-card]').forEach((c) => {
    const isDrag = state.drag?.id === c.getAttribute('data-card') && state.drag.moved;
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
  let settled = false;
  const finish = () => {
    if (settled) return;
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
      gameTimers = gameTimers.filter((t) => t !== safety);
      clearTimeout(safety);
      finish();
    };
    anim.oncancel = () => {
      gameTimers = gameTimers.filter((t) => t !== safety);
      clearTimeout(safety);
      finish();
    };
  } catch {
    gameTimers = gameTimers.filter((t) => t !== safety);
    clearTimeout(safety);
    finish();
  }
}

function showSuccessOverlay() {
  const gaTarget = state.protoGa?.objectiuEncerts || 4;
  if (state.gaMode) {
    state.overlay = state.gaEncerts >= gaTarget ? 'ga' : null;
    return;
  }
  if (state.roundStars >= 3) {
    if (!state.sessionCompleted.includes(state.level)) state.sessionCompleted.push(state.level);
    state.overlay = 'level';
    return;
  }
  state.overlay = 'success';
}

function afterSuccessCelebrationReady() {
  if (state.gaMode && !state.overlay) {
    clearReactionVisual();
    state.posture = 'famolenc';
    setupRound();
    state.blockInput = false;
    render();
    return;
  }
  state.blockInput = true;
  render();
}

function confirmChoice(wordId, btn) {
  if (state.blockInput || state.reactionPhase || state.overlay || !state.demanda) return;
  clearGameTimers();
  state.errorBanner = false;
  state.blockInput = true;
  state.focusCard = null;
  state.drag = null;

  const ok = wordId === state.demanda.correcte;
  state.lastVerdictOk = ok;
  state.chewPhase = true;
  state.reactionPhase = false;
  state.reactionText = '';
  state.posture = 'menjant';
  state.eatenCardId = wordId;
  render();
  if (btn) flyCard(btn, () => {});

  scheduleGame(CHEW_MS, () => {
    state.chewPhase = false;
    state.eatenCardId = null;
    state.lastVerdictOk = null;
    const react = reactionFor(wordId, ok);
    applyReactionVisual(react);
    state.reactionPhase = true;
    render();
    scheduleGame(REACTION_MS, () => {
      clearReactionVisual();
      if (ok) {
        if (!state.gaMode) state.roundStars++;
        state.roundIndex++;
        if (state.gaMode) state.gaEncerts++;
        state.lastSuccessWordId = wordId;
        state.posture = 'content';
        showSuccessOverlay();
        afterSuccessCelebrationReady();
        return;
      }
      state.demandHadError = true;
      state.errorBanner = true;
      state.posture = 'famolenc';
      state.blockInput = false;
      render();
    });
  });
}

function successOverlayHtml() {
  if (!state.overlay) return '';
  const pmap = poolMap();
  const wid = state.lastSuccessWordId || state.demanda?.correcte;
  const ent = pmap[wid];
  const word = formatCardWord(ent?.paraula || wid);
  const img = ent?.img ? repoUrl(ent.img) : '';
  if (state.overlay === 'ga') {
    return `
      <div class="mmpt-lm-done mmpt-lm-done--ga mmpt-layer--interactive" role="dialog" aria-labelledby="mmpt-lm-title">
        <div class="mmpt-lm-done-card">
          <p class="mmpt-lm-headline" id="mmpt-lm-title">MISSIÓ COMPLETADA!</p>
          <p class="mmpt-lm-sub">EL MONSTRET ESTÀ CONTENT A LA GRAN AVENTURA.</p>
          ${img ? `<img class="mmpt-lm-tower" src="${img}" alt="">` : ''}
          <p class="mmpt-lm-word">${word}</p>
          <div class="mmpt-lm-stars" aria-label="Progrés GA">${sessionStarsHtml(state.gaEncerts)}</div>
          <div class="mmpt-lm-btns"><button type="button" data-lm-continue>CONTINUAR</button></div>
        </div>
      </div>`;
  }
  const levelDone = state.overlay === 'level';
  const headline = levelDone ? 'NIVELL SUPERAT!' : 'MOLT BÉ!';
  const sub = levelDone ? '' : 'EL MONSTRET HA MENJAT:';
  const starsLit = levelDone ? 3 : state.roundStars;
  return `
    <div class="mmpt-lm-done mmpt-layer--interactive" role="dialog" aria-labelledby="mmpt-lm-title">
      <div class="mmpt-lm-done-card">
        <p class="mmpt-lm-headline" id="mmpt-lm-title">${headline}</p>
        ${sub ? `<p class="mmpt-lm-sub">${sub}</p>` : ''}
        ${img ? `<img class="mmpt-lm-tower" src="${img}" alt="">` : ''}
        <p class="mmpt-lm-word">${word}</p>
        <div class="mmpt-lm-stars" aria-label="Encerts ronda">${starsHtml(starsLit)}</div>
        <div class="mmpt-lm-btns"><button type="button" data-lm-continue>CONTINUAR</button></div>
      </div>
    </div>`;
}

function bindPlay() {
  const stage = root.querySelector('[data-stage]');
  if (!stage || stage.dataset.bound) return;
  stage.dataset.bound = '1';

  const onPista = () => {
    if (!state.pistaUsed && !state.blockInput && state.demandHadError) {
      state.pistaUsed = true;
      render();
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
      if (state.reactionPhase || state.blockInput) return false;
      btn.dataset.dragged = '1';
      confirmChoice(id, btn);
      return true;
    };

    btn.addEventListener('click', (e) => {
      if (state.reactionPhase || state.blockInput || btn.dataset.dragged === '1') {
        btn.dataset.dragged = '';
        return;
      }
      confirmChoice(id, btn);
    });
    btn.addEventListener('pointerdown', (e) => {
      if (state.blockInput || state.reactionPhase) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      state.focusCard = id;
      state.drag = { id, x: e.clientX, y: e.clientY, el: btn, moved: false };
      try { btn.setPointerCapture(e.pointerId); } catch { /* */ }
      syncCardFocusVisual(stage, btn);
    });
    btn.addEventListener('pointermove', (e) => {
      if (!state.drag || state.drag.el !== btn) return;
      if (Math.hypot(e.clientX - state.drag.x, e.clientY - state.drag.y) > TAP_SLOP_PX) {
        state.drag.moved = true;
        syncCardFocusVisual(stage, btn);
      }
    });
    btn.addEventListener('pointerup', (e) => {
      if (!state.drag || state.drag.el !== btn) return;
      const moved = state.drag.moved || Math.hypot(e.clientX - state.drag.x, e.clientY - state.drag.y) > TAP_SLOP_PX;
      try { btn.releasePointerCapture(e.pointerId); } catch { /* */ }
      btn.classList.remove('mmpt-card--drag');
      state.drag = null;
      state.focusCard = null;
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
      state.drag = null;
      state.focusCard = null;
      syncCardFocusVisual(stage, null);
    });
    btn.addEventListener('focus', () => {
      state.focusCard = id;
      if (!state.drag) syncCardFocusVisual(stage, btn);
    });
    btn.addEventListener('blur', () => {
      if (state.focusCard === id && !state.drag) {
        state.focusCard = null;
        syncCardFocusVisual(stage, null);
      }
    });
  });
}

function render() {
  renderNav();
  if (!state.data || !state.layout) {
    root.innerHTML = '<p class="mmpt-top-note">Carregant…</p>';
    return;
  }
  if (state.screen === 'menu') renderMenu();
  else if (state.screen === 'gallery') renderGallery();
  else if (state.screen === 'levelDone') renderLevelDone();
  else renderPlay();
}

async function verifyResources(data) {
  const must = [
    repoUrl(data?.escenari?.fons),
    repoUrl(data?.postures?.famolenc),
    ASSET('monstret-ui-card-frame.svg'),
    ASSET('monstret-ui-btn-pista.webp')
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

async function init() {
  window.__LM_PROTOTYPE_VERSION = PROTOTYPE_VERSION;
  Object.defineProperty(window, '__LM_STATE', {
    get: () => ({
      demanda: state.demanda,
      gaEncerts: state.gaEncerts,
      overlay: state.overlay,
      blockInput: state.blockInput
    }),
    configurable: true
  });
  const verEl2 = document.getElementById('mmpt-version');
  if (verEl2) verEl2.textContent = `v ${PROTOTYPE_VERSION}`;
  const params = new URLSearchParams(window.location.search);
  if (params.get('ga') === '1') state.gaMode = true;
  try {
    const [data, protoDemandes, protoRx, layout] = await Promise.all([
      fetch(DATA_URL).then((r) => {
        if (!r.ok) throw new Error(`data ${r.status}`);
        return r.json();
      }),
      fetch(DEMANDES_PROTO_URL).then((r) => {
        if (!r.ok) throw new Error(`demandes prototip ${r.status}`);
        return r.json();
      }),
      fetch(REACTIONS_PROTO_URL).then((r) => {
        if (!r.ok) throw new Error(`reaccions prototip ${r.status}`);
        return r.json();
      }),
      fetch(LAYOUT_URL).then((r) => {
        if (!r.ok) throw new Error(`layout ${r.status}`);
        return r.json();
      })
    ]);
    data.reaccionsPerParaula = mergePrototypeReactions(data, protoRx);
    state.protoDemandes = protoDemandes.demandes;
    state.protoOpcions = protoDemandes.opcionsPerNivell;
    state.protoGa = protoDemandes.granAventura;
    state.data = data;
    state.layout = layout;
    await verifyResources(data);
    state.screen = state.gaMode ? 'play' : 'menu';
    if (state.gaMode) {
      state.gaEncerts = 0;
      startLevel(0);
    } else render();
  } catch (e) {
    console.error(e);
    root.innerHTML = '<p class="mmpt-top-note">Error carregant dades o layout. Comprova la consola.</p>';
  }
}

init();
