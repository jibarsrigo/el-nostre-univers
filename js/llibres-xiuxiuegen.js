'use strict';
/* ELS LLIBRES QUE XIUXIUEGEN — llibres31 */
const LX_PEIX_PLOP_MS = 650;
const LX_PEIX_SWAP_MS = 250;
const LX_IMG = 'imagenes/llibres-xiuxiuegen/';
const LX_STORE_KEY = 'nostre-llibres-xiuxiuegen-v2';
const LX_PAR = 'xMidYMid meet';
const LX_VB_W = 2400;
const LX_VB_H = 1350;

/* Franxes verticals prestatge (2400×1350) — coords unificades amb img/svg meet */
const LX_SPINE_STRIPES = [
  ['blau', 'Llibre blau', [490, 230, 1015, 1040]],
  ['verd', 'Llibre verd', [1015, 230, 1510, 1040]],
  ['vermell', 'Llibre vermell', [1510, 230, 2120, 1040]],
];
const LX_PAN = [1630, 780, 2340, 1250];
const LX_LEAF = [1320, 100, 2340, 710];
const LX_BUBBLE = [1150, 100, 2030, 900];
/* Pedreta amagada — hit pedra blava + gris (art ~1024×576 → viewBox 2400×1350) */
const LX_PEDRETA_HIT = [1598, 923, 1804, 1031];
const LX_IDLE_HINT_MIN_MS = 10000;
const LX_IDLE_HINT_MAX_MS = 12000;
const LX_OBSERVE_MIN_MS = 3000;
const LX_TAP_DEBOUNCE_MS = 380;
const LX_SHELF_MEMORY_POS = {
  engrunes: { x: 1588, y: 928, w: 168, h: 150 },
  fulla: { x: 1290, y: 930, w: 118, h: 128 },
  aigua: { x: 998, y: 930, w: 118, h: 128 },
};
const LX_ONOMAT_MIN_MS = 3000;
const LX_VIEW_DIALOGUE = {
  'drac-abans': {
    phases: [{ line: 'AI, AI...' }, { line: "ACOSTA'M EL PA!", play: true }],
  },
  'drac-pa': { line: 'A...' },
  'drac-estornut': { line: 'ATXIM!' },
  'drac-despres': {
    phases: [{ line: 'HA, HA, HA!' }, { line: 'HE TORRAT EL PA AMB EL NAS!' }],
  },
  'drac-farina-amagada': {
    phases: [{ line: 'ON ÉS LA FARINA?' }, { line: "M'AJUDES A CERCAR-LA?", play: true }],
  },
  'drac-farina-descoberta': { line: 'ERA DARRERE MEU!' },
  'drac-farina-sorpresa': { line: 'ESTIC BEN ENFARINAT!' },
  verd: {
    phases: [{ line: 'TENC FRED!' }, { line: 'ON ÉS LA MEVA MANTA?', play: true }],
  },
  'verd-fulla': { line: 'JA VE LA FULLA!' },
  'verd-nit': {
    phases: [{ line: 'MMM...' }, { line: 'BONA NIT!' }],
  },
  'verd-foradada': {
    phases: [
      { line: "QUI S'HA MENJAT LA FULLA?" },
      { line: 'PITJA DAMUNT LA FULLA!', play: true },
    ],
  },
  'verd-eruga': { line: 'UNA ERUGA!' },
  'verd-eruga-amics': {
    phases: [{ line: 'SOM AMICS!' }, { line: 'PODEM COMPARTIR!' }],
  },
  peix: {
    phases: [{ line: 'OH! LA MEVA PEDRETA!' }, { line: 'PITJA LA BOMBOLLA!', play: true }],
  },
  'peix-plop': { line: 'PLOP!' },
  'peix-pedreta': {
    phases: [{ line: 'JA LA TENC!' }, { line: 'MOLTES GRÀCIES!' }],
  },
  'peix-pedreta-amagada': {
    phases: [
      { line: 'ON ÉS LA PEDRETA BLAVA?' },
      { line: "M'AJUDES A TROBAR-LA?", play: true },
    ],
  },
  'peix-pedreta-descoberta': { line: 'JA LA VEIG!' },
  'peix-pedreta-aqui': {
    phases: [{ line: 'AQUÍ ESTÀ!' }, { line: 'GRÀCIES PER AJUDAR-ME!' }],
  },
};
const LX_VIEW_TAP_NEXT = {
  'peix-plop': 'peix-pedreta',
  'peix-pedreta-descoberta': 'peix-pedreta-aqui',
  'drac-pa': 'drac-estornut',
  'drac-estornut': 'drac-despres',
  'drac-farina-descoberta': 'drac-farina-sorpresa',
  'verd-fulla': 'verd-nit',
  'verd-eruga': 'verd-eruga-amics',
};

const LX_IMG_SHELF = 'prestatge-tres-llibres';
const LX_IMG_SHELF_ENGRUNES = 'prestatge-engrunes';
const LX_IMG_SHELF_FULLA = 'prestatge-fulla';
const LX_IMG_SHELF_AIGUA = 'prestatge-cercle-aigua';
const LX_IMG_SHELF_BUBBLE = 'prestatge-bombolla';
const LX_IMG_SHELF_LEAF_FLY = 'prestatge-fulla-voladora';
const LX_IMG_SHELF_SMOKE = 'prestatge-fum-drac';

function lxVbPct(x, y) {
  return { left: (x / LX_VB_W) * 100, top: (y / LX_VB_H) * 100 };
}
/** Naixement al eix del llom de cada franja del prestatge (viewBox 2400×1350). */
function lxSpineBirthPct(spineId) {
  const row = LX_SPINE_STRIPES.find((s) => s[0] === spineId);
  if (!row) return lxVbPct(0, 0);
  const [x1, y1, x2, y2] = row[2];
  const cx = (x1 + x2) / 2;
  const cy = y1 + (y2 - y1) * 0.14;
  return lxVbPct(cx, cy);
}
/** Origen del fum drac (xemeneia del dibuix, viewBox 2400×1350). */
const LX_SHELF_SMOKE_BIRTH_VB = [1760, 520];
function lxShelfSmokeBirthPct() {
  return lxVbPct(LX_SHELF_SMOKE_BIRTH_VB[0], LX_SHELF_SMOKE_BIRTH_VB[1]);
}
const LX_SHELF_LIFE_TYPES = ['blau', 'verd', 'vermell'];
const LX_SHELF_LIFE_BLUE_MAX = 3;
const LX_SHELF_LIFE_LEAF_MAX = 2;
const LX_SHELF_LIFE_SMOKE_MAX = 2;
const LX_SHELF_LIFE_HOOKS = {
  blau: { asset: LX_IMG_SHELF_BUBBLE, active: true },
  verd: { asset: LX_IMG_SHELF_LEAF_FLY, active: true },
  vermell: { asset: LX_IMG_SHELF_SMOKE, active: true },
};
const LX_IMG_PEIX = 'peix-bombolla-abans';
const LX_IMG_PEIX_PLOP = 'peix-bombolla-plop';
const LX_IMG_PEIX_PEDRETA = 'peix-pedreta-retrobada';
const LX_IMG_PEIX_AMAGADA = 'peix-pedreta-amagada';
const LX_IMG_PEIX_DESCOBERTA = 'peix-pedreta-descoberta';
const LX_PEIX_DESCOBERTA_MS = 1200;
const LX_BLUE_ADV = {
  bubble: { open: 'peix', replay: 'lx-peix-replay' },
  pedreta: { open: 'peix-pedreta-amagada', replay: 'lx-peix-pedreta-replay' },
};
const LX_IMG_ERIC = 'eric-hoja-abans';
const LX_IMG_ERIC_FULLA = 'eric-fulla-intermedia';
const LX_IMG_ERIC_NIT = 'eric-bona-nit-despres';
const LX_IMG_ERIC_FORADADA = 'eric-fulla-foradada';
const LX_IMG_ERIC_ERUGA = 'eric-eruga-descoberta';
const LX_IMG_ERIC_AMICS = 'eric-eruga-amics';
const LX_ERIC_ERUGA_HIT = [70, 530, 1180, 1240];
const LX_ERIC_SWAP_MS = 250;
const LX_GREEN_ADV = {
  manta: { open: 'verd', replay: 'lx-eric-replay' },
  eruga: { open: 'verd-foradada', replay: 'lx-eric-eruga-replay' },
};
const LX_IMG_DRAC1 = 'drac-esmorzar-abans';
const LX_IMG_DRAC_PA = 'drac-pa-intermedi';
const LX_IMG_DRAC2 = 'drac-esternut';
const LX_IMG_DRAC3 = 'drac-torrada-després';
const LX_IMG_DRAC_FARINA_AMAGADA = 'drac-farina-amagada';
const LX_IMG_DRAC_FARINA_DESCOBERTA = 'drac-farina-descoberta';
const LX_IMG_DRAC_FARINA_SORPRESA = 'drac-farina-sorpresa';
const LX_FARINA_HIT = [0, 543, 1514, 1350];
const LX_DRAC_FARINA_SWAP_MS = 250;
const LX_DRAC_FARINA_HOLD_MS = 1400;
const LX_DRAC_PA_MS = 800;
const LX_DRAC_SWAP_MS = 200;
const LX_DRAC_SNEEZE_MS = 1400;
const LX_RED_FARINA_READY = true;
const LX_RED_ADV = {
  torrada: { open: 'drac-abans', replay: 'lx-drac-replay' },
  farina: { open: 'drac-farina-amagada', replay: 'lx-drac-farina-replay' },
};

const LX_PRELOAD = [
  LX_IMG_SHELF,
  LX_IMG_PEIX,
  LX_IMG_PEIX_PLOP,
  LX_IMG_PEIX_PEDRETA,
  LX_IMG_PEIX_AMAGADA,
  LX_IMG_PEIX_DESCOBERTA,
  LX_IMG_ERIC,
  LX_IMG_ERIC_FULLA,
  LX_IMG_ERIC_NIT,
  LX_IMG_ERIC_FORADADA,
  LX_IMG_ERIC_ERUGA,
  LX_IMG_ERIC_AMICS,
  LX_IMG_DRAC1,
  LX_IMG_DRAC_PA,
  LX_IMG_DRAC2,
  LX_IMG_DRAC3,
  LX_IMG_DRAC_FARINA_AMAGADA,
  LX_IMG_DRAC_FARINA_DESCOBERTA,
  LX_IMG_DRAC_FARINA_SORPRESA,
];

function lxDebugOn() {
  try {
    return new URLSearchParams(location.search).get('lxDebug') === '1';
  } catch (_) {
    return false;
  }
}

function lxNormalizeStore(stored) {
  const s = stored && typeof stored === 'object' ? { ...stored } : {};
  if (s.peixComplete && !s.peixBubbleComplete && !s.peixPedretaComplete) {
    s.peixBubbleComplete = true;
    if (!s.peixBlueNext) s.peixBlueNext = 'pedreta';
  }
  if (s.ericComplete && !s.ericMantaComplete && !s.ericErugaComplete) {
    s.ericMantaComplete = true;
    if (!s.ericGreenNext) s.ericGreenNext = 'eruga';
  }
  if (s.dracComplete && !s.dracTorradaComplete && !s.dracFarinaComplete) {
    s.dracTorradaComplete = true;
    if (!s.dracRedNext) s.dracRedNext = 'farina';
  }
  return s;
}

function lxLoadStore() {
  try {
    const raw = localStorage.getItem(LX_STORE_KEY);
    return lxNormalizeStore(raw ? JSON.parse(raw) : {});
  } catch (_) {
    return {};
  }
}

function lxSaveStore(patch) {
  const next = { ...lxLoadStore(), ...patch };
  try {
    localStorage.setItem(LX_STORE_KEY, JSON.stringify(next));
  } catch (_) {}
  return next;
}

function lxResetVisit() {
  f2.lxVisit = {
    dracTorrada: false,
    dracFarina: false,
    peixBubble: false,
    peixPedreta: false,
    ericManta: false,
    ericEruga: false,
    sixCelebrated: false,
  };
}

function lxVisitEnsure() {
  if (!f2.lxVisit) lxResetVisit();
  return f2.lxVisit;
}

function lxVisitDoneCount() {
  const v = lxVisitEnsure();
  return [
    v.dracTorrada,
    v.dracFarina,
    v.peixBubble,
    v.peixPedreta,
    v.ericManta,
    v.ericEruga,
  ].filter(Boolean).length;
}

function lxEnsure() {
  const stored = lxLoadStore();
  if (!f2.lx) {
    f2.lx = {
      view: 'shelf',
      transition: '',
      introPending: true,
      introDone: false,
      seqLock: false,
      hintTarget: null,
      dialogueState: 'reading',
      captionPhase: 0,
      captionHint: false,
      observeReadyAt: 0,
      lastTapAt: 0,
      debug: lxDebugOn(),
      dracComplete: !!stored.dracComplete,
      ericComplete: !!stored.ericComplete,
      peixComplete: !!stored.peixComplete,
    };
  }
  f2.lx.debug = lxDebugOn();
  const st = lxLoadStore();
  f2.lx.dracComplete = !!(st.dracTorradaComplete || st.dracFarinaComplete || st.dracComplete);
  f2.lx.ericComplete = !!(st.ericMantaComplete || st.ericErugaComplete || st.ericComplete);
  f2.lx.peixComplete = !!(st.peixBubbleComplete || st.peixPedretaComplete || st.peixComplete);
  return f2.lx;
}

function lxArtFlags() {
  if (!f2.lxArt) {
    f2.lxArt = {
      plop: false,
      pedreta: false,
      engrunes: false,
      fulla: false,
      aigua: false,
      farinaAmagada: false,
      farinaDescoberta: false,
      farinaSorpresa: false,
    };
  }
  return f2.lxArt;
}

function lxProbeOptionalArt(name, key) {
  const flags = lxArtFlags();
  if (flags[key] === true) return;
  const img = new Image();
  img.onload = () => {
    flags[key] = true;
  };
  img.onerror = () => {
    flags[key] = false;
  };
  img.src = lxImg(name);
}

function lxPeixStageImg(view) {
  if (view === 'peix') return LX_IMG_PEIX;
  if (view === 'peix-plop') return LX_IMG_PEIX_PLOP;
  if (view === 'peix-pedreta') return LX_IMG_PEIX_PEDRETA;
  return LX_IMG_PEIX;
}

function lxImg(name) {
  return `${LX_IMG}${name}.webp`;
}

function lxClearTimers() {
  if (f2.lxIntroTimer) {
    clearTimeout(f2.lxIntroTimer);
    f2.lxIntroTimer = 0;
  }
  if (f2.lxSneezeTimer) {
    clearTimeout(f2.lxSneezeTimer);
    f2.lxSneezeTimer = 0;
  }
  if (f2.lxDracPaTimer) {
    clearTimeout(f2.lxDracPaTimer);
    f2.lxDracPaTimer = 0;
  }
  if (f2.lxHintTimer) {
    clearTimeout(f2.lxHintTimer);
    f2.lxHintTimer = 0;
  }
  if (f2.lxTransitionTimer) {
    clearTimeout(f2.lxTransitionTimer);
    f2.lxTransitionTimer = 0;
  }
  if (f2.lxPeixTimer) {
    clearTimeout(f2.lxPeixTimer);
    f2.lxPeixTimer = 0;
  }
  if (f2.lxPeixPedretaTimer) {
    clearTimeout(f2.lxPeixPedretaTimer);
    f2.lxPeixPedretaTimer = 0;
  }
  if (f2.lxEricTimer) {
    clearTimeout(f2.lxEricTimer);
    f2.lxEricTimer = 0;
  }
  if (f2.lxEricErugaTimer) {
    clearTimeout(f2.lxEricErugaTimer);
    f2.lxEricErugaTimer = 0;
  }
  if (f2.lxDracFarinaTimer) {
    clearTimeout(f2.lxDracFarinaTimer);
    f2.lxDracFarinaTimer = 0;
  }
  if (f2.lxCaptionPhaseTimer) {
    clearTimeout(f2.lxCaptionPhaseTimer);
    f2.lxCaptionPhaseTimer = 0;
  }
  if (f2.lxObserveTimer) {
    clearTimeout(f2.lxObserveTimer);
    f2.lxObserveTimer = 0;
  }
  if (f2.lxOnomatTimer) {
    clearTimeout(f2.lxOnomatTimer);
    f2.lxOnomatTimer = 0;
  }
  lxShelfLifeStop();
  const lx = f2.lx;
  if (lx) lx.seqLock = false;
}

function lxRand(min, max) {
  return min + Math.random() * (max - min);
}

function lxHoldMs(ms, view) {
  return lxObserveScene(view) ? Math.max(ms, LX_OBSERVE_MIN_MS) : ms;
}

function lxScheduleSilentViewAdvance(view) {
  if (f2.lxDracFarinaTimer) {
    clearTimeout(f2.lxDracFarinaTimer);
    f2.lxDracFarinaTimer = 0;
  }
  const next = LX_VIEW_TAP_NEXT[view];
  const entry = LX_VIEW_DIALOGUE[view];
  if (!entry?.silent || !next) return;
  let hold = 0;
  if (view === 'drac-farina-descoberta') hold = lxHoldMs(LX_DRAC_FARINA_HOLD_MS, view);
  const go = () => {
    f2.lxDracFarinaTimer = 0;
    if (!f2.lx || f2.lx.view !== view || f2.lx.seqLock) return;
    lxAdvanceViewTap(next);
  };
  if (hold <= 0) {
    go();
    return;
  }
  f2.lxDracFarinaTimer = setTimeout(go, hold);
}

function lxShelfLifeCanRun() {
  const lx = f2.lx;
  let hidden = false;
  try {
    hidden = document.hidden;
  } catch (_) {}
  return (
    state.place === 'attic' &&
    lx?.view === 'shelf' &&
    !lxReducedMotion() &&
    !hidden &&
    !f2.lxShelfLifePaused
  );
}

function lxShelfLifeLayer() {
  return app.querySelector('.lx-stage--shelf .lx-shelf-life');
}

function lxShelfLifeActiveCount(sel) {
  const layer = lxShelfLifeLayer();
  return layer ? layer.querySelectorAll(sel).length : 0;
}

function lxShelfLifeAnyActive() {
  return lxShelfLifeActiveCount('.lx-shelf-life-fx') > 0;
}

function lxShelfLifeStop() {
  if (f2.lxShelfLifeTimer) {
    clearTimeout(f2.lxShelfLifeTimer);
    f2.lxShelfLifeTimer = 0;
  }
  if (f2.lxShelfLifeBurstTimer) {
    clearTimeout(f2.lxShelfLifeBurstTimer);
    f2.lxShelfLifeBurstTimer = 0;
  }
  f2.lxShelfLifeOn = false;
  f2.lxShelfLifePaused = false;
  const layer = lxShelfLifeLayer();
  if (layer) layer.replaceChildren();
}

function lxShelfLifePause() {
  if (!f2.lxShelfLifeOn) return;
  if (f2.lxShelfLifeTimer) {
    clearTimeout(f2.lxShelfLifeTimer);
    f2.lxShelfLifeTimer = 0;
  }
  if (f2.lxShelfLifeBurstTimer) {
    clearTimeout(f2.lxShelfLifeBurstTimer);
    f2.lxShelfLifeBurstTimer = 0;
  }
  f2.lxShelfLifePaused = true;
}

function lxShelfLifeResume() {
  if (!f2.lxShelfLifeOn || !f2.lxShelfLifePaused) return;
  f2.lxShelfLifePaused = false;
  if (!lxShelfLifeCanRun()) return;
  if (!f2.lxShelfLifeTimer) lxShelfLifeTick();
}

function lxShelfLifeBindVisibility() {
  if (f2.lxShelfLifeVisBound) return;
  f2.lxShelfLifeVisBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lxShelfLifePause();
    else lxShelfLifeResume();
  });
}

function lxShelfLifeSpawnBlau() {
  if (!lxShelfLifeCanRun()) return false;
  if (!LX_SHELF_LIFE_HOOKS.blau.active) return false;
  if (lxShelfLifeActiveCount('.lx-shelf-life-bubble--blau') >= LX_SHELF_LIFE_BLUE_MAX) return false;
  const layer = lxShelfLifeLayer();
  if (!layer) return false;
  const birth = lxSpineBirthPct('blau');
  const birthX = birth.left + lxRand(-1.2, 1.2);
  const birthY = birth.top + lxRand(-0.6, 0.6);
  const sizePct = lxRand(4.8, 7.2);
  const risePct = lxRand(12, 16);
  const driftPct = lxRand(-2.5, 2.5);
  const dur = lxRand(2.5, 3.5);
  const op0 = lxRand(0.7, 0.9);
  const scaleEnd = lxRand(1.15, 1.35);
  const img = document.createElement('img');
  img.className = 'lx-shelf-life-bubble lx-shelf-life-bubble--blau lx-shelf-life-fx';
  img.src = lxImg(LX_IMG_SHELF_BUBBLE);
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  img.style.left = `${birthX}%`;
  img.style.top = `${birthY}%`;
  img.style.width = `${sizePct}%`;
  img.style.setProperty('--lx-b-op0', String(op0));
  img.style.setProperty('--lx-b-dx', `${driftPct}%`);
  img.style.setProperty('--lx-b-dy', `-${risePct}%`);
  img.style.setProperty('--lx-b-s0', '0.92');
  img.style.setProperty('--lx-b-s1', String(scaleEnd));
  img.style.setProperty('--lx-b-dur', `${dur}s`);
  img.addEventListener(
    'animationend',
    () => {
      img.remove();
    },
    { once: true }
  );
  layer.appendChild(img);
  return true;
}

function lxShelfLifeSpawnVerd() {
  if (!lxShelfLifeCanRun()) return false;
  if (!LX_SHELF_LIFE_HOOKS.verd.active) return false;
  if (lxShelfLifeActiveCount('.lx-shelf-life-leaf--verd') >= LX_SHELF_LIFE_LEAF_MAX) return false;
  const layer = lxShelfLifeLayer();
  if (!layer) return false;
  const birth = lxSpineBirthPct('verd');
  const birthX = birth.left + lxRand(-1, 1);
  const birthY = birth.top + lxRand(-0.5, 0.5);
  const sizePct = lxRand(5.2, 7.8);
  const dur = lxRand(4, 5);
  const drift = lxRand(5, 8) * (Math.random() < 0.5 ? -1 : 1);
  const op0 = lxRand(0.78, 0.92);
  const rise = lxRand(3.5, 5);
  const img = document.createElement('img');
  img.className = 'lx-shelf-life-leaf lx-shelf-life-leaf--verd lx-shelf-life-fx';
  img.src = lxImg(LX_IMG_SHELF_LEAF_FLY);
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  img.style.left = `${birthX}%`;
  img.style.top = `${birthY}%`;
  img.style.width = `${sizePct}%`;
  img.style.setProperty('--lx-l-op0', String(op0));
  img.style.setProperty('--lx-l-dur', `${dur}s`);
  img.style.setProperty('--lx-l-up', `-${rise}%`);
  img.style.setProperty('--lx-l-dx1', `${drift * 0.25}%`);
  img.style.setProperty('--lx-l-dx2', `${drift * 0.55}%`);
  img.style.setProperty('--lx-l-dx3', `${drift * 0.82}%`);
  img.style.setProperty('--lx-l-dx4', `${drift}%`);
  img.style.setProperty('--lx-l-r1', `${lxRand(6, 14)}deg`);
  img.style.setProperty('--lx-l-r2', `${lxRand(-16, -6)}deg`);
  img.style.setProperty('--lx-l-r3', `${lxRand(10, 22)}deg`);
  img.style.setProperty('--lx-l-r4', `${lxRand(22, 38)}deg`);
  img.addEventListener(
    'animationend',
    () => {
      img.remove();
    },
    { once: true }
  );
  layer.appendChild(img);
  return true;
}

function lxShelfLifeSpawnVermell() {
  if (!lxShelfLifeCanRun()) return false;
  if (!LX_SHELF_LIFE_HOOKS.vermell.active) return false;
  if (lxShelfLifeActiveCount('.lx-shelf-life-smoke--vermell') >= LX_SHELF_LIFE_SMOKE_MAX)
    return false;
  const layer = lxShelfLifeLayer();
  if (!layer) return false;
  const birth = lxShelfSmokeBirthPct();
  const birthX = birth.left + lxRand(-0.9, 0.9);
  const birthY = birth.top + lxRand(-0.5, 0.5);
  const w0 = lxRand(4.2, 5.2);
  const w1 = lxRand(9.5, 11.5);
  const rise = lxRand(10, 14);
  const drift = lxRand(-1.8, 1.8);
  const dur = lxRand(3.5, 4.5);
  const peak = lxRand(0.72, 0.88);
  const grow = w1 / w0;
  const img = document.createElement('img');
  img.className = 'lx-shelf-life-smoke lx-shelf-life-smoke--vermell lx-shelf-life-fx';
  img.src = lxImg(LX_IMG_SHELF_SMOKE);
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  img.style.left = `${birthX}%`;
  img.style.top = `${birthY}%`;
  img.style.width = `${w0}%`;
  img.style.setProperty('--lx-s-dur', `${dur}s`);
  img.style.setProperty('--lx-s-peak', String(peak));
  img.style.setProperty('--lx-s-dy', `${rise}%`);
  img.style.setProperty('--lx-s-dx', `${drift}%`);
  img.style.setProperty('--lx-s-grow', String(grow));
  img.addEventListener(
    'animationend',
    () => {
      img.remove();
    },
    { once: true }
  );
  layer.appendChild(img);
  return true;
}

function lxShelfLifeTick() {
  f2.lxShelfLifeTimer = 0;
  if (!lxShelfLifeCanRun()) {
    lxShelfLifeStop();
    return;
  }
  lxShelfLifeSpawnBlau();
  lxShelfLifeSpawnVerd();
  lxShelfLifeSpawnVermell();
  if (Math.random() < 0.45) lxShelfLifeSpawnBlau();
  f2.lxShelfLifeTimer = setTimeout(lxShelfLifeTick, lxRand(1200, 2000));
}

function lxShelfLifeStart() {
  if (f2.lxShelfLifeOn || !lxShelfLifeCanRun()) return;
  f2.lxShelfLifeOn = true;
  f2.lxShelfLifePaused = false;
  lxShelfLifeTick();
}

function lxShelfLifeSync() {
  if (!lxShelfLifeCanRun()) {
    if (f2.lxShelfLifeOn) lxShelfLifeStop();
    return;
  }
  lxShelfLifeStart();
}

function lxImgCacheEnsure() {
  if (!f2.lxImgCache) f2.lxImgCache = {};
  return f2.lxImgCache;
}

function lxPreloadFile(name) {
  const cache = lxImgCacheEnsure();
  const url = lxImg(name);
  if (cache[url]?.loaded) return Promise.resolve();
  if (cache[url]?.promise) return cache[url].promise;
  cache[url] = cache[url] || {};
  cache[url].promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      cache[url].loaded = true;
      resolve();
    };
    img.onerror = () => resolve();
    img.src = url;
  });
  return cache[url].promise;
}

function lxPreloadNames(names) {
  return Promise.all(names.map((n) => lxPreloadFile(n)));
}

function lxViewImgFile(view) {
  switch (view) {
    case 'peix':
      return LX_IMG_PEIX;
    case 'peix-plop':
      return LX_IMG_PEIX_PLOP;
    case 'peix-pedreta':
    case 'peix-pedreta-aqui':
      return LX_IMG_PEIX_PEDRETA;
    case 'peix-pedreta-amagada':
      return LX_IMG_PEIX_AMAGADA;
    case 'peix-pedreta-descoberta':
      return LX_IMG_PEIX_DESCOBERTA;
    case 'verd':
      return LX_IMG_ERIC;
    case 'verd-fulla':
      return LX_IMG_ERIC_FULLA;
    case 'verd-nit':
      return LX_IMG_ERIC_NIT;
    case 'verd-foradada':
      return LX_IMG_ERIC_FORADADA;
    case 'verd-eruga':
      return LX_IMG_ERIC_ERUGA;
    case 'verd-eruga-amics':
      return LX_IMG_ERIC_AMICS;
    case 'drac-abans':
      return LX_IMG_DRAC1;
    case 'drac-pa':
      return LX_IMG_DRAC_PA;
    case 'drac-estornut':
      return LX_IMG_DRAC2;
    case 'drac-despres':
      return LX_IMG_DRAC3;
    case 'drac-farina-amagada':
      return LX_IMG_DRAC_FARINA_AMAGADA;
    case 'drac-farina-descoberta':
      return LX_IMG_DRAC_FARINA_DESCOBERTA;
    case 'drac-farina-sorpresa':
      return LX_IMG_DRAC_FARINA_SORPRESA;
    case 'shelf':
      return LX_IMG_SHELF;
    default:
      return LX_IMG_SHELF;
  }
}

function lxAdventurePreloadList(spine) {
  if (spine === 'vermell') {
    return [
      LX_IMG_DRAC1,
      LX_IMG_DRAC_PA,
      LX_IMG_DRAC2,
      LX_IMG_DRAC3,
      LX_IMG_DRAC_FARINA_AMAGADA,
      LX_IMG_DRAC_FARINA_DESCOBERTA,
      LX_IMG_DRAC_FARINA_SORPRESA,
    ];
  }
  if (spine === 'verd') {
    return [
      LX_IMG_ERIC,
      LX_IMG_ERIC_FULLA,
      LX_IMG_ERIC_NIT,
      LX_IMG_ERIC_FORADADA,
      LX_IMG_ERIC_ERUGA,
      LX_IMG_ERIC_AMICS,
    ];
  }
  return [
    LX_IMG_PEIX,
    LX_IMG_PEIX_PLOP,
    LX_IMG_PEIX_PEDRETA,
    LX_IMG_PEIX_AMAGADA,
    LX_IMG_PEIX_DESCOBERTA,
  ];
}

function lxEricView(view) {
  return typeof view === 'string' && view.startsWith('verd');
}

function lxDialoguePhaseAt(view, phaseIdx) {
  const entry = LX_VIEW_DIALOGUE[view];
  if (!entry) return null;
  const phases = entry.phases;
  if (phases?.length) {
    const i = Math.max(0, Math.min(phaseIdx, phases.length - 1));
    return phases[i];
  }
  return entry;
}

function lxDialoguePlayPhase(view, phaseIdx) {
  return !!lxDialoguePhaseAt(view, phaseIdx)?.play;
}

function lxAdventureMarkComplete(view) {
  if (view === 'verd-nit') {
    f2.lx.greenAdventure = 'manta';
    f2.lx.ericComplete = true;
    lxSaveStore({
      ericMantaComplete: true,
      ericComplete: true,
      ericGreenNext: 'eruga',
    });
    lxVisitEnsure().ericManta = true;
    lxCheckSixCelebration();
    return;
  }
  if (view === 'verd-eruga-amics') {
    f2.lx.greenAdventure = 'eruga';
    f2.lx.ericComplete = true;
    lxSaveStore({
      ericErugaComplete: true,
      ericComplete: true,
      ericGreenNext: 'manta',
    });
    lxVisitEnsure().ericEruga = true;
    lxCheckSixCelebration();
    return;
  }
  if (view === 'peix-pedreta') {
    f2.lx.blueAdventure = 'bubble';
    f2.lx.peixComplete = true;
    lxSaveStore({
      peixBubbleComplete: true,
      peixComplete: true,
      peixBlueNext: 'pedreta',
    });
    lxVisitEnsure().peixBubble = true;
    lxCheckSixCelebration();
    return;
  }
  if (view === 'peix-pedreta-aqui') {
    f2.lx.blueAdventure = 'pedreta';
    f2.lx.peixComplete = true;
    lxSaveStore({
      peixPedretaComplete: true,
      peixComplete: true,
      peixBlueNext: 'bubble',
    });
    lxVisitEnsure().peixPedreta = true;
    lxCheckSixCelebration();
    return;
  }
  if (view === 'drac-despres') {
    f2.lx.redAdventure = 'torrada';
    f2.lx.dracComplete = true;
    lxSaveStore({
      dracTorradaComplete: true,
      dracComplete: true,
      dracRedNext: 'farina',
    });
    lxVisitEnsure().dracTorrada = true;
    lxCheckSixCelebration();
    return;
  }
  if (view === 'drac-farina-sorpresa') {
    f2.lx.redAdventure = 'farina';
    f2.lx.dracComplete = true;
    lxSaveStore({
      dracFarinaComplete: true,
      dracComplete: true,
      dracRedNext: 'torrada',
    });
    lxVisitEnsure().dracFarina = true;
    lxCheckSixCelebration();
  }
}

function lxSwapMs() {
  return lxReducedMotion() ? 0 : LX_ERIC_SWAP_MS;
}

function lxAdvanceViewTap(nextView) {
  lxTransitionTo(nextView, 'lx-transition--swap-img', lxSwapMs());
}

function lxPreloadArt() {
  if (f2.lxPreloaded) return;
  f2.lxPreloaded = true;
  lxProbeOptionalArt(LX_IMG_PEIX_PLOP, 'plop');
  lxProbeOptionalArt(LX_IMG_PEIX_PEDRETA, 'pedreta');
  lxProbeOptionalArt(LX_IMG_PEIX_AMAGADA, 'pedretaAmagada');
  lxProbeOptionalArt(LX_IMG_PEIX_DESCOBERTA, 'pedretaDescoberta');
  lxProbeOptionalArt(LX_IMG_ERIC_FORADADA, 'ericForadada');
  lxProbeOptionalArt(LX_IMG_ERIC_ERUGA, 'ericEruga');
  lxProbeOptionalArt(LX_IMG_ERIC_AMICS, 'ericAmics');
  lxProbeOptionalArt(LX_IMG_DRAC_FARINA_AMAGADA, 'farinaAmagada');
  lxProbeOptionalArt(LX_IMG_DRAC_FARINA_DESCOBERTA, 'farinaDescoberta');
  lxProbeOptionalArt(LX_IMG_DRAC_FARINA_SORPRESA, 'farinaSorpresa');
  lxProbeOptionalArt(LX_IMG_SHELF_ENGRUNES, 'engrunes');
  lxProbeOptionalArt(LX_IMG_SHELF_FULLA, 'fulla');
  lxProbeOptionalArt(LX_IMG_SHELF_AIGUA, 'aigua');
  lxProbeOptionalArt(LX_IMG_SHELF_BUBBLE, 'bubble');
  lxProbeOptionalArt(LX_IMG_SHELF_LEAF_FLY, 'leafFly');
  lxProbeOptionalArt(LX_IMG_SHELF_SMOKE, 'smoke');
  [LX_IMG_SHELF_BUBBLE, LX_IMG_SHELF_LEAF_FLY, LX_IMG_SHELF_SMOKE].forEach((name) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = lxImg(name);
  });
  lxPreloadNames(LX_PRELOAD);
}

const LX_HIT_VIS = ' fill="transparent" stroke="none" stroke-width="0"';

function lxHitDebugLabel(x1, y1, x2, y2, label) {
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  return `<text class="lx-hit-label" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" aria-hidden="true">${strip(label)}</text>`;
}

function lxSpineDebugLabels() {
  if (!lxEnsure().debug) return '';
  return LX_SPINE_STRIPES.map(([, label, rect]) =>
    lxHitDebugLabel(rect[0], rect[1], rect[2], rect[3], label)
  ).join('');
}

function lxDebugExtraHits() {
  if (!lxEnsure().debug) return '';
  const parts = [];
  const add = (spec, attr, val) => {
    const [, label, x1, y1, x2, y2] = spec;
    parts.push(lxHitDebugLabel(x1, y1, x2, y2, label));
    parts.push(
      `<rect class="lx-hit lx-hit--debug-extra" data-${attr}="${val}" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="rgba(255,220,120,.28)" stroke="rgba(255,240,200,.9)" stroke-width="2" pointer-events="none"></rect>`
    );
  };
  add(['pa', 'El pa', ...LX_PAN], 'lx-pan', '1');
  add(['fulla', 'La fulla', ...LX_LEAF], 'lx-leaf', '1');
  add(['bombolla', 'La bombolla', ...LX_BUBBLE], 'lx-bubble', '1');
  add(['pedreta', 'La pedreta blava', ...LX_PEDRETA_HIT], 'lx-pedreta-stone', '1');
  add(['eruga', 'La fulla i les antenes', ...LX_ERIC_ERUGA_HIT], 'lx-eric-eruga', '1');
  add(['farina', 'El bol, la pala i la cua', ...LX_FARINA_HIT], 'lx-drac-farina', '1');
  return parts.join('');
}

function lxHitRect([, label, x1, y1, x2, y2], dataAttr, dataVal) {
  const w = x2 - x1;
  const h = y2 - y1;
  return `<rect class="lx-hit" tabindex="0" role="button" data-${dataAttr}="${dataVal}" aria-label="${strip(label)}"${LX_HIT_VIS} x="${x1}" y="${y1}" width="${w}" height="${h}"></rect>`;
}

function lxHitPolygon([, label, pts], dataAttr, dataVal) {
  const points = pts.map(([x, y]) => `${x},${y}`).join(' ');
  return `<polygon class="lx-hit" tabindex="0" role="button" data-${dataAttr}="${dataVal}" aria-label="${strip(label)}"${LX_HIT_VIS} points="${points}"></polygon>`;
}

function lxSpineHits() {
  const dbg = lxEnsure().debug;
  const stripes = LX_SPINE_STRIPES.map(([id, label, rect]) => {
    const fill = dbg
      ? id === 'blau'
        ? ' fill="rgba(80,150,255,.35)" stroke="rgba(120,200,255,.95)" stroke-width="2"'
        : id === 'verd'
          ? ' fill="rgba(80,200,100,.35)" stroke="rgba(140,255,160,.95)" stroke-width="2"'
          : ' fill="rgba(255,100,90,.35)" stroke="rgba(255,160,140,.95)" stroke-width="2"'
      : LX_HIT_VIS;
    return lxHitRect([id, label, ...rect], 'lx-spine', id).replace(LX_HIT_VIS, fill);
  }).join('');
  return stripes + lxSpineDebugLabels();
}

function lxPanRect() {
  return lxHitRect(['pa', 'El pa', ...LX_PAN], 'lx-pan', '1');
}

function lxLeafRect() {
  return lxHitRect(['fulla', 'La fulla', ...LX_LEAF], 'lx-leaf', '1');
}

function lxBubbleRect() {
  return lxHitRect(['bombolla', 'La bombolla', ...LX_BUBBLE], 'lx-bubble', '1');
}

function lxPedretaStoneRect() {
  return lxHitRect(
    ['pedreta', 'La pedreta blava', ...LX_PEDRETA_HIT],
    'lx-pedreta-stone',
    '1'
  );
}

function lxEricErugaHitRect() {
  return lxHitRect(
    ['eruga', 'La fulla i les antenes', ...LX_ERIC_ERUGA_HIT],
    'lx-eric-eruga',
    '1'
  );
}

function lxFarinaHitRect() {
  return lxHitRect(
    ['farina', 'El bol, la pala i la cua', ...LX_FARINA_HIT],
    'lx-drac-farina',
    '1'
  );
}

function lxGreenOpenAdventure() {
  const v = lxVisitEnsure();
  if (!v.ericManta) return 'manta';
  if (!v.ericEruga) return 'eruga';
  const s = lxLoadStore();
  const cur = s.ericGreenNext === 'eruga' ? 'eruga' : 'manta';
  lxSaveStore({ ericGreenNext: cur === 'manta' ? 'eruga' : 'manta' });
  return cur;
}

function lxGreenOpenView(advKey) {
  return LX_GREEN_ADV[advKey]?.open || LX_GREEN_ADV.manta.open;
}

function lxRedFarinaReady() {
  if (!LX_RED_FARINA_READY) return false;
  const f = lxArtFlags();
  return !!(f.farinaDescoberta && f.farinaSorpresa);
}

function lxRedOpenAdventure() {
  const v = lxVisitEnsure();
  if (!v.dracTorrada) return 'torrada';
  if (!v.dracFarina && lxRedFarinaReady()) return 'farina';
  if (!v.dracFarina) return 'torrada';
  const s = lxLoadStore();
  const cur = s.dracRedNext === 'farina' ? 'farina' : 'torrada';
  lxSaveStore({ dracRedNext: cur === 'torrada' ? 'farina' : 'torrada' });
  return cur;
}

function lxRedOpenView(advKey) {
  if (advKey === 'farina' && !lxRedFarinaReady()) return LX_RED_ADV.torrada.open;
  return LX_RED_ADV[advKey]?.open || LX_RED_ADV.torrada.open;
}

function lxBlueOpenAdventure() {
  const v = lxVisitEnsure();
  if (!v.peixBubble) return 'bubble';
  if (!v.peixPedreta) return 'pedreta';
  const s = lxLoadStore();
  const cur = s.peixBlueNext === 'pedreta' ? 'pedreta' : 'bubble';
  lxSaveStore({ peixBlueNext: cur === 'bubble' ? 'pedreta' : 'bubble' });
  return cur;
}

function lxBlueOpenView(advKey) {
  return LX_BLUE_ADV[advKey]?.open || LX_BLUE_ADV.bubble.open;
}

function lxShelfMemImg(cls, file, state) {
  const key = cls.replace('lx-shelf-memory--', '');
  const p = LX_SHELF_MEMORY_POS[key];
  if (!p) return '';
  const l = (p.x / LX_VB_W) * 100;
  const t = (p.y / LX_VB_H) * 100;
  const w = (p.w / LX_VB_W) * 100;
  return `<img class="lx-shelf-memory ${cls} lx-shelf-memory--${state}" src="${lxImg(file)}" alt="" draggable="false" decoding="async" loading="eager" style="left:${l}%;top:${t}%;width:${w}%">`;
}

function lxShelfMemoryState(spine) {
  const v = lxVisitEnsure();
  const s = lxLoadStore();
  if (spine === 'vermell') {
    const done =
      (s.dracTorradaComplete && s.dracFarinaComplete) || (v.dracTorrada && v.dracFarina);
    const seen =
      s.dracTorradaComplete ||
      s.dracFarinaComplete ||
      s.dracComplete ||
      v.dracTorrada ||
      v.dracFarina;
    if (done) return 'full';
    if (seen) return 'seen';
    return '';
  }
  if (spine === 'verd') {
    const done =
      (s.ericMantaComplete && s.ericErugaComplete) || (v.ericManta && v.ericEruga);
    const seen =
      s.ericMantaComplete ||
      s.ericErugaComplete ||
      s.ericComplete ||
      v.ericManta ||
      v.ericEruga;
    if (done) return 'full';
    if (seen) return 'seen';
    return '';
  }
  const done =
    (s.peixBubbleComplete && s.peixPedretaComplete) || (v.peixBubble && v.peixPedreta);
  const seen =
    s.peixBubbleComplete ||
    s.peixPedretaComplete ||
    s.peixComplete ||
    v.peixBubble ||
    v.peixPedreta;
  if (done) return 'full';
  if (seen) return 'seen';
  return '';
}

function lxShelfMemoriesLayer() {
  return '';
}

function lxIntroOverlay() {
  return `<div class="lx-intro-veil" aria-hidden="true"><span class="lx-intro-hum"></span><span class="lx-intro-flour"></span><div class="lx-intro-panel"><p class="lx-intro-q">QUI HA ESTERNUDAT?</p></div></div>`;
}

function lxAmbientFx(view) {
  if (view.startsWith('peix')) {
    return '<div class="lx-ambient lx-ambient--peix" aria-hidden="true"></div>';
  }
  if (view.startsWith('verd')) {
    return '<div class="lx-ambient lx-ambient--eric" aria-hidden="true"></div>';
  }
  if (view.startsWith('drac')) {
    return '<div class="lx-ambient lx-ambient--drac" aria-hidden="true"></div>';
  }
  return '';
}

function lxCartelaText() {
  const lx = lxEnsure();
  if (lx.sixCelebrate && lx.view === 'shelf') {
    return 'SIS SECRETS! ELS LLIBRES VAN XIUXIUEGANT!';
  }
  if (lx.view === 'shelf') {
    const t = lxShelfCaptionText();
    if (!t) return '';
    return t.p;
  }
  return lxCaptionText(lx.view);
}

function lxCanAdvanceDialogue() {
  const lx = lxEnsure();
  if (lx.view === 'shelf' || lx.seqLock || lx.dialogueState !== 'reading') return false;
  const entry = LX_VIEW_DIALOGUE[lx.view];
  if (!entry) return false;
  if (entry.silent) return false;
  if (lxDialoguePlayPhase(lx.view, lx.captionPhase)) return false;
  const phase = lxDialoguePhaseAt(lx.view, lx.captionPhase);
  return !!(phase?.line || entry.line);
}

function lxCartelaNeedsArrow() {
  return lxCanAdvanceDialogue();
}

function lxCartelaHtml() {
  const lx = lxEnsure();
  const text = lxCartelaText();
  if (!text && lx.view !== 'shelf') return '';
  if (lx.view === 'shelf' && lx.introPending && !lx.introDone) return '';
  const shelfCls = lx.view === 'shelf' ? ' lx-cartela--shelf' : ' lx-cartela--stage';
  const hintCls = lx.captionHint ? ' lx-cartela--hint' : '';
  const readCls = lx.dialogueState === 'reading' ? ' lx-cartela--reading' : '';
  const instructCls = lxDialoguePlayPhase(lx.view, lx.captionPhase)
    ? ' lx-cartela--instruct'
    : '';
  const celebrateCls = lx.sixCelebrate && lx.view === 'shelf' ? ' lx-cartela--celebrate' : '';
  const t = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;');
  if (!t) return '';
  const shelfSmall =
    lx.view === 'shelf' && !lx.captionHint && lxShelfCaptionText()?.small
      ? `<span class="lx-cartela-sub">${lxShelfCaptionText().small}</span>`
      : '';
  const arrow = lxCartelaNeedsArrow()
    ? '<span class="lx-cartela-arrow" aria-hidden="true">›</span>'
    : '';
  return `<button type="button" class="lx-cartela${shelfCls}${hintCls}${readCls}${instructCls}${celebrateCls}" data-lx-cartela="1" aria-live="polite"><span class="lx-cartela-text">${t}</span>${shelfSmall}${arrow}</button>`;
}

function lxStageShell(view, inner, extraCls) {
  const lx = lxEnsure();
  const tr = lx.transition ? ` ${lx.transition}` : '';
  const dbg = lx.debug ? ' lx-stage--debug' : '';
  const hint = lx.hintTarget === view ? ' lx-stage--hint-active' : '';
  const ambient = lxAmbientFx(view);
  const cartela = lxCartelaHtml();
  const readLock =
    view !== 'shelf' &&
    lx.dialogueState === 'reading' &&
    !LX_VIEW_DIALOGUE[view]?.silent
      ? ' lx-stage--reading-lock'
      : '';
  return `<div class="lx-stage lx-stage--${view}${tr}${dbg}${hint}${readLock}${extraCls || ''}" data-lx-view="${view}">${inner}${ambient}${cartela}</div>`;
}

function lxBg(imgFile) {
  return `<img class="lx-stage-bg" src="${lxImg(imgFile)}" alt="" draggable="false" decoding="async" loading="eager">`;
}

function lxHitSvg(extra) {
  return `<svg class="lx-hit-layer" viewBox="0 0 ${LX_VB_W} ${LX_VB_H}" preserveAspectRatio="${LX_PAR}">${extra || ''}</svg>`;
}

function lxShelfStage() {
  const lx = lxEnsure();
  const introCls =
    lx.introPending && !lx.introDone ? ' lx-stage--intro-ready' : lx.introDone ? ' lx-stage--intro-clue' : '';
  const dbgHits = lx.debug ? lxDebugExtraHits() : '';
  const inner = `${lx.introPending && !lx.introDone ? lxIntroOverlay() : ''}${lxBg(
    LX_IMG_SHELF
  )}${lxShelfMemoriesLayer()}<div class="lx-shelf-life" aria-hidden="true"></div>${lxHitSvg(lxSpineHits() + dbgHits)}`;
  return lxStageShell('shelf', inner, introCls);
}

function lxBookStage(view, imgFile, hits) {
  return lxStageShell(view, `${lxBg(imgFile)}${lxHitSvg(hits)}`, '');
}

function lxScheduleIntro() {
  const lx = lxEnsure();
  if (!lx.introPending || lx.introDone || lx.view !== 'shelf') return;
  if (f2.lxIntroTimer) clearTimeout(f2.lxIntroTimer);
  f2.lxIntroTimer = setTimeout(() => {
    f2.lxIntroTimer = 0;
    if (f2.lx?.view !== 'shelf') return;
    f2.lx.introDone = true;
    f2.lx.introPending = false;
    if (state.place === 'attic') render();
    lxShelfLifeSync();
  }, 1100);
}

function lxIsFinalView(view) {
  return [
    'drac-despres',
    'drac-farina-sorpresa',
    'verd-nit',
    'verd-eruga-amics',
    'peix-pedreta',
    'peix-pedreta-aqui',
  ].includes(view);
}

function lxObjectTapReady(view) {
  const lx = lxEnsure();
  return (
    lx.view === view &&
    lx.dialogueState === 'playing' &&
    lxDialoguePlayPhase(view, lx.captionPhase)
  );
}

function lxBeginViewDialogue(view) {
  const lx = lxEnsure();
  lx.captionPhase = 0;
  lx.captionHint = false;
  lx.hintTarget = null;
  if (f2.lxOnomatTimer) clearTimeout(f2.lxOnomatTimer);
  lx.observeReadyAt = 0;
  const entry = LX_VIEW_DIALOGUE[view];
  if (!entry) {
    lx.dialogueState = 'playing';
    return;
  }
  if (entry.silent) {
    lx.dialogueState = 'reading';
    lxScheduleSilentViewAdvance(view);
    return;
  }
  if (lxDialoguePlayPhase(view, 0)) {
    lx.dialogueState = 'playing';
    return;
  }
  lx.dialogueState = 'reading';
}

function lxCheckSixCelebration() {
  const lx = lxEnsure();
  const v = lxVisitEnsure();
  if (v.sixCelebrated || lxVisitDoneCount() < 6) return;
  v.sixCelebrated = true;
  lx.sixCelebrate = true;
}

function lxStoryLine(text) {
  const t = String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<p class="lx-story-line">${t}</p>`;
}

function lxCaptionText(view) {
  const entry = LX_VIEW_DIALOGUE[view];
  if (!entry || entry.silent) return '';
  const lx = lxEnsure();
  const phase = lxDialoguePhaseAt(view, lx.captionPhase);
  return phase?.line || entry.line || '';
}

function lxAdvanceDialogue() {
  const lx = lxEnsure();
  const now = Date.now();
  if (now - (lx.lastTapAt || 0) < LX_TAP_DEBOUNCE_MS) return false;
  if (!lxCanAdvanceDialogue()) return false;
  lx.lastTapAt = now;
  const entry = LX_VIEW_DIALOGUE[lx.view];
  if (!entry) return false;
  if (entry.silent) {
    const next = LX_VIEW_TAP_NEXT[lx.view];
    if (next) lxAdvanceViewTap(next);
    return true;
  }
  const nextView = LX_VIEW_TAP_NEXT[lx.view];
  const phases = entry.phases;
  if (phases?.length) {
    if (lx.captionPhase < phases.length - 1) {
      lx.captionPhase += 1;
      lx.dialogueState = lxDialoguePlayPhase(lx.view, lx.captionPhase) ? 'playing' : 'reading';
      if (state.place === 'attic') render();
      return true;
    }
    if (nextView) {
      lxAdvanceViewTap(nextView);
      return true;
    }
    lx.dialogueState = 'playing';
    if (lxIsFinalView(lx.view)) lxAdventureMarkComplete(lx.view);
    if (state.place === 'attic') render();
    return true;
  }
  if (nextView) {
    lxAdvanceViewTap(nextView);
    return true;
  }
  lx.dialogueState = 'playing';
  if (lxIsFinalView(lx.view)) lxAdventureMarkComplete(lx.view);
  if (state.place === 'attic') render();
  return true;
}

function lxSyncCaptionPhase() {}

function lxResetCaptionState() {
  const lx = lxEnsure();
  lx.captionPhase = 0;
  lx.captionHint = false;
  if (f2.lxCaptionPhaseTimer) {
    clearTimeout(f2.lxCaptionPhaseTimer);
    f2.lxCaptionPhaseTimer = 0;
  }
}

function lxReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function lxTransitionTo(view, transition, afterMs, fn) {
  const lx = lxEnsure();
  const ms = lxReducedMotion() ? 0 : afterMs;
  lxResetCaptionState();
  lx.transition = transition || '';
  const nextFile = lxViewImgFile(view);
  lxPreloadFile(nextFile).then(() => {
    if (!f2.lx) return;
    f2.lx.view = view;
    lxBeginViewDialogue(view);
    if (typeof fn === 'function') fn();
    if (state.place === 'attic') render();
    if (ms <= 0) {
      f2.lx.transition = '';
      if (state.place === 'attic') render();
      return;
    }
    if (f2.lxTransitionTimer) clearTimeout(f2.lxTransitionTimer);
    f2.lxTransitionTimer = setTimeout(() => {
      f2.lxTransitionTimer = 0;
      if (f2.lx) f2.lx.transition = '';
      if (state.place === 'attic') render();
    }, ms);
  });
  if (state.place === 'attic') render();
}

function lxShelfCaptionText() {
  const lx = lxEnsure();
  if (lx.view !== 'shelf') return null;
  if (lx.introPending && !lx.introDone) {
    return { p: 'ELS LLIBRES ALTS...', small: 'MIRA BÉ EL PRESTATGE.' };
  }
  if (lx.dracComplete) {
    return { p: 'QUÈ PASSA DINS ELS LLIBRES?', small: 'TRIA UN LLIBRE!' };
  }
  if (lx.introDone) {
    return { p: 'TRIA UN LLIBRE!', small: 'QUI HA ESTERNUDAT?' };
  }
  return { p: 'TRIA UN LLIBRE!', small: '' };
}

function lxBtnShelf() {
  return `<button type="button" class="f2-btn lx-btn lx-btn--shelf" data-action="lx-shelf">← TORNA ALS LLIBRES</button>`;
}

function lxBtnReplay(replayAct) {
  return `<button type="button" class="f2-btn lx-btn lx-btn--replay" data-action="${replayAct}">UN ALTRE COP?</button>`;
}

function lxFinalActions(replayAct) {
  const lx = lxEnsure();
  if (lx.dialogueState !== 'playing') return '';
  return lxBtnReplay(replayAct) + lxBtnShelf();
}

function lxCaptionAndActions() {
  const lx = lxEnsure();
  let actions = '';
  switch (lx.view) {
    case 'peix-pedreta':
      actions = lxFinalActions('lx-peix-replay');
      break;
    case 'peix-pedreta-aqui':
      actions = lxFinalActions('lx-peix-pedreta-replay');
      break;
    case 'verd-nit':
      actions = lxFinalActions('lx-eric-replay');
      break;
    case 'verd-eruga-amics':
      actions = lxFinalActions('lx-eric-eruga-replay');
      break;
    case 'drac-despres':
      actions = lxFinalActions('lx-drac-replay');
      break;
    case 'drac-farina-sorpresa':
      actions = lxFinalActions('lx-drac-farina-replay');
      break;
    default:
      break;
  }
  return { caption: '', actions };
}

function lxStageHtml() {
  const lx = lxEnsure();
  switch (lx.view) {
    case 'shelf':
      return lxShelfStage();
    case 'peix':
      return lxBookStage('peix', lxPeixStageImg('peix'), lxBubbleRect());
    case 'peix-plop':
      return lxBookStage('peix-plop', lxPeixStageImg('peix-plop'), '');
    case 'peix-pedreta':
      return lxBookStage('peix-pedreta', lxPeixStageImg('peix-pedreta'), '');
    case 'peix-pedreta-amagada':
      return lxBookStage('peix-pedreta-amagada', LX_IMG_PEIX_AMAGADA, lxPedretaStoneRect());
    case 'peix-pedreta-descoberta':
      return lxBookStage('peix-pedreta-descoberta', LX_IMG_PEIX_DESCOBERTA, '');
    case 'peix-pedreta-aqui':
      return lxBookStage('peix-pedreta-aqui', LX_IMG_PEIX_PEDRETA, '');
    case 'verd':
      return lxBookStage('verd', LX_IMG_ERIC, lxLeafRect());
    case 'verd-fulla':
      return lxBookStage('verd-fulla', LX_IMG_ERIC_FULLA, '');
    case 'verd-nit':
      return lxBookStage('verd-nit', LX_IMG_ERIC_NIT, '');
    case 'verd-foradada':
      return lxBookStage('verd-foradada', LX_IMG_ERIC_FORADADA, lxEricErugaHitRect());
    case 'verd-eruga':
      return lxBookStage('verd-eruga', LX_IMG_ERIC_ERUGA, '');
    case 'verd-eruga-amics':
      return lxBookStage('verd-eruga-amics', LX_IMG_ERIC_AMICS, '');
    case 'drac-abans':
      return lxBookStage('drac-abans', LX_IMG_DRAC1, lxPanRect());
    case 'drac-pa':
      return lxBookStage('drac-pa', LX_IMG_DRAC_PA, '');
    case 'drac-estornut':
      return lxBookStage('drac-estornut', LX_IMG_DRAC2, '');
    case 'drac-despres':
      return lxBookStage('drac-despres', LX_IMG_DRAC3, '');
    case 'drac-farina-amagada':
      return lxBookStage('drac-farina-amagada', LX_IMG_DRAC_FARINA_AMAGADA, lxFarinaHitRect());
    case 'drac-farina-descoberta':
      return lxBookStage('drac-farina-descoberta', LX_IMG_DRAC_FARINA_DESCOBERTA, '');
    case 'drac-farina-sorpresa':
      return lxBookStage('drac-farina-sorpresa', LX_IMG_DRAC_FARINA_SORPRESA, '');
    default:
      lx.view = 'shelf';
      return lxShelfStage();
  }
}

function llibresXiuxiuegenAtticScene() {
  lxEnsure();
  lxPreloadArt();
  const { caption, actions } = lxCaptionAndActions();
  const art = lxStageHtml();
  return f2Scene(
    'ELS LLIBRES QUE XIUXIUEGEN',
    art,
    caption,
    actions,
    'biblioteca',
    'f2-scene--lx f2-scene--lx-full'
  );
}

function lxOpenSpine(id) {
  const lx = lxEnsure();
  if (lx.seqLock || lx.view !== 'shelf') return;
  lxClearTimers();
  lx.hintTarget = null;
  lx.sixCelebrate = false;
  lx.openSpine = id;
  lxPreloadNames(lxAdventurePreloadList(id));
  if (id === 'blau') {
    const openMs = lxReducedMotion() ? 0 : 420;
    const adv = lxBlueOpenAdventure();
    f2.lx.blueAdventure = adv;
    const openView = lxBlueOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', openMs);
    return;
  }
  if (id === 'verd') {
    const adv = lxGreenOpenAdventure();
    f2.lx.greenAdventure = adv;
    const openView = lxGreenOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', 480);
    return;
  }
  if (id === 'vermell') {
    const adv = lxRedOpenAdventure();
    f2.lx.redAdventure = adv;
    const openView = lxRedOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', 480);
  }
}

function lxPanTap() {
  const lx = lxEnsure();
  if (!lxObjectTapReady('drac-abans') || lx.seqLock) return;
  lx.seqLock = true;
  lx.hintTarget = null;
  lxTransitionTo('drac-pa', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxLeafTap() {
  if (!lxObjectTapReady('verd') || f2.lx?.seqLock) return;
  f2.lx.seqLock = true;
  f2.lx.hintTarget = null;
  lxTransitionTo('verd-fulla', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxFarinaTap() {
  if (!lxObjectTapReady('drac-farina-amagada') || f2.lx?.seqLock) return;
  f2.lx.seqLock = true;
  f2.lx.hintTarget = null;
  lxTransitionTo('drac-farina-descoberta', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxEricErugaTap() {
  if (!lxObjectTapReady('verd-foradada') || f2.lx?.seqLock) return;
  f2.lx.seqLock = true;
  f2.lx.hintTarget = null;
  lxTransitionTo('verd-eruga', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxBubbleTap() {
  if (!lxObjectTapReady('peix') || f2.lx?.seqLock) return;
  f2.lx.seqLock = true;
  f2.lx.hintTarget = null;
  lxTransitionTo('peix-plop', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxPedretaStoneTap() {
  if (!lxObjectTapReady('peix-pedreta-amagada') || f2.lx?.seqLock) return;
  f2.lx.seqLock = true;
  f2.lx.hintTarget = null;
  lxTransitionTo('peix-pedreta-descoberta', 'lx-transition--swap-img', lxSwapMs(), () => {
    if (f2.lx) f2.lx.seqLock = false;
  });
}

function lxGoShelf() {
  lxClearTimers();
  const lx = lxEnsure();
  lx.hintTarget = null;
  if (lx.view === 'shelf') return;
  lx.dialogueState = 'reading';
  lxTransitionTo('shelf', 'lx-transition--back-shelf', 420);
}

function lxAction(id) {
  switch (id) {
    case 'lx-shelf':
      lxGoShelf();
      render();
      return true;
    case 'lx-drac-replay':
      lxClearTimers();
      lxResetCaptionState();
      f2.lx.redAdventure = 'torrada';
      f2.lx.view = 'drac-abans';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('drac-abans');
      render();
      return true;
    case 'lx-drac-farina-replay':
      lxClearTimers();
      f2.lx.redAdventure = 'farina';
      f2.lx.view = 'drac-farina-amagada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('drac-farina-amagada');
      render();
      return true;
    case 'lx-eric-replay':
      lxClearTimers();
      f2.lx.greenAdventure = 'manta';
      f2.lx.view = 'verd';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('verd');
      render();
      return true;
    case 'lx-eric-eruga-replay':
      lxClearTimers();
      f2.lx.greenAdventure = 'eruga';
      f2.lx.view = 'verd-foradada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('verd-foradada');
      render();
      return true;
    case 'lx-peix-replay':
      lxClearTimers();
      f2.lx.blueAdventure = 'bubble';
      f2.lx.view = 'peix';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('peix');
      render();
      return true;
    case 'lx-peix-pedreta-replay':
      lxClearTimers();
      f2.lx.blueAdventure = 'pedreta';
      f2.lx.view = 'peix-pedreta-amagada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      lxBeginViewDialogue('peix-pedreta-amagada');
      render();
      return true;
    default:
      return false;
  }
}

function lxHandleBack() {
  const lx = f2.lx;
  if (!lx || state.place !== 'attic') return false;
  if (lx.view !== 'shelf') {
    lxGoShelf();
    render();
    return true;
  }
  return false;
}

function lxOnLadder() {
  lxClearTimers();
  lxResetVisit();
  const lx = lxEnsure();
  lx.view = 'shelf';
  lx.transition = '';
  lx.seqLock = false;
  lx.hintTarget = null;
  lx.sixCelebrate = false;
  lx.introPending = !lx.introDone;
  lx.dialogueState = 'reading';
  lxPreloadArt();
}

function lxOnLeaveAttic() {
  lxClearTimers();
  lxResetVisit();
  if (f2.lx) {
    f2.lx.transition = '';
    f2.lx.seqLock = false;
    f2.lx.hintTarget = null;
    f2.lx.view = 'shelf';
    f2.lx.sixCelebrate = false;
  }
}

function lxRegisterScenes() {
  if (typeof SCENES !== 'object' || !SCENES) return;
  SCENES.attic = llibresXiuxiuegenAtticScene;
  SCENES.llibresXiuxiuegen = llibresXiuxiuegenAtticScene;
}

function lxBindHit(sel, handler) {
  app.querySelectorAll(sel).forEach((el) => {
    if (el.dataset.lxBound === '1') return;
    el.dataset.lxBound = '1';
    const run = () => {
      if (f2.lx?.seqLock && !el.dataset.lxSpine) return;
      handler(el);
    };
    el.addEventListener('click', run);
    el.addEventListener('keydown', (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        run();
      }
    });
  });
}

// Accés autònom. El prestatge, la visita i els tres llibres romanen al mateix lloc.
function lxPrestades(shelf) {
  if (!shelf || shelf.querySelector('[data-lx-prestades]')) return;
  const entry = document.createElement('button');
  entry.type = 'button';
  entry.className = 'pill';
  entry.dataset.lxPrestades = '';
  entry.textContent = 'LLETRES PRESTADES';
  entry.setAttribute('aria-haspopup', 'dialog');
  entry.style.cssText = 'position:absolute;z-index:7;right:10%;bottom:7%;min-height:46px;padding:5px 11px;white-space:normal;max-width:25%;font-size:clamp(14px,1.48vw,19px);line-height:1.1;touch-action:manipulation';
  shelf.append(entry);
  const caption = shelf.querySelector('.lx-cartela');
  if (caption) {
    const fit = () => {
      if (!shelf.isConnected) { layout.disconnect(); return; }
      const edge = (shelf.clientWidth - caption.offsetWidth) / 2;
      entry.style.maxWidth = Math.max(0, edge - 16) + 'px';
      entry.style.right = Math.max(6, Math.min(shelf.clientWidth * .11, edge - entry.offsetWidth - 14)) + 'px';
      entry.style.bottom = 'calc(7% + ' + Math.max(0, (caption.offsetHeight - entry.offsetHeight) / 2) + 'px)';
    };
    const layout = new ResizeObserver(fit);
    fit();
    layout.observe(caption);
    layout.observe(shelf);
  }
  const origin = location.protocol === 'file:' ? 'null' : location.origin;
  let panel, frame, receive;
  entry.onclick = () => {
    if (panel?.open || !entry.isConnected) return;
    const reopen = !!panel;
    if (!panel) {
      panel = document.createElement('dialog');
      panel.setAttribute('aria-label', 'Lletres prestades');
      panel.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:0;margin:0;border:0;overflow:hidden;background:#21152f';
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'pill';
      back.textContent = '← LLIBRES';
      back.style.cssText = 'position:absolute;left:3%;top:3%;z-index:1';
      back.onclick = () => panel.close();
      frame = document.createElement('iframe');
      frame.title = 'Lletres prestades';
      frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
      frame.src = 'lletres-prestades/index.html#lx';
      panel.append(back, frame);
      shelf.append(panel);
      receive = e => {
        if (e.source !== frame.contentWindow || e.origin !== origin) return;
        if (e.data === 'lx-prestades-ready') {
          back.remove();
          frame.focus();
        } else if (e.data === 'lx-prestades-back') panel.close();
      };
      panel.onclose = () => {
        window.removeEventListener('message', receive);
        if (!document.hidden) lxShelfLifeResume();
        if (entry.isConnected) entry.focus({ preventScroll: true });
      };
    }
    lxShelfLifePause();
    window.addEventListener('message', receive);
    panel.showModal();
    if (reopen) frame.contentWindow.postMessage('lx-prestades-open', origin === 'null' ? '*' : origin);
    frame.focus();
  };
}

function lxBindExtras() {
  lxPrestades(app.querySelector('.lx-stage--shelf:not(.lx-stage--intro-ready)'));
  lxSyncCaptionPhase();
  lxScheduleIntro();
  lxShelfLifeSync();
  lxBindHit('[data-lx-spine]', (el) => {
    lxOpenSpine(el.dataset.lxSpine);
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-pan]', () => {
    lxPanTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-leaf]', () => {
    lxLeafTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-bubble]', () => {
    lxBubbleTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-pedreta-stone]', () => {
    lxPedretaStoneTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-eric-eruga]', () => {
    lxEricErugaTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-drac-farina]', () => {
    lxFarinaTap();
    if (state.place === 'attic') render();
  });
  lxBindHit('[data-lx-cartela]', () => {
    if (lxAdvanceDialogue()) return;
    if (state.place === 'attic') render();
  });
  app.querySelectorAll('.lx-hit').forEach((el) => {
    if (el.dataset.lxFlashBound === '1') return;
    el.dataset.lxFlashBound = '1';
    el.addEventListener(
      'pointerdown',
      () => {
        el.classList.add('lx-hit--flash');
      },
      { passive: true }
    );
    el.addEventListener('animationend', () => el.classList.remove('lx-hit--flash'), {
      passive: true,
    });
  });
}

function lxShelfLifeExpose() {
  const g = typeof globalThis !== 'undefined' ? globalThis : window;
  g.lxShelfLifeSpawnBlau = lxShelfLifeSpawnBlau;
  g.lxShelfLifeSpawnVerd = lxShelfLifeSpawnVerd;
  g.lxShelfLifeSpawnVermell = lxShelfLifeSpawnVermell;
  g.lxShelfLifeStop = lxShelfLifeStop;
  g.lxShelfLifeSync = lxShelfLifeSync;
}

lxShelfLifeBindVisibility();
lxShelfLifeExpose();
lxRegisterScenes();