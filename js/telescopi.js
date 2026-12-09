'use strict';
const TEL_URL = 'data/telescopi.json?v=tel14';
// TEL8: durations include the last staggered particle/wave.
const TEL8_FX_MS = Object.freeze({ rosset: 6800, rings: 4800, comet: 5000, radio: 3600, motor: 3200 });
const TEL8_REDUCED_FX_MS = 2200;
const TEL_SHIFT_MS = 460;
const TEL_CASTLE_VEIL_MS = 800;
const telActionAbort = new WeakMap();
const tel = {
  data: null, ready: false, failed: false, loading: null,
  phase: 'prep', index: 0, found: new Set(), entry: 0, sessionId: null, origin: 'tower',
  shiftBusy: false, shiftGen: 0, shiftLayer: null, reactAnim: null, subAnim: null, animGen: 0,
  nauTimers: [], castleVeilsOpen: false, castleRecorded: false, castleAnim: null,
  secrets: null, journeyStep: 0, journeyTapAt: -Infinity, journeyOrigin: 'castle',
};

function telCastleBtnLabel(txt) {
  const t = strip(txt);
  if (t === 'MIRA ENTRE ELS NÚVOLS!') return 'MIRA ENTRE<br>ELS NÚVOLS!';
  const mid = t.indexOf(' ', Math.ceil(t.length / 2));
  return mid > 0 ? `${t.slice(0, mid)}<br>${t.slice(mid + 1)}` : t;
}

function telBtn(txt, act, kind) {
  const extra = act === 'tel-castle' ? ' tel-castle-btn' : '';
  const label = act === 'tel-castle' ? telCastleBtnLabel(txt) : strip(txt);
  if (act !== 'tel-castle' && typeof ombresLevelBtn === 'function') {
    return ombresLevelBtn(label, act, kind || 'primary');
  }
  const kindCls = kind && kind !== 'primary' ? ` f2-btn--${kind}` : '';
  return `<button type="button" class="f2-btn${kindCls}${extra}" data-action="${act}">${label}</button>`;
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
  tel.secrets = null;
  tel.journeyStep = 0;
  tel.journeyOrigin = 'castle';
  tel.journeyTapAt = -Infinity;
  telCancelCastleUi();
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
  tel.shiftLayer?.remove();
  tel.shiftLayer = null;
}

function telCancelCastleAnim() {
  if (tel.castleAnim) {
    try { tel.castleAnim.cancel(); } catch { /* noop */ }
    tel.castleAnim = null;
  }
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

function telCancelCastleUi() {
  telCancelCastleAnim();
  tel.castleVeilsOpen = false;
}

function telPrepScene() {
  const c = telCfg();
  const title = strip(c?.prep?.title || c?.title || 'EL TELESCOPI');
  const hint = strip(c?.prep?.hint || 'MIRA EL CEL! QUINS SECRETS HI TROBAREM?');
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  const primary = tel.phase === 'loading' ? '<span role="status">CARREGANT EL CEL…</span>' : telBtn(strip(c?.prep?.startBtn || 'COMENÇAR'), 'tel-prep-begin', 'primary');
  // A new preview composed from the approved original sky, moon and optical frame.
  const stage = `<div class="tel9-prep-preview" role="img" aria-label="EL CEL ESTRELLAT VIST PES TELESCOPI"><img class="tel9-preview-sky" src="${c.panorama}" alt="" draggable="false"><div class="tel9-preview-frame"><div class="tel9-preview-opening"><img src="${c.discovers[0].asset}" alt="" draggable="false"></div><img class="tel9-preview-ring" src="${c.ocular}" alt="" draggable="false"></div><span class="tel9-preview-spark" aria-hidden="true">✦</span></div>`;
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
    // Journey must never inherit a finished WAAPI transform from the telescope sky.
    const freshJourney = slot.classList.contains('tel9-journey-sky') || slot.classList.contains('tel9-journey-castle') || slot.classList.contains('tel-porta-art') || slot.classList.contains('tel10-launch-ship') || slot.classList.contains('tel-panorama');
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
  const cfg = telCfg();
  if (tel.phase === 'castle') return cfg.copy.final;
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
  if (!telIsNauView()) return '';
  telSecretsEnsure();
  if (!tel.secrets.nau.messageReceived) return '<span class="tel13-nau-invite">TOCA S\'ANTENA!</span>';
  if (telNauJourneyReady()) return '<span class="tel10-nau-invite">TOCA ES MOTOR PER PARTIR!</span>';
  return '<span class="tel13-nau-invite--more">ENCARA QUEDEN SECRETS PER DESCOBRIR!</span>';
}

function telSyncCaption() {
  const cap = app.querySelector('.tel-caption');
  if (!cap) return;
  const castle = tel.phase === 'castle';
  cap.textContent = strip(telCaptionText());
  cap.insertAdjacentHTML('beforeend', castle ? '<span class="tel9-castle-invite">TOCA ES CASTELL PER ANAR-HI!</span>' : telNauCaptionExtra());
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

function telCastleOpeningHtml() {
  const cfg = telCfg();
  const veils = tel.castleVeilsOpen || telReduced() ? ' tel-opening--veils-open' : '';
  return `<div class="tel-opening tel-opening--castle${veils}">
    <button type="button" class="tel-castle-layer tel9-castle-target" data-action="tel-journey-start" aria-label="ENTRA AL CASTELL ENTRE ELS NÚVOLS"${veils ? '' : ' disabled'}>${telArt(cfg.castell.revealAsset, 'tel-castle', 'Un castell entre núvols')}</button>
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
      if (tel.found.size === telCfg().discovers.length) render();
      else {
        telSyncCount();
        telRefreshObjectLayer();
      }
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

  const rootAnim = layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: TEL_SHIFT_MS });
  const outPane = layer.querySelector('.tel-shift-pane--out');
  const inPane = layer.querySelector('.tel-shift-pane--in');
  const outSky = outPane?.querySelector('.tel-panorama');
  const inSky = inPane?.querySelector('.tel-panorama');
  opening.classList.add('tel-opening--shift', dir === 'next' ? 'tel10-roll-next' : 'tel10-roll-prev');

  const finish = () => {
    if (shiftGen !== tel.shiftGen || tel.phase !== 'explore') return;
    opening.classList.remove('tel-opening--shift', 'tel10-roll-next', 'tel10-roll-prev');
    opening.innerHTML = telViewHtml(inD);
    tel.shiftLayer = null;
    telBindArt(opening);
    telBindActions(opening, { onlyObserve: true });
    const wrap = opening.querySelector('.tel-object-wrap');
    if (wrap) telBindActions(wrap, { onlySecrets: true });
    tel.shiftBusy = false;
  };

  rootAnim.onfinish = rootAnim.oncancel = () => {
    if (shiftGen !== tel.shiftGen) return;
    finish();
  };

  const slide = `${sign * -100}%`;
  const skySlide = `${sign * -16}%`;
  const skyBase = 'translate(-50%, -50%)';
  outPane?.animate([
    { transform: 'translateX(0)' },
    { transform: `translateX(${slide})` },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  inPane?.animate([
    { transform: `translateX(${sign * 100}%)` },
    { transform: 'translateX(0)' },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  outSky?.animate([
    { transform: `${skyBase} translateX(0)` },
    { transform: `${skyBase} translateX(${skySlide})` },
  ], { duration: TEL_SHIFT_MS, easing: 'ease-in-out', fill: 'forwards' });
  inSky?.animate([
    { transform: `${skyBase} translateX(${sign * -16}%)` },
    { transform: `${skyBase} translateX(0)` },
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
  telCancelCastleAnim();
  const entry = tel.entry;
  if (telReduced()) {
    opening.classList.add('tel-opening--veils-open');
    tel.castleVeilsOpen = true;
    const target = opening.querySelector('.tel9-castle-target');
    if (target) target.disabled = false;
    return;
  }
  const left = opening.querySelector('.tel-veil--left');
  const right = opening.querySelector('.tel-veil--right');
  const ms = TEL_CASTLE_VEIL_MS;
  const anim = opening.animate([], { duration: ms });
  tel.castleAnim = anim;
  anim.onfinish = anim.oncancel = () => {
    if (entry !== tel.entry || state.place !== 'telescope' || tel.phase !== 'castle') return;
    opening.classList.add('tel-opening--veils-open');
    tel.castleVeilsOpen = true;
    const target = opening.querySelector('.tel9-castle-target');
    if (target) target.disabled = false;
    tel.castleAnim = null;
  };
  const castle = opening.querySelector('.tel-castle');
  left?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-102%)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  right?.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(102%)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  castle?.animate([{ opacity: 0.38, filter: 'brightness(.95)' }, { opacity: 1, filter: 'brightness(1)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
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
  if (opening) telBindActions(opening, { onlyObserve: true });
  const wrap = app.querySelector('.tel-opening .tel-object-wrap');
  if (wrap) telBindActions(wrap, { onlySecrets: true });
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
    const complete = tel.found.size === telCfg().discovers.length;
    if (complete) render();
    else {
      telSyncCount();
      telSyncCaption();
      telRefreshObjectLayer();
    }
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

function telRevealCastle() {
  if (tel.phase !== 'explore' || tel.found.size !== telCfg().discovers.length) return;
  telCancelShift();
  telCancelReaction();
  tel.phase = 'castle';
  telRecordCastleOnce();
  render();
}

function telArrow(dir, label) {
  const off = tel.shiftBusy ? ' aria-disabled="true"' : '';
  return `<button type="button" class="tel-arrow tel-${dir}" data-action="tel-${dir}" aria-label="${label}"${off}><svg viewBox="0 0 64 64" aria-hidden="true"><path class="tel9-arrow-mark" d="M27 8l5-3 5 3-5 3z M27 56l5-3 5 3-5 3z"/><path class="tel9-arrow-line" d="M24 18l16 14-16 14M12 32h27"/></svg></button>`;
}

const TEL9_JOURNEY = Object.freeze([
  ['COMENÇA ES VIATGE!', 'Viatjam cap a les estrelles'],
  ['TRAVESSAM UN MAR D’ESTRELLES!', 'Un camí de llum entre estrelles'],
  ['JA HEM ARRIBAT! TOCA SA PORTA PER ENTRAR!', 'El castell entre els núvols'],
]);

// SA PORTA MÀGICA: original 1920 × 1080 artwork, one shared camera for art and touch.
function telPortaHtml(src, alt) {
  const sparks = [[39,92],[128,79],[75,30],[111,44],[61,64],[89,113]].map(([x,y],i) =>
    `<path class="tel-porta-spark" style="--i:${i}" d="M${x} ${y-4}l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>`).join('');
  return `<div class="tel-porta-flight"><div class="tel9-journey-castle tel-porta-approach"><div class="tel-porta-plane">${telArt(src, 'tel-porta-art', alt)}<button type="button" class="tel-porta-hit" data-action="tel-journey-enter" aria-label="ENTRA PER SA PORTA"><svg viewBox="0 0 170 145" aria-hidden="true"><path class="tel-porta-halo" d="M32 116V65Q32 27 86 13Q140 27 140 65V116"/><path class="tel-porta-outline" d="M32 116V65Q32 27 86 13Q140 27 140 65V116"/>${sparks}</svg></button></div></div></div><span class="tel-porta-wash" aria-hidden="true"></span>`;
}

function telJourneyScene() {
  const cfg = telCfg();
  const step = tel.journeyStep;
  const [copy, alt] = TEL9_JOURNEY[step];
  // Deterministic decorative stars, no timers or automated narrative transitions.
  const rays = Array.from({length: 28}, (_, i) => {
    const a = i * 2.39996323;
    const r = 76 + (i * 43 % 250);
    const x = 500 + Math.cos(a) * r;
    const y = 281 + Math.sin(a) * r * .65;
    const x2 = 500 + Math.cos(a) * (r + 80 + i % 4 * 19);
    const y2 = 281 + Math.sin(a) * (r + 80 + i % 4 * 19) * .65;
    return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" style="--i:${i % 7}"/>`;
  }).join('');
  const sky = step === 2 ? telPortaHtml(cfg.castell.revealAsset, alt) : telArt(cfg.panorama, 'tel9-journey-sky', alt);
  const launch = step === 0 && tel.journeyOrigin === 'ship' ? `<div class="tel10-launch" aria-hidden="true">${telArt(cfg.discovers.find(d=>d.id==='telescope_nau').asset,'tel10-launch-ship')}<svg class="tel10-launch-flame" viewBox="0 0 512 512"><defs><linearGradient id="tel10-flame"><stop stop-color="#e4faff"/><stop offset=".55" stop-color="#7be1ff"/><stop offset="1" stop-color="#8d8cff" stop-opacity="0"/></linearGradient></defs><path d="M405 240 Q455 193 551 192 Q512 242 413 267 Q437 246 405 240Z" fill="url(#tel10-flame)"/><path d="M418 241 Q466 213 518 208 Q474 249 418 253Z" fill="#e4faff"/></svg></div>` : '';
  const fx = step < 2 ? `<div class="tel9-journey-tunnel" aria-hidden="true"><span></span><span></span><span></span></div><svg class="tel9-journey-rays" viewBox="0 0 1000 562" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${rays}</svg><span class="tel9-journey-star" aria-hidden="true">✦</span>` : '<span class="tel9-arrival-light" aria-hidden="true"></span>';
  const caption = step === 2
    ? `<p class="tel-caption tel9-journey-cta tel-porta-caption" role="status">${copy}</p>`
    : `<button type="button" class="tel-caption tel9-journey-cta" data-action="tel-journey-next-${step}">${copy}<span aria-hidden="true">→</span></button>`;
  return sceneFrame(`<div class="tel9-journey" data-tel9-step="${step}"><div class="tel9-journey-art tel9-journey-art--${step}">${sky}${fx}${launch}</div><div class="tel9-journey-bottom"><div class="tel9-journey-progress" aria-label="${step+1} de 3">${[0,1,2].map(i=>`<span class="${i===step?'is-current':''}">✦</span>`).join('')}</div>${caption}</div></div>`, 'torre');
}

function telStartJourney(origin = 'castle') {
  if (tel.found.size !== telCfg().discovers.length || (origin === 'ship' ? !tel10ShipReady() : tel.phase !== 'castle' || !tel.castleVeilsOpen)) return;
  telCancelShift();
  telCancelReaction();
  telCancelCastleAnim();
  telRecordCastleOnce();
  tel.journeyOrigin = origin;
  tel.phase = 'journey';
  tel.journeyStep = 0;
  tel.journeyTapAt = performance.now();
  render();
}

function telAdvanceJourney(id) {
  if (tel.phase !== 'journey' || performance.now() - tel.journeyTapAt < 420) return;
  const step = tel.journeyStep;
  if (step < 2 && id === `tel-journey-next-${step}`) {
    tel.journeyStep += 1;
    tel.journeyTapAt = performance.now();
    render();
  } else if (step === 2 && id === 'tel-journey-enter') {
    if (typeof window.nostreOpenCastellFromTelescope === 'function') window.nostreOpenCastellFromTelescope();
    else notify('ES CASTELL ENCARA NO ESTÀ PREPARAT.');
  }
}

function telScene() {
  if (!telEnabled()) return telescopeViewOrig();
  if (tel.phase === 'prep' || tel.phase === 'loading') return telPrepScene();
  if (tel.phase === 'journey') return telJourneyScene();
  const cfg = telCfg();
  const castle = tel.phase === 'castle';
  const d = telDiscoverAt(tel.index);
  const opening = castle ? telCastleOpeningHtml()
    : `<div class="tel-opening">${telViewHtml(d)}</div>`;
  const message = castle ? cfg.copy.final : telCaptionText();
  const allFound = !castle && tel.found.size === cfg.discovers.length;
  const actions = castle ? telBtn('↺ TORNAR A JUGAR', 'tel-replay', 'secondary') : '';
  const castleCta = allFound ? `<div class="tel-castle-cta">${telBtn(cfg.copy.reveal, 'tel-castle', 'primary')}</div>` : '';
  return sceneFrame(`<div class="tel-game">
    <div class="tel-board">
      <div class="tel-frame"><div class="tel-opening-wrap">${opening}</div>${telArt(cfg.ocular, 'tel-ring')}</div>
      ${castle ? '' : telArrow('prev', "MIRA A L’ESQUERRA") + telArrow('next', 'MIRA A LA DRETA')}
      ${castleCta}
    </div>
    <div class="tel-story"><p class="tel-caption" role="status">${strip(message)}${castle ? '<span class="tel9-castle-invite">TOCA ES CASTELL PER ANAR-HI!</span>' : telNauCaptionExtra()}</p>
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
  if (id === 'home') {
    ++tel.entry;
    telCancelShift();
    telCancelReaction();
    telCancelCastleUi();
    return actionTel(id);
  }
  if (id === 'back' && tel.phase === 'journey') {
    if (tel.journeyStep > 0) tel.journeyStep -= 1;
    else if (tel.journeyOrigin === 'ship') { tel.phase = 'explore'; }
    else { tel.phase = 'castle'; tel.castleVeilsOpen = true; }
    tel.journeyTapAt = performance.now();
    render();
    return;
  }
  if (id === 'back' && tel.phase === 'castle') {
    telCancelCastleUi();
    tel.phase = 'explore';
    render();
    return;
  }
  if (id === 'back') {
    ++tel.entry;
    telCancelShift();
    telCancelReaction();
    telCancelCastleUi();
    return leaveTo(tel.origin);
  }
  if (id === 'tel-prep-begin' && tel.phase === 'prep') return telStartGame();
  if (id === 'tel-replay' && tel.phase === 'castle') return telStartGame();
  if (id === 'tel-journey-start') return telStartJourney();
  if (id.startsWith('tel-journey-')) return telAdvanceJourney(id);
  if (tel.phase === 'explore') {
    if (id.startsWith('tel-secret--')) return telSecret(id.slice('tel-secret--'.length));
    if (id === 'tel-observe') return telObserve();
    if (id === 'tel-castle') return telRevealCastle();
    if (id === 'tel-prev' || id === 'tel-next') {
      if (tel.shiftBusy) return;
      return telShift(id === 'tel-next' ? 'next' : 'prev');
    }
  }
  return actionTel(id);
};