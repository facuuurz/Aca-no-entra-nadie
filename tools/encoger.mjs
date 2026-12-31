// Achica las texturas de los modelos que en pantalla nunca llegan a mostrarlas enteras.
// La cámara no se acerca a menos de 4 m (js/stage.js): a esa distancia, con 1080 líneas y dpr 1,5, un metro ocupa
// 528 píxeles. Con 512 píxeles por lado alcanza para todo lo que mide menos de un metro.
// Uso, desde la carpeta que tiene node_modules (sharp y glTF-Transform):
//   node --preserve-symlinks-main /ruta/tools/encoger.mjs <raíz del repo>
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const req = createRequire(process.cwd() + '/x.js'), imp = n => import(pathToFileURL(req.resolve(n)));
const { NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS } = await imp('@gltf-transform/extensions'), { MeshoptDecoder, MeshoptEncoder } = await imp('meshoptimizer'), sharp = (await imp('sharp')).default;
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]); const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
// En los cuadros la pintura conserva su color a 1024: es lo que se mira.
const MIN = ['garden_gnome', 'portable_generator', 'power_box_01', 'security_camera_01', 'security_camera_02', 'fancy_picture_frame_01', 'fancy_picture_frame_02'], raiz = process.argv[2]; let total = 0;
for (const n of MIN) {
  const ruta = `${raiz}/assets/m/${n}.glb`, antes = fs.statSync(ruta).size, doc = await io.read(ruta), R = doc.getRoot(), color = new Set(R.listMaterials().map(m => m.getBaseColorTexture()));
  for (const t of R.listTextures()) { const [w, h] = t.getSize(), k = Math.max(w, h); if (k <= 512 || n.startsWith('fancy') && color.has(t)) continue; const nor = R.listMaterials().some(m => m.getNormalTexture() === t); t.setImage(await sharp(t.getImage()).resize(Math.round(w * 512 / k), Math.round(h * 512 / k), { kernel: 'lanczos3' }).webp({ quality: 86, effort: 6, smartSubsample: nor }).toBuffer()); }
  R.listExtensionsUsed().find(e => e.extensionName === 'EXT_meshopt_compression')?.setEncoderOptions({ method: 'quantize' }); const b = await io.writeBinary(doc); fs.writeFileSync(ruta, b); total += antes - b.length; console.log(n.padEnd(26), (antes / 1024 | 0) + ' -> ' + (b.length / 1024 | 0) + ' KB');
}
console.log('ahorro', total / 1024 | 0, 'KB');
