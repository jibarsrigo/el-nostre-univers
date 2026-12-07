const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const root = { innerHTML: '', querySelectorAll() { return []; }, querySelector() { return null } };
const store = new Map();
const makeNode = () => ({
  className: '',
  style: {},
  textContent: '',
  isConnected: false,
  offsetWidth: 0,
  append() {},
  remove() {},
  setAttribute() {},
  addEventListener() {},
  dataset: {},
  cloneNode() { return makeNode(); },
  querySelector() { return null; },
  querySelectorAll() { return []; },
});

const telJSON = () => JSON.parse(fs.readFileSync('data/telescopi.json', 'utf8'));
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
  assert(root.innerHTML.includes('MIRA ENTRE ELS NÚVOLS!'));
  run('action("tel-castle"); action("tel-castle"); render();');
  assert(root.innerHTML.includes('HAS TROBAT EL CASTELL ENTRE ELS NÚVOLS!'));
  assert(JSON.parse(store.get('nostre-fase1-records')).telescope);
  assert.equal(JSON.parse(store.get('nostre-activitats-sessions-v1')).telescopi.completedSessionIds.length, 1);
  await run('action("tel-replay")');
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
  run(`telSecret("${specialA}"); render();`);
  assert(run('tel.secrets.lluna.starFound'));
  assert(root.innerHTML.includes('tel-lluna-star'));
  run(`telSecret("${specialA}");`);
  assert.equal(run('tel.secrets.lluna.starFound'), true);
  for (let i = 0; i < 3; i++) run('action("tel-next")');
  run('action("tel-observe"); render();');
  assert(run('tel.found.has("telescope_constel")'));
  run('telSecret("s0"); telSecret("s1"); render();');
  assert.equal(run('tel.secrets.rosset.lit.size'), 2);
  assert.equal(run('tel.secrets.rosset.constellationDone'), false);
}

(async () => {
  await checkSession(true);
  await checkSession(false);
  await checkSecretsV15();
  console.log('checks_telescopi.cjs OK');
})().catch(err => { console.error(err); process.exitCode = 1; });
