// Recorre los `import` fijos desde index.html y escribe la lista de modulepreload entre las dos marcas.
// Sin la lista, el navegador descubre los módulos de a uno por nivel: se entera de three recién después de leer kit.js.
// Van después del importmap: antes de él, los navegadores anteriores a 2025 lo rechazan.
// Uso: node tools/modulos.mjs (no necesita dependencias)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../', import.meta.url)), A = '<!-- modulos -->', B = '<!-- /modulos -->';
export function modulos() {
  const h = fs.readFileSync(R + 'index.html', 'utf8'), mapa = JSON.parse(h.match(/<script type="importmap">(.*?)<\/script>/s)[1]).imports, claves = Object.keys(mapa).sort((a, b) => b.length - a.length), entrada = h.match(/<script type="module" src="([^"]+)"/)[1], vistos = [];
  const sigue = f => { f = path.posix.normalize(f); if (vistos.includes(f)) return; vistos.push(f); for (const [, e] of fs.readFileSync(R + f, 'utf8').matchAll(/(?:^|;)\s*(?:import\s+(?:[\w*{}\s,$]+?\s+from\s+)?|export\s+(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+)['"]([^'"\n]+)['"]/gm)) { const k = claves.find(k => e === k || k.endsWith('/') && e.startsWith(k)); sigue(k ? mapa[k] + e.slice(k.length) : path.posix.join(path.posix.dirname(f), e)); } };
  sigue(entrada); return vistos;
}
export const bloque = () => A + '\n' + modulos().map(f => `<link rel="modulepreload" href="./${f}">`).join('\n') + '\n' + B;
export const actual = () => { const h = fs.readFileSync(R + 'index.html', 'utf8'), i = h.indexOf(A); return i < 0 ? '' : h.slice(i, h.indexOf(B) + B.length); };
if (process.argv[1] === fileURLToPath(import.meta.url)) { let h = fs.readFileSync(R + 'index.html', 'utf8'); const v = actual(); h = v ? h.replace(v, bloque()) : h.replace(/(<script type="importmap">.*?<\/script>\n)/s, (m) => m + bloque() + '\n'); fs.writeFileSync(R + 'index.html', h); console.log(modulos().length, 'módulos'); }
