// Recorrido guiado: ilumina una parte de la pantalla por vez y la explica en una frase.
import { $, G, OP, esc, guardarOpciones, atrapar } from './comun.js';
import { ico } from './iconos.js';
const PASOS = [
  ['#c', 'Esta casa es tuya hasta mañana', 'Girala arrastrando y acercate con la ruedita o dos dedos. Esta noche van a querer entrar.'],
  ['#bInf', 'Mirá quién viene', 'El informe dice qué ladrones vienen, qué saben hacer y si se corta la luz.'],
  ['#dock', 'Elegí un equipo y ponelo', 'Tocá una tarjeta y después una pared, una ventana o el pasto. Quitarlo devuelve toda la plata.'],
  ['#ver', 'Buscá lo que quedó flojo', 'Cobertura muestra qué ve cada equipo. Accesos marca en rojo las entradas regaladas.'],
  ['#bGo', 'Cuando estés listo, que venga la noche', 'De noche manejás la sirena, las luces, el altavoz y el 911. No los gastes todos juntos.'],
];
export function tutorial() {
  $('guia')?.remove(); let i = 0; const g = document.createElement('div'); g.id = 'guia'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'Tutorial'); g.innerHTML = '<div class="foco"></div><div class="globo"></div>'; document.body.append(g); G.guia = 1;
  const fin = () => { G.guia = 0; g.remove(); removeEventListener('keydown', tec, true); removeEventListener('resize', ver); OP.tut.gral = 1; guardarOpciones(); }, ir = n => { i = n; if (i >= PASOS.length) fin(); else ver(); };
  const ver = () => {
    const [sel, t, m] = PASOS[i], el = document.querySelector(sel), r = el && el.offsetParent !== null && sel !== '#c' ? el.getBoundingClientRect() : { left: innerWidth * .3, top: innerHeight * .28, width: innerWidth * .4, height: innerHeight * .36 }, f = g.firstChild, b = g.lastChild;
    Object.assign(f.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); b.innerHTML = `<h3>${esc(t)}</h3><p>${esc(m)}</p><div class="fila"><span>${i + 1} de ${PASOS.length}</span>${i < PASOS.length - 1 ? '<button data-s="1">Saltear</button>' : ''}<button class="si" data-n="1">${i < PASOS.length - 1 ? 'Seguir' : 'A jugar'}</button></div>`;
    const bw = b.offsetWidth, bh = b.offsetHeight, abajo = r.top + r.height + 18 + bh < innerHeight; b.style.left = Math.max(14, Math.min(innerWidth - bw - 14, r.left)) + 'px'; b.style.top = Math.max(14, abajo ? r.top + r.height + 18 : r.top - bh - 18 > 0 ? r.top - bh - 18 : innerHeight - bh - 14) + 'px'; b.querySelector('.si').focus({ preventScroll: true });
  };
  const tec = e => { if (e.key === 'Escape') { e.preventDefault(); fin(); } else if (e.key === 'Tab') atrapar(g, e); else if (e.key === 'ArrowRight') ir(i + 1); else if (e.key === 'ArrowLeft' && i) ir(i - 1); if (!['Enter', ' '].includes(e.key)) e.stopImmediatePropagation(); };
  g.onclick = e => { if (e.target.closest('[data-s]')) fin(); else if (e.target.closest('[data-n]')) ir(i + 1); }; addEventListener('keydown', tec, true); addEventListener('resize', ver); ver();
}
