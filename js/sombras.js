// Sombras en dos capas. La casa, el lote y los equipos no se mueven: su sombra se dibuja una vez, se guarda, y en
// cada cuadro se copia y se le agregan encima solo los cuerpos. Se rehace cuando cambia la luz o `version`.
import * as T from 'three';
import { BULTO } from './detalle.js';

export class Sombras {
  constructor(r, escena) { this.r = r; this.s = escena; this.version = 0; this.capas = new Map(); this.on = true; this.rehechas = 0; const sm = r.shadowMap; this.dibuja = sm.render.bind(sm); sm.render = (l, s, c) => { if (!sm.enabled || !sm.autoUpdate && !sm.needsUpdate || !l.length) return; BULTO.visible = true; try { this.on && s === this.s ? this.pasa(l, s, c) : this.dibuja(l, s, c); } finally { BULTO.visible = false; } }; }
  // `fija` marca lo quieto; `aparte`, un grupo cuyos hijos se separan uno por uno
  separa(s) { const f = this.f = [], m = this.m = []; const mira = o => { if (!o.visible || o.isLight) return; if (o.userData.aparte) o.children.forEach(mira); else (o.userData.fija ? f : m).push(o); }; s.children.forEach(mira); }
  ver(l, v) { for (const o of l) o.visible = v; }
  pasa(luces, s, c) {
    const R = this.r; this.separa(s);
    for (const l of luces) {
      const h = l.shadow; if (!h.autoUpdate && !h.needsUpdate) continue; let k = this.capas.get(l); if (h.map && l.intensity < .01 && k) { h.needsUpdate = false; k.v = -1; continue; } // luz apagada: no hace sombra
      if (l.isPointLight) { this.ver(this.m, false); this.dibuja([l], s, c); this.ver(this.m, true); continue; }
      const e = l.matrixWorld.elements, q = l.target.matrixWorld.elements, x = e[12] + e[13] * 3.1 + e[14] * 7.3 + q[12] * 11.7 + q[13] * 17.9 + q[14] * 23.3; if (!k) { this.capas.set(l, k = { v: -1, x: 0, rt: null }); l.addEventListener('dispose', () => this.suelta(l)); }
      if (k.v !== this.version || k.x !== x || !k.rt || k.mapa !== h.map) {
        this.ver(this.m, false); this.dibuja([l], s, c); this.ver(this.m, true); this.rehechas++; const { width: w, height: a } = h.map; if (k.rt && k.rt.width !== w) this.suelta(l, 1); if (!k.rt) { k.rt = new T.WebGLRenderTarget(w, a, { depthTexture: new T.DepthTexture(w, a, T.UnsignedIntType) }); R.initRenderTarget(k.rt); }
        this.copia(h.map, k.rt); k.v = this.version; k.x = x; k.mapa = h.map; if (!this.m.length) continue;
      }
      // el borrado del mapa se reemplaza por la copia de la capa quieta
      h.needsUpdate = true; const borra = R.clear; R.clear = () => { this.copia(k.rt, h.map); R.setRenderTarget(h.map); }; this.ver(this.f, false); try { this.dibuja([l], s, c); } finally { R.clear = borra; this.ver(this.f, true); }
    }
  }
  copia(a, b) { const R = this.r, g = R.getContext(), P = R.properties, st = R.state; st.bindFramebuffer(g.READ_FRAMEBUFFER, P.get(a).__webglFramebuffer); st.bindFramebuffer(g.DRAW_FRAMEBUFFER, P.get(b).__webglFramebuffer); st.setScissorTest(false); st.buffers.depth.setMask(true); g.blitFramebuffer(0, 0, a.width, a.height, 0, 0, a.width, a.height, g.DEPTH_BUFFER_BIT, g.NEAREST); st.bindFramebuffer(g.READ_FRAMEBUFFER, null); st.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); }
  suelta(l, solo) { const k = this.capas.get(l); if (k?.rt) { k.rt.depthTexture?.dispose(); k.rt.dispose(); k.rt = null; } if (!solo) this.capas.delete(l); }
}
