// Tutorial jugable. Vigila cada cuadro si el jugador hizo lo que pide el paso, resalta dónde y frena la noche mientras explica.
import { T } from './kit.js';
import { $, G, OP, KEY, store, esc, fmt, mobile, angosta, calma, tecla, progress, nextUid, guardarOpciones, confirmar, atrapar, toast } from './comun.js';
import { LEVELS } from './data.js';
import { decode } from './save.js';
import { siguiente, lugar } from './campania.js';
import { PASOS, NOCHE } from './pasos.js';
import { SimGuiada, nivelGuiado, partidaGuiada, miraEntrada, sensorPuesto, PREMIO, PRESUPUESTO } from './guiada.js';
import { enPantalla, refrescar, cancelar } from './planificar.js';
import { abandonar, startNight } from './noche.js';
import { controles } from './menu.js';
import { fly } from './vista.js';
import { ico } from './iconos.js';
import { A } from './audio.js';

const casaUno = () => LEVELS[0], CLAVE = KEY + 't', LENTO = 8;
const ZONAS = ['#top', '#bInf', '#dock', '#bGo', '#der', '#feed', '#act', '#spd', '#log'];
let al = {}, E = null, caja, mano, css, luces = null;
export function instalarGuia(acciones) { al = acciones; }

// ---------- quién lo ve
export const virgen = S => !Object.keys(S.stars || {}).length && !Object.keys(S.adv || {}).length && !S.devices.length;
export const pendiente = () => !OP.tut.gral && virgen(progress.save);

// ---------- entrar y salir
export async function tutorial() {
  if (G.tutor || G.ph === 'load' || G.ph === 'trans' || G.ph === 'night') return;
  const nuevo = virgen(progress.save), casa = casaUno(), base = partidaGuiada(casa), v = store.get(CLAVE); let p = 0;
  G.save = base; if (v && Number.isInteger(v.p) && v.p > 0 && v.p <= NOCHE) { const s = decode(JSON.stringify({ ...base, devices: v.d, money: v.m })); if (s) { G.save = s; p = v.p; } }
  G.daily = null; nextUid(); E = { i: p, nuevo, hechas: new Set(), sucesos: new Set(), t: 0, vista: { giro: 0, corre: 0, zoom: 0 }, compras: 0, foto: null, vuelta: null, aviso: '', avisoT: 0, festejo: 0, pausa: 0, hizo: k => E.sucesos.has(k), asegura };
  G.tutor = { E, freno: 0, deja, suceso, cuadro, fin, sim: (L, S) => new SimGuiada(L, S), alPlan };
  await cargar(nivelGuiado(casa)); montar(); G.plan(); await refrescar(); entrar(p);
  if (!p) { E.pausa = 1; const si = await confirmar({ titulo: 'La casita de Nati', texto: 'Nati se va de vacaciones y te deja las llaves. En tres minutos aprendés todo haciéndolo: armás la casa, viene un ladrón de verdad y lo mandás en cana. <b>Lo que uses hoy lo paga ella.</b>', si: 'Dale, mostrame', no: 'Ya sé jugar' }); if (!E) return; E.pausa = 0; if (!si) await saltear(true); }
}
async function cargar(L) { if (G.L?.id === L.id) { G.L = G.grid.L = G.V.L = L; G.V.resetNight(); } else await al.cargando(() => al.openLevel(L)); }
function desmontar() { for (const e of [caja, mano, css]) e?.remove(); apagarLuces(); document.removeEventListener('click', panel); removeEventListener('keydown', tocada, true); removeEventListener('pointerdown', tocada, true); removeEventListener('wheel', tocada, true); document.body.classList.remove('tuto'); caja = mano = css = null; }
async function volver() { desmontar(); E = null; G.tutor = null; if (G.ph === 'night' || G.ph === 'trans') abandonar(); G.save = progress.save; G.daily = null; nextUid(); G.sel = null; G.elegidos = new Set(); }
async function saltear(ya) {
  if (!ya) { E.pausa = 1; const si = await confirmar({ titulo: '¿Saltear el tutorial?', texto: 'Lo podés repetir cuando quieras desde el menú.', si: 'Saltear', no: 'Sigo aprendiendo' }); if (!E) return; E.pausa = 0; if (!si) return; }
  const nuevo = E.nuevo; store.set(CLAVE, null); OP.tut.gral = 1; guardarOpciones(); await volver();
  await cargar(LEVELS.find(l => l.id === G.save.lv)); if (nuevo) al.play(1); else al.title();
}
// Al ganar: la campaña cobra una suma fija una sola vez. Los equipos de práctica quedan acá.
function cobrar() { const S = progress.save; S.adv[1] = 1; S.stars[1] = Math.max(S.stars[1] || 0, 1); S.max2 = 1; S.money += PRESUPUESTO + PREMIO; progress.write(S); }
async function fin() {
  const s = G.sim, bien = s.result.win && s.stat.det > 0; E.cerrando = 1; abandonar();
  if (!bien) {
    E.cerrando = 0; E.pausa = 1; const si = await confirmar({ titulo: 'Se te escapó', texto: s.stat.stolen ? `Cacho se llevó ${fmt(s.stat.stolen)}. Pasa cuando la policía llega tarde: prendé las luces y llamá apenas lo veas.` : 'Cacho se fue sin que lo agarraran. Llamá al 911 apenas lo tengas a la vista.', si: 'Repetir la noche', no: 'Volver al armado' });
    if (!E) return; E.pausa = 0; if (si) { entrar(NOCHE + 1); startNight(); } return;
  }
  const nuevo = E.nuevo; if (nuevo) cobrar(); store.set(CLAVE, null); OP.tut.gral = OP.tut.mej = 1; guardarOpciones(); await volver(); A.ok(); cierre(nuevo);
}
function cierre(nuevo) {
  const v = document.createElement('div'), sig = siguiente(1); v.className = 'velo'; v.id = 'tutoFin'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-labelledby', 'tfT');
  v.innerHTML = `<div class="ficha ancha"><h2 id="tfT">Acá no entró nadie</h2><p>Cacho durmió en la comisaría y no se llevó nada. ${nuevo ? `Nati te deja <b>${fmt(progress.save.money)}</b> para lo que viene. ` : ''}Estos son todos los controles. Los volvés a ver ${mobile ? 'cuando quieras en el menú, en Controles' : `con la tecla <kbd>${esc(tecla('h'))}</kbd> o en el menú`}.</p><div class="hoja">${controles(mobile, 'dia')}</div><div class="fila">${nuevo ? `<button class="btn" data-f="sig">Ir a la casa ${lugar(sig)}</button><button class="btn sec" data-f="uno">Repetir la casa 1 sin ayuda</button>` : '<button class="btn" data-f="ini">Volver al inicio</button>'}</div></div>`;
  const tec = e => { if (e.key === 'Tab') atrapar(v, e); if (!['Enter', ' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'].includes(e.key)) e.stopImmediatePropagation(); };
  v.onclick = async e => { const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return; removeEventListener('keydown', tec, true); v.remove(); if (f === 'sig') al.casaNueva(sig); else { await cargar(LEVELS.find(l => l.id === G.save.lv)); if (f === 'uno') al.play(1); else al.title(); } };
  addEventListener('keydown', tec, true); document.body.append(v); v.querySelector('.btn').focus({ preventScroll: true });
}

// ---------- avanzar
const paso = () => PASOS[E.i], activa = () => paso().tareas.findIndex((_, k) => !E.hechas.has(k)), lista = () => !paso().cuando || E.lista;
function entrar(i) {
  E.i = i; Object.assign(E, { t: 0, tm: 0, festejo: 0, compras: 0, lista: 0, corre: 0, t0sim: G.sim?.t || 0, mal: '', aviso: '', avisoT: 0, cam0: null, gesto: 1 }); E.hechas.clear(); E.sucesos.clear(); E.vista = { giro: 0, corre: 0, zoom: 0 };
  const p = paso(); if (i <= NOCHE) { if (G.ph === 'plan') cancelar(); E.foto = JSON.stringify([G.save.devices, G.save.money]); store.set(CLAVE, { p: i, d: G.save.devices, m: G.save.money }); }
  if (p.compra && !OP.cat) document.getElementById('bCat').click(); if (p.cat && G.cat !== p.cat && OP.cat) document.querySelector(`#tabs [data-c="${p.cat}"]`)?.click();
  p.entra?.(E); if (p.frente && i <= NOCHE) alFrente(); pintar();
}
// Si el jugador dejó la casa de espaldas, la vista vuelve al frente para que se vea lo que brilla.
function alFrente() { const c = G.S.cam.position, o = G.S.ctl.target, a = Math.atan2(c.x - o.x, c.z - o.z), h = Math.atan2(G.home.p.x - G.home.t.x, G.home.p.z - G.home.t.z), d = c.distanceTo(o); if (angosta() || Math.abs(Math.atan2(Math.sin(a - h), Math.cos(a - h))) > .5 || d < 11 || d > 26 || o.distanceTo(G.home.t) > 3) { const y = new T.Vector3(0, innerHeight > innerWidth ? 2.6 : 0, 0); fly(G.home.p.clone().add(y), G.home.t.clone().add(y), .9); } } // parado, la casa baja para que el panel no la tape
function completar() { const p = paso(); E.festejo = p.espera || 1.5; G.tutor.freno = 0; regla = css.textContent = ''; apagarLuces(); mano.hidden = true; (A.paso || A.ok).call(A); pintar(); }
function seguir() { paso().alSalir?.(E); if (E.vuelta != null) { const v = E.vuelta; E.vuelta = null; entrar(v); } else if (E.i + 1 < PASOS.length) entrar(E.i + 1); else { E.hecho = 1; pintar(); } }
function retroceder(i, m) { E.vuelta = Math.max(E.vuelta ?? 0, E.i); entrar(i); decir(m); }
async function repetir() {
  if (E.festejo) return; if (E.i > NOCHE) { E.cerrando = 1; abandonar(); E.cerrando = 0; entrar(NOCHE + 1); startNight(); return; }
  cancelar(); [G.save.devices, G.save.money] = JSON.parse(E.foto); await refrescar(); if (E) entrar(E.i);
}
function alPlan() { if (E && !E.cerrando && E.i > NOCHE) entrar(NOCHE); }
function decir(m) { E.aviso = m; E.avisoT = 5; pintar(); }
function asegura(n) { if (G.save.money >= n) return; G.save.money = n; G.hud?.(); toast('Nati te giró lo que faltaba'); }

// ---------- lo que el juego consulta y avisa
function deja(que, x) {
  const p = paso(), ahora = p.tareas[activa()]?.t.toLowerCase(); let ok = true, m = '';
  if (que === 'comprar') { ok = !!p.compra?.includes(x); m = p.compra ? 'Ese no es para este paso. Buscá el que brilla.' : 'Guardá la plata de Nati para después.'; }
  else if (que === 'mejorar') { ok = !!p.mejora; m = 'Las mejoras vienen en un ratito.'; }
  else if (que === 'noche') { ok = !!p.noche; m = `Todavía no estás listo. Te faltan ${NOCHE - E.i} pasos antes de la noche.`; }
  else if (que === 'accion') { ok = p.accion === x && lista(); m = E.i > NOCHE && !lista() ? 'Todavía no. Esperá a tenerlo cerca.' : 'Guardalo, que después tarda en recargarse.'; }
  else if (que === 'camara') { ok = !!G.S.cctv || !!p.camara && lista() || E.i > PASOS.findIndex(q => q.camara); m = 'La cámara viene enseguida.'; }
  if (E.festejo && que !== 'camara') ok = false;
  if (!ok && !E.festejo) { (A.pista || A.no).call(A); decir(m + (ahora ? ` Ahora: ${ahora}.` : '')); } return ok;
}
function suceso(k) { if (!E) return; const [a, b] = k.split(' '); E.sucesos.add(k); E.sucesos.add(a); if (a === 'deshacer') E.sucesos.add('deshacer ' + b); if (a === 'poner') E.compras++; }

// ---------- cada cuadro
function cuadro(dt) {
  if (!E || E.cerrando || E.hecho || !caja) return; const p = paso(); if (E.pausa) { G.tutor.freno = 1; return; }
  mirarVista(); if (E.avisoT > 0 && (E.avisoT -= dt) <= 0) { E.aviso = ''; pintar(); }
  if (E.festejo) { if ((E.festejo -= dt) <= 0) { E.festejo = 0; seguir(); } return; }
  if (G.ph === 'plan' && E.i > 3 && E.i <= NOCHE && p.id !== 'mover' && !G.pick && !G.mov) {
    if (!G.save.devices.some(d => G.DEV[d.t].cam)) return retroceder(3, 'Te quedaste sin cámara. Poné otra, que sin eso no hay prueba.');
    if (E.i > 4 && !miraEntrada(G.grid, G.save)) return retroceder(3, 'La cámara ya no mira la entrada. Acomodala.');
    if (E.i > 5 && !sensorPuesto(G.save)) return retroceder(5, 'Se fue el sensor de la puerta. Poné otro.');
  }
  if (p.compra && !G.pick) asegura(Math.min(...p.compra.map(t => G.DEV[t].p)));
  if (p.cuando && !E.lista) { G.tutor.freno = 0; if (p.cuando()) { E.lista = 1; E.t = 0; pintar(); } else return; }
  E.t += dt; const n = activa(), ta = p.tareas[n]; let cambio = 0;
  if (ta?.suelto?.(E) && n && E.hechas.delete(n - 1)) cambio = 1;
  else p.tareas.forEach((q, k) => { if (!E.hechas.has(k) && (!p.orden || k === n) && q.ok(E)) { E.hechas.add(k); cambio = 1; } });
  if (cambio) { E.t = 0; E.corre = 0; E.gesto = 1; if (activa() < 0) { completar(); return; } if (p.tareas[activa()].despeja && angosta()) cancelar(); A.tick(); pintar(); }
  const mal = p.mal?.(E) || ''; if (mal !== E.mal) { E.mal = mal; pintar(); }
  const q = p.tareas[activa()]; E.corre += dt; G.tutor.freno = G.ph === 'night' && !(q?.corre > E.corre) ? 1 : 0;
  if (E.t >= LENTO && !E.ayuda || E.t < LENTO && E.ayuda) { E.ayuda = E.t >= LENTO ? 1 : 0; if (E.ayuda) { E.gesto = 1; (A.pista || A.tick).call(A); } pintar(); }
  resaltar(q);
}
// Giro, corrida y zoom que hizo el jugador. Los viajes automáticos de la cámara no cuentan.
const v3 = new T.Vector3();
function mirarVista() {
  const c = G.S.cam.position, o = G.S.ctl.target, v = E.vista, d = v3.copy(c).sub(o), n = { a: Math.atan2(d.x, d.z), h: Math.acos(Math.max(-1, Math.min(1, d.y / d.length()))), l: d.length(), x: o.x, z: o.z }, b = E.cam0; E.cam0 = n; if (!b || G.fly) return;
  let a = Math.abs(n.a - b.a); if (a > Math.PI) a = 2 * Math.PI - a; v.giro += a + Math.abs(n.h - b.h); v.corre += Math.hypot(n.x - b.x, n.z - b.z); v.zoom += Math.abs(n.l / b.l - 1);
}

// ---------- panel
const RATON = b => `<svg class="raton" data-r="${b}" viewBox="0 0 24 32" aria-hidden="true"><rect x="2.500" y="1.500" width="19" height="29" rx="9.500"/><path class="iz" d="M11.500 2v11H3V10.500A8.500 8.500 0 0 1 11.500 2z"/><path class="de" d="M12.500 2v11H21V10.500A8.500 8.500 0 0 0 12.500 2z"/><rect class="ru" x="10.300" y="5" width="3.400" height="7" rx="1.700"/></svg>`;
const dibujo = q => mobile ? `<span class="gestos">${(q.to || []).map(x => `<b>${esc(x)}</b>`).join('')}</span>` : `<span class="gestos">${(q.tk || []).map(x => typeof x === 'string' ? `<i>${esc(x)}</i>` : x[0] === 'raton' ? RATON(x[1]) : x[0] === 'fija' ? `<kbd data-k="${esc(x[1].toLowerCase())}">${esc(x[1])}</kbd>` : `<kbd data-k="${esc(OP.keys[x[1]])}">${esc(tecla(x[1]))}</kbd>`).join('')}</span>`;
function pintar() {
  if (!caja) return; const p = paso(), n = activa(), ok = E.festejo > 0 || E.hecho, espera = p.cuando && !E.lista && !ok, q = p.tareas[n], pis = x => typeof x === 'function' ? x(E) : x, ab = caja.querySelector('.lista') && !caja.querySelector('.lista').hidden;
  const ayuda = E.aviso || E.mal || (E.ayuda && !ok ? pis(mobile ? q?.pistaT || p.pistaT || q?.pista || p.pista : q?.pista || n && p.pista2 || p.pista) : '');
  caja.classList.toggle('bien', !!ok); caja.innerHTML = `<div class="tuB"><i style="width:${(E.i + (ok ? 1 : 0)) / PASOS.length * 100}%"></i></div><div class="tuC"><small>Paso ${E.i + 1} de ${PASOS.length}</small><button data-u="lista" aria-expanded="${!!ab}">Ver pasos</button><button data-u="rep">Repetir</button><button data-u="salir">Saltear</button></div>
  <div aria-live="polite"><h3>${ok ? ico('candado') : ''}${esc(ok ? p.bien : espera ? 'Atento' : p.t)}</h3>${ok ? '' : `<p>${esc(espera ? p.antes : p.m)}</p>`}</div>
  ${espera ? '' : `<ul class="tareas">${p.tareas.map((x, k) => { const h = ok || E.hechas.has(k), on = !h && (!p.orden || k === n); return `<li class="${h ? 'ok' : on ? 'on' : ''}"><u aria-hidden="true">${h ? '✓' : ''}</u><span>${esc(x.t)}${h ? '<em class="oculto">, listo</em>' : ''}</span>${on ? dibujo(x) : ''}</li>`; }).join('')}</ul>`}
  ${ayuda && !ok ? `<p class="tuP" role="status">${esc(ayuda)}</p>` : ''}<ol class="lista" ${ab ? '' : 'hidden'}>${PASOS.map((x, k) => `<li class="${k < E.i || ok && k === E.i ? 'ok' : k === E.i ? 'on' : ''}">${esc(x.n)}</li>`).join('')}</ol>`;
}
function montar() {
  document.body.classList.add('tuto'); caja = document.createElement('section'); caja.id = 'tuto'; caja.className = 'pan'; caja.setAttribute('aria-label', 'Tutorial'); mano = document.createElement('div'); mano.id = 'mano'; mano.hidden = true; mano.setAttribute('aria-hidden', 'true'); mano.innerHTML = '<svg viewBox="0 0 32 40"><path d="M11 3.500a3 3 0 0 1 6 0V17l1-.2a2.600 2.600 0 0 1 3.200 1.900 2.600 2.600 0 0 1 3.800 1.800 2.500 2.500 0 0 1 4 2.100v6.600C29 35 25 39 19 39c-4.600 0-7-2-9.200-5.400L4.200 25c-1.700-2.800 1.500-5.600 4-3.400L11 24z"/></svg>'; css = document.createElement('style'); document.body.append(caja, mano, css);
  document.addEventListener('click', panel); addEventListener('keydown', tocada, true); addEventListener('pointerdown', tocada, true); addEventListener('wheel', tocada, { capture: true, passive: true });
}
// Escucha en el documento: si el panel mismo fuera tocable, el celular le daría los toques que caen cerca del borde.
function panel(e) { const u = caja && e.target.closest?.('#tuto [data-u]')?.dataset.u; if (!u) return; A.tick(); e.target.closest('button').blur(); if (u === 'lista') { const l = caja.querySelector('.lista'); l.hidden = !l.hidden; e.target.setAttribute('aria-expanded', !l.hidden); } else if (u === 'rep') repetir(); else saltear(); }
// La tecla o el botón dibujado se ilumina al usarlo
function tocada(e) {
  if (!caja) return; const l = e.type === 'keydown' ? caja.querySelectorAll(`[data-k="${CSS.escape(e.key === ' ' ? 'espacio' : e.key === 'Escape' ? 'esc' : e.key.toLowerCase())}"]`) : caja.querySelectorAll(`[data-r="${e.type === 'wheel' ? 'rueda' : e.button === 2 ? 'der' : 'izq'}"]`);
  if (e.type !== 'keydown' && e.target === $('c')) { E && (E.gesto = 0); } for (const x of l) { x.classList.add('toca'); setTimeout(() => x.classList.remove('toca'), 350); }
}

// ---------- resaltado: el elemento sigue funcionando, el resto se atenúa
let regla = '';
function resaltar(q) {
  const p = paso(), foco = (q?.foco?.(E) || []).filter(s => document.querySelector(s)), apaga = ZONAS.filter(z => !p.luz.some(l => l === z || l.startsWith(z))), tarj = p.compra ? `#cards .card:not(${p.compra.map(t => `[data-t="${t}"]`).join('):not(')}){opacity:.35}` : '';
  const act = p.accion ? `#act button:not(${p.luz[0]}){opacity:.3}` : '', r = (apaga.length ? apaga.map(z => `body.tuto ${z}`).join() + '{opacity:.38}' : '') + tarj + act + (foco.length ? `${foco.join()}{outline:4px solid var(--y)!important;outline-offset:2px;animation:tuPulso 1s infinite alternate;opacity:1!important}${foco.filter(s => /^#(cards|tabs|v[A-Z])/.test(s)).join() || '#nada'}{outline-offset:-4px;box-shadow:inset 0 0 0 7px rgba(22,19,0,.55)}` : '');
  if (r !== regla) { regla = r; css.textContent = r; }
  const b = q?.brillo ? q.brillo(E) : []; pintarLuces(b); moverMano(q, foco, b);
}
function apagarLuces() { if (luces) { luces.parent?.remove(luces); luces.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); luces = null; } }
function pintarLuces(l) {
  const f = JSON.stringify(l); if (luces?.f !== f || luces && luces.parent !== G.V.G) {
    apagarLuces(); if (!l.length) return; luces = new T.Group(); luces.f = f; luces.renderOrder = 8; const m = new T.MeshBasicMaterial({ color: '#ffd21a', transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide }), k = new T.LineBasicMaterial({ color: '#fff3b0', depthTest: false, transparent: true }); luces.m = m;
    for (const b of l) { const g = new T.PlaneGeometry(b.w, b.h), a = new T.Mesh(g, m), e = new T.LineSegments(new T.EdgesGeometry(g), k); a.add(e); a.position.set(G.grid.rx(b.x) + b.nx * .04, b.y, b.z + b.nz * .04); a.rotation.y = Math.atan2(b.nx, b.nz); a.renderOrder = e.renderOrder = 8; luces.add(a); } G.V.G.add(luces);
  }
  if (luces) luces.m.opacity = calma() ? .4 : .28 + .2 * Math.sin(performance.now() / 220);
}
function moverMano(q, foco, b) {
  const g = q?.mano; let x, y; if (!E.gesto || !g && !(E.ayuda && foco.length)) { mano.hidden = true; return; }
  if (['girar', 'correr', 'zoom'].includes(g)) { x = innerWidth * .5; y = innerHeight * .56; }
  else if (b.length) { const l = b.map(o => enPantalla(G.grid.rx(o.x), o.y, o.z)).filter(o => o[2] && document.elementFromPoint(o[0], o[1])?.id === 'c'); if (!l.length) { mano.hidden = true; return; } [x, y] = l[0]; }
  else { const e = document.querySelector(foco[0]), r = e.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  mano.hidden = false; mano.dataset.g = g || 'tocar'; mano.style.left = x + 'px'; mano.style.top = y + 'px';
}

// ---------- primera casa sin ayuda
export function avisoSinAyuda() {
  if (G.tutor || G.daily || G.L.flojas || OP.tut.solo || $('solo')) return; const v = document.createElement('div'); v.id = 'solo'; v.className = 'pan'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Desde acá, sin ayuda');
  v.innerHTML = '<h3>Desde acá mirás vos</h3><p>En lo de Nati te avisaba qué entrada quedaba sin cubrir. En las otras casas no te lo digo antes de la noche. Para revisarlo están estos tres botones, cuando quieras.</p><button class="btn" data-ok="1">Entendido</button>';
  const cerrar = () => { v.remove(); $('ver').classList.remove('mira'); $('ver').removeEventListener('click', cerrar); OP.tut.solo = 1; guardarOpciones(); }; v.onclick = e => { if (e.target.closest('[data-ok]')) cerrar(); }; $('ver').classList.add('mira'); $('ver').addEventListener('click', cerrar); document.body.append(v);
}
