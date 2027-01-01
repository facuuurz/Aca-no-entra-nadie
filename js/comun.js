// Estado compartido de la partida y utilidades de interfaz. No conoce el 3D.
import { settings } from './options.js';
import { campaign } from './save.js';
import { DEV } from './data.js';

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fmt = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-AR');
export const plural = (n, uno, varios) => n + ' ' + (n === 1 ? uno : varios);
export const KEY = 'acanoentranadie1';
export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento se juega igual */ } }
};
export const progress = campaign(KEY, message => {
  const warn = $('warning') || document.createElement('button');
  warn.id = 'warning';
  warn.textContent = message + '  ×';
  warn.onclick = () => warn.remove();
  document.body.append(warn);
});
export const G = window.G = { ph: 'load', save: progress.save, sel: null, elegidos: new Set(), ghost: null, pick: null, sp: 1, uid: 1, frames: [], evs: [] };
export const OP = G.op = settings(store.get(KEY + 'o'));
export const guardarOpciones = () => store.set(KEY + 'o', OP);
export const persist = () => G.daily || G.tutor ? true : progress.write(G.save);
export const mobile = matchMedia('(pointer:coarse)').matches;
export const angosta = () => innerWidth <= 820 || innerHeight <= 480;
export const calma = () => OP.mov === 0;
export const have = t => G.save.devices.reduce((n, d) => n + (d.t === t), 0);
export const fijo = t => ['system', 'perimeter'].includes(DEV[t].mount);
export const tecla = id => (OP.keys[id] || id).toUpperCase();
export const nextUid = () => { G.uid = Math.max(0, ...G.save.devices.map(d => d.uid)) + 1; };
nextUid();

// Un solo renglón de avisos: los mensajes cortos tapan la ayuda y después la devuelven.
let tt = 0, ayuda = '';
export function toast(m, malo) {
  const h = $('hint'); h.hidden = false; h.textContent = m; h.classList.toggle('malo', !!malo);
  clearTimeout(tt); tt = setTimeout(() => { h.classList.remove('malo'); h.textContent = ayuda; h.hidden = !ayuda; tt = 0; }, 2400);
}
export function consejo(m = '') { ayuda = m; if (tt) return; const h = $('hint'); h.classList.remove('malo'); h.textContent = m; h.hidden = !m; }

// Pregunta con foco atrapado. Devuelve una promesa con true o false.
export function confirmar({ titulo, texto = '', si = 'Dale', no = 'No, volver', peligro = false }) {
  return new Promise(listo => {
    const previo = document.activeElement, f = document.createElement('div');
    f.className = 'velo'; f.setAttribute('role', 'alertdialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-labelledby', 'cfT');
    f.innerHTML = `<div class="ficha"><h2 id="cfT">${esc(titulo)}</h2><p>${texto}</p><div class="fila"><button class="btn ${peligro ? 'rojo' : ''}" data-r="1">${esc(si)}</button><button class="btn sec" data-r="0">${esc(no)}</button></div></div>`;
    const fin = v => { f.remove(); removeEventListener('keydown', tec, true); previo?.focus?.({ preventScroll: true }); listo(v); };
    const tec = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fin(false); } else { if (e.key === 'Tab') atrapar(f, e); e.stopImmediatePropagation(); } };
    f.onclick = e => { const b = e.target.closest('[data-r]'); if (b) fin(b.dataset.r === '1'); else if (e.target === f) fin(false); };
    addEventListener('keydown', tec, true); document.body.append(f); f.querySelector(peligro ? '[data-r="0"]' : '[data-r="1"]').focus({ preventScroll: true });
  });
}
export function atrapar(caja, e) {
  const l = [...caja.querySelectorAll('button,select,input,a[href],[tabindex="0"]')].filter(x => !x.disabled && x.offsetParent); if (!l.length) return;
  const i = l.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? l.length - 1 : i - 1) : i === l.length - 1 ? 0 : i + 1; e.preventDefault(); l[n].focus();
}
// Letra, contraste y paleta. Se aplican sobre la raíz para que alcancen a todos los paneles.
export function aplicarAccesibilidad() {
  const r = document.documentElement; r.style.setProperty('--esc', OP.txt / 100); r.classList.toggle('contraste', !!OP.con); r.classList.toggle('dalto', !!OP.dal); r.classList.toggle('quieto', !OP.mov);
}
aplicarAccesibilidad();
