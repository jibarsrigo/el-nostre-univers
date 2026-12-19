'use strict';
/* LA MÀQUINA DE FER FRASES — V1 (biblioteca / hub monstret) */
const MF_HUB_BG = 'imagenes/biblioteca.webp';
const MF_ROSSET_PREP = 'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp';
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
  const mf = jocs.maquinaFrases;
  clearTimeout(mf.timer);
  mf.animating = false;
  mf.sfxText = '';
  mf.target = null;
  mf.solved = false;
  mfClearEffect();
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

function mfPreviewLayersHtml() {
  const char = MF_SUBJECTS[0].img;
  const obj = MF_OBJECTS.find(x => x.id === 'magdalena').img;
  return `<img class="mf-hub-bg" src="${MF_HUB_BG}" alt="" decoding="async" draggable="false"><span class="mf-hub-overlay" aria-hidden="true"><span class="mf-hub-phrase">EN NUS FA CRÉIXER UNA MAGDALENA</span><span class="mf-hub-stage"><img class="mf-hub-char" src="${char}" alt="" decoding="async" draggable="false"><img class="mf-hub-obj" src="${obj}" alt="" decoding="async" draggable="false"></span><span class="mf-hub-slots"><span class="mf-hub-chip mf-hub-chip--on">EN NUS</span><span class="mf-hub-chip mf-hub-chip--on">CRÉIXER</span><span class="mf-hub-chip">MAGDALENA</span></span></span>`;
}

function mfHubThumbHtml() {
  return `<span class="jocs-lupa-card-thumb jocs-lupa-card-thumb--mf" aria-hidden="true">${mfPreviewLayersHtml()}</span>`;
}

function mfHubCardHtml() {
  return jocsLupaCard('mf-open', 'LA MÀQUINA DE FER FRASES', mfHubThumbHtml());
}

function mfPrepThumbHtml() {
  return `<div class="mf-prep-thumb-wrap mf-prep-preview-wrap" aria-hidden="true"><div class="mf-prep-preview">${mfPreviewLayersHtml()}</div></div>`;
}

function mfPrepGuideHtml() {
  const msg = 'INVENTA UNA FRASE O COPIA LA DEL REPTE. DESPRÉS, DONA-LI VIDA!';
  return `<div class="ombres-prep-guide ombres-prep-guide--entry mf-prep-guide"><div class="ombres-prep-guide-row"><figure class="ombres-prep-friend f2-pairs-friend f2-pairs-friend--mid" aria-hidden="true"><img src="${MF_ROSSET_PREP}" alt="" decoding="async" draggable="false"><figcaption>EN ROSSET</figcaption></figure><p class="ombres-prep-bubble" role="note">${msg}</p></div></div>`;
}

function mfPrepReadyHtml() {
  const titleId = 'mf-prep-title';
  const game = 'LA MÀQUINA DE FER FRASES';
  const primary = ombresLevelBtn('COMENÇAR', 'mf-prep-begin', 'primary');
  return `<div class="dif-ready dif-ready--mf-entry" role="region" aria-labelledby="${titleId}"><div class="dif-ready-card"><p id="${titleId}" class="dif-ready-title visually-hidden">${game}</p>${mfPrepThumbHtml()}${mfPrepGuideHtml()}<div class="dif-ready-btns ombres-level-btns ombres-level-btns--entry"><div class="ombres-level-btns-primary">${primary}</div></div></div></div>`;
}

function mfInventLabel(count) {
  const n = count | 0;
  return mfUpper() ? `HAS INVENTAT ${n} FRASES` : `Has inventat ${n} frases`;
}

function mfCaseToggleHtml() {
  const u = jocs.maquinaFrases.caseMode === 'upper' ? 'primary' : 'secondary';
  const l = jocs.maquinaFrases.caseMode === 'lower' ? 'primary' : 'secondary';
  return `<div class="mf-case-toggle" role="group" aria-label="Tipus de lletres">${ombresLevelBtn('MAJÚSCULES', 'mf-case-upper', u)}${ombresLevelBtn('minúscules', 'mf-case-lower', l)}</div>`;
}

function mfSlotBtn(kind, id, label, selected) {
  const sel = selected ? ' mf-slot-btn--on' : '';
  return `<button type="button" class="mf-slot-btn${sel}" aria-pressed="${selected}" data-mf-slot="${kind}" data-mf-id="${id}" ${jocs.maquinaFrases.animating || jocs.maquinaFrases.solved ? 'disabled' : ''}>${strip(label)}</button>`;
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
  const closed = showCast ? '' : ' mf-stage--preview';
  if (!showCast) objLayer = `<img class="mos-prop" src="${obj.img}" alt="">`;
  return `<div class="mf-stage${playing}${held}${closed}" data-mf-family="${fam || mf.slots.act}" data-mf-who="${mf.slots.who}">${curtain}<span class="mos-tip" role="status"></span>${sfx}${pop}<img class="mf-char" src="${subj.img}" alt="" decoding="async" draggable="false">${objLayer}</div>`;
}

function mfPlayHtml() {
  const mf = jocs.maquinaFrases;
  const phrase = mfBuildPhrase();
  const order = mf.slotOrder;
  const cols = `<div class="mf-slots">${mfSlotColumn('QUI?', 'who', order.who, mfLabelWho)}${mfSlotColumn('QUÈ FA?', 'act', order.act, mfLabelAct)}${mfSlotColumn('QUÈ?', 'obj', order.obj, id => mfObjLabels(id)[mf.slots.act === 'rain' ? 'plu' : 'sing'])}</div>`;
  const target = mf.target;
  const goal = target ? mfBuildPhrase(target) : mfInventLabel(mf.phrasesSeen.size);
  const label = target ? (mf.solved ? 'MOLT BÉ!' : `REPTE ${mf.round}/3`) : 'JOC LLIURE';
  const next = mf.solved ? (mf.round === 3 ? 'MÉS REPTES' : 'SEGÜENT REPTE') : 'DONA VIDA!';
  const mode = target ? 'JOC LLIURE' : 'REPTES';
  return `<section class="mos-machine">
    <header>${mfCaseToggleHtml()}<button data-action="mf-mode">${mode}</button></header>
    <div class="mos-goal" aria-live="polite"><b>${label}</b> ${strip(goal)}</div>
    <div class="mos-middle">${mfStageHtml()}${cols}</div>
    <div class="mos-line" aria-live="polite">${strip(phrase)}.</div>
    <footer><button data-action="mf-help" ${mf.solved ? "hidden" : ""}>${target?'UNA PISTA':'SORPRÈN-ME!'}</button>
    <button class="mos-gold" data-action="mf-dona-vida">${next}</button></footer>
  </section>`;
}

// Cada repte comença amb una, dues o tres peces per canviar.
function mfChallenge(round) {
  const mf = jocs.maquinaFrases;
  mfStartPlayPhrase();
  mf.round = round;
  mf.target = { ...mf.slots };
  for (const kind of mfShuffle(Object.keys(mf.slots)).slice(0, round)) {
    mf.slots[kind] = mf.slotOrder[kind].find(id => id !== mf.target[kind]);
  }
}

function mfHint() {
  const mf = jocs.maquinaFrases;
  if (!mf.target) {
    const old = mfComboKey();
    mfClearEffect();
    mfSurpriseSlots();
    if (old === mfComboKey()) mf.slots.obj = mf.slotOrder.obj.find(id => id !== mf.slots.obj);
    render();
    return;
  }
  const key = Object.keys(mf.target).find(k => mf.slots[k] !== mf.target[k]);
  app.querySelector('.mos-tip').textContent = key ? 'MIRA LA PARAULA QUE BRILLA!' : 'JA HO TENS! DONA VIDA A LA FRASE!';
  if (!key) return;
  const el = app.querySelector(`[data-mf-slot="${key}"][data-mf-id="${mf.target[key]}"]`);
  el?.classList.add('mos-hint');
}

function mfF2Wrap(stage, actions, prep) {
  if (prep) {
    return universVidrePrepScene(
      'LA MÀQUINA DE FER FRASES',
      stage,
      'biblioteca',
      'f2-scene--maquina-frases f2-scene--mf-prep'
    );
  }
  return `<div class="f2-scene mos-board mos-frases" style="${MM_BIB_BG}">${topbar(state.place)}${stage}</div>`;
}

function jocsMaquinaFrasesScene() {
  const mf = jocs.maquinaFrases;
  let stage = '';
  let actions = '';
  let prep = false;
  if (!mf.accessSeen && mf.phase === 'play') mf.phase = 'prep';
  if (mf.phase === 'prep') {
    stage = mfPrepReadyHtml();
    actions = '';
    prep = true;
  } else {
    stage = mfPlayHtml();
    actions = ombresLevelBtn('← MENÚ MONSTRET', 'monster-hub-go', 'secondary');
  }
  return mfF2Wrap(stage, actions, prep);
}

function monsterHubSceneWithMf() {
  const menu = `<div class="jocs-lupa-menu jocs-lupa-menu--monster">${jocsLupaCard('mm-open-joc', 'DONA MENJAR AL MONSTRET', mmHubThumbHtml())}${mfHubCardHtml()}</div>`;
  return f2Scene(
    'LLIBRES MOSSEGATS',
    menu,
    '',
    '',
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
  mf.timer = setTimeout(() => {
    mf.animating = false;
    if (state.place !== 'jocsMaquinaFrases') return;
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
  }
}

function mfDonaVida() {
  const mf = jocs.maquinaFrases;
  if (mf.animating || mf.phase !== 'play') return;
  mfClearEffect();
  if (mf.solved) {
    mfChallenge(mf.round % 3 + 1);
    render();
    return;
  }
  if (mf.target && mfComboKey() !== mfComboKey(mf.target)) {
    mfHint();
    return;
  }
  mfRunAnimation(() => {
    mf.solved = !!mf.target;
    mfRecordPhrase();
  });
}

function mfSetSlot(kind, id) {
  const mf = jocs.maquinaFrases;
  if (mf.animating || mf.solved || mf.slots[kind] === id) return;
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
  const machine = jocs.maquinaFrases;
  if (machine.animating && typeof id === 'string' && id.startsWith('mf-') && id !== 'mf-open') return;
  switch (id) {
    case 'mf-mode':
      if (machine.target) mfStartPlayPhrase();
      else mfChallenge(1);
      render();
      return;
    case 'mf-help':
      if (!machine.solved) mfHint();
      return;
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
      render();
      return;
    case 'mf-case-lower':
      jocs.maquinaFrases.caseMode = 'lower';
      render();
      return;
    case 'mf-dona-vida':
      mfDonaVida();
      return;
  }
  return actionMf(id);
};

const renderMf = render;
render = function () {
  renderMf();
  mfBind();
};