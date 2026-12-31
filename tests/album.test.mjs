import test from 'node:test';
import assert from 'node:assert/strict';
import { FIGURITAS, IDS, validar, sumar, estado, pegadas } from '../js/album.js';
import { decode } from '../js/save.js';
import { THIEF } from '../js/data.js';

const base = () => decode('{"lv":1,"max":1,"money":50,"devices":[]}'), fin = (id, end) => ({ id, end });
test('el álbum tiene los trece ladrones con truco y excusa cortos y distintos', () => {
  assert.deepEqual([...IDS].sort(), Object.keys(THIEF).sort());
  const textos = Object.values(FIGURITAS).flat(); assert.equal(new Set(textos).size, IDS.length * 2);
  for (const t of textos) { assert.ok(t.length <= 90, t); assert.ok(!/[—–]/.test(t), t); }
});
test('detener pega la figurita una sola vez y espantar solo la deja vista', () => {
  const s = base(); assert.equal(s.album, undefined); assert.equal(estado(s, 'cacho'), 'nada');
  assert.deepEqual(sumar(s, [fin('cacho', 'espantado'), fin('chuly', 'disuadido'), fin('tito', 'robo')]), []);
  assert.equal(estado(s, 'cacho'), 'visto'); assert.equal(estado(s, 'tito'), 'nada');
  assert.deepEqual(sumar(s, [fin('cacho', 'detenido'), fin('cacho', 'detenido')]), ['cacho']); assert.deepEqual(sumar(s, [fin('cacho', 'detenido')]), []);
  assert.deepEqual(s.album, { cacho: [3, 1], chuly: [0, 1] }); assert.equal(pegadas(s), 1);
  assert.deepEqual(decode(JSON.stringify(s)), s, 'sobrevive a guardar y cargar');
});
test('una partida vieja o con el álbum roto carga igual', () => {
  assert.equal(base().version, 3);
  for (const album of [null, 7, 'x', [], { cacho: 1, otro: [1, 1], tito: [-1, 2], mono: [1.5, 0], ruth: [0, 0] }]) { const s = decode(JSON.stringify({ ...base(), album })); assert.ok(s); assert.equal(s.album, undefined); }
  assert.deepEqual(validar({ ruth: [2, 0], tito: ['1', 0] }), { ruth: [2, 0] });
});
