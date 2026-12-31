// De día: colocar, mover, elegir, deshacer y mirar qué queda sin cubrir.
import { T, mesh } from './kit.js';
import { DEV } from './data.js';
import { FH } from './sim.js';
import { MH, makeDevice } from './devices3d.js';
import { nuevo, vender as venderUno, reventa, nivel } from './mejoras.js';
import { $, G, OP, esc, fmt, plural, persist, toast, consejo, mobile, angosta, have, fijo, tecla, confirmar, guardarOpciones } from './comun.js';
import { ciegos, accesos, lugarDe, resumen } from './cobertura.js';
import { consumo, autonomia, horas } from './fichas.js';
import { ico } from './iconos.js';
import { A } from './audio.js';
import { tarjetas, marcarTarjetas, contarMejoras } from './catalogo.js';
import { ficha, cerrarFicha, pintarTaller, barraSeleccion } from './taller.js';
import { fly, piso, encuadra } from './vista.js';

// ---------- historial: cada cambio guarda la instalación y la plata de antes y de después
const copia = () => JSON.stringify([G.save.devices, G.save.money]);
let atras = [], adelante = [];
export function cambio(nombre, fn) { const antes = copia(), r = fn(), despues = copia(); if (antes !== despues) { atras.push({ nombre, antes, despues }); if (atras.length > 80) atras.shift(); adelante = []; G.tutor?.suceso(nombre); } botonesHistorial(); return r; }
export function olvidar() { atras = []; adelante = []; botonesHistorial(); }
function botonesHistorial() { for (const [id, l, que] of [['bUndo', atras, 'Deshacer'], ['bRedo', adelante, 'Rehacer']]) { const b = $(id), c = l.at(-1); b.disabled = !c; b.title = c ? `${que}: ${c.nombre}` : `Nada para ${que.toLowerCase()}`; } }
function volver(de, a, campo, que) {
  if (G.ph !== 'plan') return; const c = de.pop(); if (!c) { A.no(); toast(`No hay nada para ${que}`, 1); return; } a.push(c); soltar(); const uids = [...G.elegidos];
  [G.save.devices, G.save.money] = JSON.parse(c[campo]); G.elegidos = new Set(uids.filter(u => G.save.devices.some(d => d.uid === u))); G.sel = G.save.devices.find(d => G.elegidos.has(d.uid)) || null; A.tick(); G.tutor?.suceso(`${que} ${c.nombre}`); botonesHistorial(); toast((que === 'deshacer' ? 'Deshiciste: ' : 'Rehiciste: ') + c.nombre); refrescar();
}
export const deshacer = () => volver(atras, adelante, 'antes', 'deshacer');
export const rehacer = () => volver(adelante, atras, 'despues', 'rehacer');

export async function refrescar() {
  persist(); tarjetas(); contarMejoras(); hud(); pintarSeleccion(); if (!$('taller').hidden) pintarTaller(); await G.V.setDevices(G.save.devices); G.V.beastsPlan(G.save.devices); mostrarCobertura(); ayuda(); pintarMarcas();
}
export function hud() {
  G.updateBrief?.(); const m = $('tMoney'), v = fmt(G.save.money); if (m.textContent !== v) { m.textContent = v; m.classList.remove('baja'); void m.offsetWidth; m.classList.add('baja'); }
  $('tPow').textContent = consumo(G.save) + ' W'; const h = autonomia(G.save); $('tPow2').textContent = h === Infinity ? 'autonomía total' : h ? 'UPS: ' + horas(h) : 'sin respaldo de luz'; $('tPow').style.color = '';
}

// ---------- comprar, vender
export function comprar(t, extra) {
  if (G.tutor && !G.tutor.deja('comprar', t)) return false;
  const D = DEV[t], S = G.save; if (G.L.veda?.includes(t)) { A.no(); toast(`Hoy no se puede usar ${D.n.toLowerCase()}`, 1); return false; } if (D.p > S.money) { A.no(); toast(`Te faltan ${fmt(D.p - S.money)} para ${D.n.toLowerCase()}`, 1); return false; }
  const d = nuevo(S, t, G.uid++, { fresh: true, ...extra }); cambio('poner ' + D.n.toLowerCase(), () => { S.money -= D.p; S.devices.push(d); }); S.recientes = [t, ...(S.recientes || []).filter(x => x !== t)].slice(0, 8);
  A.ok(); A.play(D.mount === 'opening' ? 'unlock' : D.mount === 'wall' ? 'metal' : 'wood', .4); refrescar(); if (G.pick === t && (!G.shift && !G.rep1 || D.p > S.money || D.max && have(t) >= D.max)) cancelar(); return d;
}
export async function vender(uids) {
  const l = G.save.devices.filter(d => uids.includes(d.uid)); if (!l.length) return; const v = l.reduce((a, d) => a + reventa(d), 0);
  if (l.length > 3 && !await confirmar({ titulo: `¿Quitar ${l.length} equipos?`, texto: `Recuperás <b>${fmt(v)}</b>: lo que pagaste por los equipos y por sus mejoras. Podés deshacerlo.`, si: 'Quitar todos', peligro: true })) return;
  const que = l.length === 1 ? DEV[l[0].t].n.toLowerCase() : l.length + ' equipos'; cambio('quitar ' + que, () => { for (const d of l) venderUno(G.save, d.uid); }); A.play('cash', .4); elegir([]); cancelar(); refrescar(); toast('Quitaste ' + que + ', +' + fmt(v));
}

// ---------- tener algo en la mano
export function tomar(t) {
  if (G.tutor && !G.tutor.deja('comprar', t)) return;
  const D = DEV[t], S = G.save, L = G.L, lleno = D.max && have(t) >= D.max; elegir([]); if (L.veda?.includes(t)) { A.no(); toast(`Hoy no se puede usar ${D.n.toLowerCase()}: mirá las reglas en el informe`, 1); return; }
  if (lleno && fijo(t)) { ficha(t, S.devices.filter(d => d.t === t).pop()); return; } if (lleno) { toast('Ya pusiste el máximo de este equipo', 1); return; } if (D.p > S.money) { A.no(); toast(`Te faltan ${fmt(D.p - S.money)} para ${D.n.toLowerCase()}`, 1); return; }
  if (t === 'concertina' && L.noConcertina) { toast('El reglamento del country prohíbe la concertina', 1); A.no(); return; } if ((D.on === 'pipe' || D.on === 'sky') && !L.ops.some(o => o.t === D.on)) { toast(D.on === 'pipe' ? 'Esta casa no tiene caños para trepar' : 'Esta casa no tiene claraboya', 1); A.no(); return; }
  if (fijo(t)) { const d = comprar(t, {}); if (d) { elegir([d.uid]); ficha(t, d); } return; } if (angosta() || mobile) $('insp').hidden = true; sostener(t, S.lic?.[t] || 1);
}
export function mover(d) { if (!d || fijo(d.t)) return; $('insp').hidden = true; G.mov = d; G.aim = DEV[d.t].mount === 'wall' ? d.r - d.wr : d.r || 0; sostener(d.t, nivel(d)); }
async function sostener(t, lv) {
  G.pick = t; if (!G.mov) G.aim = 0; marcarTarjetas(); const D = DEV[t], V = G.V; if (D.on === 'sky') piso(2); else if (V.lv === 2 && !(D.where === 'out' || D.on === 'pipe') && !G.mov) { piso(G.grid.off ? 1 : 0); encuadra(V.lv); }
  if (G.gh) V.G.remove(G.gh); G.gh = null; const g = new T.Group(), o = D.mount === 'opening' || D.mount === 'loot' ? null : await makeDevice(t, lv); if (G.pick !== t) return; if (o) g.add(o); G.gh = g; g.visible = false; V.G.add(g); ayuda(); if (G.lastE) fantasma(G.lastE);
}
export function soltar() { G.pick = null; G.mov = null; G.lastE = null; G.gd = null; if (G.gh) G.V.G.remove(G.gh); G.gh = null; if (G.mark) G.mark.visible = false; marcarTarjetas(); }
export function cancelar() { soltar(); cerrarFicha(); elegir([]); mostrarCobertura(); ayuda(); }
export function girarEquipo(s) {
  if (G.pick) { G.aim = (G.aim || 0) + s * .17; if (DEV[G.pick].mount === 'wall') G.aim = Math.max(-1.3, Math.min(1.3, G.aim)); G.gk = ''; A.tick(); if (G.lastE) fantasma(G.lastE); return; }
  const d = G.sel; if (!d || d.x == null) return; const pared = DEV[d.t].mount === 'wall'; if (!pared && DEV[d.t].mount !== 'ground') return; cambio('girar ' + DEV[d.t].n.toLowerCase(), () => { d.r = pared ? d.wr + Math.max(-1.3, Math.min(1.3, d.r - d.wr + s * .17)) : (d.r || 0) + s * .17; }); refrescar(); ficha(d.t, d);
}

// ---------- dónde cae el puntero. Devuelve coordenadas de la grilla: la planta alta está corrida grid.off metros
const ray = new T.Raycaster(), mp = new T.Vector2(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), tv = new T.Vector3(); let walls;
const alto = (x, z) => { const g = G.grid, c = g.cell(x, z); return c >= 0 && (g.room[c] >= 0 || g.ter[c]); };
function pisoEn(e) { const g = G.grid; mp.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(mp, G.S.cam); const p = new T.Vector3(); if (g.off && G.V.lv > 0) { pl.constant = -FH; if (ray.ray.intersectPlane(pl, p) && alto(p.x + g.off, p.z)) { p.x += g.off; p.y = 0; return p; } } pl.constant = 0; return ray.ray.intersectPlane(pl, p) ? p : null; }
function paredes() { const W = G.W; if (walls?.w !== W) { const m = [], go = (r, up) => r.traverse(o => { if (o.isMesh && ['ext', 'int', 'clad', 'zoc'].includes(o.name) && (up || !o.userData.pu)) { o.userData.pu = up; m.push(o); } }); if (W.U) go(W.U, 1); go(W.G, 0); walls = { w: W, m }; } return walls.m.filter(o => !o.userData.pu || G.V.lv > 0); }
export function enPantalla(x, y, z, cam = G.S.cam) { tv.set(x, y, z).project(cam); return [(tv.x + 1) / 2 * innerWidth, (1 - tv.y) / 2 * innerHeight, tv.z < 1]; }
function cerca(e, list, max) { let b = max, k = null; for (const [i, pts] of list) for (const p of pts) { const [x, y, ok] = enPantalla(...p); if (!ok) continue; const h = Math.hypot(x - e.clientX, y - e.clientY); if (h < b) { b = h; k = i; } } return k; }
export function locate(e, t) {
  const D = DEV[t], L = G.L, grid = G.grid, V = G.V, f = pisoEn(e), otros = G.save.devices.filter(d => d !== G.mov); if (!f) return null;
  let hit = ray.intersectObjects(paredes(), false).find(h => Math.abs(h.face.normal.y) < .3); if (hit?.object.userData.pu) { hit = { ...hit, point: hit.point.clone() }; hit.point.x += grid.off; }
  if (D.mount === 'wall') {
    let c = null;
    const probar = (x, z, nx, nz) => {
      const inn = grid.roomAt(x + nx * .3, z + nz * .3) >= 0; if (D.where === 'in' && !inn || D.where === 'out' && inn) return null; if (!inn && grid.up(x) && !grid.ter[grid.cell(x + nx * .3, z + nz * .3)]) return null;
      for (const o of L.ops) if (!['sky', 'pipe', 'stair'].includes(o.t) && (o.o === 'h') === (Math.abs(nz) > .5) && Math.abs(o.o === 'h' ? z - o.z : x - o.x) < .3 && Math.abs(o.o === 'h' ? x - o.x : z - o.z) < o.w / 2 + .08 && (MH[t] || 2.2) < 2.3) return null;
      const wr = Math.atan2(nx, nz); return { x: x + nx * .01, z: z + nz * .01, wr, r: wr + (G.aim || 0) };
    };
    if (hit) { const n = hit.face.normal; c = probar(hit.point.x, hit.point.z, Math.round(n.x), Math.round(n.z)); }
    if (!c) {
      let b = 2.6; for (const r of L.rooms) for (const [x0, z0, x1, z1, nx, nz] of [[r.x, r.z, r.x + r.w, r.z, 0, 1], [r.x, r.z + r.d, r.x + r.w, r.z + r.d, 0, -1], [r.x, r.z, r.x, r.z + r.d, 1, 0], [r.x + r.w, r.z, r.x + r.w, r.z + r.d, -1, 0]]) {
        const x = Math.max(Math.min(x0, x1) + .15 * (nz !== 0), Math.min(Math.max(x0, x1) - .15 * (nz !== 0), f.x)), z = Math.max(Math.min(z0, z1) + .15 * (nx !== 0), Math.min(Math.max(z0, z1) - .15 * (nx !== 0), f.z)), h = Math.hypot(x - f.x, z - f.z); if (h > b) continue;
        for (const s of [1, -1]) { const out = grid.roomAt(x - nx * .3, z - nz * .3) < 0, k = s === 1 ? probar(x + nx * (out ? .11 : .06), z + nz * (out ? .11 : .06), nx, nz) : out ? probar(x - nx * .11, z - nz * .11, -nx, -nz) : null; if (k) { b = h; c = k; break; } }
      }
    }
    if (!c) return { x: f.x, z: f.z, r: 0, wr: 0, bad: 1 }; if (otros.some(d => DEV[d.t].mount === 'wall' && Math.hypot(d.x - c.x, d.z - c.z) < .35 && Math.abs((MH[d.t] || 2.2) - (MH[t] || 2.2)) < .3)) c.bad = 1; return c;
  }
  if (D.mount === 'ground') { const { x, z } = f, inn = grid.roomAt(x, z) >= 0, rx = grid.rx(x), fuera = !grid.inLot(x, z) || L.ops.some(o => o.t === 'stair' && Math.abs(rx - o.x) < o.w / 2 && Math.abs(z - o.z) < o.d / 2); const bad = fuera || D.where === 'in' && !inn || D.where === 'out' && inn || ['perro', 'gansos', 'garita', 'dron', 'barrera'].includes(t) && grid.up(x) || !D.area && otros.some(d => d.x != null && DEV[d.t].mount === 'ground' && !DEV[d.t].area && Math.hypot(d.x - x, d.z - z) < .6); return { x, z, r: (G.aim || 0) + (D.line || inn || G.mov ? 0 : .3), bad }; }
  if (D.mount === 'opening') {
    const ok = o => o.t !== 'arch' && o.t !== 'stair' && o.ext && !(o.up && V.lv < 1) && (D.on === 'pipe' || D.on === 'sky' ? o.t === D.on : o.t === 'pipe' ? false : D.on === 'any' ? true : o.t !== 'sky' && (D.on === 'door') === (o.t === 'door'));
    const k = cerca(e, grid.ops.filter(ok).map(o => { const y = o.t === 'sky' ? G.W.ops[o.i].skyY : o.y0 + 1.3, a = o.w * .32; return [o.i, o.t === 'pipe' ? [.6, 1.6, 2.6].map(q => [o.x, q, o.z]) : [-a, 0, a].map(u => [o.rx + (o.o === 'h' ? u : 0), y, o.z + (o.o === 'v' ? u : 0)])]; }), 130);
    if (k == null) return { bad: 1, x: f.x, z: f.z, r: 0 }; const o = grid.ops[k], a = Math.atan2(o.nx, o.nz); return { op: k, nx: o.nx, nz: o.nz, x: o.x + (D.cam ? o.nx * .15 : 0), z: o.z + (D.cam ? o.nz * .15 : 0), r: a, wr: a, bad: otros.some(d => d.op === k && d.t === t) };
  }
  if (D.mount === 'loot') { const k = cerca(e, L.loot.map((l, i) => [i, l.up && V.lv < 1 ? [] : [[grid.rx(l.x), l.y + .3 + grid.fy(l.x), l.z]]]), 130); return k == null ? { bad: 1, x: f.x, z: f.z, r: 0 } : { loot: k, x: L.loot[k].x, z: L.loot[k].z, r: 0, bad: otros.some(d => d.t === 'caja' && d.loot === k) }; }
}
function marcaDe(c) {
  const V = G.V, g = G.grid; if (!G.mark || G.mark.parent !== V.G) { G.mark = new T.Group(); const m = new T.MeshBasicMaterial({ color: '#f4c400', transparent: true, opacity: .9, depthTest: false }); G.mark.add(mesh(new T.TorusGeometry(.55, .025, 8, 40), m, 0, 0, 0, false)); G.mark.children[0].rotation.x = Math.PI / 2; const a = mesh(new T.ConeGeometry(.13, .3, 4), m, 0, 2.95, 0, false); a.rotation.x = Math.PI; G.mark.add(a); G.mark.renderOrder = 9; V.G.add(G.mark); }
  G.mark.visible = !!c; if (c) { const sk = c.op != null && G.L.ops[c.op].t === 'sky'; G.mark.position.set(g.rx(c.x), sk ? G.W.ops[c.op].skyY + .1 : .06 + g.fy(c.x), c.z); G.mark.children[1].visible = !sk; G.mark.children[0].material.color.set(c.bad ? '#ff3a30' : '#f4c400'); }
}
export function fantasma(e) {
  if (!G.pick) return; const c = locate(e, G.pick), D = DEV[G.pick], g = G.grid; G.at = c; G.lastE = { clientX: e.clientX, clientY: e.clientY }; if (!c) return; G.gok = !c.bad;
  if (G.gh && D.mount !== 'opening' && D.mount !== 'loot') { G.gh.visible = true; G.gh.position.set(g.rx(c.x), g.fy(c.x) + (D.mount === 'wall' ? MH[G.pick] || 2.2 : .03), c.z); G.gh.rotation.y = c.r; } marcaDe(D.mount === 'wall' ? null : c);
  const k = [c.x.toFixed(1), c.z.toFixed(1), c.r.toFixed(2), c.bad].join(); if (k !== G.gk) { G.gk = k; G.gd = { t: G.pick, lv: G.mov ? nivel(G.mov) : G.save.lic?.[G.pick] || 1, ...c }; mostrarCobertura(); }
}
export function apoyar(e) {
  fantasma(e); if (!G.at || G.at.bad) { A.no(); toast(G.mov ? 'Ahí no entra. Probá en otro lugar o tocá Esc' : 'Ahí no se puede poner', 1); return false; } const { bad, ...o } = G.at;
  if (G.mov) { const d = G.mov; cambio('mover ' + DEV[d.t].n.toLowerCase(), () => { for (const k of ['op', 'loot', 'nx', 'nz', 'wr']) delete d[k]; Object.assign(d, o); }); soltar(); A.play('metal', .4); refrescar(); elegir([d.uid]); ficha(d.t, d); } else comprar(G.pick, o); return true;
}

// ---------- elegir equipos
export function equipoEn(e, max = 34) { let b = max, k = null; for (const w of G.V.dv.values()) { const d = w.d, D = DEV[d.t]; if (D.mount === 'perimeter' || !w.obj.visible && !['perro', 'gansos'].includes(d.t)) continue; const p = w.obj.position, [x, y, ok] = enPantalla(p.x, D.mount === 'opening' && d.t !== 'cam_timbre' ? p.y + 1.3 : p.y, p.z), h = Math.hypot(x - e.clientX, y - e.clientY); if (ok && h < b) { b = h; k = d; } } return k; }
export function enRecuadro(x0, y0, x1, y1, t) { const o = []; for (const w of G.V.dv.values()) { const d = w.d, D = DEV[d.t]; if (fijo(d.t) || t && d.t !== t || !w.obj.visible && !['perro', 'gansos'].includes(d.t)) continue; const p = w.obj.position, [x, y, ok] = enPantalla(p.x, D.mount === 'opening' && d.t !== 'cam_timbre' ? p.y + 1.3 : p.y, p.z); if (ok && x >= x0 && x <= x1 && y >= y0 && y <= y1) o.push(d.uid); } return o; }
export function tocar(e) {
  const d = equipoEn(e), mas = e.ctrlKey || e.metaKey; if (!d) { if (!mas && !e.shiftKey) cancelar(); return; } A.tick();
  if (mas) { const s = new Set(G.elegidos); if (!s.delete(d.uid)) s.add(d.uid); elegir([...s]); }
  else if (e.shiftKey && G.sel) { const a = G.V.dv, v = u => [...a.values()].find(w => w.d.uid === u)?.obj.position, p = v(G.sel.uid), q = v(d.uid); let l = [d.uid]; if (p && q && G.sel.t === d.t) { const [x0, y0] = enPantalla(p.x, p.y, p.z), [x1, y1] = enPantalla(q.x, q.y, q.z); l = enRecuadro(Math.min(x0, x1) - 12, Math.min(y0, y1) - 12, Math.max(x0, x1) + 12, Math.max(y0, y1) + 12, d.t); l.push(d.uid); } const s = G.sel; elegir([...new Set([...G.elegidos, ...l])]); G.sel = s; }
  else elegir([d.uid]);
  if ($('taller').hidden && G.elegidos.size === 1) ficha(G.sel.t, G.sel); else if ($('taller').hidden) cerrarFicha();
}
export function elegir(uids) { G.elegidos = new Set(uids); G.sel = uids.length ? G.save.devices.find(d => d.uid === uids.at(-1)) || null : null; pintarSeleccion(); mostrarCobertura(); if (!$('taller').hidden) pintarTaller(); }
function pintarSeleccion() { barraSeleccion(); pintarMarcas(); }
// Aros sobre lo elegido (amarillo) y sobre lo compatible con la mejora que se está mirando (celeste)
let aros = null;
export function pintarMarcas() {
  const V = G.V; if (!V) return; if (aros?.parent !== V.G) { aros = new T.Group(); aros.renderOrder = 9; V.G.add(aros); aros.ga = new T.TorusGeometry(.24, .028, 8, 28); aros.m = [0, 1].map(i => new T.MeshBasicMaterial({ color: i ? '#8fd0ff' : '#ffd21a', depthTest: false, transparent: true, opacity: i ? .75 : 1 })); }
  aros.clear(); const comp = new Set(G.compatibles || []); if (G.ph !== 'plan') return;
  for (const w of V.dv.values()) { const e = G.elegidos.has(w.d.uid); if (!e && !comp.has(w.d.uid) || DEV[w.d.t].mount === 'perimeter') continue; const m = new T.Mesh(aros.ga, aros.m[e ? 0 : 1]), p = w.obj.position; m.position.set(p.x, p.y + (DEV[w.d.t].mount === 'opening' && w.d.t !== 'cam_timbre' ? 1.3 : DEV[w.d.t].mount === 'ground' ? .25 : 0), p.z); m.scale.setScalar(e ? 1.25 : 1); m.userData.gira = 1; aros.add(m); }
}
export function animarMarcas() { if (aros) for (const m of aros.children) m.quaternion.copy(G.S.cam.quaternion); }
export async function localizar(d) {
  const g = G.grid; if (d.x == null && d.op == null) { toast('Trabaja para toda la casa: no tiene un lugar fijo en el plano'); return; } const w = [...G.V.dv.values()].find(v => v.d.uid === d.uid); if (!w) return; const up = d.x != null && g.up(d.x), D = DEV[d.t]; piso(D.on === 'sky' ? 2 : up ? 1 : g.off || D.where !== 'out' ? 0 : 2);
  const p = w.obj.position.clone(), a = d.wr ?? (d.nx || d.nz ? Math.atan2(d.nx, d.nz) : .5), dentro = d.x != null && g.roomAt(d.x + Math.sin(a) * .4, d.z + Math.cos(a) * .4) >= 0; fly(new T.Vector3(p.x + Math.sin(a) * (dentro ? 3.4 : 6), p.y + (dentro ? 6.5 : 3.6), p.z + Math.cos(a) * (dentro ? 3.4 : 6)), new T.Vector3(p.x, p.y * .6 + .3, p.z), .8); G.elegidos.add(d.uid); G.sel = d; pintarSeleccion();
}

// ---------- capas: cobertura, puntos ciegos y accesos flojos
let capa = null, firma = '', marcas = [];
export function verCapa(k) { G.capa = G.capa === k ? '' : k; for (const [i, c] of [['vCov', 'cov'], ['vCie', 'cie'], ['vAcc', 'acc']]) { $(i).classList.toggle('on', G.capa === c); $(i).setAttribute('aria-pressed', G.capa === c); } A.tick(); mostrarCobertura(); if (G.capa === 'cie') { const q = ciegos(G.grid, G.save); toast(`Tus equipos vigilan el ${Math.round(q.visto * 100)} % del terreno. En rojo, lo que nadie mira`); } }
export function mostrarCobertura() {
  const V = G.V, it = []; if (!V) return; if (G.ph !== 'plan') { V.showCov([]); quitarCapa(); quitarAccesos(); return; }
  if (G.capa === 'cov') for (const d of G.save.devices) if (!G.elegidos.has(d.uid) && DEV[d.t].range) it.push([d, DEV[d.t].cam ? '#ffd84a' : DEV[d.t].sens ? '#6fd2ff' : '#ff7a5a', .12]);
  for (const d of G.save.devices) if (G.elegidos.has(d.uid) && d !== G.mov) it.push([d, '#f4c400', G.elegidos.size > 1 ? .18 : .28]); if (G.gd && G.pick) it.push([G.gd, G.gok ? '#f4c400' : '#ff3a30', .28]); V.showCov(it);
  if (G.capa === 'cie') pintarCiegos(); else quitarCapa(); if (G.capa === 'acc') pintarAccesos(); else quitarAccesos();
}
function quitarCapa() { if (capa) { capa.parent?.remove(capa); capa.geometry.dispose(); capa.material.dispose(); capa.dispose(); capa = null; } firma = ''; }
function pintarCiegos() {
  const f = G.V.lv + '|' + G.L.id + JSON.stringify(G.save.devices.map(d => [d.t, d.x, d.z, d.r, d.lv])); if (f === firma) return; quitarCapa(); firma = f; const g = G.grid, q = ciegos(g, G.save).celdas.filter(c => { const u = g.up(g.pos(c)[0]); return G.V.lv === 0 ? !u : G.V.lv === 1 ? u || g.room[c] < 0 : g.room[c] < 0; }); if (!q.length) return;
  const b = new T.PlaneGeometry(.44, .44); b.rotateX(-Math.PI / 2); capa = new T.InstancedMesh(b, new T.MeshBasicMaterial({ color: '#ff3b2e', transparent: true, opacity: .3, depthWrite: false }), q.length); const m = new T.Matrix4(); q.forEach((c, i) => { const [x, z] = g.pos(c); capa.setMatrixAt(i, m.makeTranslation(g.rx(x), .085 + g.fy(x), z)); }); capa.frustumCulled = false; capa.renderOrder = 4; G.V.G.add(capa);
}
function quitarAccesos() { for (const m of marcas) m.e.remove(); marcas = []; }
function pintarAccesos() {
  quitarAccesos(); const g = G.grid; for (const a of accesos(g, G.save)) { const e = document.createElement('div'); e.className = 'acceso'; e.dataset.n = a.n; e.innerHTML = ico(a.n === 2 ? 'alerta' : a.n ? 'ojo' : 'candado') + esc(a.n === 2 ? 'Regalada' : a.n ? a.avisa ? 'Avisa, no frena' : 'Frena, no avisa' : 'Bien'); e.title = lugarDe(g, a.o); $('lab').append(e); marcas.push({ e, a }); }
}
export function moverAccesos() { for (const { e, a } of marcas) { const o = a.o, y = o.t === 'sky' ? G.W.ops[o.i].skyY + .3 : o.y0 + (o.t === 'pipe' ? 2.2 : 1.9), [x, q, ok] = enPantalla(o.rx ?? o.x, y, o.z); e.hidden = !ok || !!o.up && G.V.lv < 1; e.style.transform = `translate(${x}px,${q}px) translate(-50%,-50%)`; } }

export function ayuda() {
  if (G.ph !== 'plan') return; if (G.tutor) { consejo(''); return; } let m = ''; const L = G.L, n = G.save.devices.length, off = G.grid.off;
  if (G.pick) { const D = DEV[G.pick]; m = (G.mov ? 'Elegí el lugar nuevo: ' : 'Tocá ') + { wall: D.where === 'in' ? 'una pared de adentro' : D.where === 'out' ? 'una pared de afuera' : 'una pared, de adentro o de afuera', ground: D.where === 'in' ? 'el piso de una habitación' : D.where === 'out' ? (off ? 'el jardín o la terraza' : 'el pasto del jardín') : 'el piso o el jardín', opening: D.on === 'pipe' ? 'un caño de desagüe' : D.on === 'sky' ? 'la claraboya' : D.on === 'door' ? 'una puerta' : D.on === 'window' ? 'una ventana' : 'una puerta, ventana o claraboya', loot: 'el objeto que querés guardar' }[D.mount]; if (!mobile) m += `. ${D.fov < 360 && D.mount === 'wall' ? `Con ${tecla('q')} y ${tecla('e')} apuntás. ` : ''}Esc cancela`; if (off && D.mount !== 'opening') m += mobile ? '. Cambiá de piso con los botones' : `. Con ${tecla('v')} cambiás de piso`; }
  else if (G.elegidos.size < 1 && L.id === 1 && !G.save.max2) m = !n ? 'Colgá una cámara mirando la entrada' : !G.save.devices.some(d => DEV[d.t].sens) && G.save.money >= DEV.magnetico.p ? 'En Sensores, elegí un magnético y tocá la puerta' : n < 4 ? 'Te quedan ' + fmt(G.save.money) + '. Mirá en Accesos qué entrada sigue regalada' : '';
  else if (off && !G.save['p2' + L.id] && !n) m = 'Casa de dos pisos: fijate en los caños y en la terraza';
  consejo(m);
}

// ---------- repaso antes de la noche
export function repaso() {
  return new Promise(listo => {
    // Qué quedó sin cubrir se dice solo en las casas con `flojas` (la de Nati). En las demás lo revisa el jugador.
    const flojas = !!G.L.flojas && !G.daily, r = resumen(G.grid, G.save, G.L, flojas), v = document.createElement('div'), previo = document.activeElement; v.className = 'velo'; v.id = 'repaso'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Repaso antes de la noche');
    v.innerHTML = `<div class="ficha ancha"><h2>Antes de que oscurezca</h2><dl class="resu"><div><dt>Te sobran</dt><dd>${fmt(r.plata)}</dd></div><div><dt>Cámaras</dt><dd>${r.cam}</dd></div><div><dt>Sensores</dt><dd>${r.sen}</dd></div><div><dt>Consumo</dt><dd>${r.w} W</dd></div><div><dt>Si se corta la luz</dt><dd>${horas(r.horas)}</dd></div>${flojas ? `<div><dt>Entradas regaladas</dt><dd>${r.flojos} de ${r.accesos.length}</dd></div>` : ''}</dl><ul class="avisos">${r.avisos.map(a => `<li class="${a.g > 1 ? 'g' : ''}">${ico('alerta')}<span>${esc(a.m)}</span></li>`).join('') || `<li class="ok">${ico('candado')}<span>${flojas ? 'No veo nada suelto. Ahora depende de vos.' : 'Los números están. Si quedó una entrada floja, eso lo sabés vos.'}</span></li>`}</ul>${flojas && r.flojos ? '<p class="soloaca">Las entradas sin cubrir te las marco <b>solo acá, en lo de Nati</b>. En las otras casas no te aviso: lo revisás vos con Cobertura, Puntos ciegos y Accesos.</p>' : ''}<div class="fila"><button class="btn rojo" id="rsGo">${r.avisos.length ? 'Empezar igual' : 'Que venga la noche'}</button><button class="btn sec" id="rsNo">Seguir armando</button>${flojas && r.flojos ? '<button class="btn sec" id="rsVer">Ver las entradas</button>' : ''}</div>${G.tutor ? '' : '<label class="chk"><input type="checkbox" id="rsCh"> No mostrar este repaso (se vuelve a activar en Menú)</label>'}</div>`;
    const fin = x => { if (v.querySelector('#rsCh')?.checked) { OP.res = 0; guardarOpciones(); } removeEventListener('keydown', tec, true); v.remove(); if (!x) previo?.focus?.({ preventScroll: true }); listo(x); }, tec = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fin(false); } else if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation(); };
    v.onclick = e => { const i = e.target.id; if (i === 'rsGo') fin(true); else if (i === 'rsNo' || e.target === v) fin(false); else if (i === 'rsVer') { fin(false); if (G.capa !== 'acc') verCapa('acc'); } }; addEventListener('keydown', tec, true); document.body.append(v); v.querySelector('#rsGo').focus();
  });
}
