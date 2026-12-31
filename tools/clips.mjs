// Arma assets/p/anims.glb y js/clips.js con captura de movimiento de Microsoft Rocketbox (MIT).
// Necesita, fuera del repo: npm i three @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer
// Uso: NODE_PATH no alcanza con ESM; correr desde la carpeta que tiene node_modules:
//   node --preserve-symlinks-main /ruta/tools/clips.mjs <carpeta de .fbx> <raíz del repo>
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const req = createRequire(process.cwd() + '/x.js'), imp = n => import(pathToFileURL(req.resolve(n)));
const T = await imp('three'), { FBXLoader } = await imp('three/examples/jsm/loaders/FBXLoader.js');
const { Document, NodeIO } = await imp('@gltf-transform/core'), { ALL_EXTENSIONS, EXTMeshoptCompression } = await imp('@gltf-transform/extensions');
const { resample, quantize, prune, dedup } = await imp('@gltf-transform/functions'), { MeshoptEncoder } = await imp('meshoptimizer');
globalThis.window = globalThis; globalThis.document = { createElementNS: () => ({}) };
const [, , SRC, ROOT] = process.argv;
// ciclo: caminatas y carreras. corte: [desde, hasta] en segundos. vuelta: funde el final con el principio.
const LISTA = {
  walk_slow: { f: 'm_walk_slow_01', ciclo: 1 }, walk_neutral: { f: 'm_walk_neutral_01', ciclo: 1 }, walk_cool: { f: 'm_walk_cool_01', ciclo: 1 }, walk_fast: { f: 'm_walk_fast_01', ciclo: 1 },
  walk_funny: { f: 'm_walk_funny_01', ciclo: 1 }, walk_stroll: { f: 'm_walk_stroll_01', ciclo: 1 }, walk_f: { f: 'f_walk_neutral_01', ciclo: 1 },
  run_slow: { f: 'm_run_slow_01', ciclo: 1 }, run_neutral: { f: 'm_run_neutral_01', ciclo: 1 }, run_fast: { f: 'm_run_fast_01', ciclo: 1 }, run_funny: { f: 'm_run_funny_02', ciclo: 1 }, run_injured: { f: 'm_run_injured', ciclo: 1 }, run_f: { f: 'f_run_neutral_01', ciclo: 1 },
  idle_neutral: { f: 'm_idle_neutral_01', vuelta: 1 }, idle_breathe: { f: 'm_idle_breathe_01', vuelta: 1 }, idle_f: { f: 'f_idle_neutral_01', corte: [0, 8], vuelta: 1 }, idle_nervous: { f: 'm_idle_nervous_01', corte: [2, 9.5], vuelta: 1 },
  idle_look: { f: 'm_idle_look_around_01', vuelta: 1 }, idle_scratch: { f: 'm_idle_scratch_head_01', vuelta: 1 }, idle_dust: { f: 'm_idle_dust_01', vuelta: 1 },
  crouch_in: { f: 'm_crouch_in' }, crouch_idle: { f: 'm_crouch_idle', corte: [0, 4], vuelta: 1 }, crouch_out: { f: 'm_crouch_out' },
  knock: { f: 'm_knock_door', corte: [.8, 5] }, listen_door: { f: 'm_listen_door', corte: [0, 5] }, try_in: { f: 'm_try_door_inwards' }, try_out: { f: 'm_try_door_outwards' },
  work_mid: { f: 'm_work_mid', corte: [1, 8], vuelta: 1 }, photo: { f: 'm_take_picture' }, cough: { f: 'm_idle_cough_01' }, shrug: { f: 'm_gestic_shrug_01' }, wave: { f: 'm_wave_01' },
  cheer: { f: 'm_cheer_01', corte: [0, 6], vuelta: 1 }, dancing_cool: { f: 'm_dancing_cool', corte: [2, 11], vuelta: 1 }, dancing_silly: { f: 'm_dancing_silly', corte: [2, 11], vuelta: 1 }, angry: { f: 'm_gestic_talk_angry_01', corte: [1, 9], vuelta: 1 },
};
const lado = s => ['Clavicle', 'UpperArm', 'Forearm', 'Hand', 'Finger0', 'Finger01', 'Finger1', 'Finger11', 'Finger2', 'Finger21', 'Finger3', 'Finger31', 'Finger4', 'Finger41', 'Thigh', 'Calf', 'Foot', 'Toe0'].map(b => `Bip01 ${s} ${b}`);
const HUESOS = ['Bip01', 'Bip01 Spine', 'Bip01 Spine1', 'Bip01 Spine2', 'Bip01 Neck', 'Bip01 Head', ...lado('L'), ...lado('R')];
// Giro local de la pelvis en los personajes. En la captura el giro se reparte distinto entre Bip01 y pelvis.
const PELVIS = new T.Quaternion(.7071067690849304, .7071067690849304, 0, 0), INV = PELVIS.clone().invert();
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene(), nodes = {}, meta = {};
for (const h of HUESOS) { nodes[h] = doc.createNode(h); scene.addChild(nodes[h]); }
const r3 = v => +v.toFixed(3);
for (const [name, o] of Object.entries(LISTA)) {
  const b = fs.readFileSync(`${SRC}/${o.f}.fbx`), rig = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), ''), clip = rig.animations[0];
  const mx = new T.AnimationMixer(rig), ac = mx.clipAction(clip); ac.play(); ac.setLoop(T.LoopOnce); ac.clampWhenFinished = true;
  const B = {}; rig.traverse(x => { B[x.name] ??= x; });
  const t0 = o.corte?.[0] ?? 0, t1 = Math.min(clip.duration, o.corte?.[1] ?? 1e9), D = t1 - t0, n = Math.round(D * (o.ciclo ? 30 : 20)), S = [];
  const p = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    mx.setTime(Math.min(t0 + D * i / n, clip.duration - 1e-5)); rig.updateMatrixWorld(true); const f = { q: {}, w: {} };
    for (const h of HUESOS) f.q[h] = B[h.replace(/ /g, '_')].quaternion.clone();
    f.q.Bip01.multiply(B.Bip01_Pelvis.quaternion).multiply(INV); f.p = B.Bip01.position.clone().multiplyScalar(.01);
    for (const s of ['L', 'R']) for (const k of ['Foot', 'Toe0']) f.w[s + k] = B[`Bip01_${s}_${k}`].getWorldPosition(p).clone().multiplyScalar(.01);
    S.push(f);
  }
  const paso = S[n].p.z - S[0].p.z; let F = S;
  const m = meta[name] = { d: r3(D) };
  if (o.ciclo) {
    m.v = r3(paso / D); m.l = r3(paso);
    // Contacto: la punta o el tobillo casi quietos respecto del suelo, con el avance del cuerpo incluido.
    const at = i => { const k = Math.floor(i / n), j = i - k * n; return { w: S[j].w, dz: k * paso }; }, con = {};
    for (const s of ['L', 'R']) { con[s] = []; for (let i = 0; i < n; i++) { let q = 1e9; for (const k of ['Foot', 'Toe0']) { const a = at(i + n - 1), c = at(i + n + 1), A = a.w[s + k], C = c.w[s + k]; q = Math.min(q, Math.hypot(C.x - A.x, C.y - A.y, C.z + c.dz - A.z - a.dz) / (2 * D / n)); } con[s].push(q < .32 * Math.max(1, m.v * .55)); } }
    const ini = c => { let b = 0, bl = -1; for (let i = 0; i < n; i++) { if (!c[i] || c[(i + n - 1) % n]) continue; let l = 0; while (l < n && c[(i + l) % n]) l++; if (l > bl) { bl = l; b = i; } } return [b, bl]; };
    const [a0, la] = ini(con.L), [b0, lb] = ini(con.R);
    // El ciclo arranca cuando apoya el pie izquierdo, así todas las marchas se mezclan en fase.
    F = []; for (let i = 0; i <= n; i++) { const k = (i + a0) % n, w = i + a0 >= n ? 1 : 0, f = S[k]; F.push({ q: f.q, p: new T.Vector3(f.p.x, f.p.y, f.p.z + w * paso - paso * (i + a0) / n) }); }
    let mz = 0, mxs = 0; for (let i = 0; i < n; i++) { mz += F[i].p.z / n; mxs += F[i].p.x / n; } for (const f of F) { f.p.z -= mz; f.p.x -= mxs; }
    m.a = [0, r3(la / n)]; m.b = [r3(((b0 - a0 + n) % n) / n), r3(lb / n)];
  } else {
    const c = new T.Vector3(); if (o.vuelta) { for (const f of S) c.add(f.p); c.multiplyScalar(1 / S.length); } else c.copy(S[0].p); F = S.map(f => ({ q: f.q, p: new T.Vector3(f.p.x - c.x, f.p.y, f.p.z - c.z) }));
    if (o.vuelta) { const k = Math.min(12, n >> 2), out = F.slice(0, n - k + 1).map(f => ({ q: { ...f.q }, p: f.p.clone() })); for (let i = 0; i < k; i++) { const u = i / k, e = u * u * (3 - 2 * u), A = F[n - k + 1 + i] || F[n]; for (const h of HUESOS) out[i].q[h] = A.q[h].clone().slerp(F[i].q[h], e); out[i].p = A.p.clone().lerp(F[i].p, e); } F = out; m.d = r3(D * (F.length - 1) / n); m.r = 1; }
  }
  const N = F.length - 1, time = doc.createAccessor().setType('SCALAR').setArray(Float32Array.from(F, (_, i) => m.d * i / N)).setBuffer(buf), an = doc.createAnimation(name);
  const ch = (h, path, type, arr) => { const s = doc.createAnimationSampler().setInput(time).setOutput(doc.createAccessor().setType(type).setArray(arr).setBuffer(buf)).setInterpolation('LINEAR'); an.addSampler(s).addChannel(doc.createAnimationChannel().setTargetNode(nodes[h]).setTargetPath(path).setSampler(s)); };
  ch('Bip01', 'translation', 'VEC3', Float32Array.from(F.flatMap(f => f.p.toArray())));
  for (const h of HUESOS) { let prev = null; const a = []; for (const f of F) { const q = f.q[h].clone().normalize(); if (prev && prev.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w); prev = q; a.push(...q.toArray()); } ch(h, 'rotation', 'VEC4', Float32Array.from(a)); }
}
await MeshoptEncoder.ready; await doc.transform(resample({ tolerance: 6e-4 }), dedup());
for (const a of doc.getRoot().listAnimations()) for (const c of a.listChannels()) if (c.getTargetPath() === 'rotation') { const o = c.getSampler().getOutput(); if (o.getComponentType() === 5126) o.setArray(Int16Array.from(o.getArray(), v => Math.round(Math.max(-1, Math.min(1, v)) * 32767))).setNormalized(true); }
await doc.transform(prune({ keepLeaves: true }));
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
const out = await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).writeBinary(doc);
fs.writeFileSync(`${ROOT}/assets/p/anims.glb`, out);
fs.writeFileSync(`${ROOT}/js/clips.js`, '// Generado por tools/clips.mjs. d: duración, v: velocidad natural, l: metros por ciclo,\n// a y b: apoyo del pie izquierdo y derecho [inicio, largo] en fracción del ciclo, r: se repite.\nexport const CLIPS = {\n' + Object.entries(meta).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n') + '\n};\n');
console.log(out.length, meta);
