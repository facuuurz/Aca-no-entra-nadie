// Reemplazo mínimo del contrato mientras la simulación termina su versión.
export function foto(s) {
  const g = s.g;
  return { t: s.t, src: s.src, lights: s.lights, cut: !!s.cut, ev: s.evs.filter(e => e.on).map(e => e.k),
    police: s.police ? { st: s.police.st, eta: s.police.eta, t: s.police.t, cops: s.police.cops.map(c => ({ x: g.rx(c.x), z: c.z, y: g.fy(c.x) + (c.y || 0), sx: c.x, r: c.r, an: c.an, vis: true })) } : null,
    th: s.th.map(t => ({ id: t.id, x: g.rx(t.x), z: t.z, y: g.fy(t.x) + t.y, sx: t.x, up: g.up(t.x) ? 1 : 0, r: t.r, st: t.st, an: t.anim, v: t.v || 1, fear: t.fear, known: t.known, seen: t.seen, visto: t.known && t.seen > 0, say: t.say, flee: t.flee || '', carry: t.carry.slice(), glit: t.glit, ev: t.ev, inside: t.inside, act: ['fuerza', 'roba', 'corta', 'hackea'].includes(t.st) ? t.st : t.st === 'sube' && t.pt?.k === 'pipe' ? 'trepa' : t.dance > 0 ? 'baila' : '', op: t.st === 'fuerza' ? t.op.i : -1, prog: t.st === 'fuerza' || t.st === 'roba' || t.st === 'corta' || t.st === 'hackea' || t.st === 'sube' && t.pt?.k === 'pipe' ? Math.min(1, t.prog / (t.st === 'corta' ? s.meterT : t.need || 1)) : 0, pk: t.pt?.k, n: t.hist.length, fall: t.fall > 0 ? t.fall : 0, stun: t.stun > 0, end: t.end })),
    mobs: s.mobs.map(m => ({ t: m.t, x: g.rx(m.x), z: m.z, y: g.fy(m.x) + (m.ty || 0), r: m.r, st: m.st, an: m.an })), dev: s.dev.map(d => ({ ok: d.ok, act: d.act, bl: d.blind > 0, r: d.r, dead: d.dead, see: !!d.see })), ops: s.g.ops.map(o => o.open), loot: s.loot.map(l => l.taken) };
}
const L = (a, b, k) => a + (b - a) * k, giro = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const mover = (A, B, k) => A.map((a, i) => { const b = B[i]; return !b || a.up !== b.up || Math.hypot(a.x - b.x, a.z - b.z) > 3 ? b || a : { ...b, x: L(a.x, b.x, k), y: L(a.y, b.y, k), z: L(a.z, b.z, k), r: giro(a.r, b.r, k), sx: b.sx == null ? b.sx : L(a.sx, b.sx, k) }; });
export function mezcla(a, b, k) {
  if (!a) return b; const th = mover(a.th, b.th, k); for (let i = th.length; i < b.th.length; i++) th.push(b.th[i]);
  return { ...b, t: L(a.t, b.t, k), th, mobs: mover(a.mobs, b.mobs, k), police: a.police && b.police && a.police.cops.length === b.police.cops.length ? { ...b.police, eta: L(a.police.eta, b.police.eta, k), cops: mover(a.police.cops, b.police.cops, k) } : b.police };
}
