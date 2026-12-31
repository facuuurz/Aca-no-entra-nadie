// Simulación masiva: casas × estrategias × semillas × capital × demora × clima. Uso: node tools/masiva.mjs [semillas]
import { preparar, defender, PLANES } from '../tests/ayuda.mjs';
import { LEVELS } from '../js/data.js';
import { ORDEN, casa } from '../js/campania.js';
import { capital, daily } from '../js/daily.js';
const N = +(process.argv[2] || 4), climas = [null, 'tormenta', 'niebla', 'apagon'], filas = {}, malas = []; let total = 0, trabas = 0, peor = 0; const t0 = performance.now(), agarrados = new Map(LEVELS.map(l => [l.id, new Set()]));
for (const id of ORDEN) for (const plan of PLANES) for (const factor of [.7, 1.1, 1.8]) for (let s = 1; s <= N; s++) {
  const base = casa(id), clima = climas[s % 4], demora = [1, 3, 6][(s + PLANES.indexOf(plan)) % 3], L = clima ? { ...base, ev: [...base.ev.filter(e => e[0] !== clima), [clima, 20, clima === 'apagon' ? 40 : 300]] } : base, save = preparar(L, { devices: [], used: {}, nerf: s % 2 ? {} : { magnetico: 1, sirena_ext: 1 }, lic: s % 5 ? {} : { cam_wifi: 2 }, money: Math.round(capital(base.dif) * factor), protocol: ['manual', 'luces', 'sirena'][s % 3] }, plan); total++;
  try { const S = defender(L, save, s * 7919 % 9973 + id, demora, S => { for (const e of S.ev) if (e.k === 'grab') agarrados.get(id).add(e.l.i); }), r = S.result; const k = id + '/' + factor, f = filas[k] ||= { id, factor, n: 0, ...Object.fromEntries(PLANES.map(p => [p, 0])) }; f.n++; f[plan] += r.win; trabas += r.atascos; peor = Math.max(peor, r.atascos); }
  catch (e) { malas.push(e.message); }
}
console.log(`${total} noches en ${((performance.now() - t0) / 1000).toFixed(0)} s. Fallas: ${malas.length}. Trabas: ${trabas} (peor noche: ${peor})`); for (const m of malas.slice(0, 8)) console.log('  ' + m);
console.log('| Casa | Capital | ' + PLANES.join(' | ') + ' |\n|---|---:|' + '---:|'.repeat(4)); for (const f of Object.values(filas)) console.log(`| ${casa(f.id).n} | ${Math.round(f.factor * 100)} % | ` + PLANES.map(p => Math.round(f[p] / (f.n / 4) * 100) + ' %').join(' | ') + ' |');
for (const [id, set] of agarrados) { const l = casa(id).loot.map((x, i) => set.has(i) ? '' : x.n).filter(Boolean); console.log(`${casa(id).n}: robados alguna vez ${set.size}/${casa(id).loot.length}${l.length ? '. Nunca: ' + l.join(', ') : ''}`); }
// Guardia del día: cada desafío de los próximos 90 días tiene que poder ganarse con su plata y sus restricciones
let sin = []; for (let d = 0; d < 90; d++) { const T = daily(Date.now() + d * 864e5); let ok = 0; for (const plan of PLANES) for (const dem of [1, 2, 3]) { if (ok) break; ok = +defender(T.level, preparar(T.level, { devices: [], used: {}, nerf: {}, money: T.budget, protocol: 'manual' }, plan), T.seed, dem).result.win; } if (!ok) sin.push(T.date + ' ' + T.level.n + ' $' + T.budget + ' ' + T.mods.map(m => m.id)); }
console.log(`Guardias ganables: ${90 - sin.length}/90`); for (const s of sin) console.log('  ' + s);
