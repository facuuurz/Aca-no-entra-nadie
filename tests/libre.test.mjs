import test from 'node:test';
import assert from 'node:assert/strict';
import { decode } from '../js/save.js';
import { LEVELS, DEV } from '../js/data.js';
import { turnoLibre, abiertas, opciones, PLATA } from '../js/libre.js';
import { ORDEN } from '../js/campania.js';

const base = () => decode('{"lv":1,"max":1,"money":50,"devices":[]}');
test('la práctica solo ofrece casas abiertas y no comparte nada con la campaña', () => {
  const s = base(), antes = JSON.stringify(s); assert.deepEqual(abiertas(s), [ORDEN[0]]);
  const o = opciones(s); assert.equal(o.length, LEVELS.length); assert.ok(o.slice(1).every(x => !x.id && !x.nombre), 'las bloqueadas no dan pistas');
  for (const { id } of LEVELS) { const t = turnoLibre(id); assert.ok(t.save, 'casa ' + id); assert.equal(t.save.lv, id); assert.equal(t.save.money, PLATA); assert.deepEqual(t.save.nerf, {}); assert.equal(t.save.album, undefined); }
  assert.notEqual(turnoLibre(1).save, turnoLibre(1).save); assert.equal(turnoLibre(99), null); assert.equal(JSON.stringify(s), antes);
  assert.ok(PLATA > Object.values(DEV).reduce((a, d) => a + d.p + d.up.reduce((x, u) => x + u[1], 0), 0) * 2);
});
