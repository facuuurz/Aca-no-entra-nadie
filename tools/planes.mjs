// Victorias por estrategia en cada casa. node tools/planes.mjs [semillas=20] [capital=1.1] [casa,casa]
import { preparar, defender, PLANES } from '../tests/ayuda.mjs';
import { ORDEN, casa } from '../js/campania.js';
import { capital } from '../js/daily.js';
const N = +process.argv[2] || 20, F = +process.argv[3] || 1.1, ids = process.argv[4]?.split(',').map(Number) || ORDEN;
console.log('| Casa | ' + PLANES.join(' | ') + ' |\n|---|' + '---:|'.repeat(PLANES.length));
for (const id of ids) {
  const L = casa(id), f = PLANES.map(plan => { let g = 0, r = 0, n = 0; for (let s = 1; s <= N; s++) { const save = preparar(L, { devices: [], used: {}, nerf: s % 2 ? {} : { magnetico: 1, sirena_ext: 1 }, lic: {}, money: Math.round(capital(L.dif) * F), protocol: ['manual', 'luces', 'sirena'][s % 3] }, plan); try { const S = defender(L, save, s * 7919 % 9973 + id, [1, 3, 6][s % 3]); g += S.result.win; r += S.result.lost; n++; } catch (e) { console.error(e.message); } } return `${Math.round(g / n * 100)} % (${Math.round(r / n * 100)})`; });
  console.log(`| ${L.n} | ${f.join(' | ')} |`);
}
