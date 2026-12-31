import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, DEV } from '../js/data.js';
import { Grid } from '../js/sim.js';
import { resumen } from '../js/cobertura.js';
import { SimGuiada, nivelGuiado, partidaGuiada, miraEntrada } from '../js/guiada.js';
import { decode } from '../js/save.js';
import { siguiente } from '../js/campania.js';

const casa = LEVELS.find(l => l.id === 1), L = nivelGuiado(casa), puerta = casa.ops[0];
const pared = (t, dx, r = 0) => ({ t, x: puerta.x + dx, z: puerta.z + .12, r, wr: 0 }), en = (t, op) => ({ t, op, x: casa.ops[op].x, z: casa.ops[op].z, r: 0, nx: 0, nz: 1 });
const juega = (extra, actuar = true) => {
  const S = partidaGuiada(casa); extra.forEach((d, i) => S.devices.push({ uid: i + 2, ups: true, ...d }));
  const s = new SimGuiada(L, S), ruta = []; let luces, sir, tel;
  while (!s.over && s.t < 220) {
    s.step(.05); const t = s.th[0]; if (t && !t.ar && s.t < 12) ruta.push(t.path.map(c => s.g.pos(c)).at(-1)?.join());
    if (actuar && t) { if (!luces && s.distancia() < 7.4) luces = s.act('luces'); if (!sir && t.st === 'fuerza') { s.act('sirena'); sir = s.t; } if (sir && !tel && s.t > sir + 1.6) tel = s.act('911'); }
    if (t?.st === 'fuerza') s.abre = t.op.i; s.ev.length = 0;
  }
  return s;
};
test('Cacho entra siempre por la puerta del frente y termina preso, ponga lo que ponga el jugador', () => {
  for (const extra of [[], [pared('cam_wifi', 1.35, -.4)], [en('cerrojo', 0), pared('luz', 1.35), { t: 'perro', x: 0, z: 5, r: 0 }], [en('magnetico', 0), en('magnetico', 1), pared('sirena_ext', 2.5)], [en('traba', 1), en('traba', 3), en('traba', 4)]]) {
    const s = juega(extra); assert.equal(s.abre, 0); assert.equal(s.stat.det, 1); assert.equal(s.result.stolen, 0); assert.ok(s.result.win);
    assert.equal(s.stat.entered, 0, 'lo detienen antes de entrar'); assert.equal(s.stat.atascos, 0);
  }
});
test('la noche guiada termina aunque nadie haga nada', () => { const s = juega([], false); assert.ok(s.over); assert.equal(s.stat.det, 0); });
test('la partida guiada es válida, usa los precios reales y alcanza para los pasos', () => {
  const S = partidaGuiada(casa); assert.ok(decode(JSON.stringify(S))); assert.equal(S.money, casa.budget);
  assert.ok(DEV.cam_wifi.p + 2 * DEV.magnetico.p + DEV.magnetico.up[0][1] <= S.money);
  const g = new Grid(casa); assert.equal(miraEntrada(g, S), null); S.devices.push({ uid: 2, ...pared('cam_wifi', 1.35) });
  assert.ok(miraEntrada(g, S)); assert.equal(miraEntrada(g, S, true), null); S.devices[1].r = -.5; assert.ok(miraEntrada(g, S, true));
});
test('el aviso de entradas sin cubrir es un dato de la casa y solo lo tiene la de Nati', () => {
  assert.deepEqual(LEVELS.filter(l => l.flojas).map(l => l.id), [1]); assert.ok(siguiente(1));
  for (const l of LEVELS) { const g = new Grid(l), S = { devices: [], money: 100 }, dice = f => resumen(g, S, l, f).avisos.some(a => /regalada/.test(a.m)); assert.equal(dice(true), true); assert.equal(dice(false), false); }
});
