import test from 'node:test';
import assert from 'node:assert/strict';
import { DEV, LEVELS } from '../js/data.js';
import { Sim } from '../js/sim.js';
import { foto } from '../js/foto.js';

const lugar = (L, D) => {
  if (['system', 'perimeter'].includes(D.mount)) return {};
  if (D.mount === 'loot') return { loot: 0, x: L.loot[0].x, z: L.loot[0].z, r: 0 };
  if (D.mount !== 'opening') return { x: L.rooms[0].x + 1.2, z: L.rooms[0].z + 1.2, r: 0, wr: 0 };
  const i = L.ops.findIndex(o => D.on === 'any' ? !['arch', 'stair', 'pipe'].includes(o.t) : D.on === 'window' ? ['window', 'sliding'].includes(o.t) : o.t === D.on);
  return i < 0 ? null : { op: i, x: L.ops[i].x, z: L.ops[i].z, r: 0, wr: 0, nx: 0, nz: 1 };
};
// El gabinete del medidor cortaba el arranque de la noche en cualquier casa.
test('la noche arranca con cualquier equipo, en cualquier casa y en cualquier nivel', () => {
  for (const L of LEVELS) for (const [t, D] of Object.entries(DEV)) {
    const p = lugar(L, D); if (!p) continue;
    for (const lv of [1, 3]) {
      const s = new Sim(L, { devices: [{ uid: 1, t, lv, ups: true, ...p }], lic: {}, nerf: {}, used: {}, protocol: 'manual' }, 5);
      for (let i = 0; i < 120; i++) s.step(.05);
      assert.ok(foto(s).th.length >= 0, `${L.n}: ${t}`);
    }
  }
});
