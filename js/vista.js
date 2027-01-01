// Cámara del jugador y pisos visibles.
import { T } from './kit.js';
import { $, G } from './comun.js';
export function fly(p, t, d = 1.6) { G.fly = { p0: G.S.cam.position.clone(), t0: G.S.ctl.target.clone(), p: p.clone(), t: t.clone(), k: 0, d }; }
export function volando(dt) { const f = G.fly; if (!f) return; f.k = Math.min(1, f.k + dt / f.d); const e = f.k * f.k * (3 - 2 * f.k); G.S.cam.position.lerpVectors(f.p0, f.p, e); G.S.ctl.target.lerpVectors(f.t0, f.t, e); if (f.k >= 1) G.fly = null; }
// Qué piso se ve: 0 planta baja, 1 planta alta, 2 con techo
export function piso(n) { const off = G.grid.off; if (!off && n === 1) n = 0; G.V.lv = n; for (const [i, k] of [['vP0', 0], ['vP1', 1], ['vRoof', 2]]) { $(i).classList.toggle('on', n === k); $(i).setAttribute('aria-pressed', n === k); } $('vP1').hidden = !off; $('vP0').textContent = off ? 'Planta baja' : 'Adentro'; }
// Acomoda la cámara para que se vea el interior del piso elegido, sin perder el ángulo que tenías
export function encuadra(n) { if (G.ph !== 'plan' || !G.grid.off) return; const { S, W, home } = G, t = new T.Vector3(.5, n ? 3.2 : .4, n === 1 ? W.RB.Z0 / 2 + W.RB.Z1 / 2 + 3.4 : 1.6), q = S.cam.position.clone().sub(S.ctl.target), a = Math.atan2(q.x, q.z), D = home.p.distanceTo(home.t) * (n === 1 ? 1.06 : 1.04), e = n === 1 ? 1.02 : n === 2 ? .62 : .8; fly(new T.Vector3(t.x + Math.sin(a) * Math.cos(e) * D, t.y + Math.sin(e) * D, t.z + Math.cos(a) * Math.cos(e) * D), t, .7); }
export const campo = () => innerWidth < innerHeight ? 58 : 42;
export function sigueCam(k) { const c = G.S.cam, f = campo(); if (Math.abs(c.fov - f) > .1) { c.fov += (f - c.fov) * Math.min(1, k); c.updateProjectionMatrix(); } }
