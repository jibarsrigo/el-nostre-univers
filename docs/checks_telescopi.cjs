const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const root = { innerHTML: '', querySelectorAll() { return []; }, querySelector() { return null } };
const store = new Map();
const makeNode = () => ({
  className: '',
  style: {},
  textContent: '',
  append() {},
  remove() {},
  setAttribute() {},
  addEventListener() {},
  dataset: {},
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
  Image: class { set src(_) { if (this.onload) this.onload(); } },
  console,
});

function run(s) { return vm.runInContext(s, ctx); }

run(fs.readFileSync('js/app.js', 'utf8'));
run(fs.readFileSync('js/fase2.js', 'utf8'));
run(fs.readFileSync('js/telescopi.js', 'utf8'));

run('go("tower"); state.history = []; render();');
run(`tel.data = ${JSON.stringify(telJSON())}; tel.ready = true; tel.failed = false; telResetSession();`);

run('hotspot("telescope");');
assert.equal(run('state.place'), 'telescope', 'tower hotspot telescope → escena');

run('render();');
assert(root.innerHTML.includes('tel-prep-begin'), 'prep abans del pan');
run('action("tel-prep-begin"); render();');
assert(root.innerHTML.includes('data-tel-stage'), 'després de COMENÇAR → pan');
assert(root.innerHTML.includes('telescope-cel-panorama.webp'), 'HTML inclou panorama');
assert(root.innerHTML.includes('data-tel-stage'), 'escena pan ocular');
assert(root.innerHTML.includes('telescope-ui-ocular.webp'), 'HTML inclou marc ocular');
assert(root.innerHTML.includes('telescope-obj-lluna.webp'), 'sprite lluna al panorama');
assert(root.innerHTML.includes('telescope-constel-lacio-rosset.webp'), 'sprite constel al panorama');
assert(root.innerHTML.includes('telescope-obj-nau.webp'), 'sprite nau al panorama');

run('tel.sparkId = "telescope_lluna"; tel.found.add("telescope_lluna"); render();');
assert(root.innerHTML.includes('investiguem-ui-destell.webp'), 'destell victòria hallazgo');
assert(root.innerHTML.includes('tel-destell'), 'classe animació destell');

run('tel.phase = "castell"; render();');
assert(root.innerHTML.includes('telescope-revelacio-castell.webp'), 'revelació castell visual');
assert(root.innerHTML.includes('finish-telescope') || root.innerHTML.includes('HO HE VIST'), 'culmina castell');
assert(root.innerHTML.includes('telescope-obj-jupiter.webp'), 'sprite júpiter al panorama');

console.log('checks_telescopi.cjs OK');