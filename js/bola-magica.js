'use strict';
/* LA BOLA MÀGICA — hub + modalitats V1 (INVESTIGUEM!, hotspot orb) */
const BM_URL = 'data/bola-magica.json';
const BM_BRUSH = 52;
const BM_REVEAL_SAMPLE = 2800;
const BM_MODE_COMPLETE_COPY = {
  amaga: 'HAS DESCOBERT TOTS ELS SECRETS!',
  mida: 'HAS CANVIAT TOTES LES MIDES!',
  inreves: 'HAS CAPGIRAT TOT EL MÓN!',
  disbarats: 'HAS FET TOTS ELS DISBARATS!',
};
const BM_INREVES_ROT180_SCENES = new Set([
  'inreves-interior-habitacio',
  'inreves-interior-berenar',
]);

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
  mida: { scale: null, restoreMsg: false, sawPetit: false, sawGran: false },
  inreves: { flipped: false, sawInvertit: false, restoreMsg: false },
  disbarats: { picked: [] },
};

function bmBtn(txt, act, kind) {
  if (typeof ombresLevelBtn === 'function') return ombresLevelBtn(txt, act, kind || 'primary');
  return `<button type="button" class="f2-btn" data-action="${act}">${strip(txt)}</button>`;
}

function bmTowerBack() {
  return bmBtn('← TORNA A LA TORRE', 'bm-exit-tower', 'secondary');
}

function bmCompactReplay() {
  return bmBtn('↺ UN ALTRE COP?', 'bm-replay', 'primary');
}

function bmCompactSeguent(act) {
  return bmBtn('SEGÜENT ›', act || 'bm-another', 'primary');
}

function bmCartelaHtml(text, showArrow) {
  const t = strip(text || '');
  if (!t) return '';
  const arrow = showArrow ? '<span class="bm-cartela-arrow" aria-hidden="true">›</span>' : '';
  const pad = showArrow ? ' bm-cartela--advance' : ' bm-cartela--instruct';
  return `<button type="button" class="bm-cartela bm-cartela--slot${pad}" data-bm-cartela="1" aria-live="polite"><span class="bm-cartela-text">${t}</span>${arrow}</button>`;
}

function bmCartelaStaticHtml(text) {
  const t = strip(text || '');
  if (!t) return '';
  return `<div class="bm-cartela bm-cartela--slot bm-cartela--instruct" role="status" aria-live="polite"><span class="bm-cartela-text">${t}</span></div>`;
}

function bmScenesMap() {
  return bm.data?.scenes || {};
}

function bmScene(id) {
  const s = bmScenesMap()[id];
  return s && typeof s === 'object' ? s : null;
}

function bmScenesForMode(mode) {
  const list = Object.entries(bmScenesMap())
    .filter(([, s]) => s.mode === mode)
    .map(([id, s]) => ({ id, ...s }));
  if (mode === 'inreves' || mode === 'disbarats') {
    list.sort((a, b) => (a.sequence || 99) - (b.sequence || 99));
  }
  return list;
}

function bmAssetSrc(path) {
  const p = typeof path === 'string' ? path.trim() : '';
  return p || '';
}

function bmStageImg(path, cls, extraCls) {
  const src = bmAssetSrc(path);
  if (!src) return '';
  const allCls = [cls, extraCls].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return `<img class="${allCls}" src="${strip(src)}" alt="" decoding="async" loading="eager" draggable="false">`;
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
  return `<div class="ombres-prep-stage bm-prep-stage bm-prep-stage--orb"><img class="dif-prep-scene ombres-briefing-preview bm-prep-orb-crop" src="${sala}" alt="" decoding="async" draggable="false"></div>`;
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
  const inner = `<div class="dif-ready dif-ready--bm-entry dif-ready--ombres-entry" role="region" aria-labelledby="bm-prep-title"><div class="dif-ready-card"><p id="bm-prep-title" class="visually-hidden">${title}</p><span class="visually-hidden">LA BOLA MÀGICA</span><div class="ombres-prep-core">${bmPrepStageHtml()}</div>${bmPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
  return universVidrePrepScene(title, inner, 'torre', 'bm-scene bm-scene--prep');
}

function bmResetModeState() {
  bm.phase = 'fog';
  bm.amaga = { revealPct: 0, hintShown: false };
  bm.mida = { scale: null, restoreMsg: false, sawPetit: false, sawGran: false };
  bm.inreves = { flipped: false, sawInvertit: false, restoreMsg: false };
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

function bmIsLastScene() {
  const pool = bmPlayableScenes(bm.mode);
  if (!pool.length) return true;
  return bm.poolIndex >= pool.length - 1;
}

function bmGoModeComplete() {
  if (bm.mode === 'inreves') {
    bm.inreves.flipped = true;
    bm.inreves.restoreMsg = false;
  }
  bm.phase = 'complete';
  render();
}

function bmAdvanceSceneOrComplete() {
  if (bmIsLastScene()) {
    bmGoModeComplete();
    return;
  }
  const pool = bmPlayableScenes(bm.mode);
  bm.poolIndex += 1;
  bm.sceneId = pool[bm.poolIndex].id;
  bmResetModeState();
  if (bm.mode === 'amaga') bm.phase = 'fog';
  else if (bm.mode === 'mida') bm.phase = 'play';
  else if (bm.mode === 'inreves') bm.phase = 'play';
  else if (bm.mode === 'disbarats') bm.phase = 'pick';
  render();
}

function bmModeCompleteCopy() {
  return strip(BM_MODE_COMPLETE_COPY[bm.mode] || '');
}

function bmModeCompleteActions() {
  return `<div class="bm-actions-row bm-actions-row--compact bm-actions-row--complete">${bmBtn('← TORNAR', 'bm-exit-hub', 'secondary')}${bmBtn('↺ TORNAR A JUGAR', 'bm-replay', 'primary')}</div>`;
}

function bmReplayScene() {
  const pool = bmPlayableScenes(bm.mode);
  if (pool.length) {
    bm.poolIndex = 0;
    bm.sceneId = pool[0].id;
  }
  bmResetModeState();
  if (bm.mode === 'amaga') bm.phase = 'fog';
  else if (bm.mode === 'mida') bm.phase = 'play';
  else if (bm.mode === 'inreves') bm.phase = 'play';
  else if (bm.mode === 'disbarats') bm.phase = 'pick';
  render();
}

function bmInrevesNext() {
  bmAdvanceSceneOrComplete();
}

function bmDisbaratsPairComplete(sc, picked) {
  const pair = sc.pair || [];
  return (
    picked.length === 2 &&
    pair.length === 2 &&
    picked.includes(pair[0]) &&
    picked.includes(pair[1])
  );
}

function bmDisbaratsNext() {
  if (bm.phase === 'result' && bmIsLastScene()) {
    bmGoModeComplete();
    return;
  }
  bmAdvanceSceneOrComplete();
}

const bmRiddles = {
 'disbarat-1-nuvol-tassa': ['QUÈ FA PLOURE I ON BEUS SA LLET?', 1],
 'disbarat-2-bolet-sabata': ['QUÈ CREIX AL BOSC I QUÈ ET POSES AL PEU?', 0],
 'disbarat-3-peix-globus': ['QUI NEDA I QUÈ EL POT FER VOLAR?', 2]
};

function bmDisbaratsCopy(sc) {
  const c = sc.copy || {};
  if (bm.phase === 'complete') return bmModeCompleteCopy();
  if (bm.phase === 'result') return strip(c.outro || 'QUIN DISBARAT!');
  if (bm.disbarats.retry) return strip(c.pick);
  const clue = bmRiddles[bm.sceneId]?.[0] || c.pick;
  return (bm.disbarats.picked.length ? 'EN FALTA UN! ' : 'TRIA DOS. ') + strip(clue);
}

function bmAnotherScene() {
  if (bm.mode === 'amaga' && bm.phase === 'react' && bmIsLastScene()) {
    bmGoModeComplete();
    return;
  }
  bmAdvanceSceneOrComplete();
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
  const potion = `<button type="button" class="jocs-lupa-card bm-hub-card" data-action="jocs-pocio">
    <span class="jocs-lupa-card-thumb access02-potion" aria-hidden="true"><img src="imagenes/jocs-pocio/jocs-pocio-caldero.png" alt=""></span>
    <span class="jocs-lupa-card-label">LA POCIÓ EQUIVOCADA</span>
  </button>`;
  const cards = bmPlayableModes().map((k) => bmHubCard(k)).join('') + potion;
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
  const showFog = bm.phase === 'fog' || bm.phase === 'fading';
  const showHotspot = bm.phase === 'invite';
  const showResult = bm.phase === 'react' || bm.phase === 'complete';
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
  const fogCanvas = showFog ? '<canvas class="bm-fog-canvas" style="background:#ae98dc" data-bm-fog-canvas aria-hidden="true"></canvas>' : '';
  const resultImg = result
    ? bmStageImg(result, 'bm-stage-img bm-stage-img--result', showResult ? '' : ' bm-stage-img--off')
    : '';
  return `<div class="bm-stage-wrap"><div class="${stageCls}" data-bm-stage data-bm-mode="amaga">
    <div class="bm-stage-inner">
      ${bmStageImg(base, 'bm-stage-img bm-stage-base')}
      ${resultImg}
      ${fogCanvas}
      ${showFog?'<progress class="bm-mist" value="0" max="100" aria-label="Boira desfeta"></progress>':''}
      ${hotspotBtn}
    </div>
    <div class="bm-glow" aria-hidden="true"></div>
  </div></div>`;
}

function bmAmagaStoryCartela(sc) {
  const copy = bmAmagaCopy(sc);
  if (!copy) return '';
  if (bm.phase === 'react') return bmCartelaStaticHtml(copy);
  if (bm.phase === 'base') return bmCartelaHtml(copy, true);
  return bmCartelaStaticHtml(copy);
}

function bmAmagaCopy(sc) {
  const c = sc.copy || {};
  const fogCommon = bm.data?.copy?.amagaFog || 'FREGA LA BOIRA MÀGICA!';
  if (bm.phase === 'complete') return bmModeCompleteCopy();
  if (bm.phase === 'fog' || bm.phase === 'fading') {
    const mystery = {
      'amaga-bosc-bolets':'DUC SA CASA DAMUNT.',
      'amaga-cel-castell':'TENC TORRES I VOL!',
      'amaga-interior-tassa-drac':'TREC FOC I SOM DINS UNA TASSA.',
      'amaga-jardi-criatura':'M’AMAG DINS UNA FLOR.'
    };
    return (c.fog || fogCommon) + ' ' + (mystery[bm.sceneId] || '');
  }
  if (bm.phase === 'base') return c.base || '';
  if (bm.phase === 'invite') return c.invite || '';
  if (bm.phase === 'react') return c.outro || '';
  return fogCommon;
}

function bmAmagaCanAdvance() {
  return bm.mode === 'amaga' && bm.phase === 'base';
}

function bmAmagaAdvance() {
  if (!bmAmagaCanAdvance()) return;
  bm.phase = 'invite';
  render();
}

function bmAmagaActions() {
  if (bm.phase !== 'react') return '';
  const pool = bmPlayableScenes('amaga');
  const another = pool.length > 1 ? bmCompactSeguent('bm-another') : '';
  return `<div class="bm-actions-row bm-actions-row--compact">${bmCompactReplay()}${another}</div>`;
}

function bmAmagaScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) {
    return f2Scene('QUÈ S\'AMAGA?', '<p>ESCENA NO TROBADA</p>', '', '', 'torre', 'bm-scene');
  }
  const cls = [
    'bm-scene',
    'bm-scene--amaga',
    bm.phase === 'fog' ? 'bm-scene--amaga-fog' : '',
    bm.phase === 'complete' ? 'bm-scene--complete' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const story =
    bm.phase === 'complete' ? bmCartelaStaticHtml(bmModeCompleteCopy()) : bmAmagaStoryCartela(sc);
  const actions = bm.phase === 'complete' ? bmModeCompleteActions() : bmAmagaActions();
  return f2Scene('QUÈ S\'AMAGA?', bmAmagaStageHtml(sc), story, actions, 'torre', cls);
}

function bmMidaStageHtml(sc) {
  const base = bmAssetSrc(sc.assets?.base);
  const gran = bmAssetSrc(sc.assets?.gran) || base;
  const petit = bmAssetSrc(sc.assets?.petit) || base;
  let src = base;
  if (bm.mida.scale === 'gran') src = gran;
  if (bm.mida.scale === 'petit') src = petit;
  const midaUnlocked = bm.mida.sawPetit && bm.mida.sawGran;
  const segLocked = midaUnlocked ? '' : ' bm-mida-btn--locked';
  const segDisabled = midaUnlocked ? '' : ' disabled';
  const btns =
    bm.phase === 'complete'
      ? ''
      : `<div class="bm-mida-btns">
      <button type="button" class="bm-mida-btn${bm.mida.scale === 'petit' ? ' bm-mida-btn--active' : ''}" data-action="bm-mida-petit">${bm.mida.sawPetit?'✓ ':''}PETIT</button>
      <button type="button" class="bm-mida-btn${!bm.mida.scale ? ' bm-mida-btn--active' : ''}" data-action="bm-mida-normal">NORMAL</button>
      <button type="button" class="bm-mida-btn${bm.mida.scale === 'gran' ? ' bm-mida-btn--active' : ''}" data-action="bm-mida-gran">${bm.mida.sawGran?'✓ ':''}GRAN</button>
      <button type="button" class="bm-mida-btn bm-mida-btn--next${segLocked}" data-action="bm-mida-seguent"${segDisabled}>SEGÜENT ›</button>
    </div>`;
  return `<div class="bm-stage-wrap"><div class="bm-stage" data-bm-stage data-bm-mode="mida">
    <div class="bm-stage-inner">
      ${bmStageImg(src, 'bm-stage-img')}
    </div>
    <div class="bm-glow${bm.mida.scale ? ' bm-stage--glow' : ''}" aria-hidden="true"></div>
  </div>${btns}</div>`;
}

function bmMidaCopy(sc) {
  const c = sc.copy || {};
  if (bm.phase === 'complete') return bmModeCompleteCopy();
  if (!bm.mida.sawGran && !bm.mida.sawPetit)
    return bm.poolIndex%2 ? 'FES QUE SIGUI GEGANT I DESPRÉS PETIT!' : 'FES QUE SIGUI PETIT I DESPRÉS GEGANT!';
  if (!bm.mida.sawGran) return strip(bm.mida.scale ? c.petit : c.normal) + ' ARA TOCA GRAN!';
  if (!bm.mida.sawPetit) return strip(bm.mida.scale ? c.gran : c.normal) + ' ARA TOCA PETIT!';
  if (bm.mida.scale === 'gran') return strip(c.gran || '');
  if (bm.mida.scale === 'petit') return strip(c.petit || '');
  if (bm.mida.restoreMsg) return strip(c.normal || 'ARA ÉS COM ABANS!');
  return strip(c.intro || "CANVIA'M DE MIDA!");
}

function bmMidaScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('PETITS I GEGANTS', '<p>ESCENA NO TROBADA</p>', '', '', 'torre', 'bm-scene');
  const copy = bmMidaCopy(sc);
  const cartela = copy ? bmCartelaStaticHtml(copy) : '';
  const cls = `bm-scene bm-scene--mida${bm.phase === 'complete' ? ' bm-scene--complete' : ''}`;
  const actions = bm.phase === 'complete' ? bmModeCompleteActions() : '';
  return f2Scene('PETITS I GEGANTS', bmMidaStageHtml(sc), cartela, actions, 'torre', cls);
}

function bmInrevesInvertExtraCls(sceneId, showInv) {
  if (!showInv || !BM_INREVES_ROT180_SCENES.has(sceneId)) return '';
  return ' bm-inreves-img--rot180';
}

function bmInrevesCopy(sc) {
  const c = sc.copy || {};
  if (bm.phase === 'complete') return bmModeCompleteCopy();
  if (bm.inreves.flipped) {
    const search = {
      'inreves-interior-habitacio':'ON ÉS EN ROSSET?',
      'inreves-cel-nuvols':'QUANTS DE NÚVOLS GROSSOS HI HA?',
      'inreves-jardi-gotes':'CAP ON VAN SES GOTES?',
      'inreves-interior-berenar':'ON SÓN ELS PLATS?'
    };
    return search[bm.sceneId] || strip(c.flipped);
  }
  if (bm.inreves.restoreMsg) return strip(c.restore || 'TOT TORNA A SER COM ABANS!');
  return strip(c.intro || '') + ' TOCA SA IMATGE!';
}

function bmInrevesStageHtml(sc) {
  const normal = bmAssetSrc(sc.assets?.normal);
  const invertit = bmAssetSrc(sc.assets?.invertit) || normal;
  const showInv = bm.inreves.flipped;
  const normalHidden = showInv ? ' bm-stage-img--off' : '';
  const invertHidden = showInv ? '' : ' bm-stage-img--off';
  const rotCls = bmInrevesInvertExtraCls(bm.sceneId, showInv);
  const glowCls = showInv ? ' bm-stage--glow' : '';
  const segLocked = bm.inreves.sawInvertit ? '' : ' bm-mida-btn--locked';
  const segDisabled = bm.inreves.sawInvertit ? '' : ' disabled';
  const btns =
    bm.phase === 'complete'
      ? ''
      : `<div class="bm-mida-btns bm-inreves-btns">
      <button type="button" class="bm-mida-btn${showInv ? ' bm-mida-btn--active' : ''}" data-action="bm-inreves-capgirem">CAPGIREM</button>
      <button type="button" class="bm-mida-btn${!showInv ? ' bm-mida-btn--active' : ''}" data-action="bm-inreves-normal">NORMAL</button>
      <button type="button" class="bm-mida-btn bm-mida-btn--next${segLocked}" data-action="bm-inreves-seguent"${segDisabled}>SEGÜENT ›</button>
    </div>`;
  return `<div class="bm-stage-wrap"><div class="bm-stage" data-bm-stage data-bm-mode="inreves">
    <div class="bm-stage-inner">
      ${bmStageImg(normal, 'bm-stage-img bm-inreves-img--normal', normalHidden)}
      ${bmStageImg(invertit, `bm-stage-img bm-inreves-img--invertit${rotCls}`, invertHidden)}
    </div>
    <div class="bm-glow${glowCls}" aria-hidden="true"></div>
  </div>${btns}</div>`;
}

function bmInrevesScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('EL MÓN A L\'INREVÉS', '<p>ESCENA NO TROBADA</p>', '', '', 'torre', 'bm-scene');
  const copy = bmInrevesCopy(sc);
  const cartela = copy
    ? `<div class="bm-cartela bm-cartela--slot" role="status"><span class="bm-cartela-text">${copy}</span></div>`
    : '';
  const cls = `bm-scene bm-scene--inreves${bm.phase === 'complete' ? ' bm-scene--complete' : ''}`;
  const actions = bm.phase === 'complete' ? bmModeCompleteActions() : '';
  return f2Scene('EL MÓN A L\'INREVÉS', bmInrevesStageHtml(sc), cartela, actions, 'torre', cls);
}

function bmDisbaratObjHtml(o, picked) {
  const on = picked.includes(o.id);
  const imgSrc = bmAssetSrc(o.img);
  const img = imgSrc
    ? `<img class="bm-disbarat-obj-img" src="${strip(imgSrc)}" alt="" decoding="async" draggable="false">`
    : '';
  return `<button type="button" class="bm-disbarat-obj${on ? ' bm-disbarat-pick--on' : ''}" aria-pressed="${on}" data-bm-disbarat="${strip(o.id)}" style="left:${o.x}%;top:${o.y}%;width:${o.w}%;height:${o.h}%" aria-label="${strip(o.label || o.id)}">${img}</button>`;
}

function bmDisbaratsStageHtml(sc) {
  const base = bmAssetSrc(sc.assets?.base);
  const result = bmAssetSrc(sc.assets?.resultat);
  const showResult = bm.phase === 'result' || bm.phase === 'complete';
  const picked = bm.disbarats.picked || [];
  const trio = [...sc.objects];
  const extra = bmPlayableScenes('disbarats')[(bm.poolIndex + 1) % 3].objects[0];
  trio.splice(bmRiddles[bm.sceneId]?.[1] ?? 2, 0, extra);
  const objs = trio.map((o,i) => bmDisbaratObjHtml({...o,x:8+i*30,y:31,w:24,h:38}, picked)).join('');
  const objLayer = showResult ? '' : `<div class="bm-disbarat-layer">${objs}</div>`;
  const baseImg = showResult ? '' : bmStageImg(base, 'bm-stage-img bm-stage-base');
  const resultImg = result
    ? bmStageImg(result, 'bm-stage-img bm-stage-img--result', showResult ? '' : ' bm-stage-img--off')
    : '';
  return `<div class="bm-stage-wrap"><div class="bm-stage${showResult ? ' bm-stage--react bm-stage--glow' : ''}" data-bm-stage data-bm-mode="disbarats">
    <div class="bm-stage-inner">
      ${baseImg}
      ${resultImg}
      ${objLayer}
    </div>
    <div class="bm-glow" aria-hidden="true"></div>
  </div></div>`;
}

function bmDisbaratsScene() {
  const sc = bmScene(bm.sceneId);
  if (!sc) return f2Scene('LA BOLA DELS DISBARATS', '<p>ESCENA NO TROBADA</p>', '', '', 'torre', 'bm-scene');
  const copy = bmDisbaratsCopy(sc);
  const stage = bmDisbaratsStageHtml(sc);
  const cartela = copy
    ? `<div class="bm-cartela bm-cartela--slot" role="status"><span class="bm-cartela-text">${copy}</span></div>`
    : '';
  const actions =
    bm.phase === 'complete'
      ? bmModeCompleteActions()
      : bm.phase === 'result'
        ? `<div class="bm-actions-row bm-actions-row--compact bm-disbarat-actions">${bmCompactReplay()}${bmCompactSeguent('bm-disbarats-seguent')}</div>`
        : '';
  const cls = `bm-scene bm-scene--disbarats${bm.phase === 'complete' ? ' bm-scene--complete' : ''}`;
  return f2Scene('LA BOLA DELS DISBARATS', stage, cartela, actions, 'torre', cls);
}

// Cobreix tota l'escena abans del primer fotograma, fins i tot sense xarxa.
function bmFogFill(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgb(140,120,200)');
  g.addColorStop(0.45, 'rgb(200,180,240)');
  g.addColorStop(1, 'rgb(90,70,140)');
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
  if (bm.phase !== 'fog') return;
  bm.phase = 'fading';
  const canvas = stage.querySelector('[data-bm-fog-canvas]');
  if (!canvas) {
    bm.phase = 'base';
    render();
    return;
  }
  const finish = () => {
    if (bm.phase !== 'fading' || !stage.isConnected) return;
    bm.phase = 'base';
    render();
  };
  canvas.classList.add('bm-fog-canvas--fade');
  canvas.addEventListener('transitionend', finish, { once: true });
  setTimeout(finish, 950);
}

function bmFogBind(stage, sc) {
  const canvas = stage.querySelector('[data-bm-fog-canvas]');
  if (!canvas || canvas.dataset.bmFogBound) return;
  canvas.dataset.bmFogBound = '1';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const meter = stage.querySelector('.bm-mist');
  const texture = new Image();
  const paintTexture = () => {
    if (!canvas.isConnected || !texture.naturalWidth) return;
    // Conserva l'alfa dels traços si la textura arriba després del primer toc.
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.drawImage(texture, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  };
  const resize = () => {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.style.background || canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      bmFogFill(ctx, w, h);
      canvas.style.removeProperty('background');
      paintTexture();
      bm.amaga.revealPct = 0;
      if (meter) meter.value = 0;
    }
  };
  resize();
  if (sc.assets?.boira) {
    texture.onload = paintTexture;
    texture.src = sc.assets.boira;
  }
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
    if (meter) meter.value = Math.min(100, 100*pct/threshold);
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

function bmAmagaPreload(sc) {
  if (!sc?.assets) return;
  ['base', 'resultat', 'boira'].forEach((k) => {
    const p = bmAssetSrc(sc.assets[k]);
    if (!p) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = p;
    if (typeof img.decode === 'function') img.decode().catch(() => {});
  });
}

function bmMidaPreload(sc) {
  if (!sc?.assets) return;
  ['base', 'gran', 'petit'].forEach((k) => {
    const p = bmAssetSrc(sc.assets[k]);
    if (!p) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = p;
    if (typeof img.decode === 'function') img.decode().catch(() => {});
  });
}

function bmInrevesPreload(sc) {
  if (!sc?.assets) return;
  ['normal', 'invertit'].forEach((k) => {
    const p = bmAssetSrc(sc.assets[k]);
    if (!p) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = p;
    if (typeof img.decode === 'function') img.decode().catch(() => {});
  });
}

function bmDisbaratsPreload(sc) {
  if (!sc) return;
  const paths = [];
  ['base', 'resultat'].forEach((k) => {
    const p = bmAssetSrc(sc.assets?.[k]);
    if (p) paths.push(p);
  });
  (sc.objects || []).forEach((o) => {
    const p = bmAssetSrc(o.img);
    if (p) paths.push(p);
  });
  paths.forEach((p) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = p;
    if (typeof img.decode === 'function') img.decode().catch(() => {});
  });
}

function bmBind() {
  if (state.place === 'bolaAmaga' && bm.sceneId) {
    const sc = bmScene(bm.sceneId);
    if (sc) bmAmagaPreload(sc);
  }
  if (state.place === 'bolaMida' && bm.sceneId) {
    const sc = bmScene(bm.sceneId);
    if (sc) bmMidaPreload(sc);
  }
  if (state.place === 'bolaInreves' && bm.phase === 'play') {
    const sc = bmScene(bm.sceneId);
    if (sc) bmInrevesPreload(sc);
    const stage = app.querySelector('[data-bm-mode="inreves"]');
    if (stage && !stage.onclick) {
      stage.style.cursor='pointer';
      stage.onclick=()=>action(bm.inreves.flipped?'bm-inreves-normal':'bm-inreves-capgirem');
      if (bm.inreves.sawInvertit && stage.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        stage.querySelector('.bm-stage-inner').animate([{transform:'rotate('+ (bm.inreves.flipped?-180:180) +'deg) scale(.5)'},{transform:'none'}],{duration:480,easing:'ease-out'});
    }
  }
  if (state.place === 'bolaDisbarats' && bm.phase !== 'complete') {
    const sc = bmScene(bm.sceneId);
    if (sc) bmDisbaratsPreload(sc);
  }
  if (state.place === 'bolaAmaga' && bm.phase === 'fog') {
    const stage = app.querySelector('[data-bm-stage]');
    const sc = bmScene(bm.sceneId);
    if (stage && sc) bmFogBind(stage, sc);
  }
  app.querySelectorAll('[data-bm-cartela]').forEach((el) => {
    if (el.dataset.bmCartelaBound) return;
    el.dataset.bmCartelaBound = '1';
    const run = () => {
      if (bm.mode === 'amaga') bmAmagaAdvance();
    };
    // Després de fregar la boira, el navegador pot ometre el clic sintetitzat.
    el.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) run();
    });
    el.addEventListener('click', run);
    el.addEventListener('keydown', (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        run();
      }
    });
  });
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
      if (!sc.pair.includes(id)) {
        bm.disbarats.retry = true;
        render();
        return;
      }
      let picked = [...bm.disbarats.picked];
      if (picked.includes(id)) {
        picked = picked.filter((x) => x !== id);
      } else if (picked.length >= 2) {
        picked = [id];
      } else {
        picked.push(id);
      }
      bm.disbarats.picked = picked;
      if (bmDisbaratsPairComplete(sc, picked)) {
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
    case 'bm-exit-hub':
      go('bolaMagicaHub');
      return;
    case 'bm-replay':
      bmReplayScene();
      return;
    case 'bm-another':
      bmAnotherScene();
      return;
    case 'bm-mida-normal':
      if (bm.mode !== 'mida' || bm.phase !== 'play') return;
      if (bm.mida.scale === 'petit' || bm.mida.scale === 'gran') bm.mida.restoreMsg = true;
      else bm.mida.restoreMsg = false;
      bm.mida.scale = null;
      bm.phase = 'play';
      render();
      return;
    case 'bm-mida-petit':
      bm.mida.restoreMsg = false;
      bm.mida.scale = 'petit';
      bm.mida.sawPetit = true;
      bm.phase = 'play';
      render();
      return;
    case 'bm-mida-gran':
      bm.mida.restoreMsg = false;
      bm.mida.scale = 'gran';
      bm.mida.sawGran = true;
      bm.phase = 'play';
      render();
      return;
    case 'bm-mida-seguent':
      if (bm.mode !== 'mida' || bm.phase !== 'play' || !(bm.mida.sawPetit && bm.mida.sawGran)) return;
      if (bmIsLastScene()) bmGoModeComplete();
      else bmAdvanceSceneOrComplete();
      return;
    case 'bm-inreves-capgirem':
      if (bm.mode !== 'inreves' || bm.phase !== 'play') return;
      bm.inreves.flipped = true;
      bm.inreves.sawInvertit = true;
      bm.inreves.restoreMsg = false;
      render();
      return;
    case 'bm-inreves-normal':
      if (bm.mode !== 'inreves' || bm.phase !== 'play') return;
      if (bm.inreves.flipped) bm.inreves.restoreMsg = true;
      bm.inreves.flipped = false;
      render();
      return;
    case 'bm-inreves-seguent':
      if (bm.mode !== 'inreves' || bm.phase !== 'play' || !bm.inreves.sawInvertit) return;
      bmInrevesNext();
      return;
    case 'bm-disbarats-seguent':
      if (bm.mode !== 'disbarats' || bm.phase !== 'result') return;
      bmDisbaratsNext();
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