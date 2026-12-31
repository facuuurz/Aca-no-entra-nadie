import assert from 'node:assert/strict';
import test from 'node:test';
import { Sim, Grid, upsWh } from '../js/sim.js';
import { DEV, THIEF, LEVELS, PROTOCOLS } from '../js/data.js';

const save = (devices = [], protocol = 'manual') => ({ devices, protocol, used: {}, nerf: {} });
const simple = (...args) => new Sim(LEVELS[0], save(...args), 1);

test('el catálogo tiene datos operativos, costos, ventajas, límites y mejoras', () => {
  assert.equal(Object.keys(DEV).length, 62);
  for (const d of Object.values(DEV)) {
    assert.ok(d.uso && d.deb && d.ven && d.p > 0 && d.w >= 0 && LEVELS[d.u - 1], d.id);
    assert.equal(d.up.length, 2, d.id);
    assert.ok(d.up.every(([name, price, why]) => name && price > 0 && why), d.id);
  }
  for (const l of LEVELS) {
    const g = new Grid(l);
    for (const p of g.ports) assert.ok(p.a >= 0 && p.b >= 0);
    for (const [id, time] of l.waves) assert.ok(THIEF[id] && time < l.dur);
    for (const item of l.loot) assert.ok(g.roomAt(item.x, item.z) >= 0);
  }
});

test('el pago final respeta premio, multas y piso de recuperación', () => {
  const s = simple();
  s.stat.pay = 12;
  s.finish();
  assert.equal(s.result.pay, s.L.reward + 12);
  s.finish();
  assert.equal(s.ev.filter(e => e.k === 'end').length, 1);
  const lost = simple();
  lost.stat.stolen = lost.total;
  lost.stat.pay = -200;
  lost.finish();
  assert.equal(lost.result.pay, 30);
  assert.equal(lost.result.stars, 0);
  assert.equal(lost.act('911'), false);
});

test('los sensores comparten recarga con el comando manual, incluso con falsas alarmas', () => {
  for (const protocol of Object.keys(PROTOCOLS)) {
    const s = simple([{ t: 'pir' }, { t: 'pir' }, { t: 'sirena_ext' }, { t: 'altavoz' }], protocol);
    s.trip(s.dev[0], null);
    s.trip(s.dev[1], null);
    assert.equal(s.stat.automations, protocol === 'manual' ? 0 : 1);
    assert.equal(s.act(protocol), false);
    assert.equal(s.police, null);
  }
  const bad = simple([{ t: 'pir' }], '911');
  bad.trip(bad.dev[0], null);
  assert.equal(bad.police, null);
  assert.equal(bad.act('inventado'), false);
  assert.equal(bad.act('voz'), false);
  assert.equal(bad.act('sirena'), false);
  bad.gridOn = false;
  bad.power(.05);
  assert.equal(bad.act('luces'), false);
  assert.equal(bad.lights, 0);
});

test('la UPS mantiene la cámara hasta agotar su carga y vuelve a cargar', () => {
  const s = simple([{ t: 'ups' }, { t: 'cam_wifi' }]);
  s.gridOn = false;
  s.power(1);
  assert.equal(s.src, 'ups');
  assert.ok(s.wh > 0 && s.wh < upsWh([1]));
  assert.ok(s.dev[1].ok);
  s.power(1000);
  assert.equal(s.wh, 0);
  assert.ok(!s.dev[1].ok);
  s.gridOn = true;
  s.power(.05);
  assert.ok(s.dev[1].ok && s.wh > 0);
});

test('la huida al trepar termina en el suelo y no conserva el recorrido previo', () => {
  const s = simple();
  const t = s.spawn('cacho');
  Object.assign(t, { st: 'trepa', need: 1, prog: .99, fx: 0, fz: 8, tx: 0, tz: 9, y: 1, cl: 1 });
  s.scare(t, 100, 'perro', 'Ladrido');
  s.scare(t, 100, 'sirena_ext');
  assert.ok(t.fl2);
  s.thief(t, .05);
  assert.equal(t.goal.k, 'salir');
  assert.equal(t.y, 0);
  assert.equal(t.cl, 0);
  assert.ok(s.ev.every(e => Number.isFinite(e.t)));
});

test('las salidas sin botín por falta de objetivos no se pagan como defensa', () => {
  const s = simple();
  const t = s.spawn('cacho');
  t.goal = { k: 'salir' };
  s.arrive(t);
  assert.equal(s.stat.pay, 0);
});

test('memoria local, niebla y separación de objetivos entre compañeros', () => {
  const s = simple([{ t: 'gnomo', x: 0, z: 4 }, { t: 'cam_wifi', x: 0, z: 4 }, { t: 'perro', x: 0, z: -6 }]);
  const a = s.spawn('sombra'), b = s.spawn('sombra');
  Object.assign(a, { x: 0, z: 5 });
  Object.assign(b, { x: 0, z: 6, nextLook: 0, goal: a.goal });
  assert.ok(s.observe(a));
  assert.deepEqual([...a.memory.keys()], [1]);
  s.reconsider(b);
  assert.notEqual(a.goal.l, b.goal.l);
  assert.equal(s.stat.teamwork, 1);
  assert.equal(s.stat.replans, 1);
  Object.assign(b, { fear: 50, t0: -100, nextLook: 0 });
  s.reconsider(b);
  assert.equal(b.flee, 'paciencia');
  const c = s.spawn('chuly');
  Object.assign(c, { x: 0, z: 10 });
  s.evs.push({ k: 'niebla', on: true });
  assert.equal(s.observe(c), false);
  s.evs.pop();
  assert.ok(s.observe(c));
});

test('Dijkstra corta sólo al confirmar todas las metas, sin crear recorridos ficticios', () => {
  const g = new Grid(LEVELS[0]), here = g.cell(0, 5), there = g.cell(2, 6), room = g.cell(2, 1);
  const flood = stop => g.flood(here, () => 1e9, () => 1, null, stop);
  const full = [...flood(-1)];
  flood([here, there]);
  assert.equal(g.dist[there], full[there]);
  assert.equal(g.path(there)[0], here);
  flood(room);
  assert.deepEqual(g.path(room), []);
});

function run(level, seed, policy) {
  const devices = [];
  if (policy !== 'vacía') {
    const g = new Grid(level);
    const front = g.ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door');
    assert.ok(front, level.n);
    for (const t of ['cam_wifi', 'sirena_ext', 'luz']) {
      devices.push({ t, x: front.x + (devices.length - 1) * .4, z: front.z + .1, r: 0 });
    }
    for (const o of g.ops.filter(o => o.ext && !o.up && ['window', 'door'].includes(o.t)).slice(0, 4)) {
      devices.push({ t: 'magnetico', op: o.i, x: o.x, z: o.z, r: 0 });
    }
  }
  const s = new Sim(level, save(devices, policy === 'automática' ? 'sirena' : 'manual'), seed);
  let steps = 0;
  while (!s.over) {
    s.step(.05);
    if (policy === 'activa' && !s.over && s.th.some(t => s.live(t) && t.seen > 0 && !t.flee)) {
      s.act('sirena');
      s.act('luces');
      s.act('911');
    }
    for (const e of s.ev) {
      if (e.k === 'grab') assert.equal(s.g.roomAt(e.th.x, e.th.z), s.g.roomAt(e.l.x, e.l.z), level.n);
    }
    s.ev.length = 0;
    assert.ok(++steps <= (level.dur + 131) * 20);
  }
  const key = [level.id, seed, policy].join('/');
  assert.equal(s.th.length, level.waves.length, key);
  for (const t of s.th) {
    assert.ok(!s.live(t) && Number.isFinite(t.x + t.z + t.fear), key + '/' + t.n + '/' + t.st);
    assert.ok(t.path.every(c => c >= 0 && c < s.g.room.length), key);
  }
  assert.ok(s.result.pay >= 30 && s.result.lost >= 0 && s.result.lost <= 1, key);
  assert.equal(s.result.det + s.result.rob + s.result.dis + s.result.esp, s.th.length, key);
  return s.result;
}

test('el mismo plano, semilla y decisiones reproducen el resultado', () => {
  assert.deepEqual(run(LEVELS[0], 37, 'activa'), run(LEVELS[0], 37, 'activa'));
});

test('216 noches, 8 casas y tres estrategias a 20 Hz', () => {
  for (const level of LEVELS) {
    for (const policy of ['vacía', 'automática', 'activa']) {
      let wins = 0, pay = 0, replans = 0, automations = 0, teamwork = 0;
      for (let seed = 1; seed <= 9; seed++) {
        const result = run(level, seed, policy);
        wins += Number(result.win);
        pay += result.pay;
        replans += result.replans;
        automations += result.automations;
        teamwork += result.teamwork;
      }
      console.log([level.id, policy, wins, Math.round(pay / 9), replans, automations, teamwork].join(' '));
    }
  }
});

// Carga sintética de la simulación. El navegador valida la colocación por separado.
test('las últimas tres casas son defendibles con una red avanzada', () => {
  for (const level of LEVELS.slice(5)) {
    const devices = ['espinas', 'cerco', 'vecinal', 'monitoreo', 'central', 'ups', 'g4',
      'concertina', 'poe', 'generador', 'antijam'].map(t => ({ t }));
    for (const side of [-1, 1]) {
      devices.push({ t: 'sirena_ext', x: side * 5, z: 4, r: 0 },
        { t: 'sirena_int', x: side * 4, z: 2, r: Math.PI });
    }
    for (const [loot, { x, z }] of level.loot.entries()) {
      devices.push({ t: 'caja', loot, x, z, r: 0 });
      for (const t of ['cumbia', 'bloquecitos']) devices.push({ t, x, z, r: 0 });
    }
    for (const o of new Grid(level).ops) {
      if (o.ext && ['window', 'door'].includes(o.t)) {
        devices.push({ t: 'magnetico', op: o.i, x: o.x, z: o.z, r: 0 });
      }
    }
    const tech = { monitoreo: 3, sirena_ext: 2, caja: 3, bloquecitos: 3, cumbia: 3, cerco: 3 };
    for (const d of devices) if (tech[d.t]) d.lv = tech[d.t];
    const upgrades = devices.reduce((cost, d) => cost + DEV[d.t].up.slice(0, (d.lv || 1) - 1).reduce((sum, u) => sum + u[1], 0), 0);
    const price = devices.reduce((cost, d) => cost + DEV[d.t].p, upgrades);
    let wins = 0;
    for (let seed = 1; seed <= 3; seed++) {
      const s = new Sim(level, save(devices, 'luces'), seed);
      while (!s.over) {
        s.step(.05);
        if (s.th.some(t => s.live(t) && t.seen > 0 && !t.flee)) {
          s.act('sirena');
          s.act('luces');
        }
        s.ev.length = 0;
      }
      assert.ok(!s.th.some(t => s.live(t)));
      wins += Number(s.result.win);
    }
    console.log(level.id, 'avanzada', wins, price);
    assert.ok(wins >= 1, level.n);
  }
});
