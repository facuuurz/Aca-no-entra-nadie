// Números de cada equipo según su nivel. Una sola fuente para la ficha, la comparación y el taller.
import { DEV } from './data.js';
import { eff, reach, hardness, upsWh } from './sim.js';
import { desgaste, nivel } from './mejoras.js';
// Cada fila: [nombre, texto, valor numérico o null, 1 si más es mejor y −1 si menos es mejor]
export function numeros(save, t, lv = 1) {
  const D = DEV[t], s = [], n = desgaste(save, t, lv);
  if (D.range) { const r = reach(save, t, lv); s.push(['Alcance', r.toFixed(1).replace('.', ',') + ' m', r, 1]); }
  if (D.fov && D.fov < 360) s.push(['Ángulo', D.fov + '°', D.fov, 1]);
  if (D.hard) { const h = hardness(save, t, lv); s.push(['Demora al forzar', '+' + h.toFixed(0) + ' s', h, 1]); }
  if (D.climb) { const c = D.climb * eff(save, t, lv); s.push(['Demora al trepar', '+' + c.toFixed(0) + ' s', c, 1]); }
  if (t === 'ups') { const w = upsWh([lv]); s.push(['Batería', w + ' Wh', w, 1]); }
  if (D.cat === 'espantar' || D.cat === 'vivos' || D.cam) { const e = eff(save, t, lv); s.push(['Efecto sobre el miedo', Math.round(e * 100) + ' %', e, 1]); }
  if (D.w) s.push(['Consumo', D.w + ' W', D.w, -1]); else if (D.net || D.siren || D.cam) s.push(['Consumo', 'batería propia', 0, -1]);
  if (D.net) s.push(['Conexión', D.net === 'wifi' ? 'WiFi' : 'cable', null, 0]);
  if (n) s.push(['La banda lo conoce', `−${n * 25} %`, -n, 1]);
  return s;
}
export function antesDespues(save, t, lv) {
  const a = numeros(save, t, lv), b = numeros(save, t, lv + 1), todo = [...new Set([...a, ...b].map(x => x[0]))];
  return todo.map(k => { const x = a.find(r => r[0] === k), y = b.find(r => r[0] === k); return [k, x?.[1] ?? '—', y?.[1] ?? 'ya no', x?.[1] !== y?.[1]]; });
}
export const pastillas = (lv, prox) => `<span class="nv" role="img" aria-label="Nivel ${lv} de 3">${[1, 2, 3].map(i => `<i class="${i <= lv ? 'si' : prox && i === lv + 1 ? 'pr' : ''}"></i>`).join('')}</span>`;
export const consumo = save => 10 + save.devices.reduce((a, d) => a + (DEV[d.t].batt || d.ups === false ? 0 : d.t === 'luz' ? 2 : DEV[d.t].w), 0);
export const autonomia = save => save.devices.some(d => d.t === 'solar') ? Infinity : upsWh(save.devices.filter(d => d.t === 'ups').map(nivel)) / consumo(save);
export const horas = h => h === Infinity ? 'toda la noche' : h ? Math.floor(h) + ' h ' + Math.round(h % 1 * 60) + ' min' : 'sin respaldo';
