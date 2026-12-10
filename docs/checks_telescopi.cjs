const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const root = { innerHTML: '', querySelectorAll() { return []; }, querySelector() { return null } };
const store = new Map();
let listenerAdds = 0;
const makeNode = () => ({
  className: '',
  style: {},
  textContent: '',
  isConnected: false,
  offsetWidth: 0,
  append() {},
  remove() {},
  setAttribute() {},
  addEventListener() { listenerAdds += 1; },
  dataset: {},
  cloneNode() { return makeNode(); },
  querySelector() { return null; },
  querySelectorAll() { return []; },
  replaceWith() {},
  insertAdjacentHTML() {},
  classList: { add() {}, remove() {}, filter: () => [], forEach() {} },
  contains: () => false,
  closest: () => null,
  getBoundingClientRect: () => ({ x: 0, y: 0, width: 44, height: 44 }),
});

const telJSON = () => JSON.parse(fs.readFileSync('data/telescopi.json', 'utf8'));

/** Normalitza HTML de botons (p. ex. `<br>` a 2 línies) per comprovar literals de text. */
function telBtnTextNorm(html) {
  return String(html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
const panPath = telJSON().panorama;

assert(fs.existsSync(panPath), `panorama asset: ${panPath}`);

const telCfg = telJSON();
assert(fs.existsSync(telCfg.ocular), `ocular asset: ${telCfg.ocular}`);
telCfg.discovers.filter((d) => d.asset).forEach((d) => {
  assert(fs.existsSync(d.asset), `discover ${d.id}: ${d.asset}`);
});
assert(fs.existsSync(telCfg.ui?.destell), `destell asset: ${telCfg.ui?.destell}`);
assert(fs.existsSync(telCfg.castell?.revealAsset), `castell reveal: ${telCfg.castell?.revealAsset}`);

const fetchMock = (u) => {
  const s = String(u);
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve(s.includes('telescopi') ? telJSON() : {}),
  });
};

const body = { append() {}, querySelector() { return null }, remove() {}, classList: { toggle() {} } };
const ctx = vm.createContext({
  document: {
    getElementById: () => root,
    body,
    addEventListener() {},
    fullscreenEnabled: false,
    fullscreenElement: null,
    querySelector() { return null },
    createElement: makeNode,
  },
  localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  fetch: fetchMock,
  window: { devicePixelRatio: 1 },
  ResizeObserver: class { observe() {} },
  setTimeout(cb, ms) { if (ms >= 5000) return; cb(); },
  clearTimeout() {},
  performance: { now: () => 1000 },
  Promise,
  Math,
  JSON,
  String,
  Number,
  Array,
  Object,
  Error,
  Image: class { decode() { return Promise.resolve(); } },
  console,
  matchMedia: () => ({ matches: false }),
});

function run(s) { return vm.runInContext(s, ctx); }

for (const file of ['app', 'fase2', 'activitats', 'telescopi']) {
  run(fs.readFileSync(`js/${file}.js`, 'utf8'));
}

async function checkSession(withCatalog) {
  store.clear();
  run('memCompleted.clear(); state.unlocked = {};');
  ctx.catalog = withCatalog ? JSON.parse(fs.readFileSync('data/activitats.json', 'utf8')) : null;
  run('activitatsReg.data = catalog; tel.data = ' + JSON.stringify(telCfg) + '; tel.ready = true;');
  run('go("tower"); hotspot("telescope");');
  assert(root.innerHTML.includes('MIRA EL CEL! QUINS SECRETS HI TROBAREM?'));
  await run('action("tel-prep-begin")');
  assert(root.innerHTML.includes('0/6'));
  for (let i = 0; i < 6; i++) run('action("tel-next")');
  assert.equal(run('tel.found.size'), 0);
  run('action("tel-castle")');
  assert.equal(run('tel.phase'), 'explore');
  for (let i = 0; i < 6; i++) {
    run('action("tel-observe"); action("tel-observe");');
    assert.equal(run('tel.found.size'), i + 1);
    run('action("tel-next")');
  }
  run('render();');
  assert(root.innerHTML.includes('SECRETS'));
  assert(root.innerHTML.includes('6/6'));
  assert(!root.innerHTML.includes('data-action="tel-castle"'));
  assert(root.innerHTML.includes('TORNA A SA NAU!'));
  run('action("tel-castle"); action("tel-journey-start"); telStartJourney("castle"); telStartJourney("ship");');
  assert.equal(run('tel.phase'), 'explore');
  run('action("tel-prev"); action("tel-secret--motor");');
  assert.equal(run('tel.phase'), 'explore', 'radio message required even with six secrets');
  run('action("tel-secret--antenna"); action("tel-secret--motor");');
  assert.equal(run('tel.phase'), 'journey');
  assert.equal(run('tel.journeyOrigin'), 'ship');
  assert(root.innerHTML.includes('COMENÇA ES VIATGE!'));
  run('action("back"); action("tel-secret--motor");');
  assert.equal(run('tel.phase'), 'journey');
  assert(JSON.parse(store.get('nostre-fase1-records')).telescope);
  assert.equal(JSON.parse(store.get('nostre-activitats-sessions-v1')).telescopi.completedSessionIds.length, 1);
  run('action("back"); action("back"); hotspot("telescope");');
  await run('action("tel-prep-begin")');
  assert(root.innerHTML.includes('0/6'));
}

async function checkSecretsV15() {
  store.clear();
  run('memCompleted.clear(); state.unlocked = {}; tel.secrets = null;');
  ctx.catalog = JSON.parse(fs.readFileSync('data/activitats.json', 'utf8'));
  run('activitatsReg.data = catalog; tel.data = ' + JSON.stringify(telCfg) + '; tel.ready = true;');
  run('go("tower"); hotspot("telescope");');
  await run('action("tel-prep-begin")');
  const specialA = run('tel.secrets.lluna.specialId');
  assert(specialA, 'special crater at game start');
  const again = run('tel.secrets.lluna.specialId');
  assert.equal(specialA, again);
  run('action("tel-observe"); render();');
  assert.equal(run('tel.found.size'), 1);
  assert(root.innerHTML.includes('tel-secrets--lluna'));
  assert(!root.innerHTML.includes('tel-secret-fx--special'), 'special halo only after star');
  assert(root.innerHTML.includes('tel-secret-fx--crater-hint'), 'neutral hint on undiscovered special');
  listenerAdds = 0;
  for (let i = 0; i < 6; i++) run('telRefreshObjectLayer();');
  const bindsAfterRefresh = listenerAdds;
  run(`telSecret("${specialA}"); render();`);
  assert(run('tel.secrets.lluna.starFound'));
  assert(root.innerHTML.includes('tel-lluna-star'));
  assert(root.innerHTML.includes('tel-secret-fx--special'));
  for (const id of telCfg.secrets.telescope_lluna.craters.map(c => c.id)) run(`telSecret("${id}");`);
  run('render();');
  assert.equal(run('tel.secrets.lluna.marked.size'), 4, 'TEL7: persistent independent crater marks');
  assert.equal((root.innerHTML.match(/tel7-crater-marked/g) || []).length, 4);
  assert.equal((root.innerHTML.match(/class="tel-lluna-star"/g) || []).length, 1);
  run(`telSecret("${specialA}");`);
  assert.equal(run('tel.secrets.lluna.starFound'), true);
  assert(bindsAfterRefresh <= 8, `secret bind should stay bounded, got ${bindsAfterRefresh}`);
  const c0 = run('telCraterPulseKeyframes("c0")');
  const c1 = run('telCraterPulseKeyframes("c1")');
  assert.notDeepStrictEqual(c0, c1, 'crater c0 vs c1 differentiated');
  for (let i = 0; i < 3; i++) run('action("tel-next")');
  run('action("tel-observe"); render();');
  assert(run('tel.found.has("telescope_constel")'));
  const starIds = telCfg.secrets.telescope_constel.stars.map((s) => s.id);
  for (const id of starIds) run(`telSecret("${id}");`);
  run('render();');
  assert.equal(run('tel.secrets.rosset.lit.size'), 8);
  assert(run('tel.secrets.rosset.constellationDone'));
  assert(root.innerHTML.includes('tel-secrets--rosset-all'));
  const patterns = new Set();
  for (let i = 0; i < 12; i++) {
    const p = run('telNauPickPattern();');
    patterns.add(`${p.pulses}-${p.sway}`);
  }
  assert(patterns.size >= 2, 'nau pattern variety');
  run('tel.secrets.nau.lastPattern = { pulses: 2, sway: true };');
  const picked = run('telNauPickPattern();');
  assert(!(picked.pulses === 2 && picked.sway === true), 'nau pick skips identical consecutive pattern');
  run('++tel.entry; telCancelShift();');
  assert.equal(run('tel.shiftBusy'), false);
}

function checkDiscoverSizes() {
  const cometa = telCfg.discovers.find((d) => d.id === 'telescope_cometa');
  const jup = telCfg.discovers.find((d) => d.id === 'telescope_jupiter');
  assert(cometa.size >= 68 && cometa.size <= 70, `cometa size ~−20% (86→68.8): ${cometa.size}`);
  assert.strictEqual(jup.size, 46, 'TEL7: Jupiter starts at 46%');
  assert.strictEqual(jup.reactionMs, 2400, 'TEL7: Jupiter growth hold and return');
  assert.strictEqual(cometa.reactionMs, 5000, 'TEL13: comet diagonal sweep ~5s');
}

function checkTel13CometCss() {
  const css = fs.readFileSync('css/telescopi.css', 'utf8');
  assert(css.includes('tel-react-cometa 5000ms'), 'TEL13 comet reaction duration');
  assert(css.includes('translate(44%, -36%)'), 'TEL13 comet enters top-right');
  assert(css.includes('translate(-44%, 36%)'), 'TEL13 comet exits bottom-left');
}

function checkTel13NauMessage() {
  store.clear();
  run('memCompleted.clear(); state.unlocked = {}; tel.secrets = null; tel.data = ' + JSON.stringify(telCfg) + '; tel.ready = true;');
  run('tel.phase = "explore"; tel.index = 5; tel.found = new Set(["telescope_nau"]); telSecretsEnsure(); render();');
  assert.equal(run('telCaptionText()'), 'HEM REBUT UN MISSATGE!');
  assert(run('telNauCaptionExtra()').includes('TOCA S') && run('telNauCaptionExtra()').includes('ANTENA'));
  assert(!run('telNauCaptionExtra()').includes('CASTELL'));
  run('telSecret("antenna"); render();');
  assert(run('tel.secrets.nau.messageReceived'));
  assert.equal(run('telCaptionText()'), 'HEM TROBAT UNA COSA MOLT ESPECIAL!');
  run('tel.found = new Set(telCfg().discovers.map(d=>d.id)); render();');
  assert(run('telNauJourneyReady()'));
  assert(run('telNauCaptionExtra()').includes('TOCA ES MOTOR PER PARTIR!'));
  run('tel.secrets = null; telSecretsEnsure();');
  assert.equal(run('tel.secrets.nau.messageReceived'), false, 'fresh session resets nau message');
}

const TEL_APPROVED_FACTS = {
  telescope_lluna: 'VEUS ELS CRÀTERS DE LA LLUNA?',
  telescope_saturn: 'SATURN TÉ ANELLS!',
  telescope_cometa: 'MIRA QUINA COA MÉS LLARGA!',
  telescope_constel: 'HEM DIBUIXAT EN ROSSET AMB ESTRELLES!',
  telescope_jupiter: 'JÚPITER ÉS EL PLANETA MÉS GROS DEL SISTEMA SOLAR!',
  telescope_nau: 'ENS FA LLUMS! ON DEU ANAR?',
};

function checkCartelasLiterals() {
  const invites = telCfg.discovers.map((d) => d.invite);
  assert(invites.includes('TOCA LA LLUNA!'));
  assert.strictEqual(telCfg.copy.reveal, 'MIRA ENTRE ELS NÚVOLS!');
  assert.strictEqual(telCfg.copy.final, 'HAS TROBAT EL CASTELL ENTRE ELS NÚVOLS!');
  telCfg.discovers.forEach((d) => {
    assert.strictEqual(d.fact, TEL_APPROVED_FACTS[d.id], `JSON fact ${d.id}`);
  });
  store.clear();
  run('memCompleted.clear(); state.unlocked = {}; tel.data = ' + JSON.stringify(telCfg) + '; tel.ready = true; tel.phase = "explore"; tel.index = 2; tel.found = new Set(["telescope_cometa"]);');
  assert.equal(run('telCaptionText()'), TEL_APPROVED_FACTS.telescope_cometa, 'caption independent of stale JSON read');
}

function checkSkyCss() {
  const css = fs.readFileSync('css/telescopi.css', 'utf8');
  assert(css.includes('width: 320%'), 'panorama overscan for sky cover');
  assert(!css.includes('#2a1848'), 'no lila gradient substitute on .tel-sky');
}

function checkShiftPanelOpaque() {
  const css = fs.readFileSync('css/telescopi.css', 'utf8');
  assert(css.includes('TEL12'), 'TEL12 fons shift block');
  assert(/\.stage:has\(\.tel-game\)[\s\S]*background-color:\s*#201537/.test(css), 'stage lila opaque during explore');
  assert(css.includes('.tel-shift-layer::before'), 'shift layer sky backing inside ocular');
}

function checkSecretProximityPick() {
  const root = makeNode();
  const mkHit = (id, x, y, w, h) => {
    const n = makeNode();
    n.dataset = { action: `tel-secret--${id}` };
    n.classList.contains = () => false;
    n.getBoundingClientRect = () => ({ x, y, width: w, height: h });
    n.closest = (sel) => (sel === '.tel-secret-hit' ? n : null);
    return n;
  };
  const near = mkHit('near', 100, 100, 20, 20);
  const far = mkHit('far', 200, 100, 20, 20);
  root.querySelectorAll = () => [near, far];
  ctx.testRoot = root;
  const picked = run('telPickSecretHit(testRoot, 118, 110)');
  assert.equal(picked, near, 'telPickSecretHit prefers nearest hotspot within pad');
}

function checkSecretProximityDispatch() {
  const root = makeNode();
  const mkHit = (id, x, y, w, h) => {
    const n = makeNode();
    n.dataset = { action: `tel-secret--${id}` };
    n.getBoundingClientRect = () => ({ x, y, width: w, height: h });
    n.closest = (sel) => (sel === '.tel-secret-hit' ? n : null);
    return n;
  };
  const top = mkHit('top', 100, 100, 44, 44);
  const near = mkHit('near', 108, 108, 18, 18);
  root.querySelectorAll = () => [top, near];
  ctx.testRoot = root;
  ctx.telTestPick = null;
  run('const _telSecretProx = telSecret; telSecret = function(id) { telTestPick = id; };');
  ctx.testEv = {
    clientX: 110,
    clientY: 110,
    target: top,
    stopPropagation() {},
    preventDefault() {},
  };
  assert(run('telOnSecretPointer(testEv, testRoot)'));
  assert.equal(ctx.telTestPick, 'near', 'proximity pick overrides topmost target');
  run('telSecret = _telSecretProx;');
}

function checkShiftAnimGenIndependent() {
  run('tel.shiftBusy = true;');
  const ag = run('tel.animGen');
  const sg = run('tel.shiftGen');
  run('telCancelShift();');
  assert(run('tel.shiftGen') > sg, 'telCancelShift bumps shiftGen');
  assert.equal(run('tel.animGen'), ag, 'telCancelShift must not bump animGen');
}

function checkNauRepeatSpriteLayer() {
  const src = fs.readFileSync('js/telescopi.js', 'utf8');
  assert(src.includes('spr.animate(seq'), 'TEL-16: nau repeat on inner sprite');
  assert(!/wrap\.animate\(seq/.test(src), 'TEL-16: do not animate object-wrap transform');
}

function checkSecretCounterAndPaint() {
  const css = fs.readFileSync('css/telescopi.css', 'utf8');
  assert(css.includes('.tel-count-group') && css.includes('.tel-count-title'));
  assert(!css.includes('.tel-castle-cta'), 'no obsolete cloud CTA');
  assert(run('telPaintShiftEnabled()'), 'paint is the only shift motor');
}

function checkFirstDiscoveryObserve() {
  store.clear();
  run('memCompleted.clear(); state.unlocked = {}; tel.secrets = null; tel.data = ' + JSON.stringify(telCfg) + '; tel.ready = true;');
  run('go("tower"); hotspot("telescope"); tel.phase = "explore"; tel.index = 0; tel.found.clear(); telSecretsEnsure(); render();');
  assert.equal(run('tel.found.size'), 0);
  run('action("tel-observe");');
  assert.equal(run('tel.found.size'), 1, 'TEL-02 first observe marks discovery');
}

(async () => {
  checkDiscoverSizes();
  checkTel13CometCss();
  checkTel13NauMessage();
  checkSkyCss();
  checkShiftPanelOpaque();
  checkSecretCounterAndPaint();
  checkNauRepeatSpriteLayer();
  checkShiftAnimGenIndependent();
  checkSecretProximityPick();
  checkSecretProximityDispatch();
  checkFirstDiscoveryObserve();
  checkCartelasLiterals();
  await checkSession(true);
  await checkSession(false);
  await checkSecretsV15();
  console.log('checks_telescopi.cjs OK');
})().catch(err => { console.error(err); process.exitCode = 1; });