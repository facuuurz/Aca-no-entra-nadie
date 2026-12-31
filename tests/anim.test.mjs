// Animación sin navegador: carga los esqueletos reales y mide pies, manos y patas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
const R = new URL('../', import.meta.url);
globalThis.self ??= globalThis;
const KIT = 'data:text/javascript,' + encodeURIComponent(`
import * as T from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; import * as SKU from 'three/addons/utils/SkeletonUtils.js'; import fs from 'node:fs';
export { T, SKU }; const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); const C = new Map();
export const glb = p => { if (!C.has(p)) C.set(p, (async () => { await MeshoptDecoder.ready; const b = fs.readFileSync(new URL('assets/' + p + '.glb', '${R}')), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)); delete j.images; delete j.textures; delete j.samplers; for (const k of ['extensionsUsed', 'extensionsRequired']) j[k] = j[k]?.filter(e => !/webp/i.test(e)); for (const m of j.materials || []) { m.pbrMetallicRoughness = {}; delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; }
 let s = Buffer.from(JSON.stringify(j)); s = Buffer.concat([s, Buffer.alloc((4 - s.length % 4) % 4, 32)]); const r = b.subarray(20 + n), h = Buffer.alloc(20); h.write('glTF', 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(20 + s.length + r.length, 8); h.writeUInt32LE(s.length, 12); h.write('JSON', 16); const o = Buffer.concat([h, s, r]); return new Promise((y, x) => L.parse(o.buffer.slice(o.byteOffset, o.byteOffset + o.length), '', y, x)); })()); return C.get(p); };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o; }; export const std = c => new T.MeshStandardMaterial({ color: c });`);
registerHooks({ resolve(s, c, n) { if (s === 'three') return n(new URL('vendor/three.module.js', R).href, c); if (s.startsWith('three/addons/')) return n(new URL('vendor/jsm/' + s.slice(13), R).href, c); if (s === './kit.js') return { url: KIT, shortCircuit: true, format: 'module' }; return n(s, c); },
  load(u, c, n) { return u.startsWith(R.href) && u.endsWith('.js') ? n(u, { ...c, format: 'module' }) : n(u, c); } });
const { Person, Beast } = await import('../js/actors.js'), { RASGO, POSE, FONDO } = await import('../js/poses.js'), { CLIPS } = await import('../js/clips.js'), { Suelto } = await import('../js/caida.js'), { T } = await import(KIT);
const LOOK = { cacho: 'Male_Adult_18', pocho: 'Male_Adult_09', melli: 'Male_Adult_17', grafo: 'Female_Adult_14', profe: 'Business_Male_04', mono: 'Male_Adult_18' };
const crea = async id => { const p = await new Person({ id, model: LOOK[id] || 'Male_Adult_18', mask: false }).init(); p.mide = 1; return p; };
const w = b => b.getWorldPosition(new T.Vector3());
const anda = (p, v, seg, hz = 30, h = { an: v > 2 ? 'corre' : 'camina' }) => { let z = p.g.position.z; for (let i = 0; i < seg * hz; i++) { z += v / hz; p.g.position.z = z; p.anima(1 / hz, h); } return z; };

test('los clips pesan poco y existen todos los que se usan', () => {
  assert.ok(fs.statSync(new URL('assets/p/anims.glb', R)).size < 3.5e6);
  for (const r of Object.values(RASGO)) for (const k of [r.marcha, r.corre, r.reposo]) assert.ok(CLIPS[k], k); for (const f of Object.values(FONDO)) assert.ok(CLIPS[f.c] && (!f.b || CLIPS[f.b]));
});
test('el pie apoyado no patina al caminar, trotar ni correr', async () => {
  for (const id of ['cacho', 'pocho', 'melli', 'grafo', 'profe', 'mono']) for (const v of [.9, 1.4, 2, 2.9, 3.8]) {
    const p = await crea(id); anda(p, v, 1.5); p.cuerpo.desliz = 0; const f0 = p.marcha.f; let ciclos = 0, f = f0; const z0 = p.g.position.z; for (let i = 0; i < 120; i++) { anda(p, v, 1 / 30); if (p.marcha.f < f) ciclos++; f = p.marcha.f; }
    const paso = p.cuerpo.desliz * 100 / Math.max(1, ciclos * 2); if (process.env.MIDE) console.log(id, v, 'm/s', paso.toFixed(2), 'cm por paso'); assert.ok(paso < 3, `${id} a ${v} m/s patina ${paso.toFixed(1)} cm por paso`); assert.ok(p.g.position.z - z0 > v * 3.9);
  }
});
test('la fase de la marcha depende de los metros y no de los cuadros', async () => {
  const f = []; for (const hz of [20, 60, 144]) { const p = await crea('volta'); p.marcha.f = 0; p.marcha.mov = 1; anda(p, 1.3, 3, hz); f.push(p.marcha.f); } for (const x of f) { const d = Math.abs(x - f[2]); assert.ok(Math.min(d, 1 - d) < .06, f.join(' ')); }
});
test('ninguna pose rompe el esqueleto ni hunde los pies', async () => {
  const p = await crea('cacho'), l = p.cuerpo.lado, largo = i => [w(l[i].muslo).distanceTo(w(l[i].gemelo)), w(l[i].gemelo).distanceTo(w(l[i].pie)), w(l[i].brazo).distanceTo(w(l[i].ante)), w(l[i].ante).distanceTo(w(l[i].mano))]; p.anima(.03, { an: 'quieto' }); const L0 = [largo(0), largo(1)];
  for (const an of [...Object.keys(POSE), ...Object.keys(FONDO)]) { if (['lleva1', 'lleva2', 'piso'].includes(an)) continue; p.cur = null; for (let i = 0; i < 45; i++) p.anima(1 / 30, { an, prog: i / 45, alt: .3, ar: { ph: 'esposa', k: i / 45 } }, { sube: an === 'auto' ? i / 45 : i * .02 });
    for (const i of [0, 1]) { largo(i).forEach((v, k) => assert.ok(Math.abs(v - L0[i][k]) < .004, `${an}: hueso ${k} mide ${v}`)); const y = w(l[i].pie).y; assert.ok(Number.isFinite(y) && y > .05, `${an}: tobillo en ${y}`); assert.ok(w(l[i].mano).y > .02, an + ': mano bajo el piso'); } assert.ok(w(p.head).y > .1, an); }
});
test('caerse y levantarse termina parado y nunca atraviesa el suelo', async () => {
  const p = await crea('melli'); let min = 9; for (let i = 0; i < 150; i++) { const f = Math.max(0, 2.2 - i / 30); p.anima(1 / 30, { an: f ? 'cae' : 'levanta', fall: f }); min = Math.min(min, w(p.head).y); if (i === 45) assert.ok(w(p.head).y < .5); } assert.ok(min > .05); assert.ok(w(p.head).y > 1.4);
});
test('esposado: las muñecas quedan juntas y detrás, y el policía las agarra', async () => {
  const a = await crea('cacho'), b = await new Person({ model: 'Police_Male_01', rol: 'poli' }).init(); b.g.position.z = -.52; const m = [new T.Vector3(), new T.Vector3()];
  for (let i = 0; i < 70; i++) { a.anima(1 / 30, { an: 'esposado', ar: { ph: 'esposa', k: i / 69, c: 0 } }); w(a.handL).toArray().forEach((v, k) => m[0].setComponent(k, v)); m[1].copy(w(a.hand)); b.anima(1 / 30, { an: 'esposa' }, { manoMundo: m }); }
  assert.ok(m[0].distanceTo(m[1]) < .16, 'muñecas a ' + m[0].distanceTo(m[1])); assert.ok(m[0].z < -.1 && m[1].z < -.1); assert.ok(w(b.handL).distanceTo(m[0]) < .1); assert.ok(w(b.hand).distanceTo(m[1]) < .1);
});
test('las patas pisan sin patinar en caminata, trote y galope', async () => {
  for (const [k, vs] of [['perro', [.6, 1.9, 4.2]], ['gansos', [.4, 1.6]]]) for (const v of vs) { const p = await new Beast(k).init(); p.mide = 1; let z = 0; for (let i = 0; i < 180; i++) { if (i === 60) p.desliz = 0; z += v / 30; p.g.position.z = z; p.update(1 / 30, v, v > 2.4 ? 'corre' : 'camina', 0, {}); for (const l of p.patas) assert.ok(w(l.d).y > -.02 && w(l.d).y < .4, `${k} ${v}`); } const cm = p.desliz * 100 / (v * 4); if (process.env.MIDE) console.log(k, v, 'm/s', cm.toFixed(2), 'cm por metro'); assert.ok(cm < 4, `${k} a ${v}: ${cm.toFixed(1)} cm por metro`); }
  const p = await new Beast('perro').init(); for (const an of ['sentado', 'duerme', 'olfatea', 'alerta', 'ladra', 'ataca', 'come']) for (let i = 0; i < 60; i++) { p.update(1 / 30, 0, an, 0, {}); for (const n of ['Head', 'Tail3', 'Pelvis']) { const y = w(p.b[n]).y; assert.ok(y > -.04 && y < 1.2, `${an} ${n} ${y}`); } }
});
test('lo que se suelta cae, rebota y queda apoyado en una cara', () => {
  for (let n = 0; n < 12; n++) { const V = new T.Object3D(); V.position.set(0, 1, 0); V.rotation.set(n, n * 2, 0); let golpes = 0; const s = new Suelto(0, V, [.6, .4, .3], 0, 1, .5); for (let i = 0; i < 300; i++) s.paso(1 / 60, () => golpes++); assert.ok(s.quieto && golpes > 0); assert.ok([.15, .2, .3].some(h => Math.abs(s.p.y - h) < .01), 'altura ' + s.p.y); assert.ok(Math.hypot(s.p.x, s.p.z) < 2); }
});

test('costo de animar: el nivel de detalle ahorra trabajo', async () => {
  const p = await crea('cacho'), q = await new Beast('perro').init(), ms = lod => { p.lod = lod; const t = performance.now(); for (let i = 0; i < 400; i++) { p.g.position.z += .05; p.anima(1 / 60, { an: 'camina' }); } return (performance.now() - t) / 400; }; ms(0); const a = ms(0), b = ms(2); let t = performance.now(); for (let i = 0; i < 400; i++) { q.g.position.z += .05; q.update(1 / 60, 0, 'corre', 0, {}); } t = (performance.now() - t) / 400;
  if (process.env.MIDE) console.log('persona', a.toFixed(3), 'ms; lejos', b.toFixed(3), 'ms; perro', t.toFixed(3), 'ms'); assert.ok(b < a * .6);
});
