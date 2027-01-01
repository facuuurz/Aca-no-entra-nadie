// Mide los modelos de assets/m y escribe js/huellas.js. Uso: node tools/huellas.mjs
import fs from 'node:fs';
const dir = new URL('../assets/m/', import.meta.url), out = {};
const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const local = n => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1];
};
const NORM = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.glb')).sort()) {
  const b = fs.readFileSync(new URL(f, dir)), j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)));
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  const go = (i, m) => { const n = j.nodes[i], M = mul(m, local(n)); if (n.mesh != null) for (const p of j.meshes[n.mesh].primitives) { const a = j.accessors[p.attributes.POSITION], q = a.normalized ? NORM[a.componentType] : 1; for (let k = 0; k < 8; k++) { const v = [0, 1, 2].map(d => ((k >> d & 1) ? a.max[d] : a.min[d]) / q); for (let d = 0; d < 3; d++) { const w = M[d] * v[0] + M[4 + d] * v[1] + M[8 + d] * v[2] + M[12 + d]; lo[d] = Math.min(lo[d], w); hi[d] = Math.max(hi[d], w); } } } (n.children || []).forEach(c => go(c, M)); };
  j.scenes[j.scene || 0].nodes.forEach(i => go(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  out[f.slice(0, -4)] = [lo[0], hi[0], lo[2], hi[2], lo[1], hi[1]].map(v => +v.toFixed(3));
}
fs.writeFileSync(new URL('../js/huellas.js', import.meta.url), '// Generado por tools/huellas.mjs. Medidas reales en metros: [x0, x1, z0, z1, y0, y1]\nexport const MED = {\n' + Object.entries(out).map(([k, v]) => `  ${/^[A-Za-z_]\w*$/.test(k) ? k : `'${k}'`}: [${v.join(', ')}],`).join('\n') + '\n};\n');
