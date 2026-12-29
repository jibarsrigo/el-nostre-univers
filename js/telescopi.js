'use strict';
const TEL_URL = 'data/telescopi.json?v=tel15d-castellpistes01';

// TEL-MUSICA-01: audio is optional and independent of story, rendering and portal timing.
const telJourneyAudio = (() => {
  const SRC = 'audio/es-viatge-cap-al-castell.mp3';
  const LEVEL = 0.72;
  const WAIT_LEVEL = 0.15;
  let session = null;

  function cancelFade(s) {
    if (s.raf !== null) cancelAnimationFrame(s.raf);
    s.raf = null;
  }
  function silence(s) {
    cancelFade(s);
    const a = s.audio;
    if (!a) return;
    s.audio = null;
    a.removeEventListener('error', s.onError);
    try { a.pause(); a.removeAttribute('src'); a.load(); } catch { /* optional audio */ }
  }
  function leave(restore = true) {
    const s = session;
    if (!s) return;
    session = null;
    silence(s);
    s.general?.removeEventListener('play', s.guard);
    // Restore only music that was playing before the launch; never start muted music.
    if (restore && s.resumeGeneral && !document.hidden && s.general?.paused && !s.general.ended) {
      try { s.general.play()?.catch(() => {}); } catch { /* autoplay can be denied */ }
    }
  }
  function start() {
    if (session || document.hidden) return;
    try {
      const a = new Audio();
      const general = document.getElementById('music');
      const s = { audio: a, general, resumeGeneral: !!general && !general.paused && !general.ended,
        raf: null, guard: null, onError: null };
      s.guard = () => { if (session === s) general.pause(); };
      s.onError = () => { if (session === s && s.audio === a) leave(); };
      session = s;
      if (general) { general.addEventListener('play', s.guard); general.pause(); }
      a.loop = true;
      a.playsInline = true;
      a.preload = 'none';
      a.volume = LEVEL;
      a.addEventListener('error', s.onError);
      a.src = SRC;
      // Called synchronously within the valid motor tap, never from render().
      const pending = a.play();
      if (pending && typeof pending.then === 'function') pending.then(() => {
        if (session !== s || s.audio !== a) a.pause();
      }).catch(() => { if (session === s && s.audio === a) leave(); });
    } catch { leave(); }
  }
  function fade(target, ms) {
    const s = session;
    const a = s?.audio;
    if (!a) return;
    cancelFade(s);
    const from = a.volume;
    const started = performance.now();
    function tick(now) {
      if (session !== s || s.audio !== a) return;
      const p = Math.min(1, Math.max(0, (now - started) / Math.max(1, ms)));
      try { a.volume = from + (target - from) * p; } catch { /* unsupported volume */ }
      s.raf = p < 1 ? requestAnimationFrame(tick) : null;
    }
    s.raf = requestAnimationFrame(tick);
  }
  function portal(ms) { fade(WAIT_LEVEL, ms); }
  function reveal(ms) { fade(0, ms); }
  function finish() { if (session) silence(session); }
  function sync() {
    if (session && (state.place !== 'telescope' || tel.phase !== 'journey')) leave();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(false); });
  window.addEventListener('pagehide', () => leave(false));
  function time() {
    const a = session?.audio;
    if (!a || a.error || a.ended || a.muted || a.volume === 0) return null;
    return a.currentTime;
  }
  return Object.freeze({ start, portal, reveal, finish, leave, sync, time });
})();
// TEL8: durations include the last staggered particle/wave.
const TEL8_FX_MS = Object.freeze({ rosset: 6800, rings: 4800, comet: 5000, radio: 3600, motor: 3200 });
const TEL8_REDUCED_FX_MS = 2200;
const TEL_SHIFT_MS = 460;
const telActionAbort = new WeakMap();
const tel = {
  data: null, ready: false, failed: false, loading: null,
  phase: 'prep', index: 0, found: new Set(), entry: 0, sessionId: null, origin: 'tower',
  shiftBusy: false, shiftGen: 0, shiftLayer: null, shiftFrame: null, reactAnim: null, subAnim: null, animGen: 0,
  nauTimers: [], castleRecorded: false,
  secrets: null, journeyStep: 0, journeyTapAt: -Infinity, journeyOrigin: null,
};

function telBtn(txt, act, kind) {
  const label = strip(txt);
  if (typeof ombresLevelBtn === 'function') {
    return ombresLevelBtn(label, act, kind || 'primary');
  }
  const kindCls = kind && kind !== 'primary' ? ` f2-btn--${kind}` : '';
  return `<button type="button" class="f2-btn${kindCls}" data-action="${act}">${label}</button>`;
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
  telFlight14.stop();
  telJourneyAudio.leave();
  tel.phase = 'prep';
  tel.index = 0;
  tel.found.clear();
  tel.secrets = null;
  tel.journeyStep = 0;
  tel.journeyOrigin = null;
  tel.journeyTapAt = -Infinity;
}

function telSecretsCfg(discoverId) {
  return telCfg()?.secrets?.[discoverId] || null;
}

function telSecretsEnsure() {
  if (tel.secrets) return;
  const craters = telSecretsCfg('telescope_lluna')?.craters || [];
  const special = craters.length ? craters[Math.floor(Math.random() * craters.length)].id : null;
  tel.secrets = {
    lluna: { specialId: special, starFound: false, marked: new Set() },
    rosset: { lit: new Set(), constellationDone: false },
    nau: { lastPattern: null, messageReceived: false },
  };
}

function telZonePct(x, y, sw, sh) {
  return { left: `${(x / sw) * 100}%`, top: `${(y / sh) * 100}%` };
}

function telLlunaSecretHtml(cfg) {
  const st = tel.secrets?.lluna;
  if (!st) return '';
  const [sw, sh] = cfg.sprite;
  const marks = cfg.craters.map((c) => {
    const pos = telZonePct(c.x, c.y, sw, sh);
    const special = c.id === st.specialId;
    const classes = [
      'tel-secret-fx', 'tel-secret-fx--crater',
      special && st.starFound ? 'tel-secret-fx--special tel-secret-fx--star-found' : '',
      special && !st.starFound ? 'tel-secret-fx--crater-hint' : '',
      !special ? `tel-secret-fx--crater-${c.id}` : '',
      st.marked.has(c.id) ? 'tel7-crater-marked' : '',
    ].filter(Boolean).join(' ');
    const star = special && st.starFound
      ? '<span class="tel-lluna-star" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path fill="#ffd56a" d="M12 2l2.6 6.5L21 9.3l-5 4.2 1.6 6.5L12 17.2 6.4 20l1.6-6.5-5-4.2 6.4-.8z"/></svg></span>'
      : '';
    const hit = `<button type="button" class="tel-secret-hit tel-secret-hit--crater" data-action="tel-secret--${c.id}" aria-label="CRÀTER ${cfg.craters.indexOf(c) + 1}" style="left:${pos.left};top:${pos.top}"></button>`;
    const fx = `<span class="${classes}" style="left:${pos.left};top:${pos.top}">${star}</span>`;
    return hit + fx;
  }).join('');
  return `<div class="tel-secrets tel-secrets--lluna" role="group" aria-label="CRÀTERS DE LA LLUNA">${marks}</div>`;
}

function telRossetSecretHtml(cfg) {
  const st = tel.secrets?.rosset;
  if (!st) return '';
  const [sw, sh] = cfg.sprite;
  const stars = cfg.stars.map((s) => {
    const pos = telZonePct(s.x, s.y, sw, sh);
    const lit = st.lit.has(s.id);
    const fxCls = lit ? 'tel-secret-fx tel-secret-fx--rosset tel-secret-fx--rosset-lit' : 'tel-secret-fx tel-secret-fx--rosset tel-secret-fx--rosset-hint';
    const hit = `<button type="button" class="tel-secret-hit tel-secret-hit--star" data-action="tel-secret--${s.id}" aria-label="ESTRELLA ${cfg.stars.indexOf(s) + 1}" style="left:${pos.left};top:${pos.top}"></button>`;
    return hit + `<span class="${fxCls}" style="left:${pos.left};top:${pos.top}"></span>`;
  }).join('');
  const all = st.constellationDone ? ' tel-secrets--rosset-all' : '';
  // Painted glow independent of individual secret marks. It works on the very first touch.
  const glow = `<svg class="tel9-rosset-glow" viewBox="0 0 ${sw} ${sh}" aria-hidden="true"><defs><radialGradient id="tel9-star-halo"><stop stop-color="#fffbea" stop-opacity=".96"/><stop offset=".24" stop-color="#ffe9a0" stop-opacity=".9"/><stop offset=".58" stop-color="#ffc75b" stop-opacity=".55"/><stop offset="1" stop-color="#ffb34e" stop-opacity="0"/></radialGradient></defs>${cfg.stars.map(({x,y})=>`<g><circle cx="${x}" cy="${y}" r="65" fill="url(#tel9-star-halo)"/><path d="M${x} ${y-26}l5 20 21 6-21 6-5 20-5-20-21-6 21-6Z" fill="#fff8d5"/></g>`).join('')}</svg>`;
  return `<div class="tel-secrets tel-secrets--rosset${all}" role="group" aria-label="ESTRELLES D’EN ROSSET">${glow}${stars}</div>`;
}

function telNauSecretHtml(cfg) {
  telSecretsEnsure();
  const msgPending = !tel.secrets.nau.messageReceived;
  const [sw, sh] = cfg.sprite;
  // The invited antenna is a real target even before the ship is discovered.
  const available = tel.found.has('telescope_nau') ? (cfg.halos || []) : (cfg.halos || []).filter(h => h.id === 'antenna');
  const halos = available.map((h) => {
    const pos = telZonePct(h.x, h.y, sw, sh);
    const hit = `<button type="button" class="tel-secret-hit tel-secret-hit--nau" data-action="tel-secret--${h.id}" aria-label="${({antenna: 'ANTENA', light: 'LLUM', motor: 'MOTOR'})[h.id] || 'SECRET'}" style="left:${pos.left};top:${pos.top}"></button>`;
    const hint = h.id === 'antenna' && msgPending ? ' tel-secret-fx--nau-antenna-hint' : '';
    return hit + `<span class="tel-secret-fx tel-secret-fx--nau-halo${hint}" style="left:${pos.left};top:${pos.top}"></span>`;
  }).join('');
  const effects = `<svg class="tel7-effect-art tel7-radio" viewBox="0 0 512 512" aria-hidden="true"><g fill="none" stroke="#c6f7ff" stroke-width="8">${[26,46,66].map((r, i) => `<circle cx="200" cy="97" r="${r}" style="--i:${i}"/>`).join('')}</g></svg>
    <svg class="tel7-effect-art tel7-engine" viewBox="0 0 512 512" aria-hidden="true"><defs><linearGradient id="tel7-engine-light"><stop stop-color="#e4faff"/><stop offset=".55" stop-color="#7be1ff"/><stop offset="1" stop-color="#8d8cff" stop-opacity="0"/></linearGradient></defs><path d="M405 240 Q455 193 551 192 Q512 242 413 267 Q437 246 405 240Z" fill="url(#tel7-engine-light)"/><path d="M418 241 Q466 213 518 208 Q474 249 418 253Z" fill="#e4faff"/><ellipse cx="432" cy="232" rx="13" ry="10" fill="#f1fdff"/></svg>`;
  return `<div class="tel-secrets tel-secrets--nau" role="group" aria-label="SECRETS DE LA NAU">${halos}${effects}</div>`;
}

// TEL7: visual secrets only; they never gate the six discoveries or the castle.
function tel7Hotspot(zone, sw, sh, label) {
  const pos = telZonePct(zone.x, zone.y, sw, sh);
  return `<button type="button" class="tel-secret-hit tel7-extra-hit" data-action="tel-secret--${zone.id}" aria-label="${strip(label)}" style="left:${pos.left};top:${pos.top}"></button><span class="tel-secret-fx tel7-secret-hint" style="left:${pos.left};top:${pos.top}"></span>`;
}

function tel7SaturnHtml(cfg) {
  const hits = cfg.zones.map(z => tel7Hotspot(z, ...cfg.sprite, 'ANELLS DE SATURN')).join('');
  // Coordinates from the original 512×512 sprite: visible front arc and far right rim.
  const path = 'M 48 349 C 23 385 124 355 254 299 S 456 205 470 163 Q 478 144 439 151';
  return `<div class="tel-secrets tel7-saturn" role="group" aria-label="ANELLS DE SATURN">${hits}<svg class="tel7-effect-art tel7-ring-light" viewBox="0 0 512 512" aria-hidden="true"><path d="${path}" pathLength="100"/><path d="${path}" pathLength="100"/></svg></div>`;
}

function tel7CometHtml(cfg) {
  const hits = cfg.zones.map(z => tel7Hotspot(z, ...cfg.sprite, 'COA DEL COMETA')).join('');
  const particles = [[222,258,5],[270,230,4],[315,202,7],[352,170,5],[390,150,4],[423,123,6],[330,264,4],[450,200,5],[185,300,4]];
  return `<div class="tel-secrets tel7-comet" role="group" aria-label="COA DEL COMETA">${hits}<svg class="tel7-effect-art tel7-comet-dust" viewBox="0 0 512 512" aria-hidden="true">${particles.map(([x,y,r],i)=>`<circle cx="${x}" cy="${y}" r="${r}" style="--i:${i}"/>`).join('')}</svg></div>`;
}

function tel7JupiterHtml() {
  // Four largest moons, illustrative arrangement, not a scale model.
  return `<div class="tel-secrets tel7-jupiter-moons" role="img" aria-label="LES QUATRE GRANS LLUNES DE JÚPITER">${['Ió','Europa','Ganimedes','Cal·listo'].map((name,i)=>`<span class="tel7-moon tel7-moon--${i}" title="${name}"></span>`).join('')}</div>`;
}

function telSecretsHtml(d) {
  if (!tel.found.has(d.id) && d.id !== 'telescope_nau') return '';
  if (d.id === 'telescope_jupiter') return tel7JupiterHtml();
  const cfg = telSecretsCfg(d.id);
  if (!cfg) return '';
  telSecretsEnsure();
  if (d.id === 'telescope_saturn') return tel7SaturnHtml(cfg);
  if (d.id === 'telescope_cometa') return tel7CometHtml(cfg);
  if (d.id === 'telescope_lluna') return telLlunaSecretHtml(cfg);
  if (d.id === 'telescope_constel') return telRossetSecretHtml(cfg);
  if (d.id === 'telescope_nau') return telNauSecretHtml(cfg);
  return '';
}

function telBumpAnimGen() {
  tel.animGen += 1;
  return tel.animGen;
}

function telCancelShift() {
  tel.shiftBusy = false;
  tel.shiftGen += 1;
  if (tel.shiftFrame !== null) cancelAnimationFrame(tel.shiftFrame);
  tel.shiftFrame = null;
  tel.shiftLayer?.parentElement?.classList.remove('tel-opening--paint-shift');
  tel.shiftLayer?.remove();
  tel.shiftLayer = null;
}

function telCancelSubAnims() {
  if (tel.subAnim) {
    try { tel.subAnim.cancel(); } catch { /* noop */ }
    tel.subAnim = null;
  }
  tel.nauTimers.forEach((t) => clearTimeout(t));
  tel.nauTimers = [];
  const opening = app.querySelector('.tel-opening');
  if (opening) {
    opening.querySelectorAll('[data-tel7-fx]').forEach((el) => el.removeAttribute('data-tel7-fx'));
    opening.querySelectorAll('.tel-secret-fx--pulse, .tel-secrets--rosset-burst').forEach((el) => {
      el.classList.remove('tel-secret-fx--pulse', 'tel-secrets--rosset-burst');
    });
  }
}

function telCancelReaction() {
  telBumpAnimGen();
  if (tel.reactAnim) {
    try { tel.reactAnim.cancel(); } catch { /* noop */ }
    tel.reactAnim = null;
  }
  telCancelSubAnims();
  const wrap = app.querySelector('.tel-opening .tel-object-wrap');
  const spr = app.querySelector('.tel-opening .tel-sprite');
  if (wrap) {
    wrap.classList.remove('tel-wrap--react', 'tel-wrap--nau-repeat');
    [...wrap.classList].filter((c) => c.startsWith('tel-wrap--') && c !== 'tel-wrap--react' && c !== 'tel-wrap--nau-repeat').forEach((c) => wrap.classList.remove(c));
    wrap.style.transform = '';
    wrap.style.filter = '';
  }
  if (spr) {
    spr.classList.remove('tel-sprite--react', 'tel-sprite--nau-repeat');
    spr.style.transform = '';
    spr.style.opacity = '';
    spr.style.filter = '';
  }
}

function telPrepScene() {
  const c = telCfg();
  const title = strip(c?.prep?.title || c?.title || 'EL TELESCOPI');
  const hint = strip(c?.prep?.hint || 'TROBA SIS SECRETS I PODRÀS VIATJAR AL CASTELL!');
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  const primary = tel.phase === 'loading' ? '<span role="status">CARREGANT EL CEL…</span>' : telBtn(strip(c?.prep?.startBtn || 'COMENÇAR'), 'tel-prep-begin', 'primary');
  // A new preview composed from the approved original sky, moon and optical frame.
  const stage = `<div class="tel9-prep-preview" role="img" aria-label="EL CEL ESTRELLAT VIST PEL TELESCOPI"><img class="tel9-preview-sky" src="${c.panorama}" alt="" draggable="false"><div class="tel9-preview-frame"><div class="tel9-preview-opening"><img src="${c.discovers[0].asset}" alt="" draggable="false"></div><img class="tel9-preview-ring" src="${c.ocular}" alt="" draggable="false"></div><span class="tel9-preview-spark" aria-hidden="true">✦</span></div>`;
  const guide = `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${rosset}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`;
  const inner = `<div class="dif-ready dif-ready--tel-entry dif-ready--ombres-entry" role="region" aria-labelledby="tel-prep-title"><div class="dif-ready-card"><p id="tel-prep-title" class="visually-hidden">${title}</p><span class="visually-hidden">EL TELESCOPI</span><div class="ombres-prep-core">${stage}</div>${guide}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return universVidrePrepScene(title, inner, 'torre', 'univers-vidre-prep--tel f2-scene--tel-prep');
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

function telPickSecretHit(root, clientX, clientY) {
  const hits = [...root.querySelectorAll('.tel-secret-hit')];
  if (!hits.length) return null;
  let best = null;
  let bestD = Infinity;
  for (const h of hits) {
    const b = h.getBoundingClientRect();
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const pad = Math.max(b.width, b.height) * 0.55;
    const inRect = clientX >= b.x - pad && clientX <= b.x + b.width + pad
      && clientY >= b.y - pad && clientY <= b.y + b.height + pad;
    if (!inRect) continue;
    const d = (clientX - cx) ** 2 + (clientY - cy) ** 2;
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best;
}

function telOnSecretPointer(ev, root) {
  const prox = ev.detail === 0 ? null : telPickSecretHit(root, ev.clientX, ev.clientY);
  const direct = ev.target.closest?.('.tel-secret-hit');
  const hit = prox || (direct && root.contains(direct) ? direct : null);
  if (!hit) return false;
  ev.stopPropagation();
  ev.preventDefault();
  const act = hit.dataset.action;
  if (act?.startsWith('tel-secret--')) telSecret(act.slice('tel-secret--'.length));
  return true;
}

function telBindActions(root, opts) {
  if (!root) return;
  const prev = telActionAbort.get(root);
  if (prev) prev.abort();
  const ac = new AbortController();
  telActionAbort.set(root, ac);
  if (opts?.onlySecrets) {
    root.addEventListener('click', (ev) => { telOnSecretPointer(ev, root); }, { capture: true, signal: ac.signal });
    return;
  }
  if (opts?.onlyObserve) {
    root.addEventListener('click', (ev) => {
      const target = ev.target.closest?.('[data-action="tel-observe"]');
      if (!target || !root.contains(target)) return;
      const wrap = target.closest('.tel-object-wrap');
      // A touch near a secret is one secret touch, not a second observation.
      if (wrap && ev.detail !== 0 && telOnSecretPointer(ev, wrap)) return;
      ev.stopImmediatePropagation();
      telObserve();
    }, { capture: true, signal: ac.signal });
    return;
  }
  root.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', (ev) => {
      const act = el.dataset.action;
      if (act && act.startsWith('tel-secret--')) {
        telOnSecretPointer(ev, root);
        return;
      }
      action(act);
    }, { signal: ac.signal });
  });
}

function telBindArt(root) {
  if (!root) return;
  for (const slot of root.querySelectorAll('[data-tel-art]')) {
    const decoded = telDecoded.get(slot.dataset.telArt);
    if (!decoded) continue;
    // Journey/sky and discovery sparks must never inherit WAAPI effects from a reused decoded node.
    // Keep inline flight transforms off the cached ship and panorama on TORNAR.
    const freshJourney = slot.matches('.tel14-ship, .tel14-sky, .tel14-last') ||
      slot.classList.contains('tel9-journey-sky') || slot.classList.contains('tel9-journey-castle') || slot.classList.contains('tel-porta-art') || slot.classList.contains('tel10-launch-ship') || slot.classList.contains('tel-panorama') || slot.classList.contains('tel-spark');
    const img = freshJourney || decoded.isConnected ? decoded.cloneNode(true) : decoded;
    img.className = slot.className;
    img.alt = slot.dataset.alt || '';
    img.draggable = false;
    slot.replaceWith(img);
  }
}

function telDiscoverAt(i) {
  return telCfg().discovers[i];
}

function telIsNauView() {
  return tel.phase === 'explore' && telDiscoverAt(tel.index).id === 'telescope_nau';
}

function telCaptionText() {
  const d = telDiscoverAt(tel.index);
  if (d.id === 'telescope_nau') {
    telSecretsEnsure();
    const st = tel.secrets.nau;
    if (!st.messageReceived) return 'HEM REBUT UN MISSATGE!';
    return 'HEM TROBAT UNA COSA MOLT ESPECIAL!';
  }
  return tel.found.has(d.id) ? d.fact : d.invite;
}

function telNauJourneyReady() {
  return telIsNauView() && tel.found.size === telCfg().discovers.length && !!tel.secrets?.nau?.messageReceived;
}

function tel10ShipReady() {
  return telNauJourneyReady();
}

function telNauCaptionExtra() {
  if (!telIsNauView()) {
    return tel.phase === 'explore' && tel.found.size === telCfg().discovers.length
      ? '<span class="tel13-nau-invite--more">TORNA A LA NAU!</span>' : '';
  }
  telSecretsEnsure();
  if (!tel.secrets.nau.messageReceived) return '<span class="tel13-nau-invite">TOCA L\'ANTENA!</span>';
  if (telNauJourneyReady()) return '<span class="tel10-nau-invite">TOCA EL MOTOR PER PARTIR!</span>';
  return '<span class="tel13-nau-invite--more">ENCARA QUEDEN SECRETS PER DESCOBRIR!</span>';
}

function telSyncCaption() {
  const cap = app.querySelector('.tel-caption');
  if (!cap) return;
  cap.textContent = strip(telCaptionText());
  cap.insertAdjacentHTML('beforeend', telNauCaptionExtra());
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
  const object = `<div class="tel-object-wrap" style="width:${d.size}%">
    <button type="button" class="tel-object" data-action="tel-observe" aria-label="${strip(d.label)}">
      ${telArt(d.asset, 'tel-sprite')}${telArt(cfg.ui.destell, sparkCls)}
    </button>
    ${telSecretsHtml(d)}
  </div>`;
  return `<div class="tel-view" data-tel-discover="${strip(d.id)}">
    <div class="tel-sky" style="--tel-sky-x:${d.sky}%">${telArt(cfg.panorama, 'tel-panorama')}</div>
    ${object}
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
    telescope_lluna: 800, telescope_saturn: 1000, telescope_cometa: 5000,
    telescope_constel: 900, telescope_jupiter: 1000, telescope_nau: 1200,
  };
  return table[d.id] || 900;
}

function telPlayReaction(d, opts) {
  telCancelReaction();
  const wrap = app.querySelector('.tel-opening .tel-object-wrap');
  const spr = app.querySelector('.tel-opening .tel-sprite');
  if (!wrap || !spr) return;
  const kind = d.reaction?.kind || d.reactionKind || d.id.replace('telescope_', '');
  const ms = telReduced() ? 0 : telReactionMs(d);
  const gen = telBumpAnimGen();
  spr.classList.remove('tel-sprite--react', 'tel-sprite--nau-repeat');
  wrap.classList.remove('tel-wrap--react', 'tel-wrap--nau-repeat');
  [...wrap.classList].filter((c) => c.startsWith('tel-wrap--')).forEach((c) => wrap.classList.remove(c));
  void wrap.offsetWidth;
  wrap.classList.add('tel-wrap--react', `tel-wrap--${kind}`);
  if (opts?.nauRepeat) wrap.classList.add('tel-wrap--nau-repeat');
  const end = () => {
    if (gen !== tel.animGen) return;
    wrap.classList.remove('tel-wrap--react', `tel-wrap--${kind}`, 'tel-wrap--nau-repeat');
    spr.classList.remove('tel-sprite--react', `tel-sprite--${kind}`, 'tel-sprite--nau-repeat');
    tel.reactAnim = null;
  };
  if (ms <= 0) {
    end();
    return;
  }
  if (!wrap.animate) {
    const t = setTimeout(end, ms);
    tel.nauTimers.push(t);
    return;
  }
  tel.reactAnim = wrap.animate([], { duration: ms });
  tel.reactAnim.onfinish = tel.reactAnim.oncancel = end;
}

function telFxPulseEl(el, cls, ms) {
  if (!el) return;
  const dur = telReduced() ? 0 : ms;
  const gen = telBumpAnimGen();
  el.classList.remove(cls);
  void el.offsetWidth;
  if (dur <= 0) return;
  el.classList.add(cls);
  if (el.animate) {
    if (tel.subAnim) {
      try { tel.subAnim.cancel(); } catch { /* noop */ }
    }
    tel.subAnim = el.animate([], { duration: dur });
    tel.subAnim.onfinish = tel.subAnim.oncancel = () => {
      if (gen !== tel.animGen) return;
      el.classList.remove(cls);
      tel.subAnim = null;
    };
  } else {
    const t = setTimeout(() => {
      if (gen !== tel.animGen) return;
      el.classList.remove(cls);
    }, dur);
    tel.nauTimers.push(t);
  }
}

function telNauPickPattern() {
  const all = [
    { pulses: 1, sway: false },
    { pulses: 2, sway: false },
    { pulses: 2, sway: true },
    { pulses: 3, sway: false },
    { pulses: 3, sway: true },
  ];
  let pool = all.slice();
  const last = tel.secrets?.nau?.lastPattern;
  if (last) pool = pool.filter((p) => p.pulses !== last.pulses || p.sway !== last.sway);
  const pick = pool[Math.floor(Math.random() * pool.length)] || all[0];
  tel.secrets.nau.lastPattern = pick;
  return pick;
}

function telNauRepeatReaction() {
  const pat = telNauPickPattern();
  const unit = telReduced() ? 0 : 360;
  const wrap = app.querySelector('.tel-opening .tel-object-wrap');
  const spr = wrap?.querySelector('.tel-sprite');
  if (!wrap || !spr || unit <= 0) return;
  const gen = telBumpAnimGen();
  if (tel.reactAnim) {
    try { tel.reactAnim.cancel(); } catch { /* noop */ }
    tel.reactAnim = null;
  }
  telCancelSubAnims();
  const sway = pat.sway ? [-2.4, 2.4, -1.2] : [0, 0, 0];
  const seq = [];
  for (let i = 0; i < pat.pulses; i++) {
    seq.push(
      { transform: `translateY(${sway[i % sway.length] || 0}%)`, filter: 'brightness(1.18)' },
      { transform: 'translateY(0)', filter: 'brightness(1)' },
    );
  }
  spr.classList.add('tel-sprite--nau-repeat');
  tel.reactAnim = spr.animate(seq, { duration: unit * pat.pulses, easing: 'ease-in-out' });
  tel.reactAnim.onfinish = tel.reactAnim.oncancel = () => {
    if (gen !== tel.animGen) return;
    spr.classList.remove('tel-sprite--nau-repeat');
    spr.style.transform = '';
    spr.style.filter = '';
    tel.reactAnim = null;
  };
}

function tel7Effect(kind) {
  const ms = TEL8_FX_MS[kind];
  if (!ms) return;
  const layer = app.querySelector('.tel-opening .tel-secrets');
  if (!layer) return;
  telCancelSubAnims();
  void layer.offsetWidth; // restart CSS animation on repeated taps
  layer.setAttribute('data-tel7-fx', kind);
  // Separate lifetime from the main object animation; no shared generation bump.
  const dur = telReduced() ? TEL8_REDUCED_FX_MS : ms;
  const entry = tel.entry;
  const finish = () => {
    if (entry === tel.entry && layer.getAttribute('data-tel7-fx') === kind) layer.removeAttribute('data-tel7-fx');
  };
  if (layer.animate) {
    const anim = layer.animate([], { duration: dur });
    tel.subAnim = anim;
    anim.onfinish = anim.oncancel = () => {
      if (tel.subAnim !== anim) return;
      tel.subAnim = null;
      finish();
    };
  } else {
    tel.nauTimers.push(setTimeout(finish, dur));
  }
}

function telCraterPulseKeyframes(id) {
  const pulses = {
    c0: [
      { filter: 'brightness(1.28)', transform: 'translate(-50%, -50%) scale(1.22)' },
      { filter: 'brightness(1)', transform: 'translate(-50%, -50%) scale(1)' },
    ],
    c1: [
      { filter: 'brightness(1.14)', transform: 'translate(-50%, -50%) scale(1.05)' },
      { filter: 'brightness(1)', transform: 'translate(-50%, -50%) scale(1.1)' },
      { filter: 'brightness(1)', transform: 'translate(-50%, -50%) scale(1)' },
    ],
    c2: [
      { filter: 'brightness(1.2)', transform: 'translate(-50%, -50%) scale(1)' },
      { filter: 'brightness(1.08)', transform: 'translate(-50%, -50%) scale(1.16)' },
      { filter: 'brightness(1)', transform: 'translate(-50%, -50%) scale(1)' },
    ],
    c3: [
      { filter: 'brightness(1.12)', transform: 'translate(-50%, -50%) scale(1)' },
      { filter: 'brightness(1.22)', transform: 'translate(-50%, -50%) scale(1.14)' },
      { filter: 'brightness(1)', transform: 'translate(-50%, -50%) scale(1)' },
    ],
  };
  return pulses[id] || pulses.c3;
}

function telSecretCrater(id) {
  const st = tel.secrets?.lluna;
  const cfg = telSecretsCfg('telescope_lluna');
  if (!st || !cfg?.craters.some(c => c.id === id)) return;
  const special = id === st.specialId;
  st.marked.add(id);
  if (special) st.starFound = true;
  telRefreshObjectLayer();
  const fx = app.querySelector(`.tel-secret-hit[data-action="tel-secret--${id}"] + .tel-secret-fx`);
  if (!fx || telReduced() || !fx.animate) return;
  // The persistent halo is separate from the short replayable feedback.
  const frames = telCraterPulseKeyframes(id);
  const anim = fx.animate(frames, { duration: 720, easing: 'ease-out' });
  tel.subAnim = anim;
  anim.onfinish = anim.oncancel = () => { if (tel.subAnim === anim) tel.subAnim = null; };
}

function telRefreshObjectLayer() {
  const opening = app.querySelector('.tel-opening');
  if (!opening) return;
  const d = telDiscoverAt(tel.index);
  const wrap = opening.querySelector('.tel-object-wrap');
  if (!wrap) return;
  const old = wrap.querySelector('.tel-secrets');
  if (old) old.remove();
  wrap.insertAdjacentHTML('beforeend', telSecretsHtml(d));
  telBindActions(wrap, { onlySecrets: true });
}

function telSecretStar(id) {
  const st = tel.secrets?.rosset;
  const cfg = telSecretsCfg('telescope_constel');
  if (!st || !cfg?.stars.some(s => s.id === id)) return;
  if (st.lit.has(id)) {
    tel7Effect('rosset');
    return;
  }
  st.lit.add(id);
  const burst = st.lit.size === cfg.stars.length && !st.constellationDone;
  if (burst) st.constellationDone = true;
  telRefreshObjectLayer();
  tel7Effect('rosset');
}

function telSecretHalo(id) {
  if (id === 'motor' && telNauJourneyReady()) return telStartJourney('ship');
  if (id === 'antenna') {
    telSecretsEnsure();
    telCancelReaction();
    const first = !tel.found.has('telescope_nau');
    tel.secrets.nau.messageReceived = true;
    if (first) {
      // One antenna touch both discovers the ship and receives the message.
      tel.found.add('telescope_nau');
      telSyncCount();
      telRefreshObjectLayer();
    } else {
      app.querySelector('.tel-secret-fx--nau-antenna-hint')?.classList.remove('tel-secret-fx--nau-antenna-hint');
    }
    telSyncCaption();
    return tel7Effect('radio');
  }
  if (id === 'motor') {
    telCancelReaction();
    return tel7Effect('motor');
  }
  if (id !== 'light') return;
  telCancelReaction();
  const fx = app.querySelector(`.tel-secret-hit[data-action="tel-secret--${id}"] + .tel-secret-fx--nau-halo`);
  telFxPulseEl(fx, 'tel-secret-fx--pulse', 500);
}

function telSecret(zoneId) {
  if (tel.shiftBusy || tel.phase !== 'explore') return;
  const d = telDiscoverAt(tel.index);
  if (!tel.found.has(d.id) && !(d.id === 'telescope_nau' && zoneId === 'antenna')) return;
  telCancelSubAnims();
  if (d.id === 'telescope_lluna') return telSecretCrater(zoneId);
  if (d.id === 'telescope_constel') return telSecretStar(zoneId);
  if (d.id === 'telescope_nau') return telSecretHalo(zoneId);
  if (d.id === 'telescope_saturn' && telSecretsCfg(d.id)?.zones.some(z => z.id === zoneId)) return tel7Effect('rings');
  if (d.id === 'telescope_cometa' && telSecretsCfg(d.id)?.zones.some(z => z.id === zoneId)) {
    telPlayReaction(d);
    return tel7Effect('comet');
  }
}

// TEL15D: paint transition approved on Lenovo fullscreen; no legacy URL override.
function telPaintShiftEnabled() {
  return true;
}

function telPaintShift(layer, opening, sign, shiftGen, finish) {
  const outPane = layer.querySelector('.tel-shift-pane--out');
  const inPane = layer.querySelector('.tel-shift-pane--in');
  // TEL15E: one continuous panorama under both moving object panes.
  const sky = outPane.querySelector('.tel-sky');
  const incomingSky = inPane.querySelector('.tel-sky');
  const from = Number.parseFloat(sky?.style.getPropertyValue('--tel-sky-x'));
  const to = Number.parseFloat(incomingSky?.style.getPropertyValue('--tel-sky-x'));
  if (!sky || !incomingSky || !Number.isFinite(from) || !Number.isFinite(to)) {
    finish(); return;
  }
  sky.classList.add('tel-shift-sky');
  sky.style.zIndex = '0';
  sky.style.pointerEvents = 'none';
  layer.prepend(sky);
  incomingSky.remove();
  const reflect = document.createElement('span');
  reflect.className = 'tel-paint-reflection';
  reflect.setAttribute('aria-hidden', 'true');
  layer.appendChild(reflect);
  opening.classList.add('tel-opening--paint-shift');
  // Use the CSS ease-in-out cubic bezier for the same 460ms optical movement.
  const ease = (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 12; i++) {
      const t = (lo + hi) / 2, u = 1 - t;
      if (3 * u * u * t * .42 + 3 * u * t * t * .58 + t * t * t < x) lo = t;
      else hi = t;
    }
    const t = (lo + hi) / 2;
    return t * t * (3 - 2 * t);
  };
  const draw = (t) => {
    const v = t === 0 || t === 1 ? t : ease(t);
    // Opposite left/right offsets maintain the exact width of each pane.
    const move = (el, x) => { el.style.left = `${x}%`; el.style.right = `${-x}%`; };
    move(outPane, -100 * sign * v);
    move(inPane, 100 * sign * (1 - v));
    // Repaint the same full-aperture sky from the old framing to the new one.
    // At the cyclic boundary the finite panorama pans back, never tiles or jumps.
    sky.style.setProperty('--tel-sky-x', `${from + (to - from) * v}%`);
    const peak = t < .45 ? ease(t / .45) : 1 - ease((t - .45) / .55);
    const x = 50 + sign * (110 * v - 55);
    reflect.style.backgroundImage = `radial-gradient(ellipse 74.25% 80.2% at ${x}% 45.8%,rgba(209,162,255,${.3333 * peak}) 0%,rgba(152,112,217,${.1686 * peak}) 26%,transparent 58%)`;
    layer.dataset.telPaintProgress = String(t);
  };
  draw(0);
  const start = performance.now();
  const tick = (now) => {
    tel.shiftFrame = null;
    if (shiftGen !== tel.shiftGen || tel.phase !== 'explore' || !layer.isConnected) return;
    const t = Math.min(1, Math.max(0, (now - start) / TEL_SHIFT_MS));
    if (t >= 1 || telReduced()) { finish(); return; }
    draw(t);
    tel.shiftFrame = requestAnimationFrame(tick);
  };
  tel.shiftFrame = requestAnimationFrame(tick);
}

function telSetViewIndex(nextIndex, dir, opening) {
  if (tel.phase !== 'explore') return;
  const outD = telDiscoverAt(tel.index);
  const inD = telDiscoverAt(nextIndex);
  const sign = dir === 'next' ? 1 : -1;
  tel.index = nextIndex;
  telSyncCaption();

  if (!opening) return;

  if (telReduced() || typeof requestAnimationFrame !== 'function') {
    opening.innerHTML = telViewHtml(inD);
    telBindArt(opening);
    telBindActions(opening, { onlyObserve: true });
    const wrap0 = opening.querySelector('.tel-object-wrap');
    if (wrap0) telBindActions(wrap0, { onlySecrets: true });
    return;
  }

  telCancelShift();
  tel.shiftBusy = true;
  const shiftGen = ++tel.shiftGen;
  const layer = document.createElement('div');
  layer.className = 'tel-shift-layer';
  layer.innerHTML = `<div class="tel-shift-pane tel-shift-pane--out" style="--tel-sign:${sign}">${telViewHtml(outD)}</div>
    <div class="tel-shift-pane tel-shift-pane--in" style="--tel-sign:${sign}">${telViewHtml(inD)}</div>`;
  const prev = opening.querySelector('.tel-view');
  if (prev) prev.remove();
  tel.shiftLayer?.remove();
  opening.appendChild(layer);
  tel.shiftLayer = layer;
  telBindArt(layer);
  layer.querySelectorAll('.tel-object-wrap').forEach((w) => telBindActions(w, { onlySecrets: true }));

  const finish = () => {
    if (shiftGen !== tel.shiftGen || tel.phase !== 'explore') return;
    opening.classList.remove('tel-opening--shift', 'tel-opening--paint-shift', 'tel10-roll-next', 'tel10-roll-prev');
    opening.innerHTML = telViewHtml(inD);
    tel.shiftLayer = null;
    telBindArt(opening);
    telBindActions(opening, { onlyObserve: true });
    const wrap = opening.querySelector('.tel-object-wrap');
    if (wrap) telBindActions(wrap, { onlySecrets: true });
    tel.shiftBusy = false;
  };

  opening.classList.add('tel-opening--shift');
  telPaintShift(layer, opening, sign, shiftGen, finish);
}

function telShift(dir) {
  if (tel.shiftBusy || tel.phase !== 'explore') return;
  telCancelReaction();
  const n = telCfg().discovers.length;
  const next = (tel.index + (dir === 'next' ? 1 : -1) + n) % n;
  telSetViewIndex(next, dir, app.querySelector('.tel-opening'));
}

function telRecordCastleOnce() {
  if (tel.castleRecorded) return;
  tel.castleRecorded = true;
  const recorded = activitatCompleta('telescopi', { sessionId: tel.sessionId });
  if (recorded && !activitatsLegacyKey('telescopi')) remember('telescope');
}

// TEL15B: the backing is a real sibling of the stage in the actual scene.
// Create once per render; never during a shift, and never for prep/journey.
function telBindPanelShield() {
  const stage = app.querySelector('.tel-game')?.closest('.stage');
  const scene = stage?.parentElement;
  if (!scene?.classList.contains('scene')) return;
  scene.classList.add('tel-panel-scene');
  if (scene.querySelector(':scope > .tel-panel-shield')) return;
  const shield = document.createElement('div');
  shield.className = 'tel-panel-shield';
  shield.setAttribute('aria-hidden', 'true');
  stage.before(shield);
}

const telBindPrevious = bindExtras;
bindExtras = function telBindExtras() {
  telFlight14.sync();
  telJourneyAudio.sync();
  telBindPrevious();
  if (state.place !== 'telescope') return;
  telBindPanelShield();
  telBindArt(app);
  telFlight14.bind();
  const opening = app.querySelector('.tel-opening');
  if (opening) telBindActions(opening, { onlyObserve: true });
  const wrap = app.querySelector('.tel-opening .tel-object-wrap');
  if (wrap) telBindActions(wrap, { onlySecrets: true });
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
  tel.secrets = null;
  telSecretsEnsure();
  tel.sessionId = activitatsSessionId();
  tel.phase = 'explore';
  render();
}

function telObserve() {
  if (tel.shiftBusy) return;
  const d = telDiscoverAt(tel.index);
  const first = !tel.found.has(d.id);
  if (first) {
    telSecretsEnsure();
    tel.found.add(d.id);
    telSyncCount();
    telSyncCaption();
    telRefreshObjectLayer();
    telPulseDestell();
    telPlayReaction(d);
  } else if (d.id === 'telescope_nau') {
    telNauRepeatReaction();
  } else {
    telPlayReaction(d);
  }
  if (d.id === 'telescope_saturn') tel7Effect('rings');
  if (d.id === 'telescope_cometa') tel7Effect('comet');
  if (d.id === 'telescope_constel') tel7Effect('rosset');
}

function telArrow(dir, label) {
  const off = tel.shiftBusy ? ' aria-disabled="true"' : '';
  return `<button type="button" class="tel-arrow tel-${dir}" data-action="tel-${dir}" aria-label="${label}"${off}><svg viewBox="0 0 64 64" aria-hidden="true"><path class="tel9-arrow-mark" d="M27 8l5-3 5 3-5 3z M27 56l5-3 5 3-5 3z"/><path class="tel9-arrow-line" d="M24 18l16 14-16 14M12 32h27"/></svg></button>`;
}

// LA PORTA MÀGICA: original 1920 × 1080 artwork, one shared camera for art and touch.
function telPortaHtml(src, alt) {
  const sparks = [[39,92],[128,79],[75,30],[111,44],[61,64],[89,113]].map(([x,y],i) =>
    `<path class="tel-porta-spark" style="--i:${i}" d="M${x} ${y-4}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>`).join('');
  return `<div class="tel-porta-flight"><div class="tel9-journey-castle tel-porta-approach"><div class="tel-porta-plane">${telArt(src, 'tel-porta-art', alt)}<button type="button" class="tel-porta-hit" data-action="tel-journey-enter" aria-label="ENTRA PER LA PORTA"><svg viewBox="0 0 170 145" aria-hidden="true"><path class="tel-porta-halo" d="M32 116V65Q32 27 86 13Q140 27 140 65V116"/><path class="tel-porta-outline" d="M32 116V65Q32 27 86 13Q140 27 140 65V116"/>${sparks}</svg></button></div></div></div><span class="tel-porta-wash" aria-hidden="true"></span>`;
}

// TEL-VIATGE14-01. The motor owns one timeline. Only the real door opens the portal.
const telFlight14 = (() => {
  const CLIP = 3.8, LAND = 11.8, END = 14;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { const p = clamp(x); return p * p * (3 - 2 * p); };
  let flight = null;

  function release(f) {
    const v = f.video;
    if (!v) return;
    f.video = null;
    v.removeAttribute('src');
    v.pause();
    v.load();
    v.remove();
  }

  function stop() {
    if (!flight) return;
    cancelAnimationFrame(flight.raf);
    dropScope(flight);
    release(flight);
    flight = null;
  }

  function start() {
    stop();
    flight = { time: 0, last: performance.now(), stalled: 0, clock: true,
      root: null, raf: 0, video: null, attempted: false, still: reduced.matches,
      scope: reduced.matches ? null : captureScope() };
  }

  function active() {
    return state.place === 'telescope' && tel.phase === 'journey' && tel.journeyOrigin === 'ship';
  }

  function sync() {
    if (!active()) stop();
  }

  function bind() {
    const f = flight;
    if (!f || !active()) return;
    const root = app.querySelector('.tel14');
    if (!root || root === f.root) return;
    cancelAnimationFrame(f.raf);
    f.root = root;
    f.film = root.querySelector('.tel14-film');
    f.sky = root.querySelector('.tel14-sky');
    f.ship = root.querySelector('.tel14-ship');
    f.stars = root.querySelector('.tel14-stars');
    f.lastFrame = root.querySelector('.tel14-last');
    f.landing = root.querySelector('.tel-porta-flight');
    if (!f.still && f.time < LAND) {
      if (!f.video) {
        const v = document.createElement('video');
        v.muted = v.defaultMuted = v.playsInline = true;
        v.disablePictureInPicture = true;
        v.preload = 'auto';
        v.src = 'https://jibarsrigo.github.io/el-nostre-univers-biblioteca/videos/telescopi/viatge14.mp4';
        f.video = v;
      }
      f.film.append(f.video);
    }
    tick(f);
  }

  // A pending play() or a short rebuffer is not a denial. Never count that
  // wait as travelled time. After five seconds without progress, detach the
  // soundtrack before continuing silently from the last displayed instant.
  function elapsed(f) {
    const now = performance.now();
    const dt = (now - f.last) / 1000;
    f.last = now;
    if (f.clock) {
      const audio = telJourneyAudio.time();
      if (Number.isFinite(audio)) {
        f.stalled = audio > f.time ? 0 : f.stalled + dt;
        if (f.stalled < 5) return Math.max(f.time, audio);
      }
      telJourneyAudio.finish();
      f.clock = false;
      f.stalled = 0;
    }
    return f.time + dt;
  }

  // TEL-ENLAIRAMENT01. Keep only the painted ocular during the handoff.
  // Measure the actual ship before render replaces the telescope scene.
  function captureScope() {
    const scene = app.querySelector('.tel-panel-scene');
    const sprite = scene?.querySelector('.tel-sprite');
    const lens = scene?.querySelector('.tel-opening');
    const sky = scene?.querySelector('.tel-panorama');
    if (!sprite || !lens || !sky) return null;
    const ship = sprite.getBoundingClientRect();
    const eye = lens.getBoundingClientRect();
    if (!ship.width || !eye.height) return null;
    const old = scene.cloneNode(true);
    old.classList.add('tel14-scope');
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    old.querySelector('.topbar')?.remove();
    old.querySelector('.tel-object-wrap')?.remove();
    old.querySelectorAll('[data-action]').forEach(el => el.removeAttribute('data-action'));
    return { old, ship, eye, pano: sky.getBoundingClientRect(), sky,
      pos: getComputedStyle(sky).objectPosition, width: innerWidth, height: innerHeight };
  }

  function mountScope(f, q) {
    const r = f.film.getBoundingClientRect();
    const { eye, old, pano, ship } = q;
    const cx = q.cx = eye.x + eye.width / 2;
    const cy = q.cy = eye.y + eye.height / 2;
    q.frame = old.querySelector('.tel-frame');
    q.faders = old.querySelectorAll('.tel-story, .tel-arrow');
    old.style.transformOrigin = `${cx}px ${cy}px`;
    f.root.closest('.scene').append(old);
    const fr = q.frame.getBoundingClientRect();
    q.frame.style.transformOrigin = `${cx - fr.left}px ${cy - fr.top}px`;

    // Screen coordinates become film coordinates, including any letterboxing.
    q.x = ship.left + ship.width / 2 - r.left;
    q.y = ship.top + ship.height / 2 - r.top;
    q.size = f.ship.offsetWidth;
    q.destX = f.ship.offsetLeft + q.size / 2;
    q.destY = f.ship.offsetTop + q.size / 2;
    // Reuse the decoded panorama, including the first frame with a cold HTTP cache.
    const sky = q.sky;
    sky.removeAttribute('style');
    sky.alt = '';
    sky.className = 'tel14-passage';
    Object.assign(sky.style, {
      width: pano.width + 'px', height: pano.height + 'px',
      left: (pano.left - r.left) + 'px', top: (pano.top - r.top) + 'px',
      objectPosition: q.pos, transformOrigin: `${cx - pano.left}px ${cy - pano.top}px`
    });
    f.sky.after(sky);
    const engine = document.createElement('div');
    engine.className = 'tel14-engine';
    engine.setAttribute('aria-hidden', 'true');
    engine.append(document.createElement('i'));
    f.ship.after(engine);
    const echo = f.sky.cloneNode();
    echo.className = 'tel14-echo';
    echo.alt = '';
    echo.removeAttribute('style');
    f.film.before(echo);
    Object.assign(q, { engine, echo, film: f.film });
  }

  function dropScope(f) {
    const q = f.scope;
    if (!q) return;
    q.old.remove();
    q.sky?.remove();
    q.echo?.remove();
    q.engine?.remove();
    f.scope = null;
  }

  function openScope(f, t, p, u) {
    const q = f.scope;
    if (!q.film) mountScope(f, q);
    const rise = ease((t - .17) / 1.65), shift = ease((t - .24) / 2.24);
    const mix = (a, b, k) => a + (b - a) * k;
    const x = mix(q.x, q.destX + q.size * (-.01 + .13*u), shift);
    const y = mix(q.y, q.destY + q.size * (-.05*u - .02*Math.sin(p*2*Math.PI)*u), shift)
      - Math.sin(rise*Math.PI) * .038 * q.size;
    const k = mix(q.ship.width / q.size, 1 - .1*u, rise);
    const tr = `translate(${x - q.destX}px,${y - q.destY}px) rotate(${-3.7*u*rise}deg) scale(${k})`;
    f.ship.style.transform = tr;
    q.engine.style.transform = tr;
    q.engine.style.setProperty('--tel14-ignition', -Math.min(.72, t) + 's');
    q.engine.style.opacity = 1 - ease((t - .76) / .83);
    q.echo.style.opacity = 1 - ease((t - .48) / 1.05);
    q.sky.style.opacity = 1 - ease((t - .12) / 1.08);
    q.sky.style.transform = `scale(${1 + .28*ease(t / 1.4)})`;
    if (!q.old.isConnected) return;
    const s = 1 + Math.pow(clamp((t - .13) / 1.3), 2) * 3.5;
    const outer = 1 + .46 * ease((t - .08) / .85);
    q.old.style.transform = `scale(${outer})`;
    q.frame.style.transform = `scale(${s / outer})`;
    const rad = q.eye.height * .46 * s / outer;
    q.old.style.maskImage = `radial-gradient(circle at ${q.cx}px ${q.cy}px, transparent ${.925*rad}px, black ${rad}px)`;
    q.old.style.opacity = 1 - ease((t - .54) / .8);
    q.faders.forEach(el => el.style.opacity = 1 - ease(t / .42));
    if (t >= 1.34) q.old.remove();
  }

  function intro(f, t) {
    const p = clamp(t / CLIP), u = f.still ? 0 : 1 - p;
    f.sky.style.transform = `scale(${1 + u * .066}) translate(${-2.7*u}%,${.85*u}%)`;
    if (f.scope) openScope(f, t, p, u);
    else f.ship.style.transform = `translate(${-1 + 13*u}%,${-5*u - 2*Math.sin(p*2*Math.PI)*u}%) rotate(${-3.7*u}deg) scale(${1 - .1*u})`;
    f.stars.style.opacity = u === 0 ? 0 : 1 - ease((t - 3.1) / .56);
    if (u) for (let i = 0; i < f.stars.children.length; i++) {
      const s = f.stars.children[i];
      s.style.opacity = .46 + .37*Math.sin(3*t + i*1.89);
      s.style.transform = `translateX(${p*(34+12*(i%8))}px) scale(${i%4*.32+.32})`;
    }
  }

  function movie(f, t) {
    const v = f.video;
    if (!f.attempted) intro(f, CLIP);
    // Ignore clock quantisation. Freeze only the silent video while the MP3
    // is stuck. On recovery correct accumulated drift before resuming.
    if (v && f.stalled > .08) {
      if (!v.paused) v.pause();
      f.held = true;
      return;
    }
    if (!f.attempted || f.held) {
      f.attempted = true;
      if (v && !v.error) {
        try {
          const offset = t - CLIP;
          if (f.held && v.readyState && Math.abs(v.currentTime - offset) > .055) v.currentTime = offset;
          f.held = false;
          v.play()?.catch(() => {
            if (flight === f && f.video === v && !f.held && v.paused) release(f);
          });
        } catch { release(f); }
      }
    }
    if (v && (v.error || t - CLIP - v.currentTime > .32)) release(f);
    if (f.video && v.readyState >= 2) v.style.opacity = ease((t - CLIP) / .085);
    if (!f.video) f.lastFrame.style.opacity = ease((t - CLIP) / .6);
  }

  function tick(f) {
    if (flight !== f || document.hidden) return;
    if (!active() || !f.root.isConnected) return stop();
    const t = f.time = elapsed(f);
    // By 2.48 s the approved motion meets the original path. Also release
    // on a large time jump, a new viewport or a rebuilt film surface.
    const q = f.scope;
    if (q && (t >= 2.48 || f.still || q.width !== innerWidth || q.height !== innerHeight ||
        (q.film && q.film !== f.film))) dropScope(f);
    if (t < CLIP) intro(f, t);
    else if (t < LAND) movie(f, t);
    else {
      const p = f.still ? 1 : clamp((t - LAND) / (END - LAND));
      f.landing.style.setProperty('--tel14-open', ease(p));
      f.landing.style.setProperty('--tel14-delay', (-2.2*p) + 's');
      f.landing.style.opacity = f.still ? 1 : ease((t - LAND) / .105);
      if (t >= LAND + .11) { release(f); f.film.hidden = true; }
      if (t >= END) {
        tel.journeyStep = 2;
        f.root.dataset.tel9Step = '2';
        f.landing.style.cssText = '';
        f.film.remove();
        stop();
        return;
      }
    }
    f.raf = requestAnimationFrame(() => tick(f));
  }

  function suspend() {
    const f = flight;
    if (!f) return;
    cancelAnimationFrame(f.raf);
    if (f.time >= CLIP) f.lastFrame.style.opacity = 1;
    dropScope(f);
    f.still = true;
    release(f);
  }
  function resume() {
    if (!flight || document.hidden) return;
    cancelAnimationFrame(flight.raf);
    flight.last = performance.now();
    tick(flight);
  }
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume());
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', resume);
  return { start, stop, sync, bind };
})();

function telJourneyScene() {
  const cfg = telCfg();
  const ship = cfg.discovers.find(d => d.id === 'telescope_nau').asset;
  const stars = Array.from({length: 63}, (_, i) =>
    `<i style="left:${i*37.706%109-7}%;top:${i*i*5.41%95+1}%"></i>`).join('');
  const film = tel.journeyStep === 2 ? '' : `<div class="tel14-film" aria-hidden="true">
    ${telArt(cfg.panorama, 'tel14-sky')}<div class="tel14-stars">${stars}</div>
    ${telArt(ship, 'tel14-ship')}${telArt(cfg.castell.revealAsset, 'tel14-last')}
  </div>`;
  return sceneFrame(`<div class="tel9-journey tel14" data-tel9-step="${tel.journeyStep}">
    <div class="tel9-journey-art">${film}${telPortaHtml(cfg.castell.revealAsset, 'El castell entre els núvols')}</div>
    <div class="tel9-journey-bottom"><p class="tel-caption tel9-journey-cta tel-porta-caption" role="status">JA HEM ARRIBAT! TOCA LA PORTA PER ENTRAR!</p></div>
  </div>`, 'torre');
}

function telStartJourney(origin) {
  if (state.place !== 'telescope' || tel.shiftBusy || origin !== 'ship' || !tel10ShipReady()) return;
  telCancelShift();
  telCancelReaction();
  telRecordCastleOnce();
  tel.journeyOrigin = origin;
  tel.phase = 'journey';
  tel.journeyStep = 0;
  tel.journeyTapAt = performance.now();
  telFlight14.start();
  telJourneyAudio.start();
  render();
}

function telAdvanceJourney(id) {
  if (tel.phase !== 'journey' || tel.journeyOrigin !== 'ship' || performance.now() - tel.journeyTapAt < 420) return;
  if (tel.journeyStep === 2 && id === 'tel-journey-enter' && !app.querySelector('.tel-porta-entering')) {
    tel.journeyTapAt = performance.now();
    if (typeof window.nostreOpenCastellFromTelescope === 'function') window.nostreOpenCastellFromTelescope();
    else notify('EL CASTELL ENCARA NO ESTÀ PREPARAT.');
  }
}

function telScene() {
  if (!telEnabled()) return telescopeViewOrig();
  if (tel.phase === 'prep' || tel.phase === 'loading') return telPrepScene();
  if (tel.phase === 'journey') return telJourneyScene();
  const cfg = telCfg();
  const d = telDiscoverAt(tel.index);
  return sceneFrame(`<div class="tel-game">
    <div class="tel-board">
      <div class="tel-frame"><div class="tel-opening-wrap"><div class="tel-opening">${telViewHtml(d)}</div></div>${telArt(cfg.ocular, 'tel-ring')}</div>
      ${telArrow('prev', "MIRA A L’ESQUERRA") + telArrow('next', 'MIRA A LA DRETA')}
    </div>
    <div class="tel-story"><p class="tel-caption" role="status">${strip(telCaptionText())}${telNauCaptionExtra()}</p>
      <div class="tel-count-group" role="group" aria-label="Secrets descoberts"><span class="tel-count-title">SECRETS</span><span class="tel-count" aria-live="polite">${tel.found.size}/${cfg.discovers.length}</span></div>
    </div><div class="tel-actions"></div></div>`, 'torre');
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
  if (id === 'home') {
    telFlight14.stop();
    telJourneyAudio.leave();
    ++tel.entry;
    telCancelShift();
    telCancelReaction();
    return actionTel(id);
  }
  if (id === 'back' && tel.phase === 'journey') {
    telJourneyAudio.leave();
    telFlight14.stop();
    tel.journeyStep = 0;
    tel.phase = 'explore';
    tel.journeyTapAt = performance.now();
    render();
    return;
  }
  if (id === 'back') {
    telJourneyAudio.leave();
    ++tel.entry;
    telCancelShift();
    telCancelReaction();
    return leaveTo(tel.origin);
  }
  if (id === 'tel-prep-begin' && tel.phase === 'prep') return telStartGame();
  // Old cloud route must not be forwarded to the original action handler.
  if (id === 'tel-castle' || id === 'tel-journey-start' || id === 'tel-replay') return;
  if (id.startsWith('tel-journey-')) return telAdvanceJourney(id);
  if (tel.phase === 'explore') {
    if (id.startsWith('tel-secret--')) return telSecret(id.slice('tel-secret--'.length));
    if (id === 'tel-observe') return telObserve();
    if (id === 'tel-prev' || id === 'tel-next') {
      if (tel.shiftBusy) return;
      return telShift(id === 'tel-next' ? 'next' : 'prev');
    }
  }
  return actionTel(id);
};