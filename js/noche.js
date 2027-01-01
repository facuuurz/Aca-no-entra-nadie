// De noche: pasos fijos de la simulación, dibujo interpolado, avisos, cámaras y comandos.
import { T } from './kit.js';
import { DEV, THIEF, EVENT } from './data.js';
import { Sim } from './sim.js';
import { MH } from './devices3d.js';
import { foto, mezcla } from './foto.js';
import { nivel } from './mejoras.js';
import { $, G, OP, esc, fmt, toast, persist, calma, mobile, consejo, tecla, confirmar } from './comun.js';
import { Etiquetas, presencia } from './etiquetas.js';
import { ico } from './iconos.js';
import { record } from './parte.js';
import { A } from './audio.js';
import { fly, piso, campo } from './vista.js';
import { cancelar, enPantalla, olvidar, repaso, verCapa } from './planificar.js';
import { cerrarTaller } from './taller.js';
import { results } from './resultados.js';

const tv = new T.Vector3(); let etiquetas = null;
export const nuevasEtiquetas = () => { etiquetas?.limpiar(); etiquetas = new Etiquetas($('lab'), { nombre: id => THIEF[id].n, nivel: id => THIEF[id].tier, tocar: seguir }); };
export const clock = q => { const t = G.sim?.reloj ? G.sim.reloj(q) : q, m = 22 * 60 + t / G.L.dur * 480, h = Math.floor(m / 60) % 24; return String(h).padStart(2, '0') + ':' + String(Math.floor(m % 60)).padStart(2, '0'); };
export function banner(t, s, r) { const b = $('ban'); b.innerHTML = `<b class="${r ? 'r' : ''}">${esc(t)}</b>${s ? `<small>${esc(s)}</small>` : ''}`; clearTimeout(G.bt); G.bt = setTimeout(() => b.innerHTML = '', 2600); }

// ---------- empezar
export async function pedirNoche() {
  if (G.ph !== 'plan' || G.pidiendo || G.tutor && !G.tutor.deja('noche')) return; G.pidiendo = 1; document.activeElement?.blur(); cancelar(); cerrarTaller(); try { if ((OP.res || G.tutor) && !await repaso()) return; await startNight(); } finally { G.pidiendo = 0; }
}
// Si algo falla al armar la noche, se vuelve al armado con la plata y los equipos intactos.
export async function startNight() {
  if (G.ph !== 'plan') return; const antes = JSON.stringify([G.save.devices, G.save.money]);
  try { await arrancar(); } catch (e) {
    console.error(e); G.go = null; G.sim = null; G.fr = null; G.S.cam.clearViewOffset(); G.S.setNight(0); [G.save.devices, G.save.money] = JSON.parse(antes); G.plan();
    if (await confirmar({ titulo: 'La noche no arrancó', texto: 'Algo falló al empezar. Tu plata y tus equipos están como los dejaste.', si: 'Probar otra vez', no: 'Seguir armando' })) await startNight();
  }
}
async function arrancar() {
  if (G.ph !== 'plan') return; document.querySelector('#solo [data-ok]')?.click(); const { S, V, L, grid } = G, Sv = G.save; Sv['p2' + L.id] = 1; persist(); G.ph = 'trans'; olvidar(); document.body.classList.add('noc'); G.capa = ''; for (const i of ['vCov', 'vCie', 'vAcc']) { $(i).classList.remove('on'); $(i).setAttribute('aria-pressed', 'false'); } V.showCov([]); $('lab').innerHTML = '';
  S.torch.forEach(l => { l.intensity = 0; l.angle = .34; l.penumbra = .6; l.decay = 1.4; }); for (const i of ['pie', 'intel', 'bInf', 'insp', 'taller', 'der']) $(i).hidden = true; consejo(''); document.getElementById('selb')?.remove(); V.lv = 2; A.play('slam', .5); cortina(); Sv.learned = '';
  const copia = JSON.parse(JSON.stringify({ protocol: Sv.protocol, lic: Sv.lic || {}, nerf: Sv.nerf, used: Sv.used, devices: Sv.devices })); G.sim = G.tutor ? G.tutor.sim(L, copia) : new Sim(L, copia, G.daily?.seed || window.__seed || Math.floor(Math.random() * 9999) + 1); Object.assign(G, { frames: [], evs: [], incidents: [], agarrados: [], tabState: null, feedPin: 0, tutN: 0, tut9: 0, seg: -1, s0: null, s1: null, bor: [] });
  const pr = V.prepare(G.sim), z = L.lot[1]; fly(new T.Vector3(L.lot[0] * .4, 6.5 + z * .16 + (grid.off ? 2 : 0), z * .5 + 9), new T.Vector3(0, grid.off ? 1.8 : .8, 2), 3.4); G.dusk = 0; setTimeout(() => { if (G.ph === 'trans') banner(L.n, 'Son las 22:00. ' + (L.waves.length === 1 ? 'Una visita' : L.waves.length + ' visitas') + ' en camino.'); }, calma() ? 0 : 1300); await pr; for (const b of V.pb || []) b.g.visible = false;
  G.go = () => { G.ph = 'night'; $('night').hidden = $('pClock').hidden = $('der').hidden = false; piso(2); G.pin = -99; $('pMoney').hidden = true; $('log').innerHTML = ''; speed(1); G.acc = 0; G.slow = 0; nuevasEtiquetas(); feedTabs(); G.lastSnap = -1; G.s1 = foto(G.sim); if (L.id === 1 && !Sv.stars[1] && !G.tutor) G.tutN = 1; };
}
function cortina() { if (calma()) return; const c = $('cortina'); c.querySelector('b').textContent = 'Que venga la noche'; c.hidden = true; void c.offsetWidth; c.hidden = false; setTimeout(() => { c.hidden = true; }, 1550); }
export function speed(v) { G.sp = v; document.querySelectorAll('#spd [data-s]').forEach(b => { b.classList.toggle('on', +b.dataset.s === v); b.setAttribute('aria-pressed', +b.dataset.s === v); }); }
export function action(a) { if (G.tutor && !G.tutor.deja('accion', a)) return false; const ok = G.sim.act(a); if (ok) G.tutor?.suceso(a); if (!ok) A.no(); else if (a === '911') A.play('bell', .4, 1.6); else if (a === 'luces') A.play('metal', .5); return ok; }

// ---------- seguir a alguien
const seguible = i => { const h = G.s1?.th[i]; return h && presencia(h, null, 0).ver > 0 && h.st !== 'fin'; };
export function seguir(i) { if (G.ph !== 'night') return; if (i == null) { const n = G.s1.th.length; let j = G.seg; for (let k = 1; k <= n; k++) if (seguible((Math.max(-1, G.seg) + k) % n)) { j = (Math.max(-1, G.seg) + k) % n; break; } if (j === G.seg && G.seg >= 0 || !seguible(j)) { if (G.seg < 0) toast('Todavía no descubriste a nadie para seguir'); i = -1; } else i = j; } else if (i === G.seg) i = -1; G.seg = i; G.pin = -99; pintarSeguir(); if (i >= 0) { A.tick(); G.fly = null; } }
function pintarSeguir() { const b = $('nSeg'); b.setAttribute('aria-pressed', G.seg >= 0); b.classList.toggle('on', G.seg >= 0); b.title = `Seguir a un ladrón descubierto (${tecla('f')})`; }

// ---------- avisos
function log(m, c, e) {
  const p = e?.th || (e?.d?.x != null ? e.d : null), d = document.createElement(p ? 'button' : 'div'); d.className = c || ''; d.innerHTML = `<time>${clock(G.sim.t)}</time>${esc(m)}${p ? ico('mira') : ''}`; if (p) { const [x, z] = [p.x, p.z], th = e.th; d.title = 'Ver dónde fue'; d.onclick = () => irA(x, z, th); }
  $('log').append(d); while ($('log').children.length > 6) $('log').firstChild.remove(); setTimeout(() => d.remove(), 11000);
}
function irA(x, z) { const g = G.grid, up = g.up(x), dentro = g.roomAt(x, z) >= 0, X = g.rx(x), y = g.fy(x), c = G.S.cam.position.clone().sub(G.S.ctl.target); c.y = Math.max(c.y, dentro ? 7 : 4); c.setLength(11); if (G.S.cctv) camFull(false); G.seg = -1; pintarSeguir(); G.userCam = performance.now() + 3000; G.pin = G.V.t; piso(dentro ? up ? 1 : 0 : 2); fly(new T.Vector3(X + c.x, y + c.y, z + c.z), new T.Vector3(X, y + .8, z), .7); A.tick(); }
function pop(x, y, z, t, c) { const e = document.createElement('div'); e.className = 'pop'; e.textContent = t; if (c) e.style.color = c; $('lab').append(e); (G.pops ||= []).push({ e, p: new T.Vector3(x, y, z), l: 0 }); }
export function doPops(dt = .016) { G.pops = (G.pops || []).filter(p => { p.l += dt; if (p.l > 1.1) { p.e.remove(); return false; } tv.copy(p.p); tv.y += p.l * .8; tv.project(G.S.active); p.e.style.transform = `translate(${(tv.x + 1) / 2 * innerWidth}px,${(1 - tv.y) / 2 * innerHeight}px) translate(-50%,-100%) scale(${1 + Math.max(0, .25 - p.l) * 2.4})`; p.e.style.opacity = tv.z > 1 ? 0 : Math.min(1, (1.1 - p.l) * 3); return true; }); }
function borde(x, y, z, k, c, tc) { const l = G.bor ||= []; const v = l.find(b => b.k === k && Math.hypot(b.x - x, b.z - z) < 2); if (v) { v.l = 4.5; return; } if (l.length > 5) l.shift(); l.push({ x, y, z, k, c, tc, l: 4.5 }); }
// Flechas en el borde: señalan lo que pasa fuera de cuadro
const flechas = [];
function pintarBordes(dt, fuera) {
  G.bor = (G.bor || []).filter(b => (b.l -= dt) > 0); const l = [...G.bor, ...fuera.map(({ h, i }) => ({ x: h.x, y: h.y + 1, z: h.z, k: 'ojo', c: 'var(--y)', tc: '#161300', n: i }))]; let n = 0; const W = innerWidth, H = innerHeight, mx = 44, y0 = 96, y1 = H - 128;
  for (const b of S0(l)) { tv.set(b.x, b.y, b.z).project(G.S.active); let x = tv.x, y = -tv.y; const atras = tv.z > 1; if (!atras && Math.abs(x) < .94 && Math.abs(y) < .9) continue; if (atras) { x = -x; y = Math.abs(y) + 1; } const a = Math.atan2(y * H, x * W), k = Math.min((W / 2 - mx) / Math.max(1e-6, Math.abs(Math.cos(a))), (H / 2 - 60) / Math.max(1e-6, Math.abs(Math.sin(a)))), px = W / 2 + Math.cos(a) * k, py = Math.max(y0, Math.min(y1, H / 2 + Math.sin(a) * k)); let e = flechas[n]; if (!e) { e = flechas[n] = document.createElement('div'); e.className = 'borde'; e.innerHTML = '<i></i><b></b>'; $('bordes').append(e); } n++; e.hidden = false; if (e.k !== b.k) { e.k = b.k; e.lastChild.innerHTML = ico(b.k); } e.style.setProperty('--c', b.c); e.style.setProperty('--tc', b.tc || '#fff'); e.style.transform = `translate(${px}px,${py}px)`; e.firstChild.style.transform = `rotate(${a}rad)`; }
  for (; n < flechas.length; n++) flechas[n].hidden = true;
}
const S0 = l => l.slice(-7);
export function limpiarNoche() { etiquetas?.limpiar(); etiquetas = null; for (const f of flechas) f.hidden = true; G.bor = []; for (const p of G.pops || []) p.e.remove(); G.pops = []; }

const pan = x => { const v = new T.Vector3(G.grid.rx(x), 1, 0).project(G.S.active); return Math.max(-.8, Math.min(.8, v.x * .7)); };
function moment(e, sc, sl) { G.evs.push({ t: G.sim.t, sc, x: e.th?.x ?? 0, z: e.th?.z ?? 0, k: e.k, m: e.m, n: e.th?.n }); if (sl && G.sp && G.sp <= 2 && !G.S.cctv && !calma()) { G.slow = 1; G.focus = e.th; } }
const ROJO = 'var(--r)', VERDE = 'var(--g)', AMA = 'var(--y)';
export function onEv(e) {
  record(G.incidents, e, G.sim); const { V, S, grid } = G;
  const h = e.th, p = h ? pan(h.x) : 0, F = V.fx, hx = h ? grid.rx(h.x) : 0, hy = h ? grid.fy(h.x) + h.y : 0, ox = e.o ? grid.rx(e.o.x) : 0, oy = e.o?.y0 || 0, at = h ? [hx, hy + 1.4, h.z] : [0, 2, 0];
  if (A.suceso(e.k, p)) return;
  switch (e.k) {
    case 'alert': log(e.m, h ? '' : 'bad', e); A.alert(); if (e.d?.x != null) { const x = grid.rx(e.d.x), y = 2.2 + grid.fy(e.d.x); pop(x, y + .4, e.d.z, '!', '#ff5a50'); borde(x, y, e.d.z, 'sentir', AMA, '#161300'); } break;
    case 'seen': log(e.m, '', e); if (!S.cctv && !G.feedPin) { const i = G.sim.dev.findIndex(d => d.see === h); if (i >= 0) { G.feed = i; feedTabs(); } } break;
    case 'id': log(e.m, 'good', e); A.play('shutter', .6); pop(...at, 'IDENTIFICADO', '#5fd08a'); break;
    case 'combo': if (V.t - (h.cp || 0) > .5) { h.cp = V.t; pop(hx, hy + 2.75, h.z, 'COMBO ' + e.m); } A.tone(500 + h.hist.length * 130, .1, .07, 'triangle'); break;
    case 'hit': { log(e.m, 'good', e); const q = V.people[G.sim.th.indexOf(h)]; if (q) { q.hk = 1; q.hs = Math.random() < .5 ? -1 : 1; } } break;
    case 'lamp': A.play('metal', .5, 1.5, p); break; case 'force': A.play('chop', .5, 1, p); break; case 'bang': A.play(e.o.t === 'door' ? 'wood' : 'metal', .55, .8, p); F.burst(ox, oy + 1.2, e.o.z, 5, { c: '#ffb45a', v: 1.2, l: .3, s: .03 }); break;
    case 'open': log(e.m, 'bad', e); borde(ox, oy + 1.2, e.o.z, 'alerta', ROJO); if (e.o.t === 'window') { A.play('glass', 1, .9, p); F.burst(ox, oy + 1.5, e.o.z, 60, { c: '#bfe0f2', v: 2.6, up: 2.4, l: 1.1, s: .035, i: .9 }); } else { A.play('slam', .6, 1.3, p); A.play('wood', 1, .6, p); F.burst(ox, oy + 1, e.o.z, 24, { c: '#c8a27a', v: 1.6, l: .6, s: .05, i: .4 }); } S.shake = .05; moment(e, 4); break;
    case 'sky': log(e.m, 'bad', e); borde(...at, 'alerta', ROJO); moment(e, 6); break; case 'in': log(e.m, 'bad', e); borde(...at, 'alerta', ROJO); A.tone(90, .6, .2, 'sawtooth', 60); break;
    case 'grab': G.agarrados.push(e.l); log(e.m, 'bad', e); A.play('cash', .5, .8, p); moment(e, 7.5); break; case 'drop': log(e.m, 'good', e); A.play('punch', .6, 1, p); moment(e, 6); break; case 'stolen': log(e.m, 'bad'); banner('Se lo llevaron', e.m, 1); A.play('laugh', .7, 1, p); moment(e, 3); break;
    case 'flee': A.play('scream', .45, 1 + Math.random() * .3, p); log(e.m, 'good', e); moment(e, 5); break; case 'gone': log(e.m + (e.b ? ' (+' + fmt(e.b) + ')' : ''), 'good'); break;
    case 'arrest': log(e.m + ' (+' + fmt(e.b) + ')', 'good', e); banner('Detenido', e.m + (e.proof ? ' con pruebas' : ''), 0); A.play('slam', .7, 1.2); A.ok(); pop(...at, '+' + fmt(e.b)); moment(e, 10 + h.hist.length * .5, 1); break;
    case 'siren': log(e.m); A.siren(e.st === 'sirena_ext' ? 9 : 7); (V.sir ||= {})[e.st] = 9; break; case 'woof': case 'bark': A.bark(pan(e.m.x ?? 0)); if (h && e.k === 'bark') borde(...at, 'vivos', AMA, '#161300'); break; case 'honk': if (V.t - (G.hk || 0) > .45) { G.hk = V.t; A.honk(); } if (h) moment(e, 7); break; case 'guard': log('El Rubén salió de la garita', '', e); break; case 'steak': log(e.m, 'bad', e); A.play('slap', .7); moment(e, 6); pop(e.m.x ?? hx, 1.4, h.z, 'Ñam', '#ffb0a0'); break;
    case 'zap': { const q = V.people[h.i]; if (q) q.zap = .9; } A.play('zap', .8, 1.2, p); F.burst(hx, hy + 1.7, h.z, 70, { c: '#8fc4ff', v: 3, up: 3, l: .5, s: .05, i: 3 }); S.flash = Math.max(S.flash, .35); moment(e, 8); break;
    case 'spray': log(e.m, 'bad', e); A.play('spray', 1, 1, p); for (let i = 0; i < 6; i++) V.puff(grid.rx(e.d.x) + Math.sin(e.d.r) * .4, 2.2 + grid.fy(e.d.x), e.d.z + Math.cos(e.d.r) * .4, { c: '#e0459a', L: 1.6, s0: .15, s1: .8, a: .7, v: [(Math.random() - .5), .2, (Math.random() - .5)] }); moment(e, 6); break;
    case 'pipe': log(e.m, 'bad', e); borde(...at, 'alerta', ROJO); A.play('metal', .5, .7, p); moment(e, 5.5); break;
    case 'cae': { log(e.m, 'good', e); if (hy > .3) A.play('whoosh', .6, .8, p); G.cayendo = h; } moment(e, 9.5, 1); break;
    case 'pum': A.play('punch', .9, .9, p); A.play('horn', .4); pop(...at, '¡PUM!', '#fff'); S.shake = calma() ? 0 : .05; break;
    case 'porton': log(e.m); A.play('metal', .6, .6); break; case 'abren': A.play('unlock', .5, 1, p); break; case 'retiro': case 'espera': log(e.m); break; case 'cayo': A.play(grid.up(h.x) || h.inside ? 'stepW' : 'stepG', .7, .7, p); if (e.h > 1) F.burst(hx, hy + .05, h.z, 8, { c: '#8a8272', v: .9, up: .6, l: .4, s: .04 }); break; case 'zafa': log(e.m, 'bad', e); borde(...at, 'alerta', ROJO); A.play('whoosh', .6, 1, p); moment(e, 7); break;
    case 'burro': log(e.m, 'good', e); if (e.tr) { A.play('punch', .6, 1.1, p); A.play('horn', .3); } else if (e.foto) A.play('shutter', .7); pop(...at, e.foto ? '¡Flash!' : '¡Burro!', '#ffd23a'); moment(e, 6.5); break;
    case 'hack0': log(e.m, 'bad', e); borde(...at, 'sentir', ROJO); A.tone(880, .5, .08, 'square', 1760); pop(...at, 'Hackeando', '#3dff8a'); break; case 'hack': log(e.m, 'bad', e); A.play('stat', .5); banner('Te hackearon', e.m, 1); moment(e, 7); break;
    case 'cut': log(e.m, 'bad', e); banner('Cortaron la luz', 'Fueron directo al medidor', 1); break; case 'power': log(e.m, e.bad ? 'bad' : 'good'); if (e.src === 'red') A.play('up', .6); else { A.play('down', 1); S.shake = .04; } break; case 'ups': log(e.m, 'bad'); A.play('down', .8); break;
    case 'event': if (e.on) { banner(e.m, EVENT[e.e][1], 1); log(e.m, 'bad'); } else log(e.m); break; case 'jam': log(e.m, 'bad'); A.play('stat', .5); break; case 'net': log(e.m, 'bad'); break;
    case '911': log(e.m + '. Llega en ' + Math.round(e.eta) + ' s', 'good'); break; case 'sirens': log(e.m); A.loop('police', .5); borde(20, 1, G.L.lot[1] / 2 + 5, 'espantar', 'var(--b)', '#04172b'); break; case 'cops': log(e.m, 'good'); A.loop('police', .32); break; case 'copsgo': A.loop('police', 0); break; case 'false': log(e.m, 'bad'); A.no(); break;
    case 'voice': A.tone(300, .5, .1, 'sawtooth', 200); speak(); break; case 'cumbia': log(e.m, 'good', e); A.cumbia([5, 8, 12][nivel(e.d) - 1]); moment(e, 9); break; case 'ghost': A.tone(900, 1.2, .1, 'sine', 300); A.play('scream', .8, 1.2, p); moment(e, 9, 1); break; case 'fog': log(e.m, 'good', e); A.play('hiss', 1, .6); A.play('hiss', .8, .5); break; case 'water': A.play('sprinkle', .7); break;
    case 'ouch': A.play('scream', .9, 1.4, p); moment(e, 8, 1); break; case 'slip': A.play('punch', .9, 1, p); A.play('horn', .4); moment(e, 8, 1); break; case 'crunch': A.play('stepG', 1, .7, p); A.play('stepG', 1, .9, p); break; case 'glitter': A.play('ding', .8); A.play('punch', .5, 1.4, p); F.burst(hx, hy + 1, h.z, 160, { cs: ['#ff4fa0', '#ffd23a', '#4fd4ff', '#b8ff5a'], v: 2.4, up: 4, l: 2.2, s: .05, g: 3, i: 2 }); moment(e, 9, 1); break;
    case 'mob': case 'ok': log(e.m, 'good', e); break; default: if (e.m) log(e.m, e.bad ? 'bad' : 'good', e);
  }
}
function speak() { try { const L = ['Te estoy viendo, rata de dos patas', 'La policía está en camino. Y mi suegra también', 'Sonreí, te estoy filmando', 'Dejá eso donde estaba'], u = new SpeechSynthesisUtterance(L[Math.floor(Math.random() * L.length)]); u.lang = 'es-AR'; u.rate = 1.05; u.pitch = .6; u.volume = OP.voice * OP.vol / 10000; if (A.on && u.volume) speechSynthesis.speak(u); } catch { /* sin voz del sistema */ } }

// ---------- cámaras. La instalación queda fija hasta el amanecer: cada entrada apunta al estado vivo.
const camsOf = () => G.sim.cameras ??= G.sim.dev.map((d, i) => [d, i]).filter(([d]) => d.D.cam);
export function feedTabs() {
  const c = camsOf(); $('feed').hidden = !c.length; if (!c.length) return; if (!c.some(([, i]) => i === G.feed)) G.feed = c[0][1]; const signature = G.feed + ':' + c.map(([d, i]) => i + '-' + (d.ok ? d.see ? 2 : 1 : 0)).join(',');
  if (G.tabState === signature) return; G.tabState = signature; $('ftabs').innerHTML = c.map(([d, i], k) => `<button data-i="${i}" class="${i === G.feed ? 'on' : ''} ${d.see ? 'al' : ''} ${d.ok ? '' : 'dd'}">${k + 1}</button>`).join('');
}
export function phone() { if (G.tutor && !G.tutor.deja('camara')) return; if (!G.S.cctv && $('feed').hidden) { toast('No pusiste ninguna cámara', 1); A.no(); return; } camFull(!G.S.cctv); }
export function camFull(v) { const S = G.S; if (v && $('feed').hidden) return; S.cctv = v ? 1 : 0; S.active = v ? S.cctvCam : S.cam; $('cam').hidden = !v; document.body.classList.toggle('cel', !!v); $('feed').style.visibility = v ? 'hidden' : ''; if (v) A.play('glitch', .5); }
export function aimCam(d, i, cam) {
  const grid = G.grid, sim = G.sim, y = d.t === 'gnomo' ? .45 : d.t === 'dron' ? 2.4 : d.t === 'cam_timbre' ? 1.42 : (MH[d.t] || 2.3) - .05; let r = d.r; if (d.D.fov === 360) { const t = d.see || sim.th.find(t => sim.live(t) && t.known); r = t ? Math.atan2(t.x - d.x, t.z - d.z) : d.r + Math.sin(sim.t * .3); }
  const o = .2, w = d.D.mount === 'wall' ? .4 : 0, m = d.t === 'dron' ? sim.mobs.find(m => m.d === d) || d : d, mx = d.t === 'dron' ? m.x : grid.rx(m.x), fy = d.t === 'dron' ? m.ty || 0 : grid.fy(m.x), R = 5; cam.position.set(mx + Math.sin(r) * o + Math.sin(d.wr ?? r) * w, y + fy, m.z + Math.cos(r) * o + Math.cos(d.wr ?? r) * w); cam.lookAt(mx + Math.sin(r) * R, fy + (d.t === 'gnomo' ? 1.1 : d.t === 'cam_timbre' ? 1.35 : .7), m.z + Math.cos(r) * R); const f = d.D.fov === 360 ? 78 : Math.min(88, d.D.fov * .74 + 8); if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); }
}
export function abandonar() { const { S, V } = G; S.cam.clearViewOffset(); S.exK = 1; G.sim = null; G.fr = null; A.loop('police', 0); camFull(false); V.sir = null; S.setNight(0); limpiarNoche(); G.plan(); }

// ---------- cada cuadro
export function nightTick(dt) {
  const { S, V, L, grid } = G, s = G.sim; let k = G.tutor?.freno ? 0 : G.sp; const F0 = campo(); if (G.slow > 0) { G.slow -= dt * .75; k = Math.min(k, .22); S.cam.fov += ((F0 === 58 ? 48 : 30) - S.cam.fov) * dt * 5; S.cam.updateProjectionMatrix(); } else if (Math.abs(S.cam.fov - F0) > .1) { S.cam.fov += (F0 - S.cam.fov) * dt * 4; S.cam.updateProjectionMatrix(); }
  // Sin nadie suelto se acelera. Con la policía cargando detenidos, un poco menos para que se vea.
  const libre = !s.th.some(t => s.live(t)), quiet = libre && !s.police, traslado = libre && s.police && s.wi >= G.L.waves.length; G.acc += Math.min(dt, .1) * k * (!k ? 1 : quiet ? 3 : traslado ? 1.8 : 1);
  while (G.acc >= .05 && !s.over) { G.s0 = G.s1; s.step(.05); G.acc -= .05; for (const e of s.ev) onEv(e); s.ev = []; G.s1 = foto(s); if (s.t - G.lastSnap >= .1 - 1e-6) { G.lastSnap = s.t; G.frames.push(G.s1); } }
  // Entre dos pasos de 50 ms se dibuja la posición intermedia: el movimiento no depende de los cuadros por segundo.
  const sn = mezcla(G.s0 || G.s1, G.s1, Math.max(0, Math.min(1, G.acc / .05))); if (V.sir) for (const q in V.sir) V.sir[q] -= dt * k; V.sync(sn, dt * Math.max(k, .0001), V.t + dt * (k || 0), 1);
  const st = s.isOn('tormenta'), nb = s.isOn('niebla'); S.storm += ((st ? 1 : 0) - S.storm) * dt * .8; S.haze += ((nb ? 1 : 0) - S.haze) * dt * .8; S.setNight(1); A.loop('rain', st ? .5 : 0); if (st && Math.random() < dt * .09) { S.lightning(); setTimeout(() => A.play('thunder', .9, .8 + Math.random() * .3), 500 + Math.random() * 1200); } if (s.src === 'ups' && (G.bp = (G.bp || 0) - dt) < 0) { G.bp = 2.4; A.beep(); }
  const dang = Math.max(0, ...s.th.filter(t => s.live(t)).map(t => t.st === 'roba' || t.carry.length ? 1 : t.inside ? .8 : s.inLot(t) ? .45 : .15)); A.drone(k ? dang : 0); A.loop('heart', dang >= .8 && k ? .5 : 0); S.grade.uniforms.pulse.value += ((dang >= .8 && !calma() ? .35 + .2 * Math.sin(V.t * 5) : 0) - S.grade.uniforms.pulse.value) * dt * 4;
  camara(sn, s, dt); hudNight(s); carteles(sn, dt); if (s.over) G.tutor ? G.tutor.fin() : results();
}
// El piso y el encuadre siguen a quien ya se descubrió. Quien no fue visto no mueve la cámara.
function camara(sn, s, dt) {
  const { S, V, grid } = G; if (G.seg >= 0 && !seguible(G.seg)) { const h = sn.th[G.seg]; if (h && h.st !== 'fin') toast(`Perdiste de vista a ${THIEF[h.id].n}`); G.seg = -1; pintarSeguir(); }
  const vistos = sn.th.filter(h => h.st !== 'fin' && h.ar?.ph !== 'auto' && h.known && (h.visto ?? h.seen > 0)), peso = h => (h.inside ? 1 : 0) + h.carry.length * 2 + (h.seen || 0) * .1, pr = vistos.sort((a, b) => peso(b) - peso(a))[0], sg = G.seg >= 0 ? sn.th[G.seg] : null, foco = sg || pr;
  if (S.cctv) V.lv = 2; else if ((sg || V.t - (G.pin ?? -99) > 9) && V.t - (G.lvT || 0) > .6) { const n = foco?.inside ? foco.up ? 1 : 0 : 2; if (n !== V.lv) { piso(n); G.lvT = V.t; } }
  const libre = performance.now() - (G.userCam || 0) > 5000; if (S.cctv || G.fly || !sg && !libre) return; const fx = G.slow > 0 && G.focus ? sn.th[G.focus.i] || foco : foco, tx = fx ? fx.x : 0, fy = fx ? fx.y : grid.off ? 1 : 0, tz = fx ? fx.z : 2, c = S.ctl.target, m = 1 - Math.exp(-dt * (G.slow > 0 ? 7 : sg ? 3.5 : 1.4)), dx = (tx - c.x) * m, dz = (tz - c.z) * m;
  c.x += dx; c.z += dz; c.y += (.85 + fy - c.y) * m; S.cam.position.x += dx; S.cam.position.z += dz; if (!libre) return; const D = S.cam.position.distanceTo(c), want = fx ? 12.5 : grid.off ? 23 : 20; S.cam.position.lerp(c, Math.max(-.02, Math.min(.02, (D - want) / D * m * .7))); const wy = c.y + D * (fx?.inside ? fx.up ? .94 : .86 : .5); S.cam.position.y += (wy - S.cam.position.y) * m * (fx?.inside ? 1 : .6);
}
let zonas = [], zn = 0;
function carteles(sn, dt) {
  if (!etiquetas) nuevasEtiquetas(); if (zn++ % 20 === 0) zonas = ['feed', 'act', 'top', 'pClock', 'der', 'spd', 'monitor', 'hint'].map($).filter(e => e && !e.hidden && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map(e => { const r = e.getBoundingClientRect(); return { x: r.left - 4, y: r.top - 4, w: r.width + 8, h: r.height + 8 }; });
  const cam = G.S.active; etiquetas.zoom = innerWidth <= 820 ? .82 : 1; const fuera = etiquetas.actualizar(sn, { W: innerWidth, H: innerHeight, evitar: zonas, ops: G.grid.ops, dt, seguido: G.seg, proyectar: (x, y, z) => { const [a, b, ok] = enPantalla(x, y, z, cam); return [a, b, ok, Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z)]; } }); pintarBordes(dt, G.S.cctv ? [] : fuera); doPops(dt);
}
const texto = (i, t) => { const e = $(i); if (e.textContent !== t) e.textContent = t; };
function hudNight(s) {
  const { S, V, L } = G; texto('tClock', clock(s.t)); const left = L.waves.length - s.wi + s.th.filter(t => s.live(t)).length; texto('tLeft', left === 1 ? 'queda 1 ladrón' : left ? 'quedan ' + left + ' ladrones' : 'ya no queda nadie'); texto('tPow', s.src === 'red' ? 'Con luz' : s.src === 'ups' ? 'UPS ' + Math.round(s.wh / s.whMax * 100) + ' %' : s.src === 'grupo' ? 'Generador' : 'Sin luz'); $('tPow').style.color = s.src ? '' : '#ff8a80'; texto('tPow2', s.police ? (s.police.st === 'viene' ? 'Patrullero en ' + Math.ceil(s.police.eta) + ' s' : s.police.st === 'seva' ? 'El patrullero se va' : 'Policía en el lugar') : s.netOn ? 'Internet bien' : s.comm ? 'Usando 4G' : 'Sin internet');
  const urge = s.th.some(t => s.live(t) && t.known && !t.flee), set = (i, cd, mx, ok, tx) => { const b = $(i), espera = ok && cd > 0; b.disabled = !ok; b.classList.toggle('rdy', ok && !espera && urge); b.classList.toggle('rec', espera); b.querySelector('i').style.transform = `scaleY(${espera ? 1 - Math.min(1, cd / mx) : 0})`; const m = b.querySelector('small'), t = espera && i !== 'a911' ? 'en ' + Math.ceil(cd) + ' s' : tx; if (m.textContent !== t) m.textContent = t; };
  const sir = (s.works('sirena_ext') || s.works('sirena_int')) && !(s.mudo > 0); set('aSir', s.cds.sirena, 16, sir, s.mudo > 0 ? 'hackeada' : sir ? 'los asusta' : 'no tenés'); set('aLuz', s.cds.luces, 18, !!s.src, s.src ? 'todo prendido' : 'sin luz'); const vo = s.works('altavoz'); set('aVoz', s.cds.voz, 13, vo, vo ? 'por el altavoz' : 'falta altavoz'); const P = s.police; set('a911', P ? (P.st === 'viene' ? P.eta : 0) : s.pcd, P ? P.e0 || 30 : 10, !P || P.st === 'viene', P ? (P.st === 'viene' ? 'en ' + Math.ceil(P.eta) + ' s' : 'en el lugar') : s.pcd > 0 ? 'en ' + Math.ceil(s.pcd) + ' s' : 'llamar');
  if (G.tutN && urge && !P && !G.tut9) { G.tut9 = 1; consejo('Ahí está. Llamá al 911 y hacé sonar la sirena'); setTimeout(() => { if (G.ph === 'night') consejo(''); }, 6000); } if (P && G.tut9 === 1) { G.tut9 = 2; consejo(''); } if ((G.ft = (G.ft || 0) + 1) % 12 === 0) feedTabs();
  if (!$('feed').hidden) {
    const a = G.feedPin && performance.now() - G.feedPin < 9000; if (!a && !s.dev[G.feed]?.see) { const c = camsOf().find(([d]) => d.see); if (c && c[1] !== G.feed) { G.feed = c[1]; feedTabs(); } }
    const d = s.dev[G.feed], n = camsOf().findIndex(([, i]) => i === G.feed) + 1, nm = 'CAM ' + String(n).padStart(2, '0') + ' ' + s.where(d.x, d.z).toUpperCase(); texto('f1', nm); texto('k1', nm); texto('k3', clock(s.t) + '  ' + (d.ok ? d.see ? 'PERSONA DETECTADA' : '' : 'SIN SEÑAL: ' + (d.why || '').toUpperCase())); aimCam(d, G.feed, S.cctvCam); S.grade.uniforms.dead.value = d.ok ? 0 : 1;
    const r = $('scr').getBoundingClientRect(); if (!S.cctv && innerWidth > 820) { const o = Math.round(r.width * .38), ky = o + '_' + innerWidth + '_' + innerHeight; if (G.vo !== ky || !S.cam.view?.enabled) { G.vo = ky; S.cam.setViewOffset(innerWidth, innerHeight, o, 0, innerWidth, innerHeight); } } G.fr = { x: r.left, y: r.top, w: r.width, h: r.height, dead: !d.ok, pre() { V.feed(1); }, post() { V.feed(0); } }; const asp = S.cctv ? innerWidth / innerHeight : 16 / 9; if (S.cctvCam.aspect !== asp) { S.cctvCam.aspect = asp; S.cctvCam.updateProjectionMatrix(); }
  } else { G.fr = null; S.grade.uniforms.dead.value = 0; }
  G.surveillance();
}
export function instalarNoche() {
  $('spd').onclick = e => { const b = e.target.closest('[data-s]'); if (b) speed(+b.dataset.s); }; $('nView').onclick = phone; $('nSeg').onclick = () => G.seg >= 0 ? seguir(G.seg) : seguir(); pintarSeguir();
  for (const [i, a] of Object.entries({ aSir: 'sirena', aLuz: 'luces', aVoz: 'voz', a911: '911' })) $(i).onclick = () => action(a);
  $('ftabs').onclick = e => { const b = e.target.closest('button'); if (b) { G.feed = +b.dataset.i; G.feedPin = performance.now(); A.tick(); feedTabs(); } }; $('scr').onclick = () => { if (!G.tutor || G.tutor.deja('camara')) camFull(true); }; $('kx').onclick = () => camFull(false);
}
