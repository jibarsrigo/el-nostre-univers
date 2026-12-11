'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let fail = 0;
function ok(cond, msg) {
  if (cond) console.log('PASS', msg);
  else { console.error('FAIL', msg); fail++; }
}
const cat = JSON.parse(fs.readFileSync(path.join(root, 'data/mussol-catalogue.json'), 'utf8'));
ok(Array.isArray(cat) && cat.length === 300, 'catalogue 300 ids');
const short = cat.filter((x) => x.editorial?.level === 'shortlist');
ok(short.length === 44, 'shortlist 44');
const js = ['mussol.js', 'mussol-vd.js', 'mussol-selector.js'].map((f) => fs.readFileSync(path.join(root, 'js', f), 'utf8'));
ok(js[0].includes('nostre-mussols-v1'), 'storage key v1');
ok(!js.some((s) => s.includes('nostre-mussols-prova-v1')), 'no prova key');
ok(fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('mussol01'), 'cache query v=mussol01');
ok(fs.readFileSync(path.join(root, 'js/fase2.js'), 'utf8').includes('mussolTryOwl'), 'fase2 hook');
const grepKey = require('child_process').execSync(`git grep -l nostre-mussols-prova || exit 0`, { cwd: root, encoding: 'utf8' }).trim();
ok(!grepKey, 'no prova key in repo');
process.exit(fail ? 1 : 0);