import test from 'node:test';
import assert from 'node:assert/strict';
import { Musica, mezclaDe, CAPAS } from '../js/musica.js';
import { A } from '../js/audio.js';

// Contexto de mentira: alcanza para contar notas y ver adónde van
function contexto() {
  const param = () => ({ value: 0, ev: [], setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues(t) { this.ev = this.ev.filter(e => e[1] < t); }, setTargetAtTime(v, t) { this.ev.push([v, t]); } });
  const X = { currentTime: 0, sampleRate: 8000, inicios: [], nodo: () => ({ gain: param(), frequency: param(), Q: param(), playbackRate: param(), connect() {}, stop() {}, start: t => X.inicios.push(t ?? 0) }), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
  for (const k of ['Gain', 'Oscillator', 'BiquadFilter', 'BufferSource']) X['create' + k] = X.nodo; return X;
}
test('la música suma capas con el peligro y nunca se pasa', () => {
  const a = mezclaDe(0), b = mezclaDe(.15), c = mezclaDe(.8), d = mezclaDe(1);
  assert.deepEqual(a, { calma: 1, ronda: 0, adentro: 0, robo: 0 }); assert.ok(b.ronda > 0 && !b.adentro); assert.ok(c.adentro === 1 && !c.robo); assert.ok(d.robo === 1 && d.calma < .5);
  for (const v of [-1, NaN, 7]) for (const k of CAPAS) assert.ok(mezclaDe(v)[k] >= 0 && mezclaDe(v)[k] <= 1);
});
test('si nadie avisa el peligro, la música queda programada para apagarse', () => {
  const X = contexto(), M = new Musica(X, {}); for (let t = 0; t < 4; t += 1 / 30) M.nivel(1, t);
  for (const c of CAPAS) { const [v, t] = M.capa[c].gain.ev.at(-1); assert.equal(v, 0); assert.ok(t < 6); }
  assert.ok(X.inicios.every(t => t < 4.6), 'no deja notas colgadas para después');
});
test('sin permiso de sonido ningún efecto rompe el juego', () => {
  assert.equal(A.x, null); for (const k of ['esposas', 'puerta', 'radio', 'corrida', 'paso', 'pista', 'drone']) A[k](0);
  assert.equal(A.suceso('esposas'), true); assert.equal(A.suceso('cops'), false); assert.equal(A.suceso('otro'), false);
});
