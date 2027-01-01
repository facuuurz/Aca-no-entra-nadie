// Catálogo de abajo: categorías, buscador, filtros, favoritos, comparación y plegado.
import { CATS, DEV } from './data.js';
import { $, G, OP, esc, fmt, plural, have, fijo, guardarOpciones, persist, angosta, mobile, toast, tecla } from './comun.js';
import { nivel, proxima, desgaste, mejorables, NIVEL_MAX } from './mejoras.js';
import { numeros } from './fichas.js';
import { filtrar } from './busqueda.js';
import { ico } from './iconos.js';
import { pedir, miniatura } from './miniaturas.js';
import { A } from './audio.js';
import { ficha, abrirTaller, cerrarTaller } from './taller.js';
import { noVa } from './campania.js';
import { tomar, soltar, elegir } from './planificar.js';

const LISTAS = [{ id: 'todo', n: 'Todos' }, ...CATS, { id: 'fav', n: 'Favoritos' }, { id: 'rec', n: 'Recientes' }];
const F = { texto: '', filtro: '', orden: 'precio' }, comparados = new Set(); let comparando = false;
export const tope = L => L.eq ?? L.id;
export const vedado = t => !!G.L.veda?.includes(t);
export const disponibles = () => Object.keys(DEV).filter(t => DEV[t].u <= tope(G.L));
const maximo = t => G.save.devices.reduce((m, d) => d.t === t ? Math.max(m, nivel(d)) : m, G.save.lic?.[t] || 0);

export function pestanas() {
  $('tabs').innerHTML = LISTAS.filter(c => ['todo', 'fav', 'rec'].includes(c.id) || disponibles().some(t => DEV[t].cat === c.id)).map(c => `<button role="tab" data-c="${c.id}" aria-selected="${G.cat === c.id && !!OP.cat}" class="${G.cat === c.id && OP.cat ? 'on' : ''}" title="${esc(c.n)}" aria-label="${esc(c.n)}">${ico(c.id)}<span class="nom">${esc(c.n)}</span></button>`).join('');
  $('bCat').innerHTML = ico('abajo') + `<span class="nom">Catálogo</span>`; $('bCat').title = `${OP.cat ? 'Guardar' : 'Abrir'} el catálogo (${tecla('k')})`; $('bCat').setAttribute('aria-label', $('bCat').title); $('bCat').setAttribute('aria-expanded', !!OP.cat); $('dock').classList.toggle('plegado', !OP.cat); contarMejoras();
}
export function plegar(v = !OP.cat) { OP.cat = v ? 1 : 0; guardarOpciones(); pestanas(); if (OP.cat) tarjetas(); A.tick(); }
export function contarMejoras() { const n = mejorables(G.save).length, b = $('bTal'); b.innerHTML = ico('mej') + `<span class="nom">Mejoras</span>${n ? `<span class="cant num">${n}</span>` : ''}`; b.title = `Taller de mejoras (${tecla('t')})`; b.setAttribute('aria-label', `Taller de mejoras, ${plural(n, 'equipo se puede', 'equipos se pueden')} mejorar`); }
let anterior = '';
export function tarjetas() {
  if (!OP.cat || G.ph !== 'plan') return; const S = G.save, todos = filtrar(disponibles(), S, { cat: G.cat, ...F }), l = [...todos.filter(t => !noVa(G.L, DEV[t])), ...todos.filter(t => noVa(G.L, DEV[t]))], caja = $('cards'), clave = [G.cat, F.texto, F.filtro, F.orden].join('|'), x = caja.scrollLeft;
  caja.innerHTML = l.map(t => {
    const D = DEV[t], n = have(t), lv = Math.max(1, maximo(t)), falta = D.p - S.money, sin = noVa(G.L, D), lleno = D.max && n >= D.max, up = mejorables(S, t).length, ds = desgaste(S, t, S.lic?.[t] || 1), fv = S.fav?.includes(t);
    return `<div class="card ${falta > 0 && !lleno || vedado(t) || sin ? 'caro' : ''}" data-t="${t}"><button class="ent" data-t="${t}" aria-label="${esc(D.n)}, ${fmt(D.p)}${sin ? ', esta casa no tiene ' + sin : ''}${n ? ', ' + plural(n, 'puesto', 'puestos') : ''}${falta > 0 ? ', te faltan ' + fmt(falta) : ''}"><canvas width="240" height="150" data-th="${t}" data-lv="${lv}"></canvas><b>${esc(D.n)}</b><span class="pre num">${fmt(D.p)}<small>${sin ? 'acá no va' : vedado(t) ? 'hoy no' : lleno ? 'ya está' : falta > 0 ? 'faltan ' + fmt(falta) : D.u === tope(G.L) && !n && tope(G.L) > 1 ? 'nuevo' : ''}</small></span></button><span class="chi">${n ? `<span class="num">x${n}</span>` : ''}${up ? `<span class="m" title="${plural(up, 'mejora disponible', 'mejoras disponibles')}">▲ ${up}</span>` : ''}${ds ? `<span class="nf" title="La banda ya lo conoce">−${ds * 25}%</span>` : ''}</span><button class="est" aria-pressed="${!!fv}" aria-label="${fv ? 'Sacar de' : 'Sumar a'} favoritos: ${esc(D.n)}">${ico('fav')}</button></div>`;
  }).join('') || `<p>${F.texto ? `No hay equipos que digan «${esc(F.texto)}».` : G.cat === 'fav' ? 'Tocá la estrella de un equipo y queda acá.' : G.cat === 'rec' ? 'Acá aparece lo último que compraste.' : 'Con ese filtro no queda ningún equipo.'}</p>`;
  if (clave === anterior) caja.scrollLeft = x; else caja.scrollLeft = 0; anterior = clave; marcarTarjetas(); pedir(caja.querySelectorAll('canvas'));
}
export function marcarTarjetas() { document.querySelectorAll('.card').forEach(c => { c.classList.toggle('on', !comparando && (c.dataset.t === G.pick || c.dataset.t === G.insT)); c.classList.toggle('cmp', comparados.has(c.dataset.t)); }); const b = $('bCmp'); b.innerHTML = ico('comparar') + (comparando ? comparados.size > 1 ? `Ver ${comparados.size} lado a lado` : `Elegí ${comparados.size ? 'otro' : 'dos o tres'}` : 'Comparar'); b.setAttribute('aria-pressed', comparando); }
function dejarDeComparar() { comparando = false; comparados.clear(); marcarTarjetas(); }
function comparacion() {
  const l = [...comparados], v = document.createElement('div'), S = G.save, filas = [...new Set(l.flatMap(t => numeros(S, t, 1).map(n => n[0])))]; v.className = 'velo'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Comparar equipos');
  const celda = (t, k) => numeros(S, t, 1).find(n => n[0] === k), fila = k => { const c = l.map(t => celda(t, k)), val = c.filter(x => x && x[2] != null && x[3]).map(x => x[2] * x[3]), m = val.length > 1 && new Set(val).size > 1 ? Math.max(...val) : null; return `<tr><th>${esc(k)}</th>${c.map(x => `<td class="${x && m != null && x[2] * x[3] === m ? 'mej' : ''}">${x ? x[1] : '—'}</td>`).join('')}</tr>`; }, T = (k, f) => `<tr><th>${k}</th>${l.map(t => `<td>${f(DEV[t], t)}</td>`).join('')}</tr>`;
  v.innerHTML = `<div class="ficha ancha"><table class="cmpG"><thead><tr><th></th>${l.map(t => `<th><canvas width="240" height="150" data-t="${t}"></canvas>${esc(DEV[t].n)}</th>`).join('')}</tr></thead><tbody>${T('Precio', D => fmt(D.p))}${filas.map(fila).join('')}${T('Ventaja', D => esc(D.ven))}${T('Debilidad', D => esc(D.deb))}${T('Mejoras', D => D.up.map(u => esc(u[0]) + ' ' + fmt(u[1])).join('<br>'))}</tbody></table><div class="fila">${l.map(t => `<button class="btn" data-p="${t}">Llevar ${esc(DEV[t].n.toLowerCase())}</button>`).join('')}<button class="btn sec" data-x="1">Cerrar</button></div></div>`;
  const fin = () => { removeEventListener('keydown', tec, true); v.remove(); dejarDeComparar(); }, tec = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); fin(); } else if (!['Tab', 'Enter', ' '].includes(e.key)) e.stopImmediatePropagation(); };
  v.onclick = e => { const p = e.target.closest('[data-p]')?.dataset.p; if (p || e.target === v || e.target.closest('[data-x]')) { fin(); if (p) tocarTarjeta(p); } }; addEventListener('keydown', tec, true); document.body.append(v); v.querySelectorAll('canvas').forEach(c => miniatura(c.dataset.t, c)); v.querySelector('.btn').focus();
}
export function tocarTarjeta(t) {
  A.tick(); if (comparando) { if (!comparados.delete(t)) { if (comparados.size > 2) { toast('Se comparan hasta tres equipos', 1); return; } comparados.add(t); } marcarTarjetas(); return; }
  cerrarTaller(); if (G.pick === t) { soltar(); $('insp').hidden = true; G.insT = null; marcarTarjetas(); return; } soltar(); elegir([]); if (noVa(G.L, DEV[t])) { ficha(t); return; }
  // Lo que trabaja para toda la casa primero se explica: se instala con el botón de la ficha.
  if (fijo(t)) { const D = DEV[t], puesto = S(t); ficha(t, D.max && have(t) >= D.max ? puesto : undefined); return; }
  ficha(t); if (!mobile && !angosta()) tomar(t);
}
const S = t => G.save.devices.filter(d => d.t === t).pop();
// Resumen de una frase al pasar el mouse o dejar el dedo apoyado
let globo, espera = 0, largo = 0;
function resumen(c) {
  globo?.remove(); globo = null; clearTimeout(espera); if (!c) return; const D = DEV[c.dataset.t], r = c.getBoundingClientRect(), sin = noVa(G.L, D); globo = document.createElement('div'); globo.id = 'resumen'; globo.setAttribute('role', 'tooltip'); globo.innerHTML = `<b>${esc(D.n)}</b>${esc(sin ? `Esta casa no tiene ${sin}.` : D.uso)}`; document.body.append(globo);
  globo.style.left = Math.max(8, Math.min(innerWidth - globo.offsetWidth - 8, r.left + r.width / 2 - globo.offsetWidth / 2)) + 'px'; globo.style.top = r.top - globo.offsetHeight - 8 + 'px';
}
function buscar(v) { $('dock').classList.toggle('filtra', v); $('bFil').setAttribute('aria-expanded', v); $('bFil').classList.toggle('on', v); if (!v && (F.texto || F.filtro)) { F.texto = F.filtro = $('fBus').value = $('fFil').value = ''; tarjetas(); } }
export function instalarCatalogo() {
  $('bFil').innerHTML = ico('lupa'); $('bFil').title = 'Buscar, filtrar y comparar'; $('bFil').setAttribute('aria-label', 'Buscar, filtrar y comparar'); $('bFil').onclick = () => { A.tick(); const v = !$('dock').classList.contains('filtra') || !OP.cat; if (!OP.cat) plegar(true); buscar(v); if (v && !mobile) $('fBus').focus(); }; buscar(innerHeight >= 900 && !angosta());
  const buscador = $('fBus'); buscador.parentElement.title = 'Buscar por nombre o por lo que hace';
  $('tabs').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; A.tick(); if (OP.cat && G.cat === b.dataset.c && !F.texto) { plegar(false); return; } G.cat = b.dataset.c; F.texto = buscador.value = ''; if (!OP.cat) { OP.cat = 1; guardarOpciones(); } pestanas(); tarjetas(); };
  $('tabs').onkeydown = e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const l = [...$('tabs').children], i = l.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); e.stopPropagation(); l[(i + (e.key === 'ArrowRight' ? 1 : -1) + l.length) % l.length].focus(); };
  $('cards').onclick = e => { const s = e.target.closest('.est'), c = e.target.closest('.card'); if (!c) return; if (largo) { largo = 0; return; } resumen(); const t = c.dataset.t; if (s) { const f = G.save.fav ||= []; const i = f.indexOf(t); if (i < 0) f.push(t); else f.splice(i, 1); persist(); A.tick(); tarjetas(); return; } tocarTarjeta(t); };
  const cj = $('cards'); cj.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.card'); clearTimeout(espera); if (!c) { resumen(); return; } espera = setTimeout(() => resumen(c), 260); }); cj.addEventListener('pointerleave', () => resumen()); cj.addEventListener('scroll', () => resumen(), { passive: true });
  cj.addEventListener('pointerdown', e => { largo = 0; if (e.pointerType === 'mouse') return; const c = e.target.closest('.card'); clearTimeout(espera); if (c) espera = setTimeout(() => { largo = 1; resumen(c); }, 420); }); for (const k of ['pointerup', 'pointercancel']) cj.addEventListener(k, e => { if (e.pointerType !== 'mouse') { clearTimeout(espera); setTimeout(() => resumen(), largo ? 1800 : 0); } });
  cj.addEventListener('contextmenu', e => e.preventDefault());
  $('cards').addEventListener('wheel', e => { if (!e.deltaX && $('cards').scrollWidth > $('cards').clientWidth) { $('cards').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  buscador.oninput = () => { F.texto = buscador.value; tarjetas(); }; $('fFil').onchange = e => { F.filtro = e.target.value; tarjetas(); }; $('fOrd').onchange = e => { F.orden = e.target.value; tarjetas(); };
  $('bCat').onclick = () => plegar(); $('bTal').onclick = () => { A.tick(); $('taller').hidden ? abrirTaller() : cerrarTaller(); }; $('bCmp').onclick = () => { A.tick(); if (comparando && comparados.size > 1) { comparacion(); return; } if (comparando) { dejarDeComparar(); return; } soltar(); comparando = true; marcarTarjetas(); };
}
