import test from 'node:test';
import assert from 'node:assert/strict';
import { preparar as prepare, defender, PLANES } from './ayuda.mjs';
import { DEV, LEVELS } from '../js/data.js';
import { ORDEN, casa } from '../js/campania.js';
import { mudanza } from '../js/mejoras.js';

const defend = (...a) => defender(...a).result;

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
        // Después de dos derrotas prueba otra receta, como haría una persona.
        prepare(level, save, PLANES[Math.floor((attempt - 1) / 2) * 3 % 4]);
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
