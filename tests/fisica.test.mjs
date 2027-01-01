import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim, Grid } from '../js/sim.js';
import { LEVELS } from '../js/data.js';
import { ORDEN } from '../js/campania.js';
import { foto, mezcla } from '../js/foto.js';
import { cuerpo, andar, mover, separar, PASO, ang, RADIO, PARED } from '../js/cuerpo.js';
import { empuje } from '../js/muebles.js';

const DT = .05, L1 = LEVELS[0];
const guarda = (devices = []) => ({ devices, used: {}, nerf: {}, protocol: 'manual' });
const puerta = L => new Grid(L).ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door');
function defensa(L, extra = []) {
  const f = puerta(L), d = [{ t: 'cam_wifi', x: f.x, z: f.z + .1, r: 0 }, { t: 'sirena_ext', x: f.x - .5, z: f.z + .1, r: 0 }, { t: 'luz', x: f.x + .5, z: f.z + .1, r: 0 }];
  for (const o of new Grid(L).ops.filter(o => o.ext && !o.up && ['window', 'door'].includes(o.t)).slice(0, 4)) d.push({ t: 'magnetico', op: o.i, x: o.x, z: o.z, r: 0 });
  return [...d, ...extra];
}
function actuar(s) { if (s.th.some(t => s.live(t) && t.seen > 0 && !t.flee)) { s.act('911'); s.act('sirena'); s.act('luces'); } }

test('arranca y frena con aceleración acotada, sin saltos de velocidad', () => {
  const g = new Grid(L1), e = cuerpo({ x: -5.5, z: 6, r: Math.PI / 2 }); let v0 = 0, max = 0, x0 = e.x;
  for (let n = 0; n < 140; n++) {
    andar(e, 5, 6, 1.5, Math.hypot(5 - e.x, 6 - e.z), PASO.camina, DT); mover(g, e, DT);
    assert.ok(Math.abs(e.v - v0) <= Math.max(PASO.camina.a, PASO.camina.d) * DT + .06, `salto de ${v0} a ${e.v}`); v0 = e.v; max = Math.max(max, e.v);
  }
  assert.ok(max > 1.4 && max < 1.56 && e.x > x0 + 7); for (let n = 0; n < 120; n++) { andar(e, 5, 6, 1.5, Math.hypot(5 - e.x, 6 - e.z), PASO.camina, DT); mover(g, e, DT); }
  assert.ok(Math.hypot(e.x - 5, e.z - 6) < .06 && e.v < .1);
});

test('gira de a poco: media vuelta lleva tiempo y pasa por velocidad baja', () => {
  const g = new Grid(L1), e = cuerpo({ x: 0, z: 6, r: Math.PI / 2 }); for (let n = 0; n < 30; n++) { andar(e, 5, 6, 1.5, 1e9, PASO.camina, DT); mover(g, e, DT); }
  let pasos = 0, lenta = 9; while (Math.abs(ang(e.r + Math.PI / 2)) > .1) { const r = e.r; andar(e, -5, 6, 1.5, 1e9, PASO.camina, DT); mover(g, e, DT); assert.ok(Math.abs(ang(e.r - r)) <= PASO.camina.w * DT + .02); lenta = Math.min(lenta, e.v); assert.ok(++pasos < 60); }
  assert.ok(pasos >= 8 && lenta < .7);
});

test('no atraviesa paredes ni muebles aunque empuje contra ellos', () => {
  for (const L of LEVELS) {
    const g = new Grid(L), r = L.rooms[0];
    for (let k = 0; k < 24; k++) {
      const c = g.libreCerca(r.x + r.w / 2, r.z + r.d / 2), [x, z] = g.pos(c), a = k / 24 * Math.PI * 2, e = cuerpo({ x, z, r: a }), casa = g.room[c];
      for (let n = 0; n < 80; n++) { andar(e, x + Math.sin(a) * 30, z + Math.cos(a) * 30, 3.8, 1e9, PASO.corre, DT); mover(g, e, DT); const q = g.cell(e.x, e.z); assert.ok(q >= 0); if (g.room[q] !== casa) { const cruzo = g.room[q]; assert.ok(L.ops.some(o => o.t === 'arch') && cruzo >= 0, `${L.n}: salió de ${r.n} hacia ${cruzo}`); break; } for (const h of g.sol) assert.ok(!empuje(h, e.x, e.z, .1), `${L.n}: adentro de ${h.f?.m}`); }
    }
  }
});

test('dos personas de frente se esquivan y nunca se superponen', () => {
  const s = new Sim(L1, guarda(), 3); const a = s.spawn('cacho'), b = s.spawn('melli'); Object.assign(a, { x: -5.6, z: 6, r: Math.PI / 2, burr: 99 }); Object.assign(b, { x: 4, z: 6, r: -Math.PI / 2, burr: 99 });
  const g = s.g, ruta = (t, x) => { g.flood(g.cell(t.x, t.z), () => 1e9, () => 1, null, g.cell(x, 6)); t.goal = { k: 'salir' }; s.setPath(t, g.path(g.cell(x, 6))); }; ruta(a, 4); ruta(b, -5.6); let min = 9;
  for (let n = 0; n < 200 && (s.live(a) || s.live(b)); n++) { for (const t of [a, b]) if (s.live(t)) { t.calm = 0; s.thief(t, DT); } s.juntos(DT); if (s.live(a) && s.live(b)) min = Math.min(min, Math.hypot(a.x - b.x, a.z - b.z)); }
  assert.ok(min > .4 && min < 1.2, 'distancia mínima ' + min); assert.ok(!s.live(a) && !s.live(b));
});

test('caerse del caño respeta la gravedad', () => {
  const s = new Sim(LEVELS[2], guarda(), 1), t = s.spawn('cacho'); Object.assign(t, { x: 6.7, z: 5.8, y: 2.2, aire: 1, vy: 0, vx: 0, vz: 0, burr: 99 }); const y = []; let n = 0; while (t.aire && n++ < 60) { s.thief(t, DT); y.push(t.y); }
  const esperado = Math.sqrt(2 * 2.2 / 9.81); assert.ok(Math.abs(n * DT - esperado) < .12, `${n * DT} s contra ${esperado}`); for (let i = 2; i < y.length - 1; i++) assert.ok(y[i - 1] - y[i] > y[i - 2] - y[i - 1] - 1e-9); assert.equal(t.y, 0);
});

test('sin teletransportes, sin pisar paredes y sin cuerpos encimados en noches completas', () => {
  for (const L of LEVELS) for (const seed of [1, 2]) {
    const f = puerta(L), s = new Sim(L, guarda(defensa(L, [{ t: 'perro', x: f.x + 2.2, z: f.z + 2, r: 0 }])), seed); let prev = null, encima = 0, n = 0;
    while (!s.over) {
      s.step(DT); actuar(s); s.ev.length = 0; const q = foto(s); n++;
      if (prev) {
        q.th.forEach((h, i) => { const p = prev.th[i]; if (!p || p.st === 'fin' || h.st === 'fin') return; const d = Math.hypot(h.x - p.x, h.z - p.z); assert.ok(d < .3, `${L.n}/${seed} ${h.id} ${h.st}/${p.st} saltó ${d.toFixed(2)} m en t=${q.t.toFixed(2)}`); assert.ok(Math.abs(h.y - p.y) < .62, `${L.n} ${h.id} ${h.st} subió ${(h.y - p.y).toFixed(2)}`); });
        q.mobs.forEach((m, i) => assert.ok(Math.hypot(m.x - prev.mobs[i].x, m.z - prev.mobs[i].z) < .45, m.t));
        if (q.police && prev.police && q.police.cops.length === prev.police.cops.length) q.police.cops.forEach((c, i) => { const p = prev.police.cops[i]; if (c.vis && p.vis) assert.ok(Math.hypot(c.x - p.x, c.z - p.z) < .42, `${L.n} policía ${p.an}→${c.an} ${Math.hypot(c.x - p.x, c.z - p.z).toFixed(2)}`); });
      }
      for (const t of s.th) if (t.st === 'anda' && !(t.suelto > 0) && !t.aire && t.y === 0) { const c = s.g.cell(t.x, t.z); if (c >= 0) for (const h of s.g.cerca.get(c) || []) if (!h.off && !h.solo) assert.ok(!empuje(h, t.x, t.z, RADIO - .13), `${L.n} ${t.id} dentro de ${h.f?.m}`); }
      for (let i = 0; i < s.th.length; i++) for (let j = 0; j < i; j++) { const a = s.th[i], b = s.th[j]; if (a.st === 'anda' && b.st === 'anda' && !a.fall && !b.fall && s.g.up(a.x) === s.g.up(b.x) && Math.hypot(a.x - b.x, a.z - b.z) < .28) encima++; }
      prev = q;
    }
    assert.ok(encima < n * .01, `${L.n}/${seed}: ${encima} pasos encimados de ${n}`); assert.ok(s.result.atascos <= 3, `${L.n}/${seed}: ${s.result.atascos} trabas`);
  }
});

test('el arresto recorre todas las fases y nadie se cuenta dos veces', () => {
  const orden = ['rinde', 'rodillas', 'esposa', 'escolta', 'sube', 'auto']; let total = 0;
  for (const L of LEVELS.slice(0, 5)) for (const seed of [1, 2, 3]) {
    const s = new Sim(L, guarda(defensa(L)), seed), fases = new Map(), avisos = new Map();
    while (!s.over) {
      s.step(DT); actuar(s); for (const e of s.ev) if (e.k === 'arrest') avisos.set(e.th, (avisos.get(e.th) || 0) + 1); s.ev.length = 0;
      for (const t of s.th) if (t.ar) { const f = fases.get(t) || []; if (f.at(-1) !== t.ar.ph) f.push(t.ar.ph); fases.set(t, f);
        if (t.ar.ph === 'esposa' && t.ar.c >= 0) { const c = s.police.cops[t.ar.c], d = Math.hypot(c.x - t.x, c.z - t.z); assert.ok(Math.abs(d - .52) < .05, 'distancia al esposar ' + d); assert.ok(Math.abs(ang(c.r - t.r)) < .5, 'orientación'); }
        if (t.ar.ph === 'escolta' && t.ar.k === 0 && t.v > .8) { const c = s.police.cops[t.ar.c], g = s.g, d = Math.hypot(g.rx(c.x) - g.rx(t.x), c.z - t.z, g.fy(c.x) + (c.y || 0) - g.fy(t.x) - t.y); assert.ok(d < 1.35, 'el policía quedó a ' + d.toFixed(2)); } }
    }
    for (const [t, f] of fases) { total++; assert.equal(avisos.get(t), 1); assert.equal(f.at(-1), 'auto', `${L.n}/${seed} ${t.n}: ${f}`); for (const p of ['rinde', 'esposa', 'escolta', 'sube']) assert.ok(f.includes(p), `${L.n}/${seed} ${t.n} salteó ${p}: ${f}`); assert.ok(f.every(p => orden.includes(p))); }
    assert.equal(s.result.det, fases.size); assert.ok(s.result.atascos < 100);
  }
  assert.ok(total >= 12, 'detenidos ' + total);
});

test('el perro no adivina: sin verlo, oírlo ni olerlo sigue en lo suyo', () => {
  const s = new Sim(L1, guarda([{ t: 'perro', x: 4.9, z: -7, r: 0 }]), 2), m = s.mobs[0], t = s.spawn('chuly'); Object.assign(t, { x: -5.6, z: 7, st: 'fuerza', op: { open: false, devs: [], nx: 0, nz: 1, x: -5, z: 7, i: 0 }, v: 0 });
  assert.equal(s.percibe(m, t, 9), 0); Object.assign(t, { x: 4.8, z: -2, v: 1.4 }); m.r = 0; assert.equal(s.percibe(m, t, 9), 2); m.r = Math.PI; assert.equal(s.percibe(m, t, 9), 0); Object.assign(t, { z: -4.2 }); m.r = Math.PI; assert.equal(s.percibe(m, t, 9), 1);
  for (let n = 0; n < 60; n++) s.mob(m, DT); assert.ok(['sospecha', 'alerta', 'persigue', 'intercepta', 'investiga'].includes(m.st), m.st);
});

test('la foto interpolada queda entre los dos pasos y no mezcla pisos', () => {
  const s = new Sim(LEVELS[2], guarda(), 1); for (let n = 0; n < 200; n++) s.step(DT); const a = foto(s); s.step(DT); const b = foto(s), m = mezcla(a, b, .5); a.th.forEach((h, i) => assert.ok(Math.abs(m.th[i].x - (h.x + b.th[i].x) / 2) < 1e-9)); assert.equal(mezcla(a, b, 1), b);
  const lejos = mezcla({ ...a, th: [{ ...a.th[0], x: 0, up: 0 }] }, { ...b, th: [{ ...b.th[0], x: 9, up: 1 }] }, .4); assert.equal(lejos.th[0].x, 0);
});

test('cargar un objeto pesado frena y obliga a buscar otra salida', () => {
  const L = LEVELS[2], s = new Sim(L, guarda(), 1), t = s.spawn('tito'); const v0 = s.climbT(-1, t); const i = s.loot.findIndex(l => l.manos === 2); if (i < 0) return; t.carry = [i]; assert.ok(s.climbT(-1, t) > v0); const [, , puerto] = s.costs(t), cano = s.g.ports.find(p => p.k === 'pipe'); assert.ok(puerto(cano, 1) > 1e5);
});
