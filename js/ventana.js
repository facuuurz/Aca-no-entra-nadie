// Ventana accesible: foco atrapado, Escape, clic afuera y vuelta al botón de origen.
import { atrapar } from './comun.js';
export function ventana({ titulo, sub = '', cuerpo, clase = '', alTocar, alCerrar }) {
  const previo = document.activeElement, v = document.createElement('div'); v.className = 'velo'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-labelledby', 'veT');
  v.innerHTML = `<div class="vent ${clase}"><header><div><h2 id="veT">${titulo}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="btn sec" data-cerrar>Cerrar</button></header><div class="cont" tabindex="0" role="region" aria-labelledby="veT">${cuerpo}</div></div>`;
  const cerrar = () => { if (!v.isConnected) return; v.remove(); removeEventListener('keydown', tecla, true); previo?.focus?.({ preventScroll: true }); alCerrar?.(); };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); cerrar(); } else if (e.key === 'Tab') atrapar(v, e); e.stopImmediatePropagation(); };
  v.onclick = e => { if (e.target === v || e.target.closest('[data-cerrar]')) cerrar(); else alTocar?.(e, cerrar); };
  addEventListener('keydown', tecla, true); document.body.append(v); v.querySelector('[data-cerrar]').focus({ preventScroll: true }); return { v, cerrar };
}
