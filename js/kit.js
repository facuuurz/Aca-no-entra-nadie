// Carga de recursos, materiales PBR y constructor de geometría en metros
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
import * as SKU from 'three/addons/utils/SkeletonUtils.js';
import { leerNiveles, familia, unir, propios } from './detalle.js';
export { T, BGU, SKU };
export const manager = new T.LoadingManager();
const gl = new GLTFLoader(manager), tl = new T.TextureLoader(manager), cache = new Map();
// si el visor bloquea WebAssembly, usa el decodificador en JavaScript puro
const dec = MeshoptDecoder.ready.then(() => MeshoptDecoder).catch(() => import('../vendor/meshopt_js.js').then(m => m.MeshoptDecoder)).then(d => gl.setMeshoptDecoder(d));
// En calidad baja ninguna textura pasa de 512: menos bajada en pisos y paredes, y un cuarto de memoria de video en el resto.
export const calidad = { lado: 4096 };
const vestir = async g => { const t = {}; (await glb('m/tree')).scene.traverse(o => { if (o.isMesh) t[o.material.name] = o.material; }); g.scene.traverse(o => { if (o.isMesh && t[o.material.name]) o.material = t[o.material.name]; }); return g; };
const MAPAS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'];
const aliviar = g => {
  const ya = new Map(); g.scene.traverse(o => {
    if (o.isMesh) for (const k of MAPAS) {
      const t = o.material[k], i = t?.image; if (!i) continue; if (ya.has(t.source)) { t.source = ya.get(t.source); continue; } const l = Math.max(i.width, i.height); if (l <= calidad.lado) continue;
      const c = document.createElement('canvas'), e = calidad.lado / l; c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); const f = new T.Source(c); ya.set(t.source, f); ya.set(f, f); t.source = f;
    }
  });
  for (const [v, f] of ya) if (v !== f) v.data.close?.(); return g;
};
// Al cambiar de casa se vacía la memoria de video de texturas: la que haga falta de nuevo se sube sola desde la imagen ya bajada.
export function soltarTexturas() { for (const t of texs.values()) t.dispose(); for (const p of cache.values()) p.then(g => g.scene.traverse(o => { if (o.isMesh) for (const k of MAPAS) o.material[k]?.dispose(); })); }
export const glb = p => { if (!cache.has(p)) cache.set(p, dec.then(() => gl.loadAsync('assets/' + p + '.glb')).then(leerNiveles).then(g => p === 'm/bush' ? vestir(g) : g).then(aliviar).catch(e => { console.warn('Falta', p, e); return { scene: new T.Group(), animations: [] }; })); return cache.get(p); };
export const hdr = p => new HDRLoader(manager).loadAsync('assets/t/' + p + '.hdr').then(t => { t.mapping = T.EquirectangularReflectionMapping; return t; });
const SC = { grass: 3.2, grass2: 3, asphalt: 4, sidewalk: 2, path: 2, stucco: 2.6, plaster: 3, brick: 1.7, conc: 3.2, roof: 2.2, roofg: 2.4, wood: 2.4, herring: 1.8, terrazzo: 2.2, tiles: 1.6, marble: 3, gravel: 2, door: 1.1, clad: 2.2, stone: 2, metal: 2 };
// Las que tienen versión de 512 (tools/encoger.mjs). El resto ya mide 512 o menos.
const MAS512 = new Set('asphalt_c asphalt_n brick_c brick_n clad_c clad_n conc_c conc_n door_c door_n grass_c grass_n gravel_c gravel_n herring_c herring_n marble_c marble_n path_c path_n plaster_c plaster_n roof_c roof_n roofg_c roofg_n sidewalk_c sidewalk_n stone_c stone_n stucco_c stucco_n terrazzo_c terrazzo_n tiles_c tiles_n wood_c wood_n'.split(' '));
const texs = new Map();
export function tex(k, s) { const n = k + s; if (!texs.has(n)) { const t = tl.load('assets/t/' + (calidad.lado <= 512 && MAS512.has(n) ? '512/' : '') + n + '.webp'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; const r = 1 / (SC[k] || 2); t.repeat.set(r, r); if (s === '_c') t.colorSpace = T.SRGBColorSpace; texs.set(n, t); } return texs.get(n); }
export function pbr(k, o = {}) { const m = new T.MeshStandardMaterial({ map: tex(k, '_c'), normalMap: tex(k, '_n'), roughnessMap: tex(k, '_a'), roughness: 1, metalness: 0, ...o }); return m; }
export const std = (c, r = .7, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });

// Junta caras por material, con UV en metros
export class Quads {
  constructor() { this.g = {}; }
  b(k) { return this.g[k] ||= { p: [], n: [], u: [], i: [] }; }
  quad(k, a, b, c, d, n, ua, ub, uc, ud) { const g = this.b(k), o = g.p.length / 3; g.p.push(...a, ...b, ...c, ...d); for (let i = 0; i < 4; i++) g.n.push(...n); g.u.push(...ua, ...ub, ...uc, ...ud); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // caja alineada a los ejes; mats: {px,nx,py,ny,pz,nz} o un nombre
  box(x0, y0, z0, x1, y1, z1, m) {
    const M = typeof m === 'string' ? { px: m, nx: m, py: m, ny: m, pz: m, nz: m } : m;
    if (M.px) this.quad(M.px, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], [-z1, y0], [-z0, y0], [-z0, y1], [-z1, y1]);
    if (M.nx) this.quad(M.nx, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], [z0, y0], [z1, y0], [z1, y1], [z0, y1]);
    if (M.pz) this.quad(M.pz, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], [x0, y0], [x1, y0], [x1, y1], [x0, y1]);
    if (M.nz) this.quad(M.nz, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], [-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]);
    if (M.py) this.quad(M.py, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]);
    if (M.ny) this.quad(M.ny, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], [x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  }
  mesh(mats, o = {}) { const G = new T.Group(); for (const [k, g] of Object.entries(this.g)) { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(g.u, 2)); b.setIndex(g.i); const m = new T.Mesh(b, mats[k]); m.name = k; m.castShadow = o.cast ?? true; m.receiveShadow = true; G.add(m); } return G; }
}
export function shade(o, cast = true, recv = true) { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); return o; }
export async function prop(name, x = 0, y = 0, z = 0, r = 0, s = 1) { const g = (await glb('m/' + name)).scene.clone(true); const w = new T.Group(); w.add(g); w.position.set(x, y, z); w.rotation.y = r; w.scale.setScalar(s); shade(w); return w; }
export function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; m.userData.own = 1; return m; }
// une mallas chicas con materiales iguales para bajar llamadas de dibujo
export function bake(G) {
  G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), by = new Map(), out = []; const walk = o => { if (o !== G && (o.name === 'pan' || o.name === 'shutter' || o.name === 'beam')) return; if (o.isMesh && !o.isInstancedMesh && o.userData.own && !o.name && !Array.isArray(o.material) && !o.material.name && o.visible) { const m = o.material, key = [m.type, m.color?.getHex(), m.roughness, m.metalness, m.map?.uuid, m.emissive?.getHex(), m.emissiveIntensity, m.opacity, m.transparent, m.side, o.castShadow, !!o.geometry.index].join(); if (!by.has(key)) by.set(key, []); by.get(key).push(o); } o.children.forEach(walk); }; walk(G);
  for (const l of by.values()) { if (l.length < 2) { const n = propios(l[0].geometry); if (n) familia(l[0].geometry, n); continue; } const gs = l.map(o => { const g = o.geometry.clone(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld)); return g; }); let g; try { g = BGU.mergeGeometries(gs); } catch { } if (!g) continue; const nv = unir(l.map(o => o.geometry)); if (nv) familia(g, nv); const m = new T.Mesh(g, l[0].material); m.userData.own = 1; m.castShadow = l[0].castShadow; m.receiveShadow = true; out.push(m); l.forEach(o => o.parent.remove(o)); } out.forEach(m => G.add(m)); return G;
}
export function textTex(lines, o = {}) { const c = document.createElement('canvas'); c.width = o.w || 512; c.height = o.h || 256; const g = c.getContext('2d'); g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, c.width, c.height); if (o.draw) o.draw(g, c); g.fillStyle = o.fg || '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => { g.font = `${l[2] || 800} ${l[1]}px "Barlow Condensed", Arial Narrow, sans-serif`; g.fillText(l[0], c.width / 2, l[3] ?? c.height * (i + 1) / (lines.length + 1)); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
