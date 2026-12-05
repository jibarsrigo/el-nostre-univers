'use strict';
/* LA BOLA MÀGICA — hub + modalitats V1 (INVESTIGUEM!, hotspot orb) */
const BM_URL = 'data/bola-magica.json';
const BM_BRUSH = 52;
const BM_REVEAL_SAMPLE = 2800;

const bm = {
  data: null,
  ready: false,
  failed: false,
  loading: null,
  mode: null,
  phase: 'fog',
  sceneId: null,
  poolIndex: 0,
  visitedHub: false,
  amagaHintTimer: null,
  amaga: { revealPct: 0, hintShown: false },
  mida: { scale: null },
  inreves: { flipped: false },
  disbarats: { picked: [] },
};

function bmBtn(txt, act, kind) {
  if (typeof ombresLevelBtn === 'function') return ombresLevelBtn(txt, act, kind || 'primary');
  return `<button type="button" class="f2-btn" data-action="${act}">${strip(txt)}</button>`;
}

function bmTowerBack() {
  return bmBtn('← TORNA A LA TORRE', 'bm-exit-tower', 'secondary');
}

function bmHubBack() {
  return bmBtn('← LA BOLA', 'bm-exit-hub', 'secondary');
}

function bmScenesMap() {
  return bm.data?.scenes || {};
}

function bmScene(id) {
  const s = bmScenesMap()[id];
  return s && typeof s === 'object' ? s : null;
}

function bmScenesForMode(mode) {
  return Object.entries(bmScenesMap())
    .filter(([, s]) => s.mode === mode)
    .map(([id, s]) => ({ id, ...s }));
}

function bmAssetSrc(path) {
  const p = typeof path === 'string' ? path.trim() : '';
  return p || '';
}

function bmStageImg(path, cls, extra) {
  const src = bmAssetSrc(path);
  if (!src) return '';
  const attr = extra ? ` ${extra}` : '';
  return `<img class="${cls}" src="${strip(src)}" alt="" decoding="async" draggable="false"${attr}>`;
}

function bmPlayableScenes(mode) {
  return bmScenesForMode(mode).filter((s) => s.playable === true);
}

function bmModePlayable(mode) {
  return bmPlayableScenes(mode).length > 0;
}

function bmPlayableModes() {
  const modes = bm.data?.modes || {};
  return Object.keys(modes).filter((k) => bmModePlayable(k));
}

function bmEnsureData(cb) {
  if (bm.ready && bm.data) {
    cb();
    return;
  }
  if (bm.failed) {
    cb();
    return;
  }
  bm.loading = bm.loading || fetch(BM_URL)
    .then((r) => {
      if (!r.ok) throw new Error('bm fetch');
      return r.json();
    })
    .then((j) => {
      bm.data = j;
      bm.ready = true;
    })
    .catch(() => {
      bm.failed = true;
    })
    .finally(() => {
      bm.loading = null;
    });
  bm.loading.then(() => cb());
}

function bmRememberVisit() {
  if (bm.visitedHub) return;
  bm.visitedHub = true;
  if (typeof remember === 'function') remember('crystal');
}

function bmEnterHub() {
  bmEnsureData(() => {
    bmRememberVisit();
    bm.mode = null;
    bm.phase = 'prep';
    go('bolaMagicaPrep');
  });
}

function bmPrepGuideHtml() {
  const hint = strip(
    bm.data?.prep?.hint || 'DINS LA BOLA HI PASSEN COSES IMPOSSIBLES! TRIA UN JOC.'
  );
  const rosset = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
  return `<div class="ombres-prep-guide ombres-prep-guide--entry"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${rosset}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${hint}</p></div></div>`;
}

function bmPrepStageHtml() {
  const sala = strip(bm.data?.prep?.sala || 'imagenes/torre.webp');
  const demo = strip(bm.data?.prep?.demo || 'imagenes/bola-magica/bola-hub-interior.webp');
  return `<div class="ombres-prep-stage bm-prep-stage"><img class="dif-prep-scene ombres-briefing-preview" src="${sala}" alt="" decoding="async" draggable="false"><img class="bm-prep-demo" src="${demo}" alt="" decoding="async" draggable="false" aria-hidden="true"></div>`;
}

function bmPrepScene() {
  if (!bm.ready || !bm.data) {
    return f2Scene(
      'LA BOLA MÀGICA',
      '<p class="conte-wait">CARREGANT...</p>',
      '',
      bmTowerBack(),
      'torre',
      'bm-scene bm-scene--prep'
    );
  }
  const title = strip(bm.data.prep?.title || bm.data.hub?.title || 'LA BOLA MÀGICA');
  const primary = bmBtn(strip(bm.data.prep?.startBtn || 'COMENÇAR'), 'bm-prep-begin', 'primary');
  const inner = `<div class="dif-ready dif-ready--bm-entry dif-ready--ombres-entry" role="region" aria-labelledby="bm-prep-title"><div class="dif-ready-card"><p id="bm-prep-title" class="dif-ready-title">${title}</p><span class="visually-hidden">LA BOLA MÀGICA</span><div class="ombres-prep-core">${bmPrepStageHtml()}</div>${bmPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return f2Scene('', inner, '', bmTowerBack(), 'torre', 'bm-scene bm-scene--prep');
}

function bmResetModeState() {
  bm.phase = 'fog';
  bm.amaga = { revealPct: 0, hintShown: false };
  bm.mida = { scale: null };
  bm.inreves = { flipped: false };
  bm.disbarats = { picked: [] };
  if (bm.amagaHintTimer) {
    clearTimeout(bm.amagaHintTimer);
    bm.amagaHintTimer = null;
  }
}

function bmStartMode(mode) {
  const pool = bmPlayableScenes(mode);
  if (!pool.length) {
    notify('AVIAT HI HA MÉS MAGIA!');
    return;
  }
  bm.mode = mode;
  bm.poolIndex = 0;
  bm.sceneId = pool[0].id;
  bmResetModeState();
  const place = bm.data.modes[mode]?.place || 'bolaMagicaHub';
  if (mode === 'amaga') bm.phase = 'fog';
  else if (mode === 'mida') bm.phase = 'play';
  else if (mode === 'inreves') bm.phase = 'play';
  else if (mode === 'disbarats') bm.phase = 'pick';
  go(place);
}

function bmReplayScene() {
  bmResetModeState();
  if (bm.mode === 'amaga') bm.phase = 'fog';
  else if (bm.mode === 'mida') bm.phase = 'play';
  else if (bm.mode === 'inreves') bm.phase = 'play';
  else if (bm.mode === 'disbarats') bm.phase = 'pick';
  render();
}

function bmAnotherScene() {
  const pool = bmPlayableScenes(bm.mode);
  if (pool.length < 2) {
    bmReplayScene();
    return;
  }
  bm.poolIndex = (bm.poolIndex + 1) % pool.length;
  bm.sceneId = pool[bm.poolIndex].id;
  bmResetModeState();
  if (bm.mode === 'amaga') bm.phase = 'fog';
  else if (bm.mode === 'mida') bm.phase = 'play';
  else if (bm.mode === 'inreves') bm.phase = 'play';
  else if (bm.mode === 'disbarats') bm.phase = 'pick';
  render();
}

function bmHubCard(modeKey) {
  const m = bm.data.modes[modeKey];
  if (!m || !bmModePlayable(modeKey)) return '';
  const thumb = m.thumb
    ? `<span class="jocs-lupa-card-thumb" aria-hidden="true"><img class="jocs-lupa-card-bg" src="${strip(m.thumb)}" alt="" decoding="async" draggable="false"></span>`
    : '';
  return `<button type="button" class="jocs-lupa-card bm-hub-card" data-action="${strip(m.action)}">${thumb}<span class="jocs-lupa-card-label">${strip(m.title)}</span></button>`;
}

function bmHubScene() {
  if (!bm.ready || !bm.data) {
    return f2Scene(
      'LA BOLA MÀGICA',
      '<p class="conte-wait">CARREGANT...</p>',
      '',
      bmTowerBack(),
      'torre',
      'bm-scene bm-scene--hub'
    );
  }
  const cards = bmPlayableModes().map((k) => bmHubCard(k)).join('');
  const menu = `<div class="bm-hub-glow"><div class="jocs-lupa-menu bm-hub-menu">${cards || '<p class="bm-copy-line">AVIAT HI HA MÉS IMPOSSIBLES!</p>'}</div></div>`;
  const sub = strip(bm.data.hub?.subtitle || 'DINS LA BOLA HI PASSEN COSES IMPOSSIBLES!');
  return f2Scene(
    strip(bm.data.hub?.title || 'LA BOLA MÀGICA'),
    menu,
    `<p>${sub}</p>`,
    bmTowerBack(),
    bm.data.hub?.bg || 'torre',
    'bm-scene bm-scene--hub'
  );
}

function bmAmagaStageHtml(sc) {
  const base = bmAssetSrc(sc.assets?.base);
  const result = bmAssetSrc(sc.assets?.resultat);
  const hs = sc.hotspot || {};
  const showFog = bm.phase === 'fog' || bm.phase === 'clearing';
  const showHotspot = bm.phase === 'invite';
  const showResult = bm.phase === 'react' || bm.phase === 'outro';
  const stageCls = [
    'bm-stage',
    showResult ? 'bm-stage--react' : '',
    bm.phase === 'react' ? 'bm-stage--glow' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const hotspotBtn =
    showHotspot && hs.w
      ? `<button type="button" class="bm-hotspot" data-bm-hotspot="1" style="left:${hs.x}%;top:${hs.y}%;width:${hs.w}%;height:${hs.h}%" aria-label="${strip(hs.label || 'Toca')}"></button>`
      : '';
  const fogCanvas = showFog ? '<canvas class="bm-fog-canvas" data-bm-fog-canvas aria-hidden="true"></canvas>' : '';
  const resultImg = result
    ? bmStageImg(result, 'bm-stage-img bm-stage-img--result', showResult ? '' : 'hidden')
    : '';
  return `<div class="bm-stage-wrap"><div class="${stageCls}" data-bm-stage data-bm-mode="amaga">
    <div class="bm-stage-inner">
      ${bmStageImg(base, 'bm-stage-img bm-stage-base')}
      ${resultImg}
      ${fogCanvas}
      ${hotspotBtn}
    </div>
    <div class="bm-glow" aria-hidden="true"></div>
  </div></div>`;
}

function bmAmagaCopy(sc) {
  const c = sc.copy || {};
  if (bm.phase === 'clearing') return c.clearing || 'MIRA! LA BOIRA ES DESVANIX!';
  if (bm.phase === 'fog') return c.fog || 'FREGA LA BOIRA MÀGICA AMB EL DIT!';
  if (bm.phase === 'base') return c.base || '';
  if (bm.phase === 'invite') return c.invite || '';
  if (bm.phase === 'react') return c.outro || '';
  if (bm.phase === 'outro') return c.outro || '';
  return c.fog || '';
}

function bmAmagaActions() {
  if (bm.phase === 'outro') {
    const pool = bmPlayableScenes('amaga');
    const another = pool.length > 1 ? bmBtn('SEGÜENT ESCENA', 'bm-another', 'primary') : '';
    return `<div class="bm-actions-row">${another}${bmBtn('UN ALTRE COP', 'bm-replay', 'primary')}${bmHubBack()}</div>`;
  }
  if (bm.phase === 'react') {
    return `<div class="bm-actions-row">${bmBtn('SEGÜENT', 'bm-amaga-outro', 'primary')}</div>`;
  }
  return `<div class="bm-actions-row">${bmHubBack()}</div>`;
}

function bmAmagaScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) {
    return f2Scene('QUÈ S\'AMAGA?', '<p>ESCENA NO TROBADA</p>', '', bmHubBack(), 'torre', 'bm-scene');
  }
  const copy = bmAmagaCopy(sc);
  const cls = `bm-scene bm-scene--amaga${bm.phase === 'fog' ? ' bm-scene--amaga-fog' : ''}`;
  return f2Scene(
    'QUÈ S\'AMAGA?',
    bmAmagaStageHtml(sc),
    copy ? `<p class="bm-copy-line">${strip(copy)}</p>` : '',
    bmAmagaActions(),
    'torre',
    cls
  );
}

function bmMidaStageHtml(sc) {
  const base = bmAssetSrc(sc.assets?.base);
  const gran = bmAssetSrc(sc.assets?.gran) || base;
  const petit = bmAssetSrc(sc.assets?.petit) || base;
  let src = base;
  if (bm.mida.scale === 'gran') src = gran;
  if (bm.mida.scale === 'petit') src = petit;
  return `<div class="bm-stage-wrap"><div class="bm-stage" data-bm-stage data-bm-mode="mida">
    ${bmStageImg(src, 'bm-stage-img')}
    <div class="bm-glow${bm.mida.scale ? ' bm-stage--glow' : ''}" aria-hidden="true"></div>
  </div>
    <div class="bm-mida-btns">
      <button type="button" class="bm-mida-btn${bm.mida.scale === 'petit' ? ' bm-mida-btn--active' : ''}" data-action="bm-mida-petit">PETIT</button>
      <button type="button" class="bm-mida-btn${bm.mida.scale === 'gran' ? ' bm-mida-btn--active' : ''}" data-action="bm-mida-gran">GRAN</button>
    </div></div>`;
}

function bmMidaScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('PETITS I GEGANTS', '<p>ESCENA NO TROBADA</p>', '', bmHubBack(), 'torre', 'bm-scene');
  const c = sc.copy || {};
  const copy =
    bm.phase === 'outro'
      ? c.outro || 'MIRA COM CANVIA!'
      : bm.mida.scale === 'gran'
        ? c.gran || 'FES-LO GRAN!'
        : bm.mida.scale === 'petit'
          ? c.petit || 'ARA, PETIT!'
          : c.intro || 'FES-LO GRAN O FES-LO PETIT!';
  const actions =
    bm.phase === 'outro'
      ? (() => {
          const pool = bmPlayableScenes('mida');
          const another = pool.length > 1 ? bmBtn('SEGÜENT ESCENA', 'bm-another', 'primary') : '';
          return `<div class="bm-actions-row">${another}${bmBtn('UN ALTRE COP', 'bm-replay', 'primary')}${bmHubBack()}</div>`;
        })()
      : `<div class="bm-actions-row">${bmHubBack()}</div>`;
  return f2Scene(
    'PETITS I GEGANTS',
    bmMidaStageHtml(sc),
    `<p class="bm-copy-line">${strip(copy)}</p>`,
    actions,
    'torre',
    'bm-scene bm-scene--mida'
  );
}

function bmInrevesStageHtml(sc) {
  const normal = bmAssetSrc(sc.assets?.normal);
  const invertit = bmAssetSrc(sc.assets?.invertit) || normal;
  const src = bm.inreves.flipped ? invertit : normal;
  const flippedCls = bm.inreves.flipped ? ' bm-stage--flipped' : '';
  return `<div class="bm-stage-wrap"><div class="bm-stage${flippedCls}" data-bm-stage data-bm-mode="inreves">
    <div class="bm-stage-inner">${bmStageImg(src, 'bm-stage-img')}</div>
    <div class="bm-glow${bm.inreves.flipped ? ' bm-stage--glow' : ''}" aria-hidden="true"></div>
  </div>
    <div class="bm-mida-btns bm-inreves-toggle">
      <button type="button" class="bm-mida-btn" data-action="bm-inreves-toggle">${bm.inreves.flipped ? 'TORNA NORMAL' : 'CAPGIREM'}</button>
    </div></div>`;
}

function bmInrevesScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('EL MÓN A L\'INREVÉS', '<p>ESCENA NO TROBADA</p>', '', bmHubBack(), 'torre', 'bm-scene');
  const c = sc.copy || {};
  const copy = bm.inreves.flipped ? c.flipped || 'UPS! TOT VA A L\'INREVÉS' : c.intro || 'CAPGIREM EL MÓN?';
  return f2Scene(
    'EL MÓN A L\'INREVÉS',
    bmInrevesStageHtml(sc),
    `<p class="bm-copy-line">${strip(copy)}</p>`,
    `<div class="bm-actions-row">${bmHubBack()}</div>`,
    'torre',
    'bm-scene bm-scene--inreves'
  );
}

function bmDisbaratsStageHtml(sc) {
  const base = bmAssetSrc(sc.assets?.base);
  const result = bmAssetSrc(sc.assets?.resultat);
  const showResult = bm.phase === 'result' || bm.phase === 'outro';
  const stageSrc = showResult && result ? result : base;
  const objs = (sc.objects || [])
    .map((o) => {
      const on = bm.disbarats.picked.includes(o.id);
      return `<button type="button" class="bm-disbarat-obj${on ? ' bm-disbarat-pick--on' : ''}" data-bm-disbarat="${strip(o.id)}" style="left:${o.x}%;top:${o.y}%;width:${o.w}%;height:${o.h}%" aria-label="${strip(o.label || o.id)}"></button>`;
    })
    .join('');
  return `<div class="bm-stage-wrap"><div class="bm-stage${showResult ? ' bm-stage--react bm-stage--glow' : ''}" data-bm-stage data-bm-mode="disbarats">
    <div class="bm-stage-inner">
      ${bmStageImg(stageSrc, 'bm-stage-img bm-stage-base')}
      ${showResult ? '' : objs}
    </div>
    <div class="bm-glow" aria-hidden="true"></div>
  </div></div>`;
}

function bmDisbaratsScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('LA BOLA DELS DISBARATS', '<p>ESCENA NO TROBADA</p>', '', bmHubBack(), 'torre', 'bm-scene');
  const c = sc.copy || {};
  const copy =
    bm.phase === 'result' || bm.phase === 'outro'
      ? c.outro || 'QUIN DISBARAT!'
      : bm.phase === 'pick'
        ? c.pick || c.intro || 'TOCA DUES COSES ESTRANYES!'
        : c.intro || 'QUÈ PASSA SI HO AJUNTAM?';
  const actions =
    bm.phase === 'outro'
      ? `<div class="bm-actions-row">${bmBtn('PROVA\'N UN ALTRE!', 'bm-another', 'primary')}${bmBtn('UN ALTRE COP', 'bm-replay', 'primary')}${bmHubBack()}</div>`
      : bm.phase === 'result'
        ? `<div class="bm-actions-row">${bmBtn('MIRA!', 'bm-disbarats-outro', 'primary')}</div>`
        : `<div class="bm-actions-row">${bmHubBack()}</div>`;
  return f2Scene(
    'LA BOLA DELS DISBARATS',
    bmDisbaratsStageHtml(sc),
    `<p class="bm-copy-line">${strip(copy)}</p>`,
    actions,
    'torre',
    'bm-scene bm-scene--disbarats'
  );
}

function bmFogFill(ctx, w, h, sc) {
  const img = new Image();
  const boiraPath = sc?.assets?.boira;
  if (boiraPath) {
    img.onload = () => {
      ctx.drawImage(img, 0, 0, w, h);
    };
    img.src = boiraPath;
    return;
  }
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgba(140,120,200,.92)');
  g.addColorStop(0.45, 'rgba(200,180,240,.88)');
  g.addColorStop(1, 'rgba(90,70,140,.94)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 55; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.04 + (i % 5) * 0.02})`;
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 4 + (i % 7) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function bmFogRevealPct(ctx, w, h) {
  let data;
  try {
    data = ctx.getImageData(0, 0, w, h).data;
  } catch (_) {
    return bm.amaga.revealPct;
  }
  const step = Math.max(4, Math.floor((w * h) / BM_REVEAL_SAMPLE));
  let clear = 0;
  let total = 0;
  for (let i = 3; i < data.length; i += 4 * step) {
    total++;
    if (data[i] < 28) clear++;
  }
  return total ? Math.round((clear / total) * 100) : 0;
}

function bmFogClearRest(stage) {
  bm.phase = 'clearing';
  const canvas = stage.querySelector('[data-bm-fog-canvas]');
  if (canvas) canvas.classList.add('bm-fog-canvas--fade');
  setTimeout(() => {
    if (state.place === 'bolaAmaga' && bm.phase === 'clearing') {
      bm.phase = 'base';
      render();
      setTimeout(() => {
        if (state.place === 'bolaAmaga' && bm.phase === 'base') {
          bm.phase = 'invite';
          render();
        }
      }, 1200);
    }
  }, 900);
}

function bmFogBind(stage, sc) {
  const canvas = stage.querySelector('[data-bm-fog-canvas]');
  if (!canvas || canvas.dataset.bmFogBound) return;
  canvas.dataset.bmFogBound = '1';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      bmFogFill(ctx, w, h, sc);
      bm.amaga.revealPct = 0;
    }
  };
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(stage);

  let painting = false;
  const threshold = sc.revealThreshold ?? 60;
  const pt = (e) => {
    const r = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(1, r.width);
    return {
      x: (e.clientX - r.left) * dpr,
      y: (e.clientY - r.top) * dpr,
    };
  };
  const erase = (a, b) => {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = BM_BRUSH * (canvas.width / Math.max(1, canvas.getBoundingClientRect().width));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    ctx.restore();
  };

  const onMove = (p) => {
    if (bm.phase !== 'fog') return;
    const pct = bmFogRevealPct(ctx, canvas.width, canvas.height);
    bm.amaga.revealPct = pct;
    if (pct >= threshold) {
      painting = false;
      bmFogClearRest(stage);
    }
  };

  let last = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (bm.phase !== 'fog') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    painting = true;
    last = pt(e);
    canvas.setPointerCapture(e.pointerId);
    erase(last, last);
    onMove(last);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!painting || bm.phase !== 'fog') return;
    e.preventDefault();
    const p = pt(e);
    erase(last, p);
    last = p;
    onMove(p);
  });
  const end = () => {
    painting = false;
    last = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  if (!bm.amaga.hintShown) {
    bm.amagaHintTimer = setTimeout(() => {
      bm.amaga.hintShown = true;
      if (state.place === 'bolaAmaga' && bm.phase === 'fog') notify('FREGA LA BOIRA MÀGICA!');
    }, 8000);
  }
}

function bmBind() {
  if (state.place === 'bolaAmaga' && (bm.phase === 'fog' || bm.phase === 'clearing')) {
    const stage = app.querySelector('[data-bm-stage]');
    const sc = bmScene(bm.sceneId);
    if (stage && sc) bmFogBind(stage, sc);
  }
  app.querySelectorAll('[data-bm-hotspot]').forEach((el) => {
    if (el.dataset.bmHotspotBound) return;
    el.dataset.bmHotspotBound = '1';
    const run = () => {
      if (bm.mode !== 'amaga' || bm.phase !== 'invite') return;
      bm.phase = 'react';
      render();
    };
    el.addEventListener('click', run);
    el.addEventListener('keydown', (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        run();
      }
    });
  });
  app.querySelectorAll('[data-bm-disbarat]').forEach((el) => {
    if (el.dataset.bmDisBound) return;
    el.dataset.bmDisBound = '1';
    el.addEventListener('click', () => {
      const sc = bmScene(bm.sceneId);
      if (!sc || bm.mode !== 'disbarats' || bm.phase !== 'pick') return;
      const id = el.dataset.bmDisbarat;
      const pair = sc.pair || [];
      let picked = [...bm.disbarats.picked];
      if (picked.includes(id)) {
        picked = picked.filter((x) => x !== id);
      } else if (picked.length >= 2) {
        picked = [id];
      } else {
        picked.push(id);
      }
      bm.disbarats.picked = picked;
      if (picked.length === 2 && pair.length === 2 && picked.includes(pair[0]) && picked.includes(pair[1])) {
        bm.phase = 'result';
      }
      render();
    });
  });
}

Object.assign(SCENES, {
  orb() {
    bm.mode = null;
    bm.phase = 'prep';
    bmRememberVisit();
    bmEnsureData(() => {
      if (state.place === 'orb') go('bolaMagicaPrep');
    });
    return bmPrepScene();
  },
  bolaMagicaPrep: bmPrepScene,
  bolaMagicaHub: bmHubScene,
  bolaAmaga: bmAmagaScene,
  bolaMida: bmMidaScene,
  bolaInreves: bmInrevesScene,
  bolaDisbarats: bmDisbaratsScene,
});

const hotspotBm = hotspot;
hotspot = function bmHotspot(id) {
  if (state.place === 'tower' && id === 'orb') {
    bmEnterHub();
    return;
  }
  return hotspotBm(id);
};

const actionBm = action;
action = function bmAction(id) {
  switch (id) {
    case 'bm-exit-tower':
      go('tower');
      return;
    case 'bm-prep-begin':
      bm.phase = 'hub';
      go('bolaMagicaHub');
      return;
    case 'bm-exit-hub':
      bm.mode = null;
      go('bolaMagicaHub');
      return;
    case 'bm-mode-amaga':
      bmStartMode('amaga');
      return;
    case 'bm-mode-mida':
      bmStartMode('mida');
      return;
    case 'bm-mode-inreves':
      bmStartMode('inreves');
      return;
    case 'bm-mode-disbarats':
      bmStartMode('disbarats');
      return;
    case 'bm-replay':
      bmReplayScene();
      return;
    case 'bm-another':
      bmAnotherScene();
      return;
    case 'bm-amaga-outro':
      bm.phase = 'outro';
      render();
      return;
    case 'bm-mida-petit':
      bm.mida.scale = 'petit';
      bm.phase = 'play';
      render();
      setTimeout(() => {
        if (state.place === 'bolaMida') {
          bm.phase = 'outro';
          render();
        }
      }, 900);
      return;
    case 'bm-mida-gran':
      bm.mida.scale = 'gran';
      bm.phase = 'play';
      render();
      setTimeout(() => {
        if (state.place === 'bolaMida') {
          bm.phase = 'outro';
          render();
        }
      }, 900);
      return;
    case 'bm-inreves-toggle':
      bm.inreves.flipped = !bm.inreves.flipped;
      render();
      return;
    case 'bm-disbarats-outro':
      bm.phase = 'outro';
      render();
      return;
    default:
      break;
  }
  return actionBm(id);
};

const bindExtrasBm = typeof bindExtras === 'function' ? bindExtras : null;
bindExtras = function bmBindExtras() {
  if (bindExtrasBm) bindExtrasBm();
  bmBind();
};

const renderBm = render;
render = function bmRender() {
  renderBm();
  bmBind();
};