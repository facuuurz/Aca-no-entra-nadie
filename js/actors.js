// Personas y animales: ladrones, policías, perro, gansos
import { T, SKU, glb, mesh, std } from './kit.js';
let LIB;
export async function loadAnims() {
  if (LIB) return LIB; const a = await glb('p/anims'); LIB = {}; for (const c of a.animations) {
    const n = c.name.replace(/^m_/, '').replace(/_01$/, ''); const loco = /^(walk|run)/.test(n); for (const t of c.tracks) if (/^Bip01\.position/.test(t.name)) { const v = t.values = Float32Array.from(t.values), k = v.length; if (loco) c.speed = Math.abs(v[k - 1] - v[2]) / c.duration; for (let i = 0; i < k; i += 3) { if (loco) { v[i] = 0; v[i + 2] = 0; } else { v[i] *= .5; v[i + 2] *= .5; } } } LIB[n] = c;
  } return LIB;
}
const MAP = { camina: null, corre: 'run_fast', fuerza: 'try_door_inwards', trabaja: 'work_mid', roba: 'crouch_in', trepa: 'work_mid', baja: 'crouch_in', vault: 'crouch_in', stun: 'idle_nervous', atado: 'crouch_idle', baila: 'dancing_cool', detenido: 'listen_door', quieto: 'idle_neutral', mira: 'idle_look_around', saluda: 'wave', festeja: 'cheer', enojado: 'gestic_talk_angry' };
const WALK = { walk_slow: 'walk_slow', walk_cool: 'walk_neutral', walk_fast: 'walk_fast', walk_neutral: 'walk_neutral' };
const maskDone = new Map();
export class Person {
  constructor(o) { this.o = o; this.g = new T.Group(); this.cur = null; this.ac = {}; }
  async init() {
    await loadAnims(); const src = await glb('p/' + this.o.model); const m = this.m = SKU.clone(src.scene); this.g.add(m); m.updateMatrixWorld(true); let eye = null; m.traverse(b => { if (/Bip01_L_?Eye$|LEye$/.test(b.name)) { eye = b.getWorldPosition(new T.Vector3()); } if (b.name === 'Bip01_R_Hand') this.hand = b; if (b.name === 'Bip01_Head') this.head = b; if (/^Bip01_Spine[12]?$/.test(b.name)) (this.spine ||= []).push(b); });
    m.traverse(s => { if (!s.isMesh) return; s.castShadow = true; s.receiveShadow = true; s.frustumCulled = false; const n = s.material.name || ''; if (this.o.mask && /opac/.test(n)) { s.visible = false; return; } s.material = s.material.clone(); s.material.envMapIntensity = .8; if (/opac/.test(n)) { s.material.alphaTest = .4; s.material.transparent = false; s.material.side = T.DoubleSide; } if (this.o.tint && /body/.test(n)) s.material.color.set(this.o.tint);
      if (this.o.mask && eye) { const key = s.geometry.uuid; if (!maskDone.has(key)) { const g = s.geometry.clone(), c = g.attributes.position.count, col = new Float32Array(c * 3), v = new T.Vector3(), isH = /head/.test(n); let mx = 0; for (let i = 0; i < c; i++) { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); mx = Math.max(mx, Math.abs(v.x)); } for (let i = 0; i < c; i++) { s.getVertexPosition(i, v); v.applyMatrix4(s.matrixWorld); let k = 1; if (Math.abs(v.x) > .53 && v.y < 1.2) k = .05; else if (isH && v.y > eye.y - .2 && !(Math.abs(v.y - eye.y) < .02 && v.z > eye.z - .05 && Math.abs(v.x) < .062)) k = .045; col.set([k, k, k], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); maskDone.set(key, g); } s.geometry = maskDone.get(key); s.material.vertexColors = true; } });
    this.mx = new T.AnimationMixer(m); this.play('quieto', 0); return this;
  }
  play(k, f = .25) {
    let n = MAP[k] ?? (k === 'camina' ? WALK[this.o.walk] || 'walk_neutral' : k); if (k === 'corre' && this.o.funny) n = 'run_funny_02'; if (k === 'baila' && this.o.alt) n = 'dancing_silly'; const c = LIB[n]; if (!c || (this.cur === n && this.k === k) || (this.cur === n && !['vault', 'baja', 'roba'].includes(k))) return; if (this.cur === n) { this.k = k; return; } let a = this.ac[n]; if (!a) { a = this.ac[n] = this.mx.clipAction(c); if (k === 'detenido' || k === 'roba') { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } } a.reset(); if (k === 'detenido') { a.time = 2; } if (k === 'vault' || k === 'baja') a.time = 3.4; a.setEffectiveWeight(1).play(); if (this.act) this.act.crossFadeTo(a, f, false); this.act = a; this.cur = n; this.k = k; this.clip = c;
  }
  update(dt, v) { if (this.act) { this.act.timeScale = this.clip.speed ? Math.max(.4, (v || 1) / this.clip.speed) : 1; if (this.k === 'vault') this.act.timeScale = 0; if (this.k === 'detenido' && this.act.time > 3.7) this.act.paused = true; } this.mx.update(dt); this.react(dt); }
  // golpe: el torso se dobla y rebota. Miedo: tiembla. Mira al dueño con la cabeza
  react(dt) { this.hk = Math.max(0, (this.hk || 0) - dt * 2.1); const T0 = this.tm = (this.tm || 0) + dt, h = this.hk ? Math.sin((1 - this.hk) * 9.5) * this.hk * .5 : 0, s = this.shake || 0; if (this.spine && (h || s > .02)) for (const b of this.spine) { b.rotateZ(h * .55 + Math.sin(T0 * 31) * s * .012); b.rotateX(h * (this.hs || 1) * .5 + Math.sin(T0 * 27 + 1) * s * .012); } if (this.head) { this.lk0 = (this.lk0 || 0) + ((this.look || 0) - (this.lk0 || 0)) * Math.min(1, dt * 7); if (Math.abs(this.lk0) > .01) this.head.rotateX(this.lk0); if (h) this.head.rotateZ(h * .8); } }
}
// Animación de cuatro patas y de ganso, moviendo los huesos a mano
export class Beast {
  constructor(kind) { this.kind = kind; this.g = new T.Group(); this.ph = Math.random() * 6; this.jaw = 0; }
  async init() { const src = await glb(this.kind === 'perro' ? 'p/Dog_GermanShepard_01' : 'p/Bird_Goose_White_01'); const m = SKU.clone(src.scene); this.g.add(m); this.b = {}; m.traverse(o => { if (o.isBone) { const n = o.name.replace(/^(dog|goose)_/, ''); this.b[n] = o; o.userData.q = o.quaternion.clone(); } if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); return this; }
  rot(n, a, ax = 'z') { const b = this.b[n]; if (!b) return; Beast.e.set(ax === 'x' ? a : 0, ax === 'y' ? a : 0, ax === 'z' ? a : 0); b.quaternion.copy(b.userData.q).multiply(Beast.q.setFromEuler(Beast.e)); }
  update(dt, v, an, t) {
    this.ph += dt * (v > .05 ? 3 + v * (this.kind === 'perro' ? 4.2 : 6) : 0); const p = this.ph, A = v > .05 ? Math.min(.75, .25 + v * .16) : 0, run = v > 2; this.jaw = Math.max(0, this.jaw - dt * 5);
    if (this.kind === 'perro') { const o = run ? .5 : Math.PI; const leg = (s, a, off) => { const w = Math.sin(p + off); this.rot(s + (a ? '_UpperArm' : '_Thigh'), w * A); this.rot(s + (a ? '_Forearm' : '_Calf'), Math.max(0, Math.cos(p + off)) * A * (a ? -.9 : -.8)); }; leg('L', 1, 0); leg('R', 1, o); leg('L', 0, run ? Math.PI : Math.PI); leg('R', 0, run ? Math.PI + .5 : 0); this.rot('Tail', Math.sin(t * (an === 'quieto' ? 9 : 5)) * .35, 'y'); this.rot('Neck', an === 'ataca' ? Math.sin(t * 14) * .12 - .15 : an === 'come' ? .7 + Math.sin(t * 9) * .1 : Math.sin(t * .8) * .08); this.rot('Xtra_Mouth', this.jaw * -.45); this.g.children[0].position.y = Math.abs(Math.sin(p)) * (run ? .07 : .015); }
    else { this.rot('L_Thigh', Math.sin(p) * A); this.rot('R_Thigh', -Math.sin(p) * A); this.g.children[0].rotation.z = Math.sin(p) * .09 * (A > 0); const f = an === 'ataca' || an === 'corre' ? 1 : 0; this.fl = (this.fl || 0) + (f - (this.fl || 0)) * dt * 6; const w = this.fl * (.7 + Math.sin(t * 22 + this.ph) * .5); this.rot('L_UpperArm', w, 'y'); this.rot('R_UpperArm', -w, 'y'); this.rot('Neck', f ? .35 : Math.sin(t * .7 + this.ph) * .12); this.rot('Neck1', f ? .3 : 0); this.rot('Mouth', this.jaw * .4); }
  }
}
Beast.e = new T.Euler(); Beast.q = new T.Quaternion();
