#!/usr/bin/env node
'use strict';
/** Gramàtica 54 combinacions (majúscules + minúscules) — sense navegador */
const SUBJECTS = [
  { id: 'nus', upper: 'EN NUS', lower: 'En Nus' },
  { id: 'troc', upper: 'EN TROC', lower: 'En Troc' },
  { id: 'laia', upper: 'LAIA', lower: 'Laia' }
];
const OBJECTS = [
  { id: 'sabata', gender: 'f', singUpper: 'SABATA', pluUpper: 'SABATES', singLower: 'sabata', pluLower: 'sabates' },
  { id: 'magdalena', gender: 'f', singUpper: 'MAGDALENA', pluUpper: 'MAGDALENES', singLower: 'magdalena', pluLower: 'magdalenes' },
  { id: 'aneguet', gender: 'm', singUpper: 'ANEGUET', pluUpper: 'ANEGUETS', singLower: 'aneguet', pluLower: 'aneguets' },
  { id: 'pilota', gender: 'f', singUpper: 'PILOTA', pluUpper: 'PILOTES', singLower: 'pilota', pluLower: 'pilotes' },
  { id: 'corona', gender: 'f', singUpper: 'CORONA', pluUpper: 'CORONES', singLower: 'corona', pluLower: 'corones' },
  { id: 'tassa', gender: 'f', singUpper: 'TASSA', pluUpper: 'TASSES', singLower: 'tassa', pluLower: 'tasses' }
];

function article(objId, upper) {
  const o = OBJECTS.find(x => x.id === objId);
  const masc = o && o.gender === 'm';
  if (upper) return masc ? 'UN' : 'UNA';
  return masc ? 'un' : 'una';
}
const ACTS = ['grow', 'onHead', 'rain'];

function build(slots, upper) {
  const sub = SUBJECTS.find(s => s.id === slots.who);
  const obj = OBJECTS.find(o => o.id === slots.obj);
  const qui = upper ? sub.upper : sub.lower;
  const sing = upper ? obj.singUpper : obj.singLower;
  const plu = upper ? obj.pluUpper : obj.pluLower;
  if (slots.act === 'grow') {
    const verb = upper ? 'FA CRÉIXER' : 'fa créixer';
    const art = article(slots.obj, upper);
    return `${qui} ${verb} ${art} ${sing}`;
  }
  if (slots.act === 'onHead') {
    const verb = upper ? 'ES POSA' : 'es posa';
    const art = article(slots.obj, upper);
    const cap = upper ? 'AL CAP' : 'al cap';
    return `${qui} ${verb} ${art} ${sing} ${cap}`;
  }
  const verb = upper ? 'FA PLOURE' : 'fa ploure';
  return `${qui} ${verb} ${plu}`;
}

const samples = [];
let n = 0;
const seen = new Set();
for (const who of SUBJECTS) {
  for (const act of ACTS) {
    for (const obj of OBJECTS) {
      n++;
      const slots = { who: who.id, act, obj: obj.id };
      const u = build(slots, true);
      const l = build(slots, false);
      const key = `${who.id}|${act}|${obj.id}`;
      if (seen.has(key)) throw new Error('duplicate combo ' + key);
      seen.add(key);
      samples.push({ key, upper: u, lower: l });
    }
  }
}
if (n !== 54 || seen.size !== 54) {
  console.error('FAIL: expected 54 combos, got', n);
  process.exit(1);
}
const outPath = require('path').join(__dirname, 'colaboracio/captures/maquina-frases/GRAMATICA-54-COMBINACIONS.json');
require('fs').mkdirSync(require('path').dirname(outPath), { recursive: true });
require('fs').writeFileSync(outPath, JSON.stringify({ generated: new Date().toISOString(), combos: samples }, null, 2));
console.log('OK: 54 combos × 2 modes →', outPath);