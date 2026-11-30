'use strict';

/** Versió visible a Jose (canvia URL ?v= igual) */
const PROTOTYPE_VERSION = '2026-11-30-prot-a5-homogeneitat';

const MMPT_STAR_SVG = '<svg class="mmpt-star-svg" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 5 39 25 61 27 45 42 51 63 32 52 13 63 19 42 3 27 25 25Z"/></svg>';

function starHtml(on) {
  return `<span class="mmpt-star ${on ? 'mmpt-star--on' : 'mmpt-star--off'}">${MMPT_STAR_SVG}</span>`;
}

/** Ajustos només prototip (sense tocar monstre-menja.json). */
function accessoryAnchor(a) {
  let x = a.ancoratgePct?.x ?? 50;
  let y = a.ancoratgePct?.y ?? 50;
  const file = String(a.fitxer || '');
  if (a.mode === 'al-costat' && /llimona/i.test(file)) {
    x = 88;
    y = 34;
  }
  return { x, y };
}

const LONGEST_DEMAND_PER_LEVEL = {
  1: 'D-012',
  2: 'menja-06',
  3: 'D-022',
  4: 'D-028'
};

const DATA_URL = new URL('../../data/monstre-menja.json', import.meta.url).href;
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
const REACT_MS = 2600;
const CHEW_MS = 700;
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
  showHelp: false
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

/** Classes demanda llarga al globus (només tipografia; sense trencar paraules). */
function demandTextClass(text) {
  const len = String(text || '').length;
  if (len >= 55) return ' mmpt-demand-text--xlong';
  if (len >= 38) return ' mmpt-demand-text--long';
  return '';
}

function fitScale() {
  const refW = state.layout?.stage?.[0] || 2400;
  const refH = state.layout?.stage?.[1] || 1350;
  const inPlay = state.screen === 'play' || state.screen === 'levelDone';
  const margin = inPlay ? 0.02 : 0.04;
  const s = Math.min(
    (window.innerWidth * (1 - margin)) / refW,
    (window.innerHeight * (1 - margin)) / refH
  );
  document.documentElement.style.setProperty('--mmpt-scale', String(s));
}

function forcedDemandaId() {
  const p = new URLSearchParams(location.search);
  return p.get('demandId') || p.get('demand');
}

/** Només salt de línia entre paraules (mai dins PASTANAGA / CANDELABRE). */
function formatCardWord(word) {
  const t = String(word || '').trim().toUpperCase();
  if (!t.includes(' ')) return t;
  return t.replace(/ +/g, '\n');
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
  const force = forcedDemandaId() || (state.captureLongest ? LONGEST_DEMAND_PER_LEVEL[lvl] : '');
  if (force) {
    const hit = (state.data?.demandes || []).find((d) => d.id === force && d.nivell === lvl);
    if (hit) return hit;
  }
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
  const branch = rx?.[ok ? 'encert' : 'error'] || rx?.encert;
  return branch || { postura: 'sorpres', text: 'QUINA PARAULA MÉS CURIOSA!', accessoris: [], movimentProposat: 'cap' };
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
  nav.innerHTML = `
    <button type="button" data-nav="menu">MENÚ PROVA</button>
    <button type="button" data-nav="gallery">35 PARAULES</button>
    <button type="button" data-nav="0">NIVELL 1</button>
    <button type="button" data-nav="1">NIVELL 2</button>
    <button type="button" data-nav="2">NIVELL 3</button>
    <button type="button" data-nav="3">NIVELL 4</button>
  `;
  nav.querySelectorAll('button').forEach((btn) => {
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
          ${[0, 1, 2, 3].map((i) => `<button type="button" class="mmpt-btn--primary" data-lvl="${i}">NIVELL ${i + 1} · ${LEVEL_NAMES[i]}</button>`).join('')}
        </div>
        <p style="margin-top:14px"><button type="button" class="mmpt-btn--secondary" data-go="gallery">GALERIA 35 PARAULES</button></p>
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
            ${[0, 1, 2, 3].map((i) => starHtml(i <= lvl)).join('')}
          </div>
          <div class="mmpt-panel-btns" style="margin-top:16px">
            ${lvl < 3 ? `<button type="button" class="mmpt-btn--primary" data-next="1">SEGÜENT NIVELL</button>` : ''}
            <button type="button" class="mmpt-btn--secondary" data-next="menu">TORNA AL MENÚ</button>
            <button type="button" class="mmpt-btn--secondary" data-next="replay">REPETIR NIVELL</button>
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

  const decors = (state.data?.decorAnimable || []).map((d) =>
    `<img class="mmpt-dec mmpt-dec--${d.anim || 'none'}" src="${repoUrl(d.fitxer)}" alt="" style="left:${d.x}%;top:${d.y}%;width:${d.w}%" draggable="false">`
  ).join('');

  const postures = ['famolenc', 'menjant', 'content', 'sorpres', 'fastic'];
  const postureLayers = postures.map((p) =>
    `<img class="mmpt-posture ${p === state.posture ? 'is-on' : ''}" data-posture="${p}" src="${postureSrc(p)}" alt="" draggable="false">`
  ).join('');

  const accHtml = state.accessories.map((a) => {
    const { x, y } = accessoryAnchor(a);
    const cls = a.mode === 'al-costat' ? 'mmpt-acc mmpt-acc--costat' : 'mmpt-acc';
    return `<img class="${cls}" src="${repoUrl(a.fitxer)}" alt="" style="left:${x}%;top:${y}%" draggable="false">`;
  }).join('');

  const movCls = state.moviment && state.moviment !== 'cap' ? ` mmpt-figure--${state.moviment}` : '';

  const cardDense = state.slotIds.some((id) => (pmap[id]?.paraula?.length || 0) >= 10);
  const demandCls = demandTextClass(state.demanda?.text);
  const demandDisplay = state.demanda?.text || '';

  const cards = state.slotIds.map((id, idx) => {
    const ent = pmap[id];
    const wordRaw = ent?.paraula || id.toUpperCase();
    const word = formatCardWord(wordRaw);
    const rev = state.revealed[id];
    const box = slots[idx] || slots[slots.length - 1];
    let extra = '';
    if (state.focusCard === id) extra = ' mmpt-card--focus';
    if (state.drag?.id === id) extra = ' mmpt-card--drag';
    if (rev) extra = ' mmpt-card--revealed';
    const img = rev && ent?.img ? `<img class="mmpt-card-img" src="${repoUrl(ent.img)}" alt="" draggable="false">` : '';
    return `<button type="button" class="mmpt-card${extra}" data-card="${id}" style="${boxStyle(box)}" ${state.blockInput ? 'disabled' : ''}><span class="mmpt-card-word${cardWordClass(wordRaw)}">${word}</span>${img}</button>`;
  }).join('');

  const pista = state.pistaUsed && state.demanda?.pista
    ? `<p class="mmpt-pista-text">${state.demanda.pista}</p>` : '';

  const reaction = state.reactionText
    ? `<div class="mmpt-reaction-box mmpt-layer--interactive" style="${boxStyle(L.reaction)}"><p class="mmpt-reaction-text">${state.reactionText}</p></div>` : '';

  const roundStars = [0, 1, 2].map((i) => starHtml(i < state.roundStars)).join('');

  const sessStars = [0, 1, 2, 3].map((i) => starHtml(state.sessionCompleted.includes(i))).join('');

  const hintStyle = boxStyle(L.hint);
  const helpStyle = boxStyle(L.help);

  const helpOverlay = state.showHelp ? `
    <div class="mmpt-overlay mmpt-layer--interactive" data-close-help>
      <div class="mmpt-panel">
        <h2>COM JUGAR (prova)</h2>
        <p>Arrossega una paraula cap a la boca o toca-la. Les paraules llargues poden fer dues línies. Una pista per demanda. HUD fora de la finestra.</p>
        <button type="button" class="mmpt-btn--secondary" data-close-help-btn>TANCA</button>
      </div>
    </div>` : '';

  root.innerHTML = `
    <div class="mmpt-viewport">
      <div class="mmpt-stage${cardDense ? ' mmpt-stage--cards-dense' : ''}${state.reactionText ? ' mmpt-stage--reaction' : ''}" data-stage>
        <img class="mmpt-bg" src="${bg}" alt="" draggable="false" decoding="async">
        ${decors}
        <button type="button" class="mmpt-btn-menu mmpt-layer--interactive" data-nav-menu>MENÚ</button>
        <div class="mmpt-figure-wrap" style="${boxStyle(L.figure)}">
          <div class="mmpt-figure${movCls}" data-figure>
            <div class="mmpt-postures">${postureLayers}</div>
            ${accHtml}
            <div class="mmpt-drop" style="left:${dz.xPct}%;top:${dz.yPct}%;width:${dz.wPct}%;height:${dz.hPct}%" data-drop aria-hidden="true"></div>
          </div>
        </div>
        <div class="mmpt-demand-box mmpt-layer--interactive" style="${boxStyle(L.demand)}">
          <p class="mmpt-demand-text${demandCls}">${demandDisplay}</p>${pista}
        </div>
        <img class="mmpt-tail-demand mmpt-layer" src="${ASSET('monstret-ui-globus-cua-demand.svg')}" alt="" style="left:${tailP.left}%;top:${tailP.top}%;width:${tailP.width}%" draggable="false">
        <div class="mmpt-hud mmpt-layer--interactive" style="${boxStyle(L.hud)}">
          <div class="mmpt-hud-row">
            <span class="mmpt-hud-label">RONDA</span>
            <div class="mmpt-hud-stars" aria-label="Estrelles ronda">${roundStars}</div>
          </div>
          <div class="mmpt-hud-row">
            <span class="mmpt-hud-label">NIVELL</span>
            <div class="mmpt-session-stars" aria-label="Nivells superats">${sessStars}</div>
          </div>
        </div>
        <button type="button" class="mmpt-btn-pista mmpt-layer--interactive" style="${hintStyle}" ${state.pistaUsed || state.blockInput ? 'disabled' : ''} data-pista>UNA PISTA</button>
        <button type="button" class="mmpt-help mmpt-layer--interactive" style="${helpStyle}" aria-label="Ajuda" data-help>
          <img src="${ASSET('monstret-ui-icon-ajuda-llibre.webp')}" alt="" width="84" height="84">
        </button>
        ${reaction}
        ${cards}
        <img class="mmpt-celebration" data-celeb src="${repoUrl('imagenes/jocs-monstre/monstret-celebracio-burst.webp')}" alt="">
        ${helpOverlay}
      </div>
    </div>
  `;

  bindPlay();
  fitScale();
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
    { duration: 520, easing: 'cubic-bezier(0.2, 0.85, 0.25, 1)', fill: 'forwards' }
  );
  anim.onfinish = onDone;
}

function afterReaction(ok) {
  state.blockInput = false;
  state.reactionText = '';
  state.accessories = [];
  state.moviment = '';
  if (ok) {
    state.roundStars++;
    state.roundIndex++;
    if (state.roundStars >= 3) {
      if (!state.sessionCompleted.includes(state.level)) state.sessionCompleted.push(state.level);
      triggerCelebration();
      setTimeout(() => {
        state.screen = 'levelDone';
        render();
      }, 900);
      return;
    }
    setupRound();
  } else {
    state.posture = 'famolenc';
  }
  render();
}

function confirmChoice(wordId, btn) {
  if (state.blockInput || !state.demanda) return;
  state.blockInput = true;
  state.focusCard = null;

  const run = () => {
    state.posture = 'menjant';
    state.revealed[wordId] = true;
    render();
    const ok = wordId === state.demanda.correcte;
    setTimeout(() => {
      const react = reactionFor(wordId, ok);
      state.posture = react.postura || 'content';
      state.reactionText = react.text || '';
      state.accessories = Array.isArray(react.accessoris) ? react.accessoris : [];
      state.moviment = react.movimentProposat || '';
      render();
      setTimeout(() => afterReaction(ok), REACT_MS);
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

  stage.querySelector('[data-nav-menu]')?.addEventListener('click', () => {
    state.screen = 'menu';
    render();
  });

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

  stage.querySelectorAll('[data-card]').forEach((btn) => {
    const id = btn.getAttribute('data-card');
    btn.addEventListener('click', (e) => {
      if (state.blockInput || btn.dataset.dragged === '1') {
        btn.dataset.dragged = '';
        return;
      }
      confirmChoice(id, btn);
    });
    btn.addEventListener('pointerdown', (e) => {
      if (state.blockInput) return;
      state.focusCard = id;
      state.drag = { id, x: e.clientX, y: e.clientY, el: btn, moved: false };
      btn.classList.add('mmpt-card--drag', 'mmpt-card--focus');
      try { btn.setPointerCapture(e.pointerId); } catch { /* */ }
    });
    btn.addEventListener('pointermove', (e) => {
      if (!state.drag || state.drag.el !== btn) return;
      if (Math.hypot(e.clientX - state.drag.x, e.clientY - state.drag.y) > 8) state.drag.moved = true;
    });
    btn.addEventListener('pointerup', (e) => {
      if (!state.drag || state.drag.el !== btn) return;
      const moved = state.drag.moved || Math.hypot(e.clientX - state.drag.x, e.clientY - state.drag.y) > 12;
      state.drag = null;
      state.focusCard = null;
      btn.classList.remove('mmpt-card--drag', 'mmpt-card--focus');
      if (moved && inDropZone(e.clientX, e.clientY)) {
        btn.dataset.dragged = '1';
        confirmChoice(id, btn);
      }
    });
    btn.addEventListener('pointercancel', () => {
      state.drag = null;
      state.focusCard = null;
      btn.classList.remove('mmpt-card--drag', 'mmpt-card--focus');
    });
    btn.addEventListener('focus', () => { state.focusCard = id; if (!state.drag) btn.classList.add('mmpt-card--focus'); });
    btn.addEventListener('blur', () => {
      if (state.focusCard === id) state.focusCard = null;
      btn.classList.remove('mmpt-card--focus');
    });
  });
}

function render() {
  const inPlay = state.screen === 'play' || state.screen === 'levelDone';
  document.body.classList.toggle('mmpt-body--play', inPlay);
  document.querySelector('.mmpt-chrome')?.classList.toggle('mmpt-chrome--play', inPlay);
  renderNav();
  if (!state.data || !state.layout) {
    root.innerHTML = '<p class="mmpt-top-note">Carregant…</p>';
    return;
  }
  if (state.screen === 'menu') renderMenu();
  else if (state.screen === 'gallery') renderGallery();
  else if (state.screen === 'levelDone') renderLevelDone();
  else renderPlay();
  fitScale();
}

async function verifyResources(data) {
  const must = [
    repoUrl(data?.escenari?.fons),
    repoUrl(data?.postures?.famolenc),
    ASSET('monstret-ui-card-frame.svg'),
    ASSET('monstret-ui-globus-demand.svg')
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
  const params = new URLSearchParams(location.search);
  state.captureLongest = params.get('longest') === '1';
  window.addEventListener('resize', fitScale);
  try {
    const [data, layout] = await Promise.all([
      fetch(DATA_URL).then((r) => {
        if (!r.ok) throw new Error(`data ${r.status}`);
        return r.json();
      }),
      fetch(LAYOUT_URL).then((r) => {
        if (!r.ok) throw new Error(`layout ${r.status}`);
        return r.json();
      })
    ]);
    state.data = data;
    state.layout = layout;
    await verifyResources(data);
    state.screen = 'menu';
    render();
  } catch (e) {
    console.error(e);
    root.innerHTML = '<p class="mmpt-top-note">Error carregant dades o layout. Comprova la consola.</p>';
  }
}

init();