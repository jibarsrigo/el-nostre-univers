'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));

function collectPaths(obj, out) {
  if (obj == null) return;
  if (typeof obj === 'string') {
    if (obj.startsWith('imagenes/')) out.add(obj.split('?')[0]);
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach(v => collectPaths(v, out));
    return;
  }
  if (typeof obj === 'object') {
    for (const v of Object.values(obj)) collectPaths(v, out);
  }
}

const casos = JSON.parse(read('data/petit-detectiu-casos.json'));
const assets = JSON.parse(read('data/petit-detectiu-assets.json'));
const list = (casos.casos || []).filter(Boolean);
assert.equal(list.length, 12, '12 casos actius');
assert.ok(list.every(c => /^D\d{2}$/.test(c.id)), 'ids D01–D12');
assert.ok(list.every(c => (c.evidencies || []).length >= 3 && (c.candidats || []).length >= 3), '3 pistes i 3 respostes');

const paths = new Set();
collectPaths(casos, paths);
collectPaths(assets.global || {}, paths);
(assets.rossetPreloadKeys || []).forEach(k => {
  const v = assets.global?.[k];
  if (v) paths.add(v);
});

const required = [
  'imagenes/jocs-detectiu/jocs-detectiu-thumb-lupa.webp',
  'imagenes/jocs-detectiu/jocs-detectiu-mesa-fons.webp',
  'imagenes/jocs-detectiu/rosset-detectiu-investigant.webp',
  'imagenes/jocs-detectiu/rosset-detectiu.webp',
  'imagenes/jocs-ombres/jocs-ombres-lupa-prop.webp',
];
required.forEach(p => paths.add(p));

for (const p of paths) {
  assert(exists(p), 'falta asset: ' + p);
}

const jocs = read('js/jocs.js');
assert(jocs.includes('jocs-lupa-detectiu'), 'entrada menú lupa');
assert(jocs.includes('pd-comencar'), 'acció prep');

const pd = read('js/petit-detectiu.js');
assert(pd.includes('jocs-detectiu-thumb-lupa.webp'), 'thumb a motor');
assert(pd.includes('dif-ready--detectiu-entry'), 'intro prep');

const html = read('index.html');
assert(html.includes('petit-detectiu.js') && html.includes('petit-detectiu.css'), 'index enllaços');

const d08 = list.find(c => c.id === 'D08');
const drac = d08.candidats.find(c => c.id === 'drac');
assert(drac && drac.asset.includes('drac-mapa'), 'D08 drac a color (no silueta personatge-drac.webp)');
assert.notEqual(drac.asset, 'imagenes/personatges/personatge-drac.webp');

console.log('OK: petit detectiu — 12 casos, assets, thumb/fons/rosset, jocs.js, D08 drac color.');