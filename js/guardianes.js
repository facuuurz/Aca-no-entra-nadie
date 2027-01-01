// Perro, gansos, vigilador, aspiradora y dron. Los animales se guían por lo que ven, oyen y huelen.
import { cuerpo, andar, parar, mirar, mover, tramo, falta, PASO, ang } from './cuerpo.js';
import { INF } from './rejilla.js';
const nv = d => d?.lv || 1;
export const guardianes = {
  // Qué percibe un guardián de un ladrón: 2 lo ve, 1 lo oye o huele, 0 nada
  percibe(m, t, R) {
    const g = this.g; if (!this.live(t) || t.st === 'sube' || g.up(t.x) || t.inside || !this.inLot(t) && !this.vereda(m, t) || t.y > .9 || t.perk.includes('disfraz') && !t.desc && !t.flee) return 0;
    const dx = t.x - m.x, dz = t.z - m.z, d = Math.hypot(dx, dz), a = Math.abs(ang(Math.atan2(dx, dz) - m.r)), niebla = this.isOn('niebla') ? .55 : 1; if (Math.hypot(t.x - m.hx, t.z - m.hz) > R + 4) return 0;
    if (d < R * niebla && a < (m.st === 'descansa' ? .9 : 1.75) && g.los(m.x, m.z, t.x, t.z, false)) return 2; if (d < 1.6) return 2;
    const oido = m.t === 'gansos' ? 5 : m.t === 'perro' ? 6 : 3, paso = t.v < .2 ? .35 : t.perk.includes('silencioso') ? .45 : t.v > 2.4 ? 1.7 : 1; if (d < oido * paso * (m.st === 'descansa' ? .8 : 1)) return 1; return m.t === 'perro' && d < 3 ? 1 : 0;
  },
  // Al que ya corría lo sigue hasta la vereda, si el frente es un murete
  vereda(m, t) { const [w, d] = this.L.lot; return m.th === t && m.t !== 'gansos' && !this.g.cerrado && !['reja', 'muro'].includes(this.L.fence) && Math.abs(t.x) < w / 2 && t.z > 0 && t.z < d / 2 + 2.4; },
  mob(m, dt) {
    if (m.t === 'dron') return this.dronPaso(m, dt); if (m.t === 'aspiradora') return this.aspiraPaso(m, dt); if (m.t === 'garita') return this.ruben(m, dt);
    const g = this.g, l = nv(m.d), perro = m.t === 'perro', R = this.alcance(m.d) * (perro && this.miedoso(m) ? .5 : 1), P = perro ? PASO.perro : PASO.ganso; cuerpo(m); m.lk = null; m.tm = (m.tm || 0) + dt; const est = s => { if (m.st !== s) { m.st = s; m.tm = 0; m.path = []; m.rp = 0; } };
    if (m.salt) { this.irA(m, 0, 0, 0, P, dt, .2); m.an = 'corre'; return; }
    const quieto = an => { parar(m, P, dt); mover(g, m, dt, { r: perro ? .24 : .18, sinMuebles: 0 }); m.an = an; };
    // El perro corre hasta que se le acaba el aire. Después se sienta a jadear y no atiende a nadie.
    if (perro) {
      const lleno = [7, 9, 12][l - 1]; m.aire ??= lleno; if (m.st === 'cansado') { m.th = null; quieto('sentado'); if (m.tm > 6) { m.aire = lleno; est('vuelve'); } return; }
      if (m.st === 'persigue' || m.st === 'intercepta') { m.aire -= dt; if (m.aire <= 0) { est('cansado'); this.say('mob', 'Firulais se quedó sin aire y se sentó a descansar', { m }); quieto('sentado'); return; } } else m.aire = Math.min(lleno, m.aire + dt * 1.2);
    }
    if (m.busy > 0) { m.busy -= dt; m.st = 'come'; quieto('come'); if (m.busy <= 0) est('vuelve'); return; } if (!m.st || m.st === 'casa') { m.st = 'descansa'; m.tm = this.rnd() * 3; m.pt0 = 4 + this.rnd() * 5; }
    // sentidos
    let T = null, n = 0, bd = 1e9; for (const t of this.th) { const q = this.percibe(m, t, R); if (!q) continue; const d = Math.hypot(t.x - m.x, t.z - m.z) - (t === m.th ? 1.5 : 0) - q; if (d < bd) { bd = d; T = t; n = q; } }
    if (T) { m.ux = T.x; m.uz = T.z; m.sin = 0; } else m.sin = (m.sin || 0) + dt;
    if (!T && ['descansa', 'patrulla', 'vuelve', 'sospecha'].includes(m.st)) for (const r of this.ruidos) if (Math.hypot(r.x - m.x, r.z - m.z) < r.r && Math.hypot(r.x - m.hx, r.z - m.hz) < R + 4) { const c = this.afuera(r.x, r.z); if (c) { [m.ux, m.uz] = c; est('investiga'); break; } }
    const cerca = T ? Math.hypot(T.x - m.x, T.z - m.z) : 9;
    if (T && !['alerta', 'persigue', 'intercepta'].includes(m.st)) { if (n === 2) { est('alerta'); m.th = T; } else if (m.st !== 'investiga' && m.st !== 'sospecha') est('sospecha'); }
    const ladra = v => { m.bk = (m.bk || 0) - dt; if (m.bk <= 0) { m.bk = perro ? .7 + this.rnd() * .5 : .5 + this.rnd(); m.ld = .3; this.say(perro ? 'woof' : 'honk', '', { m }); } if (m.ld > 0) m.ld -= dt; return m.ld > 0; };
    const vm = perro ? 3.7 * (l === 3 ? 1.25 : 1) : 2.5 * (l > 1 ? 1.25 : 1); let tx = m.hx, tz = m.hz, v = perro ? 1.15 : .8, stop = .3;
    switch (m.st) {
      case 'descansa': if (m.tm > m.pt0) { est('patrulla'); m.gx = null; } if (Math.hypot(m.hx - m.x, m.hz - m.z) > 1.2 && m.tm < 1) { est('vuelve'); break; } quieto(perro ? m.tm < 1.2 ? 'quieto' : m.pt0 > 6 && m.tm > 2.5 ? 'duerme' : 'sentado' : 'quieto'); return;
      case 'patrulla': if (m.tm > 9) { est('vuelve'); break; } if (m.gx == null || m.pz > 0) { if (m.gx != null) { m.pz -= dt; quieto('olfatea'); if (m.pz > 0) return; } for (let i = 0; i < 8; i++) { const a = this.rnd() * 6.283, r = (.25 + this.rnd() * .4) * R, c = this.afuera(m.hx + Math.cos(a) * r, m.hz + Math.sin(a) * r); if (c) { [m.gx, m.gz] = c; break; } } m.gx ??= m.hx; m.gz ??= m.hz; m.path = []; m.rp = 0; } tx = m.gx; tz = m.gz; break;
      case 'investiga': tx = m.ux; tz = m.uz; v = perro ? 2.3 : 1.4; m.lk = [tx, tz]; stop = .7; if (m.tm > 9) est('vuelve'); break;
      case 'sospecha': m.lk = [m.ux, m.uz]; if (m.tm < .7) { mirar(m, Math.atan2(m.ux - m.x, m.uz - m.z), dt, 5); quieto('alerta'); return; } if (m.sin > 4 || m.tm > 7) { est('vuelve'); break; } tx = m.ux; tz = m.uz; v = perro ? 1.5 : 1; stop = .5; break;
      case 'alerta': m.lk = [m.ux, m.uz]; mirar(m, Math.atan2(m.ux - m.x, m.uz - m.z), dt, 6); if (!m.av) { m.av = 1; if (m.th) this.see(m.th, 3); this.say(perro ? 'bark' : 'honk', '', { m, th: m.th }); m.ld = .4; } quieto(ladra() ? 'ladra' : 'alerta'); if (m.tm > (l > 1 ? .3 : .55)) { m.av = 0; est('persigue'); } return;
      case 'persigue': case 'intercepta': {
        if (!T || !this.live(m.th)) { if (m.sin > 2.5) { m.th = null; est('sospecha'); break; } } else m.th = T; m.lk = [m.ux, m.uz]; tx = m.ux; tz = m.uz; v = vm; stop = perro ? .72 : .6 + m.k * .12; const t = m.th;
        if (t && T && t.v > 1.6 && cerca > 2.2) { const k = Math.min(1.1, cerca / vm); tx = t.x + t.vx * k; tz = t.z + t.vz * k; const c = this.afuera(tx, tz); if (c) [tx, tz] = c; else { tx = t.x; tz = t.z; } m.st = 'intercepta'; } else m.st = 'persigue'; break;
      }
      case 'vuelve': v = perro ? 1.6 : 1; if (Math.hypot(tx - m.x, tz - m.z) < .5) { est('descansa'); m.pt0 = 4 + this.rnd() * 7; quieto('quieto'); return; } if (m.tm > 14) { est('descansa'); m.pt0 = 5; } break;
    }
    const caza = m.st === 'persigue' || m.st === 'intercepta', D = Math.hypot(tx - m.x, tz - m.z);
    if (D < stop) { if (m.st === 'patrulla') { m.pz = 1 + this.rnd() * 1.6; quieto('olfatea'); } else if (m.st === 'investiga' || m.st === 'sospecha') { quieto('olfatea'); if (m.tm > 3) est('vuelve'); } else { if (caza) mirar(m, Math.atan2(m.ux - m.x, m.uz - m.z), dt, 8); quieto(caza ? ladra() ? 'ladra' : 'ataca' : 'quieto'); } }
    else { this.irA(m, tx, tz, v, P, dt, perro ? .24 : .18); m.an = m.v < .12 ? 'quieto' : m.v > (perro ? 2.7 : 1.8) ? 'corre' : m.v > (perro ? 1.35 : 9) ? 'trote' : m.st === 'investiga' || m.st === 'sospecha' ? (perro ? 'olfatea' : 'camina') : 'camina'; if (caza) ladra(); }
    if (T && caza) this.apretar(m, T, l, dt);
  },
  // La tormenta y una sirena cerca le quitan medio olfato y medio ladrido, salvo al que tiene el doctorado
  miedoso(m) { return nv(m.d) < 3 && (this.isOn('tormenta') || this.sirT.sirena_ext > 0); },
  // Lo que siente el ladrón cuando un guardián se le viene encima
  apretar(m, T, l, dt) {
    const D = Math.hypot(T.x - m.x, T.z - m.z), k = m.t === 'perro' && this.miedoso(m) ? .5 : 1; if (D < 6 && m.t !== 'gansos') { this.see(T, 2); this.scare(T, dt * 1.2 * k, m.t, '', m.d); }
    if (D > 1.75 || !this.g.los(m.x, m.z, T.x, T.z, false)) return; if (m.t === 'perro' && T.perk.includes('bife') && l < 2 && !m.fed) { m.fed = 1; m.busy = 20; this.say('steak', 'Le tiraron un bife al perro', { m, th: T, bad: 1 }); this.bubble(T, 'Tome, perrito'); return; }
    this.see(T, 2); T.slow = m.t === 'perro' ? .68 : m.t === 'gansos' ? .85 : .6; this.scare(T, dt * (m.t === 'perro' ? 8 * k : m.t === 'gansos' ? 3 : 12), m.t, '', m.d);
  },
  // Un punto pisable del jardín, cerca del pedido
  afuera(x, z) { const g = this.g; if (!g.inLot(x, z) || g.up(x)) return null; let c = g.cell(x, z); if (c < 0) return null; if (g.room[c] >= 0) { let b = -1, bd = 3; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const px = x + i * .5, pz = z + j * .5, q = g.cell(px, pz), d = Math.hypot(px - x, pz - z); if (q >= 0 && g.room[q] < 0 && !g.block[q] && g.inLot(px, pz) && d < bd) { bd = d; b = q; } } if (b < 0) return null; c = b; } c = g.libreCerca(...g.pos(c)); return g.pos(c); },
  irA(m, tx, tz, v, P, dt, r) {
    const g = this.g; if (m.salt) { const S = m.salt, k = Math.min(1, S.k += dt / .5), q = k * k * (3 - 2 * k); m.x = S.x0 + (S.x1 - S.x0) * q; m.z = S.z0 + (S.z1 - S.z0) * q; m.ty = Math.sin(Math.PI * k) * .55; mirar(m, S.r, dt, 9); m.v = Math.hypot(S.x1 - S.x0, S.z1 - S.z0) / .5; if (k >= 1) { m.ty = 0; m.salt = null; m.rp = 0; } return; }
    if ((m.rp -= dt) > 0 && !m.path.length && m.nada) { parar(m, P, dt); mover(g, m, dt, { r }); return; } m.nada = 0;
    if (m.rp <= 0 || !m.path.length) { m.rp = .5; const a = g.cell(m.x, m.z), t = g.libreCerca(tx, tz); if (a < 0 || t < 0) return; const es = this.estorbo(); g.flood(a, e => e === -4 && !g.cerrado ? .6 : e === -3 && !g.cerrado ? .2 : e < 0 ? INF : g.ops[e - 10].open && g.ops[e - 10].t !== 'window' ? 3 : INF, k => (g.block[k] ? 60 : 1) + (es.get(k) || 0), null, t); m.path = g.dist[t] < INF ? g.path(t) : []; m.pi = 1; if (!m.path.length) { m.nada = 1; parar(m, P, dt); mover(g, m, dt, { r }); return; } }
    if (m.pi >= m.path.length || g.recta(m.x, m.z, tx, tz, r - .05)) { andar(m, ...this.esquivo(m, tx, tz, m.th), v, m.st === 'persigue' || m.st === 'intercepta' ? 1e9 : Math.hypot(tx - m.x, tz - m.z), P, dt); }
    else {
      let h = m.pi; while (h < m.path.length && this.borde(m.path[h - 1], m.path[h]) !== -4) h++; if (h < m.path.length && h === m.pi) { const [x, z] = g.pos(m.path[h - 1]); if (Math.hypot(x - m.x, z - m.z) < .3) { const S = this.brinco(m, m.path[h - 1], m.path[h]); if (this.hayFila(m, S.x1, S.z1)) { parar(m, P, dt); mover(g, m, dt, { r }); return; } m.salt = S; m.ty = 0; return; } andar(m, x, z, v, 1e9, P, dt); mover(g, m, dt, { r }); return; }
      const j = tramo(g, m, m.path, m.pi, Math.min(m.path.length, h) - 1, r - .05), [x, z] = g.pos(m.path[j]); m.pi = j; andar(m, ...this.esquivo(m, x, z, m.th), v, falta(g, m, m.path, j, m.path.length - 1), P, dt); if (Math.hypot(x - m.x, z - m.z) < (this.tapado(x, z, m) ? .9 : .4)) m.pi = j + 1; } mover(g, m, dt, { r });
  },
  // El Rubén corre, reduce, esposa y se queda con el detenido hasta que pase el móvil
  ruben(m, dt) {
    if (m.salt) { this.irA(m, 0, 0, 0, PASO.corre, dt, .2); m.an = 'salta'; return; }
    const g = this.g, l = nv(m.d), R = this.alcance(m.d), E = this.efecto(m.d); cuerpo(m); m.lk = null;
    if (m.ar) { const A = m.ar.ar; if (!A || A.c >= 0 || A.ph === 'auto') { m.ar = null; return; } if (A.ph === 'rodillas') { A.gu = 0; m.ar = null; return; } m.st = 'detiene'; if (this.esposar(m, m.ar, dt)) { A.ph = 'rodillas'; A.k = 0; } return; }
    let T = null, bd = 1e9; for (const t of this.th) { if (!this.percibe(m, t, R)) continue; const d = Math.hypot(t.x - m.x, t.z - m.z); if (d < bd) { bd = d; T = t; } } if (T) { m.th = T; m.ux = T.x; m.uz = T.z; m.sin = 0; } else m.sin = (m.sin || 0) + dt;
    if (T || m.sin < 1.5 && m.ux != null) {
      if (m.st !== 'persigue') { m.st = 'persigue'; this.say('guard', '', { m, th: T }); } m.lk = [m.ux, m.uz]; const D = Math.hypot(m.ux - m.x, m.uz - m.z); if (D > .85) { this.irA(m, m.ux, m.uz, 2.6 * (l > 1 ? 1.3 : 1), PASO.corre, dt, .22); m.an = m.v > 2 ? 'corre' : 'camina'; } else { parar(m, PASO.corre, dt); mirar(m, Math.atan2(m.ux - m.x, m.uz - m.z), dt); mover(g, m, dt); m.an = 'alto'; }
      if (T) { this.apretar(m, T, l, dt); if (D < 1.75) { m.hold = (m.hold || 0) + dt; if (l === 3 && !this.police) this.call911(true); if ((m.hold > 3.6 / E && T.fear > 32 || m.hold > 9) && this.live(T) && !T.y && D < 1.3) { m.hold = 0; if (this.arrest(T, 'El Rubén', -1)) { T.ar.gu = 1; m.ar = T; } } } } return;
    }
    const D = Math.hypot(m.hx - m.x, m.hz - m.z); m.st = D > .4 ? 'vuelve' : 'descansa'; if (D > .4) { this.irA(m, m.hx, m.hz, 1.4, PASO.camina, dt, .2); m.an = 'camina'; } else { parar(m, PASO.camina, dt); mirar(m, m.d.r || 0, dt, 3); mover(g, m, dt); m.an = 'observa'; }
  },
  dronPaso(m, dt) {
    const g = this.g, l = nv(m.d); if (m.st === 'casa') { m.v = 0; return; } let T = null, bd = 1e9; for (const t of this.th) if (this.live(t) && t.known && t.st !== 'sube') { const h = Math.hypot(g.rx(t.x) - m.x, t.z - m.z); if (h < bd) { bd = h; T = t; } } m.fly = (m.fly || 0) + dt; if (m.fly > 40) T = null; m.ty = (m.ty || 0) + ((T ? g.fy(T.x) : 0) - (m.ty || 0)) * Math.min(1, dt * 2);
    const tx = T ? g.rx(T.x) : m.hx, tz = T ? T.z : m.hz, D = Math.hypot(tx - m.x, tz - m.z), vm = l > 1 ? 6 : 4.2, q = D > (T ? 1.6 : .08) ? Math.min(vm, Math.sqrt(2 * 5 * Math.max(0, D - (T ? 1.4 : 0)))) / D : 0; m.vx = (m.vx || 0) + ((tx - m.x) * q - (m.vx || 0)) * Math.min(1, dt * 4); m.vz = (m.vz || 0) + ((tz - m.z) * q - (m.vz || 0)) * Math.min(1, dt * 4); m.x += m.vx * dt; m.z += m.vz * dt; m.v = Math.hypot(m.vx, m.vz); if (m.v > .3) m.r += ang(Math.atan2(m.vx, m.vz) - m.r) * Math.min(1, dt * 6);
    if (!T && D < .12) { m.st = 'casa'; m.fly = 0; m.x = m.hx; m.z = m.hz; } if (T && D < 4 && !T.inside) { this.see(T, 2); this.scare(T, dt * 6 * (l === 3 ? 1.7 : 1), 'dron', '', m.d); T.ev = Math.min(1, T.ev + dt * .3); }
  },
  aspiraPaso(m, dt) {
    if (!m.d.ok) return; const g = this.g, l = nv(m.d); cuerpo(m); m.trb = m.v < .08 ? (m.trb || 0) + dt : 0;
    if (m.tx == null || Math.hypot(m.tx - m.x, m.tz - m.z) < .3 || m.trb > .8 || this.rnd() < dt * .1) { m.trb = 0; for (let i = 0; i < 12; i++) { const a = this.rnd() * 6.28, r = 1 + this.rnd() * 4, x = m.x + Math.cos(a) * r, z = m.z + Math.sin(a) * r; if (g.roomAt(x, z) >= 0 && g.recta(m.x, m.z, x, z, .16)) { m.tx = x; m.tz = z; break; } } }
    if (m.tx != null) { andar(m, m.tx, m.tz, l > 1 ? 1.1 : .6, Math.hypot(m.tx - m.x, m.tz - m.z), { a: 1.5, d: 3, w: 3, wa: 20 }, dt); mover(g, m, dt, { r: .17 }); }
    for (const t of this.th) if (this.live(t) && t.inside && !t.y && Math.hypot(t.x - m.x, t.z - m.z) < .7 && !m.d.hit[t.i]) { m.d.hit[t.i] = 1; this.caer(t, 2.8, 1); this.scare(t, 24, 'aspiradora', t.n + ' se resbaló con la aspiradora', m.d); this.see(t, 5); this.bubble(t, '¡Mi cola!'); this.say('slip', '', { th: t }); this.trip(m.d, t); if (l === 3) t.ev = Math.min(1, t.ev + .5); }
  },
};
