'use strict';
/* EL MIRADOR DEL BOSC V1 — torre hotspot nest (INVESTIGUEM!) */
const MB_URL = 'data/mirador-bosc.json';

const mb = {
  data: null,
  ready: false,
  failed: false,
  loading: null,
  env: 'sol',
  disc: { pap: false, estany: false, niu: false, nit: false },
  corners: { pap: 0, estany: 0, niu: 0, nit: 0 },
  sessionId: null,
  completedRecorded: false,
  corner: null,
  deep: false,
  flags: {},
  lx: 50,
  ly: 50,
};

function mbBtn(txt, act, kind) {
  if (typeof ombresLevelBtn === 'function') return ombresLevelBtn(txt, act, kind || 'primary');
  return `<button type="button" class="f2-btn" data-action="${act}">${strip(txt)}</button>`;
}

function mbCfg() {
  return mb.data || {};
}

function mbStorageKey() {
  return strip(mbCfg().storageKey || 'nostre-mirador-bosc-v1');
}

function mbLoadSave() {
  try {
    const raw = localStorage.getItem(mbStorageKey());
    if (!raw) return;
    const o = JSON.parse(raw);
    if (!o || typeof o !== 'object') return;
    if (o.env) mb.env = o.env;
    if (o.disc && typeof o.disc === 'object') mb.disc = { ...mb.disc, ...o.disc };
    if (o.corners && typeof o.corners === 'object') mb.corners = { ...mb.corners, ...o.corners };
    if (o.sessionId) mb.sessionId = o.sessionId;
    mb.completedRecorded = !!o.completedRecorded;
  } catch {}
}

function mbPersist() {
  try {
    localStorage.setItem(
      mbStorageKey(),
      JSON.stringify({
        env: mb.env,
        disc: mb.disc,
        corners: mb.corners,
        sessionId: mb.sessionId,
        completedRecorded: mb.completedRecorded,
      })
    );
  } catch {}
}

function mbEnsureSession() {
  if (!mb.sessionId && typeof activitatsSessionId === 'function') mb.sessionId = activitatsSessionId();
  else if (!mb.sessionId) mb.sessionId = `mb${Date.now().toString(36)}`;
}

function mbDiscCount() {
  return Object.values(mb.disc).filter(Boolean).length;
}

function mbCornerMeta(id) {
  return mbCfg().corners?.[id] || null;
}

function mbCornerStepIndex(id) {
  const c = mbCornerMeta(id);
  const steps = c?.steps || [];
  let i = mb.corners[id] || 0;
  if (i >= steps.length) i = steps.length - 1;
  return Math.max(0, i);
}

function mbCurrentStep() {
  const c = mbCornerMeta(mb.corner);
  if (!c) return null;
  const steps = c.steps || [];
  return steps[mbCornerStepIndex(mb.corner)] || null;
}

function mbSetDisc(key) {
  if (!key || mb.disc[key]) return;
  mb.disc[key] = true;
  mbPersist();
  mbMaybeComplete();
}

function mbMaybeComplete() {
  if (mb.completedRecorded || mbDiscCount() < 4) return;
  mb.completedRecorded = true;
  mbPersist();
  if (typeof activitatCompleta === 'function') {
    mbEnsureSession();
    activitatCompleta('mirador-bosc', { sessionId: mb.sessionId });
  }
}

function mbUseV1() {
  return mb.ready && !mb.failed && mbCfg().enabled !== false;
}

function mbEnsureData(cb) {
  if (mb.ready && mb.data) {
    cb();
    return;
  }
  if (mb.failed) return;
  if (mb.loading) {
    mb.loading.then(cb).catch(() => {});
    return;
  }
  mb.loading = fetch(MB_URL)
    .then((r) => {
      if (!r.ok) throw new Error('mb json');
      return r.json();
    })
    .then((d) => {
      mb.data = d;
      mb.ready = true;
      mbLoadSave();
      mbEnsureSession();
    })
    .catch(() => {
      mb.failed = true;
    })
    .then(() => cb());
}

function mbHubBg() {
  const h = mbCfg().hub || {};
  if (mb.env === 'lluna') return strip(h.hubNight || h.hubDay);
  return strip(h.hubDay);
}

function mbHubCopy() {
  const copy = mbCfg().hub?.copy || {};
  if (mb.env === 'pluja') return strip(copy.hubRain || copy.hub);
  if (mb.env === 'lluna') return strip(copy.hubNight || copy.hub);
  return strip(copy.hub || 'TOCA UN RACÓ DEL BOSC!');
}

function mbLayerHtml(layer) {
  if (!layer?.asset) return '';
  const x = (layer.x ?? 0.5) * 100;
  const y = (layer.y ?? 0.5) * 100;
  const w = (layer.w ?? 0.1) * 100;
  const anc = layer.anchor === 'bottom' ? ' mb-layer--bottom' : '';
  const fly = layer.fly ? ' mb-layer--fly' : '';
  const rev = layer.reveal ? ' mb-layer--hidden' : '';
  const flip = layer.flip ? ' style="transform:translate(-50%,-50%) scaleX(-1)"' : '';
  return `<img class="mb-layer${anc}${fly}${rev}" data-mb-layer="${strip(layer.id || '')}" src="${strip(layer.asset)}" alt="" decoding="async" draggable="false" style="left:${x}%;top:${y}%;width:${w}%${flip ? '' : ''}">`;
}

function mbFirefliesHtml() {
  const pts = [
    [0.2, 0.6],
    [0.35, 0.75],
    [0.5, 0.55],
    [0.65, 0.7],
    [0.78, 0.5],
    [0.42, 0.48],
    [0.58, 0.82],
    [0.25, 0.42],
    [0.72, 0.38],
    [0.48, 0.65],
  ];
  return `<div class="mb-fireflies" aria-hidden="true">${pts
    .map(
      ([x, y], i) =>
        `<span style="left:${x * 100}%;top:${y * 100}%;animation-delay:${(i % 5) * 0.35}s"></span>`
    )
    .join('')}</div>`;
}

function mbPrepScene() {
  const c = mbCfg();
  const p = c.prep || {};
  const title = strip(p.title || c.title || 'EL MIRADOR DEL BOSC');
  const hint = strip(p.hint || 'MIRA QUANTES COSES PASSEN AL BOSC!');
  const sala = strip(p.sala || 'imagenes/torre.webp');
  const demo = strip(p.demo || mbHubBg());
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  const primary = mbBtn(strip(p.startBtn || 'COMENÇAR'), 'mb-prep-begin', 'primary');
  const stage = `<div class="ombres-prep-stage mb-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${sala}" alt="" decoding="async" draggable="false">${demo ? `<img class="mb-prep-demo" src="${demo}" alt="" decoding="async" draggable="false" aria-hidden="true">` : ''}</div>`;
  const guide = `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${rosset}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`;
  const inner = `<div class="dif-ready dif-ready--mb-entry dif-ready--ombres-entry" role="region" aria-labelledby="mb-prep-title"><div class="dif-ready-card"><p id="mb-prep-title" class="visually-hidden">${title}</p><div class="ombres-prep-core">${stage}</div>${guide}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return universVidrePrepScene(title, inner, 'torre', 'univers-vidre-prep--mb f2-scene--mb-prep');
}

function mbEnvBtns() {
  const on = (k) => (mb.env === k ? ' mb-env-btn--on' : '');
  return `<div class="mb-env" role="toolbar" aria-label="Clima del bosc">
    <button type="button" class="mb-env-btn${on('sol')}" data-mb-env="sol" aria-pressed="${mb.env === 'sol'}">☀</button>
    <button type="button" class="mb-env-btn${on('pluja')}" data-mb-env="pluja" aria-pressed="${mb.env === 'pluja'}">🌧</button>
    <button type="button" class="mb-env-btn${on('lluna')}" data-mb-env="lluna" aria-pressed="${mb.env === 'lluna'}">🌙</button>
  </div>`;
}

function mbHubScene() {
  const h = mbCfg().hub || {};
  const day = strip(h.hubDay);
  const night = strip(h.hubNight || day);
  const marc = strip(h.marc);
  const zones = (h.zones || [])
    .map((z) => {
      const found = mb.disc[z.id];
      return `<button type="button" class="mb-hub-zone${found ? ' mb-hub-zone--found' : ''}" data-mb-zone="${strip(z.id)}" data-mb-place="${strip(z.place)}" style="left:${z.x * 100}%;top:${z.y * 100}%;width:${z.w * 100}%;height:${z.h * 100}%" aria-label="${strip(z.label)}"></button>`;
    })
    .join('');
  const rain = mb.env === 'pluja' ? ' mb-hub--rain' : '';
  const nightCls = mb.env === 'lluna' ? ' mb-hub--night' : '';
  const copy = mbCfg().hub?.copy || {};
  const prog = `${strip(copy.progress || 'DESCOBRIMENTS:')} ${mbDiscCount()} / 4`;
  const complete =
    mbDiscCount() >= 4
      ? `<div class="mb-complete" role="status"><p>${strip(copy.completeTitle || 'HAS DESCOBERT EL BOSC!')}</p><p class="mb-complete-icons" aria-hidden="true">🦋 💧 🪺 🌙</p></div>`
      : '';
  const inner = `<div class="mb-wrap"><div class="mb-hub-stage mb-hub--fade${rain}${nightCls}">
    <img class="mb-hub-bg mb-hub-bg--day" src="${day}" alt="" decoding="async" draggable="false">
    <img class="mb-hub-bg mb-hub-bg--night" src="${night}" alt="" decoding="async" draggable="false">
    <div class="mb-hub-rain" aria-hidden="true"></div>${zones}${marc ? `<img class="mb-hub-marc" src="${marc}" alt="" decoding="async" draggable="false">` : ''}${mbEnvBtns()}
  </div><p class="mb-progress">${prog}</p><p class="mb-copy">${mbHubCopy()}</p>${complete}<div class="actions">${mbBtn('← TORRE', 'mb-exit-tower', 'secondary')}</div></div>`;
  return sceneFrame(`<h2>🌲 ${strip(mbCfg().title || 'EL MIRADOR DEL BOSC')}</h2>${inner}`, 'torre');
}

function mbCornerScene() {
  const id = mb.corner;
  const c = mbCornerMeta(id);
  if (!c) return mbHubScene();
  const step = mbCurrentStep();
  const copy = mbCfg().hub?.copy || {};
  const alwaysDay = c.alwaysDay && mb.env === 'lluna';
  const alwaysNitPath = id === 'nit' && mb.env === 'sol';
  let line = step?.copy || '';
  if (alwaysDay) line = strip(copy.papDay || line);
  if (alwaysNitPath && id !== 'nit') line = strip(copy.nitPath || line);
  const bg = strip(c.bg);
  const bgDeep = strip(c.bgDeep || '');
  const deepCls = mb.deep && bgDeep ? ' mb-stage--deep' : '';
  const layers = (step?.layers || []).map(mbLayerHtml).join('');
  const nest = step?.nest ? `<img class="mb-nest" src="${strip(step.nest)}" alt="" decoding="async" draggable="false">` : '';
  const ff = step?.fireflies ? mbFirefliesHtml() : '';
  const light =
    c.lightReveal && step?.type === 'light-reveal'
      ? `<div class="mb-night-veil" style="--lx:${mb.lx}%;--ly:${mb.ly}%"></div><div class="mb-night-core" data-mb-light></div>`
      : '';
  const altTap = step?.tapAlt ? mbBtn(step.tapAlt, 'mb-step-alt', 'secondary') : '';
  const inner = `<div class="mb-wrap"><div class="mb-stage${deepCls}" data-mb-stage>
    <img class="mb-stage-bg" src="${bg}" alt="" decoding="async" draggable="false">
    ${bgDeep ? `<img class="mb-stage-bg mb-stage-bg--deep" src="${bgDeep}" alt="" decoding="async" draggable="false">` : ''}
    ${nest}${layers}${ff}${light}
  </div><p class="mb-copy">${strip(line)}</p><div class="actions">${altTap}${mbBtn(strip(copy.backHub || 'TORNAR AL MIRADOR'), 'mb-back-hub', 'secondary')} ${mbBtn(strip(copy.backTower || '← TORRE'), 'mb-exit-tower', 'secondary')}</div></div>`;
  return sceneFrame(`<h2>🌲 ${strip(c.title || id)}</h2>${inner}`, 'torre');
}

function mbAdvanceStep() {
  const id = mb.corner;
  const c = mbCornerMeta(id);
  if (!c) return;
  const steps = c.steps || [];
  const idx = mbCornerStepIndex(id);
  const step = steps[idx];
  if (step?.setDisc && c.discKey) mbSetDisc(c.discKey);
  if (idx < steps.length - 1) {
    mb.corners[id] = idx + 1;
    mb.deep = false;
    mbPersist();
  }
  if (state.place?.startsWith('miradorBosc')) render();
}

function mbEnterCorner(place) {
  const zones = mbCfg().hub?.zones || [];
  const z = zones.find((x) => x.place === place);
  if (!z) return;
  mb.corner = z.id;
  mb.deep = false;
  go(place);
}

function mbEnter() {
  mbEnsureData(() => {
    if (!mbUseV1()) {
      go('nest');
      return;
    }
    mbEnsureSession();
    go('miradorBoscPrep');
  });
}

function mbBindHub() {
  app.querySelectorAll('[data-mb-zone]').forEach((el) => {
    if (el.dataset.mbBound) return;
    el.dataset.mbBound = '1';
    el.addEventListener('click', () => mbEnterCorner(el.dataset.mbPlace));
  });
  app.querySelectorAll('[data-mb-env]').forEach((el) => {
    if (el.dataset.mbEnvBound) return;
    el.dataset.mbEnvBound = '1';
    el.addEventListener('click', () => {
      mb.env = el.dataset.mbEnv;
      mbPersist();
      render();
    });
  });
}

function mbPaintLight(clientX, clientY) {
  const stage = app.querySelector('[data-mb-stage]');
  if (!stage) return;
  const r = stage.getBoundingClientRect();
  mb.lx = Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100));
  mb.ly = Math.max(4, Math.min(96, ((clientY - r.top) / r.height) * 100));
  const veil = stage.querySelector('.mb-night-veil');
  if (veil) {
    veil.style.setProperty('--lx', `${mb.lx}%`);
    veil.style.setProperty('--ly', `${mb.ly}%`);
  }
  const step = mbCurrentStep();
  const target = step?.target;
  app.querySelectorAll('[data-mb-layer]').forEach((img) => {
    const id = img.dataset.mbLayer;
    const layer = (step?.layers || []).find((l) => l.id === id);
    if (!layer?.reveal) return;
    const lx = (layer.x ?? 0.5) * r.width + r.left;
    const ly = (layer.y ?? 0.5) * r.height + r.top;
    const near = Math.hypot(clientX - lx, clientY - ly) < Math.min(r.width, r.height) * 0.16;
    if (near || id === target) img.classList.add('mb-layer--lit');
  });
}

function mbBindCorner() {
  const stage = app.querySelector('[data-mb-stage]');
  if (!stage || stage.dataset.mbCornerBound) return;
  stage.dataset.mbCornerBound = '1';
  stage.addEventListener('click', (e) => {
    const step = mbCurrentStep();
    if (!step) return;
    if (step.type === 'light-reveal') return;
    if (step.ripple) {
      const r = stage.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'mb-ripple';
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      dot.style.width = dot.style.height = '24px';
      stage.appendChild(dot);
      setTimeout(() => dot.remove(), 900);
    }
    if (step.deep) mb.deep = true;
    if (step.tapFlag) mb.flags[step.tapFlag] = true;
    if (step.type === 'tap' || step.type === 'celebrate') mbAdvanceStep();
  });
  const light = stage.querySelector('[data-mb-light]');
  if (light && !light.dataset.mbLightBound) {
    light.dataset.mbLightBound = '1';
    const move = (e) => mbPaintLight(e.clientX, e.clientY);
    light.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      move(e);
    });
    light.addEventListener('pointermove', (e) => {
      if (e.buttons) move(e);
    });
    light.addEventListener('click', () => {
      const step = mbCurrentStep();
      if (step?.type === 'light-reveal') mbAdvanceStep();
    });
  }
}

function mbBind() {
  if (state.place === 'miradorBoscHub') mbBindHub();
  if (state.place?.startsWith('miradorBosc') && state.place !== 'miradorBoscPrep' && state.place !== 'miradorBoscHub') {
    mbBindCorner();
  }
}

Object.assign(SCENES, {
  miradorBoscPrep: () => (mbUseV1() || mb.loading ? mbPrepScene() : nestScene()),
  miradorBoscHub: mbHubScene,
  miradorBoscPap: mbCornerScene,
  miradorBoscEstany: mbCornerScene,
  miradorBoscNiu: mbCornerScene,
  miradorBoscNit: mbCornerScene,
});

const hotspotMb = hotspot;
hotspot = function mbHotspotWrap(id) {
  if (state.place === 'tower' && id === 'nest') {
    mbEnter();
    return;
  }
  return hotspotMb(id);
};

const bindExtrasMb = typeof bindExtras === 'function' ? bindExtras : null;
bindExtras = function mbBindExtras() {
  if (bindExtrasMb) bindExtrasMb();
  mbBind();
};

const renderMb = render;
render = function mbRenderWrap() {
  renderMb();
  mbBind();
};

const actionMb = action;
action = function mbActionWrap(id) {
  switch (id) {
    case 'mb-prep-begin':
      if(state.place==='miradorBoscPrep')universPending('EL MIRADOR DEL BOSC',app.querySelector('[data-action="mb-prep-begin"]'));
      return;
    case 'mb-exit-tower':
      mb.corner = null;
      back();
      return;
    case 'mb-back-hub':
      mb.corner = null;
      mb.deep = false;
      go('miradorBoscHub');
      return;
    case 'mb-step-alt':
      mb.flags.watered = true;
      mbAdvanceStep();
      return;
    default:
      break;
  }
  return actionMb(id);
};

mbEnsureData(() => {});