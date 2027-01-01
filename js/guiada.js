// La noche guiada de la casa de Nati. Reglas puras: sin 3D ni interfaz.
// Es una partida aparte: nada de lo que pasa acá toca la campaña.
import { Sim } from './sim.js';
import { cubre } from './cobertura.js';
import { DEV } from './data.js';

export const ENTRADA = 0; // la puerta del frente, por donde viene siempre Cacho
export const PRESUPUESTO = 260;
// Lo que cobra la campaña al terminar: lo mínimo que deja la casa 1 jugada sin guía, sin contar los equipos de práctica.
export const PREMIO = 215;

export function nivelGuiado(casa) { return { ...casa, guiada: 1, waves: [['cacho', 2]], eta: 7, ev: [] }; }
export function partidaGuiada(casa) {
  const p = casa.ops[ENTRADA];
  return { lv: casa.id, max: 1, money: PRESUPUESTO, learned: '', protocol: 'manual', max2: 0, adv: { [casa.id]: 1 }, stars: {}, lic: {}, used: {}, nerf: {}, medals: {}, fav: [], recientes: [],
    devices: [{ uid: 1, t: 'sirena_ext', ups: true, x: p.x - .95, z: p.z + .12, r: 0, wr: 0 }] };
}
// Alguna cámara ve el camino que lleva a la puerta. `cerca` exige que vea también la puerta misma.
export function miraEntrada(grid, save, cerca = false) {
  const p = grid.ops[ENTRADA], pasos = cerca ? [.8] : [.8, 1.6, 2.4, 3.2];
  return save.devices.find(d => DEV[d.t].cam && pasos.some(k => cubre(grid, save, d, p.x + p.nx * k, p.z + p.nz * k))) || null;
}
export const sensorPuesto = save => save.devices.find(d => DEV[d.t].sens && d.op != null) || null;

export class SimGuiada extends Sim {
  constructor(L, S) { super(L, { ...S, protocol: 'manual' }, 7); }
  spawn(id) {
    const th = super.spawn(id), z = this.L.lot[1] / 2 + 2.4; // siempre desde el mismo lado de la vereda
    th.x = -(this.L.lot[0] / 2 + 5.4); th.z = z; th.r = Math.PI / 2; th.noise.fill(1); th.patience = 1e9; this.plan(th); return th;
  }
  // El camino no depende de los equipos que puso el jugador: entra por la puerta del frente.
  costs(th) { const [ce, , port] = super.costs(th); return [e => e < 10 ? ce(e) : e === 10 + ENTRADA ? 1 : 500, c => this.g.block[c] ? 60 : 1, port]; }
  // Forzar la puerta le lleva más que al patrullero llegar: el arresto pasa siempre en la entrada.
  opTime(o, th, real) { const t = super.opTime(o, th, real); return real ? Math.max(20, t) : t; }
  burrada() { return false; }
  reconsider() {}
  // No se escapa antes del arresto. Cuando llega la policía se queda duro.
  flee(th, why) { if (why === 'amanecer') return super.flee(th, why); th.fear = Math.min(th.fear, 92); if (this.police?.st === 'aca') { th.fear = 100; this.asusta(th, 40); } }
  distancia() { const t = this.th[0], p = this.g.ops[ENTRADA]; return t && this.live(t) ? Math.hypot(t.x - p.x, t.z - p.z) : 99; }
  step(dt) { super.step(dt); if (this.distancia() < 7.5) this.see(this.th[0], 1.2); }
}
