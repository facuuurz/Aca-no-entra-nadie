// Patrullero, persecución y arresto por fases. Nadie desaparece: cada detenido camina hasta el auto.
import { cuerpo, andar, parar, mirar, mover, tramo, falta, PASO, ang } from './cuerpo.js';
import { INF, FH } from './rejilla.js';
const T_RINDE = .95, T_ESPOSA = 1.9, T_SUBE = 1.3, ATRAS = .52;
export const PUERTA = [.55, -.95];
export const policia = {
  // Convierte al ladrón en detenido. Se cuenta una sola vez, pase lo que pase después.
  arrest(th, who = 'La policía', c = -1) {
    if (!this.live(th)) return false; this.soltar(th); th.st = 'detenido'; th.end = 'detenido'; th.flee = ''; th.fall = th.stun = th.dance = 0; th.pt = null; th.aire = 0; th.y = 0; th.ar = { ph: 'rinde', k: 0, c, es: 0 }; if (this.cut === th) this.cut = null;
    this.stat.det++; const nv = this.count('nvr') ? (this.lv('nvr') === 3 ? 2 : 1.5) : 1, pr = th.ev >= .5, b = Math.round((44 + 7 * this.dif) * (pr ? nv * 1.4 : 1) + 6 * th.hist.length + (th.tier === 3 ? 15 : 0)); this.stat.pay += b; this.bubble(th, th.T.ex, 7); this.say('arrest', who + ' detuvo a ' + th.n, { th, b, proof: pr }); return true;
  },
  // El cuerpo del detenido
  preso(th, dt) {
    const A = th.ar, g = this.g; if (!A) { th.ar = { ph: 'rodillas', k: 1, c: -1, es: 0 }; return; } if (A.ph === 'auto') { th.v = 0; return; } th.lk = null;
    if (A.ph === 'rinde') { A.k = Math.min(1, A.k + dt / T_RINDE); if (A.r != null) mirar(th, A.r, dt, 5); parar(th, PASO.corre, dt); mover(g, th, dt, { q: 'th' }); th.anim = 'rinde'; if (A.k >= 1 && A.c < 0 && !A.gu) A.ph = 'rodillas'; return; }
    if (A.ph === 'rodillas') { A.k = Math.min(1, A.k + dt / .8); parar(th, PASO.camina, dt); mover(g, th, dt, { q: 'th' }); th.anim = A.es ? 'atado' : 'rinde'; return; }
    if (A.ph === 'esposa') { if (A.r != null) mirar(th, A.r, dt, 4); parar(th, PASO.camina, dt); mover(g, th, dt, { q: 'th' }); th.anim = 'esposado'; return; }
    if (A.ph === 'sube') { const C = this.police?.car; A.k = Math.min(1, A.k + dt / T_SUBE); if (C) { const k = A.k * A.k * (3 - 2 * A.k); th.x = A.x + (C.x + PUERTA[0] - A.x) * k; th.z = A.z + (C.z - .3 - A.z) * k; mirar(th, 0, dt, 4); } th.anim = 'subeAuto'; th.v = 0; if (A.k >= 1) { A.ph = 'auto'; this.say('cargado', '', { th }); } }
  },
  // Orientación en la que al policía le entra el cuerpo atrás
  giro(th, c) { const g = this.g, r0 = Math.atan2(th.x - c.x, th.z - c.z); for (const a of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) { const r = ang(r0 + a), x = th.x - Math.sin(r) * ATRAS, z = th.z - Math.cos(r) * ATRAS, k = g.cell(x, z); if (k >= 0 && g.recta(th.x, th.z, x, z, .1) && !g.block[k] && !this.cu?.some(b => b.e !== th && b.e !== c && b.m >= 6 && Math.hypot(b.x + b.ox - x, b.z - z) < .5)) return r; } return r0; },
  // El policía (o Rubén) hace la detención. Devuelve true cuando terminó de esposar.
  esposar(c, th, dt) {
    const A = th.ar; A.r ??= this.giro(th, c); const x = th.x - Math.sin(A.r) * ATRAS, z = th.z - Math.cos(A.r) * ATRAS, d = Math.hypot(x - c.x, z - c.z);
    // Si no llega a ponérsele atrás, lo hace girar a él
    if (A.ph !== 'esposa' && A.k >= 1 && (A.tr = (A.tr || 0) + dt) > 2) { A.tr = 0; A.r = this.giro(th, c); }
    if (A.ph !== 'esposa') { c.an = d > .15 && A.k > .45 ? 'camina' : 'alto'; if (A.k > .45) { const v = Math.min(1.5, d / dt), [ex, ez] = this.esquivo(c, x, z), D = Math.hypot(ex - c.x, ez - c.z), k = D > 1e-4 ? Math.min(1, v * dt / D) : 0; c.x += (ex - c.x) * k; c.z += (ez - c.z) * k; c.v = v; } mirar(c, Math.atan2(th.x - c.x, th.z - c.z), dt); if (A.k >= 1 && d < .06 && Math.abs(ang(th.r - A.r)) < .15) { A.ph = 'esposa'; A.k = 0; this.say('esposas', '', { th }); } return false; }
    c.x = x; c.z = z; c.v = 0; c.sv = 0; mirar(c, A.r, dt); c.an = 'esposa'; A.k = Math.min(1, A.k + dt / T_ESPOSA); if (A.k < 1) return false; A.es = 1; return true;
  },
  // Salto de un murete: cae a 40 cm del otro lado, sin frenar
  brinco(c, pc, k) { const g = this.g, [ax, az] = g.pos(pc), [bx, bz] = g.pos(k); return { k: 0, bajo: 1, x0: c.x, z0: c.z, x1: bx + (bx - ax) * .6, z1: bz + (bz - az) * .6, r: Math.atan2(bx - ax, bz - az) }; },
  // Por dónde puede pasar un policía: abre puertas y portón, no trepa medianeras ni rompe ventanas. El murete del frente lo salta, salvo que lleve a un detenido.
  floodPoli(a, stop, preso) { const g = this.g, es = this.estorbo(), ga = this.garitas(); return g.flood(a, e => e === -3 ? .5 : e === -4 && !preso && !g.cerrado ? .8 : e < 0 ? INF : g.ops[e - 10].t === 'window' ? (g.ops[e - 10].open && !preso ? 3 : INF) : g.ops[e - 10].open ? 0 : g.ops[e - 10].t === 'door' ? 1 : 4, k => (g.block[k] ? 60 : 1) + (es.get(k) || 0) + (ga.get(k) || 0), g.off && !preso ? (p, u) => p.k === 'pipe' ? 9 : INF : null, stop); },
  // Avanza por su recorrido abriendo lo que haga falta. Devuelve la distancia que falta.
  guiar(c, v, P, dt, tapa) {
    const g = this.g; if (c.pt) { const pk0 = c.pk; c.pk += dt / (c.pt.k === 'stair' ? 3.4 / Math.max(1.2, v) : c.pu ? 4.2 : 1.6); if (c.pt.k === 'stair') { const q = g.trav(c.pt, Math.min(1, c.pk), c.pu); if (this.pegado(c, q[0], q[1], q[2], c.pu)) { c.pk = pk0; c.v = 0; c.an = 'quieto'; return 9; } } const k = Math.min(1, c.pk), q = g.trav(c.pt, k, c.pu), a = g.trav(c.pt, 0, c.pu), [ex, ez] = g.pos(c.pu ? c.pt.b : c.pt.a), b = g.trav(c.pt, 1, c.pu), i = Math.max(0, 1 - k * 5), f = Math.max(0, (k - .8) * 5), x0 = c.x; c.x = q[0] + (c.fx - a[0]) * i + (ex - b[0]) * f; const z0 = c.z; c.z = q[1] + (c.fz - a[1]) * i + (ez - b[1]) * f; c.y = q[2]; mirar(c, q[3], dt, 9); const w = Math.hypot(c.x - x0, c.z - z0) / dt; c.v = w < 9 ? w : c.v; c.an = c.pt.k === 'stair' ? (v > 2.4 ? 'corre' : 'camina') : 'trepa'; if (k >= 1) { c.y = 0; c.x = ex; c.z = ez; c.pt = null; c.pi++; } return 9; }
    if (c.salt) { c.salt.k += dt / (c.salt.bajo ? .6 : .95); const S = c.salt, k = Math.min(1, S.k), m = k * k * (3 - 2 * k); c.x = S.x0 + (S.x1 - S.x0) * m; c.z = S.z0 + (S.z1 - S.z0) * m; c.y = Math.sin(Math.PI * k) ** .8 * (S.bajo ? .5 : .78); c.an = 'salta'; mirar(c, S.r, dt); if (k >= 1) { c.y = 0; c.salt = null; c.pi++; } return 9; }
    if (c.abre > 0) { c.abre -= dt; c.an = 'abre'; parar(c, PASO.corre, dt); mover(g, c, dt, { q: 'th' }); if (c.abre <= 0) { if (c.puerta === 'porton') { g.abierto = true; this.say('porton', 'La policía abrió el portón'); } else { c.puerta.open = true; this.say('abren', '', { o: c.puerta }); } this.ver++; } return 9; }
    const n = c.path.length; if (c.pi >= n) return 0; let h = Math.max(1, c.pi); while (h < n) { const s = this.especial(c.path[h - 1], c.path[h]); if (s) break; h++; }
    let tx, tz, fin; if (h === c.pi) { const pc = c.path[h - 1], k = c.path[h]; [tx, tz] = g.pos(pc); fin = Math.hypot(tx - c.x, tz - c.z);
      if (fin < .22) { const s = this.especial(pc, k), e = this.borde(pc, k), pt = g.port(pc, k); if ((pt || s === 'salta' || e === -4 && !g.cerrado) && this.hayFila(c, ...g.pos(k), pt, pt?.a === pc ? 1 : 0)) { this.espera(c, dt); c.an = 'quieto'; return 9; } c.sv *= .4; if (pt) { c.pt = pt; c.pu = pt.a === pc ? 1 : 0; c.pk = 0; c.fx = c.x; c.fz = c.z; } else if (s === 'op') { c.abre = .45; c.puerta = g.ops[e - 10]; } else if (s === 'salta') { const [x1, z1] = g.pos(k); c.salt = { k: 0, x0: c.x, z0: c.z, x1, z1, r: Math.atan2(x1 - tx, z1 - tz) }; } else if (e === -4 && !g.cerrado) c.salt = this.brinco(c, pc, k); else if (e === -3) { c.abre = .5; c.puerta = 'porton'; } else c.path = []; return 9; } }
    else { const j = tramo(g, c, c.path, c.pi, h - 1); c.pi = j; [tx, tz] = g.pos(c.path[j]); fin = falta(g, c, c.path, j, h - 1); if (Math.hypot(tx - c.x, tz - c.z) < (this.tapado(tx, tz, c) ? .9 : j < h - 1 ? .4 : .16)) c.pi = j + 1; }
    andar(c, ...this.esquivo(c, tx, tz, c.T), v * (c.blando > 0 ? .1 : this.freno(c, c.T)), h === n && c.sigue ? 1e9 : fin, P, dt); const m = Math.min(mover(g, c, dt, { q: 'th', tapa, libre: c.suelto > 0 }), c.neto ?? 1); if (c.suelto > 0) c.suelto -= dt; if (m < dt * .1 && fin > .3) { c.trab = (c.trab || 0) + dt; if (c.trab > .8 && this.t > (c.ced || 0)) { c.ced = this.t + .9; if (this.ceder(c)) { c.trab = .3; c.rp = 0; } } if (c.trab > 1.6) { c.suelto = .6; c.trab = .5; c.rp = 0; this.stat.atascos++; } } else c.trab = 0;
    c.an = c.v > 2.3 ? 'corre' : c.v > .15 ? 'camina' : 'quieto'; return fin;
  },
  ruta(c, x, z, preso) { const g = this.g, a = g.cell(c.x, c.z), t = g.libreCerca(x, z); if (a < 0 || t < 0) { c.path = []; return false; } this.floodPoli(a, t, preso); if (!(g.dist[t] < INF)) { c.path = []; return false; } c.path = g.path(t); c.pi = 1; return true; },
  cops(dt) {
    if (this.pcd > 0) this.pcd -= dt; const P = this.police, g = this.g; const pend = this.th.filter(t => t.st === 'detenido' && t.ar?.ph !== 'auto');
    // Los que retuvo Rubén no quedan ahí: al final de la noche pasa un móvil a buscarlos.
    if (!P) { if (pend.length && this.wi >= this.L.waves.length && !this.th.some(t => this.live(t))) { this.police = { st: 'viene', eta: 3.2, e0: 3.2, cops: [], auto: 1, retiro: 1, car: { x: 60, z: this.L.lot[1] / 2 + 5.2, k: 0 } }; this.say('retiro', 'Un móvil pasa a buscar a los detenidos'); } return; }
    P.car ||= { x: 60, z: this.L.lot[1] / 2 + 5.2, k: 0 }; const C = P.car;
    if (P.st === 'viene') {
      P.eta -= dt; const k = Math.max(0, P.eta) / 2.8; C.x = 38 * k * k; C.k = 1 - Math.min(1, k);
      if (P.eta < 3 && !P.wrn && !P.retiro) { P.wrn = 1; this.say('sirens', 'Se escucha el patrullero'); for (const t of this.th) if (this.live(t) && !t.flee && this.near(t) && t.perk.length && this.rnd() < .25 + .07 * this.dif) { t.fear = 100; this.flee(t, 'policía'); } }
      if (P.eta <= 0) { P.st = 'aca'; P.t = P.tc = P.got = 0; C.x = 0; C.k = 1; P.cops = [-.35, .55].map((dx, i) => cuerpo({ i, f: 'baja', k: -.18 * i, x: dx, z: C.z - .35, x0: dx, y: 0, r: Math.PI, path: [], pi: 1, rp: 0, an: 'bajaAuto', vis: 1 })); P.any = P.retiro || this.th.some(t => this.live(t) && this.near(t)); this.say('cops', P.retiro ? 'Llegó el móvil' : 'Llegó el patrullero'); if (!P.retiro) for (const t of this.th) if (this.live(t) && !t.flee && this.near(t)) { t.fear = 100; this.flee(t, 'policía'); } }
      return;
    }
    if (P.st === 'seva') { P.tv = (P.tv || 0) + dt; C.x = -2.4 * P.tv * P.tv; C.k = Math.max(0, 1 - P.tv / 3.6); if (P.tv > 3.6) { this.police = null; this.pcd = 6 + this.dif * 9 + (P.falsa ? 12 : 0); this.say('copsgo', ''); } return; }
    P.t += dt; const tope = g.off ? 36 : 26, quedan = this.th.filter(t => this.live(t) && this.near(t)), caza = !P.retiro && quedan.length && P.tc < tope && (P.tc < 14 || quedan.some(t => t.known)); if (caza || P.tc < 1) P.tc += dt;
    const ya = this.wi >= this.L.waves.length && !this.th.some(t => this.live(t)), irse = !caza && !pend.length && (P.tc >= tope || P.t > (P.any || P.got ? 14 : 5) || ya || P.retiro);
    for (const c of P.cops) this.poli(c, P, dt, caza, pend, irse);
    if (P.cops.every(c => c.f === 'adentro')) {
      if (!P.any && !P.got && !(P.auto && this.count('monitoreo'))) { P.falsa = 1; this.stat.false911++; this.eta *= 1.25; this.stat.pay -= 30; this.say('false', 'Falsa alarma: multa de $30 y la próxima tardan más', { bad: 1 }); } P.st = 'seva';
    }
    // Último recurso para que ninguna noche quede colgada. Las pruebas exigen que no se use.
    if (P.t > 400) { for (const t of pend) { t.ar.ph = 'auto'; this.stat.atascos += 100; } for (const c of P.cops) c.f = 'adentro'; }
  },
  poli(c, P, dt, caza, pend, irse) {
    const g = this.g, C = P.car; if (c.f === 'adentro') return; if (c.sayT > 0 && (c.sayT -= dt) <= 0) c.say = '';
    if (c.f === 'baja') { c.k += dt / .95; const k = Math.max(0, Math.min(1, c.k)); c.z = C.z - .35 - .75 * k * k * (3 - 2 * k); c.an = 'bajaAuto'; c.v = 0; if (c.k >= 1) c.f = 'libre'; return; }
    if (c.f === 'sube') { c.k += dt / .95; const k = Math.min(1, c.k); c.z = C.z - 1.1 + .75 * k * k * (3 - 2 * k); c.x += (c.x0 + C.x - c.x) * Math.min(1, dt * 6); mirar(c, 0, dt); c.an = 'subeAuto'; if (k >= 1) { c.f = 'adentro'; c.vis = 0; } return; }
    if (c.stun > 0) { c.stun -= dt; c.an = 'quieto'; parar(c, PASO.corre, dt); mover(g, c, dt, { q: 'th' }); return; }
    const tapa = b => b === -3 ? g.tapa(-3) : g.tapa(b);
    if (c.ar) {
      const th = c.ar, A = th.ar; if ((c.salt || c.pt) && ['rinde', 'rodillas'].includes(A.ph)) { this.guiar(c, 3, PASO.corre, dt, tapa); return; } // primero termina el salto
      if (A.ph === 'rodillas' || A.ph === 'rinde' && !A.r && Math.hypot(th.x - c.x, th.z - c.z) > 1.3) { // acercarse al que ya se entregó
        if (caza && A.ph === 'rodillas' && A.es) { A.c = -1; c.ar = null; return; } const d = Math.hypot(th.x - c.x, th.z - c.z);
        if (d < 1.15 && !c.salt && g.up(th.x) === g.up(c.x) && g.recta(c.x, c.z, th.x, th.z, 0)) { if (A.es) { A.ph = 'escolta'; c.path = []; c.tr = []; c.rp = 0; } else { A.ph = 'rinde'; A.k = .5; A.r = null; } return; }
        if ((c.rp -= dt) <= 0) { c.rp = 1; if (!c.pt && !c.salt) this.ruta(c, th.x, th.z); } this.guiar(c, 3, PASO.corre, dt, tapa); if (!c.path.length) { c.an = 'quieto'; if (d < 2) { c.x += (th.x - c.x) * dt; c.z += (th.z - c.z) * dt; } } return;
      }
      if (A.ph === 'rinde' || A.ph === 'esposa') { if (this.esposar(c, th, dt)) { if (caza && this.objetivo(c, P)) { A.ph = 'rodillas'; A.k = 0; A.c = -1; c.ar = null; c.rp = 0; } else { A.ph = 'escolta'; A.k = 0; c.tr = []; th.rp = 0; } } return; }
      if (A.ph === 'escolta') { this.escoltar(c, th, P, dt); return; }
      if (A.ph === 'sube') { c.an = 'escolta'; c.v = 0; const x = C.x + PUERTA[0] + .1, z = C.z + PUERTA[1] - .45; c.x += (x - c.x) * Math.min(1, dt * 4); c.z += (z - c.z) * Math.min(1, dt * 4); mirar(c, 0, dt); return; }
      c.ar = null; c.rp = 0;
    }
    if (caza) {
      const T = this.objetivo(c, P); c.T = T;
      if (T) {
        const d = Math.hypot(T.x - c.x, T.z - c.z), junto = g.up(T.x) === g.up(c.x) && !c.y && !c.salt && !c.pt && !T.y && !T.aire && !['sube', 'trepa', 'salta'].includes(T.st);
        // Algunos se entregan al ver que no hay salida
        if (junto && d < 3.2 && !T.ent && g.los(c.x, c.z, T.x, T.z, false)) { T.ent = 1; if (this.rnd() < [0, .5, .22, .1][T.tier] + (T.fall > 0 ? .4 : 0)) { this.arrest(T, 'La policía', c.i); P.got++; c.ar = T; this.decir(c, '¡Quieto ahí!'); return; } }
        if (junto && d < 1.02 && g.los(c.x, c.z, T.x, T.z, false)) {
          if (T.tier > 1 && !T.zafo && T.fear < 101 && this.rnd() < .2) { T.zafo = 1; c.stun = .8; T.stun = 0; this.bubble(T, T.tier === 3 ? 'Sin orden no me toca' : '¡Soltame la campera!'); this.say('zafa', T.n + ' se zafó de la policía', { th: T, bad: 1 }); return; }
          this.arrest(T, 'La policía', c.i); P.got++; c.ar = T; this.decir(c, ['¡Policía! Manos arriba', '¡Alto, no te muevas!', 'Se terminó la noche, campeón'][T.i % 3]); return;
        }
        if ((c.rp -= dt) <= 0 && !c.pt && !c.salt && !(c.abre > 0)) { c.rp = .45; let x = T.x, z = T.z; if (T.path?.length && T.pi < T.path.length && d > 2) { const k = T.path[Math.min(T.path.length - 1, T.pi + Math.min(8, Math.round(d * .7)))]; [x, z] = g.pos(k); } c.sigue = 1; if (!this.ruta(c, x, z) && !this.ruta(c, T.x, T.z)) c.path = []; }
        if (junto && d < 1.6 && !c.pt && !c.salt && g.recta(c.x, c.z, T.x, T.z, .15)) { andar(c, T.x, T.z, 3.9, 1e9, PASO.corre, dt); mover(g, c, dt, { q: 'th', tapa }); c.an = 'corre'; return; }
        if (c.path.length) this.guiar(c, 3.95 - .05 * this.dif, PASO.corre, dt, tapa); else { c.an = 'quieto'; parar(c, PASO.corre, dt); mover(g, c, dt, { q: 'th' }); mirar(c, Math.atan2(T.x - c.x, T.z - c.z), dt); } return;
      }
    }
    c.sigue = 0; const D = pend.filter(t => t.ar.c < 0 && !t.ar.gu && (t.ar.ph === 'rodillas' || t.ar.k >= 1)).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]; if (D) { D.ar.c = c.i; c.ar = D; c.rp = 0; return; }
    if (irse || P.tc > 1) { // volver al auto
      const x = c.x0 + C.x, z = C.z - 1.1, d = Math.hypot(x - c.x, z - c.z); if (irse && d < .3) { c.f = 'sube'; c.k = 0; c.z = Math.min(c.z, z); return; } if (d < 1.4 || !irse && d < 2.2) { if (irse) { andar(c, x, z, 1.7, d, PASO.camina, dt); mover(g, c, dt, { q: 'th', tapa }); c.an = 'camina'; } else { parar(c, PASO.camina, dt); mover(g, c, dt, { q: 'th' }); c.an = 'quieto'; } return; }
      if (((c.rp -= dt) <= 0 || !c.path.length) && !c.pt && !c.salt) { c.rp = 2; this.ruta(c, x, z); } this.guiar(c, 1.9, PASO.camina, dt, tapa); return;
    } c.an = 'quieto'; parar(c, PASO.camina, dt); mover(g, c, dt, { q: 'th' });
  },
  decir(c, m) { c.say = m; c.sayT = 2.4; },
  objetivo(c, P) { let T = null, bd = 1e9; const cerca = this.th.filter(x => this.live(x) && this.near(x)); for (const t of cerca) { if (P.cops.some(o => o !== c && o.T === t && !o.ar) && cerca.length > 1) continue; const h = Math.hypot(this.g.rx(t.x) - this.g.rx(c.x), t.z - c.z) + (this.g.up(t.x) !== this.g.up(c.x) ? 8 : 0) - (t === c.T ? 1 : 0); if (h < bd) { bd = h; T = t; } } return T; },
  // El detenido camina adelante; el policía pisa el mismo recorrido medio metro más atrás.
  escoltar(c, th, P, dt) {
    const g = this.g, C = P.car, x = C.x + PUERTA[0], z = C.z + PUERTA[1], d = Math.hypot(x - th.x, z - th.z); th.salt = null; c.pt = c.salt = null;
    // Si el detenido tiene que volver por donde vino, el policía le libera el paso y se le pone atrás otra vez
    if (th.trab > .5 && !th.pt) { c.tr = []; c.blando = .6; }
    if ((!th.pt && !(th.abre > 0)) && ((th.rp = (th.rp ?? 0) - dt) <= 0 || !th.path.length)) { th.rp = 2.5; if (!this.ruta(th, x, z, true)) { this.floodLibre(th, x, z); } }
    // Un detenido por vez en la puerta: el segundo espera a unos pasos.
    if (d < 2.4 && !th.pt && P.cops.some(o => o !== c && o.ar && (o.ar.ar.ph === 'sube' || o.ar.ar.ph === 'escolta' && Math.hypot(x - o.ar.x, z - o.ar.z) < d))) { parar(th, PASO.preso, dt); mover(g, th, dt, { q: 'th' }); }
    else if (d < 1.1 && !th.pt) { andar(th, x, z, 1.1, d, PASO.preso, dt); mover(g, th, dt, { q: 'th', sinMuebles: 1 }); if (d < .14) { th.ar.ph = 'sube'; th.ar.k = 0; th.ar.x = th.x; th.ar.z = th.z; return; } } else this.guiar(th, c.lejos > .8 ? .35 : 1.35, PASO.preso, dt);
    th.anim = th.abre > 0 ? 'atado' : 'escoltado'; const tr = c.tr ||= [], u = tr.at(-1); const paso = u ? Math.hypot(g.rx(th.x) - g.rx(u[0]), th.z - u[1]) : 0; if (!u || paso > .02) tr.push([th.x, th.z, th.y || 0, (u?.[3] || 0) + paso, th.r]); while (tr.length > 2 && tr.at(-1)[3] - tr[1][3] > .5) tr.shift();
    let q = tr[0]; const L = tr.at(-1)[3] - q[3], r = L < .45 ? th.r : q[4]; let px = q[0], pz = q[1]; if (L < .45) { px = th.x - Math.sin(th.r) * .5; pz = th.z - Math.cos(th.r) * .5; }
    px += -Math.cos(r) * .2; pz += Math.sin(r) * .2; const salto = g.up(px) !== g.up(c.x); c.lejos = salto ? 0 : Math.hypot(px - c.x, pz - c.z); if (c.lejos > .35 && !(th.y > 0)) [px, pz] = this.esquivo(c, px, pz); const D = Math.hypot(px - c.x, pz - c.z), k = salto ? 1 : Math.min(1, dt * 9, 2.3 * dt / Math.max(1e-6, D)), x0 = c.x, z0 = c.z; c.x += (px - c.x) * k; c.z += (pz - c.z) * k; c.y = q[2]; mirar(c, th.r, dt); c.v = salto ? c.v : Math.hypot(c.x - x0, c.z - z0) / dt; c.sv = c.v; c.an = 'escolta';
  },
  // Si quedó en un balcón sin puerta, sale por la ventana abierta
  floodLibre(th, x, z) { const g = this.g, a = g.cell(th.x, th.z), t = g.cell(x, z); if (a < 0) return; g.flood(a, e => e === -3 ? .5 : e < 0 ? 40 : 2, k => g.block[k] ? 60 : 1, () => 6, t); th.path = g.path(t); th.pi = 1; this.stat.rodeos = (this.stat.rodeos || 0) + 1; },
};
