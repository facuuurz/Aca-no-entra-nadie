// Ningún personaje atraviesa a otro: ladrones, policías, detenidos, Rubén, perro y gansos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, Grid } from '../js/sim.js';
import { casa, ORDEN } from '../js/campania.js';
import { capital } from '../js/daily.js';
import { separar, ANCHO } from '../js/gente.js';
import { preparar } from './ayuda.mjs';
const pareja = (a, b) => a.e.ar === b.e || b.e.ar === a.e;
// Cuánto se meten uno en otro dos cuerpos que están a la misma altura
function hundido(a, b) { if (a.y + a.h < b.y + .05 || b.y + b.h < a.y + .05) return 0; let m = 0; for (const p of a.pts) for (const q of b.pts) m = Math.max(m, (p[2] + q[2]) * (pareja(a, b) ? .8 : 1) - Math.hypot(a.x + p[0] - b.x - q[0], a.z + p[1] - b.z - q[1])); return m; }
const cuerpo = (x, z, m = 1, cin = 0, y = 0) => ({ e: { x, z }, x, z, ox: 0, y, h: 1.75, m, cin, rp: .22, o: {}, pts: [[0, 0, ANCHO]] });
const noche = (id, plan, seed) => { const L = casa(id), save = preparar(L, { devices: [], used: {}, nerf: {}, lic: {}, money: Math.round(capital(L.dif) * 1.1), protocol: 'manual' }, plan); return new Sim(L, save, seed); };

test('dos cuerpos encimados se separan y cede el más liviano', () => {
  const a = cuerpo(0, 0, 30), b = cuerpo(.2, 0, 1); for (let i = 0; i < 4; i++) separar([a, b]); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 2 * ANCHO - .01); assert.ok(Math.abs(a.x) < .15, 'el firme casi no se mueve ' + a.x);
  const c = cuerpo(0, 0), d = cuerpo(0, 0); for (let i = 0; i < 6; i++) separar([c, d]); assert.ok(Math.hypot(c.x - d.x, c.z - d.z) >= 2 * ANCHO - .01, 'también si están en el mismo punto');
  const e = cuerpo(0, 0, 1, 1, 2), f = cuerpo(0, 0); separar([e, f]); assert.equal(f.x, 0, 'el que pasa por arriba no empuja a nadie');
});
test('en noches completas con policía, perro, gansos y garita nadie atraviesa a nadie', () => {
  let cerca = 0, mal = 0, largo = 0, peor = '', trabas = 0, n = 0;
  for (const id of ORDEN) for (const plan of ['sensores', 'guardianes', 'mixta']) {
    const S = noche(id, plan, 300 + id); let k = 0; const racha = new Map(); n++;
    while (!S.over) {
      S.step(.05); if (++k % 40 === 0) { S.act('911'); S.act('sirena'); S.act('luces'); } S.ev.length = 0; const E = S.cuerpos().filter(b => !b.res);
      for (let i = 0; i < E.length; i++) for (let j = i + 1; j < E.length; j++) {
        const a = E[i], b = E[j]; if (Math.hypot(a.x - b.x, a.z - b.z) > 2) continue; cerca++; const q = i * 100 + j, id2 = `${id}/${plan}`; if (hundido(a, b) > .05) { mal++; const r = (racha.get(q) || 0) + 1; racha.set(q, r); if (r > largo) { largo = r; peor = `${id2} en ${S.t.toFixed(1)}: ${a.e.st || a.e.f} con ${b.e.st || b.e.f}`; } } else racha.delete(q);
      }
    }
    trabas += S.stat.atascos; assert.ok(!S.th.some(t => S.live(t)), `${id}/${plan}: quedó alguien`);
  }
  assert.ok(mal / cerca < .0005, `${mal} roces de ${cerca}`); assert.ok(largo <= 25, `un roce duró ${largo} pasos (${peor})`); assert.ok(trabas <= n * .4, `${trabas} trabas en ${n} noches`);
});
test('ya no hay personajes fantasma: nadie se saltea a los demás para destrabarse', () => { for (const k of ['fant', 'ocupado']) assert.ok(!(k in Sim.prototype)); const S = noche(8, 'mixta', 9); while (!S.over) { S.step(.05); assert.ok(S.th.every(t => t.fant === undefined)); S.ev.length = 0; } });
test('trepar y usar la escalera es de a uno, y el que espera no queda colgado', () => {
  const S = noche(8, 'sensores', 5) ; for (let i = 0; i < 4; i++) { const t = S.spawn('cacho'); t.noise.fill(1); } let junto = 0, k = 0;
  while (!S.over && k++ < 9000) { S.step(.05); S.ev.length = 0; const T = S.th.filter(t => t.st === 'trepa' && t.tx != null); for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) if (Math.hypot(T[i].x - T[j].x, T[i].z - T[j].z) < .5 && Math.abs(T[i].y - T[j].y) < 1.5) junto++; }
  assert.ok(junto < 10, junto + ' pasos con dos trepando en el mismo lugar');
});
test('el camino rodea a un detenido arrodillado', () => {
  const S = noche(5, 'sensores', 3); for (let i = 0; i < 60; i += S.th.length ? 1 : 0) S.step(.05); const t = S.th[0]; t.x = 3; t.z = S.L.lot[1] / 2 + 2.6; t.st = 'detenido'; t.ar = { ph: 'rodillas', k: 1, c: -1, es: 1 }; S.step(.05); const z = t.z, s = Math.sign(t.x), otro = { x: t.x - s * 1.3, z, y: 0, r: 0, vx: 0, vz: 0 }, [ex, ez] = S.esquivo(otro, t.x + s * 1, z); assert.ok(Math.abs(ez - z) > ANCHO, 'apunta al costado'); assert.ok((ex - otro.x) * s > 0);
});
test('la misma semilla sigue dando la misma noche', () => { const r = () => { const S = noche(7, 'guardianes', 11); while (!S.over) { S.step(.05); S.ev.length = 0; } return JSON.stringify([S.result, S.th.map(t => [t.x, t.z, t.end])]); }; assert.equal(r(), r()); });
test('nadie esposa, lleva ni baila flotando en el aire', () => {
  let arrestos = 0; for (const [id, seed] of [[1, 1], [1, 3], [1, 4], [3, 3]]) {
    const L = casa(id), f = new Grid(L).ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door'), d = (t, dx, uid) => ({ uid, t, ups: true, x: f.x + dx, z: f.z + .12, r: 0, wr: 0 }), S = new Sim(L, { devices: [d('cam_wifi', 0, 1), d('sirena_ext', -.6, 2), d('luz', .6, 3)], used: {}, nerf: {}, lic: {}, protocol: 'manual' }, seed); let k = 0;
    while (!S.over) {
      S.step(.05); S.ev.length = 0; if (++k % 40 === 0 && S.th.some(t => S.live(t) && t.seen > 0 && !t.flee)) S.act('911');
      for (const c of S.police?.cops || []) if (c.ar?.ar?.ph === 'esposa') { arrestos++; assert.ok(!(c.y > .02) && !c.salt, `${id}/${seed}: policía a ${c.y} m`); } for (const t of S.th) assert.ok(!(t.anim === 'baila' && t.y > .02), 'baila a ' + t.y);
    }
  }
  assert.ok(arrestos > 50, 'arrestos ' + arrestos);
});
