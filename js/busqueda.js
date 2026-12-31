// Búsqueda, filtros y orden del catálogo. Reglas puras.
import { DEV } from './data.js';
import { nivel, mejorables } from './mejoras.js';
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function filtrar(ids, save, { cat, texto = '', filtro = '', orden = 'precio' }) {
  const q = llano(texto.trim()), n = t => save.devices.reduce((a, d) => a + (d.t === t), 0), nv = t => save.devices.reduce((m, d) => d.t === t ? Math.max(m, nivel(d)) : m, save.lic?.[t] || 0);
  let l = ids; if (q) l = l.filter(t => llano(DEV[t].n + ' ' + DEV[t].uso).includes(q)); else if (cat === 'fav') l = l.filter(t => save.fav?.includes(t)); else if (cat === 'rec') l = (save.recientes || []).filter(t => ids.includes(t)); else if (cat && cat !== 'todo') l = l.filter(t => DEV[t].cat === cat);
  if (filtro === 'plata') l = l.filter(t => DEV[t].p <= save.money); if (filtro === 'puestos') l = l.filter(n); if (filtro === 'mejora') l = l.filter(t => mejorables(save, t).length); if (filtro === 'bateria') l = l.filter(t => DEV[t].batt); if (filtro === 'cable') l = l.filter(t => DEV[t].net !== 'wifi');
  if (cat === 'rec' && !q) return l; const D = t => DEV[t]; return [...l].sort((a, b) => orden === 'caro' ? D(b).p - D(a).p : orden === 'nombre' ? D(a).n.localeCompare(D(b).n, 'es') : orden === 'nivel' ? nv(b) - nv(a) || D(a).p - D(b).p : D(a).p - D(b).p);
}
