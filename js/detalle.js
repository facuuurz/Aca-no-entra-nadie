// Niveles de detalle. Cada nivel es otra lista de triángulos sobre los mismos vértices (tools/niveles.mjs),
// con su error en metros. Se usa el más liviano cuyo error no llega a verse: menos de medio píxel a esa distancia.
import * as T from 'three';

// Familia de geometrías que comparten atributos. Si se libera una, se liberan todas: comparten memoria de video.
export function familia(base, niveles) {
  const f = [{ g: base, err: 0 }]; for (const { index, err } of niveles) { const g = new T.BufferGeometry(); for (const n in base.attributes) g.setAttribute(n, base.attributes[n]); g.morphAttributes = base.morphAttributes; g.morphTargetsRelative = base.morphTargetsRelative; g.setIndex(index); g.boundingBox = base.boundingBox; g.boundingSphere = base.boundingSphere; f.push({ g, err }); }
  let ya = 0; const suelta = e => { if (ya) return; ya = 1; for (const x of f) if (x.g !== e.target) x.g.dispose(); ya = 0; }; for (const x of f) { x.g.userData.niveles = f; x.g.addEventListener('dispose', suelta); } return f;
}
// Lee los niveles que trae el archivo y los cuelga de cada geometría del modelo.
export async function leerNiveles(gltf) {
  const J = gltf.parser?.json, porMalla = {}; if (!J?.meshes?.some(m => m.extras?.nivel)) return gltf; J.meshes.forEach(m => { const e = m.extras; if (e?.nivel) (porMalla[e.de] ||= []).push(m); }); const tareas = [], vistas = new Set();
  gltf.scene.traverse(o => { if (!o.isMesh || vistas.has(o.geometry)) return; const a = gltf.parser.associations.get(o), l = porMalla[a?.meshes]; if (!l) return; vistas.add(o.geometry); o.geometry.computeBoundingSphere();
    tareas.push(Promise.all(l.map(async m => ({ index: await gltf.parser.getDependency('accessor', m.primitives[a.primitives || 0].indices), err: m.extras.err }))).then(n => familia(o.geometry, n.sort((x, y) => x.err - y.err)))); });
  await Promise.all(tareas); return gltf;
}
// Niveles de una geometría hecha por código, si los tiene (js/rbox.js) y todavía no los colgó nadie.
const atributo = (a, n) => new T.BufferAttribute(n > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1);
export const propios = g => g.userData.grueso && !g.userData.niveles ? g.userData.grueso.map(x => ({ index: atributo(x.index, g.attributes.position.count), err: x.err })) : null;
// Al unir varias mallas en una, el nivel de cada parte se corre a su lugar en la malla unida.
export function unir(gs) {
  const l = gs.map(g => g.userData.niveles?.slice(1).map(x => ({ index: x.g.index.array, err: x.err })) || g.userData.grueso); if (!l.some(Boolean) || gs.some(g => !g.index)) return null; const total = gs.reduce((s, g) => s + g.attributes.position.count, 0), out = [];
  for (let n = 0; n < 2; n++) { const ix = []; let o = 0, err = 0; gs.forEach((g, i) => { const q = l[i]?.[n] || l[i]?.at(-1), a = q ? q.index : g.index.array; if (q) err = Math.max(err, q.err); for (let k = 0; k < a.length; k++) ix.push(a[k] + o); o += g.attributes.position.count; }); out.push({ index: atributo(ix, total), err }); }
  return out;
}
// tol: metros que ocupa un píxel a la distancia del objeto. Para no ir y venir en el límite, bajar de nivel pide un margen.
const FINO = .5; // medio píxel
export function elegir(f, tol, ahora = 0) { let n = 0; for (let i = 1; i < f.length; i++) if (f[i].err * (i > ahora ? 1.15 : 1) <= tol * FINO) n = i; return n; }
export const pixel = (cam, alto) => 2 * Math.tan(cam.fov * Math.PI / 360) / alto;

const c = new T.Vector3(), s = new T.Vector3(), m4 = new T.Matrix4();
// Todo lo que no es personaje: muebles sueltos o en lote, botín y equipos.
export class Detalle {
  constructor() { this.l = []; this.n = 0; this.p = new T.Vector3(1e9, 0, 0); this.k = 0; }
  junta(...raices) {
    this.l = []; for (const r of raices) r.traverse(o => {
      const f = o.isMesh && !o.isSkinnedMesh && o.geometry.userData.niveles; if (!f) return; if (!f[0].g.boundingSphere) f[0].g.computeBoundingSphere(); const e = f[0].g.boundingSphere; for (const x of f) x.g.boundingSphere = e; const it = { o, f, n: Math.max(0, f.findIndex(x => x.g === o.geometry)), r: e.radius };
      if (o.isInstancedMesh) { it.c = []; o.updateWorldMatrix(true, false); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.premultiply(o.matrixWorld); it.esc = s.setFromMatrixScale(m4).x; it.c.push(c.copy(e.center).applyMatrix4(m4).clone()); } } this.l.push(it);
    }); this.n = 0; }
  paso(cam, alto) {
    const pix = pixel(cam, alto); if (this.n-- > 0 && cam.position.distanceToSquared(this.p) < .3 && Math.abs(pix - this.k) < this.k * .05) return; this.n = 20; this.p.copy(cam.position); this.k = pix;
    for (const it of this.l) { const o = it.o; let d = 1e9, e = it.esc; if (it.c) for (const q of it.c) d = Math.min(d, q.distanceTo(cam.position)); else { e = s.setFromMatrixScale(o.matrixWorld).x; d = c.copy(it.f[0].g.boundingSphere.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position); }
      d = Math.max(.05, d - it.r * e); const n = elegir(it.f, d * pix, it.n); if (n !== it.n) { it.n = n; o.geometry = it.f[n].g; } }
  }
}

// ---- sombra de los personajes: una sola malla liviana por cuerpo, que solo ve el mapa de sombras (js/sombras.js la prende).
export const BULTO = new T.MeshBasicMaterial({ name: 'bulto' }); BULTO.visible = false;
const bultos = new Map();
export function bulto(clave, mallas) {
  if (bultos.has(clave)) return bultos.get(clave); const N = ['position', 'skinIndex', 'skinWeight'], at = {}, ix = []; let n = 0; for (const k of N) at[k] = [];
  for (const o of mallas) { const f = o.geometry.userData.niveles, g = f ? f[Math.min(2, f.length - 1)].g : o.geometry, va = new Map(); for (const i of g.index.array) { if (!va.has(i)) { va.set(i, n++); for (const k of N) { const a = g.attributes[k], t = k === 'position' ? 3 : 4; for (let j = 0; j < t; j++) at[k].push(a.getComponent(i, j)); } } ix.push(va.get(i)); } }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(at.position, 3)); b.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(at.skinIndex), 4)); b.setAttribute('skinWeight', new T.Float32BufferAttribute(at.skinWeight, 4)); b.setIndex(ix); bultos.set(clave, b); return b;
}
