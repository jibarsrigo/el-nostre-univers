'use strict';
/* ELS LLIBRES QUE XIUXIUEGEN — v3 (pez + migas balda; hotspots sense tocar) */
const LX_PEIX_PLOP_MS = 650;
const LX_PEIX_SWAP_MS = 250;
const LX_IMG = 'imagenes/llibres-xiuxiuegen/';
const LX_STORE_KEY = 'nostre-llibres-xiuxiuegen-v2';
const LX_PAR = 'xMidYMid slice';
const LX_VB_W = 2400;
const LX_VB_H = 1350;

/* Lomos mesurats des de prestatge-tres-llibres.webp (2400×1350), llibres9 */
const LX_SPINE_POLYS = [
  [
    'blau',
    'Llibre blau',
    [
      [565, 418],
      [908, 405],
      [928, 1030],
      [552, 1042],
    ],
  ],
  [
    'verd',
    'Llibre verd',
    [
      [1045, 412],
      [1198, 400],
      [1185, 1020],
      [1035, 1032],
    ],
  ],
  [
    'vermell',
    'Llibre vermell',
    [
      [1465, 408],
      [1570, 398],
      [1575, 1015],
      [1460, 1025],
    ],
  ],
];
const LX_PAN = [1780, 480, 2340, 1020];
const LX_LEAF = [1580, 620, 1980, 980];
const LX_BUBBLE = [980, 380, 1420, 820];
/* Pedreta amagada — hit pedra blava + gris (art ~1024×576 → viewBox 2400×1350) */
const LX_PEDRETA_HIT = [1598, 923, 1804, 1031];
const LX_IDLE_HINT_MS = 5000;
const LX_CAPTION_PHASE_MS = 2400;
const LX_RETURN_GREET_CHANCE = 0.42;
const LX_RETURN_GREETS = {
  vermell: ['Has tornat!', 'Quina alegria!', 'Avui també cuinam?'],
  verd: ['Hola, amiga!', 'Que bé que hagis vingut!', 'Vols veure la meva fulla?'],
  blau: ['Hola de nou!', 'Mira què tenc!', 'Vols jugar amb mi?'],
};
const LX_VIEW_DIALOGUE = {
  'drac-abans': { line: 'Ai, ai... Em pica el nas!', hint: "Acosta'm el pa!" },
  'drac-pa': { line: 'A... A... A...' },
  'drac-estornut': { line: 'Atxim!' },
  'drac-despres': { dual: ['El meu nas fa torrades!', 'Ha, ha, ha!'] },
  'drac-farina-amagada': { line: 'On és la farina?', hint: "M'ajudes a cercar-la?" },
  'drac-farina-descoberta': { line: 'Era darrere meu!' },
  'drac-farina-sorpresa': { dual: ['Quin embolic!', 'Estic ben enfarinat!'] },
  verd: { line: 'Tenc fred...', hint: 'On és la meva manta?' },
  'verd-fulla': { line: 'Ja ve la fulla!' },
  'verd-nit': { dual: ['Mmm... Que bé!', 'Bona nit!'] },
  'verd-foradada': { line: "Qui s'ha menjat la fulla?", hint: 'Mira bé la fulla!' },
  'verd-eruga': { line: 'Una eruga!' },
  'verd-eruga-amics': { dual: ['Som amics!', 'Podem compartir!'] },
  peix: { line: 'Oh! La meva pedreta!', hint: 'Toca la bombolla!' },
  'peix-plop': { line: 'Plop!' },
  'peix-pedreta': { dual: ['Ja la tenc!', 'Moltes gràcies!'] },
  'peix-pedreta-amagada': { line: 'On és la pedreta blava?', hint: "M'ajudes a trobar-la?" },
  'peix-pedreta-descoberta': { line: 'Ja la veig!' },
  'peix-pedreta-aqui': { dual: ['Aquí està!', 'Gràcies per ajudar-me!'] },
};
const LX_OPEN_VIEWS = {
  vermell: ['drac-abans', 'drac-farina-amagada'],
  verd: ['verd', 'verd-foradada'],
  blau: ['peix', 'peix-pedreta-amagada'],
};

const LX_IMG_SHELF = 'prestatge-tres-llibres';
const LX_IMG_SHELF_ENGRUNES = 'prestatge-engrunes';
const LX_IMG_SHELF_FULLA = 'prestatge-fulla';
const LX_IMG_SHELF_AIGUA = 'prestatge-cercle-aigua';
const LX_IMG_SHELF_BUBBLE = 'prestatge-bombolla';
const LX_IMG_SHELF_LEAF_FLY = 'prestatge-fulla-voladora';
const LX_IMG_SHELF_SMOKE = 'prestatge-fum-drac';

/* Cobren vida — birth at spine tops (2400×1350 art coords) */
const LX_SHELF_LIFE_BLUE_TOP = { left: 30.7, top: 30.5 };
const LX_SHELF_LIFE_GREEN_TOP = { left: 46.7, top: 30.1 };
const LX_SHELF_LIFE_RED_TOP = { left: 63.2, top: 29.9 };
const LX_SHELF_LIFE_TYPES = ['blau', 'verd', 'vermell'];
const LX_SHELF_LIFE_BLUE_MAX = 2;
const LX_SHELF_LIFE_CALM_MS = [6000, 10000];
const LX_SHELF_LIFE_FIRST_MS = [3000, 5000];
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
const LX_ERIC_ERUGA_HIT = [1340, 250, 1735, 580];
const LX_ERIC_FULLA_MS = 1100;
const LX_ERIC_ERUGA_HOLD_MS = 1500;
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
      debug: lxDebugOn(),
      dracComplete: !!stored.dracComplete,
      ericComplete: !!stored.ericComplete,
      peixComplete: !!stored.peixComplete,
    };
  }
  f2.lx.debug = lxDebugOn();
  f2.lx.dracComplete = !!lxLoadStore().dracComplete;
  f2.lx.ericComplete = !!lxLoadStore().ericComplete;
  f2.lx.peixComplete = !!lxLoadStore().peixComplete;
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
  lxShelfLifeStop();
  const lx = f2.lx;
  if (lx) lx.seqLock = false;
}

function lxRand(min, max) {
  return min + Math.random() * (max - min);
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
    lx.introDone &&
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
  if (lxShelfLifeAnyActive()) {
    f2.lxShelfLifeTimer = setTimeout(lxShelfLifeTick, lxRand(700, 1100));
    return;
  }
  lxShelfLifeScheduleNext();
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
  const birthX = LX_SHELF_LIFE_BLUE_TOP.left + lxRand(-1.2, 1.2);
  const birthY = LX_SHELF_LIFE_BLUE_TOP.top + lxRand(-0.6, 0.6);
  const sizePct = lxRand(2.5, 4);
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
  if (lxShelfLifeActiveCount('.lx-shelf-life-leaf--verd') >= 1) return false;
  const layer = lxShelfLifeLayer();
  if (!layer) return false;
  const birthX = LX_SHELF_LIFE_GREEN_TOP.left + lxRand(-1, 1);
  const birthY = LX_SHELF_LIFE_GREEN_TOP.top + lxRand(-0.5, 0.5);
  const sizePct = lxRand(3, 4);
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
  if (lxShelfLifeActiveCount('.lx-shelf-life-smoke--vermell') >= 1) return false;
  const layer = lxShelfLifeLayer();
  if (!layer) return false;
  const birthX = LX_SHELF_LIFE_RED_TOP.left + lxRand(-0.9, 0.9);
  const birthY = LX_SHELF_LIFE_RED_TOP.top + lxRand(-0.5, 0.5);
  const w0 = lxRand(2.4, 2.6);
  const w1 = lxRand(6, 7);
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

function lxShelfLifePickNext() {
  const last = f2.lxShelfLifeLast;
  const pool = LX_SHELF_LIFE_TYPES.filter(
    (t) => LX_SHELF_LIFE_HOOKS[t]?.active && t !== last
  );
  if (!pool.length) {
    return LX_SHELF_LIFE_TYPES.find((t) => LX_SHELF_LIFE_HOOKS[t]?.active) || 'blau';
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function lxShelfLifeScheduleNext() {
  const wait = lxRand(LX_SHELF_LIFE_CALM_MS[0], LX_SHELF_LIFE_CALM_MS[1]);
  f2.lxShelfLifeTimer = setTimeout(lxShelfLifeTick, wait);
}

function lxShelfLifeTick() {
  f2.lxShelfLifeTimer = 0;
  if (!lxShelfLifeCanRun()) {
    lxShelfLifeStop();
    return;
  }
  if (lxShelfLifeAnyActive()) {
    f2.lxShelfLifeTimer = setTimeout(lxShelfLifeTick, lxRand(700, 1100));
    return;
  }
  const turn = lxShelfLifePickNext();
  if (turn === 'blau') {
    lxShelfLifeSpawnBlau();
    if (Math.random() < 0.35) {
      f2.lxShelfLifeBurstTimer = setTimeout(() => {
        f2.lxShelfLifeBurstTimer = 0;
        lxShelfLifeSpawnBlau();
      }, lxRand(400, 900));
    }
  } else if (turn === 'verd') {
    lxShelfLifeSpawnVerd();
  } else if (turn === 'vermell') {
    lxShelfLifeSpawnVermell();
  }
  f2.lxShelfLifeLast = turn;
  lxShelfLifeScheduleNext();
}

function lxShelfLifeStart() {
  if (f2.lxShelfLifeOn || !lxShelfLifeCanRun()) return;
  f2.lxShelfLifeOn = true;
  f2.lxShelfLifeLast = '';
  f2.lxShelfLifePaused = false;
  const wait = lxRand(LX_SHELF_LIFE_FIRST_MS[0], LX_SHELF_LIFE_FIRST_MS[1]);
  f2.lxShelfLifeTimer = setTimeout(lxShelfLifeTick, wait);
}

function lxShelfLifeSync() {
  if (!lxShelfLifeCanRun()) {
    if (f2.lxShelfLifeOn) lxShelfLifeStop();
    return;
  }
  lxShelfLifeStart();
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
  LX_PRELOAD.forEach((name) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = lxImg(name);
  });
}

const LX_HIT_VIS = ' fill="transparent" stroke="none" stroke-width="0"';

function lxSpineDebugLabels() {
  if (!lxEnsure().debug) return '';
  return LX_SPINE_POLYS.map(([, label, pts]) => {
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return `<text class="lx-hit-label" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" aria-hidden="true">${strip(label)}</text>`;
  }).join('');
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
  return LX_SPINE_POLYS.map((s) => lxHitPolygon(s, 'lx-spine', s[0])).join('') + lxSpineDebugLabels();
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
  const s = lxLoadStore();
  if (!s.ericMantaComplete) return 'manta';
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
  const s = lxLoadStore();
  if (!s.dracTorradaComplete) return 'torrada';
  if (!lxRedFarinaReady()) return 'torrada';
  const cur = s.dracRedNext === 'farina' ? 'farina' : 'torrada';
  lxSaveStore({ dracRedNext: cur === 'torrada' ? 'farina' : 'torrada' });
  return cur;
}

function lxRedOpenView(advKey) {
  if (advKey === 'farina' && !lxRedFarinaReady()) return LX_RED_ADV.torrada.open;
  return LX_RED_ADV[advKey]?.open || LX_RED_ADV.torrada.open;
}

function lxBlueOpenAdventure() {
  const s = lxLoadStore();
  if (!s.peixBubbleComplete) return 'bubble';
  const cur = s.peixBlueNext === 'pedreta' ? 'pedreta' : 'bubble';
  lxSaveStore({ peixBlueNext: cur === 'bubble' ? 'pedreta' : 'bubble' });
  return cur;
}

function lxBlueOpenView(advKey) {
  return LX_BLUE_ADV[advKey]?.open || LX_BLUE_ADV.bubble.open;
}

function lxShelfMemImg(cls, file) {
  return `<img class="lx-shelf-memory ${cls}" src="${lxImg(file)}" alt="" draggable="false" decoding="async" loading="eager">`;
}

function lxShelfMemoriesLayer() {
  const lx = lxEnsure();
  const art = lxArtFlags();
  const parts = [];
  if (lx.dracComplete) {
    parts.push(lxShelfMemImg('lx-shelf-memory--engrunes', LX_IMG_SHELF_ENGRUNES));
  }
  if (lx.ericComplete) {
    parts.push(lxShelfMemImg('lx-shelf-memory--fulla', LX_IMG_SHELF_FULLA));
  }
  if (lx.peixComplete) {
    parts.push(lxShelfMemImg('lx-shelf-memory--aigua', LX_IMG_SHELF_AIGUA));
  }
  return parts.length ? `<div class="lx-shelf-memories" aria-hidden="true">${parts.join('')}</div>` : '';
}

function lxIntroOverlay() {
  return `<div class="lx-intro-veil" aria-hidden="true"><span class="lx-intro-hum"></span><span class="lx-intro-flour"></span><div class="lx-intro-panel"><p class="lx-intro-q">QUI HA ESTERNUDAT?</p></div></div>`;
}

function lxStageShell(view, inner, extraCls) {
  const lx = lxEnsure();
  const tr = lx.transition ? ` ${lx.transition}` : '';
  const dbg = lx.debug ? ' lx-stage--debug' : '';
  const hint = lx.hintTarget === view ? ' lx-stage--hint-active' : '';
  return `<div class="lx-stage lx-stage--${view}${tr}${dbg}${hint}${extraCls || ''}" data-lx-view="${view}">${inner}</div>`;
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
  const inner = `${lx.introPending && !lx.introDone ? lxIntroOverlay() : ''}${lxBg(
    LX_IMG_SHELF
  )}${lxShelfMemoriesLayer()}<div class="lx-shelf-life" aria-hidden="true"></div>${lxHitSvg(lxSpineHits())}`;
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

function lxScheduleIdleHint(target) {
  const lx = lxEnsure();
  lx.hintTarget = null;
  lx.captionHint = false;
  if (f2.lxHintTimer) clearTimeout(f2.lxHintTimer);
  if (lx.seqLock || lx.view === 'shelf') return;
  const entry = LX_VIEW_DIALOGUE[target];
  if (!entry?.hint) return;
  f2.lxHintTimer = setTimeout(() => {
    f2.lxHintTimer = 0;
    if (!f2.lx || f2.lx.view !== target || f2.lx.seqLock) return;
    f2.lx.hintTarget = target;
    f2.lx.captionHint = true;
    if (state.place === 'attic') render();
  }, lxReducedMotion() ? 1200 : LX_IDLE_HINT_MS);
}

function lxStoryLine(text) {
  const t = String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<p class="lx-story-line">${t}</p>`;
}

function lxBookHasProgress(spine) {
  const s = lxLoadStore();
  if (spine === 'vermell') return !!(s.dracTorradaComplete || s.dracFarinaComplete);
  if (spine === 'verd') return !!(s.ericMantaComplete || s.ericErugaComplete);
  if (spine === 'blau') return !!(s.peixBubbleComplete || s.peixPedretaComplete);
  return false;
}

function lxPickReturnGreet(spine) {
  if (!lxBookHasProgress(spine) || Math.random() >= LX_RETURN_GREET_CHANCE) return '';
  const pool = LX_RETURN_GREETS[spine];
  if (!pool?.length) return '';
  return pool[Math.floor(Math.random() * pool.length)];
}

function lxCaptionText(view) {
  const lx = lxEnsure();
  const opens = lx.openSpine ? LX_OPEN_VIEWS[lx.openSpine] : null;
  if (lx.returnGreet && opens?.includes(view)) return lx.returnGreet;
  const entry = LX_VIEW_DIALOGUE[view];
  if (!entry) return '';
  if (lx.captionHint && entry.hint) return entry.hint;
  if (entry.dual) return entry.dual[lx.captionPhase >= 1 ? 1 : 0] || entry.dual[0];
  return entry.line || '';
}

function lxSyncCaptionPhase() {
  const lx = lxEnsure();
  const entry = LX_VIEW_DIALOGUE[lx.view];
  if (!entry?.dual) return;
  if (lx.captionPhase >= 1 || f2.lxCaptionPhaseTimer) return;
  const viewNow = lx.view;
  const ms = lxReducedMotion() ? 120 : LX_CAPTION_PHASE_MS;
  f2.lxCaptionPhaseTimer = setTimeout(() => {
    f2.lxCaptionPhaseTimer = 0;
    if (!f2.lx || f2.lx.view !== viewNow) return;
    if (!LX_VIEW_DIALOGUE[viewNow]?.dual) return;
    f2.lx.captionPhase = 1;
    if (state.place === 'attic') render();
  }, ms);
}

function lxResetCaptionState() {
  const lx = lxEnsure();
  lx.captionPhase = 0;
  lx.captionHint = false;
  if (f2.lxCaptionPhaseTimer) {
    clearTimeout(f2.lxCaptionPhaseTimer);
    f2.lxCaptionPhaseTimer = 0;
  }
}

function lxClearReturnGreet() {
  if (f2.lx) f2.lx.returnGreet = '';
}

function lxReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function lxTransitionTo(view, transition, afterMs, fn) {
  const lx = lxEnsure();
  const ms = lxReducedMotion() ? 0 : afterMs;
  lxResetCaptionState();
  lx.transition = transition || '';
  lx.view = view;
  if (typeof fn === 'function') fn();
  if (ms <= 0) {
    lx.transition = '';
    if (state.place === 'attic') render();
    return;
  }
  if (state.place === 'attic') render();
  if (f2.lxTransitionTimer) clearTimeout(f2.lxTransitionTimer);
  f2.lxTransitionTimer = setTimeout(() => {
    f2.lxTransitionTimer = 0;
    if (f2.lx) f2.lx.transition = '';
    if (state.place === 'attic') render();
  }, ms);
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

function lxCaptionAndActions() {
  const lx = lxEnsure();
  let caption = '';
  let actions = bibBackBtn();

  switch (lx.view) {
    case 'shelf': {
      const t = lxShelfCaptionText();
      caption = lxStoryLine(t.p) + (t.small ? `<small>${t.small}</small>` : '');
      break;
    }
    case 'peix':
    case 'peix-plop':
    case 'peix-pedreta':
    case 'peix-pedreta-amagada':
    case 'peix-pedreta-descoberta':
    case 'peix-pedreta-aqui':
      caption = lxStoryLine(lxCaptionText(lx.view));
      if (lx.view === 'peix') actions = f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') + actions;
      else if (lx.view === 'peix-plop' || lx.view === 'peix-pedreta-descoberta') actions = '';
      else if (lx.view === 'peix-pedreta')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-peix-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      else if (lx.view === 'peix-pedreta-amagada')
        actions = f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') + bibBackBtn();
      else if (lx.view === 'peix-pedreta-aqui')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-peix-pedreta-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      break;
    case 'verd':
    case 'verd-fulla':
    case 'verd-nit':
    case 'verd-foradada':
    case 'verd-eruga':
    case 'verd-eruga-amics':
      caption = lxStoryLine(lxCaptionText(lx.view));
      if (lx.view === 'verd') actions = f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') + actions;
      else if (lx.view === 'verd-fulla' || lx.view === 'verd-eruga') actions = '';
      else if (lx.view === 'verd-nit')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-eric-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      else if (lx.view === 'verd-foradada')
        actions = f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') + bibBackBtn();
      else if (lx.view === 'verd-eruga-amics')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-eric-eruga-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      break;
    case 'drac-abans':
    case 'drac-pa':
    case 'drac-estornut':
    case 'drac-despres':
    case 'drac-farina-amagada':
    case 'drac-farina-descoberta':
    case 'drac-farina-sorpresa':
      caption = lxStoryLine(lxCaptionText(lx.view));
      if (lx.view === 'drac-abans' || lx.view === 'drac-farina-amagada')
        actions = f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') + bibBackBtn();
      else if (lx.view === 'drac-pa' || lx.view === 'drac-estornut' || lx.view === 'drac-farina-descoberta')
        actions = '';
      else if (lx.view === 'drac-despres')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-drac-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      else if (lx.view === 'drac-farina-sorpresa')
        actions =
          f2btnPri('UN ALTRE COP?', 'lx-drac-farina-replay') +
          f2btnSec('TORNA AL PRESTATGE', 'lx-shelf') +
          bibBackBtn();
      break;
    default:
      break;
  }
  return { caption, actions };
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
  lx.openSpine = id;
  lx.returnGreet = lxPickReturnGreet(id);
  if (id === 'blau') {
    const openMs = lxReducedMotion() ? 0 : 420;
    const adv = lxBlueOpenAdventure();
    f2.lx.blueAdventure = adv;
    const openView = lxBlueOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', openMs, () =>
      lxScheduleIdleHint(openView)
    );
    return;
  }
  if (id === 'verd') {
    const adv = lxGreenOpenAdventure();
    f2.lx.greenAdventure = adv;
    const openView = lxGreenOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', 480, () =>
      lxScheduleIdleHint(openView)
    );
    return;
  }
  if (id === 'vermell') {
    const adv = lxRedOpenAdventure();
    f2.lx.redAdventure = adv;
    const openView = lxRedOpenView(adv);
    lxTransitionTo(openView, 'lx-transition--open-book', 480, () =>
      lxScheduleIdleHint(openView)
    );
  }
}

function lxPanTap() {
  const lx = lxEnsure();
  if (lx.view !== 'drac-abans' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxDracPaTimer) clearTimeout(f2.lxDracPaTimer);
  if (f2.lxSneezeTimer) clearTimeout(f2.lxSneezeTimer);
  const swap = lxReducedMotion() ? 0 : LX_DRAC_SWAP_MS;
  lxTransitionTo('drac-pa', 'lx-transition--swap-img', swap);
  const paHold = lxReducedMotion() ? 60 : LX_DRAC_PA_MS;
  f2.lxDracPaTimer = setTimeout(() => {
    f2.lxDracPaTimer = 0;
    if (!f2.lx || f2.lx.view !== 'drac-pa') return;
    lxTransitionTo('drac-estornut', 'lx-transition--swap-img', swap);
    const sneezeHold = lxReducedMotion() ? 200 : LX_DRAC_SNEEZE_MS;
    f2.lxSneezeTimer = setTimeout(() => {
      f2.lxSneezeTimer = 0;
      if (!f2.lx || f2.lx.view !== 'drac-estornut') return;
      lxTransitionTo('drac-despres', 'lx-transition--swap-img', swap, () => {
        f2.lx.redAdventure = 'torrada';
        f2.lx.dracComplete = true;
        lxSaveStore({
          dracTorradaComplete: true,
          dracComplete: true,
          dracRedNext: 'farina',
        });
        f2.lx.seqLock = false;
      });
      if (state.place === 'attic') render();
    }, sneezeHold);
    if (state.place === 'attic') render();
  }, paHold + swap);
}

function lxLeafTap() {
  const lx = lxEnsure();
  if (lx.view !== 'verd' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxEricTimer) clearTimeout(f2.lxEricTimer);
  const swap = lxReducedMotion() ? 0 : LX_ERIC_SWAP_MS;
  lxTransitionTo('verd-fulla', 'lx-transition--swap-img', swap);
  const hold = lxReducedMotion() ? 80 : LX_ERIC_FULLA_MS;
  f2.lxEricTimer = setTimeout(() => {
    f2.lxEricTimer = 0;
    if (!f2.lx || f2.lx.view !== 'verd-fulla') return;
    lxTransitionTo('verd-nit', 'lx-transition--swap-img', swap, () => {
      f2.lx.greenAdventure = 'manta';
      f2.lx.ericComplete = true;
      lxSaveStore({
        ericMantaComplete: true,
        ericComplete: true,
        ericGreenNext: 'eruga',
      });
      f2.lx.seqLock = false;
    });
    if (state.place === 'attic') render();
  }, hold + swap);
}

function lxFarinaTap() {
  const lx = lxEnsure();
  if (lx.view !== 'drac-farina-amagada' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxHintTimer) clearTimeout(f2.lxHintTimer);
  if (f2.lxDracFarinaTimer) clearTimeout(f2.lxDracFarinaTimer);
  const swap = lxReducedMotion() ? 0 : LX_DRAC_FARINA_SWAP_MS;
  lxTransitionTo('drac-farina-descoberta', 'lx-transition--swap-img', swap);
  const hold = lxReducedMotion() ? 80 : LX_DRAC_FARINA_HOLD_MS;
  f2.lxDracFarinaTimer = setTimeout(() => {
    f2.lxDracFarinaTimer = 0;
    if (!f2.lx || f2.lx.view !== 'drac-farina-descoberta') return;
    lxTransitionTo('drac-farina-sorpresa', 'lx-transition--swap-img', swap, () => {
      f2.lx.redAdventure = 'farina';
      f2.lx.dracComplete = true;
      lxSaveStore({
        dracFarinaComplete: true,
        dracComplete: true,
        dracRedNext: 'torrada',
      });
      f2.lx.seqLock = false;
    });
    if (state.place === 'attic') render();
  }, hold + swap);
  if (state.place === 'attic') render();
}

function lxEricErugaTap() {
  const lx = lxEnsure();
  if (lx.view !== 'verd-foradada' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxHintTimer) clearTimeout(f2.lxHintTimer);
  if (f2.lxEricErugaTimer) clearTimeout(f2.lxEricErugaTimer);
  const swap = lxReducedMotion() ? 0 : LX_ERIC_SWAP_MS;
  lxTransitionTo('verd-eruga', 'lx-transition--swap-img', swap);
  const hold = lxReducedMotion() ? 80 : LX_ERIC_ERUGA_HOLD_MS;
  f2.lxEricErugaTimer = setTimeout(() => {
    f2.lxEricErugaTimer = 0;
    if (!f2.lx || f2.lx.view !== 'verd-eruga') return;
    lxTransitionTo('verd-eruga-amics', 'lx-transition--swap-img', swap, () => {
      f2.lx.greenAdventure = 'eruga';
      f2.lx.ericComplete = true;
      lxSaveStore({
        ericErugaComplete: true,
        ericComplete: true,
        ericGreenNext: 'manta',
      });
      f2.lx.seqLock = false;
    });
    if (state.place === 'attic') render();
  }, hold + swap);
  if (state.place === 'attic') render();
}

function lxBubbleTap() {
  const lx = lxEnsure();
  if (lx.view !== 'peix' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxPeixTimer) clearTimeout(f2.lxPeixTimer);
  const swap = lxReducedMotion() ? 0 : LX_PEIX_SWAP_MS;
  lxTransitionTo('peix-plop', 'lx-transition--swap-img', swap);
  const plopHold = lxReducedMotion() ? 120 : LX_PEIX_PLOP_MS;
  f2.lxPeixTimer = setTimeout(() => {
    f2.lxPeixTimer = 0;
    if (!f2.lx || f2.lx.view !== 'peix-plop') return;
    lxTransitionTo('peix-pedreta', 'lx-transition--swap-img', swap, () => {
      f2.lx.blueAdventure = 'bubble';
      f2.lx.peixComplete = true;
      lxSaveStore({
        peixBubbleComplete: true,
        peixComplete: true,
        peixBlueNext: 'pedreta',
      });
      f2.lx.seqLock = false;
      if (state.place === 'attic') render();
    });
    if (state.place === 'attic') render();
  }, plopHold);
}

function lxPedretaStoneTap() {
  const lx = lxEnsure();
  if (lx.view !== 'peix-pedreta-amagada' || lx.seqLock) return;
  lxClearReturnGreet();
  lx.seqLock = true;
  lx.hintTarget = null;
  if (f2.lxHintTimer) clearTimeout(f2.lxHintTimer);
  if (f2.lxPeixPedretaTimer) clearTimeout(f2.lxPeixPedretaTimer);
  const swap = lxReducedMotion() ? 0 : LX_PEIX_SWAP_MS;
  lxTransitionTo('peix-pedreta-descoberta', 'lx-transition--swap-img', swap);
  const hold = lxReducedMotion() ? 80 : LX_PEIX_DESCOBERTA_MS;
  f2.lxPeixPedretaTimer = setTimeout(() => {
    f2.lxPeixPedretaTimer = 0;
    if (!f2.lx || f2.lx.view !== 'peix-pedreta-descoberta') return;
    lxTransitionTo('peix-pedreta-aqui', 'lx-transition--swap-img', swap, () => {
      f2.lx.blueAdventure = 'pedreta';
      f2.lx.peixComplete = true;
      lxSaveStore({
        peixPedretaComplete: true,
        peixComplete: true,
        peixBlueNext: 'bubble',
      });
      f2.lx.seqLock = false;
    });
    if (state.place === 'attic') render();
  }, hold + swap);
  if (state.place === 'attic') render();
}

function lxGoShelf() {
  lxClearTimers();
  const lx = lxEnsure();
  lx.hintTarget = null;
  if (lx.view === 'shelf') return;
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
      f2.lx.returnGreet = '';
      render();
      lxScheduleIdleHint('drac-abans');
      return true;
    case 'lx-drac-farina-replay':
      lxClearTimers();
      f2.lx.redAdventure = 'farina';
      f2.lx.view = 'drac-farina-amagada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      render();
      lxScheduleIdleHint('drac-farina-amagada');
      return true;
    case 'lx-eric-replay':
      lxClearTimers();
      f2.lx.greenAdventure = 'manta';
      f2.lx.view = 'verd';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      render();
      lxScheduleIdleHint('verd');
      return true;
    case 'lx-eric-eruga-replay':
      lxClearTimers();
      f2.lx.greenAdventure = 'eruga';
      f2.lx.view = 'verd-foradada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      render();
      lxScheduleIdleHint('verd-foradada');
      return true;
    case 'lx-peix-replay':
      lxClearTimers();
      f2.lx.blueAdventure = 'bubble';
      f2.lx.view = 'peix';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      render();
      lxScheduleIdleHint('peix');
      return true;
    case 'lx-peix-pedreta-replay':
      lxClearTimers();
      f2.lx.blueAdventure = 'pedreta';
      f2.lx.view = 'peix-pedreta-amagada';
      f2.lx.transition = '';
      f2.lx.seqLock = false;
      f2.lx.hintTarget = null;
      render();
      lxScheduleIdleHint('peix-pedreta-amagada');
      return true;
    default:
      return false;
  }
}

function lxOnLadder() {
  lxClearTimers();
  const lx = lxEnsure();
  lx.view = 'shelf';
  lx.transition = '';
  lx.seqLock = false;
  lx.hintTarget = null;
  lx.introPending = !lx.introDone;
  lxPreloadArt();
}

function lxOnLeaveAttic() {
  lxClearTimers();
  if (f2.lx) {
    f2.lx.transition = '';
    f2.lx.seqLock = false;
    f2.lx.hintTarget = null;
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

function lxBindExtras() {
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