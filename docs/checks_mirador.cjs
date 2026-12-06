const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const mbJSON = () => JSON.parse(fs.readFileSync('data/mirador-bosc.json', 'utf8'));
const mbCfg = mbJSON();

const webps = fs.readdirSync('imagenes/mirador-bosc').filter((f) => f.endsWith('.webp'));
assert.equal(webps.length, 37, '37 webp mirador-bosc');

const hub = mbCfg.hub || {};
assert(fs.existsSync(hub.hubDay), hub.hubDay);
assert(fs.existsSync(hub.marc), hub.marc);
Object.values(mbCfg.corners || {}).forEach((c) => {
  assert(fs.existsSync(c.bg), `corner bg ${c.title}`);
  (c.steps || []).forEach((st) => {
    (st.layers || []).forEach((l) => {
      if (l.asset && !l.asset.includes('personatges')) assert(fs.existsSync(l.asset), l.asset);
    });
    if (st.nest) assert(fs.existsSync(st.nest), st.nest);
  });
  if (c.bgDeep) assert(fs.existsSync(c.bgDeep), c.bgDeep);
});

const elProto = { addEventListener() {}, click() {}, dataset: {}, style: { setProperty() {} } };
const root = {
  innerHTML: '',
  querySelectorAll() { return []; },
  querySelector() { return null },
  appendChild(n) { return n; },
  ...elProto,
};
const store = new Map();
const makeNode = () => ({
  className: '',
  style: { setProperty() {} },
  textContent: '',
  append() {},
  remove() {},
  setAttribute() {},
  addEventListener() {},
  dataset: {},
  clientWidth: 800,
  clientHeight: 450,
  getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 450 }; },
});

const fetchMock = (u) => Promise.resolve({ ok: true, json: () => Promise.resolve(String(u).includes('mirador') ? mbJSON() : {}) });
const body = { append() {}, querySelector() { return null }, remove() {}, classList: { toggle() {} } };

const ctx = vm.createContext({
  document: {
    getElementById: () => root,
    body,
    addEventListener() {},
    fullscreenEnabled: false,
    fullscreenElement: null,
    querySelector: (s) => root.querySelector(s),
    createElement: makeNode,
  },
  localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
  fetch: fetchMock,
  window: { devicePixelRatio: 1 },
  ResizeObserver: class { observe() {} },
  setTimeout(cb, ms) { if (ms >= 5000) return; cb(); },
  clearTimeout() {},
  Promise,
  Math,
  JSON,
  String,
  Number,
  Array,
  Object,
  Error,
  Image: class { set src(_) { if (this.onload) this.onload(); } },
  console,
  activitatsSessionId: () => 'test-mb-sess',
  activitatCompleta: () => true,
});

function run(s) { return vm.runInContext(s, ctx); }

run(fs.readFileSync('js/app.js', 'utf8'));
run(fs.readFileSync('js/fase2.js', 'utf8'));
run(fs.readFileSync('js/mirador-bosc.js', 'utf8'));

run(`mb.data = ${JSON.stringify(mbCfg)}; mb.ready = true; mb.failed = false; mbLoadSave();`);
run('go("tower"); state.history = []; render();');
run('hotspot("nest");');
assert.equal(run('state.place'), 'miradorBoscPrep', 'nest torre → prep mirador');
run('action("mb-prep-begin"); render();');
assert.equal(run('state.place'), 'miradorBoscHub', 'prep → hub');
assert(root.innerHTML.includes('mirador-bosc-hub.webp'), 'hub dia');
assert(root.innerHTML.includes('mirador-bosc-marc-finestra.webp'), 'marc');
run('mbEnterCorner("miradorBoscPap"); render();');
assert.equal(run('state.place'), 'miradorBoscPap', 'racó papallones');
run('mb.disc = { pap: true, estany: true, niu: true, nit: true }; mbMaybeComplete();');
assert.equal(run('mb.completedRecorded'), true, '4 descobriments');

console.log('checks_mirador.cjs OK');