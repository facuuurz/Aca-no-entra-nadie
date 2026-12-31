// Lo que la instalación ve y lo que no. Reglas puras sobre la grilla: sin 3D ni interfaz.
import { DEV, THIEF } from './data.js';
import { BASE, hardness, reach } from './sim.js';
import { nivel } from './mejoras.js';
import { consumo, autonomia } from './fichas.js';

export function cubre(g, save, d, x, z) {
  const D = DEV[d.t]; if (d.x == null || !D.range && !D.line) return false;
  if (D.line) { const l = nivel(d) === 3 ? 6 : 4, c = Math.cos(d.r), s = Math.sin(d.r); return Math.abs((x - d.x) * c - (z - d.z) * s) < l && Math.abs((x - d.x) * s + (z - d.z) * c) < .5; }
  const dx = x - d.x, dz = z - d.z, h = Math.hypot(dx, dz); if (h > reach(save, d.t, nivel(d))) return false; if (D.area) return true;
  const p = D.mount !== 'ground' ? .3 : 0; if (D.fov < 360 && !D.ptz && h > .6) { const a = Math.atan2(dx, dz) - d.r; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > D.fov * Math.PI / 360) return false; }
  return !!D.xray || g.los(d.x + Math.sin(d.wr ?? d.r) * p, d.z + Math.cos(d.wr ?? d.r) * p, x, z);
}
export const vigila = t => !!(DEV[t].cam || DEV[t].sens) && !!(DEV[t].range || DEV[t].line);

// Celdas de la casa y del terreno que ningún equipo mira
export function ciegos(g, save) {
  const ojos = save.devices.filter(d => vigila(d.t)), out = []; let total = 0;
  for (let c = 0; c < g.room.length; c++) { const [x, z] = g.pos(c); if (g.room[c] < 0 && !(g.up(x) ? g.ter[c] : g.inLot(x, z))) continue; total++; if (!ojos.some(d => cubre(g, save, d, x, z))) out.push(c); }
  return { celdas: out, total, visto: total ? 1 - out.length / total : 0 };
}
// Cada entrada posible: cuánto tardan en abrirla y si alguien avisa. n: 2 regalada, 1 a medias, 0 bien
export function accesos(g, save) {
  const ojos = save.devices.filter(d => vigila(d.t));
  return g.ops.filter(o => o.ext && !['arch', 'stair'].includes(o.t)).map(o => {
    const puestos = save.devices.filter(d => d.op === o.i); let t = BASE[o.sty || o.t] ?? 8; for (const d of puestos) if (DEV[d.t].hard) t += hardness(save, d.t, nivel(d));
    const px = o.t === 'sky' ? g.pos(o.outc) : [o.x + o.nx * .8, o.z + o.nz * .8], dentro = o.t === 'sky' ? g.pos(o.inc) : [o.x - o.nx * .8, o.z - o.nz * .8];
    const avisa = puestos.some(d => DEV[d.t].sens || DEV[d.t].cam) || ojos.some(d => cubre(g, save, d, ...px) || cubre(g, save, d, ...dentro)), frena = o.t === 'pipe' ? puestos.length > 0 : t >= 9;
    return { o, t, avisa, frena, n: avisa && frena ? 0 : avisa || frena ? 1 : 2 };
  });
}
export const NOMBRE = { door: 'Puerta', window: 'Ventana', sliding: 'Ventanal', sky: 'Claraboya', pipe: 'Caño' };
export function lugarDe(g, o) {
  if (o.t === 'pipe') return 'Caño ' + (o.nz > 0 ? 'del frente' : o.nz < 0 ? 'del fondo' : 'del costado');
  const h = o.o === 'h', r = Math.max(g.roomAt(o.x + (h ? 0 : .5), o.z + (h ? .5 : 0)), g.roomAt(o.x - (h ? 0 : .5), o.z - (h ? .5 : 0))); return (NOMBRE[o.t] || 'Paso') + (r >= 0 ? ' de ' + g.L.rooms[r].n.toLowerCase() : '');
}
export function dondeEsta(g, d) {
  if (d.op != null) return lugarDe(g, g.ops[d.op]); if (d.loot != null) return 'Guarda: ' + g.L.loot[d.loot]?.n; if (d.x == null) return 'Toda la casa';
  let r = g.roomAt(d.x, d.z); if (r < 0 && d.wr != null) r = -1; if (r >= 0) return g.L.rooms[r].n; if (g.up(d.x)) return 'Terraza';
  const abajo = g.L.rooms.filter(q => !q.up), f = Math.max(...abajo.map(q => q.z + q.d)), b = Math.min(...abajo.map(q => q.z)); return d.z > f - .05 ? 'Frente' : d.z < b + .05 ? 'Fondo' : d.x < 0 ? 'Costado izquierdo' : 'Costado derecho';
}
// Parte previo a la noche. Los avisos ordenan de grave a leve y nunca impiden empezar.
export function resumen(g, save, L, flojas = true) {
  const hay = t => save.devices.some(d => d.t === t), cu = f => save.devices.filter(d => f(DEV[d.t])).length, ev = k => L.ev.some(e => e[0] === k), viene = p => L.waves.some(w => THIEF[w[0]].perk.includes(p)), av = [];
  const cam = cu(D => D.cam), sen = cu(D => D.sens), h = autonomia(save), ac = accesos(g, save), mal = ac.filter(a => a.n === 2), wifi = save.devices.some(d => DEV[d.t].net === 'wifi');
  const mete = (gr, m) => av.push({ g: gr, m });
  if (!save.devices.length) mete(2, 'No instalaste nada. Van a entrar como por su casa.');
  else { if (!cam && !sen) mete(2, 'Sin cámaras ni sensores no te vas a enterar de que entraron.'); else if (!cam) mete(1, 'Sin cámaras no juntás pruebas: cada detenido paga menos.'); }
  if (flojas && mal.length) mete(2, (mal.length === 1 ? 'Una entrada quedó regalada: ' : mal.length + ' entradas quedaron regaladas: ') + mal.slice(0, 3).map(a => lugarDe(g, a.o).toLowerCase()).join(', ') + (mal.length > 3 ? ' y más' : '') + '.');
  if (ev('apagon') && !hay('ups') && !hay('generador') && !hay('solar')) mete(2, 'Hoy se corta la luz y no tenés UPS ni generador.');
  if (viene('cortaluz') && !hay('gabinete') && !hay('solar')) mete(1, 'Viene uno que corta la luz y el medidor está sin gabinete.');
  if (viene('hackea') && wifi && !hay('poe') && !hay('firewall')) mete(1, 'Viene una hacker y tus equipos WiFi no tienen protección.');
  if (ev('internet') && hay('central') && !hay('g4')) mete(1, 'Se cae internet: sin respaldo 4G la central no puede llamar.');
  if (ev('tormenta') && save.devices.some(d => ['grava', 'pir_ext', 'barrera'].includes(d.t) && nivel(d) === 1)) mete(1, 'La tormenta confunde a la grava y a los sensores exteriores sin mejorar.');
  if (save.protocol === 'voz' && !hay('altavoz') || save.protocol === 'sirena' && !hay('sirena_ext') && !hay('sirena_int')) mete(1, 'Tu protocolo automático necesita un equipo que no pusiste.');
  return { plata: save.money, cam, sen, alarmas: cu(D => D.siren || D.cat === 'espantar'), w: consumo(save), horas: h, accesos: ac, flojos: mal.length, avisos: av.sort((a, b) => b.g - a.g) };
}
