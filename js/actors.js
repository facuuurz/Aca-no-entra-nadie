// Personas y animales: ladrones, policías, perro, gansos
import { T, SKU, glb } from './kit.js';
import { CLIPS } from './clips.js';
import { Cuerpo, Marcha, C, clamp, damp, suave, ang } from './pose.js';
import { familia, elegir, bulto, BULTO } from './detalle.js';
import { RASGO, FONDO, ALIAS, POSE } from './poses.js';
let LIB;
export async function loadAnims() { if (LIB) return LIB; const a = await glb('p/anims'); LIB = {}; for (const c of a.animations) LIB[c.name] = c; return LIB; }
const maskDone = new Map(), DAMA = /Female/;
const MOVIL = new Set(['quieto', 'camina', 'sigilo', 'corre', 'escoltado', 'escolta', 'miraCam', 'suelta', 'susto', 'tropieza']);
const QUIETAS = new Set(['trepa', 'baja', 'salta', 'cruza', 'descuelga', 'vuela', 'desliza', 'aterriza']); // el cuerpo no marcha: manda la pose
export class Person {
  constructor(o) { this.o = o; this.g = new T.Group(); this.cur = null; this.k = 'quieto'; this.T = Math.random() * 9; this.te = 0; this.ac = {}; this.x = {}; this.h0 = { an: 'quieto' }; this.lod = 0; this.deb = 0; this.caida = 0; this.vv = 0; this.aa = 0; this.ww = 0; }
  async init() {
    await loadAnims(); const src = await glb('p/' + this.o.model); const m = this.m = SKU.clone(src.scene); this.g.add(m); m.updateMatrixWorld(true); let eye = null; m.traverse(b => { if (/Bip01_L_?Eye$|LEye$/.test(b.name)) { eye = b.getWorldPosition(new T.Vector3()); } if (b.name === 'Bip01_R_Hand') this.hand = b; if (b.name === 'Bip01_L_Hand') this.handL = b; if (b.name === 'Bip01_Head') this.head = b; });
    m.traverse(s => { if (!s.isMesh) return; s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; const n = s.material.name || ''; if (this.o.mask && /opac/.test(n)) { s.visible = false; return; } s.material = s.material.clone(); (this.mats ||= []).push(s.material); s.material.envMapIntensity = .8; if (/opac/.test(n)) { s.material.alphaTest = .4; s.material.transparent = false; s.material.side = T.DoubleSide; } if (this.o.tint && /body/.test(n)) s.material.color.set(this.o.tint);
      if (this.o.mask && eye) { const key = s.geometry.uuid; if (!maskDone.has(key)) { const g = new T.BufferGeometry(); for (const a in s.geometry.attributes) g.setAttribute(a, s.geometry.attributes[a]); g.setIndex(s.geometry.index); const c = g.attributes.position.count, col = new Float32Array(c * 3), v = new T.Vector3(), isH = /head/.test(n); for (let i = 0; i < c; i++) { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); let k = 1; if (Math.abs(v.x) > .53 && v.y < 1.2) k = .05; else if (isH && v.y > eye.y - .2 && !(Math.abs(v.y - eye.y) < .02 && v.z > eye.z - .05 && Math.abs(v.x) < .062)) k = .045; col.set([k, k, k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); maskDone.set(key, g); g.userData = {}; const f = s.geometry.userData.niveles; if (f) familia(g, f.slice(1).map(x => ({ index: x.g.index, err: x.err }))); } s.geometry = maskDone.get(key); s.material.vertexColors = true; } });
    this.arma(m);
    const r = this.r = RASGO[this.o.id] || RASGO[this.o.rol] || (DAMA.test(this.o.model) ? RASGO.dama : RASGO.base);
    this.cuerpo = new Cuerpo(this.g, m); this.marcha = new Marcha([...new Set([r.marcha, CLIPS[r.marcha].v < 1.4 ? DAMA.test(this.o.model) ? 'walk_f' : 'walk_fast' : 'run_slow', 'run_slow', r.corre, 'run_fast'])].sort((a, b) => CLIPS[a].v - CLIPS[b].v)); this.oq = { con: this.marcha.con, quieto: true, gira: false, alturaEn: null, lk: null, manoMundo: null };
    this.mx = new T.AnimationMixer(m); this.fondo = this.accion(r.reposo); this.fondo.w = 1; this.fondo.a.time = Math.random() * 3; this.pesos(); this.mx.update(0); return this;
  }
  // Un esqueleto por persona en vez de uno por malla, recorte por cámara y una malla liviana que solo hace sombra.
  arma(m) {
    const l = this.mallas = []; m.traverse(o => { if (o.isSkinnedMesh) l.push(o); }); if (!l.length) return; const e = l[0].skeleton, inv = l[0].matrixWorld.clone().premultiply(this.g.matrixWorld.clone().invert()).invert(), esfera = new T.Sphere(new T.Vector3(0, .95, 0), 1.6).applyMatrix4(inv);
    for (const o of l) { if (o !== l[0] && o.skeleton.bones.length === e.bones.length && o.skeleton.bones.every((b, i) => b === e.bones[i])) { o.skeleton.dispose(); o.bind(e, o.bindMatrix); } o.boundingSphere = esfera; o.frustumCulled = true; }
    const v = l.filter(o => o.visible && !/opac/.test(o.material.name) && o.skeleton === e); if (!v.length) return; const b = this.sombra = new T.SkinnedMesh(bulto(this.o.model + v.length, v), BULTO); b.name = 'bulto'; b.bind(e, l[0].bindMatrix); b.position.copy(l[0].position); b.quaternion.copy(l[0].quaternion); b.scale.copy(l[0].scale); b.boundingSphere = esfera; b.castShadow = true; for (const o of l) o.castShadow = false; l[0].parent.add(b);
  }
  // tol: metros que ocupa un píxel donde está parada
  nivel(tol) { for (const o of this.mallas) { const f = o.geometry.userData.niveles; if (!f) continue; const n = elegir(f, tol, o.userData.nv || 0); if (n !== (o.userData.nv || 0)) { o.userData.nv = n; o.geometry = f[n].g; if (o.userData.rayo) o.userData.rayo.geometry = f[n].g; } } }
  accion(n) { if (this.ac[n]) return this.ac[n]; const a = this.mx.clipAction(LIB[n] || LIB.idle_neutral), lo = !!CLIPS[n]?.v; a.setLoop(T.LoopRepeat, Infinity); if (lo) a.setEffectiveTimeScale(0); a.setEffectiveWeight(0); a.play(); return this.ac[n] = { n, a, w: 0, lo, d: a.getClip().duration }; }
  // compatibilidad: elegir un estado por nombre
  play(k, f) { k = ALIAS[k] || k; if (this.h0.an !== k) this.h0.an = k; if (!this.cur) this.cur = k; }
  update(dt, v) { this.h0.v = v; this.anima(dt, this.h0, VACIO); }
  pesos() { const mov = this.enMarcha ? this.marcha.mov : 0; let s = 0; for (const n in this.ac) { const q = this.ac[n]; if (!q.lo) s += q.w; } s = s || 1; for (const n in this.ac) { const q = this.ac[n], w = q.lo ? 0 : q.w / s * (1 - mov); q.a.enabled = w > .001; q.a.setEffectiveWeight(w); if (!w) q.a.enabled = false; } if (mov > .001) for (const c of this.marcha.l) if (c.w > .001) { const q = this.accion(c.n); q.a.enabled = true; q.a.setEffectiveWeight(c.w * mov); q.a.time = this.marcha.f * q.d; } }
  // h: estado del contrato. x: puntos del entorno (en el espacio de la persona o del mundo) que prepara la vista.
  anima(dt, h, x = VACIO) {
    this.deb += dt; if (this.lod && (this.nl = (this.nl || 0) + 1) % (this.lod > 1 ? 6 : 2)) return; dt = Math.min(.2, this.deb); this.deb = 0; if (dt <= 0) return;
    const g = this.g.position, c = this.cuerpo, ch = c.ch, r = this.r; let k = ALIAS[h.an] || h.an || 'quieto'; this.T += dt;
    if (this.cur == null) { this.gx = null; c.suelta(); this.caida = h.fall > .4 ? 1 : 0; this.te = 0; }
    if (k !== this.k || this.cur == null) { if (k === 'esposado' && this.k !== 'esposado') this.dero = this.k === 'rodillas'; if (k !== this.k) this.te = 0; this.k = k; this.cur = k; const q = FONDO[k]; if (q) { const n = q.b && this.o.alt ? q.b : q.c, a = this.accion(n); a.a.reset(); a.a.setLoop(q.una ? T.LoopOnce : T.LoopRepeat, q.una ? 1 : Infinity); a.a.clampWhenFinished = !!q.una; a.a.setEffectiveTimeScale(q.q || 1); a.a.play(); this.fondo = a; } else this.fondo = this.accion(r.reposo); }
    this.te += dt;
    // velocidad, aceleración y giro medidos sobre lo que de verdad se movió
    const ry = this.g.rotation.y; if (this.gx == null) { this.gx = g.x; this.gz = g.z; this.gr = ry; this.vv = 0; } let dx = g.x - this.gx, dz = g.z - this.gz, v = Math.hypot(dx, dz) / dt; if (v > 9) { v = this.vv; c.suelta(); } this.gx = g.x; this.gz = g.z; const w = ang(ry - this.gr) / dt; this.gr = ry;
    this.aa = damp(this.aa, clamp((v - this.vv) / dt, -9, 9), 6, dt); this.vv = damp(this.vv, v, 18, dt); this.ww = damp(this.ww, clamp(w, -6, 6), 8, dt);
    const anda = this.enMarcha = !FONDO[k] && !QUIETAS.has(k); this.marcha.paso(anda ? v : 0, dt); if (!anda) this.marcha.mov = 0;
    for (const n in this.ac) { const q = this.ac[n]; if (!q.lo) q.w = damp(q.w, q === this.fondo ? 1 : 0, k === 'estornuda' ? 12 : 7, dt); if (q.w < .004) q.w = q === this.fondo ? .01 : 0; }
    this.pesos(); this.mx.update(dt);
    // canales
    ch.limpia(); const s = clamp(this.shake || 0, 0, 1), f = this.marcha.f * 6.2832, mv = this.marcha.mov, run = suave(1.7, 2.6, this.vv), T0 = this.T;
    ch.mas('tx', r.enc + .012 * Math.sin(T0 * (1.7 + s * 3)) + s * .1); ch.mas('hx', r.cab - r.enc * .6); ch.mas('cy', -r.flex + r.reb * Math.sin(f * 2) * mv); ch.mas('tz', r.vai * Math.sin(f) * mv); ch.mas('cx', r.vai * .28 * Math.sin(f) * mv); ch.mas('ty', r.hom * Math.sin(f + 1.2) * mv);
    if (r.ner && k === 'quieto') ch.mas('hy', r.ner * .5 * Math.sin(T0 * 1.1) * Math.sin(T0 * .37)); if (r.codo) { ch.mas('lx', r.codo * 2); ch.mas('rx', -r.codo * 2); }
    if (s > .02) { ch.mas('ty', Math.sin(T0 * 31) * s * .02); ch.mas('tz', Math.sin(T0 * 27 + 1) * s * .02); }
    // Arranque: el peso se adelanta antes que los pies. Frenada: clava los talones, se sienta hacia atrás y abre los brazos.
    const va = anda && this.vv > .25, corria = this.pico > 2.3; this.pico = Math.max(this.vv, (this.pico || 0) - dt * 3.2); if (va && !this.iba) this.arr = 1; if (anda && corria && this.aa < -3.2 && !(this.fre > 0)) this.fre = 1; this.iba = va;
    this.arr = Math.max(0, (this.arr || 0) - dt * 2.6); this.fre = Math.max(0, (this.fre || 0) - dt * 2.2);
    if (this.arr) { const q = Math.sin(this.arr * 3.1416); ch.mas('tx', .17 * q); ch.mas('cy', -.05 * q); ch.mas('hx', -.1 * q); }
    if (this.fre) { const q = Math.sin(Math.min(1, this.fre * 1.15) * 3.1416); ch.mas('tx', -.2 * q); ch.mas('cy', -.1 * q); ch.mas('cz', -.06 * q); ch.mas('hx', .12 * q); if (!h.carga) { ch.mano('L', .46, 1.12, .2, .7 * q); ch.mano('R', -.46, 1.08, .16, .7 * q); } }
    if (mv > .2) { ch.mas('px', clamp(this.aa * .03, -.16, .2) + run * .06); ch.mas('pz', clamp(-this.vv * this.ww * .035, -.22, .22)); }
    if (h.carga && (anda || k === 'trepa')) POSE[h.carga > 1 ? 'lleva2' : 'lleva1'](ch, this, h, x);
    POSE[k === 'subeAuto' || k === 'bajaAuto' ? 'auto' : k]?.(ch, this, h, x);
    const abajo = k === 'levanta' ? 0 : k === 'cae' ? 1 : h.fall ? Math.min(1, h.fall * 1.6) : 0; if (abajo > .5 && this.caida < .05) this.frente = this.k0 === 'tropieza' || h.tr; this.k0 = k; this.caida += clamp(abajo - this.caida, -dt * 1.15, dt * (this.dy > 0 ? 1.4 : 3.4)); if (this.caida > .005) POSE.piso(ch, this, this.caida, this.frente);
    this.hk = Math.max(0, (this.hk || 0) - dt * 2.1); if (this.hk) { const q = Math.sin((1 - this.hk) * 9.5) * this.hk; ch.v[C.tx] -= q * .12; ch.v[C.tz] += q * (this.hs || 1) * .1; ch.v[C.hx] += q * .1; }
    if (this.look) ch.mas('hx', -this.look);
    ch.paso(dt);
    const o = this.oq; o.quieto = mv < .3; o.gira = Math.abs(this.ww) > .4; o.alturaEn = x.alturaEn || null; o.lk = h.lk && !this.caida ? h.lk : null; o.lky = x.lky; o.manoMundo = x.manoMundo || null; o.pies = o.manos = this.lod < 2; o.mide = this.mide; if (!anda && !MOVIL.has(k)) { o.con = UNO; } else o.con = this.marcha.con; c.resuelve(dt, o);
  }
  dispose() { this.mx.stopAllAction(); this.mx.uncacheRoot(this.m); this.g.traverse(o => { if (o.isSkinnedMesh) o.skeleton?.dispose(); }); for (const m of this.mats || []) m.dispose(); }
}
const VACIO = {}, UNO = [1, 1];
export { Beast } from './animales.js';
