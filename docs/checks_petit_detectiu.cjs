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

function candMatchRules(caso, candId) {
  const cand = (caso.candidats || []).find(x => x.id === candId);
  if (!cand) return false;
  const rules = caso.reglesDeduccio;
  if (!Array.isArray(rules) || !rules.length) return candId === caso.correcteId;
  const attrs = new Set(cand.atributs || []);
  for (const r of rules) {
    for (const a of r.requereixAtributs || []) {
      if (!attrs.has(a)) return false;
    }
    for (const a of r.exclouAtributs || []) {
      if (attrs.has(a)) return false;
    }
    const conj = r.interseccioConjunt;
    if (Array.isArray(conj) && conj.length && !conj.includes(candId)) return false;
  }
  return candId === caso.correcteId;
}

const casos = JSON.parse(read('data/petit-detectiu-casos.json'));
const assets = JSON.parse(read('data/petit-detectiu-assets.json'));
const list = (casos.casos || []).filter(Boolean);
assert.equal(list.length, 24, '24 casos actius');
assert.ok(list.every(c => /^D\d{2}$/.test(c.id)), 'ids D01–D24');
const adv1 = list.filter(c => !c.aventura || String(c.aventura) === '1');
const adv2 = list.filter(c => String(c.aventura) === '2');
assert.equal(adv1.length, 15, 'aventura 1: 15 casos sense camp o camp "1"');
assert.equal(adv2.length, 9, 'aventura 2: 9 casos D16–D24');
assert.ok(Array.isArray(casos.aventures) && casos.aventures.length >= 2, 'config aventures');

for (const caso of list) {
  const evs = caso.evidencies || [];
  const cands = caso.candidats || [];
  assert.equal(evs.length, 3, caso.id + ' té 3 pistes');
  assert.equal(cands.length, 3, caso.id + ' té 3 candidats');
  const ids = cands.map(c => c.id);
  assert.equal(new Set(ids).size, 3, caso.id + ' ids candidats diferents');
  assert.equal(new Set(evs.map(e => e.id)).size, 3, caso.id + ' ids pistes diferents');
  const rules = caso.reglesDeduccio;
  if (Array.isArray(rules) && rules.length) {
    const matching = cands.filter(c => candMatchRules(caso, c.id)).map(c => c.id);
    assert.equal(matching.length, 1, caso.id + ' reglesDeduccio → un sol candidat');
    assert.equal(matching[0], caso.correcteId, caso.id + ' regles coincideixen correcteId');
  }
}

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
  'imagenes/jocs-detectiu/rosset-detectiu-celebrant.webp',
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
assert(jocs.includes('pd-continua-aventura-2'), 'pont final av1 → av2');

const pd = read('js/petit-detectiu.js');
assert(pd.includes('jocs-detectiu-thumb-lupa.webp'), 'thumb a motor');
assert(pd.includes('dif-ready--detectiu-entry'), 'intro prep');
assert(pd.includes('pdFinalStageHtml'), 'pantalla final agència');
assert(pd.includes('pdPickAventura'), 'selector aventura');
assert(pd.includes('pickAdventure'), 'fase tria aventura');
assert(pd.includes('pdPickAdventureHtml'), 'pantalla tria aventura');
assert(pd.includes('pd-pick-aventura-'), 'opció aventura');
const prepFn = pd.match(/function pdPrepEntryHtml\(\) \{([\s\S]*?)\n\}/);
assert(prepFn, 'pdPrepEntryHtml');
assert(!prepFn[1].includes('pd-pick-aventura'), 'prep sense targetes aventura');
assert(prepFn[1].includes('pd-comencar'), 'prep COMENÇAR');
assert(prepFn[1].includes('pdPrepStageHtml'), 'prep demo marco');
assert(prepFn[1].includes('pdPrepGuideHtml'), 'prep Rosset+bombolla');
assert(
  prepFn[1].indexOf('pdPrepStageHtml') < prepFn[1].indexOf('pdPrepGuideHtml'),
  'ordre títol → demo → guia → COMENÇAR'
);
const guideFn = pd.match(/function pdPrepGuideHtml\(\) \{([\s\S]*?)\n\}/);
assert(guideFn && guideFn[1].includes('f2-pairs-friend--mid'), 'Rosset mida mitjana');
assert(guideFn && guideFn[1].includes('figcaption'), 'nom Rosset visible');
assert(
  /function jocsDetectiuF2Scene[\s\S]*access\s*\?\s*IMG\('torre'\)[\s\S]*IMG\('biblioteca'\)/.test(pd),
  'fons torre prep i biblioteca play'
);
const pdCss = read('css/petit-detectiu.css');
assert(!/\.f2-scene\.jocs-detectiu\{[^}]*background:#1a1028/.test(pdCss), 'escena sense fons pla lilà');
assert(pdCss.includes('f2-scene--detectiu-prep .dif-ready{min-height:auto'), 'prep dif-ready sense alçada forçada');
assert(pdCss.includes('pd-prep-thumb-wrap') && pdCss.includes('#e6bb7d'), 'marco daurat demo prep');
assert(pdCss.includes('fit-content') && pdCss.includes('pd-prep-thumb-wrap'), 'marco prep ajustat a foto');
const stageFn = pd.match(/function pdPrepStageHtml\(\) \{([\s\S]*?)\n\}/);
assert(stageFn && stageFn[1].includes('pd-prep-thumb-wrap'), 'prep sense ombres-prep-stage ample');
assert(!stageFn[1].includes('ombres-prep-stage'), 'markup prep sense ombres-prep-stage');
assert(/function pdContinuaNousMisteris/.test(pd), 'pont nous misteris');
assert(
  /function pdFooterActions\(\)[\s\S]*adventureId[\s\S]*pd-continua-aventura-2/.test(pd),
  'final av1 amb botó continuar'
);
assert(
  /\.pd-prep-guide--entry[\s\S]*\.f2-pairs-friend\{[^}]*animation:\s*none/.test(pdCss),
  'Rosset prep visible (sense f2-friend-in)'
);
const pickFn = pd.match(/function pdPickAdventureHtml\(\) \{([\s\S]*?)\n\}/);
assert(pickFn, 'pdPickAdventureHtml');
assert(pickFn[1].includes('ombres-level-pick'), 'pick estil ombres');
assert(!pickFn[1].includes('jocs-lupa-card-thumb'), 'pick sense thumb hero');
assert(
  /function pdComencar\(\) \{[\s\S]*?phase = 'pickAdventure'/.test(pd),
  'pd-comencar → pickAdventure'
);
assert(
  /function pdPickAventura\([\s\S]*?phase = 'play'/.test(pd),
  'tria aventura → play'
);
assert(!pd.includes('pd-prep-rosset-overlay'), 'sense overlay thumb');

const html = read('index.html');
assert(html.includes('petit-detectiu.js') && html.includes('petit-detectiu.css'), 'index enllaços');

const d08 = list.find(c => c.id === 'D08');
const drac = d08.candidats.find(c => c.id === 'drac');
assert(drac && drac.asset.includes('drac-mapa'), 'D08 drac a color');
assert.notEqual(drac.asset, 'imagenes/personatges/personatge-drac.webp');

const d07 = list.find(c => c.id === 'D07');
assert.equal(d07.context, 'HEM TROBAT UNA PETJADA AL PONT!', 'D07 context pont');
const d07obj = d07.evidencies.find(e => e.id === 'petjada');
assert(d07obj && d07obj.tipus === 'objecte' && d07obj.gran, 'D07 petjada objecte gran');
assert(
  d07.evidencies.filter(e => e.textOnly).length >= 2,
  'D07 pistes textuals peülla'
);

const d01 = list.find(c => c.id === 'D01');
assert(!d01.evidencies.some(e => e.tipus === 'recorte' || e.tipus === 'duo'), 'D01 sense retalls');

const d24 = list.find(c => c.id === 'D24');
const d24ok = (d24?.candidats || []).filter(c => candMatchRules(d24, c.id)).map(c => c.id);
assert.equal(d24ok.length, 1, 'D24 solució única');
assert.equal(d24ok[0], 'bruna', 'D24 → Na Bruna');

console.log('OK: petit detectiu — 24 casos, 2 aventures, regles, assets, D07/D08/D24.');