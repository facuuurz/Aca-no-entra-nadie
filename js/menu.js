// Menú general: un solo lugar para sonido, gráficos, accesibilidad, controles y partida.
import { $, G, OP, KEY, store, mobile, toast, confirmar, guardarOpciones, persist, progress, atrapar, aplicarAccesibilidad } from './comun.js';
import { decode } from './save.js';
import { settings, setupOptions } from './options.js';
import { ico } from './iconos.js';
import { A } from './audio.js';
import { tutorial } from './guia.js';

const K = (...a) => a.map(k => `<kbd>${k}</kbd>`).join(' '), kt = id => `<kbd>${OP.keys[id].toUpperCase()}</kbd>`;
const vista = () => [[K('Arrastrar'), 'Girar la vista'], [K('Clic derecho') + ' y arrastrar', 'Mover la vista'], [K('Ruedita'), 'Acercar y alejar'], [kt('v'), 'Cambiar de piso, o sacar y poner el techo']];
const PC = {
  dia: () => ['De día, armando la casa', [...vista(), [K('Clic'), 'Colocar o elegir un equipo'], [K('Shift') + ' y clic', 'Con un equipo en la mano, colocar varios iguales'], [K('Arrastrar') + ' un equipo elegido', 'Moverlo de lugar'], [kt('q') + ' ' + kt('e'), 'Apuntar o girar el equipo'], [K('Ctrl') + ' y clic', 'Sumar o sacar un equipo de la selección'], [K('Shift') + ' y clic en otro igual', 'Elegir todos los del medio'], [K('Shift') + ' y arrastrar', 'Elegir con un recuadro'], [kt('x'), 'Mover el equipo elegido'], [kt('r') + ' ' + K('Supr'), 'Quitar lo elegido'], [kt('z') + ' ' + kt('y'), 'Deshacer y rehacer'], [kt('k'), 'Abrir o guardar el catálogo'], [kt('t'), 'Taller de mejoras'], [kt('g'), 'Ver la cobertura'], [kt('n'), 'Que venga la noche']]],
  noc: () => ['De noche', [[kt('1'), 'Sirena'], [kt('2'), 'Prender todas las luces'], [kt('3'), 'Hablar por el altavoz'], [kt('4'), 'Llamar al 911'], [K('Tab') + ' ' + kt('c'), 'Ver las cámaras'], [K('←', '→'), 'Pasar de cámara'], [kt('f'), 'Seguir a un ladrón descubierto'], [kt('v'), 'Elegir qué piso mirar'], [K('Espacio'), 'Frenar y seguir el tiempo']]],
};
const TOUCH = {
  dia: () => ['De día, armando la casa', [['Arrastrar con un dedo', 'Girar la vista'], ['Dos dedos', 'Acercar y mover la vista'], ['Tocar un equipo de abajo', 'Leer su ficha y colocarlo'], ['Tocar uno ya puesto', 'Mejorarlo, moverlo o quitarlo'], ['Mejoras', 'Elegir varios equipos de una lista'], ['Planta baja, Planta alta, Techo', 'Elegir qué piso ves']]],
  noc: () => ['De noche', [['Sirena, Luces, Voz, 911', 'Asustar y pedir ayuda'], ['Cámaras', 'Ver las cámaras'], ['Tocar el cartel de un ladrón', 'Seguirlo'], ['Tocar un aviso', 'Ir hasta donde pasó']]],
};
export function controles(touch, first) { const D = touch ? TOUCH : PC, o = [first, ...['dia', 'noc'].filter(k => k !== first)]; return o.map(k => { const [t, l] = D[k](); return `<h3>${t}</h3><dl>${l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`; }).join('') + (touch ? '' : `<h3>En cualquier momento</h3><dl><div><dt>${K('Esc', 'P')}</dt><dd>Abrir y cerrar este menú</dd></div><div><dt>${kt('m')}</dt><dd>Silenciar</dd></div><div><dt>${kt('h')}</dt><dd>Ver esta hoja</dd></div></dl>`); }

export function silenciar(v = !OP.mudo) { OP.mudo = v ? 1 : 0; A.init(); A.mute(!!OP.mudo); if (OP.mudo) window.speechSynthesis?.cancel(); guardarOpciones(); pintarMudo(); if (!OP.mudo) A.ok(); }
export function pintarMudo() { const b = $('bMenu'); b.innerHTML = ico('menu'); b.classList.toggle('mudo', !!OP.mudo); b.title = 'Menú (Esc)' + (OP.mudo ? '. Sonido apagado' : ''); b.setAttribute('aria-label', 'Menú' + (OP.mudo ? ', sonido apagado' : '')); $('mnMudo').textContent = OP.mudo ? 'Prender el sonido' : 'Silenciar'; $('mnMudo').setAttribute('aria-pressed', !!OP.mudo); }
let volver = null, al = {};
export function menu(tab = 'op') {
  if (G.mnu || $('tutoFin') || G.ph === 'load' || G.ph === 'res') return; G.mnu = 1; G.mnT = performance.now(); volver = document.activeElement; const n = G.ph === 'night' || G.ph === 'trans', t = G.ph === 'title';
  $('mnT').textContent = n ? 'Pausa' : 'Menú'; $('mnGo').textContent = t ? 'Volver' : 'Seguir jugando'; $('mnOut').hidden = t || G.ph === 'trans'; $('mnOut').textContent = n ? 'Abandonar la noche' : 'Volver al inicio'; $('mnTut').hidden = n || !!G.tutor; $('mnRe').hidden = n || !!G.daily || !!G.tutor;
  valores(); $('oRe').hidden = true; $('mnAy').innerHTML = controles(mobile, n ? 'noc' : 'dia'); pintarMudo(); pestana(tab); $('menu').hidden = false; $('mnGo').focus({ preventScroll: true });
}
export function menuOff() { if (!G.mnu) return; G.mnu = 0; $('menu').hidden = true; al.volver?.(); volver?.focus?.({ preventScroll: true }); }
// Sin elección guardada, la calidad la decide el equipo y se ajusta sola.
const elegida = () => store.get(KEY + 'q') || 'auto';
function valores() { $('oVol').value = OP.vol; $('oVolN').textContent = OP.vol + '%'; $('oMov').checked = !!OP.mov; $('oCon').checked = !!OP.con; $('oDal').checked = !!OP.dal; $('oRes').checked = !!OP.res; $('oTxt').value = OP.txt; $('ql').value = elegida(); $('oFull').checked = !!document.fullscreenElement; $('oFullR').hidden = !document.documentElement.requestFullscreen; }
function pestana(t) { for (const b of $('mnTabs').children) { b.classList.toggle('on', b.dataset.t === t); b.setAttribute('aria-selected', b.dataset.t === t); } $('mnOp').hidden = t !== 'op'; $('mnAcc').hidden = t !== 'acc'; $('mnCon').hidden = t !== 'con'; $('mnBody').scrollTop = 0; }
function leer() { Object.assign(OP, { vol: +$('oVol').value, mov: +$('oMov').checked, con: +$('oCon').checked, dal: +$('oDal').checked, res: +$('oRes').checked, txt: +$('oTxt').value }); $('oVolN').textContent = OP.vol + '%'; A.vol = OP.vol / 100; if (A.x) A.mute(!!OP.mudo); aplicarAccesibilidad(); guardarOpciones(); G.mn1 = 1; }
export function atraparMenu(e) { if (e.key === 'Tab') atrapar($('mn'), e); }
// acciones: { volver, inicio, abandonar }
export function instalarMenu(acciones) {
  al = acciones; A.vol = OP.vol / 100; A.on = !OP.mudo; const refrescar = setupOptions(OP, A, guardarOpciones);
  $('oVol').oninput = leer; $('oVol').onchange = () => { A.init(); if (OP.vol && OP.mudo) silenciar(false); else A.ok(); }; for (const i of ['oMov', 'oCon', 'oDal', 'oRes', 'oTxt']) $(i).onchange = leer;
  $('oFull').onchange = e => { const r = e.target.checked ? document.documentElement.requestFullscreen?.() : document.exitFullscreen?.(); r?.catch?.(() => { e.target.checked = !!document.fullscreenElement; toast('El navegador no deja usar pantalla completa acá', 1); }); };
  $('ql').onchange = () => { $('oRe').hidden = $('ql').value === elegida(); $('oReT').textContent = G.ph === 'night' ? 'Aplicar y reiniciar (perdés esta noche)' : 'Aplicar y reiniciar'; }; $('oRe').onclick = () => { store.set(KEY + 'q', $('ql').value === 'auto' ? null : $('ql').value); if (G.ph !== 'title') persist(); location.reload(); };
  $('oDef').onclick = () => { const t = OP.tut; Object.assign(OP, settings(), { tut: t }); refrescar(); valores(); aplicarAccesibilidad(); leer(); $('mnAy').innerHTML = controles(mobile, 'dia'); };
  $('teclas').addEventListener('change', () => { $('mnAy').innerHTML = controles(mobile, G.ph === 'night' ? 'noc' : 'dia'); });
  $('mnTabs').onclick = e => { const b = e.target.closest('button'); if (b) pestana(b.dataset.t); }; $('mnGo').onclick = menuOff; $('menu').onclick = e => { if (e.target === $('menu')) menuOff(); }; $('bMenu').onclick = () => menu(); $('mnMudo').onclick = () => silenciar();
  $('mnTut').onclick = async () => {
    if (G.daily && !await confirmar({ titulo: '¿Dejar la guardia del día?', texto: 'Se pierde lo que armaste en esta guardia. Los puntos que ya sumaste quedan.', si: 'Ir al tutorial', no: 'Sigo acá' })) return;
    menuOff(); A.init(); document.getElementById('title').hidden = true; tutorial();
  };
  $('mnOut').onclick = async () => { if (G.ph === 'night') { if (!await confirmar({ titulo: '¿Abandonar la noche?', texto: 'Volvés al armado con todo lo que tenías. Esta noche no cuenta.', si: 'Abandonar', no: 'Seguir jugando', peligro: true })) return; menuOff(); al.abandonar(); } else { menuOff(); al.inicio(); } };
  $('mnRe').onclick = async () => {
    if (!await confirmar({ titulo: '¿Empezar de cero?', texto: 'Se borran tu plata, tus equipos, las casas ganadas y las medallas de la campaña. La Guardia del día y tus opciones quedan.', si: 'Sí, borrar la campaña', peligro: true })) return;
    if (!await confirmar({ titulo: 'Última oportunidad', texto: 'Esto no se puede deshacer desde el juego. ¿Borro la campaña?', si: 'Borrar todo', no: 'No, me quedo', peligro: true })) return;
    if (progress.write(decode('{"lv":1,"max":1,"money":0,"devices":[]}'))) location.reload(); else toast('No se pudo borrar: el navegador no deja guardar', 1);
  };
  pintarMudo(); return refrescar;
}
