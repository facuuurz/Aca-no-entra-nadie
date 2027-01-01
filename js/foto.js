// Fotos de la simulación. La vista, el parte y la repetición leen esto, nunca el simulador.
import { ang } from './cuerpo.js';
const NOTAG = { hackea: 1, corta: 1 };
function avance(s, t) { return t.st === 'fuerza' || t.st === 'roba' || t.st === 'hackea' || t.st === 'trepa' || t.st === 'sube' && t.pt?.k === 'pipe' ? Math.min(1, t.prog / (t.need || 1)) : t.st === 'corta' ? Math.min(1, t.prog / s.meterT) : 0; }
export function foto(s) {
  const g = s.g, P = s.police;
  return {
    t: s.t, src: s.src, lights: s.lights, cut: !!s.cut, ev: s.evs.filter(e => e.on).map(e => e.k), porton: !!g.abierto,
    police: P ? { st: P.st, eta: P.eta, t: P.t || 0, car: { ...P.car }, retiro: !!P.retiro, cops: P.cops.map(c => ({ x: g.rx(c.x), z: c.z, y: g.fy(c.x) + (c.y || 0), sx: c.x, up: g.up(c.x) ? 1 : 0, r: c.r, v: c.v || 0, w: c.w || 0, an: c.an, th: c.ar ? c.ar.i : c.T ? c.T.i : -1, k: c.f === 'baja' || c.f === 'sube' ? Math.max(0, Math.min(1, c.k)) : 0, bajo: !!c.salt?.bajo, vis: c.f === 'adentro' || c.f === 'baja' && c.k <= 0 ? 0 : 1, say: c.say || '' })) } : null,
    th: s.th.map(t => {
      const o = t.st === 'fuerza' || t.st === 'abre' ? t.op : null, G = t.st === 'roba' ? t.goal : null;
      return { id: t.id, x: g.rx(t.x), z: t.z, y: g.fy(t.x) + t.y, sx: t.x, up: g.up(t.x) ? 1 : 0, r: t.r, st: t.st, an: t.anim || 'quieto', v: t.v || 0, w: t.w || 0, ac: t.ac || 0, fear: Math.min(100, t.fear), known: t.known, seen: t.seen, visto: t.known && (t.seen > 0 || t.st === 'detenido'), say: t.say, flee: t.flee || '', carry: t.carry.slice(), carga: s.carga(t), prog: avance(s, t), act: t.act || (NOTAG[t.st] ? t.st : ''), lk: t.lk ? [g.rx(t.lk[0]), t.lk[1]] : null, alt: G ? (G.l ? s.loot[G.l.i].y || .1 : .2) : o ? (o.t === 'window' ? 1.25 : 1.02) : 0, op: o ? o.i : -1, bajo: t.st === 'salta' && t.alto < .6, glit: t.glit, ev: t.ev, inside: t.inside, pk: t.st === 'sube' ? t.pt?.k : undefined, n: t.hist.length, fall: t.fall > 0 ? t.fall : 0, aire: !!t.aire, fase: t.st === 'trepa' && t.tr ? 1 : 0, stun: t.stun > 0, ar: t.ar ? { ph: t.ar.ph, k: t.ar.k, c: t.ar.c, es: t.ar.es } : null, end: t.end };
    }),
    mobs: s.mobs.map(m => ({ t: m.t, x: g.rx(m.x), z: m.z, y: g.fy(m.x) + (m.ty || 0), r: m.r, v: m.v || 0, w: m.w || 0, st: m.st, est: m.st === 'casa' ? 'descansa' : m.st, an: m.an, lk: m.lk || null, th: m.th ? m.th.i : m.ar ? m.ar.i : -1, k: m.k })),
    dev: s.dev.map(d => ({ ok: d.ok, act: d.act, bl: d.blind > 0, r: d.r, dead: d.dead, see: !!d.see })), ops: s.g.ops.map(o => o.open), loot: s.loot.map(l => l.taken), tir: s.loot.map(l => l.tir && !l.taken ? [g.rx(l.tir[0]), l.tir[1], g.fy(l.tir[0]), l.tir[2]] : null),
  };
}
const L = (a, b, k) => a + (b - a) * k;
function cuerpo(a, b, k) { // un salto de grilla (cambio de piso) o de fase no se interpola
  const o = k < .5 ? { ...a } : { ...b }; if (Math.hypot(a.x - b.x, a.z - b.z) > 1.2) return o; o.x = L(a.x, b.x, k); o.z = L(a.z, b.z, k); o.y = Math.abs(a.y - b.y) > 1.2 ? o.y : L(a.y, b.y, k); o.sx = a.up === b.up && a.sx != null ? L(a.sx, b.sx, k) : o.sx;
  o.r = a.r + ang(b.r - a.r) * k; for (const f of ['v', 'w', 'ac', 'fear', 'ev']) if (a[f] != null && b[f] != null) o[f] = L(a[f], b[f], k); if (a.act === b.act && a.prog != null) o.prog = L(a.prog, b.prog, k); if (a.ar && b.ar && a.ar.ph === b.ar.ph) o.ar = { ...b.ar, k: L(a.ar.k, b.ar.k, k) }; return o;
}
export function mezcla(a, b, k) {
  if (!a || !b || k >= 1) return b || a; if (k <= 0) return a; const P = b.police && a.police && a.police.cops.length === b.police.cops.length ? { ...b.police, car: { x: L(a.police.car.x, b.police.car.x, k), z: b.police.car.z, k: L(a.police.car.k, b.police.car.k, k) }, cops: b.police.cops.map((c, i) => cuerpo(a.police.cops[i], c, k)) } : b.police;
  return { ...b, t: L(a.t, b.t, k), police: P, th: b.th.map((t, i) => a.th[i] ? cuerpo(a.th[i], t, k) : t), mobs: b.mobs.map((m, i) => a.mobs[i] ? cuerpo(a.mobs[i], m, k) : m) };
}
