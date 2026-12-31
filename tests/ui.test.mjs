import test from 'node:test';
import assert from 'node:assert/strict';
import { ESTADOS, estadoMiedo, porciento, accion, presencia, acomodar, escala, RECUERDO } from '../js/etiquetas.js';
import { Grid } from '../js/rejilla.js';
import { DEV, LEVELS } from '../js/data.js';
import { cubre, ciegos, accesos, resumen, dondeEsta } from '../js/cobertura.js';
import { filtrar } from '../js/busqueda.js';
import { numeros, antesDespues } from '../js/fichas.js';
import { nuevo, mejorar, presupuesto } from '../js/mejoras.js';
import { settings, translate, actions } from '../js/options.js';

const h = (o = {}) => ({ id: 'cacho', known: true, visto: true, seen: 1, st: 'anda', fear: 0, prog: 0, act: '', op: -1, carry: [], flee: '', ...o });

test('los seis estados de miedo respetan los límites pedidos', () => {
  const casos = { 0: 'Tranquilo', 20: 'Tranquilo', 21: 'Inquieto', 40: 'Inquieto', 41: 'Nervioso', 60: 'Nervioso', 61: 'Asustado', 80: 'Asustado', 81: 'Aterrorizado', 99: 'Aterrorizado', 100: 'Huida por miedo', 140: 'Huida por miedo' };
  for (const [f, n] of Object.entries(casos)) assert.equal(estadoMiedo(+f).n, n, f);
  assert.equal(porciento(99.8), 99, 'nunca anuncia 100 antes de tiempo');
  assert.equal(new Set(ESTADOS.map(e => e.marcas)).size, 6);
});
test('miedo y acción conviven: ninguna acción cambia el porcentaje de miedo', () => {
  const x = h({ fear: 72, st: 'fuerza', act: 'fuerza', prog: .35, op: 0 });
  assert.deepEqual(accion(x, [{ t: 'window' }]), { n: 'Forzando ventana', p: 35, tipo: 'acc' });
  assert.equal(porciento(x.fear), 72);
  const f = h({ fear: 64, flee: 'policía' });
  assert.equal(accion(f).n, 'Huye de la policía');
  assert.equal(porciento(f.fear), 64);
  assert.equal(accion(h({ st: 'detenido', ar: { ph: 'esposa', k: .5, c: 0 } })).p, 50);
  assert.equal(accion(h()), null);
});
test('no revela a quien no fue descubierto y recuerda por unos segundos al que se perdió de vista', () => {
  assert.equal(presencia(h({ known: false, seen: 9, say: 'hola' }), null, 1).ver, 0);
  const a = presencia(h({ x: 3 }), null, 10); assert.equal(a.ver, 1);
  const perdido = h({ x: 9, visto: false, seen: 0 }), b = presencia(perdido, a.mem, 12);
  assert.ok(b.ver > 0 && b.ver < 1 && b.viejo); assert.equal(b.mem.h.x, 3, 'queda el último lugar visto, no el real');
  assert.equal(presencia(perdido, a.mem, 10 + RECUERDO + .1).ver, 0);
  assert.equal(presencia(h({ st: 'fin' }), a.mem, 11).ver, 0);
  assert.equal(presencia(h({ visto: false, flee: 'miedo', seen: 2 }), null, 1).ver, 0, 'manda `visto` cuando existe');
});
test('las etiquetas no se pisan ni salen de la pantalla', () => {
  const cajas = Array.from({ length: 7 }, (_, i) => ({ x: 400 + i * 6, y: 300 + i * 3, d: 8 + i, w: 150, h: 60 })), feed = { x: 420, y: 60, w: 300, h: 120 };
  acomodar(cajas, 1280, 720, [feed]);
  const r = cajas.map(c => [c.px - c.w / 2, c.py - c.h, c.px + c.w / 2, c.py]);
  for (const a of r) assert.ok(a[0] >= 0 && a[1] >= 0 && a[2] <= 1280 && a[3] <= 720);
  r.push([feed.x, feed.y, feed.x + feed.w, feed.y + feed.h]);
  for (let i = 0; i < r.length; i++) for (let j = 0; j < i; j++) assert.ok(!(r[i][0] < r[j][2] && r[i][2] > r[j][0] && r[i][1] < r[j][3] && r[i][3] > r[j][1]), i + '/' + j);
  assert.deepEqual([cajas[0].px, cajas[0].py], [400, 300], 'la más cercana no se mueve');
  assert.ok(escala(5) > escala(20) && escala(200) >= .7);
});
test('las teclas nuevas no pisan las que el jugador ya había cambiado', () => {
  const o = settings({ keys: { n: 'k', '1': '1' } });
  assert.equal(translate(o.keys, 'k'), 'n');
  assert.notEqual(o.keys.k, 'k');
  assert.equal(new Set(Object.values(o.keys)).size, Object.keys(actions).length);
  assert.deepEqual(settings(JSON.parse(JSON.stringify(o))), o);
});

const L1 = LEVELS[0], partida = (devices = [], money = 1000) => ({ lv: 1, money, devices, nerf: {}, used: {}, lic: {}, fav: ['rejas'], recientes: ['luz', 'cam_wifi'], protocol: 'manual' });
test('cobertura: una cámara ve adelante, no atrás ni a través de la pared', () => {
  const g = new Grid(L1), S = partida([{ uid: 1, t: 'cam_wifi', x: -1, z: 3.12, r: 0, wr: 0 }]), c = S.devices[0];
  assert.ok(cubre(g, S, c, -1, 6)); assert.ok(!cubre(g, S, c, -1, 1)); assert.ok(!cubre(g, S, c, -1, 14));
  const a = ciegos(g, partida()), b = ciegos(g, S); assert.equal(a.visto, 0); assert.ok(b.visto > .1 && b.celdas.length < a.celdas.length);
  assert.ok(!cubre(g, S, c, -1, 13)); c.lv = 3; assert.ok(cubre(g, S, c, -1, 13), 'mejorar amplía lo que ve ese equipo');
});
test('accesos: cada entrada dice si frena y si avisa, y el repaso avisa sin bloquear', () => {
  const g = new Grid(L1), S = partida(), ac = accesos(g, S); assert.ok(ac.length >= 5 && ac.every(a => a.n === 2));
  const p = g.ops.find(o => o.ext && o.t === 'door'); S.devices.push({ uid: 1, t: 'magnetico', op: p.i, x: p.x, z: p.z, r: 0 }); assert.equal(accesos(g, S).find(a => a.o === p).n, 1);
  S.devices.push({ uid: 2, t: 'cerrojo', op: p.i, x: p.x, z: p.z, r: 0 }); assert.equal(accesos(g, S).find(a => a.o === p).n, 0); assert.match(dondeEsta(g, S.devices[0]), /^Puerta de /);
  const r = resumen(g, S, L1); assert.equal(r.sen, 1); assert.equal(r.flojos, ac.length - 1); assert.ok(r.avisos.some(a => a.g === 2)); assert.ok(resumen(g, partida(), L1).avisos[0].m.includes('No instalaste nada'));
  for (const l of LEVELS) assert.ok(accesos(new Grid(l), partida()).length >= 3, l.n);
});
test('catálogo: busca sin acentos, filtra y ordena', () => {
  const ids = Object.keys(DEV), S = partida([{ uid: 1, t: 'traba', op: 1, lv: 2 }], 50);
  assert.ok(filtrar(ids, S, { cat: 'ver', texto: 'camara termica' }).includes('cam_term')); assert.deepEqual(filtrar(ids, S, { cat: 'fav' }), ['rejas']); assert.deepEqual(filtrar(ids, S, { cat: 'rec' }), ['luz', 'cam_wifi']);
  assert.ok(filtrar(ids, S, { cat: 'todo', filtro: 'plata' }).every(t => DEV[t].p <= 50)); assert.deepEqual(filtrar(ids, S, { cat: 'todo', filtro: 'puestos' }), ['traba']); assert.equal(filtrar(ids, S, { cat: 'todo', orden: 'nivel' })[0], 'traba');
  const p = filtrar(ids, S, { cat: 'todo' }).map(t => DEV[t].p); assert.deepEqual(p, [...p].sort((a, b) => a - b));
});
test('ficha: la comparación sale de las mismas cuentas que usa la noche', () => {
  const S = partida(), f = antesDespues(S, 'cam_wifi', 1).find(x => x[0] === 'Alcance'); assert.equal(f[3], true); assert.notEqual(f[1], f[2]);
  S.nerf.rejas = 2; assert.ok(numeros(S, 'rejas', 1).some(n => n[0] === 'La banda lo conoce')); assert.ok(!numeros(S, 'rejas', 3).some(n => n[0] === 'La banda lo conoce'));
  for (const t of Object.keys(DEV)) for (const l of [1, 2, 3]) assert.ok(numeros(partida(), t, l).every(n => n[1] && !/NaN|undefined/.test(n[1])), t);
});
test('treinta cámaras: mejorar dos cobra dos y deja veintiocho igual', () => {
  const S = partida([], 200); for (let i = 1; i <= 30; i++) S.devices.push(nuevo(S, 'cam_wifi', i, { x: 0, z: 0, r: 0, wr: 0 }));
  assert.equal(presupuesto(S, [3, 9]).total, 180); assert.ok(mejorar(S, [3, 9]).ok); assert.equal(S.money, 20); assert.deepEqual(S.devices.filter(d => d.lv === 2).map(d => d.uid), [3, 9]);
  const antes = JSON.stringify(S); assert.equal(mejorar(S, [1]).motivo, 'plata'); assert.equal(JSON.stringify(S), antes);
});
test('limpiar los carteles no falla si habló solo el segundo policía', async () => {
  const { Etiquetas } = await import('../js/etiquetas.js'), e = new Etiquetas({}, {}); let n = 0; e.voz = []; e.voz[1] = { remove: () => n++ };
  e.limpiar(); assert.equal(n, 1); assert.deepEqual(e.voz, []);
});
