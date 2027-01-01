// Mejoras por equipo. Cada equipo instalado tiene su nivel, lo que se invirtió en él y su historial.
import { DEV } from './data.js';
export const NIVEL_MAX = 3;
export const nivel = d => d?.lv || 1;
// Lo que se instala una sola vez y trabaja para toda la casa.
export const central = t => ['system', 'perimeter'].includes(DEV[t].mount);
export const invertido = d => d.paid || 0;
export const reventa = d => DEV[d.t].p + invertido(d);
// La banda aprende un modelo. Cada nivel del equipo compensa un escalón de lo aprendido.
export const desgaste = (save, t, lv = 1) => Math.max(0, Math.min(2, save.nerf?.[t] || 0) - (lv - 1));
export function proxima(d) { const u = DEV[d.t].up[nivel(d) - 1]; return u ? { nombre: u[0], precio: u[1], que: u[2], nivel: nivel(d) + 1 } : null; }
export const deTipo = (save, t) => save.devices.filter(d => d.t === t);
export const mejorables = (save, t) => save.devices.filter(d => (!t || d.t === t) && proxima(d));
// Presupuesto de una compra: separa lo que se puede mejorar de lo que no.
export function presupuesto(save, uids) {
  const set = new Set(uids), sirve = [], no = []; let total = 0;
  for (const d of save.devices) if (set.has(d.uid)) { const p = proxima(d); if (p) { sirve.push(d); total += p.precio; } else no.push(d); }
  return { sirve, no, total, alcanza: total <= save.money };
}
// Todo o nada: si no alcanza para la selección completa no se cobra ni cambia ningún equipo.
export function mejorar(save, uids, noche = save.lv) {
  const q = presupuesto(save, uids); if (!q.sirve.length) return { ok: false, motivo: 'nada', ...q }; if (!q.alcanza) return { ok: false, motivo: 'plata', ...q };
  for (const d of q.sirve) { const p = proxima(d); save.money -= p.precio; d.paid = invertido(d) + p.precio; d.lv = p.nivel; (d.hist ||= []).push([p.nivel, p.precio, noche]); }
  return { ok: true, ...q };
}
// Equipo nuevo. Quien pagó mejoras globales en una versión anterior conserva ese nivel para siempre.
export function nuevo(save, t, uid, extra = {}) { const lv = save.lic?.[t] || 1; return { uid, t, ups: true, ...(lv > 1 ? { lv } : {}), ...extra }; }
export function vender(save, uid) { const i = save.devices.findIndex(d => d.uid === uid); if (i < 0) return 0; const [d] = save.devices.splice(i, 1), v = reventa(d); save.money += v; return v; }
// Mudanza: se recupera todo lo invertido, equipos y mejoras.
export function mudanza(save) { let v = 0; for (const d of save.devices) v += reventa(d); save.money += v; save.devices = []; return v; }
