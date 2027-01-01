// Simulación pura de la noche. No conoce el 3D: recibe una casa y los equipos, y avanza de a pasos fijos.
import { DEV, THIEF, EVENT, PROTOCOLS } from './data.js';
const CS = .5, INF = 1e9;
const DIAGONALS = [[0, 2, 1, 1], [0, 3, 1, -1], [1, 2, -1, 1], [1, 3, -1, -1]];
export const FENCE = { medianera: 5, reja: 5, cerco: 2.5, muro: 7 };
export const FH = 2.95; // altura del segundo piso
export const BASE = { door: 6, back: 5, window: 4.5, sliding: 5.5, sky: 4 };

export class Grid {
  constructor(L) {
    this.L = L; const [w, d] = L.lot;
    this.ox = -Math.ceil(w / 2) - 6; this.oz = -Math.ceil(d / 2) - 3;
    this.off = L.off || 0; this.lim = w / 2 + 6.5; this.nx = this.off ? Math.round((this.off + Math.ceil(w / 2) + 2 - this.ox) / CS) : (Math.ceil(w / 2) + 6) * 4; this.nz = Math.round((Math.ceil(d / 2) + 10 - this.oz) / CS);
    const n = this.nx * this.nz;
    this.room = new Int8Array(n).fill(-1); this.block = new Uint8Array(n);
    this.H = new Int16Array((this.nz + 1) * this.nx); this.V = new Int16Array(this.nz * (this.nx + 1));
    L.rooms.forEach((r, i) => { for (let z = r.z; z < r.z + r.d; z += CS) for (let x = r.x; x < r.x + r.w; x += CS) this.room[this.cell(x + .1, z + .1)] = i; });
    for (let z = 0; z <= this.nz; z++) for (let x = 0; x < this.nx; x++) { const a = z ? this.room[(z - 1) * this.nx + x] : -1, b = z < this.nz ? this.room[z * this.nx + x] : -1; if (a !== b) this.H[z * this.nx + x] = 1; }
    for (let z = 0; z < this.nz; z++) for (let x = 0; x <= this.nx; x++) { const a = x ? this.room[z * this.nx + x - 1] : -1, b = x < this.nx ? this.room[z * this.nx + x] : -1; if (a !== b) this.V[z * (this.nx + 1) + x] = 1; }
    this.ter = new Uint8Array(n); for (const [x0, z0, tw, td] of L.ter || []) for (let z = z0; z < z0 + td; z += CS) for (let x = x0; x < x0 + tw; x += CS) { const c = this.cell(x + this.off + .1, z + .1); if (this.room[c] < 0) this.ter[c] = 1; }
    if (this.off) { const W = c => this.room[c] >= 0 || this.ter[c]; for (let z = 1; z < this.nz; z++) for (let x = 0; x < this.nx; x++) { const b = z * this.nx + x; if (this.ox + (x + .5) * CS < this.lim) continue; if (W(b) !== W(b - this.nx) && !this.H[b]) this.H[b] = 2; if (x && W(b) !== W(b - 1) && !this.V[z * (this.nx + 1) + x]) this.V[z * (this.nx + 1) + x] = 2; } }
    this.ports = [];
    this.ops = L.ops.map((o, i) => ({ ...o, i, open: o.t === 'arch' || o.t === 'pipe' || o.t === 'stair', hist: 0 }));
    for (const o of this.ops) {
      o.rx = o.up ? o.x - this.off : o.x; o.y0 = o.up ? FH : 0; if (o.t === 'sky') { this.sky(o); continue; } if (o.t === 'pipe') { o.ext = true; this.ports.push({ o, k: 'pipe', a: this.cell(o.x + o.nx * .3, o.z + o.nz * .3), b: this.cell(o.tx + this.off, o.tz) }); continue; } if (o.t === 'stair') { this.stair(o); continue; }
      const pw = Math.min(o.w, o.t === 'arch' ? o.w : 1), k = Math.round(pw / CS);
      for (let j = 0; j < k; j++) {
        if (o.o === 'h') { const cx = Math.floor((o.x - pw / 2 + j * CS - this.ox) / CS + .01), cz = Math.round((o.z - this.oz) / CS); this.H[cz * this.nx + cx] = 10 + o.i; }
        else { const cz = Math.floor((o.z - pw / 2 + j * CS - this.oz) / CS + .01), cx = Math.round((o.x - this.ox) / CS); this.V[cz * (this.nx + 1) + cx] = 10 + o.i; }
      }
      // lado exterior
      const e = .4; const s1 = o.o === 'h' ? [o.x, o.z + e] : [o.x + e, o.z], s2 = o.o === 'h' ? [o.x, o.z - e] : [o.x - e, o.z];
      o.ext = this.roomAt(...s1) < 0 || this.roomAt(...s2) < 0;
      const out = this.roomAt(...s1) < 0 ? s1 : s2; o.nx = Math.sign(out[0] - o.x); o.nz = Math.sign(out[1] - o.z); if (!o.ext) { o.nx = o.nz = 0; }
    }
    // cerco: bordes negativos
    const X0 = Math.round((-w / 2 - this.ox) / CS), X1 = Math.round((w / 2 - this.ox) / CS), Z0 = Math.round((-d / 2 - this.oz) / CS), Z1 = Math.round((d / 2 - this.oz) / CS);
    this.lotc = [X0, X1, Z0, Z1];
    for (let x = X0; x < X1; x++) { this.H[Z0 * this.nx + x] = -1; this.H[Z1 * this.nx + x] = -2; }
    for (let z = Z0; z < Z1; z++) { this.V[z * (this.nx + 1) + X0] = -1; this.V[z * (this.nx + 1) + X1] = -1; }
    for (const f of [...L.furn, ...L.loot]) { if (f.y > 2 || /fancy|potted_plant_04/.test(f.m)) continue; const c = this.cell(f.x, f.z); if (c >= 0) this.block[c] = 1; }
    this.heapK = new Float64Array(n * 9); this.heapV = new Int32Array(n * 9); this.dist = new Float64Array(n); this.prev = new Int32Array(n);
  }
  sky(o) { // desde la terraza si hay; si no, desde el pasto más cercano
    let best = null, bd = 99; const n = this.nx * this.nz, T = this.off && !o.up ? this.cell(o.x + this.off, o.z) : -1, drop = T >= 0 && this.ter[T];
    if (drop) best = T; else for (let c = 0; c < n; c++) { if (this.room[c] >= 0) continue; const [x, z] = this.pos(c); if (o.up ? !this.ter[c] : x > this.lim) continue; const h = Math.hypot(x - o.x, z - o.z); if (h < bd) { bd = h; best = c; } }
    o.ext = true; o.outc = best; o.inc = this.cell(o.x, o.z); o.nx = 0; o.nz = 0; o.drop = drop ? 1 : 0; this.ports.push({ o, k: 'sky', a: best, b: o.inc });
  }
  stair(o) { // la escalera ocupa un rectángulo en los dos pisos: se entra por el pie y se sale por la punta
    const { rx0: x, rz0: z, w, d, dir } = o, D = this.off, box = u => { for (let a = 0; a < w - .01; a += CS) for (const q of [z, z + d]) { const c = this.cell(x + u + a + .1, q + .1); if (!this.H[c]) this.H[c] = 2; } for (let a = 0; a < d - .01; a += CS) for (const q of [x, x + w]) { const c = this.cell(x + u + q - x + .1, z + a + .1), r = (c / this.nx) | 0, i = r * (this.nx + 1) + c % this.nx; if (!this.V[i]) this.V[i] = 2; } }; box(0); box(D);
    const e = .25, cx = x + w / 2, cz = z + d / 2, P = { e: [[x - e, cz], [x + w + e, cz]], w: [[x + w + e, cz], [x - e, cz]], s: [[cx, z - e], [cx, z + d + e]], n: [[cx, z + d + e], [cx, z - e]] }[dir]; o.foot = P[0]; o.head = P[1]; o.nx = o.nz = 0; o.ext = false; this.ports.push({ o, k: 'stair', a: this.cell(...P[0]), b: this.cell(P[1][0] + D, P[1][1]) });
  }
  port(a, b) { for (const p of this.ports) if ((p.a === a && p.b === b) || (p.a === b && p.b === a)) return p; return null; }
  // recorrido por una escalera, un caño o una claraboya de terraza. k de 0 a 1, up = 1 si sube. Devuelve [x, z, altura extra, giro]
  trav(p, k, up) {
    const t = up ? k : 1 - k, o = p.o; let x, z, y, r; const cut = .5;
    if (p.k === 'stair') { x = o.foot[0] + (o.head[0] - o.foot[0]) * t; z = o.foot[1] + (o.head[1] - o.foot[1]) * t; y = FH * t; r = Math.atan2((o.head[0] - o.foot[0]) * (up ? 1 : -1), (o.head[1] - o.foot[1]) * (up ? 1 : -1)); }
    else if (p.k === 'pipe') { const px = o.x + o.nx * .34, pz = o.z + o.nz * .34, u = Math.min(1, t / .8), v = Math.max(0, (t - .8) / .2); x = px + (o.tx - px) * v; z = pz + (o.tz - pz) * v; y = (FH + .1) * u - .1 * v + Math.sin(v * Math.PI) * .75; r = Math.atan2(-o.nx, -o.nz); }
    else { x = o.x; z = o.z; y = FH * t; r = 0; }
    if (this.off && t >= cut) { x += this.off; y -= FH; } return [x, z, y, r];
  }
  up(x) { return this.off > 0 && x > this.lim; }
  rx(x) { return this.up(x) ? x - this.off : x; }
  fy(x) { return this.up(x) ? FH : 0; }
  // distancia real, con el piso incluido
  dr(a, b) { return Math.hypot(this.rx(a.x) - this.rx(b.x), a.z - b.z, this.fy(a.x) - this.fy(b.x)); }
  cell(x, z) { const a = Math.floor((x - this.ox) / CS), b = Math.floor((z - this.oz) / CS); return a < 0 || b < 0 || a >= this.nx || b >= this.nz ? -1 : b * this.nx + a; }
  pos(c) { return [this.ox + (c % this.nx + .5) * CS, this.oz + (Math.floor(c / this.nx) + .5) * CS]; }
  roomAt(x, z) { const c = this.cell(x, z); return c < 0 ? -1 : this.room[c]; }
  inLot(x, z) { x = this.rx(x); const [w, d] = this.L.lot; return Math.abs(x) < w / 2 && Math.abs(z) < d / 2; }
  edge(c, dir) { const x = c % this.nx, z = (c / this.nx) | 0; return dir === 0 ? this.V[z * (this.nx + 1) + x + 1] : dir === 1 ? this.V[z * (this.nx + 1) + x] : dir === 2 ? this.H[(z + 1) * this.nx + x] : this.H[z * this.nx + x]; }
  // línea de visión: las paredes tapan, los vidrios no
  los(x0, z0, x1, z1, glass = true) {
    const D = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(D / .16); let c = this.cell(x0, z0);
    for (let i = 1; i <= n; i++) {
      const k = this.cell(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); if (k === c) continue; if (k < 0 || c < 0) return false;
      const dx = k % this.nx - c % this.nx, dz = ((k / this.nx) | 0) - ((c / this.nx) | 0); let m = c;
      if (dx) { if (this.opaque(this.edge(m, dx > 0 ? 0 : 1), glass)) return false; m += dx; }
      if (dz) { if (this.opaque(this.edge(m, dz > 0 ? 2 : 3), glass)) return false; }
      c = k;
    } return true;
  }
  opaque(e, glass) { if (e === 1) return true; if (e >= 10) { const o = this.ops[e - 10]; if (o.open) return false; return !(glass && (o.t === 'window' || o.t === 'sliding') && !o.shut); } return false; }
  // Dijkstra desde una celda. costEdge(e, celdaOrigen, destino) y costCell(c)
  flood(from, costEdge, costCell, sky, stop = -1) {
    const { dist, prev, heapK: K, heapV: H, nx } = this; dist.fill(INF); prev.fill(-1); let n = 0;
    const push = (k, v) => { let i = n++; while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; H[i] = H[p]; i = p; } K[i] = k; H[i] = v; };
    const pop = () => { const v = H[0]; const k = K[--n], w = H[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; H[i] = H[c]; i = c; } K[i] = k; H[i] = w; return v; };
    // Una lista de metas permite cortar al confirmar la última distancia.
    const targets = Array.isArray(stop) ? new Set(stop) : null;
    if (from < 0 || from >= dist.length) return dist;
    dist[from] = 0; push(0, from);
    while (n) {
      const k = K[0], c = pop(); if (k > dist[c] + 1e-9) continue; if (c === stop || (targets && targets.delete(c) && !targets.size)) break;
      const x = c % nx, z = (c / nx) | 0; const e = [this.edge(c, 0), this.edge(c, 1), this.edge(c, 2), this.edge(c, 3)];
      const go = (b, w) => { const d = dist[c] + w; if (d < dist[b]) { dist[b] = d; prev[b] = c; push(d, b); } };
      for (let i = 0; i < 4; i++) {
        const b = i === 0 ? c + 1 : i === 1 ? c - 1 : i === 2 ? c + nx : c - nx; if ((i === 0 && x === nx - 1) || (i === 1 && !x) || (i === 2 && z === this.nz - 1) || (i === 3 && !z)) continue;
        if (e[i] === 1 || e[i] === 2) continue; const ce = e[i] ? costEdge(e[i]) : 0; if (ce >= INF) continue; go(b, CS * costCell(b) + ce);
      }
      for (const [a, b, dx, dz] of DIAGONALS) {
        if (e[a] || e[b]) continue; const nxx = x + dx, nz = z + dz; if (nxx < 0 || nz < 0 || nxx >= nx || nz >= this.nz) continue;
        const c1 = c + dx, c2 = c + dz * nx, t = c + dx + dz * nx; if (this.edge(c1, b) || this.edge(c2, a) || this.block[c1] || this.block[c2]) continue; go(t, CS * 1.414 * costCell(t));
      }
      for (const p of this.ports) { if (p.a === c) { const w = p.k === 'stair' ? 3 : sky ? sky(p, 1) : INF; if (w < INF) go(p.b, w); } if (p.b === c) { const w = p.k === 'stair' ? 3 : sky ? sky(p, 0) : INF; if (w < INF) go(p.a, w); } }
    }
    return dist;
  }
  path(to) { if (!(this.dist[to] < INF)) return []; const p = []; for (let c = to; c >= 0; c = this.prev[c]) { p.push(c); if (p.length > 900) return []; } return p.reverse(); }
}

export function devLevel(S, t) { return S.tech[t] || 1; }
export function eff(S, t) { return [1, 1.3, 1.6][devLevel(S, t) - 1] * (1 - .25 * Math.min(2, S.nerf[t] || 0)); }
export function reach(S, t) { const D = DEV[t]; return (D.range || 0) * (1 + .15 * (devLevel(S, t) - 1)); }
export function hardness(S, t) { const D = DEV[t]; return ((D.hard || 0) + (D.hup ? D.hup[devLevel(S, t) - 1] : 0)) * (1 - .25 * Math.min(2, S.nerf[t] || 0)); }
export function upsWh(S, n) { return n * [DEV.ups.wh, 220, 400][devLevel(S, 'ups') - 1]; }

export class Sim {
  constructor(L, S, seed = 1) {
    this.L = L; this.S = S; this.g = new Grid(L); this.t = 0; this.seed = seed * 7919 + 13; this.ev = []; this.th = []; this.wi = 0; this.over = false; for (const p of this.g.ports) if (p.a < 0 || p.b < 0) console.warn('portal fuera del plano', L.id, p.o);
    this.inventory = new Map();
    for (const d of S.devices) this.inventory.set(d.t, (this.inventory.get(d.t) || 0) + 1);
    this.dev = S.devices.map((d, i) => ({ ...d, i, D: DEV[d.t], on: true, blind: 0, act: 0, cd: 0, hit: {} }));
    this.loot = L.loot.map((l, i) => ({ ...l, i, taken: 0, safe: this.dev.some(d => d.t === 'caja' && d.loot === i) }));
    for (const d of this.dev) if (d.op != null) (this.g.ops[d.op].devs ||= []).push(d);
    for (const o of this.g.ops) { o.devs ||= []; }
    this.gridOn = true; this.netOn = true; this.cut = null; this.outT = 0; this.wh = this.whMax = upsWh(S, this.count('ups')) + (this.count('solar') ? 5000 : 0);
    this.police = null; this.pcd = 0; this.eta = 1; this.sirT = { sirena_ext: 0, sirena_int: 0 }; this.trips = []; this.lights = 0; this.cds = { sirena: 0, luces: 0, voz: 0 };
    this.stat = { automations: 0, replans: 0, teamwork: 0, det: 0, esp: 0, dis: 0, rob: 0, stolen: 0, entered: 0, contrib: {}, combo: 0, pay: 0, falsas: 0, false911: 0 };
    this.protocol = typeof S.protocol === 'string' && Object.hasOwn(PROTOCOLS, S.protocol) ? S.protocol : 'manual';
    this.mobs = [];
    for (const d of this.dev) if (['perro', 'garita', 'aspiradora', 'dron', 'gansos'].includes(d.t)) for (let k = 0; k < (d.t === 'gansos' ? 3 : 1); k++)
      this.mobs.push({ t: d.t, d, k, hx: d.x + (k === 1 ? 1 : 0), hz: d.z + (k === 2 ? 1 : 0), x: d.x + (k === 1 ? .8 : 0), z: d.z + (k === 2 ? .8 : 0), r: 0, st: 'casa', path: [], rp: 0, sp: 0, busy: 0 });
    this.evs = L.ev.map(e => ({ k: e[0], a: e[1], b: e[1] + e[2], on: false })); this.total = this.loot.reduce((a, l) => a + l.v, 0);
    this.fav = Object.entries(S.used || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); this.meter = [-L.lot[0] / 2 + 1.2, L.lot[1] / 2 - .4]; this.meterCut = 0;
    const X = this.count('gabinete'); this.meterT = 5 + (X ? 16 + (devLevel(S, 'gabinete') > 1 ? 10 : 0) : 0);
    this.power(0);
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  count(t) { return this.inventory.get(t) || 0; }
  lv(t) { return devLevel(this.S, t); }
  works(t) { return this.inventory.has(t) && this.dev.some(d => d.t === t && d.ok); }
  isOn(k) { return this.evs.some(e => e.k === k && e.on); }
  say(k, m, o = {}) { this.ev.push({ k, m, t: this.t, ...o }); }
  bubble(th, m, d = 2.6) { th.say = m; th.sayT = d; }
  // -------- energía y red
  hours() { return 8 / this.L.dur; }
  draw() { let w = 10; for (const d of this.dev) { if (this.auto(d) || d.ups === false || d.sold) continue; w += d.t === 'luz' ? (d.act > 0 ? d.D.w : .5) : d.D.w * (d.t === 'poe' && this.lv('poe') > 1 ? .5 : 1); } return w; }
  auto(d) { const l = this.lv(d.t); return d.D.batt || (d.t === 'luz' && l === 3) || (d.t === 'central' && l >= 2) || (d.t === 'persiana' && l === 3) || (d.t === 'cerco' && l === 3); }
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
      const a = this.auto(d), l = this.lv(d.t); let ok = a || (src === 'red' || src === 'grupo' || (src === 'ups' && d.ups !== false));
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
  E(th, t) { return eff(this.S, t) * (th && th.perk.includes('aprende') && this.fav.includes(t) ? .5 : 1); }
  scare(th, a, t, txt) {
    if (!th || th.st === 'fin' || th.st === 'detenido') return 0; const cap = (this.L.id > 6 ? 44 : this.L.id > 4 ? 50 : 58) * this.E(th, t), had = th.by[t] || 0; const v = Math.min(a * (t === 'base' ? 1 : this.E(th, t)), Math.max(0, cap - had)); if (v <= 0) return 0;
    th.by[t] = had + v; th.calm = 0; th.fear += v / th.br; this.stat.contrib[t] = (this.stat.contrib[t] || 0) + v; this.tag(th, t); if (txt) this.say('hit', txt, { th, equipment: t });
    if (th.fear >= 100 && !th.flee) this.flee(th, 'miedo'); return v;
  }
  tag(th, t) { if (t !== 'base' && !th.hist.includes(t)) { th.hist.push(t); if (th.hist.length > 1) this.say('combo', 'x' + th.hist.length, { th, equipment: t }); this.stat.combo = Math.max(this.stat.combo, th.hist.length); } }
  flee(th, why) {
    if (th.st === 'sube' || th.st === 'trepa') { th.fl2 = why; return; } th.flee = why; th.st = 'anda'; th.stun = 0; if (th.carry.length) { for (const i of th.carry) { this.loot[i].taken = 0; } this.say('drop', 'Soltó lo robado', { th, x: th.x, z: th.z }); th.carry = []; }
    this.exit(th); this.bubble(th, ['¡Me voy, me voy!', '¡Abortamos!', '¡Mamaaaá!', '¡Corré, corré!'][Math.floor(this.rnd() * 4)]); this.say('flee', th.n + ' huye', { th });
  }
  see(th, s = 3) { if (!th.known) { th.known = true; this.say('seen', 'Intruso detectado: ' + th.n, { th }); } th.seen = Math.max(th.seen, s); }
  trip(d, th) {
    if (!d) return; const k = d.t; if (d.cd > 0) return; d.cd = 6; d.act = Math.max(d.act, 1.5); if (th) { this.see(th, 5); this.tag(th, k); this.stat.contrib[k] = (this.stat.contrib[k] || 0) + 14; }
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
  speak(d, k) { d.act = 3; let hit = 0; for (const th of this.th) if (this.live(th) && this.g.dr(th, d) < reach(this.S, 'altavoz') + 2) { hit++; this.scare(th, 30 * k * (this.lv('altavoz') === 3 ? 1.5 : 1), 'altavoz'); th.stun = Math.max(th.stun, .8); if (!th.flee) this.bubble(th, '¿¡Quién dijo eso!?', 1.6); } this.say('voice', '', { d, hit }); }
  live(th) { return th.st !== 'fin' && th.st !== 'detenido'; }
  // -------- ladrones
  spawn(id) {
    const T = THIEF[id], side = this.rnd() < .5 ? -1 : 1, z = this.L.lot[1] / 2 + 2 + this.rnd(); const [w] = this.L.lot;
    const th = { id, T, n: T.n, i: this.th.length, sp: T.sp * (1 + .025 * (this.L.id - 1)), br: T.br * (1 + .1 * (this.L.id - 1) + .05 * Math.max(0, this.L.id - 5)) * (this.L.id === 1 ? .8 : 1), sk: T.sk * (1 + .1 * Math.max(0, this.L.id - 2) + .08 * Math.max(0, this.L.id - 5)) * (this.L.id === 1 ? .8 : 1), cap: T.cap, perk: [...T.perk], x: side * (w / 2 + 5.4), z, y: 0, r: 0, st: 'anda', path: [], pi: 0, fear: 0, by: {}, hist: [], carry: [], ev: 0, seen: 0, known: false, stun: 0, dance: 0, calm: 0, prog: 0, sayT: 0, done: {}, tier: T.tier, burr: 7 + this.rnd() * 8, hkT: 3, noise: this.g.ops.map(() => T.tier === 1 ? .35 + this.rnd() * 1.5 : T.tier === 3 ? .92 + this.rnd() * .2 : .7 + this.rnd() * .75), inside: false, was: false, t0: this.t };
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
    for (const d of o.devs) { if (!d.D.hard) continue; if (!real && !th.memory.has(d.i)) continue; if (real && d.t === 'smart' && !d.ok) continue; let h = hardness(this.S, d.t); if (real && d.t === 'persiana' && !o.shut) h *= .3; if (th.perk.includes('aprende') && this.fav.includes(d.t)) h *= .5; x += h; } return (b + x) / th.sk * (th.tier === 1 ? 1.2 : 1);
  }
  // trepar por un caño
  pipeT(o, th) { let c = th.perk.includes('trepa') ? 2.4 : th.tier === 3 ? 5 : th.tier === 2 ? 6.5 : 8; for (const d of o.devs) if (d.t === 'puas') c += (DEV.puas.climb + [0, 5, 10][this.lv('puas') - 1]) * this.E(th, 'puas') * (th.perk.includes('trepa') ? .6 : 1); return c; }
  climbT(e, th) {
    const L = this.L; let c = e === -2 && !['reja', 'muro'].includes(L.fence) ? 0 : FENCE[L.fence]; const P = this.dev.find(d => d.t === 'porton'); if (e === -2 && P) c = Math.max(c, 5) + [0, 3, 7][this.lv('porton') - 1] + (['reja', 'muro'].includes(L.fence) ? 3 : 0);
    if (c > 0) { for (const t of ['espinas', 'concertina', 'cerco']) { const d = this.dev.find(d => d.t === t); if (d && (t !== 'cerco' || d.ok)) c += DEV[t].climb * this.E(th, t); } } if (th.perk.includes('trepa')) c = Math.min(c * .25, 3); return c;
  }
  costs(th) {
    const g = this.g, risk = this.riskMap(th), car = th.tier === 3 ? 1.4 : th.tier === 1 ? .25 : .9; const cl1 = this.climbT(-1, th) * 1.15, cl2 = this.climbT(-2, th) * 1.15;
    const ce = e => e === -1 ? cl1 : e === -2 ? cl2 : e >= 10 ? (g.ops[e - 10].open ? 0 : this.opTime(g.ops[e - 10], th) * th.noise[e - 10] * 1.1 + .5) : 0;
    const cc = c => (g.block[c] ? 7 : 1) / th.sp + risk[c] * car; const tr = th.perk.includes('trepa'); return [ce, cc, (p, up) => { const o = p.o; if (p.k === 'pipe') return up ? this.pipeT(o, th) * (tr ? .5 : .9) * (th.noise[o.i] || 1) : 2.6; if (!tr) return th.flee && !up && o.open ? 4 : INF; return up ? (o.open ? 2 : 2 + this.opTime(o, th) * .5 * th.noise[o.i]) : 3; }];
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
      learned = true;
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
      th.stun = .55;
    }
  }
  riskMap(th) {
    const g = this.g, R = this.risk ||= new Float32Array(g.nx * g.nz); R.fill(0); const add = (x, z, r, v) => { const a = Math.floor((x - r - g.ox) / CS), b = Math.ceil((x + r - g.ox) / CS), c = Math.floor((z - r - g.oz) / CS), d = Math.ceil((z + r - g.oz) / CS); for (let j = Math.max(0, c); j < Math.min(g.nz, d); j++) for (let i = Math.max(0, a); i < Math.min(g.nx, b); i++) { const px = g.ox + (i + .5) * CS, pz = g.oz + (j + .5) * CS; if (Math.hypot(px - x, pz - z) < r) R[j * g.nx + i] += v; } };
    for (const d of th.memory.values()) { if (d.D.cam) add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .35); else if (d.t === 'cam_falsa' && th.tier < 3) add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .3); else if (d.t === 'luz') add(d.x + Math.sin(d.r) * 3, d.z + Math.cos(d.r) * 3, 4, .3); else if (d.t === 'perro' && !th.perk.includes('bife')) add(d.x, d.z, 5, .45); else if (d.t === 'gansos') add(d.x, d.z, 4, .4); else if (d.t === 'garita') add(d.x, d.z, 6, .5); } return R;
  }
  plan(th, reserved = null) {
    const g = this.g, c = g.cell(th.x, th.z); if (c < 0) { th.st = 'fin'; return; }
    if (th.perk.includes('cortaluz') && !th.done.luz && !this.cut && this.src === 'red') { const m = g.cell(this.meter[0], this.meter[1] + (this.climbT(-2, th) > 1 ? .8 : 0)); g.flood(c, ...this.costs(th), m); th.goal = { k: 'luz' }; this.setPath(th, g.path(m)); return; }
    let best = null, bs = -INF; const opts = this.loot.filter(l => !l.taken).map(l => ({
      k: 'loot', l, x: l.x, z: l.z,
      // La banda conoce la lista de objetivos, pero no su tasación exacta.
      v: th.perk.includes('experto') || (Math.hypot(l.x - th.x, l.z - th.z) < 6 &&
        g.los(th.x, th.z, l.x, l.z)) ? l.v : 150
    }));
    if (th.tier < 3) for (const d of this.dev) if (d.t === 'senuelo' && !d.dead) opts.push({ k: 'senuelo', d, v: Math.max(...this.loot.map(l => l.v)) * (th.tier === 1 ? 2 : 1.1), x: d.x, z: d.z });
    if (!opts.length || th.carry.length >= th.cap) { this.exit(th); return; }
    g.flood(c, ...this.costs(th), opts.map(o => g.cell(o.x, o.z)));
    for (const o of opts) { const t = g.cell(o.x, o.z); if (g.dist[t] >= INF) continue; const s = (o.l === reserved ? .12 : 1) * (g.up(o.x) ? th.perk.includes('trepa') ? 3 : 1.25 : 1) * Math.pow(o.v, th.id === 'sombra' || th.id === 'profe' ? 1.1 : .55) / (12 + g.dist[t]) * (th.tier === 1 ? .4 + this.rnd() * 1.2 : .75 + this.rnd() * .5); if (s > bs) { bs = s; best = o; best.t = t; } }
    if (!best) { this.exit(th); return; }
    th.goal = best;
    const p = g.path(best.t);
    // Nunca recoger algo del otro lado de una pared, ventana o portal.
    if (p.length > 2 && g.room[p.at(-2)] === g.room[best.t] && !g.port(p.at(-2), best.t)) p.pop();
    this.setPath(th, p);
  }
  exit(th) { const g = this.g, c = g.cell(th.x, th.z), z = this.L.lot[1] / 2 + 2.4, X = this.L.lot[0] / 2 + 5.5; if (c < 0) { th.st = 'fin'; return; } const a = g.cell(-X, z), b = g.cell(X, z); g.flood(c, ...this.costs(th), [a, b]); let t = g.dist[a] < g.dist[b] ? a : b; if (this.police?.st === 'aca') t = g.rx(th.x) < (this.police.x || 0) ? a : b; th.goal = { k: 'salir' }; this.setPath(th, g.path(t)); }
  setPath(th, p) { th.path = p; th.pi = 1; th.chk = null; th.st = 'anda'; }
  sees(d, th) {
    const D = d.D; if (d.x == null) return false; let R = reach(this.S, d.t), dx = th.x - d.x, dz = th.z - d.z; const D2 = Math.hypot(dx, dz);
    if (D.cam) { if (this.isOn('niebla') && !D.term) R *= .5; if (this.fogAt(th) && !D.term) return false; if (this.lv('poe') === 3 && this.count('poe')) R *= 1.15; }
    if (D2 > R) return false; if (D.fov < 360) { let a = Math.atan2(dx, dz) - d.r; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > D.fov * Math.PI / 360 && D2 > .6) return false; }
    if (D.xray) return true; const ox = d.x + Math.sin(d.r) * .3 * (D.mount !== 'ground'), oz = d.z + Math.cos(d.r) * .3 * (D.mount !== 'ground'); return this.g.los(ox, oz, th.x, th.z);
  }
  fogAt(th) { return this.dev.some(d => d.t === 'niebla' && d.act > 0 && Math.hypot(d.x - th.x, d.z - th.z) < 6); }
  devices(dt) {
    const wet = this.isOn('tormenta');
    for (const d of this.dev) {
      if (d.cd > 0) d.cd -= dt; if (d.act > 0) d.act -= dt; const t = d.t, D = d.D, l = this.lv(t); d.see = null;
      if (wet && d.ok && ((t === 'pir_ext' && l < 2) || (t === 'barrera' && l < 2)) && this.rnd() < dt / 26) { this.stat.falsas++; this.trip(d, null); }
      if (D.ptz && d.ok) { const T = this.th.filter(x => this.live(x) && Math.hypot(x.x - d.x, x.z - d.z) < reach(this.S, t) && (this.g.los(d.x + Math.sin(d.wr ?? d.r) * .3, d.z + Math.cos(d.wr ?? d.r) * .3, x.x, x.z)))[0]; d.r0 ??= d.wr ?? d.r; let a = T ? Math.atan2(T.x - d.x, T.z - d.z) : d.r0 + Math.sin(this.t * .5) * .8; { const lim = Math.atan2(Math.sin(a - d.r0), Math.cos(a - d.r0)); a = d.r0 + Math.max(-1.45, Math.min(1.45, lim)); } let q = Math.atan2(Math.sin(a - d.r), Math.cos(a - d.r)); d.r += Math.max(-1, Math.min(1, q)) * dt * (l > 1 ? 3 : 1.6); }
      for (const th of this.th) {
        if (!this.live(th) || !this.near(th) || th.st === 'sube') continue; const dd = d.x == null ? 99 : t === 'simulador' ? this.g.dr(th, d) : Math.hypot(th.x - d.x, th.z - d.z), key = th.i; const inn = this.g.roomAt(th.x, th.z) >= 0, din = d.x != null && this.g.roomAt(d.x, d.z) >= 0;
        if (D.cam && t !== 'dron') {
          if (!D.hid && !d.blind && d.ok && th.perk.includes('aerosol') && dd < 3.4 && !th.flee && d.op == null && this.sees(d, th) && !d.hit['a' + key]) { d.hit['a' + key] = 1; th.stun = 1; d.blind = l > 1 ? 6 : 999; this.say('spray', D.n + ' tapada con aerosol', { d, th, bad: 1 }); this.bubble(th, 'Fssss, listo'); continue; }
          if (d.ok && this.sees(d, th)) {
            d.see = th; this.see(th, 1.2); this.tag(th, t); const fast = (t === 'cam_wifi' || t === 'cam_timbre' || t === 'cam_poe' || t === 'cam_term') && l === 3 ? 2 : 1; const r = this.count('nvr') && this.lv('nvr') > 1 ? 1.4 : 1; const p0 = th.ev; th.ev = Math.min(1, th.ev + dt * .16 * this.E(th, t) * fast * r * (this.lit(th) ? 1.8 : 1)); if (p0 < 1 && th.ev >= 1) this.say('id', 'Identificado: ' + th.n, { th }); this.stat.contrib[t] = (this.stat.contrib[t] || 0) + dt * 6;
            if (!d.hit[key] && (!D.hid || l === 3)) { d.hit[key] = 1; this.scare(th, 12, t); if (t === 'cam_ptz' && l === 3) this.scare(th, 25, t); } if (!d.hit['f' + key] && (l === 3 || (t === 'cam_ptz')) && this.inLot(th)) { d.hit['f' + key] = 1; this.trip(d, th); } if (t === 'cam_timbre') { th.desc = 1; if (l > 1 && !d.hit['v' + key]) { d.hit['v' + key] = 1; this.scare(th, 20, t); } }
          } continue;
        }
        if (!d.ok) continue;
        if (t === 'cam_falsa' && th.perk.includes('aerosol') && th.tier < 3 && dd < 3.4 && !th.flee && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { th.perk = th.perk.filter(p => p !== 'aerosol'); th.stun = 1.5; this.tag(th, t); this.stat.contrib[t] = (this.stat.contrib[t] || 0) + 20; this.say('spray', th.n + ' gastó todo el aerosol en la cámara falsa', { d, th }); this.bubble(th, '¿Era de juguete?'); continue; }
        if (t === 'cam_falsa' && dd < 7 && !d.hit[key] && th.tier < 3 && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { d.hit[key] = 1; this.scare(th, 14, t); }
        else if ((t === 'pir' && inn || t === 'pir_ext' && !inn || t === 'radar') && !d.hit[key] && this.sees(d, th) && (this.inLot(th) || t === 'radar')) { d.hit[key] = 1; this.trip(d, th); }
        else if (t === 'radar' && this.sees(d, th)) this.see(th, .6);
        else if (t === 'grava' && dd < reach(this.S, t) && !(wet && l < 3) && !th.perk.includes('silencioso') && !d.hit[key]) { d.hit[key] = 1; this.scare(th, 9, t); this.see(th, 4); this.say('crunch', '', { th }); this.trip(d, th); if (l === 3) th.stun = 1.2; }
        else if (t === 'microfono' && th.st === 'fuerza' && dd < reach(this.S, t) && !d.hit[key] && !(th.perk.includes('silencioso') && l < 3)) { d.hit[key] = 1; this.trip(d, th); }
        else if (t === 'barrera' && !d.hit[key]) { const len = l === 3 ? 6 : 4, c = Math.cos(d.r), s = Math.sin(d.r), u = (th.x - d.x) * c - (th.z - d.z) * s, v = (th.x - d.x) * s + (th.z - d.z) * c; if (Math.abs(u) < len && Math.abs(v) < .4 && !inn) { d.hit[key] = 1; this.trip(d, th); } }
        else if (t === 'alfombra' && dd < reach(this.S, t) && inn && !d.hit[key]) { d.hit[key] = 1; this.trip(d, th); if (l === 3) { th.stun = 3; this.bubble(th, '¿Qué es esto pegajoso?'); } }
        else if (t === 'luz' && !inn && dd < reach(this.S, t) && this.sees(d, th)) { d.act = 5; if (!d.hit[key]) { d.hit[key] = 1; th.stun = Math.max(th.stun, .9); this.scare(th, 20, t); this.see(th, 4); this.say('lamp', '', { d, th }); } }
        else if (t === 'cartel' && dd < reach(this.S, t) && !d.hit[key]) { d.hit[key] = 1; const real = this.dev.some(e => e.D.cam && e.ok); this.scare(th, (real ? 18 : 9) * (th.tier === 3 ? .4 : 1), t); }
        else if (t === 'simulador' && dd < reach(this.S, t) && !d.hit[key] && this.inLot(th)) { d.hit[key] = 1; this.scare(th, 26 * (th.tier === 3 ? .3 : 1), t); this.bubble(th, '¿Hay gente adentro?'); }
        else if (t === 'cumbia' && dd < reach(this.S, t) && !d.hit[key] && !th.flee && inn === din) { d.hit[key] = 1; th.dance = [5, 8, 12][l - 1]; d.act = th.dance; this.see(th, 6); this.tag(th, t); this.stat.contrib[t] = (this.stat.contrib[t] || 0) + 25; this.say('cumbia', th.n + ' no se pudo resistir', { th, d }); this.bubble(th, '¡Subí el volumen!', 3); }
        else if (t === 'holograma' && inn && din && dd < reach(this.S, t) && !d.hit[key] && this.g.los(d.x, d.z, th.x, th.z)) { d.hit[key] = 1; d.act = 5; th.stun = 1.4; this.scare(th, 48, t, th.n + ' vio a la abuela'); this.see(th, 5); this.bubble(th, '¡¿Señora?!'); this.say('ghost', '', { d, th }); }
        else if (t === 'niebla' && inn && dd < reach(this.S, t) && d.act <= 0 && !d.used && this.g.los(d.x + Math.sin(d.r) * .3, d.z + Math.cos(d.r) * .3, th.x, th.z)) { d.act = [12, 20, 20][l - 1]; d.used = 1; this.say('fog', 'Niebla en ' + this.where(d.x, d.z), { d }); this.see(th, 6); }
        else if (t === 'aspersor' && !inn && dd < reach(this.S, t)) { if (d.act <= 0) this.say('water', '', { d }); d.act = 3; th.slow = .5; if (!d.hit[key]) { d.hit[key] = 1; this.scare(th, 18, t); this.see(th, 4); this.bubble(th, '¡Está helada!'); } }
        else if (t === 'bloquecitos' && inn && dd < reach(this.S, t) && !d.hit[key]) { d.hit[key] = 1; th.stun = th.perk.includes('silencioso') ? 4 : 2.6; this.scare(th, 16, t, th.n + ' pisó un bloquecito'); this.see(th, 5); this.bubble(th, '¡¡AAAAAY!!'); this.say('ouch', '', { th }); if (l === 3) th.ev = Math.min(1, th.ev + .5); }
        if (t === 'niebla' && d.act > 0 && inn && dd < 6) { th.slow = .22; this.scare(th, dt * 5 * (l === 3 ? 1.6 : 1), t); this.tag(th, t); }
      }
      if (t === 'altavoz' && d.ok && l > 1 && d.cd <= 0 && this.th.some(x => this.live(x) && !x.flee && x.seen > 0 && this.g.dr(x, d) < reach(this.S, t))) { d.cd = 14; this.speak(d, .6); }
    }
    if (this.works('vecinal') && this.lv('vecinal') > 1) for (const th of this.th) if (!th.vec && !(th.perk.includes('disfraz') && !th.desc) && this.inLot(th) && this.t - th.t0 > 4) { th.vec = 1; this.see(th, 4); this.tag(th, 'vecinal'); this.say('alert', 'La vecina avisa: «hay un raro en tu casa»', { th }); }
    if (this.mudo > 0) { this.mudo -= dt; if (this.mudo <= 0) this.say('ok', 'Las sirenas responden otra vez'); }
    for (const st of ['sirena_ext', 'sirena_int']) if (this.sirT[st] > 0) { this.sirT[st] -= dt; for (const d of this.dev) if (d.t === st) for (const th of this.th) { if (!this.live(th)) continue; const inn = this.g.roomAt(th.x, th.z) >= 0; if (st === 'sirena_int' && !inn) continue; if (this.g.dr(th, d) < reach(this.S, st)) { const v = this.count('vecinal') && this.lv('vecinal') === 3 ? 1.3 : 1; this.scare(th, dt * (st === 'sirena_ext' ? 6 : 9) * v / Math.max(1, (th.sn || 1) - 1), st); if (st === 'sirena_int' && this.lv(st) === 3 && !th.mos) { th.mos = 1; th.stun = 1.2; } } } }
  }
  lit(th) { return this.lights > 0 || this.dev.some(d => d.t === 'luz' && d.ok && d.act > 0 && Math.hypot(d.x - th.x, d.z - th.z) < 9); }
  inLot(th) { return this.g.inLot(th.x, th.z); }
  thief(th, dt) {
    if (th.st === 'detenido') { th.dt = (th.dt || 0) + dt; if (th.dt > 9 && !(this.police?.st === 'aca')) th.st = 'fin'; }
    if (th.sayT > 0) { th.sayT -= dt; if (th.sayT <= 0) th.say = ''; } if (th.seen > 0) th.seen -= dt;
    if (th.st === 'fin' || th.st === 'detenido') return; const g = this.g; th.calm += dt; if (th.calm > 3 && !th.flee) th.fear = Math.max(0, th.fear - dt * 1.6); if (th.lv == null) th.lv = 0;
    if (th.fall > 0) { th.fall -= dt; if (th.fall > .45) { th.stun = Math.max(0, th.stun - dt); th.anim = 'stun'; return; } } const slow = th.slow || 1; th.slow = 0; if (th.stun > 0) { th.stun -= dt; th.anim = 'stun'; return; } if (th.dance > 0) { th.dance -= dt; th.anim = 'baila'; return; }
    if (!th.flee && this.rnd() < dt * .035 && !th.say) this.bubble(th, th.T.say[Math.floor(this.rnd() * th.T.say.length)]);
    // Con el amanecer no se inicia otra búsqueda. Se termina la interacción
    // en curso y se vuelve con lo que ya se tiene, sin cancelar una escalada.
    if (this.t >= this.L.dur && th.st === 'anda' && th.goal?.k !== 'salir') {
      if (!th.carry.length) this.flee(th, 'amanecer');
      else this.exit(th);
      this.bubble(th, '¡Ya abrió la panadería!');
      return;
    }
    if (th.tier === 1 && this.burrada(th, dt)) return; if (th.perk.includes('hackea') && this.hackear(th, dt)) return;
    if (th.st === 'sube') { this.sube(th, dt); return; }
    if (th.st === 'fuerza') {
      const o = th.op; if (o.open) { th.st = 'anda'; return; } th.prog += dt; th.need = th.need0; th.anim = o.t === 'window' || o.t === 'sliding' ? 'trabaja' : 'fuerza';
      if (th.prog > 1 && !th.knk) { th.knk = 1; this.say('force', '', { th, o }); } if (Math.floor(th.prog * 1.1) !== Math.floor((th.prog - dt) * 1.1)) this.say('bang', '', { th, o });
      if (o.nx || o.nz) th.r = Math.atan2(-o.nx, -o.nz); else th.r = Math.atan2(o.x - th.x, o.z - th.z); th.desc = 1;
      for (const d of o.devs) { if (d.t === 'vibracion' && d.ok && th.prog > (this.lv('vibracion') > 1 ? .4 : 1.6) && !d.hit[th.i]) { d.hit[th.i] = 1; this.trip(d, th); } if (d.t === 'smart' && d.ok && th.prog > 2 && !d.hit[th.i]) { d.hit[th.i] = 1; this.trip(d, th); } if (d.t === 'film' && !d.hit[th.i] && th.prog > 3) { d.hit[th.i] = 1; this.tag(th, 'film'); this.bubble(th, '¿Este vidrio no se rompe?'); } if (d.D.hard) { this.stat.contrib[d.t] = (this.stat.contrib[d.t] || 0) + dt * 3; if (th.prog > 4) this.tag(th, d.t); } }
      if (th.prog >= th.need) { o.open = true; o.shut = false; th.st = 'anda'; this.say('open', this.opName(o.i) + ' forzada', { th, o, bad: 1 }); this.risk = null; for (const d of o.devs) if (d.t === 'magnetico' && d.ok) { this.trip(d, th); if (this.lv('magnetico') === 3) this.scare(th, 22, 'magnetico'); } if (o.t !== 'door') for (const d of this.dev) if (d.t === 'rotura' && d.ok && (o.t === 'window' || o.t === 'sliding') && Math.hypot(d.x - o.x, d.z - o.z) < reach(this.S, 'rotura')) this.trip(d, th); } return;
    }
    if (th.st === 'trepa') {
      th.prog += dt; th.anim = 'trepa'; const k = Math.min(1, th.prog / th.need), sm = (a, b) => { const q = Math.max(0, Math.min(1, (k - a) / (b - a))); return q * q * (3 - 2 * q); };
      if (th.sky?.drop) { const q = g.trav({ o: th.sky, k: 'drop' }, k, th.x0up ? 0 : 1); [th.x, th.z, th.y] = q; } else if (th.sky) { th.y = Math.sin(k * Math.PI) * 3.6; th.x = th.fx + (th.tx - th.fx) * k; th.z = th.fz + (th.tz - th.fz) * k; } else { th.y = (sm(0, .42) - sm(.62, 1)) * ({ medianera: 1.55, muro: 2, reja: 1.4, cerco: .8 }[this.L.fence] || 1.4); const m = sm(.36, .68); th.x = th.fx + (th.tx - th.fx) * m; th.z = th.fz + (th.tz - th.fz) * m; th.anim = k < .5 ? 'trepa' : 'baja'; }
      if (k >= 1) { th.y = 0; th.st = 'anda'; [th.x, th.z] = [th.tx, th.tz]; th.sky = null; th.cl = 0; th.pi++;
        if (th.fl2) {
          const reason = th.fl2;
          th.fl2 = 0;
          this.flee(th, reason);
        } } return;
    }
    if (th.st === 'roba') { th.prog += dt; th.anim = 'roba'; const G = th.goal; if (th.prog >= th.need) this.grab(th, G); return; }
    if (th.st === 'corta') { th.prog += dt; th.anim = 'trabaja'; if (this.count('gabinete') && !th.gb && th.prog > 2) { th.gb = 1; this.tag(th, 'gabinete'); if (this.lv('gabinete') === 3) { this.scare(th, 45, 'gabinete', 'El medidor le dio una patada'); th.stun = 2; this.say('zap', '', { th }); } } if (th.prog >= this.meterT) { th.done.luz = 1; this.cut = th; this.say('cut', 'Cortaron la luz desde el medidor', { bad: 1, th }); this.plan(th); } return; }
    this.reconsider(th);
    if (th.stun > 0) return;
    // caminar
    if (th.pi >= th.path.length) { this.arrive(th); return; } const c = th.path[th.pi], pc = th.path[th.pi - 1], [tx, tz] = g.pos(c);
    if (!th.chk || th.chk !== c) {
      th.chk = c; const df = c - pc; const sky = g.ports.length && g.ops.find(o => o.t === 'sky' && ((o.outc === pc && o.inc === c) || (o.inc === pc && o.outc === c)) && Math.abs(df) !== 1 && Math.abs(df) !== g.nx);
      if (sky) { th.st = 'trepa'; th.sky = sky; th.prog = 0; const inn = sky.inc === c; th.need = inn ? (sky.open ? 4 : 4 + this.opTime(sky, th, true)) : 4; [th.fx, th.fz] = [th.x, th.z]; [th.tx, th.tz] = [tx, tz]; if (inn && !sky.open) { sky.open = true; this.say('sky', th.n + ' va por el techo', { th, bad: 1 }); for (const d of sky.devs) if (d.ok && (d.t === 'magnetico' || d.t === 'vibracion')) this.trip(d, th); } th.x0up = g.up(th.x) ? 1 : 0; return; }
      const pt = g.port(pc, c); if (pt) { const up = pt.a === pc ? 1 : 0; th.st = 'sube'; th.pt = pt; th.ptu = up; th.prog = 0; th.need = pt.k === 'stair' ? 2.6 / Math.min(1.6, th.sp * (th.flee ? 1.7 : 1)) : up ? this.pipeT(pt.o, th) : th.flee ? 1.1 : 2.4; if (pt.k === 'pipe' && up) { this.say('pipe', th.n + ' trepa por el ' + this.opName(pt.o.i).toLowerCase(), { th, o: pt.o, bad: 1 }); const gr = pt.o.devs.find(d => d.t === 'grasa'); th.cae = gr && (gr.usos || 0) < [3, 6, 6][this.lv('grasa') - 1] && !gr.hit[th.i] && this.rnd() < [0, .95, .75, .55][th.tier] + (this.lv('grasa') === 3 ? .25 : 0) ? gr : th.tier === 1 && !th.cay && this.rnd() < .45 ? 1 : 0; } return; }
      const e = df === 1 ? g.edge(pc, 0) : df === -1 ? g.edge(pc, 1) : df === g.nx ? g.edge(pc, 2) : df === -g.nx ? g.edge(pc, 3) : 0;
      if (e >= 10 && !g.ops[e - 10].open) { th.st = 'fuerza'; th.op = g.ops[e - 10]; th.prog = 0; th.knk = 0; th.need0 = this.opTime(th.op, th, true); this.say('try', '', { th, o: th.op }); th.chk = 0; return; }
      if (e >= 10 && g.ops[e - 10].t === 'window') th.vw = .75;
      if (e < 0) { const cl = this.climbT(e, th); if (cl > .3) { th.st = 'trepa'; th.prog = 0; th.need = cl; const [px, pz] = g.pos(pc); th.r = Math.atan2(tx - px, tz - pz); for (const t of ['espinas', 'concertina', 'cerco']) { const d = this.dev.find(d => d.t === t); if (!d || !d.ok) continue; if (t === 'cerco') { this.scare(th, 42, t, 'Patada al trepar'); th.stun = 2; this.say('zap', '', { th }); this.bubble(th, 'Bzzzzt'); this.trip(d, th); } else this.scare(th, t === 'espinas' ? (this.lv(t) === 3 ? 26 : 14) : 16, t); } if (e === -2 && this.lv('porton') === 3) this.scare(th, 16, 'porton'); [th.fx, th.fz] = [th.x, th.z]; [th.tx, th.tz] = [tx + (tx - px) * .4, tz + (tz - pz) * .4]; th.cl = 1; return; } }
    }
    const dx = tx - th.x, dz = tz - th.z, D = Math.hypot(dx, dz), run = th.flee ? 2.05 : 1, hv = th.carry.length ? .82 : 1; if (th.vw > 0) th.vw -= dt; let qu = 1; for (const o of this.th) { if (o === th) break; if (o.st !== 'anda' || o.fall > 0) continue; const ex = o.x - th.x, ez = o.z - th.z, ed = Math.hypot(ex, ez); if (ed < .95 && (ed < .2 || ex * dx + ez * dz > 0)) { qu = th.flee ? .55 : .3; break; } } const v = th.sp * run * hv * slow * qu * (th.vw > 0 ? .5 : 1); if (D < v * dt + .02) { th.x = tx; th.z = tz; th.pi++; } else { th.x += dx / D * v * dt; th.z += dz / D * v * dt; const a = Math.atan2(dx, dz); const q = Math.atan2(Math.sin(a - th.r), Math.cos(a - th.r)); th.r += q * Math.min(1, dt * 9); }
    th.anim = th.flee ? 'corre' : 'camina'; th.v = v;
    const inn = g.roomAt(th.x, th.z) >= 0; if (inn && !th.was) { th.was = true; this.stat.entered++; this.say('in', th.n + ' entró a la casa', { th, bad: 1 }); } if (inn !== th.inside) { th.inside = inn; }
  }
  // sube o baja por una escalera o un caño
  sube(th, dt) {
    const g = this.g, p = th.pt, up = th.ptu; if (p.k === 'pipe' && !up) th.anim = 'baja'; else th.anim = p.k === 'pipe' ? 'trepa' : th.flee ? 'corre' : 'camina'; th.v = th.flee ? 3 : 1.4; th.prog += dt; const k = Math.min(1, th.prog / th.need), cd = th.fl2;
    if (p.k === 'pipe' && up) { for (const d of p.o.devs) if (d.t === 'puas') { this.stat.contrib.puas = (this.stat.contrib.puas || 0) + dt * 3; if (th.prog > 3) this.tag(th, 'puas'); if (this.lv('puas') === 3 && !d.hit[th.i]) { d.hit[th.i] = 1; this.scare(th, 16, 'puas'); } }
      if (cd && k < .8 || th.cae && k > .45) { const gr = th.cae && th.cae !== 1 ? th.cae : null; [th.x, th.z] = g.pos(p.a); th.y = 0; th.st = 'anda'; th.pt = null; if (th.cae) { th.fall = 2.8; th.stun = 2.8; th.cay = 1; this.say('cae', th.n + (gr ? ' se resbaló con la grasa' : ' se cayó del caño solo'), { th }); this.see(th, 5); this.bubble(th, gr ? '¿Quién engrasa un caño?' : '¡Mi rodilla!'); if (gr) { gr.usos = (gr.usos || 0) + 1; gr.hit[th.i] = 1; this.scare(th, 24 * (this.lv('grasa') === 3 ? 1.4 : 1), 'grasa'); } th.noise[p.o.i] *= 2.4; th.cae = 0; } if (cd) { th.fl2 = 0; this.flee(th, cd); } else if (!th.flee) this.plan(th); return; } }
    const q = g.trav(p, k, up); [th.x, th.z, th.y, th.r] = q; if (k >= 1) { [th.x, th.z] = g.pos(up ? p.b : p.a); th.y = 0; th.st = 'anda'; th.pt = null; th.pi++; th.was2 = 1; if (p.k === 'pipe' && !up && th.tier === 1 && th.flee) { th.fall = 1.6; th.stun = 1.6; this.say('cae', th.n + ' se tiró de la terraza', { th }); } if (cd) { th.fl2 = 0; this.flee(th, cd); } }
  }
  // los burros se arruinan solos
  burrada(th, dt) {
    if (th.flee || !this.inLot(th) || (th.st !== 'anda' && th.st !== 'fuerza')) return false; if ((th.burr -= dt) > 0) return false; th.burr = 10 + this.rnd() * 9; const q = this.rnd();
    if (th.st === 'fuerza') { th.prog = Math.max(0, th.prog - 2.5); th.stun = 1.2; this.bubble(th, 'Ah, decía «tire»'); this.see(th, 4); this.say('burro', th.n + ' empujaba para el lado equivocado', { th }); }
    else if (q < .4) { th.fall = 2.2; th.stun = 2.2; this.bubble(th, '¡Uy, el escalón!'); this.see(th, 4); this.say('burro', th.n + ' se tropezó solo', { th, tr: 1 }); }
    else if (q < .75) { th.stun = 1.4; this.bubble(th, '¡Aaachís!'); this.see(th, 6); this.say('burro', th.n + ' estornudó y se escuchó en toda la cuadra', { th }); }
    else { th.stun = 2.2; th.ev = Math.min(1, th.ev + .35); this.bubble(th, 'Selfie y subo'); this.see(th, 5); this.say('burro', th.n + ' subió una selfie desde tu casa', { th, foto: 1 }); }
    return true;
  }
  // los vivos con notebook: abren cerraduras, apagan cámaras o callan las sirenas
  hackT() { const F = this.dev.some(d => d.t === 'firewall') && this.src; return 3.6 * (F ? 3 : 1); }
  hackear(th, dt) {
    if (th.flee || th.goal?.k === 'salir') { if (th.st === 'hackea') th.st = 'anda'; return false; } const g = this.g;
    if (th.st !== 'hackea') {
      th.hkT -= dt; if (th.hkT > 0 || th.st !== 'anda' || th.inside || !this.near(th) || Math.abs(g.rx(th.x)) > this.L.lot[0] / 2 + 3) return false; if (this.dev.some(d => d.t === 'poe') && this.src) return false;
      const R = this.dev.filter(d => d.D.net === 'wifi' && d.ok && d.x != null && g.dr(d, th) < 15 && !(this.lv(d.t) === 3 && ['smart', 'pir', 'pir_ext', 'vibracion', 'rotura', 'radar'].includes(d.t))); const sm = R.filter(d => d.t === 'smart' && !g.ops[d.op].open), cm = R.filter(d => d.D.cam || d.D.sens && d.t !== 'smart'); const si = this.works('central') && !this.mudo; if (!sm.length && !cm.length && !si) { th.hkT = 5; return false; }
      th.st = 'hackea'; th.prog = 0; th.need = this.hackT(); th.hq = sm.length ? ['smart', sm[0]] : cm.length && !(si && this.rnd() < .4) ? ['cam', cm] : ['sir']; this.say('hack0', th.n + ' se conectó a tu WiFi', { th, bad: 1 }); this.bubble(th, th.T.say[Math.floor(this.rnd() * 3)]);
      if (this.works('antijam') && !th.aj) { th.aj = 1; this.trip(this.dev.find(d => d.t === 'antijam'), th); if (this.lv('antijam') === 3) { this.scare(th, 30, 'antijam'); this.bubble(th, '¡Se me quemó la notebook!'); th.perk = th.perk.filter(p => p !== 'hackea'); th.st = 'anda'; return false; } } if (this.dev.some(d => d.t === 'firewall') && this.src) { this.see(th, 8); this.tag(th, 'firewall'); }
    }
    th.prog += dt; th.anim = 'trabaja'; if (th.prog < th.need) return true; th.st = 'anda'; th.hkT = 18; const l = this.lv('firewall'), F = this.works('firewall'); if (F) { this.see(th, 8); th.ev = Math.min(1, th.ev + (l > 1 ? 1 : .4)); if (l === 3) { this.scare(th, 34, 'firewall', th.n + ' cayó en la trampa del router'); this.bubble(th, '¿Me hackearon a mí?'); return true; } }
    const [k, a] = th.hq; if (k === 'smart') { g.ops[a.op].open = true; a.reT = 0; this.say('hack', th.n + ' abrió ' + this.opName(a.op).toLowerCase() + ' desde la notebook', { th, bad: 1 }); this.plan(th); } else if (k === 'cam') { let n = 0; for (const d of a) { d.hk = 22; n++; } this.say('hack', th.n + ' apagó ' + (n > 1 ? n + ' equipos' : 'un equipo') + ' por WiFi', { th, bad: 1 }); } else { this.mudo = 16; this.sirT.sirena_ext = this.sirT.sirena_int = 0; this.say('hack', th.n + ' dejó mudas las sirenas', { th, bad: 1 }); } return true;
  }
  // persianas y cerraduras inteligentes se vuelven a cerrar solas
  recierra(dt) { for (const o of this.g.ops) { if (!o.open || (o.t !== 'window' && o.t !== 'sliding' && o.t !== 'door')) continue; const d = o.devs.find(d => (d.t === 'persiana' || d.t === 'smart') && d.ok); if (!d) continue; if (this.th.some(t => this.live(t) && Math.hypot(t.x - o.x, t.z - o.z) < 1.6)) { d.reT = 0; continue; } d.reT = (d.reT || 0) + dt; if (d.reT > 5) { d.reT = 0; o.open = false; this.tag2(d.t); this.say('ok', this.opName(o.i) + (d.t === 'persiana' ? ': bajó la persiana otra vez' : ': se volvió a trabar sola')); } } }
  tag2(t) { this.stat.contrib[t] = (this.stat.contrib[t] || 0) + 12; }
  arrive(th) {
    const G = th.goal; if (!G || G.k === 'salir') { th.st = 'fin'; if (th.carry.length) { for (const i of th.carry) this.stat.stolen += this.loot[i].v; this.stat.rob++; th.end = 'robo'; this.say('stolen', th.n + ' se llevó ' + th.carry.map(i => this.loot[i].n).join(' y '), { th, bad: 1 }); } else { th.end = th.was ? 'espantado' : 'disuadido'; this.stat[th.was ? 'esp' : 'dis']++; const b = th.flee || th.hist.length ? 15 + 5 * th.hist.length : 0; this.stat.pay += b; this.say('gone', th.n + (th.was ? ' huyó con las manos vacías' : ' ni llegó a entrar'), { th, b }); } return; }
    if (G.k === 'luz') { th.st = 'corta'; th.prog = 0; th.r = Math.PI; return; }
    if (G.k === 'loot' && this.loot[G.l.i].taken) { this.plan(th); return; }
    th.st = 'roba'; th.prog = 0; th.r = Math.atan2(G.x - th.x, G.z - th.z); th.need = 2.4; if (G.k === 'loot' && G.l.safe) { th.need = (18 + [0, 10, 22][this.lv('caja') - 1]) / th.sk; this.tag(th, 'caja'); }
  }
  grab(th, G) {
    if (G.k === 'senuelo') { G.d.dead = 1; const l = this.lv('senuelo'); this.scare(th, 38, 'senuelo', '¡Purpurina!'); th.ev = Math.min(1, th.ev + (l === 3 ? 1 : .6)); th.glit = 1; this.see(th, 99); th.stun = 1.6; this.say('glitter', '', { th, d: G.d }); this.bubble(th, '¡Purpurina no!'); if (!th.flee) this.plan(th); return; }
    const l = this.loot[G.l.i]; if (l.taken) { this.plan(th); return; } l.taken = 1; th.carry.push(l.i); if (l.safe && this.lv('caja') === 3) { th.ev = 1; this.see(th, 99); } this.say('grab', th.n + ' agarró: ' + l.n, { th, l, bad: 1 }); if (this.t < this.L.dur && th.carry.length < th.cap && th.fear < 55) this.plan(th); else this.exit(th);
  }
  // -------- animales, vigilador, dron
  mob(m, dt) {
    const S = this.S, l = this.lv(m.t), E = eff(S, m.t); if (m.busy > 0) { m.busy -= dt; m.an = 'come'; return; }
    const R = reach(S, m.t), g = this.g; const cand = this.th.filter(t => this.live(t) && t.stun < 3 && t.st !== 'sube' && (m.t === 'dron' || !g.up(t.x)) && (m.t === 'dron' ? t.known : m.t === 'aspiradora' ? false : !t.inside && this.inLot(t) && !t.y && !(t.perk.includes('disfraz') && !t.desc && !t.flee) && Math.hypot(g.rx(t.x) - m.hx, t.z - m.hz) < R + 3));
    let T = null, bd = 1e9; for (const t of cand) { const h = Math.hypot(g.rx(t.x) - m.x, t.z - m.z); if (h < bd) { bd = h; T = t; } }
    if (m.t === 'dron') { if (m.st === 'casa') return; m.fly = (m.fly || 0) + dt; if (!T || m.fly > 40) { T = null; } m.ty = T ? g.fy(T.x) : 0; const tx = T ? g.rx(T.x) : m.hx, tz = T ? T.z : m.hz, D = Math.hypot(tx - m.x, tz - m.z), v = (l > 1 ? 6 : 4.2) * dt; if (D > (T ? 1.6 : .1)) { m.x += (tx - m.x) / D * Math.min(v, D); m.z += (tz - m.z) / D * Math.min(v, D); m.r = Math.atan2(tx - m.x, tz - m.z); } else if (!T) { m.st = 'casa'; m.fly = 0; } if (T && D < 4 && !T.inside) { this.see(T, 2); this.scare(T, dt * 6 * (l === 3 ? 1.7 : 1), 'dron'); T.ev = Math.min(1, T.ev + dt * .3); } return; }
    if (m.t === 'aspiradora') { if (!m.d.ok) return; if (!m.tx || Math.hypot(m.tx - m.x, m.tz - m.z) < .3 || this.rnd() < dt * .1) { for (let i = 0; i < 12; i++) { const a = this.rnd() * 6.28, r = 1 + this.rnd() * 4, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; if (g.roomAt(x, z) >= 0 && g.los(m.x, m.z, x, z, false) && !g.block[g.cell(x, z)]) { m.tx = x; m.tz = z; break; } } } if (m.tx) { const D = Math.hypot(m.tx - m.x, m.tz - m.z) || 1, v = (l > 1 ? 1.1 : .6) * dt; m.x += (m.tx - m.x) / D * v; m.z += (m.tz - m.z) / D * v; m.r = Math.atan2(m.tx - m.x, m.tz - m.z); } for (const t of this.th) if (this.live(t) && t.inside && Math.hypot(t.x - m.x, t.z - m.z) < 1 && !m.d.hit[t.i]) { m.d.hit[t.i] = 1; t.stun = 2.8; t.fall = 2.6; this.scare(t, 24, 'aspiradora', t.n + ' se resbaló con la aspiradora'); this.see(t, 5); this.bubble(t, '¡Mi cola!'); this.say('slip', '', { th: t }); this.trip(m.d, t); if (l === 3) t.ev = Math.min(1, t.ev + .5); } return; }
    const sp = m.t === 'perro' ? 3.4 * (l === 3 ? 1.25 : 1) : m.t === 'gansos' ? 2.3 * (l > 1 ? 1.25 : 1) : 2.4 * (l > 1 ? 1.3 : 1);
    let tx = m.hx, tz = m.hz; if (T) { tx = T.x; tz = T.z; if (m.st !== 'corre') { m.st = 'corre'; this.say(m.t === 'perro' ? 'bark' : m.t === 'gansos' ? 'honk' : 'guard', '', { m, th: T }); } }
    else { m.st = 'casa'; if (m.t !== 'garita') { m.wt = (m.wt || 0) - dt; if (m.wt <= 0) { m.wt = 3 + this.rnd() * 5; const a = this.rnd() * 6.28, r = this.rnd() * R * .4, x = m.hx + Math.cos(a) * r, z = m.hz + Math.sin(a) * r; if (g.inLot(x, z) && g.roomAt(x, z) < 0) { m.gx = x; m.gz = z; } } tx = m.gx ?? tx; tz = m.gz ?? tz; } }
    const D = Math.hypot(tx - m.x, tz - m.z); if (D > (T ? .85 + m.k * .2 : .25)) {
      m.rp -= dt; if (m.rp <= 0) { m.rp = .7; const c = g.cell(m.x, m.z), t = g.cell(tx, tz); if (c >= 0 && t >= 0) { g.flood(c, e => e < 0 ? INF : g.ops[e - 10]?.open ? 0 : INF, () => 1, null, t); m.path = g.dist[t] < INF ? g.path(t) : []; m.pi = 1; } }
      let nx = tx, nz = tz; if (m.path.length > 2 && m.pi < m.path.length - 1) { [nx, nz] = g.pos(m.path[m.pi]); if (Math.hypot(nx - m.x, nz - m.z) < .35) m.pi++; } else if (!m.path.length && D > 1) { m.an = 'quieto'; return; } const q = Math.hypot(nx - m.x, nz - m.z) || 1, v = (T ? sp : 1) * dt; m.x += (nx - m.x) / q * Math.min(v, q); m.z += (nz - m.z) / q * Math.min(v, q); m.r = Math.atan2(nx - m.x, nz - m.z); m.an = T ? 'corre' : 'camina';
    } else m.an = T ? 'ataca' : 'quieto';
    if (T && D < 6 && m.t !== 'gansos') { this.see(T, 2); this.scare(T, dt * 3, m.t); m.bk = (m.bk || 0) - dt; if (m.bk <= 0 && m.t === 'perro') { m.bk = .7 + this.rnd() * .5; this.say('woof', '', { m }); } }
    if (T && D < 1.7 && g.los(m.x, m.z, T.x, T.z, false)) {
      if (m.t === 'perro' && T.perk.includes('bife') && l < 2 && !m.fed) { m.fed = 1; m.busy = 20; this.say('steak', 'Le tiraron un bife al perro', { m, th: T, bad: 1 }); this.bubble(T, 'Tome, perrito'); return; }
      this.see(T, 2); T.slow = .6; this.scare(T, dt * (m.t === 'perro' ? 15 : m.t === 'gansos' ? 7 : 12), m.t); if (m.t === 'gansos') { m.bk = (m.bk || 0) - dt; if (m.bk <= 0) { m.bk = .5 + this.rnd(); this.say('honk', '', { m }); } }
      if (m.t === 'garita') { m.hold = (m.hold || 0) + dt; if (l === 3 && !this.police) this.call911(true); if (m.hold > 5 / E && T.fear > 45) { this.arrest(T, 'El Rubén'); m.hold = 0; } }
    }
  }
  arrest(th, who = 'La policía') {
    if (!this.live(th)) return; th.st = 'detenido'; th.end = 'detenido'; th.anim = 'detenido'; th.y = 0; for (const i of th.carry) this.loot[i].taken = 0; if (this.cut === th) { this.cut = null; } this.stat.det++; const nv = this.count('nvr') ? (this.lv('nvr') === 3 ? 2 : 1.5) : 1, pr = th.ev >= .5; const b = Math.round((44 + 7 * this.L.id) * (pr ? nv * 1.4 : 1) + 6 * th.hist.length + (th.tier === 3 ? 15 : 0)); this.stat.pay += b; this.bubble(th, th.T.ex, 9); this.say('arrest', who + ' detuvo a ' + th.n, { th, b, proof: pr });
  }
  cops(dt) {
    if (this.pcd > 0) this.pcd -= dt; const P = this.police; if (!P) return; if (P.st === 'viene') { P.eta -= dt; if (P.eta < 3 && !P.wrn) { P.wrn = 1; this.say('sirens', 'Se escucha el patrullero'); for (const t of this.th) if (this.live(t) && !t.flee && this.near(t) && t.perk.length && this.rnd() < .25 + .07 * this.L.id) { t.fear = 100; this.flee(t, 'policía'); } } if (P.eta <= 0) { P.st = 'aca'; P.t = 0; P.got = 0; P.z = this.L.lot[1] / 2 + 5.2; P.x = 0; P.cops = [-1, 1].map(s => ({ x: s * 1.2, z: P.z - 2, r: Math.PI, path: [], rp: 0 })); P.any = this.th.some(t => this.live(t) && this.near(t)); this.say('cops', 'Llegó el patrullero'); for (const t of this.th) if (this.live(t) && !t.flee && this.near(t)) { t.fear = 100; this.flee(t, 'policía'); } } return; }
    P.t += dt; const g = this.g; for (const c of P.cops) {
      if (c.pt) { c.pk += dt / (c.pt.k === 'stair' ? 1.3 : 3); const q = g.trav(c.pt, Math.min(1, c.pk), c.pu); [c.x, c.z, c.y, c.r] = q; c.an = c.pt.k === 'stair' ? 'corre' : 'trepa'; if (c.pk >= 1) { [c.x, c.z] = g.pos(c.pu ? c.pt.b : c.pt.a); c.y = 0; c.pt = null; c.rp = 0; } continue; }
      let T = null, bd = 1e9; for (const t of this.th) if (this.live(t) && (t.known || this.near(t))) { const h = Math.hypot(t.x - c.x, t.z - c.z); if (h < bd && !(P.cops.some(o => o !== c && o.T === t) && this.th.filter(x => this.live(x) && this.near(x)).length > 1)) { bd = h; T = t; } } c.T = T; c.an = 'quieto'; if (!T) continue; if (bd < 1.05 && !T.y && g.los(c.x, c.z, T.x, T.z, false)) { this.arrest(T); P.got++; continue; }
      c.rp -= dt; if (c.rp <= 0) { c.rp = .5; const a = g.cell(c.x, c.z), t = g.cell(T.x, T.z); if (a >= 0 && t >= 0) { g.flood(a, e => e < 0 ? 1.5 : g.ops[e - 10].open || g.ops[e - 10].t === 'door' ? 0 : g.off ? 9 : INF, k => g.block[k] ? 4 : 1, g.off ? (p, u) => p.k === 'pipe' ? 7 : INF : null, t); c.path = g.path(t); c.pi = 1; } }
      let nx = T.x, nz = T.z; if (c.path.length > 2 && c.pi < c.path.length - 1) { const pt = c.pi > 0 && g.port(c.path[c.pi - 1], c.path[c.pi]); if (pt) { const u = pt.a === c.path[c.pi - 1] ? 1 : 0, f = g.pos(c.path[c.pi - 1]); if (Math.hypot(f[0] - c.x, f[1] - c.z) < .7) { c.pt = pt; c.pu = u; c.pk = 0; continue; } [nx, nz] = f; } else { [nx, nz] = g.pos(c.path[c.pi]); if (Math.hypot(nx - c.x, nz - c.z) < .4) c.pi++; } } const q = Math.hypot(nx - c.x, nz - c.z) || 1, v = (3.8 - .05 * this.L.id) * dt; c.x += (nx - c.x) / q * Math.min(v, q); c.z += (nz - c.z) / q * Math.min(v, q); c.r = Math.atan2(nx - c.x, nz - c.z); c.an = 'corre';
    }
    if (P.t > 14 && !this.th.some(t => this.live(t) && this.near(t) && t.known) || P.t > (g.off ? 36 : 26)) { if (!P.any && !P.got && !(P.auto && this.count('monitoreo'))) { this.stat.false911++; this.eta *= 1.25; this.stat.pay -= 30; this.say('false', 'Falsa alarma: multa de $30 y la próxima tardan más', { bad: 1 }); } this.police = null; this.pcd = 3 + this.L.id * 3; this.say('copsgo', ''); }
  }
  step(dt) {
    if (this.over) return; this.t += dt; for (const e of this.evs) { const on = this.t >= e.a && this.t < e.b; if (on !== e.on) { e.on = on; if (e.k === 'apagon') this.gridOn = !on; if (e.k === 'internet') { this.netOn = !on; } this.say('event', on ? EVENT[e.k][0] : 'Terminó: ' + EVENT[e.k][0].toLowerCase(), { e: e.k, on, bad: on }); } }
    for (const k in this.cds) if (this.cds[k] > 0) this.cds[k] -= dt; if (this.lights > 0) this.lights -= dt; this.power(dt);
    while (this.wi < this.L.waves.length && this.t >= this.L.waves[this.wi][1]) this.spawn(this.L.waves[this.wi++][0]);
    this.devices(dt); this.recierra(dt); for (const t of this.th) this.thief(t, dt); for (const m of this.mobs) this.mob(m, dt); this.cops(dt);
    if (this.wi >= this.L.waves.length && this.th.every(t => !this.live(t)) && !(this.police?.st === 'aca' && this.police.t < 5)) { this.endT = (this.endT || 0) + dt; if (this.endT > 2.5) this.finish(); } if (this.t > this.L.dur + 130) this.finish();
  }
  finish() {
    if (this.over) return;
    this.over = true; const s = this.stat; const lost = s.stolen / this.total; const win = lost < (this.L.fail || .5); const stars = win ? 1 + (s.stolen === 0 ? 1 : 0) + (s.entered <= Math.floor(this.L.waves.length / 6) ? 1 : 0) : 0;
    let pay = s.pay + (win ? this.L.reward * (.7 + .15 * (stars - 1)) - s.stolen * .25 : 60 - s.pay * .7); if (this.count('solar')) pay += [0, 80, 200][this.lv('solar') - 1]; this.result = { ...s, win, stars, pay: Math.max(win ? 40 : 30, Math.round(pay)), lost }; this.say('end', '', { r: this.result });
  }
}
