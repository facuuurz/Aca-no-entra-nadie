// Auditoría geométrica de las casas. Uso: node tools/auditar.mjs [id]
import { LEVELS } from '../js/data.js';
import { Grid } from '../js/sim.js';
import { huella, esquinas, solape, solido, empuje, medida, APOYO } from '../js/muebles.js';
const RADIO = .24, ALCANCE = .9, EXT = .11, INT = .06;
const CAMAS = ['GothicBed_01', 'cama_simple'], SILLAS = ['dining_chair_02', 'plastic_monobloc_chair_01', 'silla_oficina', 'banco'], MESAS = ['mesa_comedor', 'mesa_familiar', 'mesa_cocina', 'escritorio', 'metal_office_desk', 'maquina_coser'];
const ESPALDA = [...CAMAS, 'placard', 'biblioteca_llena', 'estanteria', 'drawer_cabinet', 'modern_wooden_cabinet', 'mueble_tv', 'wooden_bookshelf_worn', 'heladera', 'electric_stove', 'mesada', 'mesada_libre', 'cajonera', 'pileta', 'batea', 'lavarropas', 'inodoro', 'bidet', 'lavamanos', 'ducha', 'vitrina', 'maquina_coser', 'mesa_luz', 'rack_servidores'];
const PLANA = m => medida(m)[5] < .03 && !['celular', 'tablet', 'teclado'].includes(m);
export function auditar(L) {
  const E = [], g = new Grid(L), D = g.off, cosas = [...L.furn.map(f => ({ ...f, que: f.m })), ...L.loot.map(f => ({ ...f, que: f.n + ' (' + f.m + ')', bot: 1 }))].map(f => ({ ...f, h: huella(f) }));
  const mal = (t, m) => E.push(`${L.n}: [${t}] ${m}`), dentro = (r, x, z, e = 0) => x > r.x - e && x < r.x + r.w + e && z > r.z - e && z < r.z + r.d + e, cuarto = (x, z) => L.rooms.find(r => dentro(r, x, z));
  for (const f of cosas) f.c = cuarto(f.x, f.z);
  // ---- adentro del cuarto y sin meterse en la pared
  for (const f of cosas) {
    if (!f.c) { if (f.bot) mal('fuera', f.que + ' quedó afuera de la casa'); for (const [x, z] of esquinas(f.h)) if (L.rooms.some(r => dentro(r, x, z, EXT - .02))) { mal('pared', f.que + ' del exterior atraviesa la casa'); break; } continue; }
    if (f.pared || f.techo) continue; const r = f.c;
    for (const [x, z] of esquinas(f.h)) {
      const lim = (px, pz) => cuarto(px, pz) ? INT : EXT, m = [x - r.x - lim(r.x - .3, z), r.x + r.w - x - lim(r.x + r.w + .3, z), z - r.z - lim(x, r.z - .3), r.z + r.d - z - lim(x, r.z + r.d + .3)], peor = Math.min(...m);
      if (peor < -.012) { mal('pared', `${f.que} se mete ${(-peor * 100).toFixed(0)} cm en la pared de ${r.n}`); break; }
    }
  }
  // ---- apoyo real
  for (const f of cosas) {
    const y = f.y || 0; if (f.techo) { if (y + f.h.y0 * 0 > 2.75) mal('apoyo', f.que + ' atraviesa el techo'); continue; }
    if (f.pared) { const r = f.c, d = Math.min(f.x - r.x, r.x + r.w - f.x, f.z - r.z, r.z + r.d - f.z); if (d > .13) mal('apoyo', f.que + ' cuelga en el aire'); if (y + medida(f.m)[4] * f.s < .75 || y + medida(f.m)[5] * f.s > 2.5) mal('apoyo', f.que + ' cuelga a mala altura'); const w = [['x', r.x], ['x', r.x + r.w], ['z', r.z], ['z', r.z + r.d]].sort((a, b) => Math.abs(f[a[0]] - a[1]) - Math.abs(f[b[0]] - b[1]))[0]; for (const o of L.ops) if (!['sky', 'pipe', 'stair'].includes(o.t) && (o.o === 'v') === (w[0] === 'x') && Math.abs((o.o === 'v' ? o.x : o.z) - w[1]) < .1 && Math.abs((o.o === 'v' ? o.z - f.z : o.x - f.x)) < o.w / 2 + f.h.hx) mal('apoyo', f.que + ' tapa una abertura'); continue; }
    if (y < .001) { if (medida(f.m)[4] * (f.s || 1) > .03) mal('apoyo', f.que + ' flota sobre el piso'); continue; }
    f.base = cosas.find(b => b !== f && b.c === f.c && (APOYO[b.m] || []).some(a => Math.abs((b.y || 0) + a * (b.s || 1) - y) < .015) && esquinas(f.h).every(([x, z]) => { const dx = x - b.h.x, dz = z - b.h.z; return Math.abs(dx * b.h.c - dz * b.h.s) < b.h.hx + .06 && Math.abs(dx * b.h.s + dz * b.h.c) < b.h.hz + .06; }));
    if (!f.base) mal('apoyo', f.que + ' no está apoyado en nada (y = ' + y.toFixed(2) + ')');
  }
  // ---- superposiciones
  for (let i = 0; i < cosas.length; i++) for (let j = 0; j < i; j++) {
    const a = cosas[i], b = cosas[j]; if (PLANA(a.m) || PLANA(b.m) || a.base === b || b.base === a || Math.min(a.h.y1, b.h.y1) - Math.max(a.h.y0, b.h.y0) < .02) continue;
    const s = solape(a.h, b.h); if (s < .015) continue; const silla = SILLAS.includes(a.m) && MESAS.includes(b.m) || SILLAS.includes(b.m) && MESAS.includes(a.m); if (silla && s < .22) continue;
    mal('solape', `${a.que} y ${b.que} se pisan ${(s * 100).toFixed(0)} cm en ${a.c?.n || 'el patio'}`);
  }
  // ---- lo que va contra la pared, contra la pared
  for (const f of cosas) if (ESPALDA.includes(f.m) && f.c && !(f.y > .1)) {
    const r = f.c, back = -medida(f.m)[2] * (f.s || 1), x = f.x - Math.sin(f.r) * back, z = f.z - Math.cos(f.r) * back, d = Math.min(Math.abs(x - r.x), Math.abs(x - r.x - r.w), Math.abs(z - r.z), Math.abs(z - r.z - r.d));
    const isla = f.m === 'mesa_luz' || f.m === 'modern_wooden_cabinet' ? .35 : .2; if (d > isla) mal('espalda', `${f.que} quedó a ${(d * 100).toFixed(0)} cm de la pared en ${r.n}`);
  }
  for (const f of cosas) if (CAMAS.includes(f.m) && f.c) for (const o of L.ops) if (o.t === 'window' && o.ext !== false) { const b = -medida(f.m)[2] * f.s, x = f.x - Math.sin(f.r) * b, z = f.z - Math.cos(f.r) * b; if (Math.abs((o.o === 'v' ? o.x - x : o.z - z)) < .3 && Math.abs(o.o === 'v' ? o.z - z : o.x - x) < o.w / 2 + .3) mal('espalda', f.que + ' tiene el respaldo tapando una ventana'); }
  // ---- televisores mirando a un asiento
  for (const f of cosas) if (/^television_flat$|^Television_01$/.test(f.m)) { const ve = cosas.some(b => b.c === f.c && /ofa_|arm_chair/.test(b.m) && (() => { const dx = b.x - f.x, dz = b.z - f.z, d = Math.hypot(dx, dz), fr = (dx * Math.sin(f.r) + dz * Math.cos(f.r)) / d, mira = -(dx * Math.sin(b.r) + dz * Math.cos(b.r)) / d; return d > 1.5 && d < 5.5 && fr > .85 && mira > .7; })()); if (!ve) mal('uso', f.que + ' no tiene un asiento enfrente'); }
  // ---- celdas libres y recorrido a pie
  const sol = cosas.filter(solido).map(f => f.h), libre = c => { const [x, z] = g.pos(c); return !sol.some(h => empuje(h, x, z, RADIO)); }, n = g.nx * g.nz, L0 = new Uint8Array(n); for (let c = 0; c < n; c++) L0[c] = libre(c) ? 1 : 0;
  const nom = o => ({ door: 'puerta', window: 'ventana', sliding: 'ventanal', arch: 'paso', sky: 'claraboya', stair: 'escalera', pipe: 'caño' })[o.t] + ' en ' + [(o.x - (o.up ? D : 0)).toFixed(1), o.z] + (o.up ? ' arriba' : '');
  const vec = c => { const x = c % g.nx, z = (c / g.nx) | 0; return [x < g.nx - 1 ? c + 1 : -1, x ? c - 1 : -1, z < g.nz - 1 ? c + g.nx : -1, z ? c - g.nx : -1]; };
  for (const o of g.ops) {
    if (o.t === 'sky') { if (!L0[o.inc]) mal('abertura', nom(o) + ' cae sobre un mueble'); continue; }
    if (o.t === 'pipe' || o.t === 'stair') { const p = g.ports.find(p => p.o === o); for (const c of [p.a, p.b]) if (!L0[c]) mal('abertura', nom(o) + ' tiene un extremo tapado'); continue; }
    let pasos = 0, ok = 0; for (let c = 0; c < n; c++) vec(c).forEach((b, d) => { if (b > c && g.edge(c, d) === 10 + o.i) { pasos++; if (L0[c] && L0[b]) ok++; } });
    if (o.t === 'window' ? !ok : ok < Math.min(2, pasos)) mal('abertura', `${nom(o)} está bloqueada (${ok}/${pasos})`);
    if (o.t === 'door' || o.t === 'sliding') { const w = Math.min(o.w, 1.5), hh = s => ({ x: o.x + (o.o === 'v' ? s * .5 : 0), z: o.z + (o.o === 'h' ? s * .5 : 0), hx: o.o === 'h' ? w / 2 - .03 : .38, hz: o.o === 'h' ? .38 : w / 2 - .03, c: 1, s: 0 }); for (const s of [-1, 1]) for (const f of cosas) if (solido(f) && solape(hh(s), f.h) > .02) mal('abertura', `${f.que} no deja abrir la ${nom(o)}`); }
  }
  for (const f of cosas) if (solido(f) && f.h.y1 > 1.05 && f.c) for (const o of g.ops) if (o.t === 'window' && Math.abs(o.o === 'h' ? o.z - f.h.z : o.x - f.h.x) < .75) { const b = { x: o.x, z: o.z, hx: o.o === 'h' ? o.w / 2 : .35, hz: o.o === 'h' ? .35 : o.w / 2, c: 1, s: 0 }; if (solape(b, f.h) > .03 && !SILLAS.includes(f.m)) mal('abertura', `${f.que} tapa la ${nom(o)}`); }
  const ent = g.ops.find(o => o.t === 'door' && o.ext && !o.up), v = new Uint8Array(n), Qx = [g.cell(ent.x + ent.nx * .25, ent.z + ent.nz * .25)]; v[Qx[0]] = 1;
  while (Qx.length) { const c = Qx.pop(); const go = b => { if (b >= 0 && !v[b] && L0[b]) { v[b] = 1; Qx.push(b); } }; vec(c).forEach((b, d) => { const e = g.edge(c, d); if (e === 0 || e >= 10 && g.ops[e - 10].t !== 'window') go(b); }); for (const p of g.ports) if (p.k === 'stair') { if (p.a === c) go(p.b); if (p.b === c) go(p.a); } }
  const escalera = c => { const [x, z] = g.pos(c); return L.ops.some(o => o.t === 'stair' && [0, D].some(k => x > o.rx0 + k && x < o.rx0 + k + o.w && z > o.rz0 && z < o.rz0 + o.d)); };
  L.rooms.forEach((r, i) => { let t = 0, k = 0, suelo = 0; for (let c = 0; c < n; c++) if (g.room[c] === i && !escalera(c)) { suelo++; if (L0[c]) { t++; if (v[c]) k++; } } if (!k) mal('recorrido', 'No se puede entrar a ' + r.n); else { if (t - k > 3) mal('recorrido', `${r.n} tiene ${t - k} celdas encerradas`); if (k / suelo < .28) mal('recorrido', `${r.n} está abarrotado: queda libre ${(k / suelo * 100).toFixed(0)}%`); } });
  for (const f of cosas) if (f.bot && f.c) { let b = 9; for (let c = 0; c < n; c++) if (v[c] && L.rooms[g.room[c]] === f.c) { const [x, z] = g.pos(c), dx = x - f.h.x, dz = z - f.h.z, u = Math.max(0, Math.abs(dx * f.h.c - dz * f.h.s) - f.h.hx), w = Math.max(0, Math.abs(dx * f.h.s + dz * f.h.c) - f.h.hz); b = Math.min(b, Math.hypot(u, w)); } if (b > ALCANCE) mal('recorrido', `${f.que} queda a ${b.toFixed(2)} m del lugar más cercano`); }
  return E;
}
if (process.argv[1]?.endsWith('auditar.mjs')) { let t = 0; for (const L of LEVELS) if (!process.argv[2] || +process.argv[2] === L.id) { const e = auditar(L); t += e.length; console.log(e.length ? e.join('\n') : L.n + ': sin errores'); } console.log(t + ' errores'); process.exitCode = t ? 1 : 0; }
