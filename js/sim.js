// Simulación de la noche. No conoce el 3D: recibe una casa y los equipos, y avanza de a pasos fijos de 50 ms.
import { DEV, THIEF, EVENT, PROTOCOLS } from './data.js';
import { Grid, frente, CS, INF, FENCE, FH, BASE } from './rejilla.js';
import { desgaste } from './mejoras.js';
import { ficha } from './botin.js';
import { separar } from './cuerpo.js';
import { ladron } from './ladron.js';
import { policia } from './policia.js';
import { guardianes } from './guardianes.js';
export { Grid, frente, FENCE, FH, BASE };
const nv = d => d?.lv || 1;
// Factores de un equipo según SU nivel. Lo que la banda aprendió se compensa mejorando ese equipo.
export function eff(S, t, lv = 1) { return [1, 1.3, 1.6][lv - 1] * (1 - .25 * desgaste(S, t, lv)); }
export function reach(S, t, lv = 1) { return (DEV[t].range || 0) * (1 + .15 * (lv - 1)); }
export function hardness(S, t, lv = 1) { const D = DEV[t]; return ((D.hard || 0) + (D.hup ? D.hup[lv - 1] : 0)) * (1 - .25 * desgaste(S, t, lv)); }
export function upsWh(niveles) { return niveles.reduce((a, lv) => a + [DEV.ups.wh, 220, 400][lv - 1], 0); }

export class Sim {
  constructor(L, S, seed = 1) {
    this.L = L; this.S = S; this.dif = L.dif ?? L.id; this.ver = 0; this.pausa = 0; this.pausas = []; this.turno = 0; this.g = new Grid(L); this.t = 0; this.seed = seed * 7919 + 13; this.ev = []; this.th = []; this.wi = 0; this.over = false; for (const p of this.g.ports) if (p.a < 0 || p.b < 0) console.warn('portal fuera del plano', L.id, p.o);
    this.inventory = new Map();
    this.mejor = new Map();
    for (const d of S.devices) { this.inventory.set(d.t, (this.inventory.get(d.t) || 0) + 1); this.mejor.set(d.t, Math.max(this.mejor.get(d.t) || 1, nv(d))); }
    this.dev = S.devices.map((d, i) => ({ ...d, i, D: DEV[d.t], on: true, blind: 0, act: 0, cd: 0, hit: {}, st: { c: 0, a: 0, m: 0 } }));
    this.loot = L.loot.map((l, i) => ({ ...ficha(l), i, taken: 0, ac: this.g.acceso[i], tir: null, safe: this.dev.find(d => d.t === 'caja' && d.loot === i) || null }));
    this.ruidos = []; this.alarde = []; if (this.count('porton')) this.g.cerrado = true;
    for (const d of this.dev) if (d.t === 'garita') this.g.sumar({ x: d.x, z: d.z, hx: .68, hz: .68, c: Math.cos(d.r || 0), s: Math.sin(d.r || 0), y0: 0, y1: 2.3, solo: 'th' });
    for (const d of this.dev) if (d.op != null) (this.g.ops[d.op].devs ||= []).push(d);
    for (const o of this.g.ops) { o.devs ||= []; }
    this.gridOn = true; this.netOn = true; this.cut = null; this.outT = 0; this.wh = this.whMax = upsWh(this.dev.filter(d => d.t === 'ups').map(nv)) + (this.count('solar') ? 5000 : 0);
    this.police = null; this.pcd = 0; this.eta = 1; this.sirT = { sirena_ext: 0, sirena_int: 0 }; this.trips = []; this.lights = 0; this.cds = { sirena: 0, luces: 0, voz: 0 };
    this.stat = { automations: 0, replans: 0, teamwork: 0, det: 0, esp: 0, dis: 0, rob: 0, stolen: 0, entered: 0, contrib: {}, miedo: 0, atascos: 0, recuperado: 0, combo: 0, pay: 0, falsas: 0, false911: 0 };
    this.protocol = typeof S.protocol === 'string' && Object.hasOwn(PROTOCOLS, S.protocol) ? S.protocol : 'manual';
    this.mobs = [];
    for (const d of this.dev) if (['perro', 'garita', 'aspiradora', 'dron', 'gansos'].includes(d.t)) for (let k = 0; k < (d.t === 'gansos' ? 3 : 1); k++)
      this.mobs.push({ t: d.t, d, k, hx: d.x + (k === 1 ? 1 : 0), hz: d.z + (k === 2 ? 1 : 0), x: d.x + (k === 1 ? .8 : 0), z: d.z + (k === 2 ? .8 : 0), y: 0, r: d.r || 0, st: 'casa', path: [], pi: 1, rp: 0, busy: 0, an: 'quieto' });
    this.evs = L.ev.map(e => ({ k: e[0], a: e[1], d: e[2], on: false })); this.total = this.loot.reduce((a, l) => a + l.v, 0);
    this.fav = Object.entries(S.used || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); this.meter = [-L.lot[0] / 2 + 1.2, L.lot[1] / 2 - .4]; this.meterCut = 0;
    const X = this.count('gabinete'); this.meterT = 5 + (X ? 16 + (this.lv('gabinete') > 1 ? 10 : 0) : 0);
    this.power(0);
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  count(t) { return this.inventory.get(t) || 0; }
  // Nivel de lo que trabaja para toda la casa: el mejor instalado de ese tipo.
  lv(t) { return this.mejor.get(t) || 1; }
  aporta(t, v, d) { this.stat.contrib[t] = (this.stat.contrib[t] || 0) + v; if (d) d.st.c += v; else for (const e of this.dev) if (e.t === t) { e.st.c += v; break; } }
  ruido(x, z, r) { this.ruidos.push({ x, z, r, t: this.t }); }
  works(t) { return this.inventory.has(t) && this.dev.some(d => d.t === t && d.ok); }
  isOn(k) { return this.evs.some(e => e.k === k && e.on); }
  say(k, m, o = {}) { this.ev.push({ k, m, t: this.t, ...o }); }
  bubble(th, m, d = 2.6) { th.say = m; th.sayT = d; }
  // -------- energía y red
  hours() { return 8 / this.L.dur; }
  draw() { let w = 10; for (const d of this.dev) { if (this.auto(d) || d.ups === false || d.sold) continue; w += d.t === 'luz' ? (d.act > 0 ? d.D.w : .5) : d.D.w * (d.t === 'poe' && this.lv('poe') > 1 ? .5 : 1); } return w; }
  auto(d) { const l = nv(d); return d.D.batt || (d.t === 'luz' && l === 3) || (d.t === 'central' && l >= 2) || (d.t === 'persiana' && l === 3) || (d.t === 'cerco' && l === 3); }
  power(dt) {
    const grid = this.gridOn && !this.cut; let src = grid ? 'red' : null;
    if (!grid) {
      this.outT += dt; const g = this.count('generador') ? [10, 4, 0][this.lv('generador') - 1] : INF;
      if (this.outT >= g) src = 'grupo'; else if (this.wh > 0) { this.wh = Math.max(0, this.wh - this.draw() * dt * this.hours()); src = 'ups'; if (this.wh <= 0) { src = null; this.say('ups', 'La UPS se quedó sin batería', { bad: 1 }); } }
    } else { this.outT = 0; this.wh = Math.min(this.whMax, this.wh + this.whMax * dt * .02); }
    if (src !== this.src) { if (this.src !== undefined) this.say('power', src === 'red' ? 'Volvió la luz' : src === 'ups' ? 'Corte de luz: la UPS mantiene todo' : src === 'grupo' ? 'Arrancó el grupo electrógeno' : 'Todo apagado: no hay respaldo', { src, bad: !src }); this.src = src; }
    const router = !!src, poe = this.dev.some(d => d.t === 'poe') && src;
    const comm = (this.netOn && router) || (this.count('g4') && src); this.comm = comm;
    const jams = this.th.filter(t => t.perk.includes('inhibidor') && t.st !== 'fin' && this.near(t));
    this.jam = 0;
    for (const d of this.dev) {
      const a = this.auto(d), l = nv(d); let ok = a || (src === 'red' || src === 'grupo' || (src === 'ups' && d.ups !== false));
      d.why = ok ? '' : 'sin luz';
      if (ok && d.D.net === 'wifi' && !poe) {
        const imm = (d.t === 'gnomo' && l > 1) || (d.t === 'magnetico' && l > 1) || (['pir', 'vibracion', 'rotura', 'radar', 'smart', 'pir_ext'].includes(d.t) && l === 3);
        if (d.hk > 0) { ok = false; d.why = 'hackeada'; } else if (!router && d.D.cam && d.t !== 'gnomo') { ok = false; d.why = 'sin router'; }
        else if (!imm && !comm && d.D.cam && !(this.count('nvr') && src)) { ok = false; d.why = 'sin internet'; }
        else if (!imm && d.x != null) for (const j of jams) if (this.g.dr(j, d) < 7) { ok = false; d.why = 'inhibida'; this.jam++; }
      }
      if (d.hk > 0) { d.hk -= dt; if (d.hk <= 0) this.say('ok', 'Recuperaste ' + d.D.n.toLowerCase()); } if (d.blind > 0) { d.blind -= dt; if (d.blind <= 0) this.say('ok', d.D.n + ' limpió su lente'); else { ok = false; d.why = 'pintada'; } }
      if (d.dead) { ok = false; d.why = 'rota'; }
      if (this.lastOk && d.D.net && d.ok && !ok && d.why === 'inhibida' && !d.jl) { d.jl = 1; this.say('jam', d.D.n + ': señal inhibida', { bad: 1 }); }
      d.ok = ok;
    } this.lastOk = true;
    for (const o of this.g.ops) o.shut = o.devs.some(d => d.t === 'persiana' && d.ok);
    if (jams.length && this.works('antijam')) for (const j of jams) if (!j.aj) { j.aj = 1; this.say('alert', '¡Inhibidor detectado!', { th: j }); this.trip(this.dev.find(d => d.t === 'antijam'), this.lv('antijam') > 1 ? j : null); if (this.lv('antijam') === 3) { j.perk = j.perk.filter(p => p !== 'inhibidor'); this.scare(j, 30, 'antijam'); this.bubble(j, '¡Se me quemó la mochila!'); } }
  }
  near(t) { return Math.abs(this.g.rx(t.x)) < this.L.lot[0] / 2 + 8 && Math.abs(t.z) < this.L.lot[1] / 2 + 8; }
  // -------- miedo
  E(th, t, lv = this.lv(t)) { return eff(this.S, t, lv) * (th && th.perk.includes('aprende') && this.fav.includes(t) ? .5 : 1); }
  scare(th, a, t, txt, d) {
    if (!th || th.st === 'fin' || th.st === 'detenido') return 0; const lv = d ? nv(d) : this.lv(t), dif = this.dif, cap = (dif > 6 ? 44 : dif > 4 ? 50 : 58) * (DEV[t]?.tope || 1) * this.E(th, t, lv), had = th.by[t] || 0; const v = Math.min(a * (t === 'base' ? 1 : this.E(th, t, lv)), Math.max(0, cap - had)); if (v <= 0) return 0;
    th.by[t] = had + v; th.calm = 0; th.fear += v / th.br; this.stat.miedo += v / th.br; if (d) d.st.m += v; this.aporta(t, v, d); this.tag(th, t); if (txt) this.say('hit', txt, { th, equipment: t });
    if (th.fear >= 100 && !th.flee) this.flee(th, 'miedo'); return v;
  }
  tag(th, t) { if (t !== 'base' && !th.hist.includes(t)) { th.hist.push(t); if (th.hist.length > 1) this.say('combo', 'x' + th.hist.length, { th, equipment: t }); this.stat.combo = Math.max(this.stat.combo, th.hist.length); } }
  flee(th, why) {
    if (['sube', 'trepa', 'salta'].includes(th.st)) { th.fl2 = why; return; } th.flee = why; th.st = 'anda'; th.stun = 0; if (th.carry.length) { this.soltar(th); th.st = 'suelta'; th.prog = 0; }
    { const s = th.st; this.exit(th); if (th.st === 'anda') th.st = s; } this.bubble(th, ['¡Me voy, me voy!', '¡Abortamos!', '¡Mamaaaá!', '¡Corré, corré!'][Math.floor(this.rnd() * 4)]); this.say('flee', th.n + ' huye', { th });
  }
  see(th, s = 3) { if (!th.known) { th.known = true; this.say('seen', 'Intruso detectado: ' + th.n, { th }); } th.seen = Math.max(th.seen, s); }
  trip(d, th) {
    if (!d) return; const k = d.t; if (d.cd > 0) return; d.cd = 6; d.act = Math.max(d.act, 1.5); if (th) { this.see(th, 5); this.tag(th, k); this.aporta(k, 14, d); d.st.a++; }
    this.say('alert', d.D.n + (d.op != null ? ' (' + this.opName(d.op) + ')' : d.x != null ? ' (' + this.where(d.x, d.z) + ')' : ''), { d, th }); this.trips.push([this.t, k, !!th]); this.alertAt = th || this.alertAt;
    // Las falsas alarmas también gastan el tiempo de recarga.
    if (d.D.sens && this.protocol !== 'manual' && this.act(this.protocol)) {
      this.stat.automations++;
      this.say('ok', 'Automático · ' + PROTOCOLS[this.protocol] + ' por ' + d.D.n.toLowerCase());
    }
    for (const m of this.mobs) if (m.t === 'dron' && th && m.st === 'casa') { m.st = 'va'; m.target = th; this.say('mob', 'Despega el dron'); }
    if (this.works('central')) {
      if (th || this.rnd() < .7) this.fire(k);
      const rec = this.trips.filter(x => this.t - x[0] < 22); const kinds = new Set(rec.map(x => x[1]));
      if ((kinds.size > 1 || DEV[k].cam || this.lv('central') === 3) && !this.police && this.comm) this.call911(true);
      else if (!this.police && !this.comm && !this.nocomm) { this.nocomm = 1; this.say('net', 'La central no puede llamar: sin internet ni 4G. Llamá vos al 911', { bad: 1 }); }
    }
  }
  where(x, z) { const r = this.g.roomAt(x, z); if (r < 0 && this.g.up(x)) return 'Terraza'; if (this.hz == null) { this.hz = Math.max(...this.L.rooms.filter(q => !q.up).map(q => q.z + q.d)); this.hb = Math.min(...this.L.rooms.filter(q => !q.up).map(q => q.z)); } return r >= 0 ? this.L.rooms[r].n : z > this.hz ? 'Frente' : z < this.hb ? 'Fondo' : x < 0 ? 'Lateral izquierdo' : 'Lateral derecho'; }
  opName(i) { const o = this.g.ops[i]; if (o.t === 'pipe') return 'Caño ' + (o.nz > 0 ? 'del frente' : o.nz < 0 ? 'del fondo' : 'del costado'); const e = .5; const r = Math.max(this.g.roomAt(o.x + e * (o.o === 'v'), o.z + e * (o.o === 'h')), this.g.roomAt(o.x - e * (o.o === 'v'), o.z - e * (o.o === 'h'))); return ({ door: 'Puerta', window: 'Ventana', sliding: 'Ventanal', sky: 'Claraboya' }[o.t] || 'Paso') + ' ' + (this.L.rooms[r]?.n || '').toLowerCase(); }
  fire() { if (this.mudo > 0) return; for (const t of ['sirena_ext', 'sirena_int']) if (this.works(t) && this.sirT[t] <= 0) { this.sirT[t] = 9; for (const th of this.th) th.sn = (th.sn || 0) + 1; this.say('siren', 'Suena la ' + DEV[t].n.toLowerCase(), { st: t }); } }
  call911(auto) {
    if (this.police || this.pcd > 0) return false; let e = this.L.eta * this.eta; if (this.count('vecinal')) e *= .72; if (auto && this.count('monitoreo')) e *= [.75, .62, .5][this.lv('monitoreo') - 1]; if (this.count('g4') && this.lv('g4') === 3) e *= .9; if (this.isOn('partido')) e *= 1.7;
    this.police = { st: 'viene', eta: e, e0: e, cops: [], auto }; this.say('911', auto ? 'La central llamó al 911' : 'Llamaste al 911', { eta: e }); return true;
  }
  act(a) {
    if (this.over || typeof a !== 'string' || (a !== '911' && !Object.hasOwn(this.cds, a))) return false;
    if (a === '911') return this.call911(false); if (this.cds[a] > 0) return false;
    if (a === 'sirena') { if (this.mudo > 0 || !this.works('sirena_ext') && !this.works('sirena_int')) return false; this.fire(); this.cds.sirena = 16; }
    if (a === 'luces') { if (!this.src) return false; this.lights = 6; this.cds.luces = 18; for (const d of this.dev) if (d.t === 'luz' && d.ok) d.act = 7; this.say('lights', 'Prendiste todo'); for (const th of this.th) if (this.near(th) && this.src) this.scare(th, 16, 'base'); }
    if (a === 'voz') { const A = this.dev.filter(d => d.t === 'altavoz' && d.ok); if (!A.length) return false; this.cds.voz = 13; for (const d of A) this.speak(d, 1); }
    return true;
  }
  speak(d, k) { d.act = 3; let hit = 0; for (const th of this.th) if (this.live(th) && this.g.dr(th, d) < reach(this.S, 'altavoz', nv(d)) + 2) { hit++; this.scare(th, 30 * k * (nv(d) === 3 ? 1.5 : 1), 'altavoz', '', d); th.stun = Math.max(th.stun, .8); if (!th.flee) this.bubble(th, '¿¡Quién dijo eso!?', 1.6); } this.say('voice', '', { d, hit }); }
  live(th) { return th.st !== 'fin' && th.st !== 'detenido'; }
  // -------- ladrones
  spawn(id) {
    const T = THIEF[id], side = this.rnd() < .5 ? -1 : 1, z = this.L.lot[1] / 2 + 2 + this.rnd(); const [w] = this.L.lot;
    const th = { id, T, n: T.n, i: this.th.length, sp: T.sp * (1 + .025 * (this.dif - 1)), br: T.br * (1 + .1 * (this.dif - 1) + .05 * Math.max(0, this.dif - 5)) * (this.dif === 1 ? .8 : 1), sk: T.sk * (1 + .1 * Math.max(0, this.dif - 2) + .08 * Math.max(0, this.dif - 5)) * (this.dif === 1 ? .8 : 1), cap: T.cap, perk: [...T.perk], x: side * (w / 2 + 5.4), z, y: 0, r: side > 0 ? -Math.PI / 2 : Math.PI / 2, vx: 0, vz: 0, w: 0, v: 0, ac: 0, sv: 0, fza: T.fza || [0, 34, 28, 26][T.tier], st: 'anda', path: [], pi: 0, fear: 0, by: {}, hist: [], carry: [], ev: 0, seen: 0, known: false, stun: 0, dance: 0, calm: 0, prog: 0, sayT: 0, done: {}, tier: T.tier, burr: 7 + this.rnd() * 8, hkT: 3, noise: this.g.ops.map(() => T.tier === 1 ? .35 + this.rnd() * 1.5 : T.tier === 3 ? .92 + this.rnd() * .2 : .7 + this.rnd() * .75), inside: false, was: false, t0: this.t };
    th.memory = new Map();
    th.nextLook = this.t + .6;
    th.changes = 0;
    th.patience = 35 + 10 * th.tier + 10 * T.br;
    this.th.push(th);
    this.observe(th);
    this.plan(th); this.say('spawn', '', { th }); return th;
  }
  opTime(o, th, real) {
    let b = BASE[o.sty || o.t] ?? 5, x = 0;
    for (const d of o.devs) { if (!d.D.hard) continue; if (!real && !th.memory.has(d.i)) continue; if (real && d.t === 'smart' && !d.ok) continue; let h = hardness(this.S, d.t, nv(d)); if (real && d.t === 'persiana' && !o.shut) h *= .3; if (th.perk.includes('aprende') && this.fav.includes(d.t)) h *= .5; x += h; } return (b + x) / th.sk * (th.tier === 1 ? 1.2 : 1);
  }
  // trepar por un caño
  pipeT(o, th) { let c = th.perk.includes('trepa') ? 2.4 : th.tier === 3 ? 5 : th.tier === 2 ? 6.5 : 8; for (const d of o.devs) if (d.t === 'puas') c += (DEV.puas.climb + [0, 5, 10][nv(d) - 1]) * this.E(th, 'puas', nv(d)) * (th.perk.includes('trepa') ? .6 : 1); return c; }
  climbT(e, th) {
    const L = this.L, lento = this.carga(th) === 2 ? 1.6 : 1, bajo = !['reja', 'muro'].includes(L.fence), P0 = this.count('porton'); if (e === -3 && this.g.abierto) return 0;
    if (bajo && !P0) { if (e === -3) return 0; if (e === -4) return (th.perk.includes('trepa') ? .5 : th.flee ? .6 : th.tier === 1 ? 1 : .75) * lento; } // el murete se pasa de un salto
    let c = e < -1 && bajo ? 0 : FENCE[L.fence]; const P = P0; if (e < -1 && P) c = Math.max(c, 5) + [0, 3, 7][this.lv('porton') - 1] + (['reja', 'muro'].includes(L.fence) ? 3 : 0);
    if (c > 0) { for (const t of ['espinas', 'concertina', 'cerco']) { const d = this.dev.find(d => d.t === t); if (d && (t !== 'cerco' || d.ok)) c += DEV[t].climb * this.E(th, t); } } if (th.perk.includes('trepa')) c = Math.min(c * .25, 3); return c * lento;
  }
  costs(th) {
    const g = this.g, risk = this.riskMap(th), car = th.tier === 3 ? 1.4 : th.tier === 1 ? .25 : .9; const cl1 = this.climbT(-1, th) * 1.15, cl2 = this.climbT(-2, th) * 1.15, cl3 = this.climbT(-3, th) * 1.15, cl4 = this.climbT(-4, th) * 1.05, pesado = this.carga(th) === 2;
    const ce = e => e === -1 ? cl1 : e === -2 ? cl2 : e === -3 ? cl3 : e === -4 ? cl4 : e >= 10 ? (g.ops[e - 10].open ? g.ops[e - 10].t === 'window' ? pesado ? 3 : 1.4 : 0 : this.opTime(g.ops[e - 10], th) * th.noise[e - 10] * 1.1 + .5) : 0;
    const cc = c => (g.block[c] ? 60 : 1) / th.sp + risk[c] * car; const tr = th.perk.includes('trepa'); return [ce, cc, (p, up) => { const o = p.o; if (pesado && (p.k === 'pipe' || !o.open)) return up ? 1e7 : 60; if (p.k === 'pipe') return up ? this.pipeT(o, th) * (tr ? .5 : .9) * (th.noise[o.i] || 1) : 2.6; if (!tr) return th.flee && !up && o.open ? 4 : INF; return up ? (o.open ? 2 : 5 + this.opTime(o, th) * .8 * th.noise[o.i]) : 3; }];
  }
  // El plano se conoce. Las defensas se descubren al verlas, nunca por consultar
  // el estado remoto de un equipo. La memoria guarda su orientación observada.
  observe(th) {
    const g = this.g;
    const radius = (4 + th.tier * 2) * (this.isOn('niebla') ? .55 : 1);
    let learned = false;
    for (const d of this.dev) {
      if (d.x == null || d.D.hid || th.memory.has(d.i)) continue;
      if (!(d.D.cam || d.D.hard || ['cam_falsa', 'luz', 'perro', 'gansos', 'garita'].includes(d.t))) continue;
      if (g.up(d.x) !== g.up(th.x) || Math.hypot(d.x - th.x, d.z - th.z) > radius) continue;
      // Acercar el punto de muestreo al observador para no ocultar la cara de una pared.
      const x = d.x + .02 * (th.x - d.x), z = d.z + .02 * (th.z - d.z);
      if (!g.los(th.x, th.z, x, z)) continue;
      th.memory.set(d.i, { t: d.t, D: d.D, x: d.x, z: d.z, r: d.r || 0 });
      learned = true; if (d.D.cam || d.t === 'cam_falsa') { th.lk = [d.x, d.z]; th.lkT = 1.6; }
    }
    return learned;
  }
  reconsider(th) {
    if (th.flee || th.st !== 'anda' || this.t < th.nextLook) return;
    th.nextLook = this.t + .8;
    if (this.t - th.t0 > th.patience && th.fear > 40 && !th.carry.length) {
      this.flee(th, 'paciencia');
      this.bubble(th, '¡Me pierdo el último bondi!');
      return;
    }
    if (th.changes >= th.tier - 1 || th.goal?.k !== 'loot') return;
    const fresh = this.observe(th);
    const partner = this.th.find(o => o !== th && o.i < th.i && this.live(o) && !o.flee &&
      o.goal?.l === th.goal.l && this.g.up(o.x) === this.g.up(th.x) &&
      Math.hypot(o.x - th.x, o.z - th.z) < 5 && this.g.los(o.x, o.z, th.x, th.z));
    if (!fresh && !partner) return;
    const old = th.goal.l;
    // Compromiso mínimo con la nueva ruta para evitar oscilaciones y trabajo por cuadro.
    th.changes++;
    this.stat.replans++;
    th.nextLook += 3;
    this.plan(th, partner ? old : null);
    if (partner && th.goal.l && th.goal.l !== old) {
      this.stat.teamwork++;
      this.bubble(th, '¡Bueno, quedate con eso!');
      this.bubble(partner, 'Lo vi primero.');
    } else if (fresh && th.goal.l !== old) {
      this.bubble(th, 'Por ahí, ni en pedo.');
      this.asusta(th, .55, 'miraCam');
    }
  }
  riskMap(th) {
    const g = this.g, R = this.risk ||= new Float32Array(g.nx * g.nz); R.fill(0); const add = (x, z, r, v) => { const a = Math.floor((x - r - g.ox) / CS), b = Math.ceil((x + r - g.ox) / CS), c = Math.floor((z - r - g.oz) / CS), d = Math.ceil((z + r - g.oz) / CS); for (let j = Math.max(0, c); j < Math.min(g.nz, d); j++) for (let i = Math.max(0, a); i < Math.min(g.nx, b); i++) { const px = g.ox + (i + .5) * CS, pz = g.oz + (j + .5) * CS; if (Math.hypot(px - x, pz - z) < r) R[j * g.nx + i] += v; } };
    for (const d of th.memory.values()) { if (d.D.cam) add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .35); else if (d.t === 'cam_falsa' && th.tier < 3) add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .3); else if (d.t === 'luz') add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .3); else if (d.t === 'perro' && !th.perk.includes('bife')) add(d.x, d.z, 5, .45); else if (d.t === 'gansos') add(d.x, d.z, 4, .4); else if (d.t === 'garita') add(d.x, d.z, 6, .5); } return R;
  }
  plan(th, reserved = null) {
    const g = this.g, c = g.cell(th.x, th.z); if (c < 0) { th.st = 'fin'; return; }
    if (th.perk.includes('cortaluz') && !th.done.luz && !this.cut && this.src === 'red') { const m = g.libreCerca(this.meter[0], this.meter[1] - .15 + (this.climbT(-2, th) > 1 ? .95 : 0)); g.flood(c, ...this.costs(th), m); th.goal = { k: 'luz' }; this.setPath(th, g.path(m)); return; }
    let best = null, bs = -INF; const opts = this.loot.filter(l => !l.taken && !l.fuera && l.peso <= th.fza - this.peso(th) && (l.manos < 2 || !th.carry.length)).map(l => ({
      k: 'loot', l, x: l.x, z: l.z, ac: l.ac,
      // La banda conoce la lista de objetivos, pero no su tasación exacta.
      v: th.perk.includes('experto') || (Math.hypot(l.x - th.x, l.z - th.z) < 6 &&
        g.los(th.x, th.z, l.x, l.z)) ? l.v : 150
    }));
    if (th.tier < 3) for (const d of this.dev) if (d.t === 'senuelo' && !d.dead) opts.push({ k: 'senuelo', d, ac: g.libreCerca(d.x, d.z), v: Math.max(...this.loot.map(l => l.v)) * (th.tier === 1 ? 2 : 1.1), x: d.x, z: d.z });
    if (!opts.length || th.carry.length >= th.cap) { this.exit(th); return; }
    g.flood(c, ...this.costs(th), opts.map(o => o.ac));
    for (const o of opts) { const t = o.ac; if (t < 0 || g.dist[t] >= 1e6) continue; const l = o.l, traba = l ? l.t * .5 + l.peso * .12 : 0; const s = (o.l === reserved ? .12 : 1) * (g.up(o.x) ? th.perk.includes('trepa') ? 3 : 1.25 : 1) * Math.pow(o.v, th.id === 'sombra' || th.id === 'profe' ? 1.1 : .55) / (12 + g.dist[t] + traba) * (th.tier === 1 ? .4 + this.rnd() * 1.2 : .75 + this.rnd() * .5); if (s > bs) { bs = s; best = o; best.t = t; } }
    if (!best) { this.exit(th); return; }
    th.goal = best;
    const p = g.path(best.t);
    this.setPath(th, p);
  }
  exit(th) { const g = this.g, c = g.cell(th.x, th.z), z = this.L.lot[1] / 2 + 2.4, X = this.L.lot[0] / 2 + 5.5; if (c < 0) { th.st = 'fin'; return; } const a = g.cell(-X, z), b = g.cell(X, z); g.flood(c, ...this.costs(th), [a, b]); let t = g.dist[a] < g.dist[b] ? a : b; if (this.police?.st === 'aca') t = g.rx(th.x) < 0 ? a : b; th.goal = { k: 'salir' }; this.setPath(th, g.path(t)); }
  setPath(th, p) { th.path = p; th.pi = 1; th.dp = null; th.trab = 0; th.st = 'anda'; }
  sees(d, th) {
    const D = d.D; if (d.x == null) return false; let R = this.alcance(d), dx = th.x - d.x, dz = th.z - d.z; const D2 = Math.hypot(dx, dz);
    if (D.cam) { if (this.isOn('niebla') && !D.term) R *= .5; if (this.fogAt(th) && !D.term) return false; if (this.lv('poe') === 3 && this.count('poe')) R *= 1.15; }
    if (D2 > R) return false; if (D.fov < 360) { let a = Math.atan2(dx, dz) - d.r; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > D.fov * Math.PI / 360 && D2 > .6) return false; }
    if (D.xray) return true; const ox = d.x + Math.sin(d.r) * .3 * (D.mount !== 'ground'), oz = d.z + Math.cos(d.r) * .3 * (D.mount !== 'ground'); return this.g.los(ox, oz, th.x, th.z);
  }
  fogAt(th) { return this.dev.some(d => d.t === 'niebla' && d.act > 0 && Math.hypot(d.x - th.x, d.z - th.z) < 6); }
  devices(dt) {
    const wet = this.isOn('tormenta');
    for (const d of this.dev) {
      if (d.cd > 0) d.cd -= dt; if (d.act > 0) d.act -= dt; const t = d.t, D = d.D, l = nv(d); d.see = null;
      if (wet && d.ok && ((t === 'pir_ext' && l < 2) || (t === 'barrera' && l < 2)) && this.rnd() < dt / 26) { this.stat.falsas++; this.trip(d, null); }
      if (D.ptz && d.ok) { const T = this.th.filter(x => this.live(x) && Math.hypot(x.x - d.x, x.z - d.z) < reach(this.S, t, l) && (this.g.los(d.x + Math.sin(d.wr ?? d.r) * .3, d.z + Math.cos(d.wr ?? d.r) * .3, x.x, x.z)))[0]; d.r0 ??= d.wr ?? d.r; let a = T ? Math.atan2(T.x - d.x, T.z - d.z) : d.r0 + Math.sin(this.t * .5) * .8; { const lim = Math.atan2(Math.sin(a - d.r0), Math.cos(a - d.r0)); a = d.r0 + Math.max(-1.45, Math.min(1.45, lim)); } let q = Math.atan2(Math.sin(a - d.r), Math.cos(a - d.r)); d.r += Math.max(-1, Math.min(1, q)) * dt * (l > 1 ? 3 : 1.6); }
      for (const th of this.th) {
        if (!this.live(th) || !this.near(th) || th.st === 'sube') continue; const dd = d.x == null ? 99 : t === 'simulador' ? this.g.dr(th, d) : Math.hypot(th.x - d.x, th.z - d.z), key = th.i; const inn = this.g.roomAt(th.x, th.z) >= 0, din = d.x != null && this.g.roomAt(d.x, d.z) >= 0;
        if (D.cam && t !== 'dron') {
          if (!D.hid && !d.blind && d.ok && th.perk.includes('aerosol') && dd < 3.4 && !th.flee && d.op == null && this.sees(d, th) && !d.hit['a' + key]) { d.hit['a' + key] = 1; th.stun = 1; d.blind = l > 1 ? 6 : 999; this.say('spray', D.n + ' tapada con aerosol', { d, th, bad: 1 }); this.bubble(th, 'Fssss, listo'); continue; }
          if (d.ok && this.sees(d, th)) {
            d.see = th; this.see(th, 1.2); this.tag(th, t); const fast = (t === 'cam_wifi' || t === 'cam_timbre' || t === 'cam_poe' || t === 'cam_term') && l === 3 ? 2 : 1; const r = this.count('nvr') && this.lv('nvr') > 1 ? 1.4 : 1; const p0 = th.ev; th.ev = Math.min(1, th.ev + dt * .16 * this.E(th, t, l) * fast * r * (this.lit(th) ? 1.8 : 1)); if (p0 < 1 && th.ev >= 1) this.say('id', 'Identificado: ' + th.n, { th }); this.aporta(t, dt * 6, d);
            if (!d.hit[key] && (!D.hid || l === 3)) { d.hit[key] = 1; this.scare(th, 12, t, '', d); if (t === 'cam_ptz' && l === 3) this.scare(th, 25, t, '', d); } if (!d.hit['f' + key] && (l === 3 || (t === 'cam_ptz')) && this.inLot(th)) { d.hit['f' + key] = 1; this.trip(d, th); } if (t === 'cam_timbre') { th.desc = 1; if (l > 1 && !d.hit['v' + key]) { d.hit['v' + key] = 1; this.scare(th, 20, t, '', d); } }
          } continue;
        }
        if (!d.ok) continue;
        if (t === 'cam_falsa' && th.perk.includes('aerosol') && th.tier < 3 && dd < 3.4 && !th.flee && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { th.perk = th.perk.filter(p => p !== 'aerosol'); th.stun = 1.5; this.tag(th, t); this.aporta(t, 20, d); this.say('spray', th.n + ' gastó todo el aerosol en la cámara falsa', { d, th }); this.bubble(th, '¿Era de juguete?'); continue; }
        if (t === 'cam_falsa' && dd < 7 && !d.hit[key] && th.tier < 3 && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { d.hit[key] = 1; this.scare(th, 14, t, '', d); }
        else if ((t === 'pir' && inn || t === 'pir_ext' && !inn || t === 'radar') && !d.hit[key] && this.sees(d, th) && (this.inLot(th) || t === 'radar')) { d.hit[key] = 1; this.trip(d, th); }
        else if (t === 'radar' && this.sees(d, th)) this.see(th, .6);
        else if (t === 'grava' && dd < reach(this.S, t, l) && !(wet && l < 3) && !th.perk.includes('silencioso') && !d.hit[key]) { d.hit[key] = 1; this.scare(th, 9, t, '', d); this.see(th, 4); this.say('crunch', '', { th }); this.trip(d, th); if (l === 3) th.stun = 1.2; }
        else if (t === 'microfono' && th.st === 'fuerza' && dd < reach(this.S, t, l) && !d.hit[key] && !(th.perk.includes('silencioso') && l < 3)) { d.hit[key] = 1; this.trip(d, th); }
        else if (t === 'barrera' && !d.hit[key]) { const len = l === 3 ? 6 : 4, c = Math.cos(d.r), s = Math.sin(d.r), u = (th.x - d.x) * c - (th.z - d.z) * s, v = (th.x - d.x) * s + (th.z - d.z) * c; if (Math.abs(u) < len && Math.abs(v) < .4 && !inn) { d.hit[key] = 1; this.trip(d, th); } }
        else if (t === 'alfombra' && dd < reach(this.S, t, l) && inn && !d.hit[key]) { d.hit[key] = 1; this.trip(d, th); if (l === 3) { th.stun = 3; this.bubble(th, '¿Qué es esto pegajoso?'); } }
        else if (t === 'luz' && !inn && dd < reach(this.S, t, l) && this.sees(d, th)) { d.act = 5; if (!d.hit[key]) { d.hit[key] = 1; th.stun = Math.max(th.stun, .9); this.scare(th, 20, t, '', d); this.see(th, 4); this.say('lamp', '', { d, th }); } }
        else if (t === 'cartel' && dd < reach(this.S, t, l) && !d.hit[key]) { d.hit[key] = 1; const real = this.dev.some(e => e.D.cam && e.ok); this.scare(th, (real ? 18 : 9) * (th.tier === 3 ? .4 : 1), t, '', d); }
        else if (t === 'simulador' && dd < reach(this.S, t, l) && !d.hit[key] && this.inLot(th)) { d.hit[key] = 1; this.scare(th, 26 * (th.tier === 3 ? .3 : 1), t, '', d); this.bubble(th, '¿Hay gente adentro?'); }
        else if (t === 'cumbia' && dd < reach(this.S, t, l) && !d.hit[key] && !th.flee && inn === din) { d.hit[key] = 1; th.dance = [5, 8, 12][l - 1]; d.act = th.dance; this.see(th, 6); this.tag(th, t); this.aporta(t, 25, d); this.say('cumbia', th.n + ' no se pudo resistir', { th, d }); this.bubble(th, '¡Subí el volumen!', 3); }
        else if (t === 'holograma' && inn && din && dd < reach(this.S, t, l) && !d.hit[key] && this.g.los(d.x, d.z, th.x, th.z)) { d.hit[key] = 1; d.act = 5; th.stun = 1.4; this.scare(th, 48, t, th.n + ' vio a la abuela', d); this.see(th, 5); this.bubble(th, '¡¿Señora?!'); this.say('ghost', '', { d, th }); }
        else if (t === 'niebla' && inn && dd < reach(this.S, t, l) && d.act <= 0 && !d.used && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { d.act = [12, 20, 20][l - 1]; d.used = 1; this.say('fog', 'Niebla en ' + this.where(d.x, d.z), { d }); this.see(th, 6); }
        else if (t === 'aspersor' && !inn && dd < reach(this.S, t, l)) { if (d.act <= 0) this.say('water', '', { d }); d.act = 3; th.slow = .5; if (!d.hit[key]) { d.hit[key] = 1; this.scare(th, 18, t, '', d); this.see(th, 4); this.bubble(th, '¡Está helada!'); } }
        else if (t === 'bloquecitos' && inn && dd < reach(this.S, t, l) && !d.hit[key]) { d.hit[key] = 1; th.stun = th.perk.includes('silencioso') ? 4 : 2.6; this.scare(th, 16, t, th.n + ' pisó un bloquecito', d); this.see(th, 5); this.bubble(th, '¡¡AAAAAY!!'); this.say('ouch', '', { th }); if (l === 3) th.ev = Math.min(1, th.ev + .5); }
        if (t === 'niebla' && d.act > 0 && inn && dd < 6) { th.slow = .22; this.scare(th, dt * 5 * (l === 3 ? 1.6 : 1), t, '', d); this.tag(th, t); }
      }
      if (t === 'altavoz' && d.ok && l > 1 && d.cd <= 0 && this.th.some(x => this.live(x) && !x.flee && x.seen > 0 && this.g.dr(x, d) < reach(this.S, t, l))) { d.cd = 14; this.speak(d, .6); }
    }
    if (this.works('vecinal') && this.lv('vecinal') > 1) for (const th of this.th) if (!th.vec && !(th.perk.includes('disfraz') && !th.desc) && this.inLot(th) && this.t - th.t0 > 4) { th.vec = 1; this.see(th, 4); this.tag(th, 'vecinal'); this.say('alert', 'La vecina avisa: «hay un raro en tu casa»', { th }); }
    if (this.mudo > 0) { this.mudo -= dt; if (this.mudo <= 0) this.say('ok', 'Las sirenas responden otra vez'); }
    for (const st of ['sirena_ext', 'sirena_int']) if (this.sirT[st] > 0) { this.sirT[st] -= dt; for (const d of this.dev) if (d.t === st) for (const th of this.th) { if (!this.live(th)) continue; const inn = this.g.roomAt(th.x, th.z) >= 0; if (st === 'sirena_int' && !inn) continue; if (this.g.dr(th, d) < reach(this.S, st, nv(d))) { const v = this.count('vecinal') && this.lv('vecinal') === 3 ? 1.3 : 1; this.scare(th, dt * (st === 'sirena_ext' ? 6 : 9) * v / Math.max(1, (th.sn || 1) - 1), st, '', d); if (st === 'sirena_int' && nv(d) === 3 && !th.mos) { th.mos = 1; th.stun = 1.2; } } } }
  }
  alcance(d) { return reach(this.S, d.t, nv(d)); }
  efecto(d) { return eff(this.S, d.t, nv(d)); }
  lit(th) { return this.lights > 0 || this.dev.some(d => d.t === 'luz' && d.ok && d.act > 0 && Math.hypot(d.x - th.x, d.z - th.z) < 9); }
  inLot(th) { return this.g.inLot(th.x, th.z); }
  // los vivos con notebook: abren cerraduras, apagan cámaras o callan las sirenas
  hackT() { const F = this.dev.some(d => d.t === 'firewall') && this.src; return 3.6 * (F ? 3 : 1); }
  hackear(th, dt) {
    if (th.flee || th.goal?.k === 'salir') { if (th.st === 'hackea') th.st = 'anda'; return false; } const g = this.g;
    if (th.st !== 'hackea') {
      th.hkT -= dt; if (th.hkT > 0 || th.st !== 'anda' || th.inside || !this.near(th) || Math.abs(g.rx(th.x)) > this.L.lot[0] / 2 + 3) return false; if (this.dev.some(d => d.t === 'poe') && this.src) return false;
      const R = this.dev.filter(d => d.D.net === 'wifi' && d.ok && d.x != null && g.dr(d, th) < 15 && !(nv(d) === 3 && ['smart', 'pir', 'pir_ext', 'vibracion', 'rotura', 'radar'].includes(d.t))); const sm = R.filter(d => d.t === 'smart' && !g.ops[d.op].open), cm = R.filter(d => d.D.cam || d.D.sens && d.t !== 'smart'); const si = this.works('central') && !this.mudo; if (!sm.length && !cm.length && !si) { th.hkT = 5; return false; }
      th.st = 'hackea'; th.prog = 0; th.need = this.hackT(); th.hq = sm.length ? ['smart', sm[0]] : cm.length && !(si && this.rnd() < .4) ? ['cam', cm] : ['sir']; this.say('hack0', th.n + ' se conectó a tu WiFi', { th, bad: 1 }); this.bubble(th, th.T.say[Math.floor(this.rnd() * 3)]);
      if (this.works('antijam') && !th.aj) { th.aj = 1; this.trip(this.dev.find(d => d.t === 'antijam'), th); if (this.lv('antijam') === 3) { this.scare(th, 30, 'antijam'); this.bubble(th, '¡Se me quemó la notebook!'); th.perk = th.perk.filter(p => p !== 'hackea'); th.st = 'anda'; return false; } } if (this.dev.some(d => d.t === 'firewall') && this.src) { this.see(th, 8); this.tag(th, 'firewall'); }
    }
    th.prog += dt; th.anim = 'trabaja'; if (th.prog < th.need) return true; th.st = 'anda'; th.hkT = 18; const l = this.lv('firewall'), F = this.works('firewall'); if (F) { this.see(th, 8); th.ev = Math.min(1, th.ev + (l > 1 ? 1 : .4)); if (l === 3) { this.scare(th, 34, 'firewall', th.n + ' cayó en la trampa del router'); this.bubble(th, '¿Me hackearon a mí?'); return true; } }
    const [k, a] = th.hq; if (k === 'smart') { g.ops[a.op].open = true; this.ver++; a.reT = 0; this.say('hack', th.n + ' abrió ' + this.opName(a.op).toLowerCase() + ' desde la notebook', { th, bad: 1 }); this.plan(th); } else if (k === 'cam') { let n = 0; for (const d of a) { d.hk = 22; n++; } this.say('hack', th.n + ' apagó ' + (n > 1 ? n + ' equipos' : 'un equipo') + ' por WiFi', { th, bad: 1 }); } else { this.mudo = 16; this.sirT.sirena_ext = this.sirT.sirena_int = 0; this.say('hack', th.n + ' dejó mudas las sirenas', { th, bad: 1 }); } return true;
  }
  // persianas y cerraduras inteligentes se vuelven a cerrar solas
  recierra(dt) { for (const o of this.g.ops) { if (!o.open || (o.t !== 'window' && o.t !== 'sliding' && o.t !== 'door')) continue; const d = o.devs.find(d => (d.t === 'persiana' || d.t === 'smart') && d.ok); if (!d) continue; if (this.th.some(t => this.live(t) && Math.hypot(t.x - o.x, t.z - o.z) < 1.6)) { d.reT = 0; continue; } d.reT = (d.reT || 0) + dt; if (d.reT > 5) { d.reT = 0; o.open = false; this.ver++; this.aporta(d.t, 12, d); this.say('ok', this.opName(o.i) + (d.t === 'persiana' ? ': bajó la persiana otra vez' : ': se volvió a trabar sola')); } } }
  step(dt) {
    if (this.over) return; this.t += dt; this.esperar(dt); const T = this.reloj(); for (const e of this.evs) { if (e.t0 == null && T >= e.a) e.t0 = this.t; const on = e.t0 != null && this.t < e.t0 + e.d; if (on !== e.on) { e.on = on; if (e.k === 'apagon') this.gridOn = !on; if (e.k === 'internet') { this.netOn = !on; } this.say('event', on ? EVENT[e.k][0] : 'Terminó: ' + EVENT[e.k][0].toLowerCase(), { e: e.k, on, bad: on }); } }
    for (const k in this.cds) if (this.cds[k] > 0) this.cds[k] -= dt; if (this.lights > 0) this.lights -= dt; this.power(dt);
    while (this.wi < this.L.waves.length && !this.hayPolicia() && T >= this.L.waves[this.wi][1] && this.t >= this.turno) { const W = this.L.waves, i = this.wi++; this.spawn(W[i][0]); if (W[i + 1]) this.turno = this.t + Math.min(4, W[i + 1][1] - W[i][1]); }
    this.devices(dt); this.recierra(dt); for (const t of this.th) this.thief(t, dt); for (const m of this.mobs) this.mob(m, dt); this.ruidos.length = 0; this.cops(dt); this.juntos(dt);
    if (this.wi >= this.L.waves.length && this.th.every(t => !this.live(t)) && (!this.police || this.police.st === 'viene' && !this.police.retiro) && !this.th.some(t => t.st === 'detenido' && t.ar?.ph !== 'auto')) { this.endT = (this.endT || 0) + dt; if (this.endT > 2.5) this.finish(); } if (this.t > this.L.dur + this.pausa + 130) this.finish();
  }
  // Con el patrullero en la puerta no llega nadie más. La noche espera y después sigue con las mismas distancias.
  hayPolicia() { const P = this.police; return !!P && P.st !== 'viene' && !P.retiro; }
  esperar(dt) {
    if (!this.hayPolicia() || this.wi >= this.L.waves.length) { this.visita = 0; return; } this.pausa += dt; const u = this.pausas.at(-1);
    if (this.visita) u[1] = this.t; else { this.visita = 1; this.pausas.push([this.t - dt, this.t]); this.say('espera', 'Hay un patrullero en la puerta. Los demás están dando vueltas a la manzana'); }
  }
  // Hora de la noche, sin contar las visitas de la policía
  reloj(t = this.t) { let r = t; for (const [a, b] of this.pausas) if (t > a) r -= Math.min(t, b) - a; return r; }
  // Nadie se superpone: ladrones, policías y vigilador se corren entre sí. El que trabaja queda firme.
  juntos(dt) {
    const L = [], g = this.g, uy = e => (g.up(e.x) ? 1 : 0); for (const t of this.th) if (t.st !== 'fin' && !['sube', 'trepa', 'salta'].includes(t.st) && !t.aire && !['sube', 'auto', 'escolta', 'esposa'].includes(t.ar?.ph)) L.push({ e: t, r: .25, uy: uy(t), fijo: t.st !== 'anda' || t.fall > 0, fant: t.fant });
    for (const c of this.police?.cops || []) if (c.f === 'libre' && !c.ar && !c.pt && !c.salt && !(c.T && Math.hypot(c.T.x - c.x, c.T.z - c.z) < 1.4)) L.push({ e: c, r: .25, uy: uy(c), fijo: false });
    for (const m of this.mobs) if ((m.t === 'perro' || m.t === 'gansos') && !m.salt) L.push({ e: m, r: m.t === 'perro' ? .3 : .2, uy: 0, fijo: false }); separar(L, dt);
  }
  finish() {
    if (this.over) return;
    this.over = true; const s = this.stat; const lost = s.stolen / this.total; const win = lost < (this.L.fail || .5); const stars = win ? 1 + (s.stolen === 0 ? 1 : 0) + (s.entered <= Math.floor(this.L.waves.length / 6) ? 1 : 0) : 0;
    let pay = s.pay + (win ? this.L.reward * (.7 + .15 * (stars - 1)) - s.stolen * .25 : 60 - s.pay * .7); if (this.count('solar')) pay += [0, 80, 200][this.lv('solar') - 1]; this.result = { ...s, win, stars, pay: Math.max(win ? 40 : 30, Math.round(pay)), lost }; this.say('end', '', { r: this.result });
  }
}
Object.assign(Sim.prototype, ladron, policia, guardianes);
