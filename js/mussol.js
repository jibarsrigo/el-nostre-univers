'use strict';
/* MUSSOL01 — bocadillo a LLEGIM! / INVESTIGUEM! (integració ENU). */
(() => {
  const S = window.MussolSelector;
  const KEY = 'nostre-mussols-v1';
  const URL = 'data/mussol-catalogue.json?v=mussol01fix02';
  const $ = (id) => document.getElementById(id);
  const worlds = { L: { dot: [129, 128] }, I: { dot: [694, 170] } };
  const BOOK_ICON = '<svg class="mussol-legacy-icon" viewBox="0 0 32 32" width="27" height="27" aria-hidden="true"><path d="M16 9C12 6 7 6 3.5 8v15.5C8 21.5 12 22 16 25c4-3 8-3.5 12.5-1.5V8C25 6 20 6 16 9Zm0 0v16M7 12c2-.6 4-.5 6 .5m6.5 0c2-1 4-1.1 6-.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const BOOK_LOCKED = 'Encara has de trobar el camí secret cap al castell.';
  const BOOK_SECTIONS = ['L', 'I', 'P'];
  let bookWorld = 'L';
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
<section id="mussol-dialog" role="dialog" aria-modal="false" aria-labelledby="mussol-message" class="mussol-paper" tabindex="-1">
<div class="mussol-paper-top"><span id="mussol-saved" class="mussol-saved" aria-live="polite"></span>
<button id="mussol-favorite" class="mussol-small mussol-star" type="button" aria-label="MARCAR COM A PREFERIT" aria-pressed="false">☆</button>
<button id="mussol-close" class="mussol-small mussol-dismiss" type="button" aria-label="TANCAR">×</button></div>
<div class="mussol-message-area"><div id="mussol-headline" class="mussol-headline"></div><p id="mussol-message" class="mussol-message"></p></div>
<div class="mussol-actions"><button id="mussol-legacy" class="mussol-legacy" type="button" hidden></button><button id="mussol-more" class="mussol-secondary" type="button"></button><button id="mussol-next" class="mussol-primary" type="button" aria-label="UN ALTRE SECRET">→</button></div>
</section></div>`;
    document.body.append(wrap.firstElementChild);
    $('mussol-close').addEventListener('click', () => close(true));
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
      if (!open) return;
      if (!bookUnlocked()) {
        const saved = $('mussol-saved');
        clearTimeout(savedTimer);
        saved.classList.add('mussol-saved--hint');
        saved.textContent = BOOK_LOCKED;
        savedTimer = setTimeout(() => saved.replaceChildren(), 5500);
        return;
      }
      if (window.nostreFastCastellBook?.(w)) close();
    });
    // A touch outside the speech bubble dismisses it without swallowing the action.
    const outside = e => { if (open && !$('mussol-book')?.open && !$('mussol-dialog').contains(e.target)) close(); };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('click', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', e => {
      if (open && !$('mussol-book')?.open && e.key === 'Escape') { e.preventDefault(); close(true); }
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

  function updateBookButton() {
    const button = $('mussol-legacy');
    button.hidden = false;
    button.innerHTML = BOOK_ICON;
    button.setAttribute('aria-label', 'Obrir El meu llibre');
    button.setAttribute('aria-haspopup', 'dialog');
    button.title = 'El meu llibre';
  }

  function bookUnlocked() {
    return typeof state !== 'undefined' && state.unlocked?.['castle-visited-v1'] === true;
  }

  function padrinaBookItems() {
    try {
      const entries = window.nostrePadrinaFavoriteEntries?.();
      if (Array.isArray(entries)) return entries.filter(entry => typeof entry?.id === 'string' && typeof entry.text === 'string' && entry.text.trim()).slice(0, 100);
    } catch {}
    return [];
  }

  function renderBook() {
    const dialog = $('mussol-book');
    const list = $('mussol-book-list');
    for (const button of dialog.querySelectorAll('[data-book-world]')) {
      button.setAttribute('aria-pressed', String(button.dataset.bookWorld === bookWorld));
    }
    const ids = read().favorites.filter(id => id.startsWith(bookWorld)).reverse();
    const matching = new Map(catalogFull.filter(f => f.id.startsWith(bookWorld)).map(f => [f.id, f]));
    const items = bookWorld === 'P' ? padrinaBookItems() : ids.map(id => matching.get(id)).filter(Boolean);
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'mussol-book-empty';
      empty.textContent = bookWorld === 'P'
        ? 'Aquí trobaràs els missatges de la Padrina que marquis amb una estrella.'
        : 'Toca l’estrella d’un secret del mussol i el trobaràs aquí.';
      list.append(empty);
    } else for (const [index, card] of items.entries()) {
      const row = document.createElement('div');
      row.className = 'mussol-book-item';
      const p = document.createElement('span');
      p.className = 'mussol-book-item-text';
      p.textContent = card.text;
      const star = document.createElement('button');
      star.type = 'button';
      star.className = 'mussol-book-unfavorite';
      star.title = 'Treu dels favorits';
      star.setAttribute('aria-label', 'Treu dels favorits: ' + card.text);
      star.textContent = '★';
      star.addEventListener('click', () => removeBookFavorite(card.id, index, row));
      row.append(p, star);
      list.append(row);
    }
    list.scrollTop = 0;
  }

  function removeBookFavorite(id, index, row) {
    const list = $('mussol-book-list');
    let ok;
    if (bookWorld === 'P') {
      ok = window.nostreRemovePadrinaFavorite?.(id);
    } else {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
        const stored = S.normalize(raw);
        if (!stored.favorites.includes(id)) ok = true;
        else {
          const next = S.favorite(stored, id, false);
          localStorage.setItem(KEY, JSON.stringify(next));
          mussolState = next;
          storageOK = true;
          ok = true;
        }
      } catch { ok = false; }
    }
    if (!ok) {
      list.querySelector('.mussol-book-error')?.remove();
      const error = document.createElement('p');
      error.className = 'mussol-book-error';
      error.setAttribute('role', 'status');
      error.textContent = 'No s’ha pogut treure el favorit. Torna-ho a provar.';
      row.after(error);
      error.scrollIntoView({block:'nearest'});
      return;
    }
    const offset = list.scrollTop;
    renderBook();
    list.scrollTop = offset;
    const buttons = list.querySelectorAll('.mussol-book-unfavorite');
    (buttons[Math.min(index, buttons.length - 1)] || list).focus({preventScroll:true});
  }

  function openBook(world) {
    if (!bookUnlocked() || !BOOK_SECTIONS.includes(world)) return;
    let dialog = $('mussol-book');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'mussol-book';
      dialog.setAttribute('aria-labelledby', 'mussol-book-title');
      dialog.innerHTML = `<div class="mussol-book-scene"><header><h2 id="mussol-book-title">El meu llibre</h2><button class="mussol-book-close" type="button" aria-label="Tancar el llibre" autofocus>×</button></header>
<div class="mussol-book-sections" role="group" aria-label="Seccions de favorits"><button type="button" data-book-world="L">Llegim</button><button type="button" data-book-world="I">Investiguem</button><button type="button" data-book-world="P">La Padrina</button></div>
<div class="mussol-book-list" id="mussol-book-list" tabindex="0" aria-label="Secrets preferits" aria-live="polite"></div></div>`;
      dialog.querySelector('.mussol-book-close').addEventListener('click', () => dialog.close());
      for (const button of dialog.querySelectorAll('[data-book-world]')) {
        button.addEventListener('click', () => { bookWorld = button.dataset.bookWorld; renderBook(); });
      }
      document.body.append(dialog);
      window.addEventListener('storage', event => {
        if (dialog.open && (event.key === KEY || event.key === 'nostre-padrina-favorits-v1' || event.key === null)) {
          // The Padrina's own storage listener invalidates its cache first.
          setTimeout(() => { if (dialog.open) renderBook(); }, 0);
        }
      });
    }
    bookWorld = world;
    if (!dialog.open) dialog.showModal();
    renderBook();
    if (!ready && !failed) ensureData()?.then(() => { if (dialog.open) renderBook(); });
  }

  window.nostreOpenSharedFavoriteBook = (world = 'L') => openBook(world);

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
    updateBookButton();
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

  function enter() {
    if (open) return;
    open = true;
    const o = $('mussol-overlay');
    o.hidden = false;
    o.dataset.active = 'true';
    const fx = $('mussol-fx');
    if (fx) { fx.hidden = false; fx.getAnimations().forEach((x) => x.cancel()); }
    openDialog();
    position();
    $('mussol-dialog').focus({ preventScroll: true });
  }

  function close(restoreFocus = false) {
    if (!open) return;
    open = false;
    current = null;
    expanded = false;
    const o = $('mussol-overlay');
    o.hidden = true;
    delete o.dataset.active;
    $('mussol-fx').hidden = true;
    clearTimeout(savedTimer);
    const saved = $('mussol-saved');
    saved.replaceChildren();
    saved.classList.remove('mussol-saved--hint');
    lastAction = -Infinity;
    if (restoreFocus && state.place === (w === 'L' ? 'library' : 'tower')) {
      document.querySelector('.world [data-hotspot="owl"]')?.focus({ preventScroll: true });
    }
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
    if (!open) return;
    if (state.place !== (w === 'L' ? 'library' : 'tower')) close();
    else position();
  };

  window.mussolTest = { ready: () => ready, failed: () => failed, cardCount: () => cards.length, key: KEY };
})();