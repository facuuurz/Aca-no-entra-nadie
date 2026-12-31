// Agrega niveles de detalle a los modelos: cada nivel es otra lista de triángulos sobre los mismos vértices,
// así no se repiten posiciones, UV ni pesos del esqueleto. Los lee `glb` en js/kit.js.
// Necesita, fuera del repo: npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
// Uso, desde la carpeta que tiene node_modules:
//   node --preserve-symlinks-main /ruta/tools/niveles.mjs <raíz del repo> [modelo...]
// Se puede correr de nuevo: descarta los niveles anteriores.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const req = createRequire(process.cwd() + '/x.js'), imp = n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS, EXTMeshoptCompression } = await imp('@gltf-transform/extensions'), { compactPrimitive } = await imp('@gltf-transform/functions');
const { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier: S } = await imp('meshoptimizer');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, S.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [raiz, ...solo] = process.argv.slice(2), META = [.42, .15, .045];
// Mide 25 cm y traía 25.549 triángulos: se recorta también el modelo de cerca.
const RECORTE = { gaming_console: .26 };
// Las hojas son tarjetas sueltas: sacar triángulos las rompe.
const NO = ['tree', 'bush'];
const plano = (a, n) => { const o = new Float32Array(a.getCount() * n), e = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); for (let k = 0; k < n; k++) o[i * n + k] = e[k]; } return o; };
function area(p, ix) { const a = p.getAttribute('POSITION'), v = i => a.getElement(i, []); let s = 0; for (let i = 0; i < ix.length; i += 3) { const [x, y, z] = [v(ix[i]), v(ix[i + 1]), v(ix[i + 2])], b = y.map((q, k) => q - x[k]), c = z.map((q, k) => q - x[k]); s += Math.hypot(b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]); } return s; }
function simplifica(p, meta, tope, permisivo) {
  const ix = Uint32Array.from(p.getIndices().getArray()), pos = plano(p.getAttribute('POSITION'), 3), nor = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0'), n = pos.length / 3, at = new Float32Array(n * 5);
  if (nor) { const a = plano(nor, 3); for (let i = 0; i < n; i++) at.set(a.subarray(i * 3, i * 3 + 3), i * 5); } if (uv) { const a = plano(uv, 2); for (let i = 0; i < n; i++) at.set(a.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
  const [r, e] = S.simplifyWithAttributes(ix, pos, 3, at, 5, permisivo ? [.12, .12, .12, .25, .25] : [.5, .5, .5, 1, 1], null, Math.max(12, Math.floor(ix.length * meta / 3) * 3), tope, permisivo ? ['Permissive', 'Prune'] : []);
  return [r, e * S.getScale(pos, 3)];
}
for (const d of ['p', 'm']) for (const f of fs.readdirSync(`${raiz}/assets/${d}`).sort()) {
  const n = f.replace('.glb', ''); if (n === 'anims' || NO.includes(n) || solo.length && !solo.includes(n)) continue;
  const ruta = `${raiz}/assets/${d}/${f}`, antes = fs.statSync(ruta).size, doc = await io.read(ruta), R = doc.getRoot(), buf = R.listBuffers()[0], linea = [];
  for (const m of R.listMeshes()) if (m.getExtras().nivel) { for (const p of m.listPrimitives()) { p.getIndices().dispose(); p.dispose(); } m.dispose(); }
  const escala = new Map(); for (const no of R.listNodes()) if (no.getMesh()) escala.set(no.getMesh(), Math.max(...no.getWorldScale().map(Math.abs)));
  R.listMeshes().forEach((m, k) => {
    const P = m.listPrimitives(); let k0 = escala.get(m) || 1; if (d === 'p') { let y = 0; for (const p of P) { const a = p.getAttribute('POSITION').getMinNormalized([]), b = p.getAttribute('POSITION').getMaxNormalized([]); y = Math.max(y, ...b.map((v, i) => v - a[i])); } k0 = (n.startsWith('Dog') ? 1.15 : n.startsWith('Bird') ? .75 : 1.8) / y; }
    if (RECORTE[n]) for (const p of P) { if (p.getIndices().getCount() < 9e3 * 3) continue; const [r, e] = simplifica(p, RECORTE[n], 1, true); p.getIndices().setArray(new Uint16Array(r)); compactPrimitive(p); console.log('  recorte', n, r.length / 3, (e * k0 * 1000).toFixed(2) + ' mm'); }
    let antesN = P.reduce((s, p) => s + p.getIndices().getCount() / 3, 0); linea.push(antesN); if (antesN < 400) return;
    META.forEach((meta, i) => {
      let err = 0, tot = 0, perdida = 0; const l = P.map(p => { const c = p.getIndices().getCount(); let [r, e] = c / 3 < 60 ? [p.getIndices().getArray(), 0] : simplifica(p, meta, 1, i > 0 || d === 'm'); if (r.length < 3) r = p.getIndices().getArray().slice(0, 3); err = Math.max(err, e * k0) ; const q = 1 - area(p, r) / area(p, p.getIndices().getArray()); perdida = Math.max(perdida, q); tot += r.length / 3; return r; });
      err += Math.max(0, perdida - .03) * .12; // si adelgaza patas o respaldos, se nota antes de lo que dice el error
      if (tot > antesN * .8) return; antesN = tot;
      const q = doc.createMesh('nivel').setExtras({ nivel: i + 1, de: k, err: +err.toPrecision(3) }); l.forEach((r, j) => q.addPrimitive(P[j].clone().setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint16Array(r)).setBuffer(buf)))); linea.push(`${tot}@${(err * 1000).toFixed(1)}mm`);
    });
  });
  if (!R.listExtensionsUsed().some(e => e.extensionName === 'EXT_meshopt_compression')) doc.createExtension(EXTMeshoptCompression).setRequired(true); R.listExtensionsUsed().find(e => e.extensionName === 'EXT_meshopt_compression').setEncoderOptions({ method: 'quantize' });
  const b = await io.writeBinary(doc); fs.writeFileSync(ruta, b); console.log(n.padEnd(32), (antes / 1024 | 0) + ' -> ' + (b.length / 1024 | 0) + ' KB', linea.join('  '));
}
