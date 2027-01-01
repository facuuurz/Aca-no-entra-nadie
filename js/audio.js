// Sonido: muestras CC0 y síntesis (cumbia, gansos, UPS, arrestos, tutorial). La música está en musica.js
const F = { crickets: 'crickets-1', bark1: 'dog-1', bark2: 'dog-2', bark3: 'dog-3', police: 'siren-1', alarm: 'alarm-1', thunder: 'thunder-1', rain: 'rain-1', wind: 'wind-1', laugh: 'laugh-1', scream: 'scream-1', spray: 'spray-1', hiss: 'hiss-1', zap: 'electric-1', bell: 'doorbell-1', unlock: 'unlock-1', chop: 'wood_chop-1', drill: 'drill-1', cash: 'cash-1', shutter: 'camera-1', heart: 'heartbeat-1', slap: 'slap-1', splash: 'splash-1', sprinkle: 'sprinkle-1', ding: 'ding-1', glass: 'impactGlass_heavy_000', stepC: 'footstep_concrete_000', stepG: 'footstep_grass_000', stepW: 'footstep_wood_000', wood: 'impactWood_heavy_000', punch: 'impactPunch_heavy_000', metal: 'impactMetal_heavy_000', down: 'digital-power-down', up: 'digital-power-up', stat: 'digital-static', slam: 'cinematic-slam-big', glitch: 'digital-glitch-clear', horn: 'bicycle_horn-1', whoosh: 'whoosh-1' };
import { Musica } from './musica.js';
export const A = {
  b: {}, loops: {}, on: true, vol: 1, x: null,
  updateMix() {
    if (!this.buses) return;
    for (const [name,gain] of Object.entries(this.buses))
      gain.gain.setTargetAtTime(this.mix[name]/100,this.x.currentTime,.02);
  },
  init() { if (this.x) { this.x.resume(); return; } const X = this.x = new (window.AudioContext || window.webkitAudioContext)(); this.m = X.createGain();
    this.buses = {fx:X.createGain(),ambient:X.createGain(),music:X.createGain()};
    for (const gain of Object.values(this.buses)) gain.connect(this.m);
    this.updateMix(); this.m.gain.value = this.on ? .8 * this.vol : 0; const c = X.createDynamicsCompressor(); this.m.connect(c); c.connect(X.destination); this.out = c; for (const [k, f] of Object.entries(F)) fetch('assets/s/' + f + '.mp3').then(r => r.arrayBuffer()).then(a => X.decodeAudioData(a)).then(b => { this.b[k] = b; if (this.want?.[k]) this.loop(k, this.want[k]); }).catch(() => {}); },
  mute(v) { this.on = !v; if (this.m) this.m.gain.setTargetAtTime(v ? 0 : .8 * this.vol, this.x.currentTime, .05); },
  play(k, v = 1, r = 1, pan = 0) { if (!this.x || !this.b[k]) return; const s = this.x.createBufferSource(), g = this.x.createGain(); s.buffer = this.b[k]; s.playbackRate.value = r * (.95 + Math.random() * .1); g.gain.value = v; const p = this.x.createStereoPanner ? this.x.createStereoPanner() : null; s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(k === 'thunder' ? this.buses.ambient : this.buses.fx); } else g.connect(k === 'thunder' ? this.buses.ambient : this.buses.fx); s.start(); return s; },
  loop(k, v) { (this.want ||= {})[k] = v; if (!this.x) return; let l = this.loops[k]; if (!l) { if (!this.b[k] || v <= 0) return; const s = this.x.createBufferSource(), g = this.x.createGain(); s.buffer = this.b[k]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(['crickets','rain','wind'].includes(k) ? this.buses.ambient : this.buses.fx); s.start(); l = this.loops[k] = { s, g }; } l.g.gain.setTargetAtTime(v, this.x.currentTime, .25); if (v <= 0) { const q = l; delete this.loops[k]; setTimeout(() => q.s.stop(), 1500); } },
  tone(f, d = .15, v = .2, ty = 'square', f2, t0 = 0) { if (!this.x) return; const X = this.x, o = X.createOscillator(), g = X.createGain(), t = X.currentTime + t0; o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(this.score || this.buses.fx); o.start(t); o.stop(t + d + .02); },
  noise(d, v, fq, t0 = 0, q = 1) { if (!this.x) return; const X = this.x, n = Math.floor(X.sampleRate * d), b = X.createBuffer(1, n, X.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = X.createBufferSource(), f = X.createBiquadFilter(), g = X.createGain(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q; g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(this.score || this.buses.fx); s.start(X.currentTime + t0); },
  siren(d) { if (!this.x) return; const X = this.x, o = X.createOscillator(), g = X.createGain(), t = X.currentTime; o.type = 'sawtooth'; for (let i = 0; i < d * 2.2; i++) { o.frequency.setValueAtTime(720, t + i / 2.2); o.frequency.linearRampToValueAtTime(1380, t + (i + .5) / 2.2); o.frequency.linearRampToValueAtTime(720, t + (i + 1) / 2.2); } const f = X.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.13, t + .05); g.gain.setValueAtTime(.13, t + d - .3); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(f); f.connect(g); g.connect(this.buses.fx); o.start(t); o.stop(t + d); this.sir = { g, o }; },
  honk(p = 0) { for (let i = 0; i < 2; i++) { this.tone(430 + Math.random() * 60, .16, .1, 'sawtooth', 300, i * .19); this.tone(860 + Math.random() * 90, .13, .05, 'square', 640, i * .19); } },
  bark(p) { this.play(['bark1', 'bark2', 'bark3'][Math.floor(Math.random() * 3)], .75, .78, p); },
  beep() { this.tone(2050, .09, .06, 'sine'); },
  cumbia(d) {
    if (!this.x) return;
    this.score = this.buses.music;
    try { this.scheduleCumbia(d); } finally { this.score = null; }
  },
  scheduleCumbia(d) { const B = .5454 / 2, N = Math.floor(d / B); const bass = [110, 0, 0, 146.8, 164.8, 0, 0, 146.8], ch = [[440, 523, 659], [392, 494, 587]]; for (let i = 0; i < N; i++) { const t = i * B; if (bass[i % 8]) this.tone(bass[i % 8] * (Math.floor(i / 16) % 2 ? .89 : 1), .24, .28, 'triangle', 0, t); this.noise(.05, i % 2 ? .1 : .17, 6500, t, 2); if (i % 4 === 2) this.noise(.05, .16, 6500, t + B / 2, 2); if (i % 4 === 0) this.tone(150, .13, .3, 'sine', 55, t); if (i % 2) for (const f of ch[Math.floor(i / 8) % 2]) this.tone(f, .13, .035, 'square', 0, t); if ([0, 3, 4, 6].includes(i % 8)) this.tone([659, 784, 880, 784, 659, 587, 523, 587][(i * 3) % 8], .2, .06, 'sawtooth', 0, t); } },
  ok() { this.tone(660, .08, .08, 'triangle'); this.tone(990, .14, .08, 'triangle', 0, .07); }, no() { this.tone(180, .16, .1, 'square'); }, tick() { this.tone(1500, .03, .035, 'square'); },
  alert(k) { this.tone(k ? 880 : 1180, .1, .09, 'square'); this.tone(k ? 660 : 1480, .12, .09, 'square', 0, .11); },
  // Música por peligro, de 0 (calma) a 1 (robando). Va por el canal de música.
  drone(v) { if (this.x) (this.mus ||= new Musica(this.x, this.buses.music)).nivel(v); },

  // ---------- efectos propios. `en` los ubica a la izquierda o a la derecha.
  en(p, fn, filtro) {
    if (!this.x) return; const s = this.x.createStereoPanner?.() || this.x.createGain(); if (s.pan) s.pan.value = Math.max(-1, Math.min(1, p)); s.connect(this.buses.fx); if (filtro) filtro.connect(s);
    this.score = filtro || s; try { fn(); } finally { this.score = null; }
  },
  // Dos muñecas: el trinquete corre y traba
  esposas(p = 0) { this.en(p, () => { for (const t0 of [0, .34]) { for (let i = 0; i < 5; i++) { this.noise(.02, .55, 3000 + i * 260, t0 + i * .034, 5); this.tone(2300 + i * 140, .025, .035, 'square', 0, t0 + i * .034); } this.noise(.05, .8, 1700, t0 + .19, 3); this.tone(3150, .12, .045, 'triangle', 2900, t0 + .19); } }); },
  puerta(p = 0, t0 = 0) { this.en(p, () => { this.noise(.03, .4, 2400, t0, 3); this.tone(105, .2, .42, 'sine', 42, t0 + .03); this.noise(.13, .8, 380, t0 + .03, .8); this.noise(.04, .22, 1900, t0 + .11, 4); }); },
  // Chasquido, pitido, unas sílabas que no se entienden y chasquido
  radio(p = 0, t0 = 0) {
    if (!this.x) return; const f = this.x.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .9;
    this.en(p, () => { this.noise(.07, .5, 2300, t0, 1); this.tone(1150, .08, .1, 'sine', 0, t0 + .07); let t = t0 + .22; for (let i = 0; i < 6; i++) { const d = .07 + Math.random() * .07, q = 135 + Math.random() * 60; this.tone(q, d, .3, 'sawtooth', q * (.85 + Math.random() * .25), t); this.noise(d * .6, .12, 900 + Math.random() * 1500, t, 2); t += d + .02 + Math.random() * .05; } this.noise(.09, .5, 2600, t + .05, 1); }, f);
  },
  corrida(p = 0) { this.en(p, () => { for (let i = 0; i < 7; i++) { const v = 1 - i * .12, t = i * .165; this.noise(.05, .55 * v, i % 2 ? 340 : 420, t, 1.2); this.tone(i % 2 ? 88 : 98, .06, .16 * v, 'sine', 50, t); } }); },
  // Tutorial: paso cumplido y error suave
  paso() { [659.3, 784, 1046.5].forEach((f, i) => { this.tone(f, i === 2 ? .3 : .13, .09, 'triangle', 0, i * .085); }); },
  pista() { this.tone(392, .16, .08, 'sine', 0); this.tone(329.6, .24, .08, 'sine', 0, .13); },
  // Sonidos de un aviso de la noche. Devuelve true si el aviso no necesita ningún otro.
  suceso(k, p = 0) {
    if (k === 'esposas') { this.esposas(p); return true; } if (k === 'cargado') { this.puerta(p); return true; }
    if (k === 'cops') { this.puerta(p + .2); this.puerta(p + .3, .22); this.radio(p, .7); } else if (k === 'retiro') this.radio(p, .3); else if (k === 'flee') this.corrida(p);
    return false;
  },
};
