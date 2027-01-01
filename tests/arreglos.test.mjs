import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, DEV } from '../js/data.js';
import { Sim, Grid } from '../js/sim.js';
import { contra, combina, falta } from '../js/relaciones.js';
import { noVa } from '../js/campania.js';
import { preparar, defender } from './ayuda.mjs';

const vacio = (extra = {}) => ({ money: 0, devices: [], lic: {}, nerf: {}, used: {}, protocol: 'manual', ...extra });
const casa = id => LEVELS.find(l => l.id === id);

test('bajar de un cerco dura menos de un segundo, por más defensas que tenga', () => {
  let n = 0;
  for (const id of [2, 4, 5, 6, 7]) for (const t of [[], ['espinas', 'concertina', 'cerco', 'porton']]) for (const huye of ['', 'miedo']) {
    const L = casa(id), s = new Sim(L, vacio({ devices: t.map((t, i) => ({ uid: i + 1, t, lv: 3, ups: true })) }), 3);
    for (const q of ['cacho', 'mono', 'profe']) {
      const th = s.spawn(q); th.flee = huye; const total = s.climbT(-1, th); if (total <= .3) continue; s.fases(th, total); const F = th.tr;
      assert.ok(F.b + F.v < 1, `${L.n} ${q}: ${F.b + F.v}`); assert.ok(Math.abs(F.v - Math.sqrt(2 * F.resto / 9.81)) < 1e-9); n++;
      if (total > 3) assert.ok(Math.abs(th.need - total) < 1e-9, 'la demora de las defensas se conserva');
      let y = 0; for (let k = 0; k <= 200; k++) { const h = s.altura(F, k / 200); assert.ok(h >= -1e-9 && h <= F.h + 1e-9 && Math.abs(h - y) < F.h * .3); y = h; } assert.ok(Math.abs(y - F.h) < 1e-6);
    }
  }
  assert.ok(n > 40);
});
test('con la policía en el lugar no llega nadie, y después llegan todos sin amontonarse', () => {
  for (const id of [2, 3, 6, 8]) {
    const L = casa(id), g = new Grid(L), s = new Sim(L, vacio({ devices: [{ uid: 1, t: 'sirena_ext', x: 0, z: 0, r: 0, wr: 0, ups: true }] }), 9); let antes = 0, ult = -9, visitas = 0, st = ''; const llegan = [];
    while (!s.over) {
      s.step(.05); if (s.t > 8) s.act('911'); const p = s.police?.st || ''; if (p !== st) { if (p === 'aca') visitas++; st = p; }
      if (s.th.length > antes) { assert.ok(!(p === 'aca' || p === 'seva') || s.police.retiro, `${L.n}: llegó uno con la policía en la puerta`); for (let i = antes; i < s.th.length; i++) { const hueco = i ? L.waves[i][1] - L.waves[i - 1][1] : 0; if (i) assert.ok(s.t - ult >= Math.min(4, hueco) - .06, `${L.n}: entraron amontonados`); ult = s.t; llegan.push(s.t); } antes = s.th.length; } s.ev.length = 0;
    }
    assert.equal(s.th.length, L.waves.length, `${L.n}: no se perdió nadie`); assert.ok(visitas > 0); assert.ok(s.pausa > 0); assert.equal(s.th.filter(t => s.live(t)).length, 0); assert.ok(g);
    assert.ok(s.reloj(s.t) <= s.t && s.reloj(5) === 5);
  }
});
test('la noche con una garita sola termina en todas las casas', () => {
  for (const L of LEVELS) for (let seed = 1; seed <= 6; seed++) { const g = new Grid(L), [x, z] = g.pos(g.libreCerca(L.lot[0] / 2 - 2, L.lot[1] / 2 - 2)); defender(L, vacio({ devices: [{ uid: 1, t: 'garita', x, z, r: 0, ups: true }] }), seed, 0); }
});
test('el perro avisa y demora, pero se cansa, teme al ruido y no gana solo', () => {
  const L = casa(2), g = new Grid(L), f = g.ops.find(o => o.t === 'door' && o.nz > 0), [x, z] = g.pos(g.libreCerca(f.x + 1.5, f.z + 2)), S = lv => vacio({ devices: [{ uid: 1, t: 'perro', x, z, r: 0, lv, ups: true }] });
  let cansado = 0, visto = 0, huyen = 0, n = 0;
  for (let seed = 1; seed <= 10; seed++) { const s = defender(L, S(1), seed, 0, s => { if (s.mobs[0].st === 'cansado') cansado = 1; if (s.th.some(t => t.known)) visto = 1; }); huyen += s.th.filter(t => t.flee === 'miedo').length; n += s.th.length; }
  assert.ok(visto, 'muestra dónde están'); assert.ok(cansado, 'alguna vez se sienta a descansar'); assert.ok(huyen / n < .2, `espanta solo al ${Math.round(huyen / n * 100)} %`);
  const s = new Sim(L, S(1), 1), d = new Sim(L, S(3), 1); s.sirT.sirena_ext = d.sirT.sirena_ext = 5; assert.ok(s.miedoso(s.mobs[0])); assert.ok(!d.miedoso(d.mobs[0]));
});
test('los 62 equipos explican qué hacen, contra quién rinden y con qué se combinan', () => {
  const S = vacio(); assert.equal(Object.keys(DEV).length, 62);
  for (const [t, D] of Object.entries(DEV)) { for (const k of ['uso', 'ven', 'deb']) assert.ok(D[k]?.length > 10, `${t}: ${k}`); assert.ok(contra(t).length > 5, t); for (const x of combina(t, S, () => true)) assert.ok(DEV[x], `${t} → ${x}`); const f = falta(t, S); if (f) assert.ok(DEV[f.t] && f.m, t); }
  assert.equal(falta('central', vacio({ devices: [{ t: 'magnetico' }, { t: 'sirena_ext' }] })), null); assert.match(falta('central', S).m, /sensor/);
});
test('el catálogo sabe qué no sirve en cada casa', () => {
  const no = L => Object.keys(DEV).filter(t => noVa(L, DEV[t])).sort().join();
  assert.equal(no(casa(9)), 'grasa,puas,reja_sky'); assert.equal(no(casa(4)), 'grasa,puas'); assert.equal(no(casa(3)), '');
});
test('hay varias formas de ganar la mansión y el museo', () => {
  for (const id of [7, 8]) { const L = casa(id); let ganan = 0; for (const plan of ['sensores', 'trabas', 'guardianes', 'mixta']) { let g = 0; for (let s = 1; s <= 3; s++) g += defender(L, preparar(L, vacio({ money: 9000 }), plan), s * 13, 2).result.win; if (g >= 2) ganan++; } assert.ok(ganan >= 3, `${L.n}: ${ganan} estrategias`); }
});
test('ladrones, policías, perro y vigilador saltan el murete del frente, pero no un detenido', () => {
  const quien = { th: 0, poli: 0, perro: 0, ruben: 0 }; let preso = 0;
  for (const id of [1, 2, 9, 3]) for (let seed = 1; seed <= 8; seed++) {
    const L = casa(id), g = new Grid(L), pon = (t, x, z, uid) => { const [a, b] = g.pos(g.libreCerca(x, z)); return { uid, t, x: a, z: b, r: 0, ups: true }; }, f = L.lot[1] / 2;
    const S = vacio({ devices: [pon('perro', 3, f - 2, 1), pon('garita', -4, f - 2, 2), { uid: 3, t: 'sirena_ext', x: 0, z: 0, r: 0, wr: 0, ups: true }] });
    const s = defender(L, S, seed, 2, s => {
      for (const t of s.th) { if (t.st === 'salta' && t.alto < .6) quien.th++; if (t.ar?.ph === 'escolta' && t.st === 'salta') preso++; }
      for (const c of s.police?.cops || []) if (c.salt?.bajo) { quien.poli++; assert.ok(c.y <= .51); assert.notEqual(c.ar?.ar?.ph, 'escolta'); }
      for (const m of s.mobs) if (m.salt) { quien[m.t === 'perro' ? 'perro' : 'ruben']++; assert.ok((m.ty || 0) < .6); }
    }); assert.ok(s.over);
  }
  assert.ok(quien.th && quien.poli && quien.perro && quien.ruben, JSON.stringify(quien)); assert.equal(preso, 0);
});
