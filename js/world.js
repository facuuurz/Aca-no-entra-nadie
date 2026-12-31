// Construye la casa, el lote y el barrio a partir del plano del nivel
import { T, pbr, std, Quads, prop, mesh, glb, textTex, mulberry, bake, BGU, soltarTexturas } from './kit.js';
import { OBJ, objeto } from './objetos3d.js';
import { RoundedBoxGeometry } from './rbox.js';
import { FH } from './sim.js';
const H = 2.75;
export const WALLH = H;
const OPY = { window: [.9, 2.1], sliding: [.04, 2.25], door: [0, 2.12], arch: [0, 2.3] };

function hip(q, k, x0, z0, x1, z1, y, slope, fas) {
  const w = x1 - x0, d = z1 - z0, r = Math.min(w, d) / 2, h = r * slope, L = Math.hypot(r, h), ny = r / L, nn = h / L; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const a = w >= d ? [x0 + r, y + h, cz] : [cx, y + h, z0 + r], b = w >= d ? [x1 - r, y + h, cz] : [cx, y + h, z1 - r]; const A = [x0, y, z0], B = [x1, y, z0], C = [x1, y, z1], D = [x0, y, z1];
  if (w >= d) { q.quad(k, D, C, b, a, [0, ny, nn], [x0, 0], [x1, 0], [b[0], L], [a[0], L]); q.quad(k, B, A, a, b, [0, ny, -nn], [-x1, 0], [-x0, 0], [-a[0], L], [-b[0], L]); q.quad(k, C, B, b, b, [nn, ny, 0], [-z1, 0], [-z0, 0], [-cz, L], [-cz, L]); q.quad(k, A, D, a, a, [-nn, ny, 0], [z0, 0], [z1, 0], [cz, L], [cz, L]); }
  else { q.quad(k, C, B, a, b, [nn, ny, 0], [-z1, 0], [-z0, 0], [-a[2], L], [-b[2], L]); q.quad(k, A, D, b, a, [-nn, ny, 0], [z0, 0], [z1, 0], [b[2], L], [a[2], L]); q.quad(k, D, C, b, b, [0, ny, nn], [x0, 0], [x1, 0], [cx, L], [cx, L]); q.quad(k, B, A, a, a, [0, ny, -nn], [-x1, 0], [-x0, 0], [-cx, L], [-cx, L]); }
  if (fas) { const t = .06, f = .2; q.box(x0 - t, y - f, z0 - t, x1 + t, y + .02, z0 + t, fas); q.box(x0 - t, y - f, z1 - t, x1 + t, y + .02, z1 + t, fas); q.box(x0 - t, y - f, z0, x0 + t, y + .02, z1, fas); q.box(x1 - t, y - f, z0, x1 + t, y + .02, z1, fas); }
}

export function carGeo() { // perfil de sedán con biselado
  const s = new T.Shape(); s.moveTo(-2.1, .32); s.lineTo(-2.14, .62); s.quadraticCurveTo(-2.1, .86, -1.7, .92); s.lineTo(-1.02, .98); s.quadraticCurveTo(-.55, 1.38, -.2, 1.42); s.lineTo(.75, 1.42); s.quadraticCurveTo(1.15, 1.38, 1.5, 1.02); s.lineTo(1.98, .96); s.quadraticCurveTo(2.14, .9, 2.14, .6); s.lineTo(2.1, .32); s.lineTo(1.72, .3); s.absarc(1.35, .3, .37, 0, Math.PI, false); s.lineTo(-.96, .3); s.absarc(-1.33, .3, .37, 0, Math.PI, false); s.lineTo(-2.1, .32);
  const g = new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelThickness: .12, bevelSize: .08, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -.75); return g;
}
let CG; export function car(color, police) {
  const G = new T.Group(), body = std(color, .28, .35, { envMapIntensity: 1.6 }); G.add(mesh(CG ||= carGeo(), body));
  const gl = std('#0a0d12', .08, .6, { envMapIntensity: 2 }); const side = new T.Shape(); side.moveTo(-.86, 1); side.quadraticCurveTo(-.5, 1.33, -.18, 1.35); side.lineTo(.72, 1.35); side.quadraticCurveTo(1.02, 1.32, 1.3, 1.02); side.lineTo(-.86, 1); for (const s of [-1, 1]) { const m = mesh(new T.ExtrudeGeometry(side, { depth: .02, bevelEnabled: false }), gl, 0, 0, s > 0 ? .865 : -.885); G.add(m); }
  const ws = mesh(new T.PlaneGeometry(1.36, .66), gl, -.8, 1.2, 0); ws.rotation.set(0, -Math.PI / 2, 0); ws.rotation.order = 'YXZ'; ws.rotation.x = -.86; G.add(ws); const rw = mesh(new T.PlaneGeometry(1.36, .6), gl, 1.36, 1.2, 0); rw.rotation.order = 'YXZ'; rw.rotation.set(-.72, Math.PI / 2, 0); G.add(rw);
  const ty = std('#0b0b0c', .9), rim = std('#9aa0a6', .3, .9); for (const x of [-1.33, 1.35]) for (const z of [-.78, .78]) { const w = mesh(new T.CylinderGeometry(.33, .33, .2, 22), ty, x, .3, z); w.rotation.x = Math.PI / 2; G.add(w); const r = mesh(new T.CylinderGeometry(.2, .2, .215, 10), rim, x, .3, z); r.rotation.x = Math.PI / 2; G.add(r); }
  const hl = new T.MeshStandardMaterial({ color: '#fff', emissive: '#fff2d8', emissiveIntensity: police ? 6 : 0, roughness: .1 }), tl = new T.MeshStandardMaterial({ color: '#500', emissive: '#f00', emissiveIntensity: police ? 2 : .15, roughness: .2 }); for (const z of [-.6, .6]) { G.add(mesh(new T.BoxGeometry(.06, .13, .34), hl, -2.19, .7, z, false)); G.add(mesh(new T.BoxGeometry(.05, .13, .3), tl, 2.19, .74, z, false)); }
  G.add(mesh(new T.BoxGeometry(.05, .12, .52), std('#dfe3e8', .5), -2.21, .46, 0, false));
  if (police) { const t = textTex([['POLICÍA', 150]], { w: 640, h: 180, bg: '#12326b', fg: '#fff' }); for (const s of [-1, 1]) { const d = mesh(new T.PlaneGeometry(2.1, .42), new T.MeshStandardMaterial({ map: t, roughness: .4 }), 0, .7, s * .876, false); d.rotation.y = s > 0 ? 0 : Math.PI; G.add(d); }
    G.red = new T.MeshStandardMaterial({ color: '#400', emissive: '#ff1020', emissiveIntensity: 0 }); G.blue = new T.MeshStandardMaterial({ color: '#004', emissive: '#1840ff', emissiveIntensity: 0 }); G.add(mesh(new T.BoxGeometry(.26, .1, .5), G.red, .2, 1.52, -.32, false), mesh(new T.BoxGeometry(.26, .1, .5), G.blue, .2, 1.52, .32, false)); }
  return G;
}

// Cada material se crea la primera vez que alguien lo pide: así no se bajan texturas que esta casa no usa.
const vago = (o, d = {}) => { for (const k in o) Object.defineProperty(d, k, { configurable: true, enumerable: true, get() { const v = o[k](); Object.defineProperty(d, k, { value: v, writable: true, configurable: true, enumerable: true }); return v; } }); return d; };
export async function buildWorld(L, g, Q) {
  const G = new T.Group(), roof = new T.Group(), rnd = mulberry(L.id * 77), st = L.style; const [lw, ld] = L.lot; const zF = ld / 2;
  // dos pisos: el de arriba se arma en coordenadas de la grilla dentro de U, que lo trae a su lugar
  const D = g.off, U = new T.Group(), uq = new Quads(), LR = L.rooms.filter(r => !r.up), LO = L.ops.filter(o => !o.up && o.t !== 'pipe' && o.t !== 'stair'), ST = L.ops.filter(o => o.t === 'stair'); U.position.set(-D, FH, 0); if (D) G.add(U);
  const X0 = Math.min(...LR.map(r => r.x)), X1 = Math.max(...LR.map(r => r.x + r.w)), Z0 = Math.min(...LR.map(r => r.z)), Z1 = Math.max(...LR.map(r => r.z + r.d)); const UR = D ? L.up.rooms : LR, A0 = Math.min(...UR.map(r => r.x)), A1 = Math.max(...UR.map(r => r.x + r.w)), B0 = Math.min(...UR.map(r => r.z)), B1 = Math.max(...UR.map(r => r.z + r.d));
  const mats = vago({ ext: () => pbr(st.wall, { color: st.tint }), int: () => pbr('stucco', { color: '#f0e6d4' }), bano: () => azulejo(), base: () => std('#f4f0e8', .5), cut: () => std('#1a1c20', .9), rev: () => pbr('plaster', { color: '#ddd3c2' }), trim: () => std(st.trim, .5), clad: () => pbr('clad', { color: '#c79f78' }), path: () => pbr('path'), walk: () => pbr('sidewalk'), grass: () => pbr('grass', { color: '#9fb07a' }), grass2: () => pbr('grass', { color: '#7f9560' }), road: () => pbr('asphalt', { color: '#8a8c90' }), curb: () => pbr('conc', { color: '#b8b8b4' }), roof: () => st.roof === 'teja' ? pbr('roof') : st.roof === 'grey' ? pbr('roofg') : pbr('conc', { color: '#8d9094' }), ceil: () => std('#e9e4da', .95), fas: () => std(st.trim, .6), line: () => std('#c9c9c0', .8), brick: () => pbr('brick'), conc: () => pbr('conc', { color: '#c9c9c6' }), stone: () => pbr('stone'), white: () => pbr('stucco', { color: '#e6dfd0' }), step: () => pbr('wood', { color: '#b98a60', roughness: .6 }), terr: () => pbr('tiles', { color: '#c9b8a2' }), iron: () => std('#1a1c20', .45, .7) });
  for (const r of L.rooms) mats['f_' + r.f] ||= pbr(r.f, r.f === 'marble' ? { roughness: .42, color: '#efe9dd' } : r.f === 'wood' || r.f === 'herring' ? { roughness: .7 } : {});
  const q0 = new Quads(), q = q0, rq = new Quads();
  // ---- paredes
  const wallRun = (o, a0, a1, c, ra, rb, extA, extB) => {
    const q = (o === 'h' ? a0 : c) > g.lim ? uq : q0; const ext = ra < 0 || rb < 0, t = (ext ? .22 : .12) / 2; if (ext) { if (extA) a0 -= t; if (extB) a1 += t; }
    const m = i => i < 0 ? (st.clad && L.rooms[ra < 0 ? rb : ra].n === 'Hall' ? 'clad' : 'ext') : /^Baño/.test(L.rooms[i].n) ? 'bano' : 'int'; const lo = m(ra), hi = m(rb);
    const box = (u0, y0, u1, y1, ends = true) => { if (u1 - u0 < .005) return; if (o === 'h') q.box(u0, y0, c - t, u1, y1, c + t, { pz: hi, nz: lo, px: ends && 'rev', nx: ends && 'rev', py: y1 >= H ? 'cut' : 'rev', ny: y0 > 0 && 'rev' }); else q.box(c - t, y0, u0, c + t, y1, u1, { px: hi, nx: lo, pz: ends && 'rev', nz: ends && 'rev', py: y1 >= H ? 'cut' : 'rev', ny: y0 > 0 && 'rev' }); if (y0 === 0) for (const [r, s] of [[ra, -1], [rb, 1]]) if (r >= 0) { const p = c + s * t, z0 = Math.min(p, p + s * .014), z1 = Math.max(p, p + s * .014); if (o === 'h') q.box(u0, .02, z0, u1, .11, z1, { [s > 0 ? 'pz' : 'nz']: 'base', py: 'base' }); else q.box(z0, .02, u0, z1, .11, u1, { [s > 0 ? 'px' : 'nx']: 'base', py: 'base' }); } };
    const os = g.ops.filter(p => !['sky', 'pipe', 'stair'].includes(p.t) && p.o === o && Math.abs((o === 'h' ? p.z : p.x) - c) < .05 && (o === 'h' ? p.x : p.z) > a0 && (o === 'h' ? p.x : p.z) < a1).sort((p, r) => (o === 'h' ? p.x - r.x : p.z - r.z));
    let u = a0; for (const p of os) { const m = o === 'h' ? p.x : p.z, [y0, y1] = OPY[p.t]; box(u, 0, m - p.w / 2, H); if (y0 > .05) box(m - p.w / 2, 0, m + p.w / 2, y0, false); box(m - p.w / 2, y1, m + p.w / 2, H, false); u = m + p.w / 2; } box(u, 0, a1, H);
  };
  const scan = (o) => {
    const N = o === 'h' ? g.nz : g.nx, M = o === 'h' ? g.nx : g.nz; for (let i = 1; i < N; i++) {
      const at = j => { const a = o === 'h' ? g.room[(i - 1) * g.nx + j] : g.room[j * g.nx + i - 1], b = o === 'h' ? g.room[i * g.nx + j] : g.room[j * g.nx + i]; return a === b ? null : [a, b]; };
      let s = -1, k = null; for (let j = 0; j <= M; j++) { const v = j < M ? at(j) : null; if (k && (!v || v[0] !== k[0] || v[1] !== k[1])) { const off = o === 'h' ? g.ox : g.oz; wallRun(o, off + s * .5, off + j * .5, (o === 'h' ? g.oz : g.ox) + i * .5, k[0], k[1], o === 'h' && !at(s - 1), o === 'h' && !v); k = null; } if (v && !k) { k = v; s = j; } }
    }
  }; scan('h'); scan('v');
  for (const r of LR) q.box(r.x, -.02, r.z, r.x + r.w, .02, r.z + r.d, { py: 'f_' + r.f });
  if (D) {
    const cutR = (r, h) => { const o = []; const x0 = Math.max(r[0], h[0]), z0 = Math.max(r[1], h[1]), x1 = Math.min(r[2], h[2]), z1 = Math.min(r[3], h[3]); if (x0 >= x1 || z0 >= z1) return [r]; if (r[1] < z0) o.push([r[0], r[1], r[2], z0]); if (z1 < r[3]) o.push([r[0], z1, r[2], r[3]]); if (r[0] < x0) o.push([r[0], z0, x0, z1]); if (x1 < r[2]) o.push([x1, z0, r[2], z1]); return o; };
    const slab = (r, k) => { let l = [r]; for (const h of ST) l = l.flatMap(q => cutR(q, [h.rx0, h.rz0, h.rx0 + h.w, h.rz0 + h.d])); for (const [a, b, c, d] of l) uq.box(a + D, -.2, b, c + D, k === 'terr' ? .012 : .02, d, { py: k, ny: 'ceil', px: 'fas', nx: 'fas', pz: 'fas', nz: 'fas' }); };
    for (const r of L.up.rooms) slab([r.x, r.z, r.x + r.w, r.z + r.d], 'f_' + r.f); for (const [x, z, w, d] of L.ter) slab([x, z, x + w, z + d], 'terr');
    // baranda de la terraza: un cordón, barrotes y pasamanos
    const rail = (o, a, b, c, base) => { const B = (u0, y0, u1, y1, t, m) => o === 'h' ? uq.box(u0, y0, c - t, u1, y1, c + t, m) : uq.box(c - t, y0, u0, c + t, y1, u1, m); if (base) B(a, -.2, b, .14, .07, 'fas'); B(a, .86, b, .91, .028, 'iron'); const n = Math.max(1, Math.round((b - a) / .16)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; B(u - .009, .02, u + .009, .87, .009, 'iron'); } };
    for (const o of ['h', 'v']) { const N = o === 'h' ? g.nz : g.nx, M = o === 'h' ? g.nx : g.nz; for (let i = 1; i < N; i++) { let k = -1; for (let j = 0; j <= M; j++) { const c = o === 'h' ? i * g.nx + j : j * g.nx + i, b = o === 'h' ? c - g.nx : c - 1, on = j < M && (o === 'h' ? g.ox + j * .5 : g.ox + i * .5) > g.lim && g.ter[c] !== g.ter[b] && g.room[c] < 0 && g.room[b] < 0; if (on && k < 0) k = j; if (!on && k >= 0) { rail(o, (o === 'h' ? g.ox : g.oz) + k * .5, (o === 'h' ? g.ox : g.oz) + j * .5, (o === 'h' ? g.oz : g.ox) + i * .5, 1); k = -1; } } } }
    for (const h of ST) { const n = 15, lar = h.dir === 'e' || h.dir === 'w', T0 = lar ? h.w : h.d; for (let i = 0; i < n; i++) { const a = T0 * i / n, b = T0 * (i + 1) / n, y = FH * (i + 1) / n, f = h.dir === 'e' || h.dir === 's'; const u0 = f ? a : T0 - b, u1 = f ? b : T0 - a, P = { px: 'step', nx: 'step', pz: 'step', nz: 'step', py: 'step' }; if (lar) q.box(h.rx0 + u0, 0, h.rz0 + .04, h.rx0 + u1, y, h.rz0 + h.d - .04, P); else q.box(h.rx0 + .04, 0, h.rz0 + u0, h.rx0 + h.w - .04, y, h.rz0 + u1, P); }
      const x0 = h.rx0 + D, x1 = x0 + h.w, z0 = h.rz0, z1 = z0 + h.d, W = (x, z) => g.roomAt(x, z) >= 0; const E = { n: ['h', x0, x1, z0, W((x0 + x1) / 2, z0 - .3) && g.roomAt((x0 + x1) / 2, z0 - .3) === g.roomAt((x0 + x1) / 2, z0 + .3)], s: ['h', x0, x1, z1, g.roomAt((x0 + x1) / 2, z1 + .3) === g.roomAt((x0 + x1) / 2, z1 - .3)], w: ['v', z0, z1, x0, g.roomAt(x0 - .3, (z0 + z1) / 2) === g.roomAt(x0 + .3, (z0 + z1) / 2)], e: ['v', z0, z1, x1, g.roomAt(x1 + .3, (z0 + z1) / 2) === g.roomAt(x1 - .3, (z0 + z1) / 2)] }; for (const k in E) if (k !== h.dir && E[k][4]) rail(E[k][0], E[k][1], E[k][2], E[k][3]); }
  }
  // ---- aberturas
  const ops = g.ops.map(o => {
    const V = { o, grp: new T.Group() }; V.grp.position.set(o.x, 0, o.z); V.grp.rotation.y = o.o === 'v' ? Math.PI / 2 : 0; (o.up ? U : G).add(V.grp); if (o.t === 'arch' && o.hoja) puertaInterior(V.grp, o, mats); if (o.t === 'arch' || o.t === 'stair') return V;
    if (o.t === 'pipe') { const m = std(st.roof === 'flat' ? '#4b5057' : '#d8d3c6', .45, .2), x = o.nx * .19, z = o.nz * .19; V.grp.rotation.y = 0; V.grp.add(mesh(new T.CylinderGeometry(.055, .055, FH - .05, 14), m, x, FH / 2 + .02, z), mesh(new T.CylinderGeometry(.13, .06, .22, 14), m, x, FH - .02, z)); const el = mesh(new T.CylinderGeometry(.055, .055, .3, 12), m, x + o.nx * .1, .07, z + o.nz * .1); el.rotation.set(o.nz * 1.25, 0, -o.nx * 1.25); V.grp.add(el); for (const y of [.55, 1.45, 2.35]) V.grp.add(mesh(new T.CylinderGeometry(.072, .072, .05, 14), mats.iron, x, y, z)); V.top = 1.5; return V; }
    if (o.t === 'sky') { const f = mesh(new T.BoxGeometry(o.w + .16, .14, 1.16), mats.trim, 0, 0, 0), gl = mesh(new T.BoxGeometry(o.w, .1, 1), std('#9fc4d8', .05, .2, { transparent: true, opacity: .45 }), 0, .06, 0, false); V.sky = new T.Group(); V.sky.add(f, gl); V.glass = gl; if (o.drop) { V.sky.position.set(o.x + D, .1, o.z); U.add(V.sky); } else { V.sky.position.set(o.rx, H + (st.roof === 'flat' ? .32 : .5), o.z); roof.add(V.sky); } V.skyY = o.drop ? FH + .1 : (D ? FH : 0) + H + (st.roof === 'flat' ? .32 : .5); const ring = mesh(new T.RingGeometry(.42, .5, 4), new T.MeshBasicMaterial({ color: '#6fb6ff', transparent: true, opacity: .7 }), 0, 0, 0, false); ring.rotation.x = -Math.PI / 2; ring.rotation.z = Math.PI / 4; ring.position.y = .06; V.grp.add(ring); V.ring = ring; return V; }
    const [y0, y1] = OPY[o.t], w = o.w, h = y1 - y0, out = (o.o === 'h' ? o.nz : o.nx) || 1; V.out = out; const fr = new Quads(), t = .055; const F = (a, b, c, d, z = .05) => fr.box(a, b, -z, c, d, z, 'trim');
    F(-w / 2, y0, -w / 2 + t, y1); F(w / 2 - t, y0, w / 2, y1); F(-w / 2, y1 - t, w / 2, y1); if (o.t !== 'door') F(-w / 2, y0, w / 2, y0 + t);
    if (o.t === 'window') { for (let i = 1; i < Math.round(w / .8); i++) { const x = -w / 2 + w * i / Math.round(w / .8); F(x - .025, y0, x + .025, y1, .035); } fr.box(-w / 2 - .06, y0 - .05, out > 0 ? .08 : -.2, w / 2 + .06, y0, out > 0 ? .2 : -.08, 'rev'); }
    V.grp.add(fr.mesh(mats));
    const gm = new T.MeshStandardMaterial({ color: '#8fb0c4', roughness: .04, metalness: .1, transparent: true, opacity: .2, envMapIntensity: 1.2, depthWrite: false, side: T.DoubleSide });
    if (o.t === 'window') { V.glass = mesh(new T.PlaneGeometry(w - .1, h - .1), gm, 0, (y0 + y1) / 2, 0, false); V.grp.add(V.glass); const sh = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, s = new T.Shape(); const R = .5; const ex = Math.cos(a) * w * R * .96, ey = Math.sin(a) * h * R * .96, e2 = Math.cos(a + .6) * w * R * .96, f2 = Math.sin(a + .6) * h * R * .96; s.moveTo(ex, ey); s.lineTo(ex * .55, ey * .6); s.lineTo(e2, f2); sh.push(s); } V.shard = mesh(new T.ShapeGeometry(sh), gm, 0, (y0 + y1) / 2, 0, false); V.shard.visible = false; V.grp.add(V.shard); }
    if (o.t === 'sliding') { V.pan = [-1, 1].map(s => { const p = new T.Group(), pq = new Quads(); const pw = w / 2; pq.box(-pw / 2, y0, -.02, -pw / 2 + .05, y1, .02, 'trim'); pq.box(pw / 2 - .05, y0, -.02, pw / 2, y1, .02, 'trim'); pq.box(-pw / 2, y0, -.02, pw / 2, y0 + .07, .02, 'trim'); p.add(pq.mesh(mats), mesh(new T.PlaneGeometry(pw - .1, h - .1), gm, 0, (y0 + y1) / 2, 0, false)); p.position.set(s * pw / 2, 0, s * .03); V.grp.add(p); return p; }); }
    if (o.t === 'door') { const leaf = new T.Group(), dm = pbr('door', { color: o.sty === 'back' ? '#cfd6da' : '#c08a5a', roughness: .8 }); const p = mesh(new T.BoxGeometry(w - .1, h - .05, .05), dm, (w - .1) / 2, h / 2 - .02, 0); const uv = p.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); leaf.add(p); for (const y of [.55, 1.4]) leaf.add(mesh(new T.BoxGeometry((w - .1) * .68, .62, .065), dm, (w - .1) / 2, y, 0)); for (const s of [-1, 1]) leaf.add(mesh(new T.BoxGeometry(.13, .03, .035), std('#c9b06a', .3, .9), w - .24, 1.02, s * .05, false)); leaf.position.x = -w / 2 + .05; V.leaf = bake(leaf); V.grp.add(leaf); if (o.ext) { fr.g = {}; } }
    V.y = (y0 + y1) / 2; return V;
  });
  // ---- techo
  const e = .55; rq.box(A0, H - .02, B0, A1, H, B1, { ny: 'ceil' });
  if (st.roof === 'flat') { rq.box(A0 - .35, H, B0 - .35, A1 + .35, H + .24, B1 + .35, { px: 'fas', nx: 'fas', pz: 'fas', nz: 'fas', py: 'roof', ny: 'ceil' }); rq.box(A0 + 1, H + .24, B0 + 1, A0 + (A1 - A0) * .45, H + 1.05, B0 + (B1 - B0) * .45, { px: 'ext', nx: 'ext', pz: 'ext', nz: 'ext', py: 'roof' }); }
  else { hip(rq, 'roof', A0 - e, B0 - e, A1 + e, B1 + e, H + .06, st.roof === 'grey' ? .62 : .46, 'fas'); rq.box(A0 - e, H, B0 - e, A1 + e, H + .05, B1 + e, { ny: 'ceil' }); const cx = A0 + (A1 - A0) * .28; rq.box(cx, H, B0 + 1.2, cx + .6, H + 2.1, B0 + 1.8, { px: 'brick', nx: 'brick', pz: 'brick', nz: 'brick', py: 'cut' }); }
  roof.add(rq.mesh(mats)); { const tk = new T.Group(); tk.add(mesh(new T.CylinderGeometry(.55, .5, 1, 24), std('#6d7f8c', .6), 0, .5, 0), mesh(new T.CylinderGeometry(.2, .55, .2, 24), std('#5e6f7b', .6), 0, 1.1, 0)); tk.position.set(A1 - 1.6, H + (st.roof === 'flat' ? .24 : .55), B0 + 1.6); if (st.roof === 'flat') roof.add(tk); } roof.position.y = D ? FH : 0; G.add(roof);
  // ---- terreno
  const c = .9; { const P = { py: 'path', px: 'path', nx: 'path', pz: 'path', nz: 'path' }; q.box(X0 - c, 0, Z1, X1 + c, .035, Z1 + c, P); q.box(X0 - c, 0, Z0 - c, X1 + c, .035, Z0, P); q.box(X0 - c, 0, Z0, X0, .035, Z1, P); q.box(X1, 0, Z0, X1 + c, .035, Z1, P); } const fd = LO.find(o => o.t === 'door' && o.sty !== 'back' && Math.abs(o.z - Z1) < .1) || { x: 0 }; q.box(fd.x - .7, 0, Z1, fd.x + .7, .03, zF, { py: 'path', px: 'path', nx: 'path' }); const gx = Math.min(lw / 2 - 1.7, X1 + 1.6); if (lw > 14) q.box(gx - 1.4, 0, Z1 - 1, gx + 1.4, .028, zF, { py: 'walk', px: 'walk', nx: 'walk', nz: 'walk' });
  const FX = 90, sw = 2.7, rw = 7.2; q.box(-lw / 2, -.05, -ld / 2, lw / 2, 0, zF, { py: 'grass' }); q.box(-110, -.06, -120, 110, -.012, zF, { py: 'grass2' }); q.box(-FX, -.2, zF, FX, .012, zF + sw, { py: 'walk' }); q.box(-FX, -.2, zF + sw, FX, .02, zF + sw + .2, { py: 'curb', pz: 'curb' }); q.box(-FX, -.2, zF + sw + .2, FX, -.13, zF + sw + rw, { py: 'road' }); q.box(-FX, -.2, zF + sw + rw, FX, .02, zF + sw + rw + 2.6, { py: 'walk', nz: 'curb' }); q.box(-110, -.2, zF + sw + rw + 2.6, 110, .01, zF + 110, { py: 'grass2' }); for (let x = -FX; x < FX; x += 5) q.box(x, -.13, zF + sw + rw / 2 - .06, x + 2.4, -.125, zF + sw + rw / 2 + .06, { py: 'line' });
  // ---- cerco
  const fence = new Quads(), bars = []; let gateH = 0; const CH = { medianera: 1.9, reja: 1.8, cerco: 1.3, muro: 2.4 }[L.fence]; const gap = [fd.x - .8, fd.x + .8];
  if (L.fence === 'medianera' || L.fence === 'muro') { const m = L.fence === 'muro' ? (st.wall === 'stone' ? 'stone' : 'conc') : 'white', t = .09; const M = { px: m, nx: m, pz: m, nz: m, py: 'curb' }; fence.box(-lw / 2 - t, 0, -ld / 2, -lw / 2 + t, CH, zF, M); fence.box(lw / 2 - t, 0, -ld / 2, lw / 2 + t, CH, zF, M); fence.box(-lw / 2 - t, 0, -ld / 2 - t, lw / 2 + t, CH, -ld / 2 + t, M); if (L.fence === 'muro') { fence.box(-lw / 2, 0, zF - t, gap[0], CH, zF + t, M); fence.box(gap[1], 0, zF - t, gx - 1.5, CH, zF + t, M); fence.box(gx + 1.5, 0, zF - t, lw / 2, CH, zF + t, M); gateH = 2.1; bars.push([gx - 1.5, gx + 1.5, 2.1]); } else { fence.box(-lw / 2, 0, zF - .09, gap[0], .55, zF + .09, M); if (lw > 14) { fence.box(gap[1], 0, zF - .09, gx - 1.4, .55, zF + .09, M); fence.box(gx + 1.4, 0, zF - .09, lw / 2, .55, zF + .09, M); } else fence.box(gap[1], 0, zF - .09, lw / 2, .55, zF + .09, M); } }
  if (L.fence === 'reja') { gateH = 1.7; bars.push([-lw / 2, gap[0], 1.7], [gap[1], lw / 2, 1.7]); }
  const F = fence.mesh(mats); G.add(F);
  const ironM = std('#15171a', .45, .7); const barGeo = new T.CylinderGeometry(.013, .013, 1, 6); barGeo.translate(0, .5, 0); const barsOf = (list, side) => { const P = []; for (const [a, b, h] of list) { for (let x = a + .06; x < b; x += .13) P.push([x, zF, h + .06, 0]); for (const y of [.15, h * .55, h - .08]) P.push([a, zF, b - a, 1, y]); } if (side) for (const [a, b, z, s] of side) { for (let u = a; u < b; u += .16) P.push(s ? [z, u, 1.76, 0] : [u, z, 1.76, 0]); for (const y of [.15, 1.6]) P.push(s ? [z, a, b - a, 2, y] : [a, z, b - a, 1, y]); } const I = new T.InstancedMesh(barGeo, ironM, P.length), m = new T.Matrix4(), qx = new T.Quaternion().setFromEuler(new T.Euler(0, 0, -Math.PI / 2)), qz = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0)), q0 = new T.Quaternion(); P.forEach((p, i) => { if (!p[3]) m.compose(new T.Vector3(p[0], 0, p[1]), q0, new T.Vector3(1, p[2], 1)); else m.compose(new T.Vector3(p[0], p[4], p[1]), p[3] === 1 ? qx : qz, new T.Vector3(1.3, p[2], 1.3)); I.setMatrixAt(i, m); }); I.castShadow = true; I.receiveShadow = true; I.frustumCulled = false; return I; };
  if (bars.length) G.add(barsOf(bars, L.fence === 'reja' ? [[-ld / 2, zF, -lw / 2, 1], [-ld / 2, zF, lw / 2, 1], [-lw / 2, lw / 2, -ld / 2, 0]] : null));
  const porton = barsOf([[-lw / 2 + .1, gap[0], 1.9], [gap[1], lw / 2 - .1, 1.9]]); porton.visible = false; G.add(porton); const gate = new T.Group(); { const b = barsOf([[gap[0] + .03, gap[1] - .03, gateH || 1.9]]); b.position.set(-gap[0], 0, -zF); gate.add(b); gate.position.set(gap[0], 0, zF); gate.visible = !!gateH; G.add(gate); }
  // ---- vegetación
  const bush = (await glb('m/bush')).scene, tree = (await glb('m/tree')).scene, brotes = []; const plant = (src, x, z, s, r, tint, y = 0) => { const o = new T.Object3D(); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; o.updateMatrix(); brotes.push({ src, m: o.matrix, tint }); };
  const wind = { value: 0 }; function sway(m) { m.onBeforeCompile = s => { s.uniforms.uT = wind; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uT*1.3 + position.y*.13 + position.x*.1)*.35; transformed.z += cos(uT*1.1 + position.x*.12)*.3;'); }; m.customProgramCacheKey = () => 'sway'; }
  if (L.fence === 'cerco') { const hm = new Quads(); for (const [a, b, c1, d] of [[-lw / 2 - .3, -ld / 2, -lw / 2 + .3, zF], [lw / 2 - .3, -ld / 2, lw / 2 + .3, zF], [-lw / 2, -ld / 2 - .3, lw / 2, -ld / 2 + .3], [-lw / 2, zF - .3, gap[0] - .3, zF + .1], [gap[1] + .3, zF - .3, gx - 1.6, zF + .1]]) hm.box(a, 0, b, c1, c1 - a > 1 && b > 0 ? .7 : 1.25, d, 'hedge'); mats.hedge = pbr('grass', { color: '#5f7a45' }); G.add(hm.mesh(mats)); const hb = []; bush.traverse(m => m.isMesh && m.material.name === 'leaf' && hb.push(m)); if (hb[0]) { const lm = hb[0].material.clone(); lm.color.set('#7f9a5a'); lm.alphaTest = .4; const P = []; for (let z = -ld / 2; z < zF; z += .75) P.push([-lw / 2, z, 1], [lw / 2, z, 1]); for (let x = -lw / 2; x < lw / 2; x += .75) { P.push([x, -ld / 2, 1]); if (x > gap[1] + .4 && x < gx - 1.8 || x < gap[0] - .5) P.push([x, zF - .1, .6]); } hb[0].updateWorldMatrix(true, false); const I = new T.InstancedMesh(hb[0].geometry, lm, P.length), m = new T.Matrix4(); P.forEach((p, i) => { m.compose(new T.Vector3(p[0], p[2] < 1 ? 0 : .15, p[1]), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), rnd() * 6), new T.Vector3(1, 1, 1).multiplyScalar(.045 * (p[2] < 1 ? .6 : 1))); m.multiply(hb[0].matrixWorld); I.setMatrixAt(i, m); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; G.add(I); } }
  const green = ['#8fa668', '#a3b070', '#7d9a5c'];
  plant(tree, -lw / 2 - 2.2, -ld / 2 + 2, .085, rnd() * 6, green[0]); plant(tree, lw / 2 + 6.4, zF + 1.6, .072, rnd() * 6, L.id % 2 ? '#b48ae0' : '#e39ac4'); plant(tree, -lw / 2 - 3.4, zF + 2, .07, rnd() * 6, green[1]); if (lw > 20) plant(tree, lw / 2 - 2.2, -ld / 2 + 2.4, .08, 2, green[2]); plant(tree, 9 + lw / 2, -ld / 2 - 3, .1, 1, green[0]);
  const bs = []; for (const o of LO) if (o.t === 'window' && o.o === 'h' && Math.abs(o.z - Z1) < .1) for (const s of [-1, 1]) bs.push([o.x + s * (o.w / 2 + .35), Z1 + 1.25]); for (const [x, z] of bs.slice(0, 6)) if (Math.abs(x - fd.x) > 1.2) plant(bush, x, z, .026 + rnd() * .01, rnd() * 6, green[Math.floor(rnd() * 3)]); plant(bush, -lw / 2 + 1, -ld / 2 + 1.1, .05, 1, green[1]); plant(bush, lw / 2 - 1.2, -ld / 2 + 1.2, .05, 2, green[2]);
  arboleda(G, brotes, sway, src => src !== bush || Q.inner > 2);
  // pasto
  { const n = Math.min(Q.grass, Math.round(lw * ld * 110)); const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-.012, 0, 0, .012, 0, 0, -.007, .5, .02, .007, .5, .02, 0, 1, .09], 3)); bg.setAttribute('normal', new T.Float32BufferAttribute([0, 1, .3, 0, 1, .3, 0, 1, .3, 0, 1, .3, 0, 1, .3], 3)); bg.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); const gm = new T.MeshLambertMaterial({ color: '#c3de99', side: T.DoubleSide }); gm.onBeforeCompile = s => { s.uniforms.uT = wind; s.vertexShader = 'uniform float uT;varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH=position.y; vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.); transformed.x += position.y*position.y*sin(uT*1.6+wp.x*.8+wp.z*.6)*.25;'); s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=.76+vH*.48;'); }; const I = new T.InstancedMesh(bg, gm, n), m = new T.Matrix4(), v = new T.Vector3(), s = new T.Vector3(), qq = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color(); let k = 0; for (let t = 0; t < n * 3 && k < n; t++) { const x = (rnd() - .5) * lw, z = (rnd() - .5) * ld; if (x > X0 - .95 && x < X1 + .95 && z > Z0 - .95 && z < Z1 + .95) continue; if (z > Z1 - 1.1 && (Math.abs(x - fd.x) < .74 || (lw > 14 && Math.abs(x - gx) < 1.44))) continue; const h = .035 + rnd() * .075; m.compose(v.set(x, 0, z), qq.setFromAxisAngle(up, rnd() * 6.28), s.set(1, h, 1)); I.setMatrixAt(k, m); I.setColorAt(k, col.setHSL(.24 + rnd() * .06, .28 + rnd() * .2, .42 + rnd() * .25)); k++; } I.count = k; I.receiveShadow = true; I.frustumCulled = false; G.add(I); }
  // ---- barrio
  const nq = new Quads(); vago({ n1: () => pbr('stucco', { color: '#b9a58a' }), n2: () => pbr('plaster', { color: '#9fa8a6' }), n3: () => pbr('brick'), nr: () => pbr('roof'), ng: () => pbr('roofg') }, mats); mats.wl = new T.MeshStandardMaterial({ color: '#30261a', emissive: '#ffb868', emissiveIntensity: 1.5, roughness: .3 }); mats.wd = std('#1c232b', .08, .5, { envMapIntensity: 1.6 }); mats.dr = std('#4a3322', .6);
  const nb = (x, z, w, d, face) => { const m = 'n' + (1 + Math.floor(rnd() * 3)), h = 2.9 + (rnd() < .3 ? 2.6 : 0); nq.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, { px: m, nx: m, pz: m, nz: m }); hip(nq, rnd() < .6 ? 'nr' : 'ng', x - w / 2 - .5, z - d / 2 - .5, x + w / 2 + .5, z + d / 2 + .5, h, .45, 'fas'); for (let fy = 0; fy < h - 2; fy += 2.7) for (let u = -w / 2 + 1.2; u < w / 2 - .8; u += 2.4) { const lit = rnd() < .28 ? 'wl' : 'wd', zz = z + face * (d / 2 + .02); nq.box(x + u - .65, fy + .95, zz - .03, x + u + .65, fy + 2.1, zz + .03, lit); nq.box(x + u - .72, fy + .88, zz - .02, x + u + .72, fy + 2.17, zz + .02, 'line'); } nq.box(x - .5, 0, z + face * (d / 2) - .05, x + .5, 2.1, z + face * (d / 2) + .05, 'dr'); };
  const nx = lw / 2 + 3.6; nb(-nx - 5, zF - 9.5, 10, 11, 1); nb(nx + 5, zF - 10, 10, 11, 1); nb(-nx - 17, zF - 9, 10, 10, 1); nb(nx + 17, zF - 9, 10, 10, 1); for (let x = -34; x <= 34; x += 13.5) { nb(x + rnd() * 2, zF + sw + rw + 9, 10, 8, -1); if (Math.abs(x) < 30) nb(x, -ld / 2 - 9, 10, 8, 1); } G.add(nq.mesh(mats));
  for (const [x, col, dir] of [[-lw / 2 - 9, '#7d1f1f', 1], [lw / 2 + 11, '#c9ced4', -1]]) { const k = car(col); k.position.set(x, -.13, zF + sw + rw - 1.2); k.rotation.y = dir > 0 ? 0 : Math.PI; k.updateMatrix(); G.add(bake(k)); }
  // poste, cables y alumbrado
  const lamps = []; const pm = std('#6b6e72', .55, .5); for (const [x, sh] of Q.inner > 2 ? [[-lw / 2 + .6, 1], [lw / 2 + 12, 0]] : [[-lw / 2 + .6, 1]]) { const p = new T.Group(); p.add(mesh(new T.CylinderGeometry(.06, .1, 6.2, 10), pm, 0, 3.1, 0)); const arm = mesh(new T.CylinderGeometry(.04, .04, 1.7, 8), pm, 0, 6.2, .75); arm.rotation.x = Math.PI / 2 - .12; p.add(arm); const head = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffc27a', emissiveIntensity: 0 }); p.add(mesh(new T.BoxGeometry(.24, .1, .55), pm, 0, 6.34, 1.6), mesh(new T.BoxGeometry(.18, .03, .45), head, 0, 6.28, 1.6, false)); p.position.set(x, 0, zF + sw - .35); p.rotation.y = 0; const l = new T.SpotLight('#ffbe80', 0, 24, 1.15, .85, 1.7); l.position.set(0, 6.2, 1.6); l.target.position.set(0, 0, -1.2); p.add(l, l.target); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .03; l.shadow.camera.near = .5; } const cone = new T.Mesh(new T.CylinderGeometry(.12, 3.6, 6.1, 28, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k;varying float h;varying vec3 n,v;void main(){float f=pow(abs(dot(n,v)),2.);gl_FragColor=vec4(vec3(1.,.66,.33)*k*f*h*h*.09,1.);}' })); cone.position.set(0, 3.15, 1.6); p.add(cone); G.add(p); lamps.push({ l, head, cone }); }
  { const w = std('#0c0c0d', .8); const poles = [-30, -lw / 2 - 5.2, lw / 2 + 5.2, 30], z = zF + sw + rw + .5; for (const x of poles) { G.add(mesh(new T.CylinderGeometry(.11, .15, 7.6, 10), pbr('door', { color: '#7a6a58' }), x, 3.8, z)); G.add(mesh(new T.BoxGeometry(1.5, .09, .09), w, x, 7.1, z)); } for (let i = 0; i < poles.length - 1; i++) for (const o of [-.6, 0, .6]) { const a = new T.Vector3(poles[i] + o * .1, 7.15, z + o), b = new T.Vector3(poles[i + 1] + o * .1, 7.15, z + o), m = a.clone().lerp(b, .5); m.y -= .55; G.add(mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 14, .012, 4), w, 0, 0, 0, false)); } const a = new T.Vector3(lw / 2 + 5.2, 7.1, z), b = new T.Vector3(X1 - .5, H + .3, Z1 + .2), m = a.clone().lerp(b, .5); m.y -= .4; const dc = mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, m, b), 16, .012, 4), w, 0, 0, 0, false); G.add(dc); }
  // medidor en el pilar
  const meter = new T.Group(); { const [mx, mz] = g.L ? [-lw / 2 + 1.2, zF - .12] : [0, 0]; meter.add(mesh(new T.BoxGeometry(.62, 1.7, .3), mats.brick, 0, .85, 0), mesh(new T.BoxGeometry(.7, .08, .38), mats.curb, 0, 1.73, 0)); const pb = await prop('power_box_01', .02, 1.25, -.17, Math.PI, .85); meter.add(pb); const led = new T.MeshStandardMaterial({ color: '#111', emissive: '#30ff70', emissiveIntensity: 3 }); meter.add(mesh(new T.SphereGeometry(.018, 8, 8), led, .2, 1.52, -.17, false)); meter.led = led; meter.position.set(mx, 0, mz); G.add(meter); const cab = mesh(new T.BoxGeometry(.56, .66, .1), std('#5d666e', .4, .8), 0, 1.25, -.3); cab.visible = false; meter.add(cab); meter.cab = cab; }
  G.add(mesh(new T.BoxGeometry(.5, .5, .02), new T.MeshStandardMaterial({ map: textTex([[String(1000 + L.id * 137), 150]], { w: 256, h: 256, bg: '#14407a', fg: '#fff' }), roughness: .4 }), Math.max(X0 + .5, fd.x - 1.1), 1.75, Z1 + .125, false)); G.children.at(-1).scale.setScalar(.6);
  { const z = .3, t = .135, P = { px: 'zoc', nx: 'zoc', pz: 'zoc', nz: 'zoc', py: 'zoc' }; mats.zoc = pbr('stone', { color: '#8d8478' }); const cutz = LO.filter(o => o.o === 'h' && Math.abs(o.z - Z1) < .1 && (o.t === 'door' || o.t === 'sliding')).map(o => [o.x - o.w / 2, o.x + o.w / 2]).sort((a, b) => a[0] - b[0]); let u = X0 - t; for (const [a, b] of [...cutz, [X1 + t, 0]]) { q.box(u, 0, Z1, a, z, Z1 + t, P); u = b; } const cb = LO.filter(o => o.o === 'h' && Math.abs(o.z - Z0) < .1 && (o.t === 'door' || o.t === 'sliding')).map(o => [o.x - o.w / 2, o.x + o.w / 2]).sort((a, b) => a[0] - b[0]); u = X0 - t; for (const [a, b] of [...cb, [X1 + t, 0]]) { q.box(u, 0, Z0 - t, a, z, Z0, P); u = b; } q.box(X0 - t, 0, Z0, X0, z, Z1, P); q.box(X1, 0, Z0, X1 + t, z, Z1, P); }
  const porch = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffd49a', emissiveIntensity: 0 }); { const p = await prop('industrial_wall_lamp', fd.x + .95, 1.95, Z1 + .11, 0, .62); G.add(p); G.add(mesh(new T.SphereGeometry(.05, 10, 8), porch, fd.x + .95, 1.95, Z1 + .17, false)); }
  frente(G, L.id, fd.x, Z1, X0, X1, wind);
  q.b('int'); const house = q.mesh(mats); G.add(house); if (D) U.add(uq.mesh(mats));
  // ---- muebles
  const hechos = new Map(), add = async f => { const o = f.m === 'television_flat' ? flatTV() : OBJ[f.m] ? objeto(f.m, hechos) : KIT[f.m] ? kitchen(f.m, L.style) : await prop(f.m, 0, 0, 0, 0, 1); const w = new T.Group(); w.add(o); w.position.set(g.rx(f.x), (f.y || 0) + (f.up ? FH : 0) + (f.x > X0 && f.x < X1 && f.z > Z0 && f.z < Z1 || f.up ? .02 : .03), f.z); w.rotation.y = f.r || 0; o.scale.multiplyScalar(f.s || 1); G.add(w); w.userData.pa = !!f.up; return w; };
  const lootV = await Promise.all(L.loot.map(add)); const fv = lotes(G, await Promise.all(L.furn.map(add))); for (const o of LO.filter(o => o.o === 'v' && o.ext !== false && o.t === 'window').slice(0, 1)) { const s = o.x < 0 ? -1 : 1; await prop('exterior_aircon_unit', o.x + s * .28, 1.1, o.z + 1.5, s * Math.PI / 2).then(p => { p.children[0].position.x = .49; G.add(p); }); }
  G.add(...await Promise.all([prop('metal_trash_can', lw / 2 - .8, 0, zF + .9, .5), prop('utility_box_01', -lw / 2 - 5.5, 0, zF + .4, 0)]));
  // luces interiores con sombra propia
  const inner = []; for (const i of L.lit.slice(0, Q.inner)) { const r = L.rooms[i], l = new T.PointLight('#ffb870', 0, 13, 1.7); l.position.set(g.rx(r.x + r.w / 2), 2.25 + (r.up ? FH : 0), r.z + r.d / 2); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.004; l.shadow.normalBias = .04; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; G.add(l); const bulb = new T.MeshStandardMaterial({ color: '#fff', emissive: '#ffcf96', emissiveIntensity: 4 }); const b = mesh(new T.SphereGeometry(.14, 16, 12), bulb, l.position.x, l.position.y + .25, l.position.z, false); G.add(b); if (!D) roof.add(mesh(new T.CylinderGeometry(.006, .006, .3, 5), mats.cut, l.position.x, 2.72, l.position.z, false)); inner.push({ l, bulb, b, r, up: !!r.up }); }
  for (const V of ops) for (const o of [V.leaf, V.glass, V.shard, V.sky, V.ring, ...(V.pan || [])]) if (o) o.userData.mueve = 1; for (const o of [...fv, ...lootV, gate, porton, meter, ...lamps.flatMap(l => [l.head, l.cone]), ...inner.map(l => l.b)]) if (o.userData) o.userData.mueve = 1;
  unirFijas(G, [G, ...(D ? [U] : []), roof]);
  return { quietos: [...fv, ...lootV], U: D ? U : null, upF: D ? fv.filter(o => o.userData.pa) : [], RB: { X0: A0, X1: A1, Z0: B0, Z1: B1, y: D ? FH : 0 }, G, roof, ops, porch, lootV, lamps, inner, meter, porton, gate, hasGate: !!gateH, gap, mats, wind, bounds: { X0, X1, Z0, Z1, lw, ld, zF, fd, gx, H }, FH: CH, dispose() { soltarTexturas(); G.traverse(o => { if (!o.userData.keep) o.geometry?.dispose?.();
    if (o.isLight || o.isInstancedMesh) o.dispose?.();
    if (o.material?.map?.isCanvasTexture) o.material.map.dispose();
    o.material?.dispose?.(); }); } };
}
// Azulejo blanco de 15 cm con una guarda celeste a la altura de la mano. Las UV vienen en metros.
function azulejo() {
  const n = 8, k = 64, t = textTex([], { w: n * k, h: n * k, bg: '#b9c3c6', draw(g) { const r = mulberry(5); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 236 + Math.floor(r() * 14); g.fillStyle = y === 1 ? (x % 2 ? '#8fc3d6' : '#6fb0c8') : `rgb(${v - 4},${v},${v + 1})`; g.fillRect(x * k + 2, y * k + 2, k - 4, k - 4); } } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / (n * .15), 1 / (n * .15)); return new T.MeshStandardMaterial({ map: t, roughness: .22 });
}
// Puerta de paso, siempre abierta contra la pared: marco completo y hoja. `hoja` dice hacia qué lado abre.
function puertaInterior(G, o, mats) {
  const w = o.w, y = 2.3, q = new Quads(), m = pbr('door', { color: '#d8c9ae', roughness: .75 });
  q.box(-w / 2, 0, -.075, -w / 2 + .05, y, .075, 'trim'); q.box(w / 2 - .05, 0, -.075, w / 2, y, .075, 'trim'); q.box(-w / 2, y - .05, -.075, w / 2, y, .075, 'trim'); G.add(q.mesh(mats));
  const h = new T.Group(), a = w - .12, p = mesh(new T.BoxGeometry(a, y - .08, .04), m, a / 2, (y - .08) / 2 + .015, 0), uv = p.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * a, uv.getY(i) * y);
  h.add(p); for (const s of [-1, 1]) h.add(mesh(new T.BoxGeometry(.11, .025, .03), std('#c9b06a', .3, .9), a - .1, 1.02, s * .04, false)); h.position.set(w / 2 - .05, 0, o.hoja * .08); h.rotation.y = o.hoja * -.18; G.add(h);
}
// Los muebles no se mueven: cada malla repetida se dibuja en un lote por piso, y las sueltas con igual material se unen.
function lotes(G, L) {
  G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), out = [];
  for (const pa of [false, true]) {
    const by = new Map(), piso = new T.Group(); piso.userData.pa = pa;
    for (const w of L) if (w.userData.pa === pa) { w.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.visible) return; const k = [o.geometry.uuid, o.material.uuid, o.castShadow].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }); }
    for (const l of by.values()) { if (l.length < 2) continue; const I = new T.InstancedMesh(l[0].geometry, l[0].material, l.length); l.forEach((o, i) => I.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))); I.castShadow = l[0].castShadow; I.receiveShadow = l[0].receiveShadow; I.computeBoundingSphere(); l.forEach(o => o.removeFromParent()); piso.add(I); }
    const solos = new T.Group(); for (const w of L) if (w.userData.pa === pa) { solos.add(w); } bake(solos); piso.add(solos); G.add(piso); out.push(piso);
  } return out;
}
// Árboles y arbustos: un lote por modelo, cada uno con su color.
function arboleda(G, l, sway, sombra) {
  for (const src of new Set(l.map(b => b.src))) { const b = l.filter(q => q.src === src); src.updateMatrixWorld(true); src.traverse(o => {
    if (!o.isMesh) return; let m = o.material; const hoja = m.name === 'leaf'; if (hoja) { m = new T.MeshLambertMaterial({ map: m.map, name: 'leaf', alphaTest: .45, side: T.DoubleSide }); sway(m); } const I = new T.InstancedMesh(o.geometry, m, b.length), c = new T.Color(); b.forEach((q, i) => { I.setMatrixAt(i, new T.Matrix4().multiplyMatrices(q.m, o.matrixWorld)); if (hoja) I.setColorAt(i, c.set(q.tint)); }); I.castShadow = sombra(src); I.receiveShadow = true; I.computeBoundingSphere(); G.add(I); }); }
}
// Marcos, caños, postes y cables no se mueven: se unen por material dentro de la planta que los muestra.
function unirFijas(G, plantas) {
  G.updateMatrixWorld(true); for (const P of plantas) {
    const by = new Map(), inv = P.matrixWorld.clone().invert(); const mira = o => { if (o !== P && (plantas.includes(o) || o.userData.mueve || !o.visible)) return; const m = o.material; if (o.isMesh && !o.isInstancedMesh && !Array.isArray(m) && !Object.hasOwn(m, 'onBeforeCompile') && !m.isShaderMaterial && !o.geometry.userData.niveles) { const k = [m.emissive?.getHex() || m.name ? m.uuid : [m.type, m.color.getHex(), m.roughness, m.metalness, m.map?.uuid, m.normalMap?.uuid, m.opacity, m.transparent, m.side, m.envMapIntensity], o.castShadow, o.receiveShadow, !!o.geometry.index, Object.keys(o.geometry.attributes)].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); } o.children.forEach(mira); }; mira(P);
    for (const l of by.values()) { if (l.length < 2) continue; const g = BGU.mergeGeometries(l.map(o => o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)))); if (!g) continue; const m = new T.Mesh(g, l[0].material); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; l.forEach(o => o.removeFromParent()); P.add(m); }
  }
}
const KM = {};
// muebles de cocina modelados a mano: 60 cm de ancho, frente hacia +z
const KIT = { mesada: 1, mesada_libre: 1, cajonera: 1, pileta: 1, heladera: 1 };
export function kitchen(k) {
  const g = new T.Group(), B = (w, h, d, m, x, y, z, r = .012) => { const o = mesh(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z); g.add(o); return o; }, cz = -.02;
  const wd = KM.w ||= std('#e4e1d8', .42), wd2 = KM.w2 ||= std('#4f5d52', .45), st = KM.st ||= pbr('stone', { roughness: .5, color: '#8d8a86' }), top = KM.top ||= std('#34322f', .22, .05), met = KM.met ||= std('#b9bcbe', .28, .95), dk = KM.dk ||= std('#1b1b1a', .7), til = KM.til ||= pbr('tiles', { roughness: .4 });
  if (k === 'heladera') { const s = KM.fr ||= std('#c9ccce', .3, .75); B(.7, .62, .62, s, 0, 1.51, 0, .03); B(.7, 1.14, .62, s, 0, .61, 0, .03); B(.68, 1.74, .56, dk, 0, .93, -.02); for (const [y, h] of [[1.4, .3], [.9, .42]]) B(.022, h, .03, met, -.28, y, .34, .008); [['#e2483b', .1, 1.62], ['#f4c400', .2, 1.55], ['#4a86d8', .16, 1.34]].forEach(([c, x, y]) => B(.05, .035, .012, std(c, .5), x, y, .316, .005)); g.add(mesh(new T.PlaneGeometry(.13, .18), std('#f3eedf', .9), .12, 1.45, .314, false)); return g; }
  B(.598, .74, .54, dk, 0, .49, cz, .004); B(.56, .1, .48, dk, 0, .06, cz - .02, .004); const F = (h, y, bar) => { B(.584, h, .022, wd2, 0, y, .262, .006); if (bar === 'h') B(.2, .014, .02, met, 0, y + h / 2 - .05, .285, .006); else B(.014, .2, .02, met, .23, y + h / 2 - .14, .285, .006); };
  if (k === 'cajonera') { F(.17, .765, 'h'); F(.27, .54, 'h'); F(.27, .262, 'h'); } else F(.72, .49, 'v');
  if (k === 'pileta') { B(.6, .035, .1, top, 0, .878, .235, .008); B(.6, .035, .12, top, 0, .878, -.25, .008); B(.07, .035, .38, top, -.265, .878, 0, .008); B(.07, .035, .38, top, .265, .878, 0, .008); B(.46, .02, .38, met, 0, .74, 0, .006); for (const s of [-1, 1]) { B(.012, .15, .38, met, s * .225, .815, 0, .004); B(.46, .15, .012, met, 0, .815, s * .186, .004); } const c = new T.CatmullRomCurve3([[0, .89, -.23], [0, 1.14, -.23], [0, 1.21, -.15], [0, 1.14, -.06]].map(p => new T.Vector3(...p))); g.add(mesh(new T.TubeGeometry(c, 20, .013, 10), met)); B(.05, .03, .05, met, 0, .905, -.23, .01); B(.075, .012, .014, met, .05, .93, -.23, .005); }
  else B(.602, .035, .6, top, 0, .878, 0, .008);
  B(.6, .52, .012, til, 0, 1.155, -.3, .002);
  if (k === 'mesada') { const h = [[.05, .16, '#c8442f'], [.04, .21, '#d9d4c4'], [.035, .13, '#7a9a4f']]; h.forEach(([r, y, c], i) => g.add(mesh(new T.CylinderGeometry(r, r * .92, y, 18), std(c, .35), -.17 + i * .12, .896 + y / 2, -.16))); }
  if (k === 'cajonera') { B(.36, .02, .24, KM.tb ||= std('#a9743f', .6), .02, .906, .02, .008); g.add(mesh(new T.SphereGeometry(.038, 16, 12), std('#d8a11f', .5), -.04, .953, .03)); g.add(mesh(new T.SphereGeometry(.036, 16, 12), std('#c23a25', .4), .06, .951, .0)); }
  B(.598, .66, .3, wd, 0, 1.78, -.15, .005); B(.584, .646, .02, wd, 0, 1.78, .012, .006); B(.014, .14, .02, met, -.23, 1.56, .03, .006);
  return g;
}
export function flatTV() { const g = new T.Group(); g.add(mesh(new T.BoxGeometry(1.35, .78, .035), std('#08090b', .25, .3), 0, .5, 0)); const sc = new T.MeshStandardMaterial({ color: '#05070a', roughness: .08, metalness: .2, emissive: '#3a66a8', emissiveIntensity: 0, envMapIntensity: .3 }); const s = mesh(new T.PlaneGeometry(1.31, .74), sc, 0, .5, .019, false); g.add(s); for (const x of [-.4, .4]) g.add(mesh(new T.BoxGeometry(.05, .12, .24), std('#111', .4), x, .06, 0)); return g; }

// El frente se distingue desde arriba y desde el timbre. Una semilla aparte
// conserva la disposición del barrio cuando cambia el cantero.
function frente(G, id, x, z, left, right, wind) {
  const random = mulberry(913 * id);
  const flower = ['#fd6779', '#ffe273', '#bd91ff', '#ff9965'][(id - 1) % 4];
  const garden = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshLambertMaterial(), 3 * Math.ceil((right - left) / .38));
  const transform = new T.Object3D(), tint = new T.Color();
  let count = 0;
  function cluster(px, py, pz, size, color) {
    transform.position.set(px, py, pz);
    transform.rotation.set(random(), random(), random());
    transform.scale.set(size, size * .84, size);
    transform.updateMatrix();
    garden.setMatrixAt(count, transform.matrix);
    garden.setColorAt(count++, tint.set(color));
  }
  for (let a = left + .35; a < right - .2; a += .38) {
    if (Math.abs(x - a) < 1.3) continue;
    const h = .23 + random() * .15;
    cluster(a, .17, z + 1.25, h, random() < .5 ? '#51834f' : '#3c7653');
    for (let i = 0; i < 2; i++) cluster(a + random() * .25 - .12, h + .06, z + 1.39, .075, random() < .72 ? flower : '#fff3cd');
  }
  garden.count = count;
  garden.receiveShadow = true;
  G.add(garden);

  if (id > 4 && id !== 9) return;
  // Banderín celeste y blanco. El borde junto al mástil permanece fijo.
  const pole = mesh(new T.CylinderGeometry(.024, .035, 3.95, 9), std('#a1b3b8'), left + .4, 1.98, z + 1.26);
  const map = textTex([], { w: 256, h: 160, bg: '#41a4ec', draw(ctx) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = '#f39b0a';
    ctx.beginPath(); ctx.arc(128, 80, 16, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      ctx.save(); ctx.translate(128, 80); ctx.rotate(a); ctx.fillRect(14,-1,9,2); ctx.restore();
    }
  }});
  const cloth = new T.MeshLambertMaterial({ map, side: T.DoubleSide });
  cloth.onBeforeCompile = shader => {
    shader.uniforms.breeze = wind;
    shader.vertexShader = 'uniform float breeze;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float wave = breeze * 3.1 - uv.x * 8.0;
      transformed.z += uv.x * (0.22 + sin(wave) * .19);
      transformed.y += uv.x * (cos(wave) * .05 - .12);`);
  };
  const flag = mesh(new T.PlaneGeometry(1.47,.89,18,4), cloth, left + 1.135, 3.46, z + 1.26, false);
  G.add(pole, flag);
}
