// Punto de entrada: carga, cambio de pantallas, teclado, puntero y bucle.
import { T, manager } from './kit.js';
import { Stage, QUAL } from './stage.js';
import { buildWorld } from './world.js';
import { View } from './view.js';
import { Person } from './actors.js';
import { DEV, THIEF, TIER, PERK, EVENT, LEVELS, TIPS } from './data.js';
import { Sim, Grid } from './sim.js';
import { mudanza, mejorar } from './mejoras.js';
import { ORDEN, lugar } from './campania.js';
import { briefing } from './guardia.js';
import { translate } from './options.js';
import { install } from './surveillance.js';
import { $, G, OP, KEY, store, esc, mobile, angosta, persist, guardarOpciones, nextUid, toast, tecla } from './comun.js';
import { ico } from './iconos.js';
import { A } from './audio.js';
import { prontuario } from './miniaturas.js';
import { pestanas, tarjetas, plegar, instalarCatalogo, tocarTarjeta } from './catalogo.js';
import { ficha, cerrarFicha, abrirTaller, cerrarTaller, pagar, instalarTaller } from './taller.js';
import { apoyar, fantasma, tocar, equipoEn, enRecuadro, elegir, mover, vender, comprar, tomar, soltar, cancelar, girarEquipo, deshacer, rehacer, olvidar, hud, ayuda, verCapa, mostrarCobertura, moverAccesos, animarMarcas, refrescar, locate } from './planificar.js';
import { fly, volando, piso, encuadra, sigueCam, campo } from './vista.js';
import { nightTick, pedirNoche, startNight, speed, action, phone, seguir, camFull, abandonar, instalarNoche, doPops, limpiarNoche } from './noche.js';
import { results, repTick, instalarResultados } from './resultados.js';
import { menu, menuOff, silenciar, atraparMenu, instalarMenu } from './menu.js';
import { pintarCampania, pintarDiaria, turnoDe } from './titulo.js';
import { tutorial, pendiente, instalarGuia, avisoSinAyuda } from './guia.js';
import { turnoLibre } from './libre.js';
import { abrirLibre, vestirPractica } from './librevista.js';
import { elegirCalidad, leerEquipo, ajustePara } from './calidad.js';

G.ql = Object.hasOwn(QUAL, store.get(KEY + 'q') || '') ? store.get(KEY + 'q') : mobile ? 'baja' : 'media';
const eligio = Object.hasOwn(QUAL, store.get(KEY + 'q') || ''); if (!eligio) G.ql = elegirCalidad(G.equipo = leerEquipo());

// ---------- carga
manager.onProgress = (u, a, b) => { $('lb').style.width = Math.max(3, a / Math.max(b, 60) * 100) + '%'; };
const dato = () => { const t = TIPS[Math.floor(Math.random() * TIPS.length)]; $('lt').textContent = t[0]; };
async function cargando(fn) { dato(); G.ph = 'load'; $('load').hidden = false; $('load').style.opacity = 1; await fn(); $('load').style.opacity = 0; setTimeout(() => { $('load').hidden = true; }, 450); }
async function boot() {
  G.S = new Stage($('c'), G.ql); await Promise.all([G.S.loadEnv(), document.fonts?.load('900 20px "Barlow Condensed"').catch(() => {})]); await openLevel(G.save.lv); title(); $('load').style.opacity = 0; setTimeout(() => { $('load').hidden = true; }, 500); addEventListener('resize', () => { G.S.resize(); G.mn1 = 1; }); requestAnimationFrame(loop);
}
export async function openLevel(n) {
  const S = G.S; if (G.V) G.V.dispose(); if (G.W) { S.scene.remove(G.W.G); G.W.dispose(); } const L = G.L = typeof n === 'object' ? n : LEVELS.find(l => l.id === n), grid = G.grid = new Grid(L); G.W = await buildWorld(L, grid, S.Q); S.scene.add(G.W.G); const V = G.V = new View(S, G.W, L, grid); G.sim = null; G.frames = []; V.roofWant = true; S.setNight(0); S.storm = S.haze = 0;
  const [w, d] = L.lot; G.home = { p: new T.Vector3(w * .52, 9 + d * .22, d * .5 + 11), t: new T.Vector3(.5, .4, 1) }; S.cam.position.copy(G.home.p); S.ctl.target.copy(G.home.t); S.ctl.update(); await V.setDevices(G.save.devices); await V.beastsPlan(G.save.devices);
}

// ---------- portada
const PANELES = ['top', 'pClock', 'der', 'bInf', 'intel', 'insp', 'taller', 'pie', 'night', 'res', 'hint', 'cam'];
function title() {
  G.ph = 'title'; $('title').hidden = false; for (const i of PANELES) $(i).hidden = true; $('selb')?.remove(); $('lab').innerHTML = ''; G.S.setNight(.86); G.V.lv = 2; mostrarCobertura(); pintarCampania(play); pintarDiaria(challenge); G.demo ||= mkDemo();
}
async function mkDemo() { const p = await new Person({ model: 'Male_Adult_18', mask: true, walk: 'walk_slow' }).init(); G.demoP = p; p.g.visible = G.ph === 'title'; G.S.scene.add(p.g); }
async function challenge() { A.init(); $('title').hidden = true; $('res').hidden = true; await cargando(async () => { G.daily = turnoDe(); G.save = G.daily.save; nextUid(); G.cat = 'ver'; await openLevel(G.daily.level); }); plan(); }
async function play(n) { A.init(); $('title').hidden = true; if (pendiente()) { tutorial(); return; } if (n !== G.save.lv) await casaNueva(n); else { adelanto(); plan(); } }
async function practica(id) { $('title').hidden = true; await cargando(async () => { G.daily = turnoLibre(id); G.save = G.daily.save; nextUid(); G.cat = 'ver'; await openLevel(G.daily.level); }); plan(); }
$('bLib').onclick = () => abrirLibre(practica);
function adelanto() { const S = G.save, L = G.L; if (!S.adv[L.id]) { S.adv[L.id] = 1; S.money += L.budget; } persist(); }
async function casaNueva(n) { mudanza(G.save); G.save.lv = n; await cargando(() => openLevel(n)); adelanto(); plan(); }
$('bPlay').onclick = () => play(G.save.lv); $('bCred').onclick = () => { $('cred').hidden = !$('cred').hidden; }; $('bOp').onclick = () => menu('op');

// ---------- armado
function plan() {
  const { S, V, W, L, grid } = G; G.gk = null; G.lastE = null; olvidar(); G.ph = 'plan'; G.sim = null; G.elegidos = new Set(); G.sel = G.pick = G.mov = null; S.active = S.cam; S.cctv = 0; S.storm = S.haze = 0; if (G.demoP) G.demoP.g.visible = false; limpiarNoche(); $('lab').innerHTML = ''; for (const i of PANELES) $(i).hidden = true; for (const i of ['top', 'der', 'pie', 'bInf', 'pMoney', 'pPow']) $(i).hidden = false; document.body.classList.remove('noc', 'cel');
  $('tName').textContent = L.n; $('tSub').textContent = G.tutor ? 'Tutorial. Paga Nati' : G.daily ? 'Guardia del ' + G.daily.date.slice(8) + '/' + G.daily.date.slice(5, 7) : `Casa ${lugar(L.id)} de ${ORDEN.length}, ${L.sub}`;
  for (const p of V.people) if (p) p.g.visible = false; for (const c of V.cops) c.g.visible = false; for (const v of V.dv.values()) v.obj.visible = true; if (V.pcar) V.pcar.visible = false; for (const m of V.mobs) if (m.g) m.g.visible = false; if (V.holo) V.holo.g.visible = false; for (const b of V.pb || []) b.g.visible = true; V.resetNight(); V.sir = null; W.ops.forEach(o => { o.was = undefined; }); grid.ops.forEach(o => { o.open = o.t === 'arch' || o.t === 'pipe' || o.t === 'stair'; });
  G.cat ||= 'ver'; pestanas(); tarjetas(); intel(); informe(!G.tutor && !!OP.inf && !angosta() && innerHeight >= 760, 1); hud(); A.loop('crickets', .1); for (const k of ['rain', 'wind', 'police', 'heart']) A.loop(k, 0); A.drone(0); S.exK = 1; piso(0); verCapa(''); fly(G.home.p, G.home.t); S.cam.fov = campo(); S.cam.updateProjectionMatrix(); ayuda(); medir(); G.tutor?.alPlan(); avisoSinAyuda();
  if (G.daily?.libre) vestirPractica();
}
G.plan = plan;
function intel() {
  const L = G.L, c = {}; L.waves.forEach(w => c[w[0]] = (c[w[0]] || 0) + 1); const lr = G.save.learned; let h = `<p>${esc(L.intro)}</p>` + L.ev.map(e => `<div class="evt">${EVENT[e[0]][0]}<small>${EVENT[e[0]][1]}</small></div>`).join('') + (G.daily?.mods || []).map(m => `<div class="evt">${esc(m.n)}<small>${esc(m.d || '')}</small></div>`).join('') + (lr ? `<div class="lrn">${esc(lr)}</div>` : '');
  for (const k of [1, 2, 3]) { const l = Object.entries(c).filter(([id]) => THIEF[id].tier === k); if (l.length) h += `<div class="tier t${k}"><b>${TIER[k].p}</b>${TIER[k].d}</div>` + l.map(([id, n]) => `<div class="th"><canvas width="104" height="104" data-m="${id}"></canvas><div><b>${THIEF[id].n}${n > 1 ? ' x' + n : ''}</b><span>${THIEF[id].perk.map(p => `<em>${PERK[p][0]}.</em> ${PERK[p][1]}`).join('. ') || esc(THIEF[id].bio)}</span></div></div>`).join(''); }
  $('intel').innerHTML = h; G.updateBrief = briefing($('intel'), G.save, persist, G.daily); $('intel').querySelectorAll('canvas').forEach(x => prontuario(x.dataset.m, x)); $('bInf').innerHTML = ico('info') + `Esta noche: ${L.waves.length === 1 ? 'una visita' : L.waves.length + ' visitas'}` + ico('abajo', 'fle');
}
function informe(v, callado) { $('intel').hidden = !v; $('bInf').setAttribute('aria-expanded', !!v); if (!callado) { OP.inf = v ? 1 : 0; guardarOpciones(); A.tick(); } }
$('bInf').onclick = () => informe($('intel').hidden);
for (const [i, k] of [['vP0', 0], ['vP1', 1], ['vRoof', 2]]) $(i).onclick = () => { A.tick(); piso(k); G.pin = G.V.t; encuadra(k); mostrarCobertura(); };
for (const [i, k] of [['vCov', 'cov'], ['vCie', 'cie'], ['vAcc', 'acc']]) $(i).onclick = () => verCapa(k);
$('bGo').innerHTML = ico('luna') + '<span>Que venga la noche</span>'; $('bGo').onclick = pedirNoche; $('bUndo').innerHTML = ico('volver'); $('bRedo').innerHTML = ico('rehacer'); $('bUndo').onclick = deshacer; $('bRedo').onclick = rehacer;
const medir = () => document.documentElement.style.setProperty('--pie', ($('pie').hidden ? 0 : $('pie').offsetHeight) + 'px'); new ResizeObserver(medir).observe($('pie'));

// ---------- puntero
const cv = $('c'); let dn = null;
cv.addEventListener('pointerdown', e => {
  dn = { x: e.clientX, y: e.clientY, t: performance.now(), b: e.button }; G.userCam = performance.now(); G.fly = null; if (G.ph !== 'plan' || e.button || G.pick) return; const d = equipoEn(e);
  if (e.shiftKey && !d) { dn.marco = 1; G.S.ctl.enabled = false; G.sinOrbita = 1; } else if (d && d === G.sel && G.elegidos.size === 1 && !e.shiftKey && !e.ctrlKey && $('taller').hidden) { dn.arr = d; G.S.ctl.enabled = false; G.sinOrbita = 1; }
});
cv.addEventListener('pointermove', e => {
  if (!dn) { if (G.ph === 'plan') fantasma(e); return; } G.userCam = performance.now(); const l = Math.hypot(e.clientX - dn.x, e.clientY - dn.y);
  if (dn.marco && l > 6) { const m = $('marco'); m.hidden = false; Object.assign(m.style, { left: Math.min(dn.x, e.clientX) + 'px', top: Math.min(dn.y, e.clientY) + 'px', width: Math.abs(e.clientX - dn.x) + 'px', height: Math.abs(e.clientY - dn.y) + 'px' }); }
  if (dn.arr && l > 9) { if (!G.mov) mover(dn.arr); G.lastE = { clientX: e.clientX, clientY: e.clientY }; if (G.pick) fantasma(e); }
});
cv.addEventListener('wheel', () => { G.userCam = performance.now(); G.fly = null; }, { passive: true }); cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointercancel', () => { dn = null; G.sinOrbita = 0; $('marco').hidden = true; if (G.mov) cancelar(); });
addEventListener('pointerup', e => {
  const d = dn; dn = null; G.sinOrbita = 0; $('marco').hidden = true; if (!d || G.ph !== 'plan') return; const l = Math.hypot(e.clientX - d.x, e.clientY - d.y);
  if (d.marco && l > 6) { const u = enRecuadro(Math.min(d.x, e.clientX), Math.min(d.y, e.clientY), Math.max(d.x, e.clientX), Math.max(d.y, e.clientY), !$('taller').hidden && G.tal && G.tal !== 'elegidos' ? G.tal : null); A.tick(); elegir([...new Set([...G.elegidos, ...u])]); if (!u.length) toast('En ese recuadro no hay equipos'); else if (G.elegidos.size === 1) ficha(G.sel.t, G.sel); else cerrarFicha(); return; }
  if (d.arr && G.mov) { if (!apoyar(e)) soltar(); return; } if (e.target !== cv || l > 7 || performance.now() - d.t > 600 || d.b) return; if (G.pick) apoyar(e); else tocar(e);
});

// ---------- teclado
addEventListener('keyup', e => { if (e.key === 'Shift') G.shift = 0; });
addEventListener('keydown', e => {
  if (G.mnu) { const k = e.key.toLowerCase(); if ((k === 'escape' || (k === 'p' || k === OP.keys.h) && !e.target.matches('select,input')) && !e.repeat && performance.now() - G.mnT > 200) { e.preventDefault(); menuOff(); } else atraparMenu(e); return; }
  if (e.target.matches?.('select,input:not([type=checkbox]):not([type=range])')) { if (e.key === 'Escape') { e.target.blur(); if (e.target.id === 'fBus' && e.target.value) { e.target.value = ''; e.target.oninput(); } } return; } if ((e.ctrlKey || e.metaKey) && G.ph === 'plan' && /^[zy]$/i.test(e.key)) { e.preventDefault(); (e.key.toLowerCase() === 'y' || e.shiftKey ? rehacer : deshacer)(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return;
  const enBoton = e.target.matches?.('button,summary,input') && (e.key === 'Enter' || e.key === ' '), k = translate(OP.keys, e.key.toLowerCase()); if (enBoton) return; if (k === 'p') { menu(); return; } if (k === 'h' || k === '?') { menu('con'); return; } if (k === 'm') { silenciar(); toast(OP.mudo ? 'Sonido apagado' : 'Sonido prendido'); return; } if (e.key === 'Shift') G.shift = 1; if (/^arrow| /.test(k) && (G.ph === 'plan' || G.ph === 'night') && !e.target.closest?.('aside,#pie')) e.preventDefault();
  if (k === 'v' && (G.ph === 'plan' || G.ph === 'night')) { const n = G.grid.off ? (G.V.lv + 1) % 3 : G.V.lv ? 0 : 2; piso(n); encuadra(n); G.pin = G.V.t; A.tick(); mostrarCobertura(); return; }
  if (G.ph === 'title' && k === 'escape') { menu(); return; }
  if (G.ph === 'plan') {
    if (k === 'n') pedirNoche(); else if (k === 'z') deshacer(); else if (k === 'y') rehacer(); else if (k === 'k') plegar(); else if (k === 't') $('taller').hidden ? abrirTaller() : cerrarTaller(); else if (k === 'g') verCapa('cov'); else if (k === 'x' && G.sel) mover(G.sel); else if (k === 'q' || k === 'e') girarEquipo(k === 'q' ? 1 : -1); else if ((k === 'delete' || k === 'backspace' || k === 'r') && G.elegidos.size) vender([...G.elegidos]);
    else if (k === 'escape') { if (G.pick || G.elegidos.size || !$('insp').hidden) cancelar(); else if (!$('taller').hidden) cerrarTaller(); else menu(); }
  } else if (G.ph === 'night') { if (k === 'escape') { if (G.S.cctv) phone(); else if (G.seg >= 0) seguir(G.seg); else menu(); return; } const a = { 1: 'sirena', 2: 'luces', 3: 'voz', 4: '911' }[k]; if (a) action(a); if (k === 'f') seguir(); if (k === 'tab' || k === 'c') { e.preventDefault(); if (!e.repeat) phone(); return; } if (k === ' ' && !e.repeat) speed(G.sp ? 0 : 1); }
});
document.addEventListener('visibilitychange', () => { last = fpsN = fpsT = 0; G.shift = 0; if (document.hidden && (G.ph === 'night' || G.ph === 'trans')) menu(); });

// ---------- bucle
let last = 0, tt = 0, fpsN = 0, fpsT = 0;
function loop(ms) {
  requestAnimationFrame(loop); if (G.stop) return; const S = G.S, wall = last ? Math.max(0, (ms - last) / 1000) : .016, dt = Math.min(.1, wall); last = ms; if (G.mnu && G.ph !== 'title') { if (G.mn1) { G.mn1 = 0; tick(1e-4); } fpsN = fpsT = 0; return; } tick(dt); fpsN++; fpsT += wall;
  if (fpsT > 2) { G.fps = fpsN / fpsT; fpsN = fpsT = 0; if (G.ajuste === undefined) G.ajuste = ajustePara(S, eligio); if (document.visibilityState === 'visible' && G.ph !== 'load') G.ajuste?.ventana(G.fps); }
}
export function tick(dt) {
  const { S, V, L } = G; tt += dt; volando(dt); G.tutor?.cuadro(dt);
  if (G.ph === 'title') {
    S.cam.clearViewOffset(); const a = tt * .06 + .5, R = L.lot[1] * .78; S.cam.position.set(Math.sin(a) * R * .55 + 2, 2.6 + Math.sin(a * .7) * .6, L.lot[1] * .5 + 6.5); S.ctl.target.set(-.6, 1.7, 1); V.sync(null, dt, tt, .9); const p = G.demoP;
    if (p) { p.g.visible = true; const u = tt * .9 % 22 - 11; p.g.position.set(u, .02, L.lot[1] / 2 - 2.6); p.g.rotation.y = Math.PI / 2; p.play('camina'); p.update(dt, .9); const l = S.torch[0]; l.position.set(u + .3, 1.2, p.g.position.z); l.target.position.set(u + 4, .3, p.g.position.z - 3 - Math.sin(tt)); l.intensity = 30; }
  } else if (G.ph === 'plan') { V.sync(null, dt, tt, S.night); if (S.night > .02) S.setNight(Math.max(0, S.night - dt * 1.4)); if (G.mark?.visible) G.mark.children[1].position.y = 2.45 + Math.sin(tt * 5) * .1; animarMarcas(); moverAccesos(); doPops(dt); }
  else if (G.ph === 'trans') { sigueCam(dt * 2); G.dusk = Math.min(1, G.dusk + dt / 3.2); S.setNight(G.dusk); V.sync(null, dt, tt, G.dusk); if (G.dusk >= 1 && G.go) { const g = G.go; G.go = null; g(); } } else if (G.ph === 'night') nightTick(dt); else if (G.ph === 'res') repTick(dt); else return;
  S.shake *= Math.exp(-dt * 6); S.ctl.enabled = !G.sinOrbita && (G.ph === 'plan' || G.ph === 'night' && !S.cctv); if (S.ctl.enabled || G.fly) S.ctl.update(); else S.cam.lookAt(S.ctl.target); S.frame(dt, tt); if (!G.nor) { S.render(G.ph === 'night' && !S.cctv ? G.fr : null); if (G.rec) G.rec.draw(); }
}
Object.assign(G, { menu, menuOff, phone, tick, plan, startNight, pedirNoche, comprar, buy: comprar, vender, mejorar, pagar, results, play, openLevel, LEVELS, DEV, THIEF, T, Sim, locate, tomar, soltar, cancelar, mover, elegir, ficha, abrirTaller, cerrarTaller, camFull, piso, refrescar, deshacer, rehacer, seguir, tutorial, hud, tocarTarjeta, equipoEn, verCapa, informe, play });
instalarGuia({ title, play, casaNueva, cargando, openLevel });
instalarCatalogo(); instalarTaller(); instalarNoche(); instalarResultados({ casaNueva, plan, desafio: challenge });
instalarMenu({ volver: () => { last = performance.now(); }, inicio: () => { cancelar(); if (G.daily || G.tutor) location.reload(); else title(); }, abandonar, jugar: () => play(G.save.lv) }); install(G);
boot().catch(e => { console.error(e); $('lt').textContent = 'No se pudo iniciar el 3D: ' + e.message + '. Probá con otro navegador o con la aceleración gráfica activada.'; });
