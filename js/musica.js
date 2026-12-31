// Música de la noche: cuatro capas sintetizadas que entran y salen según el peligro.
// No usa temporizadores. Vive mientras alguien le avise el peligro: si dejan de llamarla
// (menú, pausa, resultados) se apaga sola en un par de segundos.
export const PASO = .3125, CAPAS = ['calma', 'ronda', 'adentro', 'robo'];
const RAMPA = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
// Cuánto suena cada capa con un peligro de 0 a 1
export function mezclaDe(v) {
  v = Math.max(0, Math.min(1, +v || 0));
  return { calma: 1 - .65 * RAMPA(v, .3, .8), ronda: RAMPA(v, .05, .4), adentro: RAMPA(v, .5, .8), robo: RAMPA(v, .85, 1) };
}
const TOPE = { calma: .05, ronda: .085, adentro: .1, robo: .075 };
// Dieciséis pasos en la menor. 0 es silencio.
const SUELTAS = [220, 0, 0, 0, 0, 0, 261.6, 0, 0, 0, 0, 246.9, 0, 0, 0, 0, 220, 0, 0, 0, 0, 0, 329.6, 0, 0, 0, 0, 293.7, 0, 0, 0, 0];
const BAJO = [55, 0, 55, 82.4, 0, 55, 0, 65.4, 55, 0, 55, 82.4, 0, 87.3, 82.4, 0];
const PUNTA = [440, 0, 523.3, 0, 493.9, 0, 440, 415.3, 440, 0, 523.3, 0, 587.3, 0, 523.3, 493.9];

export class Musica {
  constructor(X, salida) {
    this.X = X; this.n = 0; this.prox = -1; this.ult = -9; this.v = 0; this.capa = {};
    for (const c of CAPAS) { const g = this.capa[c] = X.createGain(); g.gain.value = 0; g.connect(salida); }
    const f = (tipo, frec, q) => { const n = X.createBiquadFilter(); n.type = tipo; n.frequency.value = frec; n.Q.value = q; return n; };
    const voz = (tipo, frec, vol, destino) => { const o = X.createOscillator(), g = X.createGain(); o.type = tipo; o.frequency.value = frec; g.gain.value = vol; o.connect(g); g.connect(destino); o.start(); return g; };
    // Colchón de calma: tres senos que respiran a distinto ritmo
    for (const [frec, vol, lento] of [[110, .5, .07], [164.8, .3, .11], [261.6, .16, .05]]) voz('sine', lento, vol * .45, voz('sine', frec, vol, this.capa.calma).gain);
    // Fondo grave de alguien que ronda y roce de medio tono cuando ya entró
    const bajo = f('lowpass', 210, .7), roce = f('lowpass', 620, .8); bajo.connect(this.capa.ronda); roce.connect(this.capa.adentro);
    for (const q of [55, 55.4]) voz('sawtooth', q, .4, bajo); for (const q of [220, 233.1]) voz('triangle', q, .13, roce);
    const n = Math.floor(X.sampleRate * .05), b = this.golpe = X.createBuffer(1, n, X.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    this.filtro = f('highpass', 5200, .7); this.filtro.connect(this.capa.robo);
  }
  nota(frec, dur, vol, tipo, capa, t) {
    const X = this.X, o = X.createOscillator(), g = X.createGain(); o.type = tipo; o.frequency.value = frec; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(this.capa[capa]); o.start(t); o.stop(t + dur + .02);
  }
  // Avisar el peligro. Se puede llamar en cada cuadro.
  nivel(v, t = this.X.currentTime) {
    const m = mezclaDe(v);
    if (Math.abs(v - this.v) > .01 || t - this.ult > .5) {
      for (const c of CAPAS) { const g = this.capa[c].gain, sube = m[c] * TOPE[c]; g.cancelScheduledValues(t); g.setTargetAtTime(sube, t, v > this.v ? .7 : 1.4); g.setTargetAtTime(0, t + 1.6, .6); }
      this.v = v; this.ult = t;
    }
    if (this.prox < t) this.prox = t + .05;
    while (this.prox < t + .2) { this.paso(this.n++, this.prox, m); this.prox += PASO; }
  }
  paso(n, t, m) {
    const a = SUELTAS[n % 32], b = BAJO[n % 16], c = PUNTA[n % 16];
    if (a && m.ronda) this.nota(a, 1.1, .5, 'triangle', 'ronda', t);
    if (b && m.adentro) this.nota(b * 2, .26, .75, 'triangle', 'adentro', t);
    if (!m.robo) return; if (c) this.nota(c, .2, .4, 'triangle', 'robo', t);
    const s = this.X.createBufferSource(), g = this.X.createGain(); s.buffer = this.golpe; g.gain.value = n % 2 ? .35 : .6; s.connect(g); g.connect(this.filtro); s.start(t);
  }
}
