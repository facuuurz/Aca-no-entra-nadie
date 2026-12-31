import test from 'node:test';
import assert from 'node:assert/strict';
import { ESTADOS, estadoMiedo, porciento, accion, presencia, acomodar, escala, RECUERDO } from '../js/etiquetas.js';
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
