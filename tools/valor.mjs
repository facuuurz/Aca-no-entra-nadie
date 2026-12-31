// Cuánto cambia la noche cada equipo con la misma plata. node tools/valor.mjs [noches=20] [plata=360] [equipo,equipo]
// Parte de una defensa común (cámara, sirena, reflector, sensores y central) y un jugador que reacciona cada 3 segundos.
import { LEVELS, DEV } from '../js/data.js';
import { Grid } from '../js/sim.js';
import { defender } from '../tests/ayuda.mjs';
const N = +process.argv[2] || 20, PLATA = +process.argv[3] || 360, SOLO = process.argv[4]?.split(','), NV = +process.env.NIVEL || 1;
const FACIL = [1, 2, 9], MEDIA = [3, 4, 5], DIFICIL = [6, 7, 8];
function lugares(g, t) {
  const L = g.L, [w, d] = L.lot, D = DEV[t], f = g.ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door'), val = L.loot.map((l, i) => [l, i]).sort((a, b) => b[0].v - a[0].v);
  if (['system', 'perimeter'].includes(D.mount)) return D.mount === 'perimeter' && t === 'concertina' && L.noConcertina ? [] : Array(D.max || 3).fill({});
  if (D.mount === 'opening') return g.ops.filter(o => o.ext && (D.on === 'any' ? !['pipe', 'arch', 'stair'].includes(o.t) : D.on === 'window' ? ['window', 'sliding'].includes(o.t) : o.t === D.on)).map(o => { const a = Math.atan2(o.nx, o.nz); return { op: o.i, nx: o.nx, nz: o.nz, x: o.x, z: o.z, r: a, wr: a }; });
  if (D.mount === 'loot') return val.map(([l, i]) => ({ loot: i, x: l.x, z: l.z, r: 0 }));
  if (D.mount === 'wall') { if (D.where === 'in') return L.rooms.filter(r => !r.up).slice(0, 4).map(r => ({ x: r.x + .1, z: r.z + r.d / 2, wr: Math.PI / 2, r: Math.PI / 2 })); return [[f.x + .9, f.z + .12, 0], [f.x - .9, f.z + .12, 0], [f.x + 2, f.z + .12, 0]].map(([x, z, r]) => ({ x, z, wr: r, r })); }
  if (D.where === 'in') return val.slice(0, 5).map(([l, i]) => { const [x, z] = g.pos(g.acceso[i]); return { x, z, r: 0 }; });
  return [[f.x + 1.5, f.z + 2], [0, -d / 2 + 2], [-w / 2 + 2, 0], [w / 2 - 2, 0]].map(([x, z]) => { const [a, b] = g.pos(g.libreCerca(x, z)); return { x: a, z: b, r: 0 }; });
}
const usable = (L, t) => DEV[t].u <= (L.eq ?? L.id) && !(['sky', 'pipe'].includes(DEV[t].on) && !L.ops.some(o => o.t === DEV[t].on));
function noche(L, extra, seed) {
  const g = new Grid(L), dev = []; const pon = (t, q, lv = 1) => { let n = 0; for (const p of lugares(g, t)) { if (n >= q || DEV[t].max && dev.filter(d => d.t === t).length >= DEV[t].max) break; if (p.op != null && dev.some(d => d.t === t && d.op === p.op)) continue; dev.push({ t, uid: dev.length + 1, ups: true, ...(lv > 1 ? { lv } : {}), ...p }); n++; } return n; };
  pon('cam_wifi', 1); pon('sirena_ext', 1); pon('luz', 1); pon('magnetico', 2); if ((L.eq ?? L.id) >= 2) pon('central', 1); let puestos = 0; if (extra) puestos = pon(extra, Math.max(1, Math.floor(PLATA / DEV[extra].p)), NV);
  const s = defender(L, { money: 0, devices: dev, lic: {}, nerf: {}, used: {}, protocol: 'manual' }, seed, 3); return { robo: s.result.lost, entra: s.stat.entered / s.th.length, det: s.stat.det / s.th.length, gana: +s.result.win, puestos };
}
const media = (ids, t) => { const o = { robo: 0, entra: 0, det: 0, gana: 0, n: 0, puestos: 0 }; for (const id of ids) { const L = LEVELS.find(l => l.id === id); if (t && !usable(L, t)) continue; for (let s = 1; s <= N; s++) { let r; try { r = noche(L, t, s); } catch { o.rota = (o.rota || 0) + 1; continue; } for (const k of ['robo', 'entra', 'det', 'gana', 'puestos']) o[k] += r[k]; o.n++; } } for (const k of ['robo', 'entra', 'det', 'gana', 'puestos']) o[k] /= o.n || 1; return o; };
const cache = {}, base = (ids, t) => { const u = ids.filter(id => !t || usable(LEVELS.find(l => l.id === id), t)); return cache[u] ||= media(u, null); };
const pc = v => (v * 100).toFixed(0).padStart(4), filas = [];
for (const t of SOLO || Object.keys(DEV)) {
  const f = [t.padEnd(12), ('$' + DEV[t].p).padStart(6)]; let peso = 0, m = 0;
  for (const g of [FACIL, MEDIA, DIFICIL]) { const b = base(g, t), r = media(g, t); if (!r.n) { f.push('       —           '); continue; } const v = (b.robo - r.robo) + .35 * (b.entra - r.entra) + .35 * (r.det - b.det); peso += v; m++; f.push(`${pc(b.robo - r.robo)}${pc(b.entra - r.entra)}${pc(r.det - b.det)}  x${r.puestos.toFixed(1)}`); if (r.rota) f.push('ROTA' + r.rota); }
  filas.push([peso / (m || 1), f.join(' ')]); if (process.env.VER) console.error(f.join(' '));
}
console.log(`Base: ` + [FACIL, MEDIA, DIFICIL].map(g => { const b = base(g); return `robo ${pc(b.robo)} entran ${pc(b.entra)} detenidos ${pc(b.det)} gana ${pc(b.gana)}`; }).join(' | '));
console.log('equipo        precio  fáciles: robo- entran- det+ | medias | difíciles (puntos porcentuales) | valor');
for (const [v, f] of filas.sort((a, b) => b[0] - a[0])) console.log(f, '|', (v * 100).toFixed(1));
