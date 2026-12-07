'use strict';
const TEL_URL = 'data/telescopi.json?v=tel3';
const TEL_SHIFT_MS = 300;
const TEL_CASTLE_VEIL_MS = 800;
const tel = {
  data: null, ready: false, failed: false, loading: null,
  phase: 'prep', index: 0, found: new Set(), entry: 0, sessionId: null, origin: 'tower',
  shiftBusy: false, reactAnim: null, castleVeilsOpen: false, castleRecorded: false,
};

function telBtn(txt, act, kind) {
  if (typeof ombresLevelBtn === 'function') return ombresLevelBtn(txt, act, kind || 'primary');
  return `<button type="button" class="f2-btn" data-action="${act}">${strip(txt)}</button>`;
}

function telCfg() {
  return tel.data && typeof tel.data === 'object' ? tel.data : null;
}

function telReduced() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function telEnsureData(cb) {
  if (tel.ready && tel.data) {
    cb();
    return;
  }
  if (tel.failed) {
    cb();
    return;
  }
  tel.loading = tel.loading || fetch(TEL_URL)
    .then((r) => {
      if (!r.ok) throw new Error('tel fetch');
      return r.json();
    })
    .then((j) => {
      if (j?.version !== 2 || !j.ocular || !j.panorama || !j.discovers?.length || j.enabled === false) throw new Error('tel disabled');
      tel.data = j;
      tel.ready = true;
    })
    .catch(() => {
      tel.failed = true;
    })
    .finally(() => {
      tel.loading = null;
    });
  tel.loading.then(() => cb());
}

function telEnabled() {
  return tel.ready && !tel.failed && !!telCfg()?.panorama;
}

function telResetSession() {
  tel.phase = 'prep';
  tel.index = 0;
  tel.found.clear();
  telCancelCastleUi();
}

function telCancelShift() {
  tel.shiftBusy = false;
}

function telCancelReaction() {
  if (tel.reactAnim) {
    try { tel.reactAnim.cancel(); } catch { /* noop */ }
    tel.reactAnim = null;
  }
  const spr = app.querySelector('.tel-opening .tel-sprite');
  if (spr) {
    spr.classList.remove('tel-sprite--react');
    spr.style.transform = '';
    spr.style.opacity = '';
  }
}

function telCancelCastleUi() {
  tel.castleVeilsOpen = false;
}

function telPrepScene() {
  const c = telCfg();
  const title = strip(c?.prep?.title || c?.title || 'EL TELESCOPI');
  const hint = strip(c?.prep?.hint || 'MIRA EL CEL! QUINS SECRETS HI TROBAREM?');
  const sala = strip(c?.prep?.sala || 'imagenes/torre.webp');
  const demo = strip(c?.prep?.demo || c?.ocular || '');
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  const primary = tel.phase === 'loading' ? '<span role="status">CARREGANT EL CEL…</span>' : telBtn(strip(c?.prep?.startBtn || 'COMENÇAR'), 'tel-prep-begin', 'primary');
  const stage = `<div class="ombres-prep-stage tel-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${sala}" alt="" decoding="async" draggable="false">${demo ? `<img class="tel-prep-demo" src="${demo}" alt="" decoding="async" draggable="false" aria-hidden="true">` : ''}</div>`;
  const guide = `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${rosset}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`;
  const inner = `<div class="dif-ready dif-ready--tel-entry dif-ready--ombres-entry" role="region" aria-labelledby="tel-prep-title"><div class="dif-ready-card"><p id="tel-prep-title" class="dif-ready-title">${title}</p><span class="visually-hidden">EL TELESCOPI</span><div class="ombres-prep-core">${stage}</div>${guide}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return sceneFrame(inner, 'torre');
}

const telImages = new Map();
const telDecoded = new Map();

function telLoadArt(src) {
  if (telImages.has(src)) return telImages.get(src);
  const img = new Image();
  img.src = src;
  const ready = img.decode().then(() => {
    telDecoded.set(src, img);
  }).catch((err) => {
    telImages.delete(src);
    throw err;
  });
  telImages.set(src, ready);
  return ready;
}

function telArt(src, cls, alt = '') {
  return `<span data-tel-art="${strip(src)}" class="${cls}" data-alt="${strip(alt)}"></span>`;
}

function telBindActions(root) {
  if (!root) return;
  root.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', () => action(el.dataset.action));
  });
}

function telBindArt(root) {
  if (!root) return;
  for (const slot of root.querySelectorAll('[data-tel-art]')) {
    const decoded = telDecoded.get(slot.dataset.telArt);
    if (!decoded) continue;
    const img = decoded.isConnected ? decoded.cloneNode(true) : decoded;
    img.className = slot.className;
    img.alt = slot.dataset.alt || '';
    img.draggable = false;
    slot.replaceWith(img);
  }
}

function telDiscoverAt(i) {
  return telCfg().discovers[i];
}

function telCaptionText() {
  const cfg = telCfg();
  if (tel.phase === 'castle') return cfg.copy.final;
  const d = telDiscoverAt(tel.index);
  return tel.found.has(d.id) ? d.fact : d.invite;
}

function telSyncCaption() {
  const cap = app.querySelector('.tel-caption');
  if (cap) cap.textContent = strip(telCaptionText());
}

function telSyncCount() {
  const cfg = telCfg();
  const el = app.querySelector('.tel-count');
  if (el) el.textContent = `${tel.found.size}/${cfg.discovers.length}`;
}

function telViewHtml(d) {
  const cfg = telCfg();
  const found = tel.found.has(d.id);
  const sparkCls = found ? 'tel-spark tel-spark--seen' : 'tel-spark';
  return `<div class="tel-view" data-tel-discover="${strip(d.id)}">
    <div class="tel-sky" style="--tel-sky-x:${d.sky}%">${telArt(cfg.panorama, 'tel-panorama')}</div>
    <button type="button" class="tel-object" style="width:${d.size}%" data-action="tel-observe" aria-label="${strip(d.label)}">
      ${telArt(d.asset, 'tel-sprite')}${telArt(cfg.ui.destell, sparkCls)}
    </button>
  </div>`;
}

function telCastleOpeningHtml() {
  const cfg = telCfg();
  const veils = tel.castleVeilsOpen || telReduced() ? ' tel-opening--veils-open' : '';
  return `<div class="tel-opening tel-opening--castle${veils}">
    <div class="tel-castle-layer">${telArt(cfg.castell.revealAsset, 'tel-castle', 'Un castell entre núvols')}</div>
    <span class="tel-veil tel-veil--left" aria-hidden="true"></span>
    <span class="tel-veil tel-veil--right" aria-hidden="true"></span>
  </div>`;
}

function telPulseDestell() {
  const spark = app.querySelector('.tel-opening .tel-spark');
  if (!spark) return;
  const ms = telReduced() ? 0 : (telCfg().ui?.destellMs || 650);
  spark.classList.remove('tel-spark--seen');
  void spark.offsetWidth;
  spark.animate([{ opacity: 1, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: ms, fill: 'forwards' });
  spark.classList.add('tel-spark--seen');
}

function telReactionMs(d) {
  const raw = d.reactionMs ?? d.reaction?.durationMs;
  if (typeof raw === 'number' && raw > 0) return raw;
  const table = {
    telescope_lluna: 800, telescope_saturn: 1000, telescope_cometa: 1000,
    telescope_constel: 900, telescope_jupiter: 1000, telescope_nau: 1200,
  };
  return table[d.id] || 900;
}

function telPlayReaction(d) {
  telCancelReaction();
  const spr = app.querySelector('.tel-opening .tel-sprite');
  if (!spr) return;
  const kind = d.reaction?.kind || d.reactionKind || d.id.replace('telescope_', '');
  const ms = telReduced() ? 0 : telReactionMs(d);
  spr.classList.remove('tel-sprite--react');
  void spr.offsetWidth;
  spr.classList.add('tel-sprite--react', `tel-sprite--${kind}`);
  const end = () => {
    spr.classList.remove('tel-sprite--react', `tel-sprite--${kind}`);
    tel.reactAnim = null;
  };
  if (ms <= 0) {
    end();
    return;
  }
  if (!spr.animate) {
    setTimeout(end, ms);
    return;
  }
  tel.reactAnim = spr.animate([], { duration: ms });
  tel.reactAnim.onfinish = tel.reactAnim.oncancel = end;
}

function telSetViewIndex(nextIndex, dir, opening) {
  if (tel.phase !== 'explore') return;
  const outD = telDiscoverAt(tel.index);
  const inD = telDiscoverAt(nextIndex);
  const sign = dir === 'next' ? 1 : -1;
  tel.index = nextIndex;
  telSyncCaption();

  if (!opening) return;

  if (telReduced() || !opening.animate) {
    opening.innerHTML = telViewHtml(inD);
    telBindArt(opening);
    telBindActions(opening);
    return;
  }

  tel.shiftBusy = true;
  const layer = document.createElement('div');
  layer.className = 'tel-shift-layer';
  layer.innerHTML = `<div class="tel-shift-pane tel-shift-pane--out" style="--tel-sign:${sign}">${telViewHtml(outD)}</div>
    <div class="tel-shift-pane tel-shift-pane--in" style="--tel-sign:${sign}">${telViewHtml(inD)}</div>`;
  const prev = opening.querySelector('.tel-view');
  if (prev) prev.remove();
  opening.appendChild(layer);
  telBindArt(layer);

  const rootAnim = layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: TEL_SHIFT_MS });
  const outPane = layer.querySelector('.tel-shift-pane--out');
  const inPane = layer.querySelector('.tel-shift-pane--in');
  const outSky = outPane?.querySelector('.tel-panorama');
  const inSky = inPane?.querySelector('.tel-panorama');

  const finish = () => {
    opening.innerHTML = telViewHtml(inD);
    telBindArt(opening);
    telBindActions(opening);
    tel.shiftBusy = false;
  };

  rootAnim.onfinish = rootAnim.oncancel = finish;

  const slide = `${sign * -100}%`;
  const skySlide = `${sign * -35}%`;
  outPane?.animate([
    { transform: 'translateX(0)' },
    { transform: `translateX(${slide})` },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  inPane?.animate([
    { transform: `translateX(${sign * 100}%)` },
    { transform: 'translateX(0)' },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  outSky?.animate([
    { transform: 'translateX(0)' },
    { transform: `translateX(${skySlide})` },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  inSky?.animate([
    { transform: `translateX(${sign * -35}%)` },
    { transform: 'translateX(0)' },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
}

function telShift(dir) {
  if (tel.shiftBusy || tel.phase !== 'explore') return;
  telCancelReaction();
  const n = telCfg().discovers.length;
  const next = (tel.index + (dir === 'next' ? 1 : -1) + n) % n;
  telSetViewIndex(next, dir, app.querySelector('.tel-opening'));
}

function telCastleRevealAnim() {
  const opening = app.querySelector('.tel-opening--castle');
  if (!opening || tel.castleVeilsOpen) return;
  if (telReduced()) {
    opening.classList.add('tel-opening--veils-open');
    tel.castleVeilsOpen = true;
    return;
  }
  const left = opening.querySelector('.tel-veil--left');
  const right = opening.querySelector('.tel-veil--right');
  const ms = TEL_CASTLE_VEIL_MS;
  const anim = opening.animate([], { duration: ms });
  anim.onfinish = anim.oncancel = () => {
    opening.classList.add('tel-opening--veils-open');
    tel.castleVeilsOpen = true;
  };
  left?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-102%)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  right?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(102%)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
}

function telRecordCastleOnce() {
  if (tel.castleRecorded) return;
  tel.castleRecorded = true;
  const recorded = activitatCompleta('telescopi', { sessionId: tel.sessionId });
  if (recorded && !activitatsLegacyKey('telescopi')) remember('telescope');
}

const telBindPrevious = bindExtras;
bindExtras = function telBindExtras() {
  telBindPrevious();
  if (state.place !== 'telescope') return;
  telBindArt(app);
  const opening = app.querySelector('.tel-opening');
  if (opening) telBindActions(opening);
  if (tel.phase === 'castle') telCastleRevealAnim();
};

function telEnter() {
  const origin = state.place;
  const request = ++tel.entry;
  telEnsureData(() => {
    if (state.place !== origin || request !== tel.entry) return;
    telResetSession();
    tel.origin = origin;
    go('telescope');
  });
}

async function telStartGame() {
  if (tel.phase === 'loading') return;
  const request = ++tel.entry;
  tel.phase = 'loading';
  tel.castleRecorded = false;
  telCancelShift();
  telCancelReaction();
  telCancelCastleUi();
  render();
  const cfg = telCfg();
  try {
    await Promise.all([cfg.panorama, cfg.ocular, cfg.castell.revealAsset, cfg.ui.destell,
      ...cfg.discovers.map(d => d.asset)].map(telLoadArt));
  } catch {
    if (request === tel.entry && state.place === 'telescope') {
      tel.phase = 'prep';
      render();
      notify('NO S’HA POGUT CARREGAR EL CEL. TORNA-HO A PROVAR.');
    }
    return;
  }
  if (request !== tel.entry || state.place !== 'telescope') return;
  tel.index = 0;
  tel.found.clear();
  tel.sessionId = activitatsSessionId();
  tel.phase = 'explore';
  render();
}

function telObserve() {
  if (tel.shiftBusy) return;
  const d = telDiscoverAt(tel.index);
  const first = !tel.found.has(d.id);
  if (first) {
    tel.found.add(d.id);
    const complete = tel.found.size === telCfg().discovers.length;
    if (complete) render();
    else {
      telSyncCount();
      telSyncCaption();
    }
    telPulseDestell();
  }
  telPlayReaction(d);
}

function telRevealCastle() {
  if (tel.phase !== 'explore' || tel.found.size !== telCfg().discovers.length) return;
  telCancelShift();
  telCancelReaction();
  tel.phase = 'castle';
  telRecordCastleOnce();
  render();
}

function telArrow(dir, label, glyph) {
  const off = tel.shiftBusy ? ' disabled' : '';
  return `<button type="button" class="tel-arrow tel-${dir}" data-action="tel-${dir}" aria-label="${label}"${off ? ' aria-disabled="true"' : ''}>${glyph}</button>`;
}

function telScene() {
  if (!telEnabled()) return telescopeViewOrig();
  if (tel.phase === 'prep' || tel.phase === 'loading') return telPrepScene();
  const cfg = telCfg();
  const castle = tel.phase === 'castle';
  const d = telDiscoverAt(tel.index);
  const opening = castle ? telCastleOpeningHtml()
    : `<div class="tel-opening">${telViewHtml(d)}</div>`;
  const message = castle ? cfg.copy.final : telCaptionText();
  const actions = castle ? telBtn('← TORNAR', 'back', 'secondary') + telBtn('↺ TORNAR A JUGAR', 'tel-replay', 'primary')
    : tel.found.size === cfg.discovers.length ? telBtn(cfg.copy.reveal, 'tel-castle', 'primary') : '';
  return sceneFrame(`<div class="tel-game">
    <div class="tel-board">
      <div class="tel-frame"><div class="tel-opening-wrap">${opening}</div>${telArt(cfg.ocular, 'tel-ring')}</div>
      ${castle ? '' : telArrow('prev', "MIRA A L’ESQUERRA", '←') + telArrow('next', 'MIRA A LA DRETA', '→')}
    </div>
    <div class="tel-story"><p class="tel-caption" role="status">${strip(message)}</p>
      ${castle ? '' : `<span class="tel-count" aria-label="Descobriments">${tel.found.size}/${cfg.discovers.length}</span>`}
    </div><div class="tel-actions">${actions}</div></div>`, 'torre');
}

const telescopeViewOrig = telescopeView;
SCENES.telescope = telScene;
const hotspotTel = hotspot;
hotspot = function(id) {
  if (state.place === 'tower' && id === 'telescope') return telEnter();
  return hotspotTel(id);
};

const actionTel = action;
action = function(id) {
  if (id === 'telescope-go') return telEnter();
  if (state.place !== 'telescope' || !telEnabled()) return actionTel(id);
  if (id === 'back') {
    ++tel.entry;
    telCancelShift();
    telCancelReaction();
    return leaveTo(tel.origin);
  }
  if (id === 'tel-prep-begin' && tel.phase === 'prep') return telStartGame();
  if (id === 'tel-replay' && tel.phase === 'castle') return telStartGame();
  if (tel.phase === 'explore') {
    if (id === 'tel-observe') return telObserve();
    if (id === 'tel-castle') return telRevealCastle();
    if (id === 'tel-prev' || id === 'tel-next') {
      if (tel.shiftBusy) return;
      return telShift(id === 'tel-next' ? 'next' : 'prev');
    }
  }
  return actionTel(id);
};