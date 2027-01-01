// Cómo se mueve y actúa cada ladrón durante la noche.
import { cuerpo, andar, parar, mirar, mover, tramo, falta, PASO, ang } from './cuerpo.js';
import { FH } from './rejilla.js';
const nv = d => d?.lv || 1;
const suave = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
export const ladron = {
  // Qué hay entre dos celdas seguidas del recorrido que obligue a frenar y hacer algo
  especial(pc, c) {
    const g = this.g, df = c - pc; if (g.ports.length && g.port(pc, c)) return 'port';
    const e = df === 1 ? g.edge(pc, 0) : df === -1 ? g.edge(pc, 1) : df === g.nx ? g.edge(pc, 2) : df === -g.nx ? g.edge(pc, 3) : 0;
    if (e >= 10) { const o = g.ops[e - 10]; return !o.open ? 'op' : o.t === 'window' ? 'salta' : ''; } return e < 0 && !(e === -3 && !g.tapa(-3)) ? 'cerco' : '';
  },
  borde(pc, c) { const g = this.g, df = c - pc; return df === 1 ? g.edge(pc, 0) : df === -1 ? g.edge(pc, 1) : df === g.nx ? g.edge(pc, 2) : df === -g.nx ? g.edge(pc, 3) : 0; },
  duro(e) { if (e.dp === e.path && e.dver === this.ver && e.di >= e.pi) return e.di; let i = Math.max(1, e.pi); while (i < e.path.length && !this.especial(e.path[i - 1], e.path[i])) i++; e.dp = e.path; e.dver = this.ver; return e.di = i; },
  peso(th) { return th.carry.reduce((a, i) => a + this.loot[i].peso, 0); },
  carga(th) { return th.carry.length ? Math.max(...th.carry.map(i => this.loot[i].manos)) : 0; },
  asusta(th, s, k = 'susto') { th.stun = Math.max(th.stun, s); th.stk = k; },
  caer(th, s, k) { th.fall = th.fall0 = s; th.fk = k; th.stun = 0; th.sv = 0; },
  thief(th, dt) {
    if (th.sayT > 0) { th.sayT -= dt; if (th.sayT <= 0) th.say = ''; } if (th.seen > 0) th.seen -= dt;
    if (th.st === 'fin') return; cuerpo(th); if (th.st === 'detenido') { this.preso(th, dt); return; }
    const g = this.g; th.act = ''; if (th.lkT > 0) { th.lkT -= dt; if (th.lkT <= 0) th.lk = null; }
    th.calm += dt; if (th.calm > 3 && !th.flee) th.fear = Math.max(0, th.fear - dt * 1.6);
    // En el aire manda la gravedad
    if (th.aire) { th.vy = (th.vy || 0) - 9.81 * dt; th.y = Math.max(0, th.y + th.vy * dt); th.anim = 'cae'; th.v = Math.hypot(th.vx, th.vz); if (!th.y) { th.aire = 0; th.vy = 0; this.ruido(th.x, th.z, 9); this.say('pum', '', { th }); } return; }
    if (th.fall > 0) { th.fall -= dt; parar(th, PASO.corre, dt); mover(g, th, dt, { q: 'th' }); th.anim = th.fall0 - th.fall < .45 && th.fk ? 'tropieza' : th.fall < 1.05 ? 'levanta' : 'cae'; return; }
    const slow = th.slow || 1; th.slow = 0; if (th.suelto > 0) th.suelto -= dt;
    const quieto = an => { th.anim = an; if (th.st === 'sube' || th.st === 'trepa' || th.st === 'salta') return; parar(th, PASO.camina, dt); mover(g, th, dt, { q: 'th' }); };
    // En pleno salto primero cae: recién ahí se asusta o se pone a bailar
    const vuelo = th.st === 'salta', trepado = vuelo || th.st === 'trepa' || th.st === 'sube';
    if (th.stun > 0 && !vuelo) { th.stun -= dt; if (th.lk) mirar(th, Math.atan2(th.lk[0] - th.x, th.lk[1] - th.z), dt, 4); quieto(th.stk || 'susto'); if (th.stun <= 0) th.stk = ''; return; }
    if (th.dance > 0 && !trepado) { th.dance -= dt; th.act = 'baila'; quieto('baila'); return; }
    if (!th.flee && this.rnd() < dt * .035 && !th.say) this.bubble(th, th.T.say[Math.floor(this.rnd() * th.T.say.length)]);
    // Con el amanecer no se inicia otra búsqueda. Se termina la interacción en curso y se vuelve con lo que ya se tiene.
    if (this.reloj() >= this.L.dur && th.st === 'anda' && th.goal?.k !== 'salir') { if (!th.carry.length) this.flee(th, 'amanecer'); else this.exit(th); this.bubble(th, '¡Ya abrió la panadería!'); return; }
    if (th.tier === 1 && this.burrada(th, dt)) return; if (th.perk.includes('hackea') && this.hackear(th, dt)) { quieto('hackea'); th.act = 'hackea'; return; }
    if (th.st === 'sube') { this.sube(th, dt); return; }
    if (th.st === 'abre') { th.prog += dt; th.act = 'abre'; quieto('abre'); if (th.prog > .45) th.st = 'anda'; return; }
    if (th.st === 'fuerza') { this.forzar(th, dt); quieto(th.st === 'abre' ? 'abre' : th.op.t === 'window' || th.op.t === 'sliding' ? 'palanca' : 'fuerza'); return; }
    if (th.st === 'trepa' || th.st === 'salta') { this.trepar(th, dt); return; }
    if (th.st === 'roba') { th.prog += dt; th.act = 'roba'; const G = th.goal; mirar(th, Math.atan2(G.x - th.x, G.z - th.z), dt); quieto('roba'); if (th.prog >= th.need) this.grab(th, G); return; }
    if (th.st === 'corta') {
      th.prog += dt; th.act = 'corta'; mirar(th, Math.atan2(this.meter[0] - th.x, this.meter[1] + .28 - th.z), dt); quieto('corta'); if (this.count('gabinete') && !th.gb && th.prog > 2) { th.gb = 1; this.tag(th, 'gabinete'); if (this.lv('gabinete') === 3) { this.scare(th, 45, 'gabinete', 'El medidor le dio una patada'); this.asusta(th, 2); this.say('zap', '', { th }); } }
      if (th.prog >= this.meterT) { th.done.luz = 1; this.cut = th; this.say('cut', 'Cortaron la luz desde el medidor', { bad: 1, th }); this.plan(th); } return;
    }
    if (th.st === 'suelta') { th.prog += dt; quieto('suelta'); if (th.prog > .5) th.st = 'anda'; return; }
    this.reconsider(th); if (th.stun > 0) return; this.caminar(th, dt, slow);
  },
  caminar(th, dt, slow) {
    const g = this.g, n = th.path.length; if (th.pi >= n) { this.arrive(th); if (th.st === 'anda' && th.pi >= th.path.length) { parar(th, PASO.camina, dt); mover(g, th, dt, { q: 'th' }); th.anim = 'quieto'; } return; }
    const h = this.duro(th), listo = h === th.pi, sale = th.goal?.k === 'salir'; let tx, tz, fin;
    if (listo) { [tx, tz] = g.pos(th.path[th.pi - 1]); fin = Math.hypot(tx - th.x, tz - th.z); }
    else {
      if ((th.tj = (th.tj || 0) - 1) <= 0 || th.tp !== th.path || th.j < th.pi || th.j >= h) { th.tj = 3; th.tp = th.path; th.j = tramo(g, th, th.path, th.pi, h - 1); }
      th.pi = th.j; [tx, tz] = g.pos(th.path[th.j]); fin = h === n && sale ? 1e9 : falta(g, th, th.path, th.j, h - 1);
      if (Math.hypot(tx - th.x, tz - th.z) < (th.j < h - 1 ? this.tapado(tx, tz, th) ? .9 : .35 : sale && h === n ? .5 : th.espera > 1 && g.roomAt(th.x, th.z) === g.room[th.path[th.j]] ? .75 : .13)) { th.pi = th.j + 1; if (th.pi < n && th.j < h - 1) { th.j++; [tx, tz] = g.pos(th.path[th.j]); } }
    }
    if (listo && fin < .13 + (th.espera > 1 ? .55 : 0)) { const pc = th.path[th.pi - 1], c = th.path[th.pi]; const pt = g.port(pc, c); if (!(pt || this.borde(pc, c) < 0 || this.borde(pc, c) >= 10 && g.ops[this.borde(pc, c) - 10].open) || !this.hayFila(th, ...g.pos(c), pt, pt?.a === pc ? 1 : 0)) { th.espera = 0; this.cruce(th, pc, c); return; } this.carril(th, pc, c); parar(th, PASO.camina, dt); mover(g, th, dt, { q: 'th' }); th.anim = 'observa'; return; }
    // Los que ya tienen la mano hecha se agachan apenas pisan el terreno
    const huye = !!th.flee, car = this.carga(th), sig = !huye && !car && th.tier > 1 && !(th.known && th.seen > 0) && this.inLot(th), hv = th.carry.length ? Math.max(.5, 1 - this.peso(th) / (th.fza * 2.4)) : 1;
    let cola = 0; let v = (th.blando > 0 ? .1 : 1) * th.sp * (huye ? 2.05 : 1) * hv * slow * (sig ? .92 : 1); const fx = Math.sin(th.r), fz = Math.cos(th.r);
    for (const o of this.th) {
      if (o === th || !this.live(o) && !o.ar || o.st === 'fin' || g.up(o.x) !== g.up(th.x)) continue; const ex = o.x - th.x, ez = o.z - th.z, d = Math.hypot(ex, ez); if (d > 1.15 || ex * fx + ez * fz < .35 * d) continue;
      if (o.vx * fx + o.vz * fz < -.25) { th.px = (th.px || 0) + fz * .7; th.pz = (th.pz || 0) - fx * .7; v *= .85; } // de frente, cada uno por su derecha
      else if (o.i < th.i || o.st !== 'anda') { v *= Math.max(.12, Math.min(1, (d - .56) / .55)); cola = 1; } // hace la cola
    }
    const P = car === 2 ? PASO.cargado : huye ? PASO.corre : PASO.camina; andar(th, ...this.esquivo(th, tx, tz), v, fin, P, dt); const hizo = Math.min(mover(g, th, dt, { q: 'th', libre: th.suelto > 0 }), th.neto ?? 1);
    // Si algo lo traba, primero recalcula, después uno de los dos cede el paso, y recién al final pasa rozando los muebles.
    if (hizo < dt * .12 && !(listo && fin < .7)) { th.trab = (th.trab || 0) + dt * (cola ? .25 : 1); if (th.trab > .55 && this.t > (th.rec || 0)) { th.rec = this.t + 1.6; this.reencaminar(th); } if (th.trab > 1 && this.t > (th.ced || 0)) { th.ced = this.t + 1.3; if (this.ceder(th)) th.trab = .6; } if (th.trab > 2.2) { th.suelto = .7; th.trab = .8; this.stat.atascos++; if (this.depura) this.depura(th); } } else th.trab = Math.max(0, (th.trab || 0) - dt * 2);
    th.espera = fin < .85 ? (th.espera || 0) + dt : 0; // si otro ocupa el lugar exacto, alcanza con estar al lado
    th.anim = th.v < .12 ? (listo ? 'observa' : 'quieto') : huye ? 'corre' : sig ? 'sigilo' : 'camina';
    const inn = g.roomAt(th.x, th.z) >= 0; if (inn && !th.was) { th.was = true; this.stat.entered++; this.say('in', th.n + ' entró a la casa', { th, bad: 1 }); } th.inside = inn;
  },
  // Lo corrieron de su línea y quedó contra una esquina: mismo destino, camino nuevo desde donde está
  reencaminar(th) { const g = this.g, a = g.cell(th.x, th.z), b = th.path.at(-1); if (a < 0 || b == null) return; g.flood(a, ...this.costs(th), b); const p = g.path(b); if (p.length) { th.path = p; th.pi = 1; th.dp = null; } },
  // Está parado justo antes de una abertura, un cerco o una escalera
  cruce(th, pc, c) {
    const g = this.g, [tx, tz] = g.pos(c), [px, pz] = g.pos(pc), pt = g.port(pc, c); th.sv = 0; th.vx = th.vz = 0;
    if (pt?.k === 'sky') {
      const sky = pt.o, inn = sky.inc === c; th.st = 'trepa'; th.sky = sky; th.prog = 0; [th.fx, th.fz] = [th.x, th.z]; [th.tx, th.tz] = [tx, tz]; th.x0up = g.up(th.x) ? 1 : 0; this.say('sky', th.n + (inn ? ' va por el techo' : ' escapa por el techo'), { th, bad: inn });
      // Pared, techo, claraboya y caída: cada tramo dura lo que corresponde a su largo
      const camino = Math.max(.3, (Math.hypot(g.rx(tx) - g.rx(th.x), tz - th.z) - .7) / (th.flee ? 2.4 : 1.5)), sube = th.perk.includes('trepa') ? 1.9 : 3; th.tramos = sky.drop ? null : inn ? [sube, camino, sky.open ? .2 : this.opTime(sky, th, true), .75] : [1.7, camino, 0, 1.15];
      th.need = th.tramos ? th.tramos.reduce((a, b) => a + b, 0) : inn ? (sky.open ? 2.6 : 2.6 + this.opTime(sky, th, true)) : 3; return;
    }
    if (pt) {
      const up = pt.a === pc ? 1 : 0; th.st = 'sube'; th.pt = pt; th.ptu = up; th.prog = 0; [th.fx, th.fz] = [th.x, th.z]; const lento = this.carga(th) === 2 ? 1.5 : 1; th.need = pt.k === 'stair' ? 3.1 * lento / Math.min(1.7, th.sp * (th.flee ? 1.7 : 1)) : up ? this.pipeT(pt.o, th) : th.flee ? 1 : 1.5;
      if (pt.k === 'pipe' && up) { this.say('pipe', th.n + ' trepa por el ' + this.opName(pt.o.i).toLowerCase(), { th, o: pt.o, bad: 1 }); const gr = pt.o.devs.find(d => d.t === 'grasa'), gl = nv(gr); th.cae = gr && (gr.usos || 0) < [3, 6, 6][gl - 1] && !gr.hit[th.i] && this.rnd() < [0, .95, .75, .55][th.tier] + (gl === 3 ? .25 : 0) ? gr : th.tier === 1 && !th.cay && this.rnd() < .45 ? 1 : 0; } return;
    }
    const e = this.borde(pc, c);
    if (e >= 10) {
      const o = g.ops[e - 10]; if (!o.open) { th.st = 'fuerza'; th.op = o; th.prog = 0; th.knk = 0; th.need = th.need0 = this.opTime(o, th, true); this.say('try', '', { th, o }); return; }
      th.st = 'salta'; th.alto = .78; th.need = (th.perk.includes('trepa') ? .75 : th.tier === 1 ? 1.5 : 1.1) * (this.carga(th) === 2 ? 1.6 : 1) * (th.flee ? .8 : 1);
    } else if (e < 0) {
      const cl = this.climbT(e, th); if (cl <= .3) { th.pi++; return; } if (e === -4 && !this.g.cerrado) { th.st = 'salta'; th.alto = .5; th.need = cl; }
      else {
        th.st = 'trepa'; this.fases(th, cl); th.cl = 1;
        for (const t of ['espinas', 'concertina', 'cerco']) { const d = this.dev.find(d => d.t === t); if (!d || !d.ok) continue; const l = nv(d); if (t === 'cerco') { this.scare(th, 42, t, 'Patada al trepar', d); this.asusta(th, 2); this.say('zap', '', { th }); this.bubble(th, 'Bzzzzt'); this.trip(d, th); } else this.scare(th, t === 'espinas' ? (l === 3 ? 26 : 14) : 16, t, '', d); }
        if (e < -1 && this.count('porton') && this.lv('porton') === 3) this.scare(th, 16, 'porton');
      }
    } else { th.pi++; return; }
    th.prog = 0; th.sky = null; th.r1 = Math.atan2(tx - px, tz - pz); [th.fx, th.fz] = [th.x, th.z]; const k = th.st === 'trepa' ? .4 : .1; [th.tx, th.tz] = [tx + (tx - px) * k, tz + (tz - pz) * k];
  },
  // Una trepada tiene cuatro tramos. Subir absorbe toda la demora de las defensas; pasar, descolgarse y caer duran lo que le lleva a un cuerpo.
  fases(th, total) {
    const f = this.L.fence, h = { medianera: 1.55, muro: 2, reja: 1.4, cerco: .8 }[f] || 1.4, mono = th.perk.includes('trepa'), cuelga = !th.flee && !mono && (f === 'medianera' || f === 'muro'), resto = cuelga ? h * .38 : h, c = mono ? .35 : th.flee ? .4 : cuelga ? .75 : .55, b = cuelga ? .4 : 0, v = Math.sqrt(2 * resto / 9.81);
    const s = Math.max(mono ? .6 : .9, total - c - b - v); th.tr = { s, c, b, v, h, resto, cuelga, n: Math.max(1, Math.round(s / 3.4)) }; th.need = s + c + b + v;
  },
  // Altura de los pies mientras sube: intentos que resbalan y uno que llega
  altura(F, q) {
    const i = Math.min(F.n - 1, Math.floor(q * F.n)), u = q * F.n - i; if (i < F.n - 1) return F.h * .5 * (suave((u - .1) / .35) - suave((u - .82) / .16));
    return F.h * (.55 * suave((u - .1) / .38) + .45 * suave((u - .56) / .44));
  },
  // Toca el piso después de saltar o soltarse
  aterriza(th, h) {
    const torpe = th.tier === 1 ? .28 : th.flee && !th.perk.includes('trepa') ? .16 : 0; this.ruido(th.x, th.z, th.perk.includes('silencioso') ? 2 : 4 + h * 2); this.say('cayo', '', { th, h });
    if (h > 1 && this.rnd() < torpe) { this.caer(th, 1.5, 1); if (!th.flee) this.bubble(th, '¡Mi tobillo!'); this.say('pum', '', { th }); } else this.asusta(th, th.flee ? .16 : .34, 'aterriza');
  },
  forzar(th, dt) {
    const o = th.op; th.act = 'fuerza'; if (o.open) { th.st = 'anda'; return; } th.prog += dt;
    if (th.prog > 1 && !th.knk) { th.knk = 1; this.say('force', '', { th, o }); } if (Math.floor(th.prog * 1.1) !== Math.floor((th.prog - dt) * 1.1)) { this.say('bang', '', { th, o }); this.ruido(th.x, th.z, th.perk.includes('silencioso') ? 2.5 : 8); }
    mirar(th, o.nx || o.nz ? Math.atan2(-o.nx, -o.nz) * (1) + (g => (o.nx * (th.x - o.x) + o.nz * (th.z - o.z) < 0 ? Math.PI : 0))() : Math.atan2(o.x - th.x, o.z - th.z), dt); th.desc = 1;
    for (const d of o.devs) {
      const l = nv(d); if (d.t === 'vibracion' && d.ok && th.prog > (l > 1 ? .4 : 1.6) && !d.hit[th.i]) { d.hit[th.i] = 1; this.trip(d, th); } if (d.t === 'smart' && d.ok && th.prog > 2 && !d.hit[th.i]) { d.hit[th.i] = 1; this.trip(d, th); }
      if (d.t === 'film' && !d.hit[th.i] && th.prog > 3) { d.hit[th.i] = 1; this.tag(th, 'film'); this.bubble(th, '¿Este vidrio no se rompe?'); } if (d.D.hard) { this.aporta(d.t, dt * 3, d); if (th.prog > 4) { this.tag(th, d.t); this.scare(th, dt * .7, d.t, '', d); if (th.st !== 'fuerza') return; } } // lo que no cede los pone nerviosos
    }
    if (th.prog < th.need) return; o.open = true; o.shut = false; this.ver++; th.st = 'abre'; th.prog = 0; this.ruido(o.x, o.z, o.t === 'window' ? 12 : 9); this.say('open', this.opName(o.i) + ' forzada', { th, o, bad: 1 });
    for (const d of o.devs) if (d.t === 'magnetico' && d.ok) { this.trip(d, th); if (nv(d) === 3) this.scare(th, 22, 'magnetico', '', d); }
    if (o.t !== 'door') for (const d of this.dev) if (d.t === 'rotura' && d.ok && (o.t === 'window' || o.t === 'sliding') && Math.hypot(d.x - o.x, d.z - o.z) < this.alcance(d)) this.trip(d, th);
  },
  trepar(th, dt) {
    const g = this.g; th.prog += dt; const k = Math.min(1, th.prog / th.need), x0 = th.x, z0 = th.z; let bajo = 0; th.act = th.st === 'salta' ? '' : 'trepa'; if (!th.sky && th.st === 'salta') mirar(th, th.r1, dt);
    if (th.st === 'salta') { const m = suave(k); th.x = th.fx + (th.tx - th.fx) * m; th.z = th.fz + (th.tz - th.fz) * m; th.y = Math.sin(Math.PI * k) ** .8 * th.alto; th.anim = 'salta'; }
    else if (th.sky?.drop) { const q = th.sky.open || th.x0up === 0 ? 0 : 1; if (q) { th.anim = 'palanca'; th.act = 'fuerza'; if (th.prog > th.need - 2.6) this.abreClaraboya(th); } else { const u = suave((th.prog - th.need + 2.6) / 2.6); [th.x, th.z, th.y] = g.trav({ o: th.sky, k: 'drop' }, u, th.x0up ? 0 : 1); if (u < .25) { const w = u * 4; th.x = th.fx + (th.x - th.fx) * (Math.abs(th.x - th.fx) < 5 ? w : 1); th.z = th.fz + (th.z - th.fz) * w; } if (u > .75) { const w = (u - .75) * 4, fx = Math.abs(th.x - th.tx) < 5; if (fx) th.x += (th.tx - th.x) * w; th.z += (th.tz - th.z) * w; } th.anim = th.x0up ? 'baja' : 'trepa'; } }
    else if (th.sky) {
      const [a, b, c, d] = th.tramos, inn = g.room[g.cell(th.fx, th.fz)] < 0, y0 = g.fy(th.fx), y1 = g.fy(th.tx), X0 = g.rx(th.fx), X1 = g.rx(th.tx), D = Math.hypot(X1 - X0, th.tz - th.fz) || 1, borde = .7 / D, t = th.prog; let u, y;
      const alto = q => this.techo(X0 + (X1 - X0) * q, th.fz + (th.tz - th.fz) * q);
      if (t < a) { const q = t / a; u = inn ? borde * suave((q - .6) / .4) : 0; y = y0 + (alto(inn ? borde : 0) - y0) * suave(q); th.anim = 'trepa'; }
      else if (t < a + b) { const q = (t - a) / b; u = inn ? borde + (1 - borde) * q : (1 - borde) * q; y = alto(u); th.anim = th.flee ? 'corre' : 'sigilo'; th.r1 = Math.atan2(X1 - X0, th.tz - th.fz); mirar(th, th.r1, dt); }
      else if (t < a + b + c) { u = 1; y = alto(1); th.anim = 'palanca'; th.act = 'fuerza'; }
      else { const q = Math.min(1, (t - a - b - c) / d); if (inn) { this.abreClaraboya(th); u = 1; const h0 = alto(1), h1 = y1; y = Math.max(h1, h0 - .5 * 9.81 * (q * d) ** 2); th.anim = q < .9 ? 'baja' : 'levanta'; } else { const y0 = alto(1 - borde), colg = .45, w = q * d, suelta = Math.max(.3, y0 - y1 - 1.5); u = 1 - borde * (1 - suave(q * 3)); if (w < colg) y = y0 + (y1 + suelta - y0) * suave(w / colg); else y = Math.max(y1, y1 + suelta - .5 * 9.81 * (w - colg) ** 2); th.anim = w < colg ? 'descuelga' : 'vuela'; bajo = 1; } }
      const x = X0 + (X1 - X0) * u; th.z = th.fz + (th.tz - th.fz) * u; const arriba = t < a ? g.up(th.fx) : t >= a + b + c ? g.up(th.tx) : g.up(th.fx) && g.up(th.tx); th.x = arriba ? x + g.off : x; th.y = y - g.fy(th.x);
    }
    else {
      const F = th.tr, t = th.prog; let m, r = th.r1;
      if (t < F.s) { const q = t / F.s; th.y = this.altura(F, q); m = .3 * suave((q - 1 + .5 / F.s) * F.s * 2); th.anim = 'trepa'; }
      else if (t < F.s + F.c) { const q = (t - F.s) / F.c; th.y = F.h + Math.sin(Math.PI * q) * .1; m = .3 + .32 * suave(q); if (F.cuelga && q > .25) r += Math.PI; th.anim = 'cruza'; }
      else if (t < F.s + F.c + F.b) { const q = (t - F.s - F.c) / F.b; th.y = F.h + (F.resto - F.h) * suave(q); m = .62 + .08 * q; r += Math.PI; th.anim = 'descuelga'; }
      else { const u = t - F.s - F.c - F.b; th.y = Math.max(0, F.resto - .5 * 9.81 * u * u); m = (F.cuelga ? .7 : .62) + (F.cuelga ? .3 : .38) * Math.min(1, u / F.v); if (F.cuelga) r += Math.PI; th.anim = 'vuela'; }
      th.x = th.fx + (th.tx - th.fx) * m; th.z = th.fz + (th.tz - th.fz) * m; mirar(th, r, dt, 9); bajo = F.h;
    }
    th.v = Math.hypot(th.x - x0, th.z - z0) / dt; if (th.v > 9) th.v = 0;
    if (k < 1) return; th.y = 0; th.st = 'anda'; [th.x, th.z] = [th.tx, th.tz]; th.sky = null; th.cl = 0; th.pi++; th.tx = th.tz = null; this.risk = null; if (bajo) this.aterriza(th, bajo); if (th.fl2) { const r = th.fl2; th.fl2 = 0; const c = [th.fall, th.stun, th.stk]; this.flee(th, r); [th.fall, th.stun, th.stk] = c; }
  },
  abreClaraboya(th) { const o = th.sky; if (o.open) return; o.open = true; this.ver++; this.say('open', this.opName(o.i) + ' forzada', { th, o, bad: 1 }); for (const d of o.devs) if (d.ok && (d.t === 'magnetico' || d.t === 'vibracion')) this.trip(d, th); },
  // Altura del techo en un punto, con la misma pendiente que dibuja la casa
  techo(x, z) {
    const g = this.g, st = this.L.style; let B = null; for (const up of g.off ? [1, 0] : [0]) { const R = this.L.rooms.filter(r => !!r.up === !!up), o = up ? g.off : 0, b = [Math.min(...R.map(r => r.x)) - o, Math.max(...R.map(r => r.x + r.w)) - o, Math.min(...R.map(r => r.z)), Math.max(...R.map(r => r.z + r.d)), up ? FH : 0]; if (x > b[0] - .6 && x < b[1] + .6 && z > b[2] - .6 && z < b[3] + .6) { B = b; break; } }
    if (!B) return 2.9; if (st.roof === 'flat') return B[4] + 2.99; return B[4] + 2.81 + Math.max(0, Math.min(x - B[0] + .55, B[1] + .55 - x, z - B[2] + .55, B[3] + .55 - z)) * (st.roof === 'grey' ? .62 : .46);
  },
  // Escalera o caño. Entra y sale del trazado sin saltos.
  sube(th, dt) {
    const g = this.g, p = th.pt, up = th.ptu, cd = th.fl2, x0 = th.x, z0 = th.z; th.anim = p.k === 'pipe' ? up ? 'trepa' : 'desliza' : th.flee ? 'corre' : 'camina'; th.act = p.k === 'pipe' ? 'trepa' : ''; th.prog += dt; if (p.k === 'stair') { const q = g.trav(p, Math.min(1, th.prog / th.need), up); if (this.pegado(th, q[0], q[1], q[2], up)) { th.prog -= dt; th.v = 0; th.anim = 'quieto'; return; } } const k = Math.min(1, th.prog / th.need);
    if (p.k === 'pipe' && up) {
      for (const d of p.o.devs) if (d.t === 'puas') { this.aporta('puas', dt * 3, d); if (th.prog > 3) this.tag(th, 'puas'); if (nv(d) === 3 && !d.hit[th.i]) { d.hit[th.i] = 1; this.scare(th, 16, 'puas', '', d); } }
      if (cd && k < .8 || th.cae && k > .45) {
        const gr = th.cae && th.cae !== 1 ? th.cae : null, alto = g.fy(th.x) + th.y; [th.x, th.z] = g.pos(p.a); th.y = Math.min(FH, Math.max(.05, alto)); th.aire = 1; th.vy = 0; th.vx = p.o.nx * .3; th.vz = p.o.nz * .3; th.st = 'anda'; th.pt = null;
        if (th.cae) { this.caer(th, 2.8); th.cay = 1; this.say('cae', th.n + (gr ? ' se resbaló con la grasa' : ' se cayó del caño solo'), { th }); this.see(th, 5); this.bubble(th, gr ? '¿Quién engrasa un caño?' : '¡Mi rodilla!'); if (gr) { gr.usos = (gr.usos || 0) + 1; gr.hit[th.i] = 1; this.scare(th, 24 * (nv(gr) === 3 ? 1.4 : 1), 'grasa', '', gr); } th.noise[p.o.i] *= 2.4; th.cae = 0; }
        if (cd) { th.fl2 = 0; this.flee(th, cd); } else if (!th.flee) this.plan(th); return;
      }
    }
    // Por el caño se sube a tirones: cada brazada avanza y descansa.
    let kk = k; if (p.k === 'pipe' && up) { const n = Math.max(6, Math.round(th.need / .8)), w = k * n, j = Math.floor(w); kk = Math.min(1, (j + suave((w - j) * 1.35)) / n); }
    const q = g.trav(p, kk, up), [ex, ez] = g.pos(up ? p.b : p.a), a = g.trav(p, 0, up), b = g.trav(p, 1, up), i = 1 - suave(k * 5), f = suave((k - .8) * 5); th.x = q[0] + (th.fx - a[0]) * i + (ex - b[0]) * f; th.z = q[1] + (th.fz - a[1]) * i + (ez - b[1]) * f; th.y = q[2]; mirar(th, q[3], dt, 9);
    const v = Math.hypot(th.x - x0, th.z - z0) / dt; th.v = p.k === 'stair' ? (v < 9 ? v : th.v) : 0; if (k < 1) return;
    [th.x, th.z] = [ex, ez]; th.y = 0; th.st = 'anda'; th.pt = null; th.pi++; th.sv = p.k === 'stair' ? th.v : 0; if (p.k === 'pipe' && !up && th.tier === 1 && th.flee) { this.caer(th, 1.6); this.say('cae', th.n + ' se tiró de la terraza', { th }); } else if (p.k === 'pipe' && !up) this.aterriza(th, .6); if (cd) { th.fl2 = 0; this.flee(th, cd); }
  },
  // los burros se arruinan solos
  burrada(th, dt) {
    if (th.flee || !this.inLot(th) || (th.st !== 'anda' && th.st !== 'fuerza')) return false; if ((th.burr -= dt) > 0) return false; th.burr = 10 + this.rnd() * 9; const q = this.rnd();
    if (th.st === 'fuerza') { th.prog = Math.max(0, th.prog - 2.5); this.asusta(th, 1.2, 'observa'); this.bubble(th, 'Ah, decía «tire»'); this.see(th, 4); this.say('burro', th.n + ' empujaba para el lado equivocado', { th }); }
    else if (q < .4) { this.caer(th, 2.2, 1); this.ruido(th.x, th.z, 8); this.bubble(th, '¡Uy, el escalón!'); this.see(th, 4); this.say('burro', th.n + ' se tropezó solo', { th, tr: 1 }); }
    else if (q < .75) { this.asusta(th, 1.4, 'estornuda'); this.ruido(th.x, th.z, 11); this.bubble(th, '¡Aaachís!'); this.see(th, 6); this.say('burro', th.n + ' estornudó y se escuchó en toda la cuadra', { th }); }
    else { this.asusta(th, 2.2, 'selfie'); th.ev = Math.min(1, th.ev + .35); this.bubble(th, 'Selfie y subo'); this.see(th, 5); this.say('burro', th.n + ' subió una selfie desde tu casa', { th, foto: 1 }); } return true;
  },
  // Suelta lo que lleva donde está. Dentro del terreno otro lo puede levantar; en la vereda ya es tuyo.
  soltar(th) {
    if (!th.carry.length) return; const dentro = this.inLot(th); th.carry.forEach((i, k) => { const l = this.loot[i], a = th.r + 1.3 - k * 2.6; let x = th.x + Math.sin(a) * .35, z = th.z + Math.cos(a) * .35; if (!this.g.recta(th.x, th.z, x, z, 0)) [x, z] = [th.x, th.z]; Object.assign(l, { taken: 0, x, z, y: 0, up: this.g.up(x) ? 1 : 0, ac: dentro ? this.g.libreCerca(x, z) : -1, fuera: !dentro, tir: [x, z, th.r] }); this.stat.recuperado += l.v; });
    this.say('drop', 'Soltó lo robado', { th, x: th.x, z: th.z }); th.carry = [];
  },
  // Otro pudo llevárselo o dejarlo caer en otra parte mientras tanto
  sigueAhi(G) { const l = this.loot[G.l.i]; return !l.taken && !l.fuera && Math.hypot(l.x - G.x, l.z - G.z) < .05; },
  arrive(th) {
    const G = th.goal; if (!G || G.k === 'salir') {
      th.st = 'fin'; th.t1 = this.t; if (th.carry.length) { for (const i of th.carry) this.stat.stolen += this.loot[i].v; this.stat.rob++; th.end = 'robo'; this.say('stolen', th.n + ' se llevó ' + th.carry.map(i => this.loot[i].n).join(' y '), { th, bad: 1 }); }
      else { th.end = th.was ? 'espantado' : 'disuadido'; this.stat[th.was ? 'esp' : 'dis']++; const b = th.flee || th.hist.length ? 15 + 5 * th.hist.length : 0; this.stat.pay += b; this.say('gone', th.n + (th.was ? ' huyó con las manos vacías' : ' ni llegó a entrar'), { th, b }); } return;
    }
    if (G.k === 'luz') { th.st = 'corta'; th.prog = 0; return; } if (G.k === 'loot' && !this.sigueAhi(G)) { this.plan(th); return; }
    const l = G.l && this.loot[G.l.i]; th.st = 'roba'; th.prog = 0; th.need = l ? l.t : 2.4; if (l?.safe) { th.need = (18 + [0, 10, 22][nv(l.safe) - 1]) / th.sk + l.t; this.tag(th, 'caja'); }
  },
  grab(th, G) {
    if (G.k === 'senuelo') { G.d.dead = 1; const l = nv(G.d); this.scare(th, 38, 'senuelo', '¡Purpurina!', G.d); th.ev = Math.min(1, th.ev + (l === 3 ? 1 : .6)); th.glit = 1; this.see(th, 99); this.asusta(th, 1.6); this.say('glitter', '', { th, d: G.d }); this.bubble(th, '¡Purpurina no!'); if (!th.flee) this.plan(th); return; }
    const l = this.loot[G.l.i]; if (!this.sigueAhi(G)) { this.plan(th); return; } l.taken = 1; if (l.tir) { this.stat.recuperado -= l.v; l.tir = null; } th.carry.push(l.i); this.ruido(th.x, th.z, l.ruido * 9); if (l.safe && nv(l.safe) === 3) { th.ev = 1; this.see(th, 99); } for (const h of this.g.sol) if (h.li === l.i) h.off = 1;
    this.say('grab', th.n + ' agarró: ' + l.n, { th, l, bad: 1 }); if (this.reloj() < this.L.dur && th.carry.length < th.cap && l.manos < 2 && th.fear < 55) this.plan(th); else this.exit(th);
  },
};
