'use strict';
/* PONT-INTEGRACIO-FIX01 — narrativa, toolbar kit, torre→aventures */
(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  if (!stage) return;

  const host = new URLSearchParams(location.search).has('host');
  const INTRO_KEY = 'nostre-pont-dels-enigmes-v1';
  const STORY_LINES = [
    'SOM EN TINET I NA MELI! VIVIM EN AQUEST PONT I ENS ENCANTA VIURE AVENTURES JUNTS!',
    'EL NOSTRE PONT AMAGA LABERINTS, MOLINS, PASSADISSOS I MÀQUINES EXTRAORDINÀRIES!',
    'QUALQUE COSA ESTRANYA HA PASSAT... HI HA CAMINS QUE HAN CANVIAT I MÀQUINES QUE NO FUNCIONEN. ENS AJUDES?',
  ];

  function readStore() {
    try {
      return JSON.parse(localStorage.getItem(INTRO_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function writeStore(patch) {
    const cur = readStore();
    try {
      localStorage.setItem(INTRO_KEY, JSON.stringify({ ...cur, ...patch }));
    } catch {}
  }

  function post(msg) {
    if (host && window.parent !== window) {
      try {
        window.parent.postMessage(msg, location.origin);
      } catch {}
    }
  }

  function injectHostCss() {
    if (!host || document.getElementById('pont-host-css')) return;
    const l = document.createElement('link');
    l.id = 'pont-host-css';
    l.rel = 'stylesheet';
    l.href = 'css/pont-host.css?v=fix02';
    document.head.append(l);
    document.body.classList.add('pont-host-mode');
  }

  function mkIconBtn(label, onClick, round) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = round ? 'pont-kit-round' : 'pont-kit-btn';
    b.setAttribute('aria-label', label);
    if (!round) b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  function wireToolbar() {
    if (!host || $('pont-host-toolbar')) return;
    const bar = document.createElement('div');
    bar.id = 'pont-host-toolbar';
    const left = document.createElement('div');
    left.className = 'cluster';
    const right = document.createElement('div');
    right.className = 'cluster';

    const back = mkIconBtn('Tornar al mapa', () => post('nostre-pont-tornar-mapa'));
    back.textContent = 'TORNAR';
    left.append(back);

    const guide = $('guide');
    const sound = $('sound');
    const full = $('full');
    if (guide) {
      const pista = mkIconBtn('Pista', () => guide.click());
      pista.textContent = 'PISTA';
      right.append(pista);
    }
    if (sound) {
      const so = mkIconBtn('So', () => sound.click());
      so.textContent = 'SO';
      const sync = () => {
        so.textContent = sound.getAttribute('aria-pressed') === 'true' ? 'SO SÍ' : 'SO NO';
      };
      sound.addEventListener('click', () => setTimeout(sync, 0));
      sync();
      right.append(so);
    }
    if (full && !full.hidden) {
      const fs = mkIconBtn('Pantalla completa', () => full.click(), true);
      fs.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff3c9" d="M4 9V4h5v2H6v3H4zm16 0V6h-3V4h5v5h-2zm-5 11h5v-5h-2v3h-3v2zM4 15h2v3h3v2H4v-5z"/></svg>';
      right.append(fs);
    }

    bar.append(left, right);
    document.body.append(bar);
  }

  function narrativeUi() {
    if ($('pont-narrative-slot')) return null;
    const slot = document.createElement('div');
    slot.id = 'pont-narrative-slot';
    const card = document.createElement('div');
    card.id = 'pont-story-cartela';
    card.className = 'cartela';
    card.hidden = true;
    const text = document.createElement('span');
    text.id = 'pont-story-text';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cartela-advance';
    btn.setAttribute('aria-label', 'Continua');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24"><path fill="#fff3c9" d="M9 6l9 6-9 6V6z"/></svg>';
    card.append(text, btn);
    slot.append(card);
    const layer = document.createElement('div');
    layer.id = 'pont-welcome-layer';
    layer.setAttribute('aria-label', 'En Tinet i na Meli');
    const pair = document.createElement('img');
    pair.src = 'comu/tinet-meli-salutacio.webp';
    pair.alt = 'En Tinet i na Meli';
    layer.append(pair);
    document.body.append(layer, slot);
    document.body.classList.add('pont-welcome');
    stage.setAttribute('inert','');
    stage.closest('.frame').inert = true;
    return { card, btn };
  }

  function runStory() {
    if (!host) return;
    const store = readStore();
    if (store.storyVersion === 2) return;
    const ui = narrativeUi();
    if (!ui) return;
    const textEl = $('pont-story-text');
    let step = 0;
    const advance = () => {
      if (step >= STORY_LINES.length) {
        ui.card.hidden = true;
        $('pont-welcome-layer')?.remove();
        document.body.classList.remove('pont-welcome');
        stage.removeAttribute('inert');
        stage.closest('.frame').inert = false;
        writeStore({ storySeen: true, storyVersion: 2 });
        post('nostre-pont-intro-done');
        return;
      }
      ui.card.hidden = false;
      if (textEl) textEl.textContent = STORY_LINES[step];
      step += 1;
    };
    ui.btn.addEventListener('click', advance);
    ui.card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      advance();
    });
    advance();
  }

  function polygonPoints(zone) {
    return zone.polygon.map((xy) => xy.join(',')).join(' ');
  }

  function wireLaberint() {
    fetch('pont01a-hotspots.json', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        const z = data.zones.find((x) => x.id === 'laberint');
        if (!z || $('hit-laberint')) return;
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        poly.id = 'hit-laberint';
        poly.classList.add('hit');
        poly.setAttribute('tabindex', '0');
        poly.setAttribute('role', 'button');
        poly.setAttribute('aria-label', z.label || 'LA TORRE DELS LABERINTS');
        poly.setAttribute('points', polygonPoints(z));
        const goTower = () => {
          location.href = 'aventures.html?v=fix02-musica01-nav01r2-lot04r2-llengua01';
        };
        poly.addEventListener('click', goTower);
        poly.addEventListener('keydown', (e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            goTower();
          }
        });
        stage.append(poly);
      })
      .catch(() => {});
  }

  injectHostCss();
  if (host) {
    wireToolbar();
    runStory();
  }
  wireLaberint();
})();