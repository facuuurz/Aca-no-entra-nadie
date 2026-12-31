// Pantallas del modo libre: elegir casa y salir a la portada.
import { $, G, esc } from './comun.js';
import { opciones } from './libre.js';
import { ventana } from './ventana.js';
import { ico } from './iconos.js';
import { A } from './audio.js';
export function abrirLibre(jugar) {
  A.init(); A.tick();
  const casas = opciones(G.save).map(o => o.id ? `<button data-id="${o.id}">${o.n}. ${esc(o.nombre)}<small>${o.estrellas ? '★'.repeat(o.estrellas) + '☆'.repeat(3 - o.estrellas) : 'Sin ganar'}${o.pisos > 1 ? ' · 2 pisos' : ''}</small></button>` : `<button disabled>${ico('candado')}${o.n}. Bloqueada</button>`).join('');
  ventana({ titulo: 'Práctica sin límite de plata', clase: 'libre', sub: 'Probá lo que quieras. No gasta tu plata, no suma y no cambia tu campaña.', cuerpo: `<div class="casas">${casas}</div>`, alTocar(e, cerrar) { const b = e.target.closest('[data-id]'); if (!b) return; cerrar(); jugar(+b.dataset.id); } });
}
// La recarga vuelve a leer la campaña guardada: nada de la práctica puede quedar en memoria.
export const salir = () => location.reload();
export function vestirPractica() {
  $('tSub').textContent = 'Práctica, no cambia tu campaña';
  let b = $('bSalir'); if (!b) { b = document.createElement('button'); b.id = 'bSalir'; b.className = 'pan'; b.innerHTML = 'Salir<span> de la práctica</span>'; b.setAttribute('aria-label', 'Salir de la práctica'); b.onclick = salir; $('top').after(b); }
  const d = document.querySelector('#intel .guardia details'); if (d) d.innerHTML = '<summary>Reglas de la práctica</summary><small>Tenés todos los equipos de esta casa y plata de sobra. No hay premios, medallas ni figuritas.</small>';
}
