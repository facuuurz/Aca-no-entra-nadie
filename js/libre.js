// Modo libre: practicar en una casa abierta, con plata de sobra. Usa el mismo aislamiento que la
// Guardia del día (G.daily y una partida propia), así que nunca toca la campaña ni sus marcas.
import { LEVELS } from './data.js';
import { ORDEN, casa, lugar, libre } from './campania.js';
import { decode } from './save.js';
export const PLATA = 100000;
export const abiertas = save => ORDEN.filter(id => libre(save, id));
// La misma forma que un turno diario, sin puntos, objetivos ni condiciones. La estrella evita los tutoriales.
export function turnoLibre(id) {
  const level = LEVELS.find(l => l.id === id); if (!level) return null;
  return { libre: 1, date: '', seed: 0, level, budget: PLATA, mods: [], objetivos: [], save: decode(JSON.stringify({ version: 3, lv: id, max: 1, money: PLATA, devices: [], adv: { [id]: 1 }, stars: { [id]: 1 } })) };
}
export const opciones = save => ORDEN.map(id => libre(save, id) ? { id, n: lugar(id), nombre: casa(id).n, pisos: casa(id).off ? 2 : 1, estrellas: save.stars?.[id] || 0 } : { n: lugar(id) });
