// Modo Escondido: los ladrones creen que la casa está vacía y vos estás adentro.
// Te ven o te escuchan, te persiguen, te sacan las cosas y, si no te queda nada, te atan en el armario.
import { Sim } from './sim.js';
const pick = (s, a) => a[Math.floor(s.rnd() * a.length)];
Object.assign(Sim.prototype, {
  esconder() { const A = this.L.armario; this.ret = []; this.sabe = 0; this.stat.vistos = this.stat.atado = this.stat.ata = 0; return this.me = { x: A.x + Math.sin(A.r) * .85, z: A.z + Math.cos(A.r) * .85, cr: 0, run: 0, lamp: 0, arm: 1, inC: 0, tied: 0, loose: 0, tira: 0, rui: 0, grace: 0, sus: 0, yaw: 0 }; },
  puerta() { const A = this.L.armario; return [A.x + Math.sin(A.r) * .85, A.z + Math.cos(A.r) * .85]; },
  meTick(dt) {
    const m = this.me, g = this.g; if (m.grace > 0) m.grace -= dt;
    this.ret = this.ret.filter(r => { if (this.t < r.t) return true; const th = r.th, z = this.L.lot[1] / 2 + 2.5; Object.assign(th, { st: 'anda', x: (this.rnd() < .5 ? -1 : 1) * (this.L.lot[0] / 2 + 5.4), z, y: 0, flee: null, free: 0, back: 1, fear: 0, by: {}, end: null, sus: 0, saw: 0, caza: 0, known: false, seen: 0, stun: 0, fall: 0, inside: false, br: th.br * 1.25, path: [], pi: 0, chk: 0, t0: this.t }); this.plan(th); this.say('volvio', th.n + ' volvió, y ahora viene atento', { th, bad: 1 }); return false; });
    if (m.tied) {
      const P = this.police; if (P?.st === 'aca' && P.t > 2 && !this.th.some(t => this.live(t) && t.inside && !t.flee)) { this.libre('La policía te encontró en el armario'); return; }
      if (m.tira) { m.loose += dt / 32; m.rui += dt; if (m.rui > 1.5) { const T = this.th.find(t => this.live(t) && !t.flee && !(t.stun > 0) && Math.hypot(t.x - m.x, t.z - m.z) < 3.8 && g.los(...this.puerta(), t.x, t.z, false)); if (T) { m.loose *= .5; m.rui = -4; this.bubble(T, pick(this, ['Quietito ahí', 'Te escuché, eh', 'Ajustale el nudo'])); this.say('quieto', T.n + ' te escuchó y ajustó la soga', { th: T, bad: 1 }); } } } else m.rui = Math.max(0, m.rui - dt); if (m.loose >= 1) this.libre('Te soltaste solo'); m.sus = 0; return;
    }
    const [px, pz] = m.inC ? this.puerta() : [m.x, m.z]; let mx = 0;
    for (const th of this.th) {
      if (!this.live(th)) continue; th.sus ||= 0; const dx = m.x - th.x, dz = m.z - th.z, d = Math.hypot(dx, dz); if (d < 9 && !m.inC && g.los(m.x, m.z, th.x, th.z) && (-Math.sin(m.yaw) * -dx - Math.cos(m.yaw) * -dz) / (d || 1) > .5) this.see(th, 1.2);
      if (th.flee || th.y || th.stun > 0 || th.dance > 0 || !this.inLot(th)) { th.sus = Math.max(0, th.sus - dt * .1); continue; }
      if (th.caza) { mx = 1; continue; } if (th.noc > this.t) continue; const ex = th.perk.includes('experto') ? 1.5 : 1, al = th.back ? 1.4 : 1; let up = 0;
      if (m.inC) { if (ex > 1 && Math.hypot(px - th.x, pz - th.z) < 1.7 && g.los(px, pz, th.x, th.z, false)) up = .16; }
      else if (m.grace <= 0) {
        const R = 7.5 * (m.cr ? .52 : 1) * (m.lamp ? 1.45 : 1) * (this.lights > 0 ? 1.25 : 1), fr = (Math.sin(th.r) * dx + Math.cos(th.r) * dz) / (d || 1), see = d < R && (fr > .42 || d < .9) && g.los(m.x, m.z, th.x, th.z);
        if (see) up = (.35 + 1.7 * (1 - d / R)) * (th.st === 'anda' ? 1 : .6); else if (m.run && d < 5.5) { up = .55 * (1 - d / 7); if (d < 4.5 && th.st === 'anda' && th.sus > .5 && g.los(m.x, m.z, th.x, th.z, false)) th.r = Math.atan2(dx, dz); }
        if (see) { th.vx = m.x; th.vz = m.z; }
      }
      const s0 = th.sus; th.sus = Math.max(0, Math.min(1, th.sus + (up ? up * ex * al * dt : -dt * .22))); if (s0 < .45 && th.sus >= .45 && !(th.qe > this.t)) { th.qe = this.t + 5; this.bubble(th, pick(this, ['¿Quién anda ahí?', '¿Escuchaste algo?', 'Me pareció ver algo']), 1.6); this.say('sosp', '', { th }); } mx = Math.max(mx, th.sus); if (th.sus >= 1) this.vio(th);
    } m.sus = mx;
  },
  vio(th) {
    const m = this.me; if (th.caza) return; this.see(th, 5); const cerca = this.th.filter(t => t !== th && this.live(t) && !t.flee && !(t.stun > 0) && !t.y && Math.hypot(t.x - th.x, t.z - th.z) < 6.5); const guapo = this.sabe || !m.arm || m.inC || th.perk.includes('experto') || (cerca.length && this.L.id > 1);
    if (!guapo) { this.stat.vistos++; this.sabe = 1; th.free = 1; th.sus = 0; this.flee(th, 'dueño'); this.bubble(th, pick(this, ['¡Hay alguien! ¡Rajemos!', '¡No estaba vacía!', '¡El dueño!'])); this.say('vio', th.n + ' te vio, se escapa y avisa a la banda', { th, bad: 1 }); return; }
    for (const t of [th, ...cerca.slice(0, 1)]) if (!t.caza) { if (t.st === 'corta' || t.st === 'fuerza' || t.st === 'roba') t.path = []; t.st = 'anda'; t.caza = this.t; t.cz = 0; t.re = 0; t.goal = { k: 'caza' }; t.sus = 1; } this.bubble(th, m.arm ? pick(this, ['¡Agarralo!', '¡Vení para acá!', '¡Que no llame a nadie!']) : pick(this, ['¡Está solo! ¡Agarralo!', '¡No tiene nada en la mano!']), 2); this.say('caza', th.n + ' te vio y va por vos', { th, bad: 1 });
  },
  // persecución: recalcula el camino cada medio segundo, sin forzar puertas ni trepar
  cazar(th, dt) {
    const m = this.me, g = this.g, [px, pz] = m.inC ? this.puerta() : [m.x, m.z], d = Math.hypot(px - th.x, pz - th.z), v = g.los(th.x, th.z, px, pz); th.cz = v ? 0 : th.cz + dt; const fin = say => { th.caza = 0; th.sus = 0; th.noc = this.t + 7; if (say) this.bubble(th, pick(this, ['Se me escapó', 'Dejalo, agarrá todo', 'Debe haber salido'])); this.say('perdio', th.n + ' te perdió el rastro', { th }); this.plan(th); };
    if (m.tied) { th.caza = 0; th.sus = 0; this.plan(th); return true; } if (th.cz > 4.5 || this.t - th.caza > 15) { fin(1); return true; }
    if (d < (m.inC ? .75 : .95) && v && m.grace <= 0) { this.agarro(th); return true; }
    th.re -= dt; if (th.re <= 0) { th.re = .45; const a = g.cell(th.x, th.z), b = g.cell(px, pz); if (a < 0 || b < 0) { fin(1); return true; } g.flood(a, e => e >= 10 && g.ops[e - 10].open ? 0 : 1e9, c => g.block[c] ? 7 : 1, null, b); if (g.dist[b] > 1e8) { fin(1); return true; } this.setPath(th, g.path(b)); th.chk = 0; th.goal = { k: 'caza' }; if (th.path.length < 2) { th.x += (px - th.x) * Math.min(1, dt * 5); th.z += (pz - th.z) * Math.min(1, dt * 5); } } return false;
  },
  agarro(th) {
    const m = this.me; m.grace = 2.4; m.inC = 0; if (m.arm > 0) { th.stun = 1.5; th.caza = this.t; this.bubble(th, pick(this, ['Dame eso', '¿Con esto me ibas a pegar?', 'Esto es mío ahora'])); this.say('quita', '', { th, bad: 1 }); return; }
    const A = this.L.armario; m.tied = 1; m.inC = 1; m.loose = 0; m.rui = 0; m.x = A.x; m.z = A.z; this.stat.atado++; for (const t of this.th) { t.sus = 0; if (t.caza) { t.caza = 0; this.plan(t); } } [th.x, th.z] = this.puerta(); th.r = A.r + Math.PI; th.stun = 1.2; this.plan(th); this.bubble(th, pick(this, ['Ahí te quedás', 'Portate bien', 'Y calladito']), 3); this.say('atado', th.n + ' te ató y te encerró en el armario', { th, bad: 1 });
  },
  libre(m) { const q = this.me; q.tied = 0; q.loose = 0; q.grace = 3; this.say('libre', m, {}); },
  puedeAtar(th) { return this.live(th) && !th.y && (th.fall > .2 || th.stun > .5); },
  atar(th) { if (!this.live(th)) return; th.atado = 1; th.fall = 0; const e = 12 + 4 * this.L.id; this.stat.ata++; this.stat.pay += e; this.arrest(th, 'Vos', e); }
});
