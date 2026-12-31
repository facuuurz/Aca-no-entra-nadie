// Ayudas para amoblar: "contra tal pared, a tanto". La posición y el giro salen de la medida real.
// Paredes: n (fondo, z chico), s (calle, z grande), o (izquierda), e (derecha).
import { medida, APOYO } from './muebles.js';
const PI = Math.PI, GIRO = { n: 0, s: PI, o: PI / 2, e: -PI / 2 }, EXT = .11, INT = .06, AIRE = .02;
const punto = (tx, tz, r, u, v) => [tx - u * Math.cos(r) - v * Math.sin(r), tz + u * Math.sin(r) - v * Math.cos(r)];
export function planta(rooms) {
  const cuarto = n => { const r = rooms.find(q => q.n === n); if (!r) throw Error('No hay cuarto ' + n); return r; };
  const en = n => {
    const r = cuarto(n);
    // media pared: la que da afuera es más gruesa
    const cara = (w, t) => { const [x, z] = w === 'n' ? [t, r.z - .3] : w === 's' ? [t, r.z + r.d + .3] : w === 'o' ? [r.x - .3, t] : [r.x + r.w + .3, t]; return rooms.some(q => x > q.x && x < q.x + q.w && z > q.z && z < q.z + q.d) ? INT : EXT; };
    const pared = (w, t, m, o = {}) => {
      const s = o.s || 1, a = medida(m), g = GIRO[w], d = cara(w, t) + (o.cuelga ? .004 : AIRE) + (o.sep || 0), u = (a[0] + a[1]) / 2 * s, v = a[2] * s;
      const [x, z] = w === 'n' ? punto(t, r.z + d, g, u, v) : w === 's' ? punto(t, r.z + r.d - d, g, u, v) : w === 'o' ? punto(r.x + d, t, g, u, v) : punto(r.x + r.w - d, t, g, u, v);
      return { m, x, z, r: g, s, y: o.y || 0 };
    };
    // fila de módulos pegados, desde t hacia adelante
    const fila = (w, t, ms) => ms.map(m => { const a = medida(m), k = a[1] - a[0], f = pared(w, t + k / 2, m); t += k + .004; return f; });
    // cama con el respaldo en la pared y mesas de luz: 'i' hacia la coordenada chica, 'd' hacia la grande
    const cama = (w, t, m = 'GothicBed_01', o = {}) => {
      const s = o.s || 1, a = medida(m), h = (a[1] - a[0]) / 2 * s + .27, L = [pared(w, t, m, { s })];
      for (const k of o.mesas ?? 'id') { const q = pared(w, t + (k === 'i' ? -h : h), 'mesa_luz'); L.push(q); L[k] = q; if (k === (o.luz ?? 'i')) L.push(sobre(q, 'velador', .08, -.06)); }
      return L;
    };
    return { r, pared, fila, cama, cuelga: (w, t, m, y, o = {}) => ({ ...pared(w, t, m, { ...o, cuelga: 1 }), y, pared: 1 }) };
  };
  const suelto = (m, x, z, r = 0, s = 1, y = 0) => ({ m, x, z, r, s, y });
  // apoya algo sobre un mueble: du a lo ancho, dv hacia el frente, nivel de estante
  const sobre = (b, m, du = 0, dv = 0, o = {}) => { const c = Math.cos(b.r), q = Math.sin(b.r), al = (APOYO[b.m] || [medida(b.m)[5]])[o.nivel || 0]; return { m, x: b.x + (du * c + dv * q), z: b.z + (-du * q + dv * c), r: b.r + (o.r || 0), s: o.s || 1, y: +(b.y + al * b.s).toFixed(4) }; };
  // mesa con sillas: f frente (+z local), a atrás, i y d en las puntas
  const mesa = (m, x, z, r, sillas, silla = 'dining_chair_02') => {
    const a = medida(m), b = medida(silla), c = Math.cos(r), q = Math.sin(r), L = [suelto(m, x, z, r)], pon = (u, v, g) => L.push(suelto(silla, x + u * c + v * q, z - u * q + v * c, r + g)), met = .13;
    for (const [k, n] of Object.entries(sillas)) for (let i = 0; i < n; i++) { const e = (i + .5) / n - .5; if (k === 'f' || k === 'a') { const w = (a[1] - a[0]) * e * .92, d = (k === 'f' ? 1 : -1); pon(w, d * (a[3] + b[3] - met), d > 0 ? PI : 0); } else { const d = k === 'd' ? 1 : -1; pon(d * (a[1] + b[3] - met), 0, -d * PI / 2); } }
    return L;
  };
  return { en, suelto, sobre, mesa };
}
export const vale = (n, v, f) => ({ ...f, n, v });
