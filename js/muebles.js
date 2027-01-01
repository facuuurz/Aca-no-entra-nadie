// Huella física de cada mueble. La misma medida sirve para caminar, colocar y auditar las casas.
import { MED } from './huellas.js';
import { OBJETOS } from './propios.js';
// Modelos hechos por código: [x0, x1, z0, z1, y0, y1] en metros, frente hacia +z.
export const PROPIOS = {
  mesada: [-.301, .301, -.31, .3, 0, .9], mesada_libre: [-.301, .301, -.31, .3, 0, .9], cajonera: [-.301, .301, -.31, .3, 0, .9], pileta: [-.301, .301, -.31, .3, 0, .9],
  heladera: [-.35, .35, -.32, .36, 0, 1.82], television_flat: [-.675, .675, -.12, .12, 0, .89], ...OBJETOS,
};
// Alturas donde se puede apoyar algo, de la más cómoda a la más rara.
export const APOYO = {
  drawer_cabinet: [1.13, 1.45, 1.76], modern_wooden_cabinet: [.68], wooden_bookshelf_worn: [.96, 1.28, 1.66, .67, .39], metal_office_desk: [.787], WoodenTable_01: [.549],
  modern_coffee_table_01: [.39], mesada: [.896], mesada_libre: [.896], cajonera: [.896], heladera: [1.82], electric_stove: [.859], outdoor_table_chair_set_01: [.73], cardboard_box_01: [.3],
  GothicBed_01: [.45], estanteria: [.9925, .5625, 1.4225, .1325, 1.8425], biblioteca_llena: [1.995], mueble_tv: [.5], mesa_luz: [.525], escritorio: [.7525], mesa_comedor: [.75], mesa_familiar: [.7525],
  mesa_cocina: [.7525], banco: [.4575], pedestal: [.93], vitrina: [.792], lavarropas: [.86], cama_simple: [.49],
};
export const medida = m => PROPIOS[m] || MED[m] || [-.2, .2, -.2, .2, 0, .4];
// Lo que se cuelga, se apoya sobre otro mueble o se puede pisar no frena a nadie.
export const PISABLE = new Set();
export function solido(f) { const m = medida(f.m), s = f.s || 1; return (f.y || 0) < .35 && !PISABLE.has(f.m) && (f.y || 0) + m[5] * s > .22 && f.solido !== false; }
// Rectángulo orientado en coordenadas de la grilla: centro, semiejes, seno y coseno del giro, base y tope.
export function huella(f) {
  const m = medida(f.m), s = f.s || 1, r = f.r || 0, c = Math.cos(r), q = Math.sin(r), u = (m[0] + m[1]) / 2 * s, v = (m[2] + m[3]) / 2 * s;
  return { x: f.x + u * c + v * q, z: f.z - u * q + v * c, hx: (m[1] - m[0]) / 2 * s, hz: (m[3] - m[2]) / 2 * s, c, s: q, y0: (f.y || 0) + m[4] * s, y1: (f.y || 0) + m[5] * s, f };
}
// Las cuatro esquinas, para medir superposiciones
export function esquinas(h) { return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => { const u = a * h.hx, v = b * h.hz; return [h.x + u * h.c + v * h.s, h.z - u * h.s + v * h.c]; }); }
// Cuánto se meten uno en otro dos rectángulos orientados (0 si no se tocan)
export function solape(a, b) {
  const A = esquinas(a), B = esquinas(b); let min = 1e9;
  for (const h of [a, b]) for (const [x, z] of [[h.c, -h.s], [h.s, h.c]]) {
    const pr = P => { let lo = 1e9, hi = -1e9; for (const p of P) { const d = p[0] * x + p[1] * z; lo = Math.min(lo, d); hi = Math.max(hi, d); } return [lo, hi]; };
    const [a0, a1] = pr(A), [b0, b1] = pr(B); min = Math.min(min, Math.min(a1, b1) - Math.max(a0, b0)); if (min <= 0) return 0;
  } return min;
}
// Vector que saca a un círculo de adentro de un rectángulo orientado
export function empuje(h, x, z, r) {
  const dx = x - h.x, dz = z - h.z, u = dx * h.c - dz * h.s, v = dx * h.s + dz * h.c, cu = Math.max(-h.hx, Math.min(h.hx, u)), cv = Math.max(-h.hz, Math.min(h.hz, v));
  let nu = u - cu, nv = v - cv, d = Math.hypot(nu, nv), p;
  if (d >= r) return null; if (d > 1e-6) { p = (r - d) / d; nu *= p; nv *= p; }
  else { const a = h.hx - Math.abs(u), b = h.hz - Math.abs(v); if (a < b) { nu = (a + r) * (u < 0 ? -1 : 1); nv = 0; } else { nu = 0; nv = (b + r) * (v < 0 ? -1 : 1); } }
  return [nu * h.c + nv * h.s, -nu * h.s + nv * h.c];
}
