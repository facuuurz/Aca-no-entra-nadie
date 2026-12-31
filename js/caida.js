import { T } from './kit.js';
const va = new T.Vector3(), vb = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), G9 = 9.81;
// Cuerpo rígido liviano para lo que se suelta: gravedad, rebote, rozamiento y se acuesta sobre una cara.
export class Suelto {
  constructor(i, V, caja, piso, vx, vz) { this.i = i; this.V = V; this.c = caja; this.piso = piso; this.t = 0; this.q = V.quaternion.clone(); this.p = new T.Vector3(0, caja[1] / 2, 0).applyQuaternion(this.q).add(V.position); this.v = new T.Vector3(vx, 1.1, vz); this.w = new T.Vector3((Math.random() - .5) * 7, (Math.random() - .5) * 3, (Math.random() - .5) * 7); this.golpes = 0; }
  alto() { let h = 0; for (let k = 0; k < 3; k++) { va.set(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0).applyQuaternion(this.q); h += Math.abs(va.y) * this.c[k] / 2; } return h; }
  paso(dt, golpe) {
    this.t += dt; if (this.quieto) return; const n = Math.max(1, Math.ceil(dt / .016)); dt /= n;
    for (let j = 0; j < n; j++) {
      this.v.y -= G9 * dt; this.p.addScaledVector(this.v, dt); const w = this.w.length(); if (w > 1e-3) this.q.premultiply(q0.setFromAxisAngle(va.copy(this.w).multiplyScalar(1 / w), w * dt)).normalize();
      const h = this.alto(), y = this.piso + h; if (this.p.y < y) { this.p.y = y; if (this.v.y < -.5) { golpe?.(this, -this.v.y); this.golpes++; } this.v.y = this.v.y < -.45 ? -this.v.y * .28 : 0; const f = Math.exp(-dt * 9); this.v.x *= f; this.v.z *= f; this.w.multiplyScalar(Math.exp(-dt * 10));
        // se acomoda en la cara más cercana al piso
        let b = 0, bi = 1; for (let k = 0; k < 3; k++) { va.set(+(k === 0), +(k === 1), +(k === 2)).applyQuaternion(this.q); if (Math.abs(va.y) > Math.abs(b)) { b = va.y; bi = k; } } va.set(+(bi === 0), +(bi === 1), +(bi === 2)).applyQuaternion(this.q); q0.setFromUnitVectors(va, vb.set(0, Math.sign(b) || 1, 0)); this.q.premultiply(q1.identity().slerp(q0, 1 - Math.exp(-dt * 13)));
        if (this.v.lengthSq() < .004 && Math.abs(b) > .9995) { this.q.premultiply(q0); this.p.y = this.piso + this.alto(); this.quieto = 1; } }
    }
    this.V.quaternion.copy(this.q); this.V.position.copy(this.p).sub(va.set(0, this.c[1] / 2, 0).applyQuaternion(this.q));
  }
}
