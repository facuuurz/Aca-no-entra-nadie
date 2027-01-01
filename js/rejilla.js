// Plano de la casa: celdas de 50 cm, bordes con paredes y aberturas, muebles con su huella y rutas.
import { huella, solido, empuje } from './muebles.js';
export const CS = .5, INF = 1e9;
const DIAGONALS = [[0, 2, 1, 1], [0, 3, 1, -1], [1, 2, -1, 1], [1, 3, -1, -1]];
export const FENCE = { medianera: 5, reja: 5, cerco: 2.5, muro: 7 };
export const FH = 2.95; // altura del segundo piso
export const BASE = { door: 6, back: 5, window: 4.5, sliding: 5.5, sky: 4 };

// Entrada, paso de autos y murete salen del mismo cálculo que dibuja el cerco.
export function frente(L) {
  const P = L.rooms.filter(r => !r.up), X1 = Math.max(...P.map(r => r.x + r.w)), Z1 = Math.max(...P.map(r => r.z + r.d)), lw = L.lot[0];
  const fd = L.ops.find(o => !o.up && o.t === 'door' && o.sty !== 'back' && Math.abs(o.z - Z1) < .1) || { x: 0 }, gx = Math.min(lw / 2 - 1.7, X1 + 1.6);
  return { x: fd.x, gx, auto: L.fence === 'cerco' ? [gx - 1.6, lw / 2] : lw > 14 ? [gx - 1.4, gx + 1.4] : [1e3, 1e3] };
}
// Lo que hay en la vereda y el jardín además de los muebles: mismo lugar que en world.js
export function calle(L) {
  const F = frente(L), [lw, ld] = L.lot, zF = ld / 2, P = L.rooms.filter(r => !r.up), X0 = Math.min(...P.map(r => r.x)), Z1 = Math.max(...P.map(r => r.z + r.d)), c = (x, z, r, n) => ({ x, z, hx: r, hz: r, c: 1, s: 0, y0: 0, y1: 2, f: { m: n } });
  const o = [{ ...huella({ m: 'metal_trash_can', x: lw / 2 - .8, z: zF + .9, r: .5 }) }, { ...huella({ m: 'utility_box_01', x: -lw / 2 - 5.5, z: zF + .4, r: 0 }) }, { x: -lw / 2 + 1.2, z: zF - .12, hx: .31, hz: .15, c: 1, s: 0, y0: 0, y1: 1.7, f: { m: 'medidor' } }, c(-lw / 2 + .6, zF + 2.35, .09, 'poste'), c(-lw / 2 - 2.2, -ld / 2 + 2, .2, 'árbol'), c(lw / 2 + 6.4, zF + 1.6, .18, 'árbol'), c(-lw / 2 - 3.4, zF + 2, .18, 'árbol')];
  if (lw > 20) o.push(c(lw / 2 - 2.2, -ld / 2 + 2.4, .2, 'árbol')); if (L.id <= 4) o.push(c(X0 + .4, Z1 + 1.26, .04, 'mástil')); return o;
}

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
    // -1 costados y fondo, -2 frente alto, -3 paso del frente (portón o entrada), -4 murete bajo
    const F = this.frente = frente(L), bajo = !['reja', 'muro'].includes(L.fence); this.cerrado = !bajo;
    for (let x = X0; x < X1; x++) {
      const cx = this.ox + (x + .5) * CS; this.H[Z0 * this.nx + x] = -1;
      this.H[Z1 * this.nx + x] = Math.abs(cx - F.x) < .6 || (bajo && cx > F.auto[0] && cx < F.auto[1]) ? -3 : bajo ? -4 : -2;
    }
    for (let z = Z0; z < Z1; z++) { this.V[z * (this.nx + 1) + X0] = -1; this.V[z * (this.nx + 1) + X1] = -1; }
    // Sólidos: la misma huella del modelo 3D. Una celda se bloquea si una persona parada ahí pisa el mueble.
    this.sol = []; this.cerca = new Map();
    L.furn.forEach(f => { if (solido(f)) this.sumar(huella(f)); }); L.loot.forEach((f, i) => { if (solido(f)) this.sumar({ ...huella(f), li: i }); });
    for (const h of calle(L)) this.sumar(h);
    this.acceso = L.loot.map(l => this.libreCerca(l.x, l.z));
    this.heapK = new Float64Array(n * 9); this.heapV = new Int32Array(n * 9); this.dist = new Float64Array(n); this.prev = new Int32Array(n);
  }
  sumar(h) {
    this.sol.push(h); const R = Math.hypot(h.hx, h.hz) + .6, n = Math.ceil(R / CS), a = Math.floor((h.x - this.ox) / CS), b = Math.floor((h.z - this.oz) / CS);
    for (let z = Math.max(0, b - n); z <= Math.min(this.nz - 1, b + n); z++) for (let x = Math.max(0, a - n); x <= Math.min(this.nx - 1, a + n); x++) {
      const c = z * this.nx + x, [px, pz] = this.pos(c); if (empuje(h, px, pz, .62)) { if (!this.cerca.has(c)) this.cerca.set(c, []); this.cerca.get(c).push(h); }
      if (!h.solo && empuje(h, px, pz, .235)) this.block[c] = 1;
    } return h;
  }
  // La celda libre más cercana dentro del mismo cuarto: desde ahí se alcanza algo apoyado en un mueble.
  libreCerca(x, z, max = 1.9) {
    const c = this.cell(x, z); if (c < 0) return -1; const r = this.room[c]; let b = c, bd = this.block[c] ? 1e9 : 0; if (!bd) return c; const n = Math.ceil(max / CS), cx = c % this.nx, cz = (c / this.nx) | 0;
    for (let j = Math.max(0, cz - n); j <= Math.min(this.nz - 1, cz + n); j++) for (let i = Math.max(0, cx - n); i <= Math.min(this.nx - 1, cx + n); i++) {
      const q = j * this.nx + i; if (this.block[q] || this.room[q] !== r) continue; const [px, pz] = this.pos(q), d = Math.hypot(px - x, pz - z); if (d < bd && d <= max) { bd = d; b = q; }
    } return b;
  }
  // ¿Ese borde frena un cuerpo?
  tapa(e) { return e === 0 ? false : e === 1 || e === 2 ? true : e === -3 ? this.cerrado && !this.abierto : e < 0 ? true : !this.ops[e - 10].open || this.ops[e - 10].t === 'window'; }
  // Tramo recto transitable para un cuerpo de radio r
  recta(x0, z0, x1, z1, r = .22, q = '') {
    const D = Math.hypot(x1 - x0, z1 - z0); if (D < .05) return true; const ux = (x1 - x0) / D, uz = (z1 - z0) / D, n = Math.ceil(D / .12);
    for (const o of [0, -r, r]) { let c = this.cell(x0 - uz * o, z0 + ux * o); for (let i = 1; i <= n; i++) {
      const k = this.cell(x0 + (x1 - x0) * i / n - uz * o, z0 + (z1 - z0) * i / n + ux * o); if (k < 0 || c < 0) return false; if (!o) for (const h of this.cerca.get(k) || []) if (!h.off && (!h.solo || h.solo === q) && empuje(h, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r)) return false; if (k === c) continue;
      const dx = k % this.nx - c % this.nx, dz = ((k / this.nx) | 0) - ((c / this.nx) | 0); let m = c; if (dx) { if (this.tapa(this.edge(m, dx > 0 ? 0 : 1))) return false; m += dx; } if (dz && this.tapa(this.edge(m, dz > 0 ? 2 : 3))) return false; c = k;
    } } return true;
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

