// Nadie atraviesa a nadie. Cada personaje es un cuerpo sólido con altura: se empujan, hacen fila, se esquivan y piden turno.
// Sin azar y a paso fijo: la misma semilla da siempre la misma noche.
import { empuje } from './muebles.js';
import { choque, parar, mover, PASO, RADIO } from './cuerpo.js';
export const ANCHO = .28; // medio cuerpo de una persona, con los brazos pegados
const ANDA = new Set(['camina', 'corre', 'sigilo']), EN_VUELO = new Set(['sube', 'trepa', 'salta']), FIRME = 6, VUELTAS = 8;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// Distancia entre dos tramos rectos que no se cruzan con frecuencia: alcanza con probar puntos
function entre(a, b) { let m = 1e9; for (let i = 0; i <= 4; i++) { const u = i / 4, x = a[0] + (a[2] - a[0]) * u, z = a[1] + (a[3] - a[1]) * u, dx = b[2] - b[0], dz = b[3] - b[1], q = dx * dx + dz * dz, k = q ? lim(((x - b[0]) * dx + (z - b[1]) * dz) / q, 0, 1) : 0; m = Math.min(m, Math.hypot(x - b[0] - dx * k, z - b[1] - dz * k)); } return m; }
// Dos cuerpos que se están tocando a propósito: el que esposa o lleva y su detenido
const pareja = (a, b) => a.e.ar === b.e || b.e.ar === a.e;

// Qué parte del empujón le toca a `a`. Al final de las vueltas se reparte por igual.
const inv = (b, igual) => b.cin ? 0 : 1 / b.m + (1 - 1 / b.m) * igual, peso = (a, b, igual) => inv(a, igual) / (inv(a, igual) + inv(b, igual) || 1);
// Aparta los cuerpos que se pisan. `m` es cuánto cuesta correrlo y `cin` marca al que sigue un movimiento fijo.
export function separar(L, g) {
  const n = L.length; for (let it = 0; it < VUELTAS; it++) {
    let hubo = 0; const igual = Math.max(0, (it - 3) / (VUELTAS - 4));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = L[i], b = L[j]; if (a.cin && b.cin || a.e === b.e || a.y + a.h < b.y + .05 || b.y + b.h < a.y + .05) continue; if (Math.abs(a.x - b.x) + Math.abs(a.z - b.z) > 3) continue;
      const par = pareja(a, b) ? .8 : 1; // el que esposa o lleva a otro va pegado, pero no adentro
      for (const p of a.pts) for (const q of b.pts) {
        let dx = b.x + q[0] - a.x - p[0], dz = b.z + q[1] - a.z - p[1], d = Math.hypot(dx, dz); const s = (p[2] + q[2]) * par; if (d >= s - 1e-4) continue; hubo = 1; const hondo = s - d; if (a.eje || b.eje) { const ex = b.x - a.x, ez = b.z - a.z, l = Math.hypot(ex, ez); if (l > .02) { const f = hondo; dx = ex / l; dz = ez / l; a.x -= dx * Math.min(.07, f) * peso(a, b, igual); a.z -= dz * Math.min(.07, f) * peso(a, b, igual); b.x += dx * Math.min(.07, f) * peso(b, a, igual); b.z += dz * Math.min(.07, f) * peso(b, a, igual); a.mv = a.cin ? 0 : 1; b.mv = b.cin ? 0 : 1; continue; } }
        if (d < 1e-4) { const k = (i * 7 + j * 3) % 8 * .785; dx = Math.cos(k); dz = Math.sin(k); d = 1; }
        // Primero cede el liviano. Si está contra una pared, en las últimas vueltas cede el otro.
        const ia = inv(a, igual), ib = inv(b, igual), k = Math.min(.07, hondo) / d / (ia + ib || 1);
        a.x -= dx * k * ia; a.z -= dz * k * ia; b.x += dx * k * ib; b.z += dz * k * ib; if (ia) a.mv = 1; if (ib) b.mv = 1;
      }
    }
    if (!hubo) break;
    for (const b of L) if (b.mv) { b.mv = 0; b.hubo = 1; if (!g) continue; const e = b.e, ex = e.x, ez = e.z; e.x = b.x + b.ox; e.z = b.z; choque(g, e, b.rp, b.o); b.x = e.x - b.ox; b.z = e.z; e.x = ex; e.z = ez; }
  }
}

export const gente = {
  // Lista de cuerpos de este paso, en coordenadas reales de la casa
  cuerpos() {
    const g = this.g, L = [], de = (e, r, m, h, x = {}) => { const ox = g.up(e.x) ? g.off : 0; L.push({ e, x: e.x - ox, z: e.z, ox, y: g.fy(e.x) + (e.y || 0) + (e.ty || 0), h, m, cin: 0, rp: RADIO, pts: [[0, 0, r]], o: {}, ...x }); return L.at(-1); };
    for (const t of this.th) {
      const A = t.ar?.ph; if (t.st === 'fin' || A === 'auto') continue;
      const cin = EN_VUELO.has(t.st) || t.aire || A === 'sube' || t.pt || t.salt ? 1 : 0, caido = t.fall > 0 && !t.aire, anda = t.st === 'anda' && !(t.stun > 0) && !(t.dance > 0);
      const m = A ? { rinde: 9, rodillas: 30, esposa: 60, escolta: 14 }[A] || 9 : caido ? 40 : !anda ? t.stun > 0 || t.st === 'suelta' ? 8 : 30 : t.flee ? 1.7 : t.carry.length ? 1.3 : 1;
      const b = de(t, ANCHO, t.blando > 0 ? .3 : m, A === 'rodillas' ? 1.3 : caido ? .5 : 1.75, { cin, o: { q: 'th' } });
      // Tirado en el piso ocupa su largo, hasta donde haya lugar
      if (caido) { const q = lim(Math.min((t.fall0 - t.fall) / .5, (t.fall - .1) / .7), 0, 1), s = t.fk ? 1 : -1, fx = Math.sin(t.r) * s, fz = Math.cos(t.r) * s; if (q < .6) b.h = 1.5; for (const [k, r] of [[.42, .2], [.82, .17], [-.36, .16]]) { const dx = fx * k * q, dz = fz * k * q; if (g.los(t.x, t.z, t.x + dx, t.z + dz, false)) b.pts.push([dx, dz, r * q]); } }
    }
    for (const c of this.police?.cops || []) { if (c.f === 'adentro' || c.f === 'baja' && c.k <= 0) continue; const A = c.ar?.ar?.ph; de(c, ANCHO, c.blando > 0 ? .3 : A === 'esposa' ? 60 : A === 'escolta' || A === 'sube' ? 11 : c.T ? 2.2 : 1.2, 1.75, { cin: c.f !== 'libre' || c.pt || c.salt ? 1 : 0, o: { q: 'th' } }); }
    for (const m of this.mobs) {
      if (m.t === 'dron') continue; const cin = m.salt ? 1 : 0;
      if (m.t === 'garita') de(m, ANCHO, m.ar?.ar?.ph === 'esposa' ? 60 : 2, 1.75, { cin });
      else if (m.t === 'perro') { const s = Math.sin(m.r) * .27, c = Math.cos(m.r) * .27; de(m, .15, .5, .7, { cin, eje: 1, rp: .24, pts: [[s, c, .15], [0, 0, .15], [-s, -c, .15]] }); }
      else if (m.t === 'gansos') de(m, .17, .35, .6, { cin, rp: .18 }); else de(m, .17, .3, .12, { rp: .17 });
    }
    // El que viene por el aire tiene reservado el lugar donde va a pisar: los demás se corren antes de que llegue
    for (const b of L.slice()) {
      if (!b.cin) continue; const e = b.e, P = e.pt, q = e.salt ? e.salt.k : P && e.pk != null && e.st !== 'sube' ? e.pk : e.need ? e.prog / e.need : 0; let p = null; if (P) p = g.pos((e.st === 'sube' ? e.ptu : e.pu) ? P.b : P.a); else { const T = this.tramoDe(e); if (T) p = [T[2], T[3]]; } if (!p) continue;
      const falta = e.salt || e.need == null ? (1 - q) * 1.5 : (1 - q) * e.need; if (falta > 1) continue; const ox = g.up(p[0]) ? g.off : 0; L.push({ e, x: p[0] - ox, z: p[1], ox, y: g.fy(p[0]), h: 1.5, m: 1, cin: 1, res: 1, rp: RADIO, o: {}, pts: [[0, 0, b.pts[0][2] * Math.min(1, (1 - falta) * 1.6)]] });
    }
    return L;
  },
  juntos(dt) {
    const g = this.g, L = this.cuerpos(); separar(L, g); this.cu = L;
    for (const b of L) {
      if (b.res) continue; const e = b.e; if (b.hubo && !b.cin) { let x = b.x + b.ox, z = b.z; const D = e.px0 == null ? 0 : Math.hypot(x - e.px0, z - e.pz0), M = .27; if (D > M && D < 1.2 && Math.hypot(e.x - e.px0, e.z - e.pz0) < M) { x = e.px0 + (x - e.px0) * M / D; z = e.pz0 + (z - e.pz0) * M / D; } e.x = x; e.z = z; b.x = x - b.ox; b.z = z; }
      // Un empujón o una corrida no saca a nadie del plano
      if (!b.cin && e.px0 != null && Math.abs(e.x - e.px0) < 1) { const fuera = (x, z) => g.cell(x, z) < 0 || g.up(x) !== g.up(e.px0); if (fuera(e.x, e.z)) { if (!fuera(e.px0, e.z)) e.x = e.px0; else if (!fuera(e.x, e.pz0)) e.z = e.pz0; else { e.x = e.px0; e.z = e.pz0; } } }
      // Lo que de verdad avanzó en el paso, ya con los empujones descontados
      e.neto = e.px0 == null ? 1 : Math.hypot(e.x - e.px0, e.z - e.pz0); if (b.hubo && !b.cin) { const v = e.neto / dt; if (v < e.v) e.v = v; if (e.sv > v + .5) e.sv = v + .5; if (v < .12) { if (e.anim && ANDA.has(e.anim)) e.anim = 'quieto'; if (e.f && ANDA.has(e.an)) e.an = 'quieto'; } } e.px0 = e.x; e.pz0 = e.z; if (e.blando > 0) e.blando -= dt;
    }
  },
  // Celdas con alguien quieto que no se va a correr: los caminos las rodean si hay otra forma de pasar
  estorbo() {
    if (this.esT === this.t) return this.es; this.esT = this.t; const M = this.es = new Map(), g = this.g;
    for (const b of this.cu || []) if (!b.cin && b.m >= 30) for (const p of b.pts) for (const [i, j] of [[0, 0], [.3, 0], [-.3, 0], [0, .3], [0, -.3]]) { const c = g.cell(b.x + b.ox + p[0] + i, b.z + p[1] + j); if (c >= 0) M.set(c, 5); } return M;
  },
  // La garita es un mueble más para todos, salvo para el que vive adentro
  garitas() {
    if (this.gar) return this.gar; const M = this.gar = new Map(), g = this.g; for (const d of this.dev) if (d.t === 'garita') for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const c = g.cell(d.x + i * .5, d.z + j * .5); if (c < 0) continue; const [x, z] = g.pos(c); for (const h of g.cerca.get(c) || []) if (h.solo && empuje(h, x, z, .235)) M.set(c, 40); } return M;
  },
  // Si en la línea hacia el destino hay alguien plantado, apunta al costado por donde entra el cuerpo
  esquivo(e, tx, tz, no = null) {
    const g = this.g, D = Math.hypot(tx - e.x, tz - e.z); if (!this.cu || D < .05) return [tx, tz]; const ux = (tx - e.x) / D, uz = (tz - e.z) / D, mio = e.t === 'perro' ? .2 : e.t === 'gansos' || e.t === 'aspiradora' ? .17 : ANCHO, y = g.fy(e.x) + (e.y || 0); let B = null, bs = Math.min(D + .05, 1.5), bl = 0, bR = 0, bx = 0, bz = 0;
    for (const b of this.cu) {
      if (b.e === e || b.e === no || b.cin || b.m < FIRME && (b.e.v || 0) > .25 || Math.abs(b.y - y) > 1.2 || b.e.ar === e || e.ar === b.e && (e.ar.ar?.ph === 'esposa' || e.ar.ar?.ph === 'rodillas')) continue;
      for (const p of b.pts) { const X = b.x + b.ox + p[0], Z = b.z + p[1], rx = X - e.x, rz = Z - e.z, s = rx * ux + rz * uz, l = rx * uz - rz * ux, R = mio + p[2] - .015; if (s <= 0 || s >= bs || Math.abs(l) >= R || Math.hypot(tx - X, tz - Z) < R - .1) continue; B = b; bs = s; bl = l; bR = R; bx = X; bz = Z; }
    }
    if (!B) return [tx, tz]; const M = e.lado; let k = M && M.b === B.e && this.t - M.t < 1.5 ? M.k : bl > 0 ? -1 : 1;
    for (let i = 0; i < 2; i++, k = -k) { const x = bx + uz * k * (bR + .1), z = bz - ux * k * (bR + .1); if (g.recta(e.x, e.z, x, z, .16, e.t ? '' : 'th')) { e.lado = { b: B.e, k, t: M && M.b === B.e && M.k === k ? M.t : this.t }; return [x, z]; } } return [tx, tz];
  },
  // Cuánto hay que aflojar para no llevarse puesto al que va adelante en la misma dirección
  freno(e, no = null) {
    let k = 1; if (!this.cu) return k; const fx = Math.sin(e.r), fz = Math.cos(e.r), y = this.g.fy(e.x) + (e.y || 0);
    for (const b of this.cu) { const o = b.e; if (o === e || o === no || o.ar === e || e.ar === o || b.m < .6 || Math.abs(b.y - y) > 1.2) continue; const dx = b.x + b.ox - e.x, dz = b.z - e.z, d = Math.hypot(dx, dz); if (d > 1.05 || dx * fx + dz * fz < .6 * d || (o.vx || 0) * fx + (o.vz || 0) * fz < .2) continue; k = Math.min(k, lim((d - 2 * ANCHO) / .4, .1, 1)); } return k;
  },
  // ¿Hay alguien tapando ese punto?
  tapado(x, z, e) { return !!this.cu?.some(b => b.e !== e && !b.cin && b.m >= FIRME && Math.hypot(b.x + b.ox - x, b.z - z) < .5); },
  // El tramo que está recorriendo alguien en pleno salto, trepada o subida al auto
  tramoDe(e) { const S = e.salt; return S ? [S.x0, S.z0, S.x1, S.z1] : (e.st === 'trepa' || e.st === 'salta') && e.tx != null ? [e.fx, e.fz, e.tx, e.tz] : null; },
  // Trepar, saltar y usar la escalera es de a uno. Devuelve true si hay que esperar.
  hayFila(e, x1, z1, pt = null, up = 0) {
    const mio = [e.x, e.z, x1, z1], todos = [...this.th.filter(t => t.st !== 'fin'), ...(this.police?.cops || []), ...this.mobs];
    for (const o of todos) {
      if (o === e || o.ar === e || e.ar === o) continue;
      if (pt) { const q = o.pt && (o.st === 'sube' || o.pk != null) ? o.pt : null; if (q === pt) { const sentido = o.st === 'sube' ? o.ptu : o.pu, k = o.st === 'sube' ? o.prog / o.need : o.pk; if (pt.k !== 'stair' || !!sentido !== !!up || k < .22) return true; } if (pt.k === 'sky' && o.sky === pt.o && o.st === 'trepa') return true; }
      const T = this.tramoDe(o); if (T && (pt ? Math.min(Math.hypot(T[2] - e.x, T[3] - e.z), Math.hypot(T[2] - x1, T[3] - z1)) : entre(mio, T)) < 2 * ANCHO + .06) return true;
    }
    // Si en el lugar donde cae hay alguien arrodillado o tirado, espera un rato a que lo saquen
    const g = this.g, y = g.fy(e.x), [bx, bz] = pt ? g.pos(up ? pt.a : pt.b) : [e.x, e.z], yo = Math.hypot(bx - e.x, bz - e.z), D = Math.hypot(x1 - e.x, z1 - e.z) || 1, ux = (x1 - e.x) / D, uz = (z1 - e.z) / D;
    const ahi = this.cu?.find(b => {
      if (b.e === e || b.cin || b.pts[0][2] < .2 || b.e.ar === e || e.ar === b.e) return false; const X = b.x + b.ox, Z = b.z; if (Math.abs(b.y - g.fy(x1)) < 1 && Math.hypot(X - x1, Z - z1) < .5) return true; if (Math.abs(b.y - y) > 1) return false;
      if (pt) return Math.hypot(X - bx, Z - bz) < Math.min(.5, yo); const s = (X - e.x) * ux + (Z - e.z) * uz; return s > .15 && s < D && Math.abs((X - e.x) * uz - (Z - e.z) * ux) < .48;
    });
    if (ahi && (e.paci = (e.paci || 0) + .05) < (pt ? 6 : ahi.m >= FIRME ? 4 : 2.5)) { if (ahi.m < FIRME) e.blando = Math.max(e.blando || 0, .15); return true; } e.paci = 0; return false;
  },
  // Con fila en ese tramo del cerco, busca otro lugar por donde trepar unos pasos al costado
  carril(th, pc, c) {
    const g = this.g, e = this.borde(pc, c); if (e >= 0 || e < -2 || this.t < (th.car || 0)) return false; th.car = this.t + 1.5; const paso = Math.abs(c - pc) === 1 ? g.nx : 1;
    for (const d of [2, -2, 3, -3, 4, -4]) { const a = pc + d * paso, b = c + d * paso; if (g.room[a] !== g.room[pc] || g.block[a] || g.block[b] || this.borde(a, b) !== e) continue; const [ax, az] = g.pos(a), [bx, bz] = g.pos(b); if (!g.recta(th.x, th.z, ax, az, .2) || this.cu.some(q => q.e !== th && Math.min(Math.hypot(q.x + q.ox - ax, q.z - az), Math.hypot(q.x + q.ox - bx, q.z - bz)) < .7)) continue;
      const vuelta = []; for (let i = d - Math.sign(d); ; i -= Math.sign(d)) { vuelta.push(c + i * paso); if (!i) break; } if (vuelta.some((v, i) => g.block[v] || this.borde(i ? vuelta[i - 1] : b, v))) continue;
      th.path = [a, b, ...vuelta, ...th.path.slice(th.pi + 1)]; th.pi = 1; th.dp = null; th.tp = null; return true; } return false;
  },
  // En la escalera no se pisa al de adelante: devuelve true si hay que frenar
  pegado(e, x, z, y, up) { if ((e.pe || 0) > 2) { e.pe = Math.max(0, e.pe - .01); return false; } const g = this.g, X = g.rx(x), Y = g.fy(x) + y; for (const o of [...this.th, ...(this.police?.cops || [])]) { if (o === e || o.st === 'fin' || o.ar === e || e.ar === o || o.f === 'adentro' || o.ar?.ph === 'auto') continue; const oy = g.fy(o.x) + (o.y || 0), dy = (oy - Y) * (up ? 1 : -1); if (o.pt !== e.pt && !(dy > .02)) continue; if (dy >= 0 && Math.abs(oy - Y) < 1.5 && Math.hypot(g.rx(o.x) - X, o.z - z) < 2 * ANCHO && Math.hypot(g.rx(o.x) - X, o.z - z) < Math.hypot(g.rx(o.x) - g.rx(e.x), o.z - e.z)) { if (o.pt !== e.pt) e.pe = (e.pe || 0) + .05; return true; } } return false; },
  // Dos que no pueden pasar por el mismo hueco: cede el que entra ante el que sale, y si no, el que llegó después
  ceder(e) {
    if (!this.cu) return false; if (e.blando > 0) return true; const fx = Math.sin(e.r), fz = Math.cos(e.r), rango = o => (o.flee ? 4 : 0) + (o.carry?.length ? 2 : 0) - (o.i ?? 9) * .01; let B = null, bd = 1, fijo = 0;
    for (const b of this.cu) { if (b.e === e || b.res) continue; const dx = b.x + b.ox - e.x, dz = b.z - e.z, d = Math.hypot(dx, dz); if (d < bd && dx * fx + dz * fz > 0 && Math.abs(b.y - this.g.fy(e.x)) < 1.2) { bd = d; B = b.e; fijo = b.cin; } }
    if (B && fijo) return true; // está trepando o subiendo: ya se va a correr solo
    if (!B || B.ar && B.ar.ph === 'esposa') return false; if ((B.st === 'anda' || B.f) && !B.ar && !(B.blando > 0) && rango(B) > rango(e)) e.blando = 1.2; else if (!(B.fall > 0)) B.blando = 1.2; return true;
  },
  espera(e, dt) { parar(e, PASO.corre, dt); mover(this.g, e, dt); },
};
