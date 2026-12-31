import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, Grid } from '../js/sim.js';
import { DEV, LEVELS } from '../js/data.js';
import { ORDEN, casa } from '../js/campania.js';
import { mejorar, mudanza, proxima, desgaste } from '../js/mejoras.js';

// El jugador puede vender sin pérdida antes de volver a instalar.
function prepare(level, save) {
  const grid = new Grid(level);
  const devices = save.devices = [];
  function buy(t, pos = {}) {
    const d = DEV[t];
    if (d.u > (level.eq ?? level.id) || d.p > save.money) return;
    assert.ok(!d.max || devices.filter(x => x.t === t).length < d.max);
    devices.push({ t, uid: devices.length + 1, ups: true, ...pos });
    save.money -= d.p;
  }
  // Mejora de a uno, en el orden en que se instalaron, mientras alcance.
  function upgrade(t) {
    for (const d of devices.filter(d => d.t === t)) if (proxima(d) && proxima(d).precio <= save.money) mejorar(save, [d.uid]);
  }
  const front = grid.ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door');
  const wall = dx => {
    const x = front.x + dx;
    assert.ok(grid.roomAt(x, front.z - .3) >= 0 && grid.roomAt(x, front.z + .3) < 0);
    return { x, z: front.z + .12, wr: 0, r: 0 };
  };
  buy('sirena_ext', wall(-.6));
  buy('cam_wifi', wall(0));
  const openings = grid.ops.filter(o => o.ext && ['window', 'door', 'sliding', 'sky'].includes(o.t));
  for (const { i, x, z, nx, nz } of openings) {
    const r = Math.atan2(nx, nz);
    buy('magnetico', { op: i, x, z, nx, nz, r, wr: r });
  }
  const valuables = level.loot.map((l, loot) => ({ ...l, loot })).sort((a, b) => b.v - a.v);
  for (const { x, z } of valuables) {
    assert.ok(grid.inLot(x, z) && grid.roomAt(x, z) >= 0);
    buy('bloquecitos', { x, z, r: 0 });
  }
  buy('ups');
  buy('vecinal');
  for (const { x, z } of valuables) {
    assert.ok(!devices.some(d => d.t === 'cumbia' && Math.hypot(d.x - x, d.z - z) < .6));
    buy('cumbia', { x, z, r: 0 });
  }
  for (const t of ['central', 'monitoreo', 'espinas', 'cerco', 'g4', 'antijam', 'concertina']) buy(t);
  buy('luz', wall(.6));
  for (const t of ['magnetico', 'bloquecitos', 'cumbia', 'sirena_ext', 'monitoreo']) upgrade(t);
  for (const { x, z, loot } of valuables) buy('caja', { x, z, loot, r: 0 });
  upgrade('caja');
}

function defend(level, save, seed, interval) {
  const s = new Sim(level, save, seed);
  for (let step = 1; !s.over; step++) {
    assert.ok(step < (level.dur + 131) * 20);
    s.step(.05);
    if (interval && step % (20 * interval) === 0 && s.th.some(t => s.live(t) && t.seen > 0 && !t.flee)) {
      s.act('911');
      s.act('sirena');
      s.act('luces');
    }
    s.ev.length = 0;
  }
  assert.ok(!s.th.some(t => s.live(t)));
  return s.result;
}

function settle(save, level, result) {
  const installed = new Set(save.devices.map(d => d.t));
  mudanza(save); save.money += result.pay;
  if (!result.win) return;
  const scores = Object.entries(result.contrib).filter(([t]) => DEV[t]);
  for (const [t, amount] of scores) save.used[t] = (save.used[t] || 0) + amount;
  if (level.id === ORDEN.at(-1)) return;
  const top = scores.filter(([t]) => installed.has(t) && (save.nerf[t] || 0) < 2)
    .sort((a, b) => b[1] - a[1]).slice(0, (level.dif ?? level.id) >= 4 ? 2 : 1);
  for (const [t] of top) save.nerf[t] = (save.nerf[t] || 0) + 1;
}

test('campaña sin repetir victorias, con compras, mejoras y adaptación de la banda', () => {
  for (const [seed, interval] of [[1, 1], [2, 1], [3, 1], [1, 5], [2, 5], [3, 5]]) {
    const save = { devices: [], used: {}, nerf: {}, money: 0, protocol: 'manual' };
    let nights = 0;
    for (const level of ORDEN.map(casa)) {
      save.money += level.budget;
      let result;
      for (let attempt = 1; attempt <= 8; attempt++) {
        const capital = save.money;
        prepare(level, save);
        assert.ok(Number.isSafeInteger(save.money) && save.money >= 0);
        result = defend(level, save, seed + 100 * nights++, interval);
        console.log(interval, seed, level.id, attempt, capital, capital - save.money, result.stars, result.pay);
        settle(save, level, result);
        if (result.win) break;
      }
      assert.ok(result.win, level.n);
    }
  }
});

test('un principiante puede recuperarse después de perder la primera noche sin actuar', () => {
  const level = LEVELS[0];
  const save = { devices: [], used: {}, nerf: {}, money: level.budget, protocol: 'manual' };
  prepare(level, save);
  assert.equal(save.money, 0);
  const loss = defend(level, save, 1, 0);
  assert.equal(loss.win, false);
  settle(save, level, loss);
  assert.equal(save.money, level.budget + loss.pay);
  assert.deepEqual(save.nerf, {});
  prepare(level, save);
  assert.equal(defend(level, save, 1, 1).win, true);
});
