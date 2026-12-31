import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LEVELS } from '../js/data.js';
import { ORDEN, libre } from '../js/campania.js';
import { MED } from '../js/huellas.js';
import { PROPIOS, huella } from '../js/muebles.js';
import { BOTIN } from '../js/botin.js';
import { PLANO_MARIANO } from '../js/casas.js';
import { auditar } from '../tools/auditar.mjs';

for (const L of LEVELS) test('geometría de ' + L.n, () => assert.deepEqual(auditar(L), []));

test('el auditor detecta una cama en el medio, un objeto flotando y un paso tapado', () => {
  const L = LEVELS[0], con = (i, x) => ({ ...L, furn: L.furn.map((f, k) => k === i ? { ...f, ...x } : f) }), cama = L.furn.findIndex(f => f.m === 'GothicBed_01');
  assert.ok(auditar(con(cama, { x: 1.9 })).some(e => e.includes('[espalda]')));
  assert.ok(auditar({ ...L, loot: L.loot.map((l, i) => i ? l : { ...l, y: 1.4 }) }).some(e => e.includes('[apoyo]')));
  assert.ok(auditar({ ...L, furn: [...L.furn, { m: 'placard', x: 2, z: -1.5, r: 0, s: 1, y: 0 }] }).some(e => e.includes('[abertura]')));
});

test('todo mueble y objeto existe, y el botín tiene características físicas completas', () => {
  const kit = ['mesada', 'mesada_libre', 'cajonera', 'pileta', 'heladera', 'television_flat'];
  for (const L of LEVELS) {
    for (const f of [...L.furn, ...L.loot]) assert.ok(MED[f.m] || PROPIOS[f.m], f.m);
    for (const f of L.furn) assert.ok(PROPIOS[f.m] || kit.includes(f.m) || fs.existsSync(new URL(`../assets/m/${f.m}.glb`, import.meta.url)), f.m);
    for (const l of L.loot) { assert.ok(BOTIN[l.m], l.m); assert.ok(l.n && l.v > 0 && l.peso > 0 && [1, 2, 3].includes(l.tam) && l.t > 0 && [1, 2].includes(l.manos) && l.ruido <= 1 && l.vis <= 1 && [1, 2, 3].includes(l.rar), l.n); }
    assert.ok(L.loot.length >= 6, L.n); assert.equal(new Set(L.loot.map(l => l.n)).size, L.loot.length);
  }
});

test('los objetos y aberturas de los guardados viejos conservan su índice', () => {
  const viejos = { 1: ['Tele del abuelo', 'Ukelele firmado'], 3: ['Tele de 65"', 'Consola', 'Caballo de porcelana', 'Notebook vintage', 'Ahorros del colchón', 'Equipo de música'], 8: ['La Dama del Mate', 'Rey sin corona', 'El Emperador', 'Caballo de Troya (mini)', 'Cofre del Paraná'] };
  for (const [id, l] of Object.entries(viejos)) assert.deepEqual(LEVELS[id - 1].loot.slice(0, l.length).map(x => x.n), l);
  assert.deepEqual(LEVELS.slice(0, 8).map(l => l.ops.length), [7, 11, 23, 15, 27, 16, 33, 16]);
});

test('Casa de Mariano: lugar en la campaña y distribución pedida', () => {
  const L = LEVELS[8], P = PLANO_MARIANO, de = (n, m) => L.furn.concat(L.loot).filter(f => { const r = L.rooms.find(q => q.n === n); return f.m === m && f.x > r.x && f.x < r.x + r.w && f.z > r.z && f.z < r.z + r.d; }), H = 'Habitación', B = 'Baño', M = 'Comedor y cocina';
  assert.equal(L.n, 'Casa de Mariano'); assert.deepEqual(ORDEN.slice(0, 4), [1, 2, 9, 3]); assert.ok(libre({ max: 1, stars: { 2: 1 } }, 9)); assert.ok(!libre({ max: 1, stars: {} }, 9));
  assert.deepEqual(L.rooms.map(r => r.n), [H, B, M]);
  const camas = de(H, 'cama_simple').map(huella); assert.equal(camas.length, 2);
  const hor = camas.find(h => Math.abs(h.s) > .9), ver = camas.find(h => Math.abs(h.c) > .9); assert.ok(hor && ver && hor.x < ver.x && hor.z < -P.altoArriba + .8);
  for (const m of ['escritorio', 'monitor', 'teclado', 'mouse', 'gabinete_pc', 'silla_oficina', 'placard', 'cardboard_box_01']) assert.ok(de(H, m).length, m);
  for (const m of ['bidet', 'inodoro', 'lavamanos']) assert.ok(de(B, m)[0].x > L.rooms[1].x + L.rooms[1].w / 2, m);
  assert.ok(de(B, 'ducha')[0].z < -P.altoArriba + 1 && de(B, 'espejo').length);
  assert.equal(de(M, 'dining_chair_02').length, 4);
  for (const m of ['mesa_comedor', 'banco', 'ventilador', 'estanteria', 'lavarropas', 'heladera', 'electric_stove', 'mesada_libre', 'pileta', 'batea', 'tacho_rojo']) assert.ok(de(M, m).length, m);
  assert.ok(de(M, 'banco')[0].z > de(M, 'mesa_comedor')[0].z && de(M, 'estanteria')[0].x < 0);
});

test('no queda decoración estacional', () => { const w = fs.readFileSync(new URL('../js/world.js', import.meta.url), 'utf8'); assert.ok(!/guirnalda|navid|bulbs/i.test(w)); });
