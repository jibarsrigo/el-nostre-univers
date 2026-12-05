'use strict';
/* EL TELESCOPI V1 — panorama sota l'ocular (INVESTIGUEM!, hotspot telescope) */
const TEL_URL = 'data/telescopi.json';
let telSparkTimer = null;

const tel = {
  data: null,
  ready: false,
  failed: false,
  loading: null,
  panFrac: 0.32,
  phase: 'pan',
  drag: null,
  found: new Set(),
  sparkId: null,
};

function telBtn(txt, act, kind) {
  if (typeof ombresLevelBtn === 'function') return ombresLevelBtn(txt, act, kind || 'primary');
  return `<button type="button" class="f2-btn" data-action="${act}">${strip(txt)}</button>`;
}

function telCfg() {
  return tel.data && typeof tel.data === 'object' ? tel.data : null;
}

function telPanZoom() {
  if (tel.phase === 'castell') {
    const cz = telCfg()?.castell?.zoom;
    return typeof cz === 'number' && cz > 1 ? cz : 2.15;
  }
  const z = telCfg()?.pan?.zoom;
  return typeof z === 'number' && z > 1 ? z : 1.85;
}

function telStartPan() {
  const s = telCfg()?.pan?.start;
  tel.panFrac = typeof s === 'number' ? Math.max(0, Math.min(1, s)) : 0.32;
}

function telCastellPan() {
  const c = telCfg()?.castell?.pan;
  return typeof c === 'number' ? c : 0.78;
}

function telCastellTol() {
  const t = telCfg()?.castell?.tolerance;
  return typeof t === 'number' ? t : 0.06;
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
      if (!j || j.enabled === false) throw new Error('tel disabled');
      tel.data = j;
      tel.ready = true;
      telStartPan();
    })
    .catch(() => {
      tel.failed = true;
    })
    .finally(() => {
      tel.loading = null;
    });
  tel.loading.then(() => cb());
}

function telUseV1() {
  return tel.ready && !tel.failed && !!telCfg()?.panorama;
}

function telResetSession() {
  tel.phase = 'prep';
  telStartPan();
  tel.drag = null;
  tel.found = new Set();
  tel.sparkId = null;
  if (telSparkTimer) {
    clearTimeout(telSparkTimer);
    telSparkTimer = null;
  }
}

function telDestellSrc() {
  return strip(telCfg()?.ui?.destell || '');
}

function telDestellMs() {
  const ms = telCfg()?.ui?.destellMs;
  return typeof ms === 'number' && ms > 0 ? ms : 750;
}

function telPulseSpark(id) {
  const src = telDestellSrc();
  if (!src || !id) return;
  tel.sparkId = id;
  if (telSparkTimer) clearTimeout(telSparkTimer);
  if (state.place === 'telescope') render();
  telSparkTimer = setTimeout(() => {
    telSparkTimer = null;
    tel.sparkId = null;
    if (state.place === 'telescope') render();
  }, telDestellMs());
}

function telDiscovers() {
  return (telCfg()?.discovers || []).filter((d) => d && d.id);
}

function telDiscoverTol(d) {
  return typeof d.tolerance === 'number' ? d.tolerance : 0.055;
}

function telRevealDiscover(d, announce) {
  if (!d?.id || tel.found.has(d.id) || !d.asset) return false;
  tel.found.add(d.id);
  telPulseSpark(d.id);
  if (announce && typeof notify === 'function') {
    const pre = telCopy('discover', 'HAS TROBAT: ');
    notify(`${pre}${strip(d.label || d.id)}`);
  }
  return true;
}

function telCheckDiscovers(announce) {
  if (tel.phase === 'castell') return false;
  let changed = false;
  telDiscovers().forEach((d) => {
    if (tel.found.has(d.id) || !d.asset) return;
    if (Math.abs(tel.panFrac - d.pan) <= telDiscoverTol(d)) {
      const said = announce && !tel.drag;
      if (telRevealDiscover(d, said)) changed = true;
    }
  });
  if (changed && !tel.drag && state.place === 'telescope') render();
  return changed;
}

function telDiscoverHtml() {
  return telDiscovers()
    .map((d) => {
      const asset = strip(d.asset || '');
      if (!asset) return '';
      const found = tel.found.has(d.id);
      const y = typeof d.y === 'number' ? d.y : 0.4;
      const w = typeof d.w === 'number' ? d.w : 0.1;
      const spark = tel.sparkId === d.id && telDestellSrc();
      const destell = spark
        ? `<img class="tel-destell" src="${telDestellSrc()}" alt="" aria-hidden="true" decoding="async" draggable="false">`
        : '';
      return `<button type="button" class="tel-discover${found ? ' tel-discover--found' : ''}${spark ? ' tel-discover--spark' : ''}" data-tel-discover="${strip(d.id)}" style="left:${d.pan * 100}%;top:${y * 100}%;width:${w * 100}%" aria-label="${strip(d.label || d.id)}">${destell}<img class="tel-discover-sprite" src="${asset}" alt="" decoding="async" draggable="false"></button>`;
    })
    .join('');
}

function telTryDiscoverTap(id) {
  const d = telDiscovers().find((x) => x.id === id);
  if (!d || !d.asset || tel.found.has(d.id)) return;
  if (Math.abs(tel.panFrac - d.pan) > telDiscoverTol(d) * 1.35) {
    if (typeof notify === 'function') notify('MIRA MÉS ENLLÀ EN AQUELLA DIRECCIÓ...');
    return;
  }
  if (telRevealDiscover(d, true) && state.place === 'telescope') render();
}

function telEnter() {
  telEnsureData(() => {
    if (!telUseV1()) {
      go('telescope');
      return;
    }
    telResetSession();
    go('telescope');
  });
}

function telCastellRevealSrc() {
  return strip(telCfg()?.castell?.revealAsset || '');
}

function telDiscoverTotal() {
  return telDiscovers().filter((d) => d.asset).length;
}

function telDiscoverCount() {
  return telDiscovers().filter((d) => d.asset && tel.found.has(d.id)).length;
}

function telProgressHtml() {
  if (tel.phase === 'prep' || tel.phase === 'castell') return '';
  const total = telDiscoverTotal();
  if (!total) return '';
  const n = telDiscoverCount();
  const label = telCopy('progress', 'DESCOBRIMENTS:');
  return `<p class="tel-progress" aria-live="polite">${label} ${n} / ${total}</p>`;
}

function telPrepScene() {
  const c = telCfg();
  const title = strip(c?.prep?.title || c?.title || 'EL TELESCOPI');
  const hint = strip(c?.prep?.hint || 'MIRA EL CEL! ARROSSEGAR-LO PER TROBAR SECRETS.');
  const sala = strip(c?.prep?.sala || 'imagenes/torre.webp');
  const demo = strip(c?.prep?.demo || c?.ocular || '');
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  const primary = telBtn(strip(c?.prep?.startBtn || 'COMENÇAR'), 'tel-prep-begin', 'primary');
  const stage = `<div class="ombres-prep-stage tel-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${sala}" alt="" decoding="async" draggable="false">${demo ? `<img class="tel-prep-demo" src="${demo}" alt="" decoding="async" draggable="false" aria-hidden="true">` : ''}</div>`;
  const guide = `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${rosset}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`;
  const inner = `<div class="dif-ready dif-ready--tel-entry dif-ready--ombres-entry" role="region" aria-labelledby="tel-prep-title"><div class="dif-ready-card"><p id="tel-prep-title" class="dif-ready-title">${title}</p><span class="visually-hidden">EL TELESCOPI</span><div class="ombres-prep-core">${stage}</div>${guide}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return sceneFrame(`${inner}${telBtn('← TORRE', 'back', 'secondary')}`, 'torre');
}

function telCopy(key, fallback) {
  const c = telCfg()?.copy || {};
  return strip(c[key] || fallback || '');
}

function telPanoramaSrc() {
  return strip(telCfg()?.panorama || '');
}

function telApplyPan(stage, layer) {
  if (!stage || !layer) return;
  const zoom = telPanZoom();
  const oc = stage.getBoundingClientRect();
  const vw = oc.width;
  const vh = oc.height;
  const img = layer.querySelector('img');
  if (!img || !vh) return;
  const natW = img.naturalWidth || 3840;
  const natH = img.naturalHeight || 2160;
  const dispW = (vh * natW) / natH * zoom;
  const maxShift = Math.max(0, dispW - vw);
  layer.style.width = `${dispW}px`;
  layer.style.height = '100%';
  const x = -tel.panFrac * maxShift;
  layer.style.transform = `translate3d(${x}px,0,0)`;
}

function telCheckCastell() {
  if (tel.phase !== 'pan') return;
  if (tel.panFrac >= telCastellPan() - telCastellTol()) {
    tel.phase = 'castell';
    tel.panFrac = Math.min(1, telCastellPan());
    if (state.place === 'telescope') render();
  }
}

function telPanBind() {
  const stage = app.querySelector('[data-tel-stage]');
  if (!stage || stage.dataset.telBound) return;
  stage.dataset.telBound = '1';
  const layer = stage.querySelector('[data-tel-pan]');
  const img = layer?.querySelector('img');
  const repaint = () => {
    telApplyPan(stage, layer);
    telCheckDiscovers(true);
    telCheckCastell();
  };
  const resize = () => repaint();
  if (img) {
    if (img.complete) resize();
    else img.addEventListener('load', resize, { once: true });
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(stage);

  stage.addEventListener('pointerdown', (e) => {
    if (tel.phase === 'castell') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    const zoom = telPanZoom();
    const r = stage.getBoundingClientRect();
    const vh = r.height;
    const natW = img?.naturalWidth || 3840;
    const natH = img?.naturalHeight || 2160;
    const dispW = (vh * natW) / natH * zoom;
    const maxShift = Math.max(0, dispW - r.width);
    const startShift = tel.panFrac * maxShift;
    tel.drag = { startX: e.clientX, startShift, pointerId: e.pointerId };
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener('pointermove', (e) => {
    if (!tel.drag || tel.drag.pointerId !== e.pointerId) return;
    e.preventDefault();
    const zoom = telPanZoom();
    const r = stage.getBoundingClientRect();
    const vh = r.height;
    const natW = img?.naturalWidth || 3840;
    const natH = img?.naturalHeight || 2160;
    const dispW = (vh * natW) / natH * zoom;
    const maxShift = Math.max(0, dispW - r.width);
    if (maxShift <= 0) return;
    const shift = Math.max(0, Math.min(maxShift, -tel.drag.startShift + (tel.drag.startX - e.clientX)));
    tel.panFrac = shift / maxShift;
    repaint();
  });

  const end = (e) => {
    if (!tel.drag) return;
    if (e && tel.drag.pointerId !== e.pointerId) return;
    tel.drag = null;
    repaint();
    telCheckDiscovers(true);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  repaint();
}

function telPlayScene() {
  if (!telUseV1()) {
    if (tel.failed || !tel.loading) return telescopeView();
    return sceneFrame(
      `<h2>🔭 EL TELESCOPI</h2><p class="conte-wait">CARREGANT...</p><div class="actions">${telBtn('← TORRE', 'back', 'secondary')}</div>`,
      'torre'
    );
  }

  const src = telPanoramaSrc();
  const isCastell = tel.phase === 'castell';
  const reveal = isCastell ? telCastellRevealSrc() : '';
  let msg = isCastell
    ? telCopy('found', telCfg()?.castell?.label || 'UN CASTELL ENTRE NÚVOLS!')
    : telCopy('intro', 'ARROSSEGA EL CEL AMB EL DIT!');
  if (!isCastell && tel.panFrac > 0.55) {
    msg = telCopy('castellTease', telCopy('searching', 'MIRA BEN ENFORA...'));
  }
  const actions = isCastell
    ? `${telBtn(telCopy('finish', 'HO HE VIST!'), 'finish-telescope', 'primary')} ${telBtn('← TORRE', 'back', 'secondary')}`
    : `${telBtn('← TORRE', 'back', 'secondary')}`;

  const ocularSrc = strip(telCfg()?.ocular || '');
  const ocular = ocularSrc
    ? `<img class="tel-ocular-art" src="${ocularSrc}" alt="" decoding="async" draggable="false">`
    : '<span class="tel-vignette" aria-hidden="true"></span><span class="tel-ring" aria-hidden="true"></span>';
  const sky = isCastell ? '' : `<div class="tel-sky-objects" aria-hidden="false">${telDiscoverHtml()}</div>`;
  const revealImg = reveal
    ? `<img class="tel-castell-reveal" src="${reveal}" alt="" decoding="async" draggable="false">`
    : '';

  const inner = `<div class="tel-wrap${isCastell ? ' tel-wrap--castell' : ''}">
    <div class="tel-ocular${ocularSrc ? ' tel-ocular--has-art' : ''}${isCastell ? ' tel-ocular--castell' : ''}" data-tel-stage role="application" aria-label="Vista del telescopi">
      <div class="tel-pan-layer" data-tel-pan>${src ? `<img src="${src}" alt="" decoding="async" draggable="false">` : ''}${sky}${revealImg}</div>
      ${ocular}
    </div>
    ${telProgressHtml()}
    <p class="tel-copy-line">${msg}</p>
    <p class="tel-hint-line">${isCastell ? '' : strip(telCopy('progressHint', ''))}</p>
    <div class="actions">${actions}</div>
  </div>`;

  return sceneFrame(`<h2>🔭 ${strip(telCfg()?.title || 'EL TELESCOPI')}</h2>${inner}`, 'torre');
}

function telScene() {
  if (tel.phase === 'prep') return telPrepScene();
  return telPlayScene();
}

function telBindDiscovers() {
  app.querySelectorAll('[data-tel-discover]').forEach((el) => {
    if (el.dataset.telDiscoverBound) return;
    el.dataset.telDiscoverBound = '1';
    const run = (e) => {
      e.stopPropagation();
      telTryDiscoverTap(el.dataset.telDiscover);
    };
    el.addEventListener('click', run);
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
  });
}

function telBind() {
  if (state.place === 'telescope' && telUseV1() && tel.phase !== 'prep') {
    telPanBind();
    telBindDiscovers();
  }
}

const telescopeViewOrig = telescopeView;
function telTelescopeScene() {
  return telUseV1() || tel.loading ? telScene() : telescopeViewOrig();
}

Object.assign(SCENES, { telescope: telTelescopeScene });

const hotspotTel = hotspot;
hotspot = function telHotspot(id) {
  if (state.place === 'tower' && id === 'telescope') {
    telEnter();
    return;
  }
  return hotspotTel(id);
};

const bindExtrasTel = typeof bindExtras === 'function' ? bindExtras : null;
bindExtras = function telBindExtras() {
  if (bindExtrasTel) bindExtrasTel();
  telBind();
};

const renderTel = render;
render = function telRender() {
  renderTel();
  telBind();
};

const actionTelWrap = action;
action = function telActionWrap(id) {
  if (id === 'tel-prep-begin') {
    tel.phase = 'pan';
    telStartPan();
    render();
    return;
  }
  return actionTelWrap(id);
};

telEnsureData(() => {});