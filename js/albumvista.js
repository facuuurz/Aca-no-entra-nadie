// Pantalla del álbum y anuncio de figurita nueva.
import { $, G, esc, plural } from './comun.js';
import { FIGURITAS, IDS, estado, pegadas, nombre } from './album.js';
import { prontuario, silueta } from './miniaturas.js';
import { ventana } from './ventana.js';
import { A } from './audio.js';
function carta(id, i) {
  const e = estado(G.save, id), [d, s] = G.save.album?.[id] || [0, 0], n = String(i + 1).padStart(2, '0'), [truco, excusa] = FIGURITAS[id];
  const cara = `<div class="cara"><canvas width="160" height="160" data-i="${id}" data-e="${e}" aria-hidden="true"></canvas><i>${n}</i></div>`;
  if (e === 'nada') return `<li class="fgt nada">${cara}<div><h3>Sin ver</h3><p>Todavía no se cruzó con vos.</p></div></li>`;
  const veces = [d && plural(d, 'detención', 'detenciones'), s && plural(s, 'espantada', 'espantadas')].filter(Boolean).join(', ');
  return `<li class="fgt ${e}">${cara}<div><h3>${esc(nombre(id))}</h3>${e === 'pegada' ? `<p><b>Truco:</b> ${esc(truco)}</p><q>${esc(excusa)}</q>` : '<p>Se te escapó. Detenelo para conocer su truco y su excusa.</p>'}<small>${veces}</small></div></li>`;
}
export function abrirAlbum() {
  A.init(); A.tick(); const n = pegadas(G.save); G.nor = 1; // la escena de atrás no se dibuja: los retratos salen antes
  const { v } = ventana({ titulo: 'Álbum de ladrones', clase: 'album', alCerrar: () => { G.nor = 0; }, sub: n === IDS.length ? 'Completo. Están los trece adentro.' : `${n} de ${IDS.length} figuritas. Cada ladrón detenido en la campaña pega la suya.`, cuerpo: `<ol class="figs">${IDS.map(carta).join('')}</ol>` });
  retratos(v);
}
// De a uno, para no trabar la pantalla mientras cargan los modelos
async function retratos(v) {
  for (const c of v.querySelectorAll('canvas[data-i]')) { if (!v.isConnected) return; try { await (c.dataset.e === 'nada' ? silueta : prontuario)(c.dataset.i, c); c.classList.add('ok'); } catch (e) { console.warn('Figurita', c.dataset.i, e); } await new Promise(r => setTimeout(r, 0)); }
}
export function pintarBotonAlbum() { $('bAlb').innerHTML = `Álbum <small class="num">${pegadas(G.save)}/${IDS.length}</small>`; $('bAlb').onclick = abrirAlbum; }
// Para los resultados
export const anuncio = nuevas => nuevas.length ? `<div class="nuevas"><h3>${nuevas.length > 1 ? 'Figuritas nuevas' : 'Figurita nueva'}</h3><p>${nuevas.map(id => esc(nombre(id))).join(', ')}. Vas ${pegadas(G.save)} de ${IDS.length}.</p><button class="btn" data-a="album">Ver el álbum</button></div>` : '';
