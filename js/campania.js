// Orden de la campaña. Los id son estables para no romper guardados; el orden es lo que se juega.
import { LEVELS } from './data.js';
export const ORDEN = LEVELS.slice().sort((a, b) => (a.pos ?? a.id) - (b.pos ?? b.id)).map(l => l.id);
export const casa = id => LEVELS.find(l => l.id === id);
export const lugar = id => ORDEN.indexOf(id) + 1;
export const siguiente = id => ORDEN[ORDEN.indexOf(id) + 1] || 0;
// Una casa se abre al ganar la anterior. `max` queda de las partidas viejas, que numeraban por id.
export function libre(save, id) {
  const i = ORDEN.indexOf(id); if (i < 0) return false; if (!i || save.stars?.[id] || save.adv?.[id]) return true;
  const max = save.max || 1, previa = ORDEN[i - 1]; return !!save.stars?.[previa] || (id <= 8 ? id <= max : previa < max);
}
// Rejas de claraboya y defensas de caño no sirven en una casa que no los tiene.
const PARTE = { sky: 'claraboya', pipe: 'caños para trepar' };
export const noVa = (L, D) => PARTE[D.on] && !L.ops.some(o => o.t === D.on) ? PARTE[D.on] : '';
export const ultima = save => ORDEN.filter(id => libre(save, id)).at(-1);
