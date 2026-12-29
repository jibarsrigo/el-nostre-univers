'use strict';
// node docs/checks_ga_fusio.cjs [arrel del web]
// Registres sintètics en memòria. No accedeix al navegador ni a cap partida real.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const days = JSON.parse(read('data/gran-aventura-dies-v1.json')).aventures;
const missions = JSON.parse(read('data/gran-aventura-missions-v1.json')).missions;
const scripts = ['progres', 'granaventura', 'missions'].map(name =>
  new vm.Script(read('js/' + name + '.js'), {filename: name + '.js'}));
const key = 'nostre-univers-progres-v1';
const clone = obj => JSON.parse(JSON.stringify(obj));
const lapKey = (id, lap) => id + '~L' + lap;
const full = [true, true, true];
assert.equal(days.length, 7);
assert.deepEqual(days[1].slots.map(s => s.instanciaId), [2, 3, 1].map(n => 'ga-dia-002-slot-' + n));

function profile(pack, catalog = days) {
  const store = new Map(Object.entries(pack?.keys || {}).map(([k, v]) => [k, JSON.stringify(v)]));
  const ctx = vm.createContext({localStorage: {
    getItem: k => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  }});
  for (const script of scripts) script.runInContext(ctx);
  // El catàleg és la font de l'ordre. El sufix de la instància no és l'índex visual.
  ctx.data = clone({days: catalog, missions});
  vm.runInContext('missionsCatalog.list=data.missions; missionsCatalog.ready=true;' +
    'granAventuraCat.list=data.days; granAventuraCat.ready=true;', ctx);
  return ctx;
}
const backup = p => JSON.parse(p.progresBackupExportString());
function ok(result) {
  assert.equal(result?.ok, true, JSON.stringify(result));
  return result;
}
function complete(p, day, index, tag) {
  const slot = days[day].slots[index];
  const id = slot.instanciaId;
  const activity = missions.find(m => m.id === slot.plantillaMissioId).activitatId;
  const sessionId = tag + '-' + lapKey(id, p.granAventuraBloc().lap);
  ok(p.missioInicia(id, sessionId));
  ok(p.missioActivitatCompleta(id, activity, {mode: 'missio', sessionId, ambit: 'ronda'}));
}
function play(p, day, indices, tag) {
  ok(p.granAventuraInicia(days[day].id));
  for (const i of indices) complete(p, day, i, tag);
  return backup(p);
}
function check(p, day, lap, expected) {
  const av = days[day];
  const state = p.granAventuraAventuraEstat(lapKey(av.id, lap));
  assert.deepEqual(clone(state.slots), expected, lapKey(av.id, lap));
  assert.equal(state.estat, expected.every(Boolean) ? 'completada' : 'en_curs');
  const reg = p.missioRegistreLoad();
  av.slots.forEach(({instanciaId}, i) => {
    const id = lapKey(instanciaId, lap);
    const entry = reg[id];
    assert.equal(entry?.estat === 'completada', expected[i], id);
    if (!expected[i]) return;
    assert.equal(entry.sessioActiva, null, id);
    const sessions = entry.completacions.map(c => c.sessionId);
    assert.ok(sessions.length > 0, id);
    assert.equal(new Set(sessions).size, sessions.length, id);
  });
}
function both(a, b, verify, catalog = days) {
  for (const [local, incoming] of [[a, b], [b, a]]) {
    const p = profile(local, catalog);
    const merge = () => ok(p.progresBackupImport(p.progresBackupParse(JSON.stringify(incoming)), {mode: 'merge'}));
    merge();
    const first = backup(p).keys[key];
    merge();
    const second = backup(p).keys[key];
    // La data d'exportació i meta.updatedAt poden canviar, els assoliments no.
    for (const k of ['missions', 'granAventura', 'permanent']) assert.deepEqual(second[k], first[k], k);
    verify(profile(backup(p), catalog)); // Reobrir en una VM nova abans de continuar.
  }
}
function next(p, day, lap) {
  assert.equal(p.granAventuraBloc().lap, lap);
  const result = p.granAventuraIniciaPropera();
  if (day === days.length) {
    assert.equal(p.granAventuraBloc().aventuraActiva, null);
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'sense_aventures');
    assert.equal(p.granAventuraBloc().lap, lap);
    return;
  }
  assert.equal(ok(result).clau, lapKey(days[day].id, lap));
  assert.equal(p.granAventuraBloc().aventuraActiva, days[day].id);
}

const tests = [];
const test = (label, run) => tests.push({label, run});
const prefix = profile();
for (const [d, av] of days.entries()) {
  const base = backup(prefix);
  const a = play(profile(base), d, [0], 'a');
  const b = play(profile(base), d, [1, 2], 'b');
  test(av.id + ' · 1 + 2, avanç i final de volta', () => both(a, b, p => {
    for (let i = 0; i <= d; i++) check(p, i, 1, full);
    assert.equal(Object.keys(p.missioRegistreLoad()).length, 3 * (d + 1));
    assert.deepEqual(clone(p.granAventuraBloc().recompensesInventem), {});
    assert.equal(p.granAventuraBloc().aventuraActiva, null);
    next(p, d + 1, 1);
  }));
  test(av.id + ' · casella perduda amb missió acreditada', () => {
    const damaged = clone(a);
    damaged.keys[key].granAventura.aventures[lapKey(av.id, 1)].slots = [false, false, false];
    const c = play(profile(base), d, [2], 'c');
    both(damaged, c, p => {
      check(p, d, 1, [true, false, true]);
      next(p, d, 1);
      assert.equal(p.missioInicia(av.slots[0].instanciaId, 'repetida').ok, false);
      complete(p, d, 1, 'nova');
      check(p, d, 1, full);
      next(p, d + 1, 1);
    });
  });
  play(prefix, d, [0, 1, 2], 'base');
}

test('Solapament i missió oberta contra una de ja completada', () => {
  const a = play(profile(), 0, [0, 1], 'local');
  const b = profile();
  play(b, 0, [1, 2], 'altre');
  ok(b.missioInicia(days[0].slots[0].instanciaId, 'nomes-oberta'));
  both(a, backup(b), p => {
    check(p, 0, 1, full);
    assert.equal(Object.keys(p.missioRegistreLoad()).length, 3);
    next(p, 1, 1);
  });
});

test('Voltes diferents, mateix identificador de missió', () => {
  const old = play(profile(), 0, [0], 'antiga');
  const recent = profile(backup(prefix));
  ok(recent.granAventuraNovaLap());
  both(old, play(recent, 0, [2], 'segona'), p => {
    for (let i = 0; i < days.length; i++) check(p, i, 1, full);
    check(p, 0, 2, [false, false, true]);
    next(p, 0, 2);
    complete(p, 0, 0, 'segona');
    check(p, 0, 2, [true, false, true]);
  });
});

test('Recompensa ja reclamada, sense duplicats (catàleg sintètic)', () => {
  // Els set dies reals no tenen cap recompensaInventemId.
  const catalog = clone(days);
  const id = catalog[0].id;
  catalog[0].recompensaInventemId = 'premi-de-prova';
  const p = profile(null, catalog);
  const before = play(p, 0, [0, 1, 2], 'premi');
  ok(p.granAventuraReclamaInventem(id, 1));
  both(before, backup(p), q => {
    check(q, 0, 1, full);
    assert.equal(q.granAventuraAventuraEstat(lapKey(id, 1)).recompensaClaimed, true);
    assert.deepEqual(clone(q.granAventuraBloc().recompensesInventem), {[lapKey(id, 1)]: 'premi-de-prova'});
    assert.equal(q.granAventuraReclamaInventem(id, 1).reason, 'duplicat');
  }, catalog);
});

test('Regressió original · còpia 1/3 i partida 3/3', () => {
  const a = play(profile(), 0, [0], 'comuna');
  const b = play(profile(a), 0, [1, 2], 'comuna');
  both(a, b, p => {
    check(p, 0, 1, full);
    next(p, 1, 1);
  });
});

test('Dues sessions obertes · només una queda activa', () => {
  const open = i => {
    const p = profile();
    play(p, 0, [], 'inici');
    ok(p.missioInicia(days[0].slots[i].instanciaId, 'inici-' + i));
    return backup(p);
  };
  both(open(0), open(1), p => {
    check(p, 0, 1, [false, false, false]);
    const reg = p.missioRegistreLoad();
    assert.equal(Object.values(reg).filter(m => m.estat === 'en_curs').length, 1);
    assert.equal(Object.values(reg).filter(m => m.sessioActiva).length, 1);
    for (const i of [0, 1, 2]) complete(p, 0, i, 'nova');
    next(p, 1, 1);
  });
});

test('Sense motor o catàleg no es modifica el progrés', () => {
  const data = play(profile(), 0, [0], 'dades');
  const empty = backup(profile());
  empty.keys[key] = profile().progresEmpty(); // Progrés inicial vàlid, no un paquet sense claus.
  const blank = backup(profile());
  for (const [local, incoming] of [[data, empty], [empty, data], [blank, data], [data, blank]]) {
    for (const [reason, script] of [['cataleg', 'granAventuraCat.list=null'],
                                   ['motor', 'granAventuraFusiona=undefined']]) {
      const p = profile(local);
      const before = backup(p).keys;
      vm.runInContext(script, p);
      const result = p.progresBackupImport(incoming, {mode: 'merge'});
      assert.equal(result.ok, false);
      assert.equal(result.reason, incoming === blank ? 'buida' : reason);
      assert.deepEqual(backup(p).keys, before);
    }
  }
});

test('Catàleg incomplet o incompatible · cap escriptura en cap dels dos sentits', () => {
  const fullRun = backup(prefix);
  const partial = profile();
  for (let d = 0; d < 6; d++) play(partial, d, [0, 1, 2], 'anterior');
  play(partial, 6, [1], 'parcial');
  ok(partial.missioInicia(days[6].slots[0].instanciaId, 'oberta'));
  const other = backup(partial);
  const wrongDay = clone(days), wrongSlot = clone(days);
  wrongDay[6].id = 'altre-dia';
  wrongSlot[6].slots[0].instanciaId = 'altra-instancia';
  const empty = backup(profile());
  empty.keys[key] = profile().progresEmpty(); // Progrés inicial vàlid, no un paquet sense claus.
  const blank = backup(profile());
  for (const cat of [days.slice(0, 6), wrongDay, wrongSlot]) {
    for (const [local, incoming] of [[fullRun, other], [other, fullRun], [empty, fullRun], [fullRun, empty], [blank, fullRun], [fullRun, blank]]) {
      const p = profile(local, cat);
      const before = backup(p).keys;
      p.localStorage.setItem = p.localStorage.removeItem = () => assert.fail('escriptura inesperada');
      const result = p.progresBackupImport(incoming, {mode: 'merge'});
      assert.equal(result.ok, false);
      assert.deepEqual(backup(p).keys, before);
    }
  }
});

let failed = 0;
for (const {label, run} of tests) {
  try { run(); }
  catch (e) { failed++; console.error(label, e.stack); }
}
console.log('Gran Aventura · FUSIONAR · ' + (tests.length - failed) + '/' + tests.length + ' casos en tots dos sentits');
if (failed) process.exitCode = 1;
