'use strict';

/** Versió visible a Jose (canvia URL ?v= igual) */
const PROTOTYPE_VERSION = '2026-11-30-prot-a7e';

const DATA_URL = new URL('../../data/monstre-menja.json', import.meta.url).href;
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
/** Seqüència jugabilitat (ms) — veure auditoria prot-a7 */
const FLY_MS = 460;
const CHEW_MS = 620;
const REACT_READ_BASE_MS = 2800;
const REACT_READ_PER_CHAR = 38;
const REACT_READ_MIN_MS = 3200;
const REACT_READ_MAX_MS = 5600;
const CELEB_HOLD_MS = 820;
const ROUND_GAP_MS = 60;

let reactionReadTimer = null;

function clearReactionTimers() {
  if (reactionReadTimer) {
    clearTimeout(reactionReadTimer);
    reactionReadTimer = null;
  }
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
  pendingReactionOk: null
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
  return (state.data?.demandes || []).filter((d) => d.nivell === n);
}

function pickDemanda() {
  const lvl = state.level + 1;
  const pool = demandesNivell(lvl);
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
  const branch = rx?.[ok ? 'encert' : 'error'] || (ok ? rx?.encert : null);
  if (branch) return branch;
  return ok
    ? { postura: 'sorpres', text: 'QUINA PARAULA MÉS CURIOSA!', accessoris: [], movimentProposat: 'cap' }
    : { postura: 'confos', text: 'AIXÒ NO ÉS EL QUE DEMANAVA… PROVA UNA ALTRA PARAULA!', accessoris: [], movimentProposat: 'cap' };
}

/** Temps mínim de lectura abans de mostrar CONTINUAR (sense salts automàtics). */
function reactionReadDelayMs(text) {
  const len = String(text || '').length;
  return Math.min(REACT_READ_MAX_MS, Math.max(REACT_READ_MIN_MS, REACT_READ_BASE_MS + len * REACT_READ_PER_CHAR));
}

function beginReactionWait(ok) {
  state.pendingReactionOk = ok;
  state.reactionCanContinue = false;
  clearReactionTimers();
  reactionReadTimer = setTimeout(() => {
    if (ok) {
      state.reactionCanContinue = true;
      render();
      return;
    }
    const eatenId = state.eatenCardId;
    if (eatenId) delete state.revealed[eatenId];
    state.eatenCardId = null;
    state.lastVerdictOk = null;
    afterReaction(false);
  }, reactionReadDelayMs(state.reactionText));
}

function dismissReaction() {
  if (!state.reactionPhase || !state.reactionCanContinue || !state.pendingReactionOk) return;
  clearReactionTimers();
  const ok = state.pendingReactionOk;
  state.pendingReactionOk = null;
  state.reactionCanContinue = false;
  afterReaction(ok);
}

function postureSrc(name) {
  const p = state.data?.postures?.[name];
  return repoUrl(p || `imagenes/jocs-monstre/monstret-${name}.webp`);
}

function optCount() {
  return state.data?.opcionsPerNivell?.[String(state.level + 1)] || 3;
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
  clearReactionTimers();
  return true;
}

function startLevel(idx) {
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
      if (v === 'menu') { state.screen = 'menu'; render(); return; }
      if (v === 'gallery') { state.screen = 'gallery'; render(); return; }
      startLevel(Number(v));
    });
  });
}

function renderMenu() {
  root.innerHTML = `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-panel mmpt-gallery" style="max-width:560px;margin:20px auto">
        <h2>DONA MENJAR AL MONSTRET — prova UI</h2>
        <p>Comprova els 4 nivells, llegibilitat, drag/dit, masticació, reaccions, pistes i celebracions. Adaptació 16∶9 tablet.</p>
        <div class="mmpt-panel-btns">
          ${[0, 1, 2, 3].map((i) => `<button type="button" data-lvl="${i}">NIVELL ${i + 1} · ${LEVEL_NAMES[i]}</button>`).join('')}
        </div>
        <p style="margin-top:14px"><button type="button" data-go="gallery">GALERIA 35 PARAULES</button></p>
      </div>
    </div>
  `;
  root.querySelectorAll('[data-lvl]').forEach((b) => b.addEventListener('click', () => startLevel(Number(b.getAttribute('data-lvl')))));
  root.querySelector('[data-go="gallery"]').addEventListener('click', () => { state.screen = 'gallery'; render(); });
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

function renderLevelDone() {
  const lvl = state.level;
  root.innerHTML = `
    <div class="mmpt-stage-wrap">
      <div class="mmpt-overlay mmpt-layer--interactive">
        <div class="mmpt-panel">
          <h2>${lvl === 3 ? 'HAS SUPERAT TOTS ELS NIVELLS!' : `NIVELL ${lvl + 1} SUPERAT!`}</h2>
          <div class="mmpt-session-stars" aria-label="Nivells">
            ${[0, 1, 2, 3].map((i) => `<span class="mmpt-star ${i <= lvl ? 'mmpt-star--on' : 'mmpt-star--off'}"></span>`).join('')}
          </div>
          <div class="mmpt-panel-btns" style="margin-top:16px">
            ${lvl < 3 ? `<button type="button" data-next="1">SEGÜENT NIVELL</button>` : ''}
            <button type="button" data-next="menu">TORNA AL MENÚ</button>
            <button type="button" data-next="replay">REPETIR NIVELL</button>
          </div>
        </div>
      </div>
    </div>
  `;
  root.querySelector('[data-next="1"]')?.addEventListener('click', () => startLevel(lvl + 1));
  root.querySelector('[data-next="menu"]')?.addEventListener('click', () => { state.screen = 'menu'; render(); });
  root.querySelector('[data-next="replay"]')?.addEventListener('click', () => startLevel(lvl));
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
  const dz = state.data?.dropZone || { xPct: 48, yPct: 38, wPct: 18, hPct: 12 };
  const slots = layoutSlots();
  const pmap = poolMap();
  const demandTail = L.demandTail;
  const tailP = pctBox([demandTail[0], demandTail[1], demandTail[2], demandTail[3]], refW, refH);

  const decors = (state.data?.decorAnimable || []).map((d, i) =>
    `<img class="mmpt-dec mmpt-dec--${d.anim || 'none'}" src="${repoUrl(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%;--mmpt-dec-delay:${(i * 0.32).toFixed(2)}s" draggable="false">`
  ).join('');

  const postures = ['famolenc', 'menjant', 'content', 'sorpres', 'fastic'];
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
    const rev = state.revealed[id];
    const box = slots[idx] || slots[slots.length - 1];
    let extra = '';
    if (state.focusCard === id) extra = ' mmpt-card--focus';
    if (state.drag?.moved && state.drag?.id === id) extra = ' mmpt-card--drag';
    if (rev) extra = ' mmpt-card--revealed';
    if (state.eatenCardId === id && state.lastVerdictOk === true) extra += ' mmpt-card--correct';
    if (state.eatenCardId === id && state.lastVerdictOk === false) extra += ' mmpt-card--wrong';
    const img = rev && ent?.img ? `<img class="mmpt-card-img" src="${repoUrl(ent.img)}" alt="" draggable="false">` : '';
    return `<button type="button" class="mmpt-card${extra}" data-card="${id}" style="${boxStyle(box)}" ${state.blockInput ? 'disabled' : ''}><span class="mmpt-card-word${cardWordClass(wordRaw)}">${word}</span>${img}</button>`;
  }).join('');

  const pista = state.pistaUsed && state.demanda?.pista
    ? `<p class="mmpt-pista-text">${state.demanda.pista}</p>` : '';

  const reaction = state.reactionText
    ? `<div class="mmpt-reaction-box mmpt-layer--interactive" style="${boxStyle(L.reaction)}"><p class="mmpt-reaction-text">${state.reactionText}</p></div>` : '';

  const reactionOk = state.pendingReactionOk === true;
  const reactionUi = state.reactionPhase
    ? (!state.reactionCanContinue
      ? '<div class="mmpt-reaction-scrim mmpt-reaction-scrim--read" aria-hidden="true"></div>'
      : reactionOk
        ? '<div class="mmpt-reaction-scrim" data-reaction-continue role="button" tabindex="0" aria-label="Toca per continuar"></div>'
          + '<button type="button" class="mmpt-reaction-continue" data-reaction-continue>CONTINUAR</button>'
        : '')
    : '';

  const roundStars = [0, 1, 2].map((i) =>
    `<span class="mmpt-star ${i < state.roundStars ? 'mmpt-star--on' : 'mmpt-star--off'}" aria-hidden="true"></span>`
  ).join('');

  const sessStars = [0, 1, 2, 3].map((i) =>
    `<span class="mmpt-star ${state.sessionCompleted.includes(i) ? 'mmpt-star--on' : 'mmpt-star--off'}"></span>`
  ).join('');

  const hintStyle = boxStyle(L.hint);
  const helpStyle = boxStyle(L.help);

  const helpOverlay = state.showHelp ? `
    <div class="mmpt-overlay mmpt-layer--interactive" data-close-help>
      <div class="mmpt-panel">
        <h2>COM JUGAR (prova)</h2>
        <p>Arrossega una paraula cap a la boca o toca-la. Les paraules llargues poden fer dues línies. Una pista per demanda. HUD fora de la finestra.</p>
        <button type="button" data-close-help-btn>TANCA</button>
      </div>
    </div>` : '';

  const stageCls = [
    state.reactionPhase ? 'mmpt-stage--reaction' : '',
    state.reactionPhase && !state.reactionCanContinue ? 'mmpt-stage--reaction-wait' : '',
    state.reactionPhase && state.reactionCanContinue && state.pendingReactionOk ? 'mmpt-stage--reaction-ready' : '',
    state.chewPhase ? 'mmpt-stage--chew' : ''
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
            <div class="mmpt-drop" style="left:${dz.xPct}%;top:${dz.yPct}%;width:${dz.wPct}%;height:${dz.hPct}%" data-drop aria-hidden="true"></div>
          </div>
        </div>
        <div class="mmpt-demand-box mmpt-layer--interactive" style="${boxStyle(L.demand)}">
          <p class="mmpt-demand-text">${state.demanda?.text || ''}</p>${pista}
        </div>
        <img class="mmpt-tail-demand mmpt-layer" src="${ASSET('monstret-ui-globus-cua-demand.svg')}" alt="" style="left:${tailP.left}%;top:${tailP.top}%;width:${tailP.width}%" draggable="false">
        <div class="mmpt-hud mmpt-layer--interactive" style="${boxStyle(L.hud)}">
          <span class="mmpt-hud-label">RONDA</span>${roundStars}
          <span class="mmpt-hud-label">NIVELL</span>
          <div class="mmpt-session-stars">${sessStars}</div>
        </div>
        <button type="button" class="mmpt-btn-pista mmpt-layer--interactive" style="${hintStyle}" ${state.pistaUsed || state.blockInput ? 'disabled' : ''} data-pista>UNA PISTA</button>
        <button type="button" class="mmpt-help mmpt-layer--interactive" style="${helpStyle}" aria-label="Ajuda" data-help>
          <img src="${ASSET('monstret-ui-icon-ajuda-llibre.webp')}" alt="" width="84" height="84">
        </button>
        ${reaction}
        ${reactionUi}
        ${cards}
        <img class="mmpt-celebration" data-celeb src="${repoUrl('imagenes/jocs-monstre/monstret-celebracio-burst.webp')}" alt="">
        ${helpOverlay}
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

function inDropZone(clientX, clientY) {
  const el = root.querySelector('[data-drop]');
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const nx = (clientX - cx) / (r.width / 2);
  const ny = (clientY - cy) / (r.height / 2);
  return nx * nx + ny * ny <= 1.08;
}

function flyCard(btn, onDone) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onDone();
    return;
  }
  const drop = root.querySelector('[data-drop]');
  if (!drop || !btn.animate) {
    onDone();
    return;
  }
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
  anim.onfinish = onDone;
}

function afterReaction(ok) {
  clearReactionTimers();
  state.blockInput = false;
  state.reactionText = '';
  state.reactionPhase = false;
  state.reactionCanContinue = false;
  state.pendingReactionOk = null;
  state.chewPhase = false;
  state.accessories = [];
  state.moviment = '';
  state.eatenCardId = null;
  state.lastVerdictOk = null;
  if (ok) {
    state.roundStars++;
    state.roundIndex++;
    if (state.roundStars >= 3) {
      if (!state.sessionCompleted.includes(state.level)) state.sessionCompleted.push(state.level);
      triggerCelebration();
      setTimeout(() => {
        state.screen = 'levelDone';
        render();
      }, CELEB_HOLD_MS);
      return;
    }
    render();
    setTimeout(() => {
      setupRound();
      render();
    }, ROUND_GAP_MS);
    return;
  }
  state.posture = 'famolenc';
  render();
}

function confirmChoice(wordId, btn) {
  if (state.blockInput || state.reactionPhase || !state.demanda) return;
  state.blockInput = true;
  state.focusCard = null;
  state.drag = null;

  const run = () => {
    state.chewPhase = true;
    state.reactionPhase = false;
    state.posture = 'menjant';
    state.revealed[wordId] = true;
    state.eatenCardId = wordId;
    render();
    const ok = wordId === state.demanda.correcte;
    state.lastVerdictOk = ok;
    setTimeout(() => {
      state.chewPhase = false;
      const react = reactionFor(wordId, ok);
      state.posture = react.postura || (ok ? 'content' : 'confos');
      state.reactionText = react.text || '';
      state.accessories = Array.isArray(react.accessoris) ? react.accessoris : [];
      state.moviment = react.movimentProposat || '';
      if (!ok) {
        delete state.revealed[wordId];
        state.eatenCardId = null;
        state.lastVerdictOk = null;
      }
      state.reactionPhase = true;
      render();
      beginReactionWait(ok);
    }, CHEW_MS);
  };

  if (btn) flyCard(btn, run);
  else run();
}

function triggerCelebration() {
  const c = root.querySelector('[data-celeb]');
  if (c) {
    c.classList.add('is-on');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) c.style.opacity = '0.85';
  }
}

function bindPlay() {
  const stage = root.querySelector('[data-stage]');
  if (!stage || stage.dataset.bound) return;
  stage.dataset.bound = '1';

  stage.querySelector('[data-pista]')?.addEventListener('click', () => {
    if (!state.pistaUsed && !state.blockInput) {
      state.pistaUsed = true;
      render();
    }
  });

  stage.querySelector('[data-help]')?.addEventListener('click', () => {
    state.showHelp = true;
    render();
  });
  stage.querySelector('[data-close-help]')?.addEventListener('click', (e) => {
    if (e.target.matches('[data-close-help], [data-close-help-btn]')) {
      state.showHelp = false;
      render();
    }
  });
  stage.querySelector('[data-close-help-btn]')?.addEventListener('click', () => {
    state.showHelp = false;
    render();
  });

  stage.querySelectorAll('[data-reaction-continue]').forEach((el) => {
    const go = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dismissReaction();
    };
    el.addEventListener('click', go);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') go(e);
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
  const verEl = document.querySelector('.mmpt-version');
  const verEl2 = document.getElementById('mmpt-version');
  if (verEl2) verEl2.textContent = `v ${PROTOTYPE_VERSION}`;
  try {
    const [data, protoRx, layout] = await Promise.all([
      fetch(DATA_URL).then((r) => {
        if (!r.ok) throw new Error(`data ${r.status}`);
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
    state.data = data;
    state.layout = layout;
    await verifyResources(data);
    state.screen = 'play';
    startLevel(0);
  } catch (e) {
    console.error(e);
    root.innerHTML = '<p class="mmpt-top-note">Error carregant dades o layout. Comprova la consola.</p>';
  }
}

init();