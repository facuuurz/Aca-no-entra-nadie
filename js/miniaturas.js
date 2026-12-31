// Fotos de estudio: tarjetas de equipos, vista que gira y prontuario de los ladrones.
import { T, SKU, mesh, glb } from './kit.js';
import { DEV, THIEF } from './data.js';
import { makeDevice, makeOpening } from './devices3d.js';
import { Person } from './actors.js';
import { NOMASK } from './view.js';
import { G, calma } from './comun.js';
const W = 240, H = 150, M = (c, r = .6, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
let E;
function estudio() {
  if (E) return E; const s = new T.Scene(); s.add(new T.HemisphereLight('#ffffff', '#6d675c', .75));
  const a = new T.DirectionalLight('#fff1dc', 2.1), b = new T.DirectionalLight('#a8ccff', 1.3), c = new T.DirectionalLight('#ffd98a', .9); a.position.set(3, 4, 5); b.position.set(-4, 2, -2); c.position.set(-3, 1, 4); s.add(a, b, c);
  s.environment = G.S.envD; s.environmentIntensity = .45; return E = { s, rt: new T.WebGLRenderTarget(W, H, { samples: 4 }), rm: new T.WebGLRenderTarget(160, 160, { samples: 4 }), cam: new T.PerspectiveCamera(28, W / H, .01, 60) };
}
// Lienzo de fondo para lo que va sobre una abertura: sin puerta ni ventana detrás no se entiende la escala
function abertura(puerta) {
  const g = new T.Group(), w = puerta ? 1 : 1.4, h = puerta ? 2.1 : 1.2, y = puerta ? 0 : .9, mar = M(puerta ? '#5c3a22' : '#f1ede2', .6), t = .075;
  g.add(mesh(new T.BoxGeometry(w, h, .05), puerta ? M('#a8683a', .62) : M('#6f9fb8', .12, .1), 0, y + h / 2, 0)); for (const x of [-1, 1]) g.add(mesh(new T.BoxGeometry(t, h + t * 2, .12), mar, x * (w / 2 + t / 2), y + h / 2, 0)); for (const q of puerta ? [y + h + t / 2] : [y - t / 2, y + h + t / 2]) g.add(mesh(new T.BoxGeometry(w + t * 2, t, .12), mar, 0, q, 0));
  if (puerta) for (const q of [.55, 1.45]) g.add(mesh(new T.BoxGeometry(w * .66, .62, .07), M('#935628', .6), 0, q, 0)); return g;
}
const foco = { traba: [.03, 1.02, 0, .44, .25], cerrojo: [.33, 1.265, 0, .44, .3], bloquecitos: [0, .02, 0, .95, .42], multipunto: [.3, 1.1, 0, 1, 1.5], smart: [.35, 1.2, 0, .5, .4], magnetico: [.52, 1.93, 0, .5, .36], vibracion: [-.55, 1.2, 0, .5, .36] }, atras = new Set(['magnetico', 'vibracion']);
export async function maqueta(t, lv = 1) {
  const D = DEV[t], o = new T.Group(); let f = null;
  if (D.on === 'pipe') o.add(mesh(new T.CylinderGeometry(.055, .055, 1.5, 16), M('#d8d3c6', .5), 0, 1.65, .19), await makeOpening(t, { t: 'pipe', nx: 0, nz: 1 }, lv));
  else if (D.on === 'sky') o.add(mesh(new T.BoxGeometry(1.1, .08, 1.1), M('#6f9fb8', .1), 0, 0, 0), await makeOpening(t, { t: 'sky', w: 1 }, lv));
  else if (D.mount === 'opening' && t !== 'cam_timbre') { const p = D.on === 'door' || t === 'magnetico'; o.add(abertura(p), await makeOpening(t, { t: p ? 'door' : 'window', w: p ? 1 : 1.4 }, lv)); f = foco[t] || null; }
  else if (t === 'perro' || t === 'gansos') { const a = SKU.clone((await glb(t === 'perro' ? 'p/Dog_GermanShepard_01' : 'p/Bird_Goose_White_01')).scene); a.updateMatrixWorld(true); a.traverse(q => { if (q.isSkinnedMesh) { q.boundingBox = null; q.skeleton.update(); } }); o.add(a); }
  else if (t === 'espinas') { const b = (await glb('m/bush')).scene.clone(true); b.traverse(m => { if (m.isMesh && m.material.name === 'leaf') { m.material = m.material.clone(); m.material.color.set('#e0459a'); m.material.alphaTest = .45; } }); o.add(b); }
  else if (['cerco', 'concertina', 'porton'].includes(t)) cercado(o, t); else { o.add(await makeDevice(t === 'gabinete' ? 'caja' : t, lv)); f = foco[t] || null; }
  o.userData.foco = f; o.userData.atras = atras.has(t); if (t === 'barrera') o.userData.foco = [4, .45, 0, 1.2, 1]; return o;
}
function cercado(o, t) {
  const m = M(t === 'porton' ? '#1b1d20' : '#cfd4d9', .3, .85), palo = M('#8f979e', .45, .5);
  if (t === 'concertina') { class R extends T.Curve { getPoint(u, q = new T.Vector3()) { const a = u * 50; return q.set(u * 2 - 1, Math.sin(a) * .3, Math.cos(a) * .3); } } o.add(mesh(new T.TubeGeometry(new R(), 260, .012, 5), m)); for (let i = 0; i < 60; i++) { const a = i / 60 * 50, h = mesh(new T.BoxGeometry(.05, .012, .004), m, i / 30 - 1, Math.sin(a) * .3, Math.cos(a) * .3); h.rotation.z = a; o.add(h); } return; }
  const n = t === 'porton' ? 13 : 3; for (let i = 0; i < n; i++) o.add(mesh(new T.CylinderGeometry(.022, .022, 1.2, 8), t === 'porton' ? m : palo, -1 + 2 * i / (n - 1), 0, 0)); const k = t === 'porton' ? 2 : 4; for (let i = 0; i < k; i++) { const w = mesh(new T.CylinderGeometry(.014, .014, 2, 6), m, 0, -.45 + i * (t === 'porton' ? .9 : .3), 0); w.rotation.z = Math.PI / 2; o.add(w); if (t === 'cerco') for (const x of [-1, 0, 1]) o.add(mesh(new T.CylinderGeometry(.04, .04, .06, 10), M('#f4c400', .4), x, -.45 + i * .3, 0)); }
  if (t === 'cerco') { const r = M('#f4c400', .5), c = mesh(new T.BoxGeometry(.42, .3, .02), r, .5, .05, .05), ra = new T.Shape(); ra.moveTo(.02, .11); ra.lineTo(-.06, -.01); ra.lineTo(0, -.01); ra.lineTo(-.02, -.11); ra.lineTo(.06, .02); ra.lineTo(0, .02); o.add(c, mesh(new T.ShapeGeometry(ra), M('#141200'), .5, .05, .062)); }
}
function dibujar(w, ang = 0) {
  const e = estudio(), r = G.S.r, b = new T.Box3().setFromObject(w), z = b.getSize(new T.Vector3()), m = b.getCenter(new T.Vector3()), f = w.userData.foco; if (f) { m.set(f[0], f[1], f[2]); z.set(f[3], f[4], .1); }
  const R = Math.max(z.x / 1.5, z.y, z.z * .7) * .6 / Math.tan(.244) + z.z * .4, a = (w.userData.atras ? 2.75 : .59) + ang, el = .3; e.cam.position.set(m.x + Math.sin(a) * R * .95, m.y + R * el, m.z + Math.cos(a) * R * .95); e.cam.lookAt(m);
  const ex = r.toneMappingExposure, pr = r.getRenderTarget(); r.toneMappingExposure = 1.1; e.s.add(w); r.setRenderTarget(e.rt); r.setClearColor(0, 0); r.clear(); r.render(e.s, e.cam); r.setRenderTarget(pr); r.toneMappingExposure = ex; e.s.remove(w); return e.rt;
}
const LUT = Uint8ClampedArray.from({ length: 256 }, (_, i) => Math.pow(i / 255, 1 / 2.2) * 255);
function lienzo(px, w, h) { const im = new ImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = ((h - 1 - y) * w + x) * 4, q = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[q + k] = LUT[px[a + k]]; im.data[q + 3] = px[a + 3]; } const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); return c; }
const copiar = (i, c) => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); };
const fotos = {};
export async function miniatura(t, c, lv = 1) {
  const k = t + lv; fotos[k] ||= maqueta(t, lv).then(w => { w.updateMatrixWorld(true); const rt = dibujar(w), px = new Uint8Array(W * H * 4); G.S.r.readRenderTargetPixels(rt, 0, 0, W, H, px); return lienzo(px, W, H); });
  copiar(await fotos[k], c);
}
// La vuelta se fotografía una vez, un cuadro por vez, y después se repite sin costo de render.
const N = 28, vueltas = {}; let turno = 0;
export async function girar(t, c, lv = 1) {
  const yo = ++turno, k = t + lv; await miniatura(t, c, lv); if (calma() || yo !== turno) return; const v = vueltas[k] ||= { f: [], w: null }; if (v.f.length < N) { v.w ||= await maqueta(t, lv); v.w.updateMatrixWorld(true); }
  let i = 0, antes = 0; const lazo = async ms => { if (yo !== turno || !c.isConnected || c.closest('[hidden]')) return; if (ms - antes < 62) return void requestAnimationFrame(lazo); antes = ms;
    if (v.f.length < N) { const px = new Uint8Array(W * H * 4), rt = dibujar(v.w, v.f.length / N * Math.PI * 2); try { await G.S.r.readRenderTargetPixelsAsync(rt, 0, 0, W, H, px); } catch { return; } v.f.push(lienzo(px, W, H)); i = v.f.length - 1; if (v.f.length === N) v.w = null; } else i = (i + 1) % N;
    if (yo === turno) { copiar(v.f[i], c); requestAnimationFrame(lazo); } }; requestAnimationFrame(lazo);
}
// Un tipo de equipo se fotografía por vez para no trabar el armado al abrir una categoría entera.
let cola = Promise.resolve();
export function pedir(lista) { for (const c of lista) cola = cola.then(() => c.isConnected ? miniatura(c.dataset.th, c, +c.dataset.lv || 1) : 0).then(() => new Promise(r => setTimeout(r, 0))).catch(e => console.warn('Miniatura', c.dataset.th, e)); return cola; }
const caras = {};
export async function prontuario(id, c) {
  caras[id] ||= (async () => {
    const X = THIEF[id], p = await new Person({ model: X.m, tint: X.tint, mask: !NOMASK.includes(id) }).init(); p.mx.setTime(1); const e = estudio(), r = G.S.r; e.s.add(p.g); p.g.updateMatrixWorld(true); const h = p.head.getWorldPosition(new T.Vector3()), cam = new T.PerspectiveCamera(26, 1, .05, 20); cam.position.set(h.x + .12, h.y + .06, h.z + 1.42); cam.lookAt(h.x, h.y + .02, h.z);
    const px = new Uint8Array(160 * 160 * 4); r.setRenderTarget(e.rm); r.setClearColor(0, 0); r.clear(); r.render(e.s, cam); r.readRenderTargetPixels(e.rm, 0, 0, 160, 160, px); r.setRenderTarget(null); e.s.remove(p.g); return lienzo(px, 160, 160);
  })(); const i = await caras[id], g = c.getContext('2d'); g.fillStyle = '#8f9189'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = 'rgba(0,0,0,.25)'; for (let y = .15; y < 1; y += .17) { g.beginPath(); g.moveTo(0, y * c.height); g.lineTo(c.width, y * c.height); g.stroke(); } g.drawImage(i, 0, 0, c.width, c.height);
}
// La misma foto en negro, para quien todavía no apareció
export async function silueta(id, c) {
  await prontuario(id, c); const o = document.createElement('canvas'); o.width = o.height = 160; const g = o.getContext('2d'); g.drawImage(await caras[id], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0d0d0b'; g.fillRect(0, 0, 160, 160);
  const d = c.getContext('2d'); d.fillStyle = '#4a4943'; d.fillRect(0, 0, c.width, c.height); d.drawImage(o, 0, 0, c.width, c.height);
}
