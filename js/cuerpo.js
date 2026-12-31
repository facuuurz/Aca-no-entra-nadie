// Cuerpos que caminan: aceleración, giro con inercia, frenado y choque contra paredes, muebles y gente.
// Paso fijo y sin azar: la misma semilla da siempre la misma noche.
import { empuje } from './muebles.js';
import { CS } from './rejilla.js';
export const RADIO = .22, PARED = .07;
export const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const lim = (v, m) => Math.max(-m, Math.min(m, v));
export const PASO = {
  camina: { a: 3.2, d: 5, w: 6.5, wa: 38 }, corre: { a: 5.5, d: 6.5, w: 7.5, wa: 46 }, cargado: { a: 2.2, d: 4, w: 4, wa: 20 }, preso: { a: 1.5, d: 4, w: 2.4, wa: 10 },
  perro: { a: 7.5, d: 9, w: 7.5, wa: 50 }, ganso: { a: 6, d: 8, w: 8, wa: 50 },
};
export function cuerpo(e) { e.vx ??= 0; e.vz ??= 0; e.w ??= 0; e.v ??= 0; e.ac ??= 0; e.sv ??= 0; return e; }
// Avanza hacia (tx, tz). `fin` es la distancia que falta hasta donde hay que quedar quieto.
export function andar(e, tx, tz, vmax, fin, P, dt) {
  const dx = tx - e.x, dz = tz - e.z, D = Math.hypot(dx, dz), q = D > .02 ? ang(Math.atan2(dx, dz) - e.r) : 0, wm = P.w * (1 - .3 * Math.min(1, e.sv / 4));
  e.w += lim(lim(q * 9, wm) - e.w, P.wa * dt); e.r = ang(e.r + e.w * dt);
  // Antes de una esquina se baja la velocidad; para darse vuelta casi hay que frenar.
  const k = Math.abs(q); let g = vmax * (k > 2 ? .12 : k > .3 ? Math.max(.22, Math.cos(k * .8)) : 1);
  if (fin < 1e8) g = Math.min(g, Math.sqrt(2 * P.d * .75 * Math.max(0, fin)) + .04);
  e.sv = Math.max(0, e.sv + lim(g - e.sv, (g > e.sv ? P.a : P.d) * dt));
  // Cerca del punto se corrige con pasitos aunque el cuerpo todavía esté girando.
  const near = D < .5 ? 1 - D / .5 * .6 : .12, s = Math.sin(e.r), c = Math.cos(e.r); let ux = s, uz = c;
  if (D > .001) { ux = s * (1 - near) + dx / D * near; uz = c * (1 - near) + dz / D * near; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n; }
  const v = Math.min(e.sv, D / dt); e.vx = ux * v; e.vz = uz * v;
}
export function parar(e, P, dt) { e.w += lim(-e.w, P.wa * dt); e.r = ang(e.r + e.w * dt); const v0 = Math.hypot(e.vx, e.vz), v = Math.max(0, v0 - P.d * dt); e.sv = v; if (v0) { e.vx *= v / v0; e.vz *= v / v0; } }
export function mirar(e, r, dt, w = 7) { const q = ang(r - e.r); e.w += lim(lim(q * 9, w) - e.w, 40 * dt); e.r = ang(e.r + e.w * dt); }
// Integra y resuelve choques. Devuelve cuánto se movió de verdad.
export function mover(g, e, dt, o = {}) {
  const x0 = e.x, z0 = e.z, v0 = e.v; e.x += (e.vx + (e.px || 0)) * dt; e.z += (e.vz + (e.pz || 0)) * dt; e.px = e.pz = 0;
  if (!o.libre) for (let n = 0; n < 2; n++) if (!choque(g, e, o.r || RADIO, o)) break;
  const mx = e.x - x0, mz = e.z - z0, d = Math.hypot(mx, mz); e.v = d / dt; e.ac = (e.v - v0) / dt;
  // Contra una pared no se acumula velocidad que después salga de golpe.
  if (e.v < e.sv - .4) e.sv = Math.max(e.v, e.sv - 12 * dt); return d;
}
export function choque(g, e, r, o = {}) {
  const c = g.cell(e.x, e.z); if (c < 0) return false; const cx = c % g.nx, cz = (c / g.nx) | 0, R = r + PARED; let hit = false;
  const seg = (ax, az, bx, bz) => { const u = Math.max(ax, Math.min(bx, e.x)), v = Math.max(az, Math.min(bz, e.z)), dx = e.x - u, dz = e.z - v, d = Math.hypot(dx, dz); if (d >= R || d < 1e-7) return; const k = (R - d) / d; e.x += dx * k; e.z += dz * k; hit = true; };
  const tapa = o.tapa || (b => g.tapa(b));
  // Bordes de las celdas vecinas: los horizontales arriba y abajo, los verticales a los costados.
  for (let z = cz - 1; z <= cz + 2; z++) for (let x = cx - 1; x <= cx + 1; x++) { if (x < 0 || x >= g.nx || z < 0 || z > g.nz) continue; const b = g.H[z * g.nx + x]; if (b && tapa(b)) seg(g.ox + x * CS, g.oz + z * CS, g.ox + (x + 1) * CS, g.oz + z * CS); }
  for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 2; x++) { if (z < 0 || z >= g.nz || x < 0 || x > g.nx) continue; const b = g.V[z * (g.nx + 1) + x]; if (b && tapa(b)) seg(g.ox + x * CS, g.oz + z * CS, g.ox + x * CS, g.oz + (z + 1) * CS); }
  if (!o.sinMuebles) for (const h of g.cerca.get(g.cell(e.x, e.z)) || []) { if (h.off || (h.solo && h.solo !== o.q)) continue; const p = empuje(h, e.x, e.z, r); if (p) { const d = Math.hypot(p[0], p[1]), k = d > .11 ? .11 / d : 1; e.x += p[0] * k; e.z += p[1] * k; hit = true; } } // si quedó adentro sale de a poco, no expulsado
  return hit;
}
// Dos personas no ocupan el mismo lugar. El que está quieto haciendo algo no se corre.
export function separar(L, dt) {
  for (const o of L) o.e.px = o.e.pz = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.fijo && b.fijo || a.uy !== b.uy || a.fant > 0 || b.fant > 0) continue; let dx = b.e.x - a.e.x, dz = b.e.z - a.e.z, d = Math.hypot(dx, dz); const m = a.r + b.r; if (d >= m) continue;
    if (d < 1e-4) { dx = .01; dz = .01 * (i % 2 ? 1 : -1); d = Math.hypot(dx, dz); }
    const k = Math.min(.09, (m - d) * .6) / d / dt, wa = a.fijo ? 0 : b.fijo ? 1 : .5, wb = 1 - wa; a.e.px = (a.e.px || 0) - dx * k * wa; a.e.pz = (a.e.pz || 0) - dz * k * wa; b.e.px = (b.e.px || 0) + dx * k * wb; b.e.pz = (b.e.pz || 0) + dz * k * wb;
  }
}
// Sigue una lista de celdas sin zigzag: apunta al tramo más lejano que se ve libre.
export function tramo(g, e, path, pi, tope, r = .2) {
  let j = pi; const m = Math.min(tope, pi + 9); for (let k = m; k > pi; k--) { const [x, z] = g.pos(path[k]); if (g.recta(e.x, e.z, x, z, r)) { j = k; break; } } return j;
}
export function falta(g, e, path, j, tope) { let [x, z] = g.pos(path[j]), d = Math.hypot(x - e.x, z - e.z); for (let k = j + 1; k <= tope && d < 3; k++) { const [a, b] = g.pos(path[k]); d += Math.hypot(a - x, b - z); x = a; z = b; } return d; }
