// Locomoción de cuatro patas y de ganso. La fase avanza con los metros recorridos y cada pata pisa con IK.
import { T, SKU, glb } from './kit.js';
import { elegir } from './detalle.js';
import { ik2, giraEje, orienta, damp, clamp, suave, ang } from './pose.js';
const V = () => new T.Vector3(), va = V(), vb = V(), vg = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), sc = V(), pp = V();
const cuelga = b => { for (const h of b.children) if (h.isBone) { h.updateMatrix(); h.matrixWorld.multiplyMatrices(b.matrixWorld, h.matrix); cuelga(h); } };
const refresca = b => { b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix); };
// Fases de apoyo: trasera izq, delantera izq, trasera der, delantera der. d: fracción apoyada, l: metros por ciclo, a: alto del pie al pasar.
const PASO = [
  { v: .7, f: [0, .25, .5, .75], d: .64, l: .62, a: .07 }, // caminata de cuatro tiempos
  { v: 1.9, f: [0, .5, .5, 1], d: .44, l: .98, a: .1 }, // trote: diagonales juntas
  { v: 3.6, f: [0, .56, .13, .7], d: .26, l: 1.55, a: .14 }, // galope: empujan las de atrás, vuelan, reciben las de adelante
];
// Posturas: cadera y pecho (baja), cabeceo del lomo, cuello, cabeza, cola [altura, amplitud, frecuencia], patas adelantadas
const POSTURA = {
  quieto: { cola: [0, .22, 3] }, camina: { cola: [.1, .2, 4] }, trote: { cola: [.2, .16, 5], cue: .05 }, corre: { cue: .34, cab: -.2, cola: [.55, .08, 7], jad: .5 },
  olfatea: { cue: 1.6, cab: .1, pec: .1, cola: [.15, .3, 5], olf: 1 }, alerta: { cue: -.2, cab: .1, cola: [.75, .06, 9], cad: -.01, ore: 1 }, ladra: { cue: -.08, cab: -.12, cola: [.65, .1, 8], lad: 1, ore: 1 }, ataca: { cue: .16, cab: -.1, pec: .05, cola: [.6, .08, 9], lad: 1, ore: 1, emb: 1 },
  sentado: { cad: .325, sen: 1, cue: .25, cab: -.1, cola: [-.2, .3, 3], jad: 1 }, duerme: { cad: .33, pec: .33, ech: 1, cue: .75, cab: .15, cola: [-.15, 0, 1], sue: 1 }, come: { cue: 1.7, cab: .1, pec: .1, cola: [.2, .5, 8], com: 1 },
};
const CERO = { cad: 0, pec: 0, cue: 0, cab: 0, sen: 0, ech: 0, olf: 0, lad: 0, jad: 0, com: 0, ore: 0, emb: 0, sue: 0, co: 0, ca: .2, cf: 3 }, NOM = Object.keys(CERO);
const VACIO = {};
let PLUMA; const ala = d => { // dos tramos con las plumas largas hacia atrás
  PLUMA ||= [new T.MeshStandardMaterial({ color: '#eceae4', roughness: .85, side: T.DoubleSide }), [[0, 0, .1], [.25, .02, .13], [.25, -.17, .1], [0, -.2, .08]], [[0, .02, .13], [.2, 0, .1], [.3, -.1, .02], [.24, -.17, .02], [0, -.17, .1]]];
  const hoja = P => { const s = new T.Shape(); P.forEach(([x, y], i) => i ? s.lineTo(x * d, y) : s.moveTo(x * d, y)); const g = new T.ShapeGeometry(s); g.rotateX(Math.PI / 2); const m = new T.Mesh(g, PLUMA[0]); m.castShadow = true; m.frustumCulled = false; return m; };
  const o = new T.Group(), p = new T.Group(); o.add(hoja(PLUMA[1]), p); p.position.x = .25 * d; p.add(hoja(PLUMA[2])); return [o, p];
};
export class Beast {
  constructor(kind) { this.kind = kind; this.g = new T.Group(); this.f = Math.random(); this.jaw = 0; this.T = Math.random() * 9; this.vv = this.ww = this.aa = 0; this.p = { ...CERO }; this.lk = [0, 0]; this.lod = 0; this.deb = 0; this.desliz = 0; }
  async init() {
    const perro = this.perro = this.kind === 'perro', src = await glb(perro ? 'p/Dog_GermanShepard_01' : 'p/Bird_Goose_White_01'), m = this.m = SKU.clone(src.scene); this.g.add(m); const b = this.b = {}; this.hu = [];
    m.traverse(o => { if (!o.isMesh && o.name !== m.name) { const n = o.name.replace(/^(dog|goose)_/, ''); b[n] = o; o.userData.q = o.quaternion.clone(); o.userData.p = o.position.clone(); this.hu.push(o); } if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; (this.mallas ||= []).push(o); } });
    this.raiz = b.Pelvis.parent; if (!this.raiz.userData.q) { this.raiz.userData.q = this.raiz.quaternion.clone(); this.raiz.userData.p = this.raiz.position.clone(); this.hu.push(this.raiz); }
    this.g.updateMatrixWorld(true); this.y0 = this.raiz.position.y; const inv = this.g.matrixWorld.clone().invert();
    const pata = (s, del) => { const n = perro ? del ? ['_UpperArm', '_Forearm', '_Hand', '_Finger0'] : ['_Thigh', '_Calf', '_Foot', '_Toe0'] : ['_Thigh', '_Calf', '_Foot', '_Toe0'], [a, bb, c, d] = n.map(k => b[s + k]), en = o => o.getWorldPosition(V()).applyMatrix4(inv); const dedo = en(d), tob = en(c); return { del, s: s === 'L' ? 1 : -1, a, b: bb, c, d, clav: del ? b[s + '_Clavicle'] : null, casa: dedo, of: tob.sub(dedo), q: c.getWorldQuaternion(new T.Quaternion()), T: V(), P: V(), L: V(), con: false }; };
    this.patas = perro ? [pata('L', 0), pata('L', 1), pata('R', 0), pata('R', 1)] : [pata('L', 0), pata('R', 0)]; this.x = V(); this.z = V(); if (!perro) this.alas = [1, -1].map(d => { const [o, p] = ala(d); o.position.set(d * .085, .375, .03); this.m.parent.add(o); return { o, p, d }; }); return this;
  }
  gira(n, a, eje) { const b = this.b[n]; if (b) { refresca(b); giraEje(b, eje, a); } }
  // compatible con (dt, v, an, t); h agrega lk y an del contrato
  update(dt, v, an = 'quieto', t, h = VACIO) {
    this.deb += dt; if (this.lod && (this.nl = (this.nl || 0) + 1) % (this.lod > 1 ? 6 : 2)) return; dt = Math.min(.2, this.deb); this.deb = 0; if (dt <= 0) return; this.T += dt;
    const g = this.g.position, ry = this.g.rotation.y; if (this.gx == null) { this.gx = g.x; this.gz = g.z; this.gr = ry; } const vel = Math.hypot(g.x - this.gx, g.z - this.gz) / dt; this.gx = g.x; this.gz = g.z; const w = ang(ry - this.gr) / dt; this.gr = ry;
    const v0 = vel > 9 ? this.vv : vel; if (vel > 9) for (const l of this.patas) { l.con = false; l.paso = 0; l.mx = null; } this.aa = damp(this.aa, clamp((v0 - this.vv) / dt, -12, 12), 6, dt); this.vv = damp(this.vv, v0, 14, dt); this.ww = damp(this.ww, clamp(w, -7, 7), 8, dt); this.jaw = Math.max(0, this.jaw - dt * 5);
    for (const b of this.hu) { b.quaternion.copy(b.userData.q); b.position.copy(b.userData.p); }
    this.g.updateMatrixWorld(true); this.x.set(Math.cos(ry), 0, -Math.sin(ry)); this.z.set(Math.sin(ry), 0, Math.cos(ry));
    if (this.perro) this.cuatro(dt, an, h); else this.ganso(dt, an, h);
  }
  mira(dt, h, max) { let a = 0; if (h.lk) { a = ang(Math.atan2(h.lk[0] - this.g.position.x, h.lk[1] - this.g.position.z) - this.g.rotation.y); if (Math.abs(a) > 2.5) a *= .4; } this.lk[0] = damp(this.lk[0], clamp(a, -max, max), 5, dt); return this.lk[0]; }
  cuatro(dt, an, h) {
    const p = this.p, A = POSTURA[an] || POSTURA.quieto, k = 1 - Math.exp(-dt * (A.ech || A.sen || p.ech > .3 || p.sen > .3 ? 4 : 7)); for (const n of NOM) { const m = n === 'co' ? A.cola[0] : n === 'ca' ? A.cola[1] : n === 'cf' ? A.cola[2] : A[n] || 0; p[n] += (m - p[n]) * k; }
    const v = this.vv, t = this.T, X = this.x, Z = this.z, U = Beast.U, b = this.b, mov = clamp(v / .25, 0, 1);
    let i = v < PASO[1].v ? 0 : 1; const a = PASO[i], c = PASO[i + 1], q = suave(0, 1, clamp((v - (i ? 2.3 : .95)) / (i ? .7 : .6), 0, 1)), L = a.l + (c.l - a.l) * q + (v > 3.6 ? (v - 3.6) * .22 : 0), D = a.d + (c.d - a.d) * q, alto = a.a + (c.a - a.a) * q, gal = i ? q : 0; const esc = clamp(v / .55, .45, 1);
    this.f = (this.f + v * dt / (L * esc)) % 1; const f = this.f * 6.2832, resp = Math.sin(t * (p.jad > .5 ? 14 : p.sue > .5 ? 1.6 : 2.6)) * (p.jad > .5 ? .004 : .006);
    // tronco: baja un poco para que las patas alcancen, se estira y se junta al galopar, se inclina hacia adentro de la curva
    const R = this.raiz, sen = p.sen, ech = p.ech, reb = mov * (gal * .05 * Math.sin(f - 1) + (1 - gal) * .012 * Math.sin(f * 2)); R.position.y = this.y0 - .022 - p.cad - .02 * mov + reb + resp * .5; R.position.z += -p.emb * .05 * Math.max(0, Math.sin(t * 9)) + .11 * sen;
    refresca(R); const lomo = gal * mov * .085 * Math.sin(f + .6) + sen * -.8 - (p.pec - p.cad * (1 - sen)) * -.75 * (1 - sen) * (1 - ech) + clamp(-this.aa * .012, -.07, .09) * -1;
    giraEje(R, X, lomo); giraEje(R, Z, clamp(v * this.ww * .045, -.26, .26)); giraEje(R, Z, mov * (1 - gal) * .03 * Math.sin(f)); giraEje(R, U, mov * (1 - gal) * .04 * Math.cos(f)); cuelga(R);
    const flex = gal * mov * .13 * Math.cos(f + .4), curva = clamp(this.ww * .07, -.3, .3); for (const n of ['Spine', 'Spine1', 'Spine2']) { this.gira(n, flex * .5 + sen * .1, X); this.gira(n, curva / 3, U); } cuelga(b.Spine);
    // patas
    const y = this.g.position.y; for (let j = 0; j < 4; j++) {
      const l = this.patas[j], fa = (a.f[j] + (c.f[j] - a.f[j]) * q) % 1, u = (this.f - fa + 2) % 1, ap = u < D, s = ap ? .5 - u / D : -.5 + suave(0, 1, (u - D) / (1 - D)), sw = ap ? 0 : Math.sin((u - D) / (1 - D) * Math.PI), lar = L * esc * D * mov;
      let tx = l.casa.x * (1 - gal * .35 * mov), ty = l.casa.y + sw * alto * mov, tz = l.casa.z + s * lar + (l.del ? .0 : .03) * mov, inc = mov * (ap ? (-s) * .55 * (l.del ? .5 : 1) : sw * (l.del ? 1.1 : .75) + .1);
      if (sen > .01 && !l.del) { tx += l.s * .05 * sen; tz += .36 * sen; inc -= 1.5 * sen; } if (sen > .01 && l.del) { tz += -.02 * sen; }
      if (ech > .01) { tx += l.s * .035 * ech; tz += (l.del ? .16 : .27) * ech; ty -= .012 * ech; inc -= (l.del ? 1.3 : 1.5) * ech; }
      l.T.set(tx, ty, tz).applyMatrix4(this.g.matrixWorld);
      const firme = ap && mov > .5 || mov <= .5; // el apoyo queda clavado en el mundo
      if (firme) { if (!l.con) { l.con = true; l.L.copy(l.T); l.paso = 0; } const dx = l.L.x - l.T.x, dz = l.L.z - l.T.z, d = Math.hypot(dx, dz); if (d > (mov > .5 ? .6 : .09) && !l.paso) { if (mov > .5) l.L.copy(l.T); else { l.paso = 1; l.P.copy(l.L); } } if (l.paso) { l.paso = Math.max(0, l.paso - dt / .22); const e = 1 - l.paso; vb.copy(l.P).lerp(l.T, e); vb.y = l.T.y + Math.sin(e * Math.PI) * .06; l.T.copy(vb); if (!l.paso) l.L.copy(l.T); } else { l.T.x = l.L.x; l.T.z = l.L.z; } } else if (l.con) { l.con = false; l.paso = 0; }
      if (l.clav) { this.gira(l.clav.name.replace('dog_', ''), clamp(-(s * mov) * .55 * (lar / .4) - ech * .35, -.6, .6), X); cuelga(l.clav); }
      const tob = va.copy(l.of).applyAxisAngle(Beast.EX, inc).applyAxisAngle(U, this.g.rotation.y).add(l.T); vb.copy(tob); if (vb.y < y + .035) vb.y = y + .035; l.M ??= V(); l.M.copy(vb);
      vg.copy(Z).multiplyScalar(l.del ? -1 : 1).addScaledVector(X, l.s * (l.del ? .15 : .25 + ech * .5 + sen * .3)); if (ech > .3) vg.addScaledVector(U, l.del ? .2 : .4 * ech);
      refresca(l.a); refresca(l.b); refresca(l.c); ik2(l.a, l.b, l.c, l.M, vg, 1);
      qb.setFromAxisAngle(U, this.g.rotation.y).multiply(qa.setFromAxisAngle(Beast.EX, inc)).multiply(l.q); orienta(l.c, qb); refresca(l.d); if (this.mide) { l.d.getWorldPosition(vb); if (firme && !l.paso && l.mx != null) this.desliz += Math.hypot(vb.x - l.mx, vb.z - l.mz); if (firme && !l.paso) { l.mx = vb.x; l.mz = vb.z; } else l.mx = null; }
    }
    // cuello y cabeza: compensan el lomo, miran, olfatean y ladran
    const gir = this.mira(dt, h, 1.3), lad = p.lad * Math.pow(Math.max(0, Math.sin(t * 7.5)), 3) + this.jaw, olf = p.olf * Math.sin(t * 11) * .03 + p.com * Math.sin(t * 9) * .1, cue = p.cue - lomo * .75 + olf - lad * .14 + mov * .035 * Math.sin(f * 2) + resp * 2; 
    for (const n of ['Neck1', 'Neck2']) { this.gira(n, cue * (n === 'Neck1' ? .62 : .38), X); this.gira(n, gir * .3, U); } this.gira('Head', p.cab - p.cue * .35 + lad * .2 + p.olf * .2, X); this.gira('Head', gir * .4, U); this.gira('Head', -gir * .12 + (an === 'quieto' && h.lk ? .16 * suave(.4, .9, Math.sin(t * .6)) : 0), Z); cuelga(b.Head);
    this.gira('Xtra_Mouth', clamp(lad * .55 + p.jad * (.16 + .05 * Math.sin(t * 14)) + p.com * .2 * (1 + Math.sin(t * 13)), 0, .6), X); this.gira('Ear_L', -p.ore * .15 + gal * .5, X); this.gira('Ear_R', -p.ore * .15 + gal * .5, X);
    const col = Math.sin(t * p.cf) * p.ca * (h.contento ? 1.8 : 1); this.gira('Tail', p.co * .8 + Math.min(1, sen * 1.7) * 1.5 + ech * .6, X); this.gira('Tail', col * .5, U); for (const n of ['Tail1', 'Tail2', 'Tail3']) { this.gira(n, p.co * .28 + Math.min(1, sen * 1.7) * .16 + ech * .25, X); this.gira(n, Math.sin(t * p.cf - (+n[4] || 1) * .7) * p.ca * .5, U); }
  }
  ganso(dt, an, h) {
    const t = this.T, X = this.x, Z = this.z, U = Beast.U, b = this.b, v = this.vv, mov = clamp(v / .15, 0, 1), run = suave(1.2, 2.2, v), D = .62 - run * .2, L = .3 + v * .16; this.f = (this.f + v * dt / L) % 1; const f = this.f * 6.2832, ata = an === 'ataca' || an === 'aletea' || an === 'corre' ? 1 : 0, ale = an === 'alerta' ? 1 : 0, dor = an === 'duerme' || an === 'sentado' ? 1 : 0, com = an === 'come' || an === 'olfatea' ? 1 : 0;
    const s = this.s ||= { a: 0, e: 0, d: 0, c: 0 }; s.a = damp(s.a, ata, 6, dt); s.e = damp(s.e, ale, 6, dt); s.d = damp(s.d, dor, 3, dt); s.c = damp(s.c, com, 5, dt);
    // contoneo: el cuerpo se vuelca sobre la pata que apoya
    const R = this.raiz; R.position.y = this.y0 - .012 - s.d * .17 + Math.abs(Math.sin(f)) * .012 * mov; R.position.x += Math.sin(f + .5) * .028 * mov; refresca(R); giraEje(R, Z, Math.sin(f + .5) * -.15 * mov); giraEje(R, U, Math.cos(f + .5) * .12 * mov); giraEje(R, X, -s.e * .16 + s.a * .1 + s.c * .22 + clamp(-this.aa * .01, -.08, .08)); cuelga(R);
    const y = this.g.position.y; this.patas.forEach((l, j) => { const u = (this.f + j * .5) % 1, ap = u < D, q = ap ? .5 - u / D : -.5 + suave(0, 1, (u - D) / (1 - D)), sw = ap ? 0 : Math.sin((u - D) / (1 - D) * Math.PI), lar = L * D * mov, inc = mov * (ap ? Math.max(0, -q) * .7 : sw * .9); l.T.set(l.casa.x * .8, l.casa.y + .004 + sw * .06 * mov, l.casa.z + .02 + q * lar + s.d * .02).applyMatrix4(this.g.matrixWorld);
      const firme = ap || mov < .5; if (firme) { if (!l.con) { l.con = true; l.L.copy(l.T); } const d = Math.hypot(l.L.x - l.T.x, l.L.z - l.T.z); if (d > .12) l.L.copy(l.T); l.T.x = l.L.x; l.T.z = l.L.z; } else l.con = false;
      l.M ??= V(); l.M.copy(l.of).applyAxisAngle(Beast.EX, inc + s.d * .9).applyAxisAngle(U, this.g.rotation.y).add(l.T); if (l.M.y < y + .02) l.M.y = y + .02; refresca(l.a); refresca(l.b); refresca(l.c); ik2(l.a, l.b, l.c, l.M, vg.copy(Z).addScaledVector(X, l.s * .2), 1); qb.setFromAxisAngle(U, this.g.rotation.y).multiply(qa.setFromAxisAngle(Beast.EX, inc)).multiply(l.q); orienta(l.c, qb); refresca(l.d); if (this.mide) { l.d.getWorldPosition(vb); if (firme && l.mx != null) this.desliz += Math.hypot(vb.x - l.mx, vb.z - l.mz); if (firme) { l.mx = vb.x; l.mz = vb.z; } else l.mx = null; } });
    // la cabeza queda quieta mientras el cuerpo avanza y después se adelanta de golpe
    const gir = this.mira(dt, h, 1.8), cab = mov * (1 - s.a) * .16 * Math.sin(f * 2), est = s.a * (.75 + .12 * Math.sin(t * 8)) + s.c * 1.5 + s.c * Math.sin(t * 7) * .12 - s.e * .12 + cab; this.gira('Neck', est * .55 + s.d * -.2, X); this.gira('Neck', gir * .3, U); this.gira('Neck1', est * .45 + s.d * .5, X); this.gira('Neck1', gir * .3 + s.d * 1.1, U); this.gira('Neck2', -est * .35 + Math.sin(t * .9) * .04, X); this.gira('Neck2', gir * .25, U); this.gira('Head', -est * .55 - s.a * .1 + s.d * .3, X); this.gira('Head', gir * .25 + (mov < .3 && !s.d ? Math.sin(t * .7) * Math.sin(t * .23) * .5 : 0), U); cuelga(b.Head); this.gira('Mouth', clamp(this.jaw * .5 + s.a * .22 * (1 + Math.sin(t * 9)), 0, .6), X);
    // El modelo trae las alas pegadas al cuerpo: al enojarse se despliegan unas propias.
    for (const w of this.alas) { const q = s.a, bat = Math.sin(t * 21); w.o.visible = q > .05; w.o.scale.set(q, 1, .55 + .45 * q); w.o.rotation.set(-.12 - bat * .12, 0, w.d * (.35 + bat * .75)); w.p.rotation.z = w.d * (.1 - Math.sin(t * 21 - 1) * .55); } this.gira('Tail', -s.a * .3 + Math.sin(t * 9) * .1 * suave(.8, 1, Math.sin(t * .5)), X);
  }
  nivel(tol) { for (const o of this.mallas) { const f = o.geometry.userData.niveles; if (f) o.geometry = f[o.userData.nv = elegir(f, tol, o.userData.nv || 0)].g; } }
  dispose() { this.g.traverse(o => { if (o.isSkinnedMesh) o.skeleton?.dispose(); }); }
}
Beast.U = new T.Vector3(0, 1, 0); Beast.EX = new T.Vector3(1, 0, 0);
