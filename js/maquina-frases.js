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
  mfStopFilm();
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
  const sfx = mf.sfxText ? `<p class="mf-sfx" aria-live="polite">${strip(mf.sfxText)}</p>` : '';
  const playing = mf.animating ? 'play' : mf.effectHeld ? 'hold' : 'preview';
  const film = playing === 'preview' ? '' : '<canvas class="mf-film" aria-hidden="true"></canvas>';
  return `<div class="mf-stage mf-stage--${playing}" data-mf-family="${mf.slots.act}" data-mf-who="${mf.slots.who}">
    <div class="mf-curtain" aria-hidden="true"></div>
    <span class="mos-tip" role="status"></span>${sfx}
    <img class="mf-char" src="${subj.img}" alt="" decoding="async" draggable="false">
    <img class="mos-prop" src="${obj.img}" alt="" decoding="async" draggable="false">
    ${film}
  </div>`;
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

function wordsHubCardHtml() {
  const thumb = `<span class="jocs-lupa-card-thumb words-hub-thumb" aria-hidden="true">
    <img src="imagenes/personatges/personatge-gat.webp" alt="" draggable="false">
    <span><b>G</b><b>?</b><b>T</b></span>
  </span>`;
  return jocsLupaCard('words-open', 'PARAULES SECRETES', thumb);
}

function monsterHubSceneWithMf() {
  const menu = `<div class="jocs-lupa-menu jocs-lupa-menu--monster">${jocsLupaCard('mm-open-joc', 'DONA MENJAR AL MONSTRET', mmHubThumbHtml())}${mfHubCardHtml()}${wordsHubCardHtml()}</div>`;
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

// Petit teatre. Només es dibuixa durant l'acció i en canviar la mida.
// Cada contacte té un instant i una posició comuns per al cos, l'aigua i la reacció.
const MF_CAST = {
  nus:  { cap: [.05,.817], catch: [.34,.936], jump: .052, lean: .135 },
  troc: { cap: [0,.798], catch: [0,.81], jump: .098, lean: -.14 },
  laia: { cap: [-.08,.861], catch: [-.151,.889], jump: .031, lean: .09 }
};
const MF_PROPS = {
  aneguet:   { bounce:.026, turns:.6,  tilt:.04,  light:'#ffd04c' },
  sabata:    { bounce:.042, turns:1.4, tilt:-.12, light:'#ff8d6e' },
  pilota:    { bounce:.242, turns:4.8, tilt:.24,  light:'#91eaca' },
  tassa:     { bounce:.031, turns:.45, tilt:.1,   light:'#ffa4db' },
  corona:    { bounce:.057, turns:1.2, tilt:.16,  light:'#ffe177' },
  magdalena: { bounce:.074, turns:.85, tilt:.12,  light:'#e7afff' }
};
// Instant, x i y de l'impacte, mida, costat.
const MF_SHOWER = [
  [1.15,.651,.755,.153,-1], [1.41,.858,.824,.166,1],
  [1.72,.548,.907,.145,1],  [1.99,.117,.893,.142,-1],
  [2.34,.738,.937,.187,-1]
];

function mfPaint(canvas, hero, prop, slots, t) {
  const {who, act, obj} = slots;
  const W=canvas.width, H=canvas.height, U=Math.min(W,H), g=canvas.getContext('2d');
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const mix=(a,b,p)=>a+(b-a)*p;
  const ramp=(a,b,x=t)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  const ease=(a,b,x)=>{const p=ramp(a,b,x);return p*p*(3-2*p)};
  const arc=p=>4*p*(1-p);
  const actor = MF_CAST[who], toy = MF_PROPS[obj], rain=act==='rain', head=act==='onHead';
  const ar=hero.naturalWidth/hero.naturalHeight, ratio=prop.naturalWidth/prop.naturalHeight;
  const fit=(width,height)=>Math.min(width*W,height*H*ratio);
  const preview=fit(.32,.5);
  g.clearRect(0,0,W,H);
  function oval(x,y,w,h,c) {
    if(w<=0||h<=0)return;
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill();
  }
  function halo(x,y,r,c) {
    if(r<=0)return;
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00');
    g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(x,y,r,c='#fff3b8') {
    if(r<=0)return;
    g.beginPath();g.moveTo(x,y-r);
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])g.quadraticCurveTo(x,y,x+dx*r*.78,y+dy*r);
    g.fillStyle=c;g.fill();
  }
  function burst(x,y,size,age,color,crumbs=false) {
    if(age<0||age>.56)return;
    const p=age/.56;
    for(let i=0;i<10;i++){
      const a=tau*i/10+.16, k=size*(.22+p*.92)*(i%2 ? .84:1);
      const dx=x+k*cos(a),dy=y+k*sin(a)*.72+size*(crumbs?p*p*.7:0);
      const r=size*.094*sin(Math.PI*p);
      if(crumbs)oval(dx,dy,r*.48,r*.4,['#ff99ad','#ffe071','#e2bdff'][i%3]);
      else star(dx,dy,r,i%2?'#fffac9':color);
    }
  }
  function sprite(img,x,y,w,h,angle,mirror=false) {
    // (x,y) és el punt de suport. Les il·lustracions conserven la proporció.
    g.save();g.translate(x,y);g.rotate(angle);if(mirror)g.scale(-1,1);
    g.drawImage(img,-w/2,-h,w,h);g.restore();
  }
  function drop(x,y,r,angle) {
    g.save();g.translate(x,y);g.rotate(angle);
    g.beginPath();g.moveTo(0,-r*1.8);g.bezierCurveTo(-r*.57,-r*.64,-r,0,-r*.83,r*.43);
    g.bezierCurveTo(-r*.66,r*1.23,r*.66,r*1.23,r*.83,r*.43);
    g.quadraticCurveTo(r,0,0,-r*1.8);g.fillStyle='#76dbff';g.fill();
    oval(-r*.28,r*.14,r*.24,r*.42,'#e4ffff');g.restore();
  }
  function ripple(x,y,rad,age) {
    if(age<0||age>.72)return;
    const p=age/.72;
    g.save();g.globalAlpha=1-p;g.strokeStyle='#c2ffff';g.lineWidth=.005*U;
    g.beginPath();g.ellipse(x,y,rad*(.16+.84*p),rad*(.06+.13*p),0,0,tau);g.stroke();g.restore();
  }
  function splash(x,y,size,age) {
    if(age<0||age>.67)return;
    const p=age/.67;
    ripple(x,y,size,age);
    // Cresta oberta i gotes amb velocitats i arcs independents.
    if(p<.6){
      const r=size*(.28+p),h=size*.54*arc(p/.6);
      g.save();g.translate(x,y);g.scale(r,h||.01);
      const water=g.createLinearGradient(0,-1,0,.1);
      water.addColorStop(0,'#d8ffff');water.addColorStop(.42,'#60d6fa');water.addColorStop(1,'#219adc80');
      g.fillStyle=water;g.beginPath();g.moveTo(-1,0);
      g.bezierCurveTo(-.88,-.22,-.68,-.59,-1.23,-.94);
      g.bezierCurveTo(-.52,-.98,-.69,-.02,-.43,-.46);
      g.quadraticCurveTo(-.57,-1.12,-.23,-.56);
      g.quadraticCurveTo(.06,.22,.29,-.62);
      g.quadraticCurveTo(.6,-1.18,.52,-.45);
      g.bezierCurveTo(.84,-.48,.69,-1.21,1.31,-.91);
      g.quadraticCurveTo(.82,-.72,1,0);g.quadraticCurveTo(0,.41,-1,0);g.fill();g.restore();
    }
    for(let i=0;i<9;i++){
      const q=Math.min(1,p*(1+(i%3)*.16)),dir=i%2?1 : -1;
      if(q<1)drop(x+dir*size*q*(.54+(i%5)*.17),y-size*arc(q)*(.53+.155*(i%4)),size*(.034+.016*(i%3))*(1-q*q),dir*(1.8-3*q));
    }
  }
  function pond(x,y,size,height) {
    if(size<1)return;
    g.save();g.translate(x,y);g.scale(size,height);
    const water=g.createLinearGradient(0,-1,0,1);
    water.addColorStop(0,'#5162a7');water.addColorStop(.53,'#287cba');water.addColorStop(.91,'#4ecad7');water.addColorStop(1,'#217cb6');
    g.beginPath();g.moveTo(-.89,-.26);
    g.bezierCurveTo(-.9,-.96,-.36,-.69,-.17,-.93);g.bezierCurveTo(.18,-1.21,.41,-.63,.66,-.69);
    g.bezierCurveTo(.93,-.76,1.12,-.03,.92,.16);g.bezierCurveTo(.99,.7,.68,.95,.43,.81);
    g.bezierCurveTo(.23,1.21,-.4,.99,-.61,.71);g.bezierCurveTo(-.98,.76,-1.1,.04,-.89,-.26);
    g.fillStyle=water;g.fill();g.strokeStyle='#91dbea';g.lineWidth=.019;g.stroke();
    g.clip();
    for(let j=0;j<7;j++){
      const x=.22*j-.63;
      oval(x,.03+.17*sin(9*x),.052,.69,'#c8f6ff0f');
      oval(x,.02,.015,.63,'#c8f6ff0d');
    }
    g.strokeStyle='#bfffffe0';g.lineWidth=.025;
    g.beginPath();g.moveTo(-.59,.64);g.bezierCurveTo(-.79,.64,-.94,.39,-.93,.17);
    g.moveTo(-.12,.83);g.quadraticCurveTo(.09,.997,.32,.81);g.stroke();
    for(let i=0;i<12;i++)oval(.82*sin(i*4.3),.72*cos(i*3.25),.04+(i%3)*.039,.021+(i%2)*.013,i%2?'#d4ffffbf':'#81f8ff9c');
    g.restore();
  }
  function cloud(x,y,k) {
    if(k<=0)return;
    g.save();g.translate(x,y);g.scale(k,k);
    const r=Math.min(.111*W,.102*H);
    const lobes=[[-2.58,.26,.56],[-1.85,-.03,.8],[-1.1,.12,.71],[-.5,-.13,1.02],[.46,.06,.84],[1.3,-.12,.91],[2.2,.14,.65],[2.87,.33,.46]];
    // Una sola silueta amb reflex superior de lluna i ombra de pluja.
    const body=new Path2D();
    for(const [dx,dy,s] of lobes){
      const cx=dx*W*.118,cy=(dy+.054*sin(t*5+dx))*r;
      body.moveTo(cx+s*r,cy);body.arc(cx,cy,s*r,0,tau);
    }
    body.rect(-.303*W,.12*r,.628*W,.48*r);
    const sky=g.createLinearGradient(0,-1.2*r,0,.93*r);
    sky.addColorStop(0,'#fff4cb');sky.addColorStop(.3,'#e9dafb');sky.addColorStop(.66,'#a39fe7');sky.addColorStop(1,'#5972bb');
    g.fillStyle=sky;g.fill(body);g.save();g.clip(body);
    for(let i=0;i<14;i++){
      const dx=(i*.052-.347)*W,dy=(.51+.17*sin(i*1.46+t*1.9))*r;
      halo(dx,dy,r*.59,'#5455a47d');
      halo(dx,dy-.4*r,r*.58,'#ffe7ff7f');
    }
    for(const [dx,dy,s] of lobes){
      const cx=dx*W*.118,cy=(dy+.054*sin(t*5+dx))*r;
      halo(cx-.23*s*r,cy-.48*s*r,s*r*.8,'#fffdf2c9');
      halo(cx+.2*s*r,cy+.64*s*r,s*r,'#796ac25f');
    }
    g.restore();g.lineWidth=U*.003;g.strokeStyle='#fff4d1a6';
    for(const [dx,dy,s] of lobes){
      g.beginPath();g.arc(dx*W*.118,(dy+.054*sin(t*5+dx))*r,.91*s*r,3.55,4.64);g.stroke();
    }
    g.restore();
  }

  const intro=ease(0,rain ? .63 : .77);
  const px=mix(W*.32,(rain ? .311:head ? .5 : .25)*W,intro);
  const py=mix(H*.84,(rain ? .827:head ? .873 : .816)*H,intro);
  const cw=mix(Math.min(W*.41,H*.68*ar),Math.min(W*(head ? .52:rain ? .418 : .385),H*(head ? .545 : .49)*ar),intro);
  const ch=cw/ar;
  const touch=rain?2.83:head?1.16:1.24;
  const age=t-touch;
  const lift=arc(ramp(0,.62)),react=arc(ramp(0,.43,age));
  const leap=rain?arc(ramp(1.34,1.89)):head?arc(ramp(.26,.86)):arc(ramp(1.1,1.67));
  const tilt=actor.lean*(.52*lift-(head||rain ? .76 : .48)*leap+sin(11*age)*react);
  const by=py+U*(.026*arc(ramp(0,.22))+.037*react-actor.jump*leap);
  const baseX=px+U*(rain ? .022:head?-.015 : -.016)*leap;
  function shadow(x,y,r) {
    if(r<=0)return;
    g.save();g.translate(x,y);g.scale(1,.18);halo(0,0,r*1.23,'#1b0a38b5');g.restore();
  }
  // Llum del teatret, circumscrita al requadre existent.
  g.save();g.globalAlpha=intro;
  halo(.6*W,.49*H,.59*U,rain?'#4987f96b':'#ff9b5845');
  for(let i=0;i<21;i++){
    const x=W*(.06+.885*(i*.618%1)),y=H*(.07+.65*(i*.393%1));
    star(x,y,U*(.004+.008*(1+sin(i*13+t*4))/2),i%2?'#ffdb9984':'#d6edff9e');
  }
  g.restore();

  if(rain){
    const spread=ease(1.03,2.42);
    pond(W*mix(.651,.517,spread),H*mix(.758,.856,spread),W*.469*Math.sqrt(spread),H*.127*spread);
    for(let i=0;i<5;i++){
      star(W*(.26+.123*i),H*(.941+.024*sin(2*i)),U*spread*(.005+.007*(1+sin(i*3+t*6))*.5),'#e9ffff');
    }
    cloud(W*mix(.574,.5,ease(.43,1.42)),H*(.143+.009*sin(6*t)),ease(.19,.64)*(1-ease(2.62,3.33)));
    for(let i=0;i<34;i++){
      const x=W*(.103+(i*.617%1)*.797),dur=.47+.041*(i%4),start=.62+(i%11)*.087;
      const tick=t-start, cycle=Math.floor(tick/dur),f=tick/dur-cycle;
      if(tick<0||start+cycle*dur>2.62)continue;
      const y=H*(.8+.098*sin(i*3.6));
      if(f<.93)drop(x,mix(.19*H,y,(f/.93)**1.5),U*(i%3+2)*.00287,.08);
      else if(y>H*.77&&spread>.49)ripple(x,y,.05*U,(f-.93)*7);
    }
  }
  shadow(px,py-.004*ch,cw*.431*intro);
  sprite(hero,baseX,by,cw,ch,tilt);
  const point=rain?actor.catch:actor.cap;
  const tx=baseX+point[0]*cw*cos(tilt)+point[1]*ch*sin(tilt);
  const ty=by+point[0]*cw*sin(tilt)-point[1]*ch*cos(tilt);
  function item(x,y,w,angle=0,flip=false){
    const r=w/(2*ratio);
    // Gira al voltant del centre, sense desplaçar el punt de caiguda.
    sprite(prop,x-r*sin(angle),y+r*(cos(angle)-1),w,2*r,angle,flip);
  }
  if(rain){
    // La peça que es veu mentre es llegeix es converteix en un núvol.
    if(t<.61){
      const p=ease(0,.61),w=preview*(1-p);
      halo(.77*W,mix(.54,.14,p)*H,.25*U*arc(p),'#ffd484b3');
      item(mix(.77,.617,p)*W,mix(.54,.14,p)*H+w/(2*ratio),w,-.52*arc(p));
    }
    burst(.67*W,.176*H,.21*U,t-.35,toy.light);
    for(const [land,x,y,sz,dir] of MF_SHOWER){
      const a=t-land,fall=ramp(-.58,0,a),f=fall*fall;
      if(!fall)continue;
      const w=fit(sz,sz*1.15),duck=obj==='aneguet',ball=obj==='pilota';
      const bounce=ball ? .53:duck ? .42 : .29;
      const hop=arc(ramp(0,bounce,a))+.32*arc(ramp(bounce,1.62*bounce,a));
      const afloat=duck||obj==='corona';
      const drift=afloat?sin(5*a)*.016:ball ? .009 : .005;
      const dx=dir*mix(.023*(1-f),drift,ease(0,.55,a));
      const lift=afloat?sin(10*a)*.009:0;
      const iy=mix(.19,y,f)*H-U*(toy.bounce*hop+lift*ease(0,.2,a));
      const ix=(x+dx)*W;
      if(a>=0){
        shadow(ix,y*H-w*.013,w*.51);
        ripple(ix,y*H,w*.53,a%1);
        if(duck)oval(ix,y*H+w*.05,w*.32,w*.037,'#d7faffaa');
      }
      g.save();g.globalAlpha=ease(0,.18,fall);
      item(ix,iy,w*mix(.27,1,ease(0,.72,fall)),dir*(toy.turns*(1-f)+toy.tilt*(1+hop)+lift*7),duck&&x<.65);
      g.restore();
      if(a>0){
        oval(ix,y*H+.003*H,w*.35,.005*H,'#95eeffb3');
        oval(ix-w*.19,y*H+.002*H,w*.115,.0027*H,'#ffffffd4');
      }
      splash(x*W,y*H,w*(obj==='sabata'?1.12 : .84),a);
      if(ball)splash(ix,y*H,w*.58,a-bounce);
      if(obj==='tassa')splash(ix,y*H-w*.649,w*.89,a-.19);
      if(obj==='magdalena'||obj==='corona')burst(ix,y*H-w*.43,w*.78,a,toy.light,obj==='magdalena');
    }
  }
  if(head||rain){
    // Darrer objecte. En Nus l'atura amb una mà, en Troc amb les banyes i Laia amb el monyo.
    const p=ramp(-.53,0,age),w=fit(rain ? .148 : .273,rain ? .146 : .212);
    const hops=arc(ramp(0,.35,age))+.28*arc(ramp(.35,.56,age));
    const h=toy.bounce*.43+(who==='troc'?.061 : .028);
    const top=ty-Math.min(h*U,Math.max(0,ty-w/ratio-.025*H))*hops;
    if(rain&&p>0){
      item(tx+U*.066*(1-p),mix(.142*H,top,p*p),w*ease(0,.52,p),tilt+toy.tilt*(1-p+hops));
    }else if(head){
      const q=ease(.06,1.16),width=mix(preview,w,q);
      const base=.54*H+preview*.5/ratio;
      const peak=Math.max(width/ratio+.04*H,.245*H);
      const y=q<.65?mix(base,peak,1-(1-q/.65)**2):mix(peak,top,((q-.65)/.35)**2);
      item(mix(.77*W,tx,q),y,width,tilt-.28*arc(q)+toy.tilt*hops);
    }
    burst(tx,ty,w*.94,age,toy.light);
    if(age>.26)star(tx+w*.35,top-w/ratio*.92,.026*U*arc(ramp(.26,.79,age)));
  } else {
    // Es fa petit abans de créixer. El peu de l'objecte es manté a terra.
    const seed=ease(0,.56),grow=ease(.66,1.24);
    const w=mix(preview,fit(.117,.14),seed)+grow*(fit(.482,.60)-fit(.117,.14))*(1+.075*arc(ramp(.91,1.38))-.052*arc(ramp(1.38,1.74)));
    const x=W*mix(.77,.707,seed),y=mix(.54*H+preview*.5/ratio,.845*H,seed);
    const cx=px+cw*.32,cy=py-ch*.7;
    for(let i=0;i<8;i++){
      const p=ramp(.18,.77,t+i*.029);
      star(mix(cx,x,p),mix(cy,y,p)-U*.19*arc(p),U*arc(p)*(.023-i*.0018));
    }
    halo(x,y-w/ratio*.51,w*.87,toy.light+'6b');
    shadow(x,y,w*.48);item(x,y,w,-toy.tilt*react);
    burst(x,y-w/ratio*.58,w*.65,t-1.02,toy.light);
  }
}

// Un sol rellotge per a la imatge, l'onomatopeia i el final de frase.
// No hi ha cap interval de repòs. Una sortida anul·la també el final pendent.
let mfFilm = null;
function mfStopFilm() {
  if (!mfFilm) return;
  cancelAnimationFrame(mfFilm.frame);
  mfFilm.observer?.disconnect();
  mfFilm = null;
}
function mfSyncFilm() {
  const mf = jocs.maquinaFrases;
  const stage = state.place === 'jocsMaquinaFrases' && app.querySelector('.mf-stage');
  const movie = stage && stage.querySelector('canvas');
  if (!movie) {
    mfStopFilm();
    if (mf.animating) {
      mf.animating = false;
      mf.sfxText = '';
      mfClearEffect();
    }
    return;
  }
  const previous = mfFilm;
  mfStopFilm();
  const view = mfFilm = {
    time: previous?.time || 0, after: previous?.after, frame: 0, last: 0, wait: performance.now()
  };
  const hero = stage.querySelector('.mf-char');
  const prop = stage.querySelector('.mos-prop');
  const sfx = stage.querySelector('.mf-sfx');
  const end = mf.slots.act === 'rain' ? 3.77 : 2.14;
  function paint(now) {
    if (mfFilm !== view) return;
    if (!movie.isConnected || state.place !== 'jocsMaquinaFrases') { mfSyncFilm(); return; }
    const done = mf.effectHeld || mfReducedMotion();
    if ((!hero.complete || !prop.complete) && now - view.wait < 2600) {
      view.frame = requestAnimationFrame(paint);
      return;
    }
    const ready = hero.complete && prop.complete && hero.naturalWidth && prop.naturalWidth && movie.getContext('2d');
    if (!ready || done) view.time = end;
    else if (view.last) view.time = Math.min(end, view.time + Math.min(.1, (now - view.last) / 1000));
    view.last = now;
    if (ready) {
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(movie.clientWidth * scale), h = Math.round(movie.clientHeight * scale);
      if (w && h) {
        if (movie.width !== w || movie.height !== h) { movie.width = w; movie.height = h; }
        mfPaint(movie, hero, prop, mf.slots, view.time);
        stage.classList.add('mf-drawn');
      }
    }
    if (sfx) {
      const p = (view.time - 1.08) / .75;
      sfx.style.opacity = done ? 0 : Math.max(0, Math.min(1, 6*p, 4*(1-p)));
    }
    if (view.time < end) {
      view.frame = requestAnimationFrame(paint);
    } else if (mf.animating) {
      mf.animating = false;
      mf.sfxText = '';
      mf.effectHeld = true;
      view.after?.();
      render();
    }
  }
  if (typeof ResizeObserver === 'function') {
    view.observer = new ResizeObserver(() => {
      if (view === mfFilm && mf.effectHeld && hero.complete && prop.complete) paint(performance.now());
    });
    view.observer.observe(movie);
  }
  if (hero.complete && prop.complete) paint(performance.now());
  else view.frame = requestAnimationFrame(paint);
}

function mfRunAnimation(after) {
  const mf = jocs.maquinaFrases;
  mfStopFilm();
  mfFilm = { after, time: 0, frame: 0 };
  mf.sfxText = MF_ACTIONS.find(x => x.id === mf.slots.act)?.sfx || '';
  mf.animating = true;
  render();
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
  if (mfFilm || (state.place === 'jocsMaquinaFrases' && jocs.maquinaFrases.effectHeld)) mfSyncFilm();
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