'use strict';
/* LA MÀQUINA DE FER FRASES — V1 (biblioteca / hub monstret) */
const MF_HUB_BG = 'imagenes/biblioteca.webp';
const MF_PREP_THUMB = 'imagenes/biblioteca.webp';
const MF_CELEBRATE_TARGET = 3;

const MF_SUBJECTS = [
  { id: 'nus', img: 'imagenes/personatges/personatge-nus.webp', upper: 'EN NUS', lower: 'En Nus' },
  { id: 'troc', img: 'imagenes/personatges/personatge-troc.webp', upper: 'EN TROC', lower: 'En Troc' },
  { id: 'laia', img: 'imagenes/personatges/personatge-bosc.webp', upper: 'LAIA', lower: 'Laia' }
];

const MF_OBJECTS = [
  {
    id: 'sabata',
    gender: 'f',
    img: 'imagenes/univers-assets/obj-sabata-gigant.webp',
    singUpper: 'SABATA',
    pluUpper: 'SABATES',
    singLower: 'sabata',
    pluLower: 'sabates'
  },
  {
    id: 'magdalena',
    gender: 'f',
    img: 'imagenes/univers-assets/obj-magdalena.webp',
    singUpper: 'MAGDALENA',
    pluUpper: 'MAGDALENES',
    singLower: 'magdalena',
    pluLower: 'magdalenes'
  },
  {
    id: 'aneguet',
    gender: 'm',
    img: 'imagenes/univers-assets/obj-aneguet-goma.webp',
    singUpper: 'ANEGUET',
    pluUpper: 'ANEGUETS',
    singLower: 'aneguet',
    pluLower: 'aneguets'
  },
  {
    id: 'pilota',
    gender: 'f',
    img: 'imagenes/univers-assets/obj-pilota-colors.webp',
    singUpper: 'PILOTA',
    pluUpper: 'PILOTES',
    singLower: 'pilota',
    pluLower: 'pilotes'
  },
  {
    id: 'corona',
    gender: 'f',
    img: 'imagenes/univers-assets/obj-corona-paper.webp',
    singUpper: 'CORONA',
    pluUpper: 'CORONES',
    singLower: 'corona',
    pluLower: 'corones'
  },
  {
    id: 'tassa',
    gender: 'f',
    img: 'imagenes/univers-assets/obj-tassa-orelles.webp',
    singUpper: 'TASSA',
    pluUpper: 'TASSES',
    singLower: 'tassa',
    pluLower: 'tasses'
  }
];

const MF_RAIN_COUNT = 10;

const MF_ACTIONS = [
  { id: 'grow', sfx: 'POF!' },
  { id: 'onHead', sfx: 'PATAPAM!' },
  { id: 'rain', sfx: 'PLOF!' }
];

if (!jocs.maquinaFrases) {
  jocs.maquinaFrases = {
    phase: 'prep',
    accessSeen: false,
    caseMode: 'upper',
    slots: { who: 'nus', act: 'grow', obj: 'magdalena' },
    slotOrder: { who: [], act: [], obj: [] },
    phrasesSeen: new Set(),
    celebrated: false,
    animating: false,
    sfxText: '',
    activeFamily: '',
    effectHeld: false
  };
}

function mfArticle(objId, upper) {
  const o = MF_OBJECTS.find(x => x.id === objId);
  const masc = o && o.gender === 'm';
  if (upper) return masc ? 'UN' : 'UNA';
  return masc ? 'un' : 'una';
}

function mfClearEffect() {
  jocs.maquinaFrases.effectHeld = false;
  jocs.maquinaFrases.activeFamily = '';
}

function mfRainLayers(obj) {
  let html = '';
  for (let i = 0; i < MF_RAIN_COUNT; i++) {
    const left = 8 + (i * 84) / (MF_RAIN_COUNT - 1);
    html += `<img class="mf-fx mf-fx--rain" style="left:${left}%" data-mf-rain="${i}" src="${obj.img}" alt="" decoding="async" draggable="false" aria-hidden="true">`;
  }
  return html;
}

function mfUpper() {
  return jocs.maquinaFrases.caseMode === 'upper';
}

function mfShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function mfComboKey(slots) {
  const s = slots || jocs.maquinaFrases.slots;
  return `${s.who}|${s.act}|${s.obj}`;
}

function mfNewPhraseOrders() {
  const mf = jocs.maquinaFrases;
  mf.slotOrder = {
    who: mfShuffle(MF_SUBJECTS.map(x => x.id)),
    act: mfShuffle(MF_ACTIONS.map(x => x.id)),
    obj: mfShuffle(MF_OBJECTS.map(x => x.id))
  };
}

function mfSurpriseSlots() {
  const who = MF_SUBJECTS[Math.floor(Math.random() * MF_SUBJECTS.length)].id;
  const act = MF_ACTIONS[Math.floor(Math.random() * MF_ACTIONS.length)].id;
  const obj = MF_OBJECTS[Math.floor(Math.random() * MF_OBJECTS.length)].id;
  jocs.maquinaFrases.slots = { who, act, obj };
}

function mfStartPlayPhrase() {
  mfNewPhraseOrders();
  mfSurpriseSlots();
}

function mfLabelWho(id) {
  const s = MF_SUBJECTS.find(x => x.id === id);
  return mfUpper() ? s.upper : s.lower;
}

function mfLabelAct(id) {
  const a = MF_ACTIONS.find(x => x.id === id);
  if (!a) return '';
  if (id === 'onHead') {
    return mfUpper() ? 'ES POSA AL CAP' : 'es posa al cap';
  }
  if (id === 'rain') {
    return mfUpper() ? 'FA PLOURE' : 'fa ploure';
  }
  return mfUpper() ? 'FA CRÉIXER' : 'fa créixer';
}

function mfObjLabels(id) {
  const o = MF_OBJECTS.find(x => x.id === id);
  if (!o) return { sing: '', plu: '' };
  return mfUpper()
    ? { sing: o.singUpper, plu: o.pluUpper }
    : { sing: o.singLower, plu: o.pluLower };
}

function mfBuildPhrase(slots) {
  const s = slots || jocs.maquinaFrases.slots;
  const qui = mfLabelWho(s.who);
  const { sing, plu } = mfObjLabels(s.obj);
  const upper = mfUpper();
  if (s.act === 'grow') {
    const verb = upper ? 'FA CRÉIXER' : 'fa créixer';
    const art = mfArticle(s.obj, upper);
    return `${qui} ${verb} ${art} ${sing}`;
  }
  if (s.act === 'onHead') {
    const verb = upper ? 'ES POSA' : 'es posa';
    const art = mfArticle(s.obj, upper);
    const cap = upper ? 'AL CAP' : 'al cap';
    return `${qui} ${verb} ${art} ${sing} ${cap}`;
  }
  const verb = upper ? 'FA PLOURE' : 'fa ploure';
  return `${qui} ${verb} ${plu}`;
}

function mfHubThumbHtml() {
  const char = MF_SUBJECTS[0].img;
  const obj = MF_OBJECTS.find(x => x.id === 'magdalena').img;
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--mf" aria-hidden="true"><img class="jocs-lupa-card-bg jocs-lupa-card-bg--mf" src="${MF_HUB_BG}" alt="" decoding="async" draggable="false"><span class="mf-hub-overlay" aria-hidden="true"><span class="mf-hub-phrase">EN NUS FA CRÉIXER UNA MAGDALENA</span><span class="mf-hub-stage"><img class="mf-hub-char" src="${char}" alt="" decoding="async" draggable="false"><img class="mf-hub-obj" src="${obj}" alt="" decoding="async" draggable="false"></span><span class="mf-hub-slots"><span class="mf-hub-chip mf-hub-chip--on">EN NUS</span><span class="mf-hub-chip mf-hub-chip--on">CRÉIXER</span><span class="mf-hub-chip">MAGDALENA</span></span></span></span>`;
}

function mfHubCardHtml() {
  return jocsLupaCard('mf-open', 'LA MÀQUINA DE FER FRASES', mfHubThumbHtml());
}

function mfPrepThumbHtml() {
  return `<div class="mf-prep-thumb-wrap" aria-hidden="true"><img class="dif-prep-scene mf-prep-thumb" src="${MF_PREP_THUMB}" alt="" decoding="async" draggable="false"></div>`;
}

function mfPrepGuideHtml() {
  const img = 'imagenes/personatges/personatge-monstret.webp';
  const msg = 'TRIA PARAULES I DONA VIDA A LA FRASE!';
  return `<div class="ombres-prep-guide ombres-prep-guide--entry mf-prep-guide"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${img}" alt="" decoding="async" draggable="false"></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`;
}

function mfPrepReadyHtml() {
  const titleId = 'mf-prep-title';
  const head = 'CONSTRUEIX FRASES BOGES';
  const game = 'LA MÀQUINA DE FER FRASES';
  const primary = ombresLevelBtn('COMENÇAR', 'mf-prep-begin', 'primary');
  return `<div class="dif-ready dif-ready--mf-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p class="dif-ready-game">${game}</p><p id="${titleId}" class="dif-ready-title">${head}</p>${mfPrepThumbHtml()}${mfPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}

function mfCelebrateHtml() {
  const head = 'TRES FRASES NOSTRES!';
  const sub = 'LA MÀQUINA BRILLA! POTS SEGUIR INVENTANT.';
  const primary = ombresLevelBtn('SEGUIR', 'mf-continue-after-celebrate', 'primary');
  const sec =
    ombresLevelBtn('FRASE NOVA', 'mf-new-phrase', 'secondary') +
    ombresLevelBtn('MENÚ MONSTRET', 'monster-hub-go', 'secondary');
  return `<div class="dif-done mf-done dif-done--round" role="region"><div class="dif-done-card dif-done-card--round"><p class="dif-done-headline">${head}</p><p class="mf-done-sub">${sub}</p><div class="ombres-level-btns dif-done-btns"><div class="ombres-level-btns-primary">${primary}</div><div class="ombres-level-btns-sec">${sec}</div></div></div></div>`;
}

function mfCaseToggleHtml() {
  const u = jocs.maquinaFrases.caseMode === 'upper' ? 'primary' : 'secondary';
  const l = jocs.maquinaFrases.caseMode === 'lower' ? 'primary' : 'secondary';
  return `<div class="mf-case-toggle" role="group" aria-label="Tipus de lletres">${ombresLevelBtn('MAJÚSCULES', 'mf-case-upper', u)}${ombresLevelBtn('minúscules', 'mf-case-lower', l)}</div>`;
}

function mfSlotBtn(kind, id, label, selected) {
  const sel = selected ? ' mf-slot-btn--on' : '';
  return `<button type="button" class="mf-slot-btn${sel}" data-mf-slot="${kind}" data-mf-id="${id}" ${jocs.maquinaFrases.animating ? 'disabled' : ''}>${strip(label)}</button>`;
}

function mfSlotColumn(title, kind, ids, labelFn) {
  const sel = jocs.maquinaFrases.slots[kind];
  const btns = ids.map(id => mfSlotBtn(kind, id, labelFn(id), id === sel)).join('');
  return `<div class="mf-slot-col"><p class="mf-slot-col-title">${title}</p><div class="mf-slot-col-btns">${btns}</div></div>`;
}

function mfStageHtml() {
  const mf = jocs.maquinaFrases;
  const subj = MF_SUBJECTS.find(x => x.id === mf.slots.who);
  const obj = MF_OBJECTS.find(x => x.id === mf.slots.obj);
  const fam = mf.activeFamily || (mf.effectHeld ? mf.slots.act : '');
  const showCast = mf.animating || mf.effectHeld;
  const sfx = mf.sfxText ? `<p class="mf-sfx" aria-live="polite">${strip(mf.sfxText)}</p>` : '';
  const pop = mf.animating && fam === 'grow' ? '<span class="mf-pop" aria-hidden="true">!</span>' : '';
  let objLayer = '';
  if (showCast) {
    objLayer =
      fam === 'rain'
        ? mfRainLayers(obj)
        : `<img class="mf-fx mf-fx--obj mf-fx--${fam}" src="${obj.img}" alt="" decoding="async" draggable="false" aria-hidden="true">`;
  }
  const curtain = '<div class="mf-curtain" aria-hidden="true"></div>';
  const playing = mf.animating ? ' mf-stage--play' : '';
  const held = mf.effectHeld ? ' mf-stage--hold' : '';
  const closed = showCast ? '' : ' mf-stage--closed';
  return `<div class="mf-stage${playing}${held}${closed}" data-mf-family="${fam || mf.slots.act}" data-mf-who="${mf.slots.who}">${curtain}${sfx}${pop}<img class="mf-char" src="${subj.img}" alt="" decoding="async" draggable="false">${objLayer}</div>`;
}

function mfPlayHtml() {
  const mf = jocs.maquinaFrases;
  const phrase = mfBuildPhrase();
  const order = mf.slotOrder;
  const cols = `<div class="mf-slots">${mfSlotColumn('QUI?', 'who', order.who, mfLabelWho)}${mfSlotColumn('QUÈ FA?', 'act', order.act, mfLabelAct)}${mfSlotColumn('QUÈ?', 'obj', order.obj, id => mfObjLabels(id).sing)}</div>`;
  const progress = `<p class="mf-progress" aria-live="polite">FRASES DIVERSES: ${mf.phrasesSeen.size} / ${MF_CELEBRATE_TARGET}</p>`;
  const phraseHtml = `<p class="mf-phrase" aria-live="polite">${strip(phrase)}</p>`;
  const cta = ombresLevelBtn('DONA VIDA!', 'mf-dona-vida', 'primary');
  const surprise = ombresLevelBtn('SORPRESA!', 'mf-surprise', 'secondary');
  const nova = ombresLevelBtn('FRASE NOVA', 'mf-new-phrase', 'secondary');
  return `<div class="mf-play-wrap"><div class="mf-play-inner"><div class="mf-play-top">${mfCaseToggleHtml()}${phraseHtml}</div><div class="mf-play-mid">${mfStageHtml()}${cols}</div>${progress}<div class="mf-play-btns ombres-level-btns"><div class="ombres-level-btns-primary">${cta}</div><div class="ombres-level-btns-sec">${surprise}${nova}</div></div></div></div>`;
}

function mfF2Wrap(stage, actions, prep) {
  const prepCls = prep ? ' f2-scene--mf-prep' : '';
  const title = prep ? '' : 'LA MÀQUINA DE FER FRASES';
  const titleHtml = title ? `<h2 class="mf-title">${title}</h2>` : '';
  const bg = `background-image:linear-gradient(90deg,#1d1536c4,#1d1536b8),url('${IMG('biblioteca')}');background-size:cover;background-position:center`;
  return `<div class="f2-scene f2-scene--maquina-frases${prepCls}" style="${bg}">${topbar(state.place)}<div class="f2-window f2-window--maquina-frases">${titleHtml}<div class="f2-illustrated f2-illustrated--maquina-frases">${stage}</div><div class="f2-actions f2-actions--maquina-frases">${actions}</div></div></div>`;
}

function jocsMaquinaFrasesScene() {
  const mf = jocs.maquinaFrases;
  let stage = '';
  let actions = '';
  let prep = false;
  if (!mf.accessSeen && mf.phase === 'play') mf.phase = 'prep';
  if (mf.phase === 'prep') {
    stage = mfPrepReadyHtml();
    actions = typeof ombresLevelBtn === 'function' ? ombresLevelBtn('↩ MENÚ MONSTRET', 'monster-hub-go', 'secondary') : f2back();
    prep = true;
  } else if (mf.phase === 'celebrate') {
    stage = mfCelebrateHtml();
    actions = '';
  } else {
    stage = mfPlayHtml();
    actions = ombresLevelBtn('← MENÚ MONSTRET', 'monster-hub-go', 'secondary');
  }
  return mfF2Wrap(stage, actions, prep || mf.phase === 'celebrate');
}

function monsterHubSceneWithMf() {
  const menu = `<div class="jocs-lupa-menu jocs-lupa-menu--monster">${jocsLupaCard('mm-open-joc', 'DONA MENJAR AL MONSTRET', mmHubThumbHtml())}${mfHubCardHtml()}</div>`;
  return f2Scene(
    'LLIBRES MOSSEGATS',
    menu,
    '<p>EL MONSTRET TÉ FAM DE PARAULES!</p>',
    f2btn('← BIBLIOTECA', 'monster-hub-library'),
    'biblioteca',
    'jocs-lupa'
  );
}

Object.assign(SCENES, { jocsMaquinaFrases: jocsMaquinaFrasesScene, monsterHub: monsterHubSceneWithMf });

function mfReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function mfRunAnimation(after) {
  const mf = jocs.maquinaFrases;
  const act = MF_ACTIONS.find(x => x.id === mf.slots.act);
  mf.activeFamily = mf.slots.act;
  mf.sfxText = act?.sfx || '';
  mf.animating = true;
  render();
  const ms = mfReducedMotion() ? 120 : 2200;
  setTimeout(() => {
    mf.animating = false;
    mf.sfxText = '';
    mf.effectHeld = true;
    mf.activeFamily = mf.slots.act;
    if (typeof after === 'function') after();
    render();
  }, ms);
}

function mfRecordPhrase() {
  const mf = jocs.maquinaFrases;
  mf.phrasesSeen.add(mfComboKey());
  if (!mf.celebrated && mf.phrasesSeen.size >= MF_CELEBRATE_TARGET) {
    mf.celebrated = true;
    mf.phase = 'celebrate';
    return true;
  }
  return false;
}

function mfDonaVida() {
  const mf = jocs.maquinaFrases;
  if (mf.animating || mf.phase !== 'play') return;
  mfClearEffect();
  mfRunAnimation(() => {
    mfRecordPhrase();
  });
}

function mfSetSlot(kind, id) {
  const mf = jocs.maquinaFrases;
  if (mf.animating) return;
  if (kind === 'who' && MF_SUBJECTS.some(x => x.id === id)) mf.slots.who = id;
  if (kind === 'act' && MF_ACTIONS.some(x => x.id === id)) mf.slots.act = id;
  if (kind === 'obj' && MF_OBJECTS.some(x => x.id === id)) mf.slots.obj = id;
  mfClearEffect();
  render();
}

function mfBind() {
  if (state.place !== 'jocsMaquinaFrases') return;
  app.querySelectorAll('[data-mf-slot]').forEach(el => {
    if (el.dataset.mfBound) return;
    el.dataset.mfBound = '1';
    el.addEventListener('click', () => mfSetSlot(el.dataset.mfSlot, el.dataset.mfId));
  });
}

const actionMf = action;
action = function (id) {
  switch (id) {
    case 'mf-open':
      mfStartPlayPhrase();
      jocs.maquinaFrases.accessSeen = false;
      jocs.maquinaFrases.phase = 'prep';
      go('jocsMaquinaFrases');
      return;
    case 'mf-prep-begin':
      jocs.maquinaFrases.accessSeen = true;
      jocs.maquinaFrases.phase = 'play';
      mfStartPlayPhrase();
      render();
      return;
    case 'mf-case-upper':
      jocs.maquinaFrases.caseMode = 'upper';
      if (!jocs.maquinaFrases.animating) mfClearEffect();
      render();
      return;
    case 'mf-case-lower':
      jocs.maquinaFrases.caseMode = 'lower';
      if (!jocs.maquinaFrases.animating) mfClearEffect();
      render();
      return;
    case 'mf-dona-vida':
      mfDonaVida();
      return;
    case 'mf-surprise':
      if (jocs.maquinaFrases.animating) return;
      mfSurpriseSlots();
      mfClearEffect();
      render();
      return;
    case 'mf-new-phrase':
      if (jocs.maquinaFrases.animating) return;
      mfStartPlayPhrase();
      jocs.maquinaFrases.phase = 'play';
      mfClearEffect();
      render();
      return;
    case 'mf-continue-after-celebrate':
      jocs.maquinaFrases.phase = 'play';
      render();
      return;
  }
  return actionMf(id);
};

const renderMf = render;
render = function () {
  renderMf();
  mfBind();
};