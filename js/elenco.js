// El elenco de la noche: ladrones, policías, patrullero, guardianes y lo que se cae al piso.
// Lee la foto de la simulación (docs/contratos.md) y prepara para cada cuerpo los puntos que tiene que tocar.
import { T, mesh, std, glb } from './kit.js';
import { Person, Beast } from './actors.js';
import { clamp, damp, suave, ang } from './pose.js';
import { car } from './world.js';
import { THIEF } from './data.js';
import { FH } from './sim.js';
export const NOMASK = ['volta', 'delivery', 'profe', 'ruth'];
const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), U = new T.Vector3(0, 1, 0), fr = new T.Frustum(), m4 = new T.Matrix4(), bola = new T.Sphere(new T.Vector3(), 1.4);
const COP = ['x', 'z', 'r', 'an', 'y', 'sx']; // formato viejo: lista
const comoCop = q => { if (!Array.isArray(q)) return q; const o = {}; COP.forEach((k, i) => o[k] = q[i]); o.y = q[4]; o.up = q[4] > 1.4 ? 1 : 0; return o; };
const G9 = 9.81;

// Cuerpo rígido liviano para lo que se suelta: gravedad, rebote, rozamiento y se acuesta sobre una cara.
class Suelto {
  constructor(i, V, caja, piso, vx, vz) { this.i = i; this.V = V; this.c = caja; this.piso = piso; this.t = 0; this.q = V.quaternion.clone(); this.p = new T.Vector3(0, caja[1] / 2, 0).applyQuaternion(this.q).add(V.position); this.v = new T.Vector3(vx, 1.1, vz); this.w = new T.Vector3((Math.random() - .5) * 7, (Math.random() - .5) * 3, (Math.random() - .5) * 7); this.golpes = 0; }
  alto() { let h = 0; for (let k = 0; k < 3; k++) { va.set(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0).applyQuaternion(this.q); h += Math.abs(va.y) * this.c[k] / 2; } return h; }
  paso(dt, golpe) {
    this.t += dt; if (this.quieto) return; const n = Math.max(1, Math.ceil(dt / .016)); dt /= n;
    for (let j = 0; j < n; j++) {
      this.v.y -= G9 * dt; this.p.addScaledVector(this.v, dt); const w = this.w.length(); if (w > 1e-3) this.q.premultiply(q0.setFromAxisAngle(va.copy(this.w).multiplyScalar(1 / w), w * dt)).normalize();
      const h = this.alto(), y = this.piso + h; if (this.p.y < y) { this.p.y = y; if (this.v.y < -.5) { golpe?.(this, -this.v.y); this.golpes++; } this.v.y = this.v.y < -.45 ? -this.v.y * .28 : 0; const f = Math.exp(-dt * 9); this.v.x *= f; this.v.z *= f; this.w.multiplyScalar(Math.exp(-dt * 10));
        // se acomoda en la cara más cercana al piso
        let b = 0, bi = 1; for (let k = 0; k < 3; k++) { va.set(+(k === 0), +(k === 1), +(k === 2)).applyQuaternion(this.q); if (Math.abs(va.y) > Math.abs(b)) { b = va.y; bi = k; } } va.set(+(bi === 0), +(bi === 1), +(bi === 2)).applyQuaternion(this.q); q0.setFromUnitVectors(va, vb.set(0, Math.sign(b) || 1, 0)); this.q.premultiply(q1.identity().slerp(q0, 1 - Math.exp(-dt * 13)));
        if (this.v.lengthSq() < .004 && Math.abs(b) > .9995) { this.quieto = 1; } }
    }
    this.V.quaternion.copy(this.q); this.V.position.copy(this.p).sub(va.set(0, this.c[1] / 2, 0).applyQuaternion(this.q));
  }
}

export class Elenco {
  constructor(v) { this.v = v; this.sueltos = new Map(); this.held = new Set(); this.caja = []; this.x = []; this.xc = []; this.hand = []; }
  // medida real de cada objeto robable
  medida(i) { return this.caja[i] ||= (() => { const V = this.v.W.lootV[i], q = V.quaternion.clone(), p = V.position.clone(), e = V.scale.x, vis = V.visible; V.quaternion.identity(); V.position.set(0, 0, 0); V.scale.setScalar(1); V.updateMatrixWorld(true); const b = new T.Box3().setFromObject(V), s = b.getSize(new T.Vector3()); V.quaternion.copy(q); V.position.copy(p); V.scale.setScalar(e || 1); V.updateMatrixWorld(true); return [s.x, Math.max(.03, s.y), s.z, b.min.y]; })(); }
  async persona(i, id) {
    const v = this.v, X = THIEF[id], p = v.people[i] = new Person({ model: X.m, tint: X.tint, mask: !NOMASK.includes(id), walk: X.walk, funny: X.tier === 1, alt: i % 2, id }); p.id = id; p.g.visible = false; await p.init(); v.G.add(p.g); this.rayos(p, X.tier);
    if (p.hand) { const c = (await glb('m/crowbar_01')).scene.clone(true), w = new T.Group(); w.add(c); w.scale.setScalar(100); w.position.set(9, 1, 0); w.rotation.set(1.57, 0, 1.4); w.visible = false; p.hand.add(w); p.bar = w; } return p;
  }
  // silueta que se ve a través de las paredes cuando mirás un piso sin techo
  rayos(p, tier) { const m = (this.xm ||= {})[tier] ||= new T.MeshBasicMaterial({ color: [0, '#5a4708', '#66330c', '#6b1210'][tier], blending: T.AdditiveBlending, depthFunc: T.GreaterDepth, depthWrite: false, fog: false }); const l = []; p.m.traverse(o => { if (o.isSkinnedMesh && o.visible) l.push(o); }); p.xr = l.map(o => { const x = new T.SkinnedMesh(o.geometry, m); x.bind(o.skeleton, o.bindMatrix); x.position.copy(o.position); x.quaternion.copy(o.quaternion); x.scale.copy(o.scale); x.renderOrder = 1; o.renderOrder = 2; x.frustumCulled = false; x.visible = false; o.parent.add(x); return x; }); }
  util(p, k) { // notebook, celular y esposas: se crean cuando hacen falta
    const u = p.ut ||= {}; if (u[k]) return u[k]; const M = Elenco.M ||= { neg: std('#16181c', .4, .4), pan: new T.MeshStandardMaterial({ color: '#0a1a12', emissive: '#4dffa0', emissiveIntensity: 1.6 }), met: std('#d4d9de', .25, .95) }; const g = new T.Group();
    if (k === 'compu') { g.add(mesh(new T.BoxGeometry(.3, .014, .21), M.neg, 0, 0, 0)); const s = new T.Group(); s.position.set(0, .006, .1); s.rotation.x = .32; s.add(mesh(new T.BoxGeometry(.3, .2, .01), M.neg, 0, .1, 0), (() => { const q = mesh(new T.PlaneGeometry(.27, .17), M.pan, 0, .1, -.007, false); q.rotation.y = Math.PI; return q; })()); g.add(s); g.position.set(.03, 1.0, .36); p.g.add(g); }
    if (k === 'celu') { g.add(mesh(new T.BoxGeometry(7, 14, .9), M.neg, 0, 0, 0), mesh(new T.PlaneGeometry(6, 12.6), M.pan, 0, 0, .5, false)); g.position.set(9, 3, 0); g.rotation.set(0, 1.57, 0); p.hand.add(g); }
    if (k === 'esposas') { for (const s of [-1, 1]) { const t = mesh(new T.TorusGeometry(.036, .008, 6, 14), M.met, s * .045, 0, 0); t.rotation.x = 1.3; g.add(t); } g.add(mesh(new T.BoxGeometry(.06, .01, .01), M.met)); p.g.add(g); }
    return u[k] = g;
  }
  muestra(p, k, on) { if (on || p.ut?.[k]) this.util(p, k).visible = on; }
  async prepara(S) {
    const v = this.v, L = v.L; this.limpia(); v.people = []; v.holo = null; await Promise.all(L.waves.map((w, i) => this.persona(i, w[0]))); v.cops = await Promise.all(['Police_Male_01', 'Police_Male_07'].map(m => new Person({ model: m, rol: 'poli' }).init())); for (const c of v.cops) { c.g.visible = false; v.G.add(c.g); }
    v.pcar = this.patrullero(); v.pcar.visible = false; v.G.add(v.pcar); v.mobs = [];
    for (const m of S.mobs) { let o; if (m.t === 'perro' || m.t === 'gansos') { o = await new Beast(m.t).init(); v.G.add(o.g); } else if (m.t === 'garita') { o = await new Person({ model: 'Security_Male_01', rol: 'poli' }).init(); v.G.add(o.g); } else o = { dv: [...v.dv.values()].find(w => w.d.uid === m.d.uid) }; o.t = m.t; v.mobs.push(o); }
    if (S.dev.some(d => d.t === 'holograma')) { v.holo = await new Person({ model: 'Business_Female_03' }).init(); v.holo.g.traverse(m => { if (m.isMesh) { m.material = new T.MeshBasicMaterial({ color: '#4fd4ff', transparent: true, opacity: .3, blending: T.AdditiveBlending, depthWrite: false }); m.castShadow = false; } }); v.holo.g.visible = false; v.G.add(v.holo.g); }
  }
  limpia() { const v = this.v; for (const p of [...v.people, ...v.cops, ...v.mobs, v.holo]) if (p?.g) { v.G.remove(p.g); p.dispose?.(); } if (v.pcar) { v.G.remove(v.pcar); v.pcar = null; } this.sueltos.clear(); this.held.clear(); }
  // El patrullero lleva puertas que se abren del lado de la casa. El auto mira hacia -x.
  patrullero() {
    const c = car('#e9ecef', true), blanco = std('#e9ecef', .28, .35, { envMapIntensity: 1.6 }), vid = std('#0a0d12', .08, .6), osc = std('#0b0c0e', .9); c.puertas = []; const letra = c.children.find(o => o.material?.map?.isCanvasTexture)?.material;
    for (const [x0, x1] of [[.12, .98], [-.86, .06]]) { const w = x1 - x0, h = new T.Group(); h.position.set(x0, .36, -.905); h.add(mesh(new T.BoxGeometry(w, .6, .045), blanco, w / 2, .3, 0), mesh(new T.BoxGeometry(w * .8, .32, .03), vid, w / 2 - (x0 < 0 ? -.05 : .05), .77, .01), mesh(new T.BoxGeometry(.16, .03, .03), osc, w - .14, .5, -.03)); if (letra) { const g = new T.PlaneGeometry(w - .01, .42), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, (1.05 - (uv.getX(i) ? x0 : x1)) / 2.1); const d = mesh(g, letra, w / 2, .35, -.025, false); d.rotation.y = Math.PI; h.add(d); } const hueco = mesh(new T.BoxGeometry(w - .04, .98, .02), osc, (x0 + x1) / 2, .84, -.874, false); hueco.visible = false; c.add(h, hueco); c.puertas.push({ h, hueco, k: 0, m: 0 }); }
    c.ruedas = c.children.filter(o => o.geometry?.type === 'CylinderGeometry' && Math.abs(o.position.y - .3) < .02); for (const r of c.ruedas) r.rotation.order = 'XYZ'; return c;
  }
  lod(p) { const c = this.v.S.active, g = p.g.position; bola.center.set(g.x, g.y + .9, g.z); const d = c.position.distanceTo(g); p.lod = !fr.intersectsSphere(bola) ? 2 : d > 30 ? 1 : 0; }
  // cuánto hay que levantar el cuerpo para pasar una ventana, y en qué parte del cruce está (de -1 a 1)
  cruce(x, z, r, ops, o0) { o0.y = 0; o0.u = null; for (const V of this.v.W.ops) { const o = V.o; if (o.t !== 'window' || !ops[o.i]) continue; const a = o.o === 'h' ? z - o.z : x - o.x, b = o.o === 'h' ? x - o.x : z - o.z; if (Math.abs(b) < o.w / 2 + .1 && Math.abs(a) < .75) { const f = o.o === 'h' ? Math.cos(r) : Math.sin(r), k = 1 - Math.abs(a) / .75; o0.y = .54 * Math.min(1, k * 1.8) ** 1.4; o0.u = a / .75 * (f < 0 ? -1 : 1); } } return o0; }
  escalon(x, z) { // altura del escalón bajo un punto del mundo, o null
    for (const o of this.v.L.ops) { if (o.t !== 'stair') continue; const m = .3; if (x < o.rx0 - m || x > o.rx0 + o.w + m || z < o.rz0 - m || z > o.rz0 + o.d + m) continue; const lar = o.dir === 'e' || o.dir === 'w', T0 = lar ? o.w : o.d, u = lar ? x - o.rx0 : z - o.rz0, s = o.dir === 'e' || o.dir === 's' ? u : T0 - u, n = 15, i = Math.floor(s / T0 * n); return i < 0 ? .022 : i >= n ? FH + .02 : FH * (i + 1) / n; } return null;
  }
  abertura(h) { const O = this.v.g.ops; if (h.op >= 0 && O[h.op]) return O[h.op]; let b = null, d = 1.3; for (const o of O) { if (o.t === 'arch' || o.t === 'stair' || o.t === 'pipe') continue; const k = Math.hypot(o.x - h.sx, o.z - h.z); if (k < d) { d = k; b = o; } } return b; }
  local(p, x, y, z, o) { const r = p.g.rotation.y, dx = x - p.g.position.x, dz = z - p.g.position.z; o[0] = dx * Math.cos(r) - dz * Math.sin(r); o[1] = y - p.g.position.y; o[2] = dx * Math.sin(r) + dz * Math.cos(r); return o; }
  // Puntos de contacto con el entorno según lo que hace. Devuelve cuánto retirar el cuerpo para no meterse en la pared.
  entorno(p, h, x, an) {
    x.mano = null; x.plano = null; x.cano = null; x.muro = null; x.u = null; x.alturaEn = null; x.manoMundo = null; x.vuelve = false; let atras = 0; const r = h.r, fx = Math.sin(r), fz = Math.cos(r);
    if (h.pk === 'stair' || h.an === 'escalera') { x.alturaEn = this.escFn ||= (a, b) => this.escalon(a, b); return 0; }
    if (an === 'fuerza' || an === 'palanca' || an === 'abre') { const o = this.abertura(h); if (o) { const ox = this.v.g.rx(o.x), D = Math.abs((ox - h.x) * (o.o === 'v') + (o.z - h.z) * (o.o === 'h')), ve = o.t === 'door' ? .5 : .5; atras = clamp(ve - D, 0, .4); x.plano = D + atras; const s = o.w / 2 - .19, hx = ox + (o.o === 'h' ? s : 0), hz = o.z - (o.o === 'v' ? s : 0); const m = x.m0 ||= [0, 0, 0]; if (o.t === 'door') { m[3] = hx; m[4] = hz; m[5] = o.y0 + 1.03; } else { m[3] = NaN; m[5] = o.t === 'window' ? .96 : 1.02; } x.mano = m; } }
    if (h.pk === 'pipe') { for (const o of this.v.L.ops) if (o.t === 'pipe') { const px = o.x + o.nx * .19, pz = o.z + o.nz * .19, d = (px - h.x) * fx + (pz - h.z) * fz; if (Math.hypot(px - h.x, pz - h.z) < .4) { atras = clamp(.37 - d, 0, .3); x.cano = d + atras; } } x.sube = h.y - (h.up ? 0 : 0); }
    else if (an === 'trepa' || an === 'baja') { x.muro = this.v.W.FH - h.y; x.vuelve = an === 'baja'; }
    if (an === 'roba') { const lk = h.lk, d = lk ? Math.hypot(lk[0] - h.x, lk[1] - h.z) : .5; x.lejos = clamp(d, .34, .62); x.alt = h.alt; let b = 1.4, bi = -1; this.v.L.loot.forEach((l, i) => { const e = Math.hypot(this.v.g.rx(l.x) - h.x, l.z - h.z); if (e < b && !this.held.has(i) && !!l.up === !!h.up) { b = e; bi = i; } }); x.ancho = bi < 0 ? .3 : clamp(this.medida(bi)[0], .08, .7); if (x.alt == null) x.alt = bi < 0 ? .7 : (this.v.L.loot[bi].y || 0) + this.medida(bi)[1] * .4; }
    return atras;
  }
  sync(s, dt, t, lv) {
    const v = this.v, { W, S, L, g } = v, cam = S.active; fr.setFromProjectionMatrix(m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const piso = (sx, z, up) => up ? .02 : g.roomAt(sx, z) >= 0 ? .022 : Math.abs(z) < L.lot[1] / 2 ? .015 : 0;
    const P = s.police, zc = W.bounds.zF + 5.2; this.auto(P, dt, t, zc); const pc = v.pcar.position, tor = [], ahora = this.tmp ||= new Set(); ahora.clear();
    s.th.forEach((h, i) => {
      const p = v.people[i]; if (!p) return; const x = this.x[i] ||= {}, ph = h.ar?.ph; if (p.cur == null) { p.sale = 0; p.at = 0; p.rr = h.r; p.dy = 0; p.ly = null; }
      let vis = h.st !== 'fin' && ph !== 'auto' && !(ph === 'sube' && h.ar.k > .97);
      // al irse sigue caminando por la vereda en lugar de esfumarse
      if (h.st === 'fin' && p.vis && !ph && p.sale !== 2) { p.sale = 1; p.st = 0; } if (h.st !== 'fin') p.sale = 0;
      if (p.sale === 1) { p.st += dt; const a = p.rr, vv = Math.max(1.2, p.vv || 1.2); p.g.position.x += Math.sin(a) * vv * dt; p.g.position.z += Math.cos(a) * vv * dt; if (p.st > 5) p.sale = 2; else { p.g.visible = true; this.lod(p); p.anima(dt, SALE, x); this.objetos(p, h, dt, ahora, lv); return; } }
      p.vis = vis; p.g.visible = vis && !(h.up && !lv); { const q = lv < 2 && h.inside && !S.cctv && vis; if (q !== p.xo) { p.xo = q; for (const o of p.xr || []) o.visible = q; } } if (!vis) return;
      let an = h.fall && h.an !== 'levanta' && h.an !== 'tropieza' ? 'cae' : h.an || 'camina'; if (an === 'escalera') an = h.v > 2 ? 'corre' : 'camina'; if (h.st === 'hackea') an = 'hackea'; const hp = h.pk ? NADA : this.cruce(h.sx, h.z, h.r, s.ops, this.hp ||= {}); if (hp.u != null && hp.y > .04 && !h.fall && h.st !== 'fuerza') an = 'salta';
      let d = ang(h.r - (p.rr ?? h.r)); p.rr = (p.rr ?? h.r) + d * Math.min(1, dt * 16); p.g.rotation.y = p.rr;
      const atras = this.entorno(p, h, x, an); p.at = damp(p.at || 0, atras, 9, dt); if (hp.u != null) { x.u = hp.u; x.marco = .95 - hp.y; }
      p.g.position.set(h.x - Math.sin(h.r) * p.at, piso(h.sx, h.z, h.up) + h.y + (h.st === 'trepa' ? 0 : hp.y), h.z - Math.cos(h.r) * p.at);
      if (x.alturaEn) p.g.position.y = h.y + .02;
      if (p.zap > 0) { p.zap -= dt; p.g.position.x += (Math.random() - .5) * .05; p.g.position.z += (Math.random() - .5) * .05; p.hk = Math.max(p.hk || 0, .5); }
      // caída desde el caño: gravedad continua hasta tocar el piso
      if (h.fall && (p.ly ?? h.y) - h.y > .8) { p.dy = p.ly - h.y; p.vy = 0; } p.ly = h.y; if (p.dy > 0) { p.vy += G9 * dt; p.dy = Math.max(0, p.dy - p.vy * dt); p.g.position.y += p.dy; if (!p.dy) v.onLand?.(h); }
      if (ph === 'sube') this.alAsiento(p, x, h.ar.k, pc, .5); else x.sube ??= 0; if (x.mano) { const m = x.mano; if (m[3] === m[3]) this.local(p, m[3], m[5] + (h.up ? 0 : 0), m[4], m); else { m[0] = -.02; m[1] = m[5]; m[2] = x.plano; } if (Math.abs(m[0]) > .55) m[0] = Math.sign(m[0]) * .55; }
      if (h.carga == null) h.carga = !h.carry.length ? 0 : (L.loot[h.carry[0]].manos || (Math.max(...this.medida(h.carry[0]).slice(0, 3)) > .42 ? 2 : 1)); if (h.carga) x.ancho = clamp(this.medida(h.carry[0])[0] * this.escala(h.carry[0]), .12, .66);
      p.shake = h.st === 'detenido' && ph !== 'rinde' ? 0 : Math.max(0, (h.fear - 55) / 45); if (p.bar) p.bar.visible = an === 'palanca' || an === 'trabaja' || an === 'corta'; this.lod(p); this.muestra(p, 'compu', an === 'hackea'); this.muestra(p, 'celu', an === 'selfie');
      const q = p.est ||= {}; q.an = ph === 'sube' ? 'auto' : ph === 'esposa' ? 'esposado' : ph === 'escolta' ? 'escoltado' : ph && h.an === 'detenido' ? ph : an; q.fall = h.fall; q.prog = h.prog; q.alt = h.alt; q.carga = ph ? 0 : h.carga; q.ar = h.ar; q.lk = h.lk; q.tr = h.tr; p.anima(dt, q, x);
      const es = ph && ph !== 'rinde' && ph !== 'rodillas' && !(ph === 'esposa' && h.ar.k < .5) || an === 'atado'; if (es || p.ut?.esposas) { const e = this.util(p, 'esposas'); e.visible = es; if (es) { p.hand.getWorldPosition(va); p.handL.getWorldPosition(vb); e.position.copy(p.g.worldToLocal(va.add(vb).multiplyScalar(.5))); } }
      this.efectos(p, h, dt, t); this.objetos(p, h, dt, ahora, lv); if (p.g.visible && (!h.flee && (h.an === 'camina' || h.an === 'sigilo' || h.an === 'observa') || h.an === 'trabaja' || h.an === 'palanca')) tor.push([h, p]);
    });
    this.caidos(s, dt, ahora, lv);
    const cp = cam.position; tor.sort((a, b) => (a[0].x - cp.x) ** 2 + (a[0].z - cp.z) ** 2 - (b[0].x - cp.x) ** 2 - (b[0].z - cp.z) ** 2); S.torch.forEach((l, i) => { const q = tor[i]; if (!q) { l.intensity = 0; return; } const [h, p] = q, a = p.rr + Math.sin(t * 1.3 + i) * .25; l.position.set(h.x + Math.sin(p.rr) * .3 + Math.cos(p.rr) * -.2, 1.25 + h.y, h.z + Math.cos(p.rr) * .3 + Math.sin(p.rr) * .2); l.target.position.set(h.x + Math.sin(a) * 4, h.y + .2, h.z + Math.cos(a) * 4); l.intensity = 34; });
    this.guardianes(s, dt, t);
    v.cops.forEach((c, i) => { const q = P && P.st !== 'viene' && P.cops[i] && comoCop(P.cops[i]); if (!q || q.vis === false) { c.g.visible = false; c.cur = null; return; } this.policia(c, q, i, s, dt, t, lv, piso, pc); });
  }
  // Entra al asiento: se agacha, gira hacia la trompa y se sienta. Al revés para bajar.
  alAsiento(p, x, k, pc, dx) { const e = suave(.3, .85, k); x.sube = k; const g = p.g.position; g.x += (pc.x + dx - g.x) * e; g.z += (pc.z - .38 - g.z) * e; g.y += (-.16 - g.y) * e; p.g.rotation.y = p.rr + ang(-Math.PI / 2 - p.rr) * suave(.25, .8, k); }
  escala(c) { const m = this.medida(c); return Math.min(1, 1.15 / m[1], .95 / Math.max(m[0], m[2])); }
  objetos(p, h, dt, ahora, lv) {
    h.carry.forEach((c, k) => {
      ahora.add(c); const V = this.v.W.lootV[c], m = this.medida(c), e = this.escala(c), r = p.g.rotation.y, un = h.carga === 1; this.sueltos.delete(c); p.hand.getWorldPosition(va); p.handL.getWorldPosition(vb);
      if (k) { vc.copy(vb); vc.y -= m[1] * e * .5; vc.x += Math.cos(r) * .1; vc.z -= Math.sin(r) * .1; } else if (un) { vc.copy(va); vc.y -= m[1] * e * .55; vc.x += Math.sin(r) * (.05 + m[2] * e * .3); vc.z += Math.cos(r) * (.05 + m[2] * e * .3); } else { vc.copy(va).add(vb).multiplyScalar(.5); vc.y -= Math.min(m[1] * e * .45, .5); const a = m[2] * e / 2 + .02; vc.x += Math.sin(r) * a; vc.z += Math.cos(r) * a; }
      V.tk = this.held.has(c) ? Math.min(1, (V.tk ?? 1) + dt / .35) : 0; q0.setFromAxisAngle(U, r + Math.PI); if (V.tk < 1) { const f = 1 - Math.exp(-dt * (6 + 22 * V.tk)); V.position.lerp(vc, f); V.quaternion.slerp(q0, f); V.scale.setScalar(V.scale.x + (e - V.scale.x) * f); } else { V.position.copy(vc); V.quaternion.copy(q0); V.scale.setScalar(e); }
      V.visible = p.g.visible; V.vx = Math.sin(r) * (p.vv || 0); V.vz = Math.cos(r) * (p.vv || 0); V.pis = p.g.position.y - (p.dy || 0);
    });
  }
  caidos(s, dt, ahora, lv) {
    const v = this.v, L = v.L; for (const c of this.held) if (!ahora.has(c) && !s.loot[c]) { const V = v.W.lootV[c]; this.sueltos.set(c, new Suelto(c, V, this.medida(c).map(k => k * V.scale.x), (V.pis || 0) + .01, (V.vx || 0) * .6, (V.vz || 0) * .6)); } this.held.clear(); for (const c of ahora) this.held.add(c);
    L.loot.forEach((l, i) => {
      const V = v.W.lootV[i]; if (this.held.has(i)) { V.h = 1; return; } const q = this.sueltos.get(i), ver = !s.loot[i] && !(l.up && !lv) && !v.list?.some(d => d.t === 'caja' && d.loot === i);
      if (q) { q.paso(dt, this.golpe); V.visible = !s.loot[i]; const en = s.sueltos?.[i]; if (en && q.quieto) { q.p.x = damp(q.p.x, en[0], 3, dt); q.p.z = damp(q.p.z, en[1], 3, dt); } if (!s.sueltos && q.t > 6) { const k = Math.max(0, 1 - (q.t - 6) * 3); V.scale.setScalar(Math.max(.001, k)); if (!k) { this.sueltos.delete(i); V.h = 1; } } if (this.sueltos.has(i)) return; }
      if (V.h || V.drop) { V.position.set(v.g.rx(l.x), l.y + .02 + v.g.fy(l.x), l.z); V.rotation.set(0, l.r, 0); V.scale.setScalar(1); V.h = 0; } V.visible = ver;
    });
  }
  golpe = (q, f) => { this.v.fx.burst(q.p.x, q.piso + .05, q.p.z, Math.min(8, 2 + f * 2 | 0), { c: '#b9ad98', v: .8, up: .8, l: .4, s: .035, i: .5 }); this.v.onThud?.(q.i, f, q.p); };
  efectos(p, h, dt, t) {
    const F = this.v.fx, r = p.rr; if (h.fall > .3 && !p.dy && Math.random() < dt * 9) { const a = t * 5; F.burst(h.x + Math.cos(a) * .3 - Math.sin(r) * .7, h.y + .55, h.z + Math.sin(a) * .3 - Math.cos(r) * .7, 1, { c: '#ffe45a', v: .15, up: .4, l: .7, s: .06, g: 0, i: 2.4 }); }
    if (h.st === 'hackea' && Math.random() < dt * 14) F.burst(h.x + Math.sin(r) * .4, h.y + 1.15, h.z + Math.cos(r) * .4, 1, { cs: ['#3dff8a', '#38d0ff'], v: .25, up: .9, l: .9, s: .05, g: -1, i: 2 }); if (h.glit && Math.random() < dt * 22) F.burst(h.x, h.y + 1 + Math.random() * .8, h.z, 2, { cs: ['#ff4fa0', '#ffd23a', '#4fd4ff', '#b8ff5a'], v: .4, up: .6, l: 1.2, s: .03, g: 2, i: 1.6 });
  }
  policia(c, q, i, s, dt, t, lv, piso, pc) {
    if (c.cur == null) { c.rr = q.r; c.at = 0; c.cur = null; } const x = this.xc[i] ||= {}, up = q.up ?? (q.y > 1.4 ? 1 : 0); c.g.visible = !(up && !lv); c.rr += ang(q.r - c.rr) * Math.min(1, dt * 14); c.g.rotation.y = c.rr; let an = q.an || 'quieto'; const h = this.hc ||= {}; h.r = q.r; h.x = q.x; h.z = q.z; h.y = q.y || 0; h.sx = q.sx ?? q.x; h.up = up; h.op = q.op; h.pk = q.pk || (an === 'trepa' ? 'pipe' : null); h.an = an; h.lk = q.lk;
    const T0 = q.th >= 0 && (an === 'esposa' || an === 'escolta' || an === 'alto') ? this.v.people[q.th] : null; let e = null; if (q.y > .02 && !h.pk) e = this.escalon(q.x, q.z); const hp = h.pk || e != null ? NADA : this.cruce(h.sx, q.z, q.r, s.ops, this.hp ||= {}); if (hp.y > .04) an = 'salta'; const atras = this.entorno(c, h, x, an); c.at = damp(c.at, atras, 9, dt); if (hp.u != null) { x.u = hp.u; x.marco = .95 - hp.y; }
    c.g.position.set(q.x - Math.sin(q.r) * c.at, piso(h.sx, q.z, up) + h.y + hp.y, q.z - Math.cos(q.r) * c.at); if (e != null) { x.alturaEn = this.escFn ||= (a, b) => this.escalon(a, b); c.g.position.y = h.y + .02; } x.baja = 0;
    if (x.mano) { const m = x.mano; if (m[3] === m[3]) this.local(c, m[3], m[5], m[4], m); }
    if (T0 && an !== 'alto') { const l = T0.cuerpo.lado, m = c.mm ||= [new T.Vector3(), new T.Vector3()]; if (an === 'esposa') { l[0].mano.getWorldPosition(m[0]); l[1].mano.getWorldPosition(m[1]); m[0].addScaledVector(U, -.02); x.baja = T0.dero ? 1 - suave(.6, .95, s.th[q.th].ar?.k ?? 1) : 0; } else { l[1].mano.getWorldPosition(m[0]); l[1].ante.getWorldPosition(m[1]); } for (const k of m) { va.copy(c.g.position).sub(k); va.y = 0; k.addScaledVector(va.normalize(), .05); } if (m[0].distanceTo(c.g.position) < 1.7) x.manoMundo = m; }
    if (an === 'bajaAuto') { const k = q.k ?? clamp(c.k === 'bajaAuto' ? c.te / 1 : 0, 0, 1); this.alAsiento(c, x, 1 - k, pc, -.4); } else if (an === 'subeAuto') { const k = q.k ?? clamp(c.k === 'subeAuto' ? c.te / 1.1 : 0, 0, 1); this.alAsiento(c, x, k, pc, -.4); if (k > .97) c.g.visible = false; } if (an === 'bajaAuto' || an === 'subeAuto') this.v.pcar.puertas[1].m = 1;
    this.lod(c); const E = c.est ||= {}; E.an = an; E.lk = q.lk || (T0 ? [T0.g.position.x, T0.g.position.z] : null); c.anima(dt, E, x);
  }
  auto(P, dt, t, zc) {
    const v = this.v, c = v.pcar, S = v.S, calm = window.G?.op?.mov === 0, x0 = c.position.x; let vis = false;
    if (P && P.car) { vis = P.st !== 'viene' || P.car.k > 0 || Math.abs(P.car.x) < 60; c.position.set(P.car.x, -.13, P.car.z ?? zc); }
    else if (P && (P.st === 'aca' || P.eta < 2.6)) { vis = true; const k = P.st === 'aca' ? 1 : 1 - Math.pow(P.eta / 2.6, 2); c.position.set(38 * (1 - k), -.13, zc); this.pout = 0; } else if (c.visible) { this.pout = (this.pout || 0) + dt; c.position.x = -Math.pow(this.pout, 2) * 5; c.position.z = zc; vis = this.pout < 3; }
    const nuevo = vis && !c.visible; c.visible = vis; const vel = nuevo || !dt ? 0 : (c.position.x - x0) / dt, ac = dt ? (vel - (this.va || 0)) / dt : 0; this.va = vel; this.cab = damp(this.cab || 0, clamp(ac * .0035, -.035, .035), 6, Math.min(dt, .1)); c.rotation.set(0, 0, this.cab); for (const r of c.ruedas) r.rotation.y += vel * dt / .33;
    for (const p of c.puertas) { p.k = damp(p.k, p.m, p.m ? 7 : 9, dt); p.h.rotation.y = p.k * 1.15; p.hueco.visible = p.k > .03; p.m = 0; } if (this.sr?.length || v.people.some(p => p?.est?.ar?.ph === 'sube' || p?.est?.ar?.ph === 'escolta' && Math.hypot(p.g.position.x - c.position.x - .55, p.g.position.z - c.position.z + .95) < 1.6)) c.puertas[0].m = v.people.some(p => p?.est?.ar?.ph === 'sube' && p.est.ar.k > .86) ? 0 : 1;
    const a = calm || t * 6 % 2 < 1; S.cop[0].intensity = vis && a ? 95 : 0; S.cop[1].intensity = vis && !a ? 130 : 0; c.red.emissiveIntensity = vis && a ? 26 : 0; c.blue.emissiveIntensity = vis && !a ? 30 : 0; S.cop.forEach((l, i) => l.position.set(c.position.x + .2, 1.75, c.position.z + (i ? .5 : -.5)));
  }
  guardianes(s, dt, t) {
    s.mobs.forEach((m, i) => {
      const o = this.v.mobs[i]; if (!o) return;
      if (o.dv) { const g = o.dv.obj; if (o.t === 'dron') { const y = m.st === 'casa' ? .02 : 2.6 + m.y + Math.sin(t * 2) * .1; g.position.y += (y - g.position.y) * Math.min(1, dt * 2); const dx = m.x - g.position.x, dz = m.z - g.position.z; g.rotation.x = damp(g.rotation.x, clamp((dx * Math.sin(m.r) + dz * Math.cos(m.r)) / Math.max(dt, .01) * .06, -.3, .3), 5, dt); } g.position.x = m.x; g.position.z = m.z; if (m.r) g.rotation.y = m.r; return; }
      const d = ang(m.r - (o.rr ?? m.r)); o.rr = (o.rr ?? m.r) + d * Math.min(1, dt * 10); o.g.visible = true; o.g.position.set(m.x, .02 + (m.y || 0), m.z); o.g.rotation.y = o.rr; this.lod(o); const x = this.xm2 ||= {}; x.lk = m.lk;
      if (o.t === 'garita') { const E = o.est ||= {}; E.an = m.an; E.lk = m.lk; const p = this.v.people.findIndex((q, j) => s.th[j]?.ar?.c === -1 && s.th[j].ar.ph === 'esposa'); if (p >= 0 && m.an === 'esposa') { const l = this.v.people[p].cuerpo.lado, mm = o.mm ||= [new T.Vector3(), new T.Vector3()]; l[0].mano.getWorldPosition(mm[0]); l[1].mano.getWorldPosition(mm[1]); x.manoMundo = mm; } else x.manoMundo = null; o.anima(dt, E, x); }
      else o.update(dt, m.v, m.an === 'corre' && m.v > 0 && m.v < 2.2 && o.t === 'perro' ? 'trote' : m.an, t, x);
    });
  }
}
const NADA = { y: 0, u: null }, SALE = { an: 'camina' };
