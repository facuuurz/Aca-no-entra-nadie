// Jugadores automáticos. Compran con la plata real, colocan donde el juego lo permite y responden con demora.
import assert from 'node:assert/strict';
import { Sim, Grid } from '../js/sim.js';
import { DEV } from '../js/data.js';
import { mejorar, proxima } from '../js/mejoras.js';

export function preparar(level, save, plan = 'sensores') {
  const grid = new Grid(level), devices = save.devices = [], veda = new Set(level.veda || []);
  const buy = (t, pos = {}) => {
    if (pos.loot != null && devices.some(x => x.loot === pos.loot) || pos.op != null && devices.some(x => x.t === t && x.op === pos.op) || pos.op == null && pos.loot == null && pos.x != null && devices.some(x => x.t === t && Math.hypot(x.x - pos.x, x.z - pos.z) < .5)) return false;
    const d = DEV[t]; if (veda.has(t) || d.u > (level.eq ?? level.id) || d.p > save.money || d.max && devices.filter(x => x.t === t).length >= d.max || t === 'concertina' && level.noConcertina) return false;
    devices.push({ t, uid: devices.length + 1, ups: true, ...(save.lic?.[t] > 1 ? { lv: save.lic[t] } : {}), ...pos }); save.money -= d.p; return true;
  };
  const upgrade = t => { for (const d of devices.filter(d => d.t === t)) if (proxima(d) && proxima(d).precio <= save.money) mejorar(save, [d.uid]); };
  const front = grid.ops.find(o => o.ext && o.nz > 0 && !o.up && o.t === 'door');
  const wall = dx => { const x = front.x + dx; assert.ok(grid.roomAt(x, front.z - .3) >= 0 && grid.roomAt(x, front.z + .3) < 0); return { x, z: front.z + .12, wr: 0, r: 0 }; };
  const abiertas = grid.ops.filter(o => o.ext && ['window', 'door', 'sliding', 'sky'].includes(o.t)), sobre = o => { const r = Math.atan2(o.nx, o.nz); return { op: o.i, x: o.x, z: o.z, nx: o.nx, nz: o.nz, r, wr: r }; };
  const valiosos = level.loot.map((l, loot) => ({ ...l, loot })).sort((a, b) => b.v - a.v), junto = l => { const [x, z] = grid.pos(grid.acceso[l.loot]); return { x, z, r: 0 }; };
  const jardin = (x, z) => { const [a, b] = grid.pos(grid.libreCerca(x, z)); return { x: a, z: b, r: 0 }; };
  const [lw, ld] = level.lot, magneticos = () => { for (const o of abiertas) buy('magnetico', sobre(o)); }, grandes = valiosos.slice(0, 5);
  buy('sirena_ext', wall(-.6)); buy('cam_wifi', wall(0));
  if (plan === 'sensores') {
    magneticos(); for (const l of grandes) buy('bloquecitos', junto(l)); buy('ups'); buy('vecinal'); for (const l of grandes) buy('cumbia', junto(l));
    for (const t of ['central', 'monitoreo', 'espinas', 'cerco', 'g4', 'antijam', 'concertina']) buy(t); buy('luz', wall(.6));
    for (const t of ['magnetico', 'bloquecitos', 'cumbia', 'sirena_ext', 'monitoreo']) upgrade(t); for (const l of grandes) buy('caja', { x: l.x, z: l.z, loot: l.loot, r: 0 }); upgrade('caja');
  } else if (plan === 'trabas') {
    for (const o of abiertas) if (o.t === 'door') buy('cerrojo', sobre(o)); else if (o.t !== 'sky') buy('traba', sobre(o)); buy('luz', wall(.6)); magneticos();
    for (const o of abiertas) if (o.t === 'sky') buy('reja_sky', sobre(o)); else if (o.t === 'door') buy('multipunto', sobre(o)) || buy('smart', sobre(o)); else buy('rejas', sobre(o)); for (const o of grid.ops) if (o.t === 'pipe') { buy('puas', sobre(o)); buy('grasa', sobre(o)); }
    for (const t of ['vecinal', 'central', 'monitoreo', 'ups', 'espinas', 'concertina', 'cerco']) buy(t); for (const l of grandes) buy('caja', { x: l.x, z: l.z, loot: l.loot, r: 0 }); for (const t of ['rejas', 'sirena_ext', 'caja', 'cerrojo', 'traba', 'puas']) upgrade(t);
  } else if (plan === 'guardianes') {
    buy('luz', wall(.6)); buy('perro', jardin(front.x + 2, front.z + 2)); magneticos(); for (const t of ['vecinal', 'central', 'ups']) buy(t); buy('gansos', jardin(-lw / 2 + 2, 0)); buy('garita', jardin(lw / 2 - 2, ld / 2 - 2)); buy('perro', jardin(0, -ld / 2 + 2)); buy('altavoz', wall(1)); for (const l of grandes) buy('holograma', junto(l));
    buy('monitoreo'); buy('cerco'); buy('gansos', jardin(lw / 2 - 2, 0)); for (const l of grandes) buy('cumbia', junto(l)); for (const t of ['perro', 'gansos', 'garita', 'altavoz', 'sirena_ext', 'holograma', 'cerco']) upgrade(t); for (const l of grandes) buy('caja', { x: l.x, z: l.z, loot: l.loot, r: 0 });
  } else if (plan === 'mixta') {
    buy('luz', wall(.6)); magneticos(); for (const o of abiertas.slice(0, 5)) if (o.t === 'window' || o.t === 'sliding') buy('traba', sobre(o)); buy('perro', jardin(front.x + 2, front.z + 2)); for (const t of ['vecinal', 'central', 'ups', 'monitoreo', 'poe', 'espinas']) buy(t); buy('sirena_int', { x: level.rooms[0].x + .1, z: level.rooms[0].z + level.rooms[0].d / 2, wr: Math.PI / 2, r: Math.PI / 2 });
    for (const l of grandes) { buy('bloquecitos', junto(l)); buy('cumbia', junto(l)); } for (const l of grandes.slice(0, 3)) buy('caja', { x: l.x, z: l.z, loot: l.loot, r: 0 }); for (const t of ['cerco', 'concertina', 'g4', 'antijam', 'firewall', 'generador']) buy(t); for (const l of grandes) buy('holograma', junto(l)); for (const t of ['sirena_ext', 'cumbia', 'sirena_int', 'bloquecitos', 'perro', 'caja', 'holograma', 'magnetico']) upgrade(t);
  }
  // Lo que sobra va a trabas, vigilancia y mejoras, como haría cualquiera antes de una noche difícil
  for (const l of grandes) buy('caja', { x: l.x, z: l.z, loot: l.loot, r: 0 }) || 0; for (const o of abiertas) if (!devices.some(d => d.op === o.i && DEV[d.t].hard)) buy(o.t === 'sky' ? 'reja_sky' : o.t === 'door' ? 'multipunto' : 'rejas', sobre(o)) || buy(o.t === 'door' ? 'cerrojo' : 'traba', sobre(o));
  buy('garita', jardin(lw / 2 - 2, ld / 2 - 2)); buy('altavoz', wall(1)); for (const l of grandes) buy('holograma', junto(l)); for (const t of ['caja', 'garita', 'sirena_ext', 'cumbia', 'rejas', 'holograma', 'cerco']) upgrade(t);
  assert.ok(save.money >= 0); return save;
}
export const PLANES = ['sensores', 'trabas', 'guardianes', 'mixta'];
// Juega la noche. `demora` son los segundos entre una decisión y la siguiente. 0 = no hace nada.
export function defender(level, save, seed, demora = 1, mira = null) {
  const s = new Sim(level, save, seed); let n = 0;
  while (!s.over) {
    s.step(.05); if (++n > (level.dur + s.pausa + 131) * 20) throw Error(`${level.n}/${seed}: noche sin fin`);
    if (demora && n % (20 * demora) === 0 && s.th.some(t => s.live(t) && t.seen > 0 && !t.flee)) { s.act('911'); s.act('sirena'); s.act('luces'); s.act('voz'); }
    if (mira) mira(s); s.ev.length = 0;
  }
  const queda = s.th.filter(t => s.live(t)); if (queda.length) throw Error(`${level.n}/${seed}: quedó alguien suelto ` + queda.map(t => [t.n, t.st, t.anim, t.goal?.k, t.x.toFixed(2), t.z.toFixed(2), t.y.toFixed(2), t.pi, t.path.length, t.di, t.espera?.toFixed(1), t.prog?.toFixed(1), t.need?.toFixed(1), t.stun, t.stk].join('/')).join(' ')); return s;
}
