// Cuerpo articulado: IK de dos huesos, canales suavizados y pies plantados. No conoce el juego.
import { T } from './kit.js';
import { CLIPS } from './clips.js';
const V = () => new T.Vector3(), Q = () => new T.Quaternion();
const va = V(), vb = V(), vc = V(), vd = V(), ve = V(), vf = V(), vt = V(), qa = Q(), qb = Q(), qc = Q(), qp = Q(), sc = V(), pp = V(), m4 = new T.Matrix4();
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const suave = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const refresca = b => { b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix); };
const pos = (b, o) => o.setFromMatrixPosition(b.matrixWorld);
const girode = (b, o) => { b.matrixWorld.decompose(pp, o, sc); return o; };
// Suma un giro expresado en el mundo a un hueso, sin tocar los demás
export function giraMundo(b, q) { girode(b.parent, qp); qc.copy(qp).invert(); b.quaternion.premultiply(qp).premultiply(q).premultiply(qc); refresca(b); }
export function giraEje(b, eje, a) { if (Math.abs(a) < 1e-4) return; giraMundo(b, qa.setFromAxisAngle(eje, a)); }
export function orienta(b, q) { girode(b.parent, qp); b.quaternion.copy(qp.invert()).multiply(q); refresca(b); }
// Lleva la punta de la cadena a `meta`. `polo` es hacia dónde se dobla la articulación del medio. Los largos no cambian.
export function ik2(a, b, c, meta, polo, w = 1) {
  if (w < .002) return; pos(a, va); pos(b, vb); pos(c, vc); vt.copy(vc).lerp(meta, w);
  const l1 = va.distanceTo(vb), l2 = vb.distanceTo(vc); vd.copy(vt).sub(va); let d = vd.length(); if (d < 1e-5) return; vd.multiplyScalar(1 / d); d = clamp(d, Math.abs(l1 - l2) + .004, (l1 + l2) * .9985); vt.copy(va).addScaledVector(vd, d);
  ve.copy(polo).addScaledVector(vd, -polo.dot(vd)); if (ve.lengthSq() < 1e-6) return; ve.normalize();
  const k = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1); vf.copy(va).addScaledVector(vd, l1 * k).addScaledVector(ve, l1 * Math.sqrt(1 - k * k));
  giraMundo(a, qb.setFromUnitVectors(vb.sub(va).normalize(), ve.copy(vf).sub(va).normalize())); refresca(b); refresca(c);
  pos(b, vb); pos(c, vc); giraMundo(b, qb.setFromUnitVectors(vc.sub(vb).normalize(), ve.copy(vt).sub(vb).normalize())); refresca(c);
}
const cuelga = b => { for (const h of b.children) if (h.isBone) { refresca(h); cuelga(h); } };

// Canales de pose en el espacio de la persona: x izquierda, y arriba, z adelante, en metros y radianes.
export const C = {}; let nC = 0; const canal = (...l) => { for (const n of l) C[n] = nC++; };
canal('cx', 'cy', 'cz', 'tx', 'ty', 'tz', 'hx', 'hy', 'hz'); // cadera (desplazamiento), torso (giro), cabeza (giro)
canal('Lw', 'Lx', 'Ly', 'Lz', 'Rw', 'Rx', 'Ry', 'Rz'); // manos: peso y punto
canal('lx', 'ly', 'lz', 'rx', 'ry', 'rz'); // codos: hacia dónde apuntan
canal('Aw', 'Ax', 'Ay', 'Az', 'Ap', 'Bw', 'Bx', 'By', 'Bz', 'Bp'); // pies izquierdo y derecho: peso, punto del tobillo y punta caída
canal('gL', 'gR', 'px', 'pz', 'lib', 'rod'); // puños, vuelco del cuerpo entero, pies sin plantar, rodillas abiertas
export class Canales {
  constructor() { this.v = new Float32Array(nC); this.m = new Float32Array(nC); this.k = 10; }
  limpia() { this.m.fill(0); this.m[C.lx] = .55; this.m[C.rx] = -.55; this.m[C.ly] = this.m[C.ry] = -.6; this.m[C.lz] = this.m[C.rz] = -.7; this.k = 10; }
  pon(n, v) { this.m[C[n]] = v; } mas(n, v) { this.m[C[n]] += v; }
  mano(s, x, y, z, w = 1) { const o = s === 'L' ? C.Lw : C.Rw; this.m[o] = w; this.m[o + 1] = x; this.m[o + 2] = y; this.m[o + 3] = z; }
  codo(s, x, y, z) { const o = s === 'L' ? C.lx : C.rx; this.m[o] = x; this.m[o + 1] = y; this.m[o + 2] = z; }
  pie(s, x, y, z, p = 0, w = 1) { const o = s === 'L' ? C.Aw : C.Bw; this.m[o] = w; this.m[o + 1] = x; this.m[o + 2] = y; this.m[o + 3] = z; this.m[o + 4] = p; }
  paso(dt) {
    const f = 1 - Math.exp(-this.k * dt), v = this.v, m = this.m;
    // Un punto sin peso no viaja: aparece donde se lo pide y entra con el peso.
    for (const [w, n] of [[C.Lw, 3], [C.Rw, 3], [C.Aw, 4], [C.Bw, 4]]) if (v[w] < .02 && m[w] > 0) for (let i = 1; i <= n; i++) v[w + i] = m[w + i]; else if (m[w] <= 0) for (let i = 1; i <= n; i++) m[w + i] = v[w + i];
    for (let i = 0; i < nC; i++) v[i] += (m[i] - v[i]) * f;
  }
}

const DEDOS = ['1', '11', '2', '21', '3', '31', '4', '41'];
export class Cuerpo {
  constructor(raiz, modelo) {
    this.g = raiz; this.m = modelo; const b = this.b = {}; modelo.traverse(o => { if (!o.isMesh && /^Bip01/.test(o.name)) b[o.name.replace(/^Bip01_?/, '') || 'raiz'] = o; });
    this.ch = new Canales(); this.alto = b.raiz.position.y / .895; this.lado = ['L', 'R'].map(s => ({ s, muslo: b[s + '_Thigh'], gemelo: b[s + '_Calf'], pie: b[s + '_Foot'], punta: b[s + '_Toe0'], clav: b[s + '_Clavicle'], brazo: b[s + '_UpperArm'], ante: b[s + '_Forearm'], mano: b[s + '_Hand'], dedos: DEDOS.map(d => b[s + '_Finger' + d]), t: V(), q: Q(), base: V(), fijo: false, L: V(), of: V(), paso: 0, P: V(), piso: 0, con: 0 }));
    this.col = [b.Spine, b.Spine1, b.Spine2]; this.F = V(); this.I = V(); this.U = V().set(0, 1, 0); this.desliz = 0; this.lkx = 0; this.lky = 0; this.dc = 0;
  }
  punto(x, y, z, o) { return o.set(x, y, z).applyMatrix4(this.g.matrixWorld); }
  mundoMano(s, o) { return pos(this.lado[s].mano, o); }
  suelta() { for (const l of this.lado) { l.fijo = false; l.of.set(0, 0, 0); l.paso = 0; } }
  // con: [apoyo izq, apoyo der] de 0 a 1. alturaEn(x, z): piso bajo ese punto, o null.
  resuelve(dt, o) {
    const { b, ch, lado } = this, v = ch.v, r = this.g.rotation.y; this.F.set(Math.sin(r), 0, Math.cos(r)); this.I.set(Math.cos(r), 0, -Math.sin(r)); const F = this.F, I = this.I, U = this.U;
    const incl = Math.abs(v[C.px]) + Math.abs(v[C.pz]);
    this.g.updateMatrixWorld(true);
    const y0 = this.g.position.y;
    for (const l of lado) { pos(l.pie, l.base); girode(l.pie, l.q); }
    // cadera
    let baja = 0; if (o.alturaEn) { let q = 1e9; for (const l of lado) { const h = o.alturaEn(l.base.x, l.base.z); l.piso = h == null ? 0 : h - y0; q = Math.min(q, l.piso); } baja = clamp(q, -.24, .06); } else for (const l of lado) l.piso = 0;
    this.dc = damp(this.dc, baja, 14, dt);
    const R = b.raiz; vd.set(v[C.cx] * I.x + v[C.cz] * F.x, v[C.cy] + this.dc, v[C.cx] * I.z + v[C.cz] * F.z);
    girode(R.parent, qp).invert(); vd.applyQuaternion(qp); R.position.add(vd); refresca(R); giraEje(R, I, v[C.px]); giraEje(R, F, -v[C.pz]); cuelga(R);
    // columna: el giro se reparte en tres vértebras
    const tx = v[C.tx], ty = v[C.ty], tz = v[C.tz]; if (Math.abs(tx) + Math.abs(ty) + Math.abs(tz) > .002) { for (const h of this.col) { giraEje(h, I, tx / 3); giraEje(h, U, ty / 3); giraEje(h, F, -tz / 3); for (const k of h.children) if (k.isBone) refresca(k); } cuelga(this.col[0]); }
    // piernas
    if (o.pies !== false) {
      const libre = v[C.lib] > .5 || incl > .25;
      for (let i = 0; i < 2; i++) {
        const l = lado[i], k = i ? C.Bw : C.Aw, w = v[k], t = l.t.copy(l.base); t.y += l.piso;
        const con = libre ? 0 : o.con[i]; l.con = con;
        if (!libre && w < .5) {
          if (l.paso > 0) { // pasito para reacomodarse sin patinar
            l.paso = Math.max(0, l.paso - dt / .3); const e = 1 - l.paso, s = e * e * (3 - 2 * e); vt.copy(l.P).lerp(t, s); vt.y += Math.sin(e * Math.PI) * .07; t.copy(vt); if (!l.paso) { l.fijo = true; l.L.copy(l.base); l.of.set(0, 0, 0); }
          } else if (con > .5) {
            if (!l.fijo) { l.fijo = true; l.L.set(t.x + l.of.x, 0, t.z + l.of.z); }
            const dx = l.L.x - t.x, dz = l.L.z - t.z, d = Math.hypot(dx, dz);
            if (o.quieto && (d > .13 || o.gira && d > .07) && !(lado[1 - i].paso > 0)) { l.P.set(l.L.x, t.y, l.L.z); l.paso = 1; t.x = l.L.x; t.z = l.L.z; l.fijo = false; }
            else if (d > .42) { l.fijo = false; l.of.set(0, 0, 0); } else { t.x = l.L.x; t.z = l.L.z; }
          } else { if (l.fijo) { l.of.set(l.L.x - t.x, 0, l.L.z - t.z); l.fijo = false; } l.of.multiplyScalar(Math.exp(-dt * 11)); t.x += l.of.x; t.z += l.of.z; }
        } else { l.fijo = false; l.paso = 0; l.of.set(0, 0, 0); }
        if (w > .002) { this.punto(v[k + 1], v[k + 2], v[k + 3], vt); t.lerp(vt, w); }
        if (!libre && t.y < y0 + l.piso + .085) t.y = y0 + l.piso + .085;
        // rodilla hacia adelante, siguiendo la punta del pie
        pos(l.muslo, va); pos(l.gemelo, vb); vb.sub(va).normalize(); const lado2 = (i ? -1 : 1) * (.12 + v[C.rod]); ve.copy(F).addScaledVector(I, lado2); if (incl > .25) ve.applyQuaternion(qa.setFromAxisAngle(I, v[C.px])); 
        ik2(l.muslo, l.gemelo, l.pie, l.t, vg.copy(ve).addScaledVector(U, .1 + clamp(-v[C.cy] - .5, 0, .4) * 1.6), 1); qd.copy(l.q); const p = v[k + 4] * w; if (Math.abs(p) > .01) qd.premultiply(qa.setFromAxisAngle(I, p)); orienta(l.pie, qd); refresca(l.punta);
      }
    }
    // cabeza
    const c = b.Neck, h = b.Head; if (o.lk) { const w = o.lkw ?? 1; pos(h, va); vd.set(o.lk[0] - va.x, 0, o.lk[1] - va.z); const D = vd.length(), a = ang(Math.atan2(vd.x, vd.z) - r - v[C.ty]); this.lky = damp(this.lky, clamp(a, -1.15, 1.15) * w * (Math.abs(a) > 2.4 ? .3 : 1), 6, dt); this.lkx = damp(this.lkx, clamp(-Math.atan2((o.lky ?? va.y) - va.y, Math.max(.4, D)), -.7, .7) * w, 6, dt); } else { this.lky = damp(this.lky, 0, 5, dt); this.lkx = damp(this.lkx, 0, 5, dt); }
    refresca(c); refresca(h); const hy = v[C.hy] + this.lky, hx = v[C.hx] + this.lkx; giraEje(c, U, hy * .4); giraEje(c, I, hx * .4); giraEje(c, F, -v[C.hz] * .4); refresca(h); giraEje(h, U, hy * .6); giraEje(h, I, hx * .6); giraEje(h, F, -v[C.hz] * .6);
    for (const l of lado) refresca(l.clav);
    // brazos
    if (o.manos !== false) for (let i = 0; i < 2; i++) {
      const l = lado[i], k = i ? C.Rw : C.Lw, w = v[k]; refresca(l.brazo); refresca(l.ante); refresca(l.mano);
      if (w > .01) { const e = i ? C.rx : C.lx; if (o.manoMundo?.[i]) vt.copy(o.manoMundo[i]); else this.punto(v[k + 1], v[k + 2], v[k + 3], vt); vc.set(0, 0, 0).addScaledVector(I, v[e]).addScaledVector(U, v[e + 1]).addScaledVector(F, v[e + 2]); this.meta ??= V(); this.meta.copy(vt);
        // el hombro acompaña cuando el punto queda lejos
        pos(l.brazo, va); vd.copy(this.meta).sub(va); const D = vd.length(); if (D > .46) { pos(l.clav, vb); ve.copy(va).sub(vb).normalize(); vd.copy(this.meta).sub(vb).normalize(); qb.setFromUnitVectors(ve, vd); qb.slerp(Q0, 1 - clamp((D - .46) * 1.5, 0, .28) * w); const q = qd.copy(qb); giraMundo(l.clav, q); refresca(l.brazo); refresca(l.ante); refresca(l.mano); vc.set(0, 0, 0).addScaledVector(I, v[e]).addScaledVector(U, v[e + 1]).addScaledVector(F, v[e + 2]); }
        ik2(l.brazo, l.ante, l.mano, this.meta, vg.copy(vc), w); }
      const g = v[i ? C.gR : C.gL]; if (g > .02) for (const d of l.dedos) if (d) d.quaternion.multiply(qa.setFromAxisAngle(EZ, -g * .95));
    }
    // cuánto patina el pie apoyado, para medirlo
    if (o.mide) for (const l of lado) { pos(l.pie, va); if (l.con > .5 && l.mx != null) this.desliz += Math.hypot(va.x - l.mx, va.z - l.mz); if (l.con > .5) { l.mx = va.x; l.mz = va.z; } else l.mx = null; }
  }
}
const Q0 = Q(), qd = Q(), vg = V(), EZ = new T.Vector3(0, 0, 1);

// Marcha: varias caminatas y carreras mezcladas en la misma fase. La fase avanza por metros, no por segundos.
export class Marcha {
  constructor(orden) { this.l = orden.map(n => ({ n, ...CLIPS[n], w: 0 })); this.f = Math.random(); this.con = [1, 1]; this.mov = 0; }
  paso(v, dt, zancada = 1) {
    const l = this.l; v = Math.max(0, v); let i = 0; while (i < l.length - 1 && v > l[i + 1].v) i++;
    const a = l[i], b = l[Math.min(i + 1, l.length - 1)], k = a === b ? 0 : suave(0, 1, clamp((v - a.v) / (b.v - a.v), 0, 1)); for (const c of l) c.w = 0; a.w += 1 - k; b.w += k;
    const meta = v < .06 ? 0 : clamp(v / (.62 * l[0].v), .38, 1); this.mov = damp(this.mov, meta, meta ? 9 : 7, dt);
    let L = 0, la = 0, bi = 0, lb = 0; for (const c of l) if (c.w) { L += c.l * c.w; la += c.a[1] * c.w; bi += c.b[0] * c.w; lb += c.b[1] * c.w; }
    this.f = (this.f + v * dt / (L * zancada * Math.max(.38, this.mov))) % 1; const f = this.f, e = .02;
    const den = (x, d) => x >= e && x < d - e ? 1 : 0; this.con[0] = den(f, la); this.con[1] = den((f - bi + 1) % 1, lb);
    if (this.mov < .3) this.con[0] = this.con[1] = 1; return f;
  }
}
