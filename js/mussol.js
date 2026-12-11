'use strict';
/* MUSSOL01 — bocadillo a LLEGIM! / INVESTIGUEM! (integració ENU). */
(() => {
  const S = window.MussolSelector;
  const KEY = 'nostre-mussols-v1';
  const URL = 'data/mussol-catalogue.json?v=mussol01fix02';
  const $ = (id) => document.getElementById(id);
  const worlds = { L: { dot: [129, 128] }, I: { dot: [694, 170] } };
  const LEGACY_ICON_CARTA =
    '<svg class="mussol-legacy-icon" viewBox="0 0 32 32" width="27" height="27" aria-hidden="true">' +
    '<path d="M6 9h20a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1z" fill="none" stroke="#b8924a" stroke-width="1.4"/>' +
    '<path d="M6 10l10 8 10-8" fill="none" stroke="#c69a50" stroke-width="1.4" stroke-linecap="round"/>' +
    '<circle cx="16" cy="21" r="4.5" fill="#8f6234" opacity=".92"/>' +
    '<circle cx="16" cy="21" r="3" fill="none" stroke="#d4a85c" stroke-width=".9"/>' +
    '<path d="M16 18.5v5M14 20.5h4" fill="none" stroke="#c69a50" stroke-width=".7" stroke-linecap="round" opacity=".85"/>' +
    '</svg>';
  const LEGACY_ICON_ESCOLA =
    '<svg class="mussol-legacy-icon" viewBox="0 0 32 32" width="27" height="27" aria-hidden="true">' +
    '<path d="M3 15 16 7l13 8" fill="none" stroke="#c69a50" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="7" y="15" width="18" height="11" rx=".8" fill="none" stroke="#b8924a" stroke-width="1.4"/>' +
    '<rect x="13" y="19" width="6" height="7" fill="#9a6b3a" opacity=".45" stroke="#b8924a" stroke-width=".8"/>' +
    '<line x1="27" y1="11" x2="27" y2="7" stroke="#c69a50" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M27 7h4l-2 2.2z" fill="#d4a85c" stroke="#b8924a" stroke-width=".6" stroke-linejoin="round"/>' +
    '</svg>';
  let catalogFull = [];
  let cards = [];
  let w = 'L';
  let mussolState = S.normalize(null);
  let current = null;
  let expanded = false;
  let open = false;
  let lastAction = -Infinity;
  let savedTimer = 0;
  let storageOK = true;
  let ready = false;
  let failed = false;
  let loadPromise = null;

  function activePool(list) {
    return list.filter((f) => f.status === 'approved' || f.editorial?.level === 'shortlist');
  }

  function ensureShell() {
    if ($('mussol-overlay')) return;
    const stub = document.createElement('div');
    stub.id = 'mussol-tools-stub';
    stub.hidden = true;
    stub.setAttribute('aria-hidden', 'true');
    document.body.append(stub);
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div id="mussol-overlay" class="mussol-overlay" hidden>
<div id="mussol-fx" class="mussol-fx" aria-hidden="true" hidden><span>✦</span></div>
<section id="mussol-dialog" role="dialog" aria-modal="true" aria-labelledby="mussol-message" class="mussol-paper" tabindex="-1">
<div class="mussol-paper-top"><span id="mussol-saved" class="mussol-saved" aria-live="polite"></span>
<button id="mussol-favorite" class="mussol-small mussol-star" type="button" aria-label="MARCAR COM A PREFERIT" aria-pressed="false">☆</button>
<button id="mussol-close" class="mussol-small mussol-dismiss" type="button" aria-label="TANCAR">×</button></div>
<div class="mussol-message-area"><div id="mussol-headline" class="mussol-headline"></div><p id="mussol-message" class="mussol-message"></p></div>
<div class="mussol-actions"><button id="mussol-legacy" class="mussol-legacy" type="button" hidden></button><button id="mussol-more" class="mussol-secondary" type="button"></button><button id="mussol-next" class="mussol-primary" type="button" aria-label="UN ALTRE SECRET">→</button></div>
</section></div>`;
    document.body.append(wrap.firstElementChild);
    $('mussol-close').addEventListener('click', close);
    $('mussol-more').addEventListener('click', () => { if (!open || !allowed()) return; expanded = !expanded; display(); });
    $('mussol-next').addEventListener('click', () => { if (open && allowed()) revealNext(); });
    $('mussol-favorite').addEventListener('click', () => {
      if (!open || !allowed() || !current) return;
      const on = !mussolState.favorites.includes(current.id);
      const ok = store(S.favorite(mussolState, current.id, on));
      display();
      if (!ok) feedback(false, false);
    });
    $('mussol-legacy').addEventListener('click', () => {
      if (!open || !allowed()) return;
      const world = w;
      close();
      if (world === 'L') go('owl');
      else if (world === 'I') go('school');
    });
    document.addEventListener('keydown', (e) => {
      if (!open) return;
      const dlg = $('mussol-dialog');
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab' && dlg) {
        const b = [...dlg.querySelectorAll('button:not([hidden]):not(:disabled)')];
        const first = b[0];
        const last = b.at(-1);
        const a = document.activeElement;
        if (e.shiftKey && (a === first || a === dlg)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (a === last || a === dlg)) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function read() {
    try { return S.normalize(localStorage.getItem(KEY)); }
    catch { storageOK = false; return S.normalize(null); }
  }
  mussolState = read();

  function store(s) {
    mussolState = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); storageOK = true; return true; }
    catch { storageOK = false; return false; }
  }

  function castleOpen() { return !!(typeof state !== 'undefined' && state.unlocked && state.unlocked.telescope); }

  function position() {
    const o = $('mussol-overlay');
    const d = $('mussol-dialog');
    const art = document.querySelector('.world .art');
    if (!o || !d || !art || o.hidden) return;
    const dot = worlds[w]?.dot || worlds.L.dot;
    const b = art.getBoundingClientRect();
    const scale = b.width / 1672;
    const x = dot[0] * scale + b.left;
    const y = dot[1] * scale + b.top;
    o.dataset.world = w;
    d.dataset.world = w;
    o.style.setProperty('--mussol-owl-x', `${x}px`);
    o.style.setProperty('--mussol-owl-y', `${y}px`);
    o.style.setProperty('--mussol-owl-r', `${Math.max(24, 105 * scale)}px`);
    if (typeof window.mussolVdLayout === 'function') window.mussolVdLayout();
  }

  function updateLegacy() {
    const leg = $('mussol-legacy');
    if (!leg) return;
    if (w === 'L') {
      leg.hidden = false;
      leg.innerHTML = LEGACY_ICON_CARTA;
      leg.setAttribute('aria-label', 'Obrir la carta antiga del mussol');
      leg.setAttribute('title', 'Carta');
    } else if (w === 'I') {
      leg.hidden = false;
      leg.innerHTML = LEGACY_ICON_ESCOLA;
      leg.setAttribute('aria-label', "Anar a l'escola de la llum");
      leg.setAttribute('title', 'Escola');
    } else leg.hidden = true;
  }

  function display() {
    const f = current;
    if (!f) return;
    $('mussol-headline').textContent = expanded ? (f.kind === 'riddle' ? 'SA RESPOSTA' : f.kind === 'imagination' ? 'IMAGINAM UNA HISTÒRIA?' : 'UN POC MÉS...') : f.headline;
    $('mussol-message').textContent = expanded ? f.more : f.text;
    $('mussol-dialog').dataset.side = expanded ? 'more' : 'main';
    $('mussol-more').textContent = expanded ? 'TORNAR AS SECRET' : f.revealLabel;
    $('mussol-more').hidden = !f.more;
    $('mussol-favorite').setAttribute('aria-pressed', String(mussolState.favorites.includes(f.id)));
    $('mussol-favorite').setAttribute('aria-label', mussolState.favorites.includes(f.id) ? 'TREURE DES PREFERITS' : 'MARCAR COM A PREFERIT');
    $('mussol-favorite').textContent = mussolState.favorites.includes(f.id) ? '★' : '☆';
    $('mussol-dialog').dataset.cardId = f.id;
    updateLegacy();
    position();
  }

  function feedback(fresh, ok) {
    const saved = $('mussol-saved');
    saved.replaceChildren();
    clearTimeout(savedTimer);
    saved.classList.remove('mussol-saved--hint');
    if (!ok) {
      saved.textContent = 'NO DESAT';
      saved.classList.add('mussol-saved--hint');
      savedTimer = setTimeout(() => saved.replaceChildren(), 3200);
      return;
    }
    if (!fresh) {
      saved.textContent = 'RECUPERAT';
      saved.classList.add('mussol-saved--hint');
      savedTimer = setTimeout(() => saved.replaceChildren(), 1600);
      return;
    }
    const feather = document.createElement('span');
    feather.className = 'mussol-feather';
    feather.setAttribute('aria-hidden', 'true');
    feather.innerHTML = '<svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path d="M6 27C9 13 18 2 28 3c-1 12-10 22-21 22L6 27Z" fill="#c69a50"/><path d="M4 29 24 7M11 21l9-1M15 16l8-1" fill="none" stroke="#85602e" stroke-width="1.5" stroke-linecap="round"/></svg>';
    saved.append(feather, document.createTextNode('DESAT'));
    saved.classList.add('mussol-saved--hint');
    savedTimer = setTimeout(() => saved.replaceChildren(), 2000);
  }

  function cardFromLast() {
    mussolState = read();
    const id = mussolState.world[w]?.last;
    if (!id) return null;
    const raw = cards.find((c) => c.id === id);
    return raw ? S.present(raw, castleOpen()) : null;
  }

  function revealNext() {
    const r = S.next(cards, mussolState, w, { allowCandidates: true, castle: castleOpen() });
    if (!r.card) return;
    current = r.card;
    expanded = false;
    const ok = store(r.state);
    display();
    feedback(r.fresh, ok);
  }

  function reopenLast() {
    const c = cardFromLast();
    if (!c) return false;
    current = c;
    expanded = false;
    display();
    feedback(false, storageOK);
    return true;
  }

  function openDialog() {
    mussolState = read();
    if (reopenLast()) return;
    revealNext();
  }

  function allowed() {
    const now = performance.now();
    if (now - lastAction < 350) return false;
    lastAction = now;
    return true;
  }

  function setRoomInert(on) {
    const world = document.querySelector('.world');
    if (world) world.inert = on;
  }

  function enter() {
    if (open) return;
    open = true;
    const o = $('mussol-overlay');
    o.hidden = false;
    o.dataset.active = 'true';
    setRoomInert(true);
    const fx = $('mussol-fx');
    if (fx) { fx.hidden = false; fx.getAnimations().forEach((x) => x.cancel()); }
    openDialog();
    position();
    $('mussol-dialog').focus({ preventScroll: true });
  }

  function close() {
    if (!open) return;
    open = false;
    current = null;
    expanded = false;
    const o = $('mussol-overlay');
    o.hidden = true;
    delete o.dataset.active;
    setRoomInert(false);
    $('mussol-fx').hidden = true;
    clearTimeout(savedTimer);
    const saved = $('mussol-saved');
    saved.replaceChildren();
    saved.classList.remove('mussol-saved--hint');
    lastAction = -Infinity;
    position();
  }

  function ensureData() {
    if (ready || failed) return loadPromise;
    loadPromise = fetch(URL)
      .then((r) => { if (!r.ok) throw new Error('fetch'); return r.json(); })
      .then((j) => {
        if (!Array.isArray(j) || j.length !== 300) throw new Error('catalogue');
        catalogFull = j;
        cards = activePool(j);
        if (cards.length < 40) throw new Error('shortlist');
        ready = true;
      })
      .catch(() => { failed = true; });
    return loadPromise;
  }

  ensureShell();
  ensureData();

  window.mussolTryOwl = (world) => {
    if (!S) return false;
    if (failed) return false;
    if (!ready) {
      ensureData();
      return false;
    }
    if (state.place !== (world === 'L' ? 'library' : 'tower')) return false;
    w = world;
    ensureShell();
    enter();
    return true;
  };

  window.mussolOnRender = () => {
    if (open) {
      position();
      setRoomInert(true);
    }
  };

  window.mussolTest = { ready: () => ready, failed: () => failed, cardCount: () => cards.length, key: KEY };
})();