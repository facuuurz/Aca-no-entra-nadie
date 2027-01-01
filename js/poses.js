// Poses por estado. Cada función escribe objetivos en los canales; el suavizado lo hace el cuerpo.
// Espacio de la persona: x a su izquierda, y arriba, z adelante. La cadera parada está a unos 0,9 m.
import { clamp, suave } from './pose.js';
const S = Math.sin, abs = Math.abs;
// Rasgos por ladrón: marcha y carrera base, reposo, encorvado, hombros, vaivén, codos abiertos, flexión, cabeza y nervio.
const R = (marcha, corre, reposo, o = {}) => ({ marcha, corre, reposo, enc: 0, hom: 0, vai: 0, codo: 0, flex: 0, cab: 0, ner: 0, reb: 0, ...o });
export const RASGO = {
  cacho: R('walk_funny', 'run_funny', 'idle_scratch', { enc: .14, vai: .15, hom: .2, cab: .1, ner: .5, flex: .02 }),
  pocho: R('walk_slow', 'run_funny', 'idle_dust', { enc: -.06, vai: .19, hom: .22, codo: .22, reb: .03 }),
  melli: R('walk_cool', 'run_funny', 'idle_nervous', { enc: .04, vai: .1, hom: .32, ner: .7 }),
  chuly: R('walk_stroll', 'run_slow', 'idle_nervous', { enc: .16, flex: .06, codo: .1, cab: -.08, ner: .3 }),
  tito: R('walk_fast', 'run_neutral', 'idle_breathe', { enc: .05, reb: .025, hom: .06, flex: .03 }),
  volta: R('walk_neutral', 'run_neutral', 'idle_dust', { enc: -.02, codo: .08 }),
  delivery: R('walk_neutral', 'run_neutral', 'idle_look', { enc: .03, hom: .04, ner: .2 }),
  grafo: R('walk_f', 'run_f', 'idle_f', { hom: .08, vai: .03, cab: .05 }),
  ruth: R('walk_f', 'run_f', 'idle_f', { enc: -.03 }),
  fito: R('walk_slow', 'run_injured', 'idle_nervous', { enc: .2, cab: .16, ner: .6, hom: -.04 }),
  sombra: R('walk_stroll', 'run_neutral', 'idle_neutral', { enc: -.05, cab: -.05 }),
  mono: R('walk_fast', 'run_neutral', 'idle_breathe', { enc: .2, flex: .09, codo: .16, cab: -.1 }),
  profe: R('walk_stroll', 'run_slow', 'idle_neutral', { enc: -.04, cab: -.06, atras: 1 }),
  poli: R('walk_neutral', 'run_neutral', 'idle_neutral', { enc: -.02, codo: .05 }),
  base: R('walk_neutral', 'run_neutral', 'idle_neutral'), dama: R('walk_f', 'run_f', 'idle_f'),
};
// Clip de fondo cuando el estado no es una marcha. t0: desde qué segundo; una: no se repite; q: velocidad.
export const FONDO = {
  observa: { c: 'idle_look' }, mira: { c: 'idle_look' }, esconde: { c: 'crouch_idle' }, corta: { c: 'work_mid' }, estornuda: { c: 'cough', una: 1, q: 1.6 }, stun: { c: 'idle_nervous' },
  baila: { c: 'dancing_cool', b: 'dancing_silly' }, enojado: { c: 'angry' }, ataca: { c: 'angry' }, saluda: { c: 'wave', una: 1 }, festeja: { c: 'cheer' }, encoge: { c: 'shrug', una: 1 }, escucha: { c: 'listen_door', una: 1 },
};
// Nombres que usaba la versión anterior
export const ALIAS = { trabaja: 'palanca', detenido: 'rinde', vault: 'salta', atado: 'atado' };
const esposas = (c, w = 1) => { c.mano('L', .05, .94, -.19, w); c.mano('R', -.05, .92, -.2, w); c.codo('L', .8, .1, -.55); c.codo('R', -.8, .1, -.55); c.pon('gL', .5); c.pon('gR', .5); };
const arrodilla = (c, k = 1) => { c.mas('cy', -.415 * k); c.pie('L', .13, .1, -.4, 1.15, k); c.pie('R', -.13, .1, -.4, 1.15, k); c.pon('lib', k > .3 ? 1 : 0); };

export const POSE = {
  quieto(c, p) { if (p.r.atras) { c.mano('L', .06, .95, -.18, .9); c.mano('R', -.04, .97, -.2, .9); c.codo('L', .8, 0, -.5); c.codo('R', -.8, 0, -.5); } },
  camina(c, p, h) { if (p.r.atras && p.vv < 1.5 && !h.carga) POSE.quieto(c, p); },
  sigilo(c, p) { const s = S(p.marcha.f * 6.283); c.mas('cy', -.19); c.mas('tx', .44); c.mas('hx', -.34); c.mas('ty', s * .1); c.mano('L', .25, .98, .3 + s * .07, .8); c.mano('R', -.27, 1.03, .28 - s * .07, .8); c.codo('L', .8, -.5, -.4); c.codo('R', -.8, -.5, -.4); c.pon('rod', .12); },
  corre(c, p) { c.mas('tx', .06); },
  miraCam(c, p) { c.mas('hx', -.42); c.mas('tx', -.05); c.mano('R', -.1, 1.64, .2, .95); c.codo('R', -.9, -.2, .2); c.mas('hz', .1 * S(p.T * 1.3)); },
  esconde(c, p) { c.mas('hx', -.15); c.mas('hy', .5 * S(p.T * .9)); },
  // Empujón con el hombro: toma envión, golpea y rebota
  fuerza(c, p, h, x) { const u = p.te % 1.15 / 1.15, g = u < .55 ? -suave(0, .5, u) * .5 : suave(.55, .64, u) - suave(.66, .95, u) * .8 - (u > .95 ? .2 * suave(.95, 1, u) : 0); c.k = 16; c.mas('tx', .16 + g * .2); c.mas('cz', g * .1); c.mas('cy', -.06); c.mas('ty', .28 * (.4 + g)); const m = x.mano; if (m) { c.mano('R', m[0], m[1], m[2]); } else c.mano('R', -.2, 1.02, .42); c.mano('L', .14, 1.3, x.plano ?? .42, .95); c.codo('L', .7, -.6, -.3); c.codo('R', -.8, -.5, -.3); c.pon('gR', .9); },
  // La barreta entra en el marco y se hace palanca con el peso del cuerpo
  palanca(c, p, h, x) { if (x.suelo) { const g = S(p.te * 4) * .07; arrodilla(c, .9); c.k = 10; c.mas('tx', .62 - g); c.mano('R', -.05, .36 + g, .46); c.mano('L', .1, .26, .5); c.pon('gL', 1); c.pon('gR', 1); return; } const u = p.te % 1.5 / 1.5, g = suave(.15, .6, u) - suave(.7, .92, u), z = Math.min(.44, (x.plano ?? .48) - .06), y = (x.mano?.[1] ?? 1.02) + .1; c.k = 13; c.mas('tx', .2 - g * .16); c.mas('cy', -.1 + g * .03); c.mas('cz', -g * .07); c.mas('hx', .16); c.mano('R', -.02, y + .12 - g * .05, z - .05 - g * .13); c.mano('L', .1, y - .04, z - .02 - g * .05); c.codo('R', -.85, -.35, -.3); c.codo('L', .8, -.55, -.2); c.pon('gL', 1); c.pon('gR', 1); c.mas('ty', -.12 + g * .1); },
  abre(c, p, h, x) { const k = clamp(p.te / .7, 0, 1), m = x.mano; c.k = 12; if (m) c.mano('R', m[0], m[1], m[2] + .1 * k); else c.mano('R', -.2, 1.02, .42 + .1 * k); c.codo('R', -.7, -.7, -.2); c.pon('gR', .9); c.mas('tx', .08 + .06 * k); },
  // Manos y pies alternados. Cada uno queda clavado en el caño mientras el cuerpo sube.
  trepa(c, p, h, x) {
    c.pon('lib', 1);
    if (x.muro != null) { // cerco: las manos en el borde, después pasa la pierna
      if (x.vuelve) { const k = suave(.3, 1.2, x.muro); c.k = 12; c.mas('cy', -.3 * (1 - k) - .05); c.mas('tx', .3); c.mano('L', .46, 1.15, .1, .9); c.mano('R', -.46, 1.2, .05, .9); c.pie('L', .13, .12 + .4 * (1 - k), .14, .3); c.pie('R', -.13, .1 + .25 * (1 - k), -.06, .5); c.pon('rod', .25); return; }
      const t = x.muro, y = clamp(t, .35, 1.86), cr = 1 - suave(.45, 1.15, t); c.k = 13; c.mano('L', .24, y + .06, .3 - cr * .22); c.mano('R', -.24, y + .06, .3 - cr * .3); c.codo('L', .8, .1 + cr * .5, -.6); c.codo('R', -.8, .1 + cr * .5, -.6); c.mas('tx', .15 + cr * .5); c.mas('cy', -.34 * cr); const w = S(p.T * 7) * .1 * (1 - cr);
      c.pie('L', .14, clamp(.3 + w + cr * (t + .02), .1, .78), .2 + cr * .22, .3 - cr * .2); c.pie('R', -.14, clamp(.16 - w + cr * (t * .75 + .1), .1, .74), .2 - cr * .4, .5); c.pon('rod', .3 + cr * .3); return;
    }
    const s = (x.sube ?? p.T * .5) / .52, a = s - Math.floor(s), b = (a + .5) % 1, z = (x.cano ?? .36) - .05; const m = x.pared ? .24 : .045; c.k = 17; c.mano('L', m, 1.74 - .52 * a, z); c.mano('R', -m, 1.74 - .52 * b, z); c.codo('L', .75, -.7, -.15); c.codo('R', -.75, -.7, -.15); c.pon('gL', .9); c.pon('gR', .9);
    c.pie('L', .085, .66 - .5 * b, z - .13, .15); c.pie('R', -.085, .66 - .5 * a, z - .13, .15); c.pon('rod', .75); c.mas('px', .1); c.mas('cz', -.05); c.mas('hx', -.35); c.mas('pz', (a - .5) * .12);
  },
  // Panza sobre el borde: una pierna ya pasó y la otra la sigue
  cruza(c, p, h, x) { const e = x.muro ?? .5, u = clamp(p.te / .6, 0, 1); c.k = 14; c.pon('lib', 1); c.mas('cy', -.34); c.mas('tx', .85 - u * .35); c.mas('hx', -.35); c.mano('L', .26, e + .08, .16); c.mano('R', -.3, e + .06, .02); c.codo('L', .8, .4, -.5); c.codo('R', -.8, .4, -.5); c.pie('R', -.24, clamp(e - .02 + .22 * S(u * 3.14), .12, .9), -.05 + u * .3, .5); c.pie('L', .16, clamp(e - .4 + .4 * u, .08, .85), -.34 + u * .3, .8); c.pon('rod', .4); c.pon('gL', .8); c.pon('gR', .8); },
  // Colgado de las manos, de cara a la pared, con las puntas de los pies buscando apoyo
  descuelga(c, p, h, x) { const e = clamp(x.muro ?? 1.8, .5, 2.02), w = S(p.te * 11) * .05; c.k = 18; c.pon('lib', 1); c.mano('L', .22, e + .06, .3); c.mano('R', -.22, e + .06, .3); c.codo('L', .7, -.2, -.4); c.codo('R', -.7, -.2, -.4); c.pon('gL', 1); c.pon('gR', 1); c.mas('hx', -.2); c.mas('tx', .05); c.pie('L', .12, .3 + w, .18, -.3); c.pie('R', -.12, .16 - w, .14, -.2); c.pon('rod', .2); },
  // En el aire: brazos abiertos para no girar y piernas que ya buscan el piso
  vuela(c, p) { const u = clamp(p.te / .45, 0, 1); c.k = 18; c.pon('lib', 1); c.mano('L', .52, 1.5 - u * .2, .16, .9); c.mano('R', -.52, 1.42 - u * .15, .1, .9); c.codo('L', .7, .3, -.4); c.codo('R', -.7, .3, -.4); c.mas('tx', .12 + u * .12); c.mas('hx', .3); c.pie('L', .13, .26 - .16 * u, .1, .25); c.pie('R', -.13, .18 - .1 * u, -.02, .35); c.pon('rod', .3); },
  // Rodillas y una mano absorben el golpe, y se levanta
  aterriza(c, p) { const k = 1 - suave(.1, .42, p.te); c.k = 22; c.mas('cy', -.44 * k); c.mas('tx', .62 * k); c.mas('hx', -.3 * k); c.pon('rod', .45 * k); c.mano('R', -.2, .14, .38, k * .95); c.mano('L', .36, .72, .3, k * .7); c.codo('L', .8, 0, -.4); },
  // Abrazado al caño: manos y pies aprietan y resbalan
  desliza(c, p, h, x) { const z = (x.cano ?? .36) - .05, w = S(p.te * 23) * .012; c.k = 18; c.pon('lib', 1); c.mano('L', .045, 1.52 + w, z); c.mano('R', -.045, 1.3 - w, z); c.codo('L', .8, -.5, -.1); c.codo('R', -.8, -.5, -.1); c.pon('gL', .8); c.pon('gR', .8); c.pie('L', .06, .3, z - .08, .5); c.pie('R', -.06, .16, z - .06, .5); c.pon('rod', .8); c.mas('hx', .35); c.mas('cz', -.06); },
  baja(c, p, h, x) { POSE.trepa(c, p, h, x); c.m[6] = .35; },
  // Pasa una pierna y después la otra, con la mano en el marco. u: de -1 (afuera) a 1 (adentro)
  salta(c, p, h, x) { const u = x.u ?? 0, a = suave(-1, -.25, u) - suave(.25, .8, u), b = suave(-.55, .15, u) - suave(.45, 1, u); c.k = 16; c.pon('lib', 1); c.mas('cy', -.14 * (a + b) / 2 - .05); c.mas('tx', .42 * (1 - abs(u) * .5)); c.pie('L', .12, .1 + .42 * a, .06 + .34 * a - .1 * (u > 0), .2 * a); c.pie('R', -.12, .1 + .4 * b, -.06 - .28 * (u < .1 ? 1 : 0) + .22 * b, .5 * b); const y = clamp(x.marco ?? 1, .25, 1.4); c.mano('R', -.36, y + .5, .16 - u * .25, .9); c.mano('L', .3, y + .06, .26 - u * .3, .9); c.codo('L', .7, .1, -.6); c.codo('R', -.8, -.3, -.3); c.pon('gR', .7); },
  // Se agacha hasta la altura del objeto, lo agarra y se levanta con él
  roba(c, p, h, x) { const k = h.prog || 0, a = clamp(x.alt ?? h.alt ?? .6, .05, 1.7), z = x.lejos ?? .46, g = suave(0, .28, k) - suave(.72, 1, k) * .75, f = clamp((.95 - a) / .9, 0, 1) * g, s = (x.ancho ?? .3) / 2; c.k = 9; c.mas('cy', -.46 * f); c.mas('tx', .62 * f + .18 * g); c.mas('hx', .2 * g - .2 * f); const y = a + suave(.72, 1, k) * (1 - a) * .7; c.mano('L', s, y + .05, z, .4 + .6 * g); c.mano('R', -s, y + .05, z, .4 + .6 * g); c.codo('L', .8, -.4, -.4); c.codo('R', -.8, -.4, -.4); c.pon('rod', .3 * f); const t = S(p.T * 9) * .02 * g; c.mas('Lz', t); c.mas('Rz', -t); },
  suelta(c, p) { const k = 1 - clamp(p.te / .5, 0, 1); c.k = 18; c.mano('L', .34, 1.05, .3, k); c.mano('R', -.34, 1.05, .3, k); c.mas('tx', -.12 * k); },
  susto(c, p) { const k = Math.exp(-p.te * 1.6); c.k = 20; c.mas('tx', -.24 * k); c.mas('cz', -.09 * k); c.mas('cy', -.08 * k); c.mas('hx', -.15 * k); c.mano('L', .36, 1.5, .28, k); c.mano('R', -.36, 1.56, .24, k); c.codo('L', .9, -.5, -.2); c.codo('R', -.9, -.5, -.2); },
  tropieza(c, p) { const k = clamp(p.te / .45, 0, 1); c.k = 16; c.mas('px', .5 * k); c.mas('tx', .25 * k); c.mas('cy', -.15 * k); c.mano('L', .26, 1.05 - .3 * k, .6); c.mano('R', -.28, 1.2 - .4 * k, .55); c.mas('hx', -.4 * k); },
  rinde(c, p) { const t = S(p.T * 13) * .012 + S(p.T * 7.3) * .01; c.k = 11; c.mano('L', .38, 1.62 + t, .16); c.mano('R', -.39, 1.6 - t, .18); c.codo('L', .7, -.9, -.1); c.codo('R', -.7, -.9, -.1); c.mas('tx', -.03); c.mas('hx', .08); c.mas('cy', -.03); },
  rodillas(c, p) { arrodilla(c); c.k = 8; c.mano('L', .1, 1.21, -.13); c.mano('R', -.08, 1.23, -.14); c.codo('L', .95, .1, .15); c.codo('R', -.95, .1, .15); c.mas('hx', .28); c.mas('tx', .08); },
  esposado(c, p, h, x) { const k = h.ar?.k ?? 1; c.k = 9; if (p.dero) arrodilla(c, 1 - suave(.62, .95, k)); const b = suave(.05, .4, k), y = p.dero ? -.41 * (1 - suave(.62, .95, k)) : 0; if (b < 1) { c.mano('L', .3 - .25 * b, 1.68 + y - .74 * b, .1 - .29 * b); c.mano('R', -.3 + .25 * b, 1.68 + y - .76 * b, .1 - .3 * b); c.codo('L', .95, 0, -.4 * b); c.codo('R', -.95, 0, -.4 * b); } else { esposas(c); c.mas('Ly', y); c.mas('Ry', y); } c.mas('tx', .14 * b); c.mas('hx', .3); },
  escoltado(c, p) { esposas(c); c.mas('tx', .2); c.mas('hx', .3); c.mas('cy', -.03); },
  atado(c, p) { arrodilla(c); esposas(c); c.mas('Ly', -.41); c.mas('Ry', -.41); c.mas('tx', .18); c.mas('hx', .34); c.mas('hy', .3 * S(p.T * .7)); },
  auto(c, p, h, x) { const k = x.sube ?? 1, d = suave(.05, .4, k), s = suave(.3, .8, k); c.k = 12; c.pon('lib', s > .2 ? 1 : 0); c.mas('cy', -.16 * d - .3 * s); c.mas('tx', .5 * d * (1 - s) + .1 + .16 * s); c.mas('hx', .3 * d); c.mas('px', -.12 * s); if (s > .02) { c.pie('L', .12, .3, .36, 0, s); c.pie('R', -.12, .3, .36, 0, suave(.55, .95, k)); } if (h.ar) esposas(c); else { c.mano('L', .3, 1.05, .3, d * (1 - s)); c.mano('R', -.2, .95 - .2 * s, .36, .8 * d); } if (h.ar) { c.mas('Ly', -.35 * s); c.mas('Ry', -.35 * s); } },
  hackea(c, p) { const t = p.T; c.k = 14; c.mano('L', .13, 1.02, .3); c.mano('R', -.05 + .03 * S(t * 17), 1.09 + .012 * S(t * 23), .31 + .02 * S(t * 11)); c.codo('L', .7, -.8, -.2); c.codo('R', -.7, -.8, -.2); c.mas('hx', .42); c.mas('tx', .1); c.pon('gR', .45); },
  corta(c, p) { c.mas('tx', .06); c.mas('hx', .1); },
  selfie(c, p) { const k = suave(0, .5, p.te); c.mano('R', -.2, 1.62, .5, k); c.codo('R', -.7, -.7, 0); c.mano('L', .26, 1.45, .2, k); c.codo('L', .7, -.8, -.2); c.mas('hz', .22 * k); c.mas('hx', -.12 * k); c.mas('tz', .1 * k); c.mas('ty', .2 * k); },
  estornuda(c, p) { const u = p.te, a = suave(.2, .8, u) - suave(.85, .95, u), b = suave(.85, .95, u) - suave(1.1, 1.8, u); c.k = 20; c.mas('tx', -.2 * a + .5 * b); c.mas('hx', -.3 * a + .35 * b); },
  // policía
  alto(c, p) { c.mano('R', -.1, 1.43, .56); c.codo('R', -.6, -.8, 0); c.mano('L', .24, 1.02, .16); c.codo('L', .9, -.2, -.5); c.mas('tx', .05); c.mas('cy', -.05); },
  esposa(c, p, h, x) { c.k = 10; const y = x.baja || 0; c.mas('cy', -.05 - .3 * y); c.mas('tx', .28 + .2 * y); c.mas('hx', .2); c.mano('L', .1, 1, .33); c.mano('R', -.1, 1, .33); c.codo('L', .85, -.5, -.3); c.codo('R', -.85, -.5, -.3); c.pon('gL', .6); c.pon('gR', .6); },
  escolta(c, p) { c.k = 11; c.mas('tx', .06); c.mano('L', .1, 1.0, .36); c.mano('R', -.05, 1.2, .4); c.codo('L', .8, -.5, -.3); c.codo('R', -.85, -.5, -.2); c.pon('gL', .7); c.pon('gR', .7); },
  // cargas
  lleva1(c, p) { c.mano('R', -.24, .98, .24); c.codo('R', -.7, -.5, -.7); c.pon('gR', .7); c.mas('pz', -.02); },
  lleva2(c, p, h, x) { const s = Math.min(.34, (x.ancho ?? .4) / 2), b = S(p.marcha.f * 12.566) * .015; c.mano('L', s, .93 + b, .38); c.mano('R', -s, .93 + b, .38); c.codo('L', .7, -.6, -.4); c.codo('R', -.7, -.6, -.4); c.mas('tx', -.1); c.mas('cy', -.05); c.mas('px', -.05); c.mas('hx', .06); c.pon('gL', .6); c.pon('gR', .6); },
  // L: 1 en el piso, 0 parado. Pasa por sentado y por cuclillas, con los pies siempre en el suelo.
  piso(c, p, L, frente) {
    const a = suave(.55, 1, L), s = suave(.25, .62, L), q = suave(0, .3, L), d = frente ? 1 : -1; c.k = 22; c.pon('lib', q > .3 ? 1 : 0); c.mas('cy', -.38 * q - .39 * s); c.mas('px', d * (1.32 * a) + (1 - a) * .3 * (q - s)); c.mas('tx', (.5 * q - .3 * s) * (1 - a) - .05 * a); const z = frente ? -.62 * a - .2 * s * (1 - a) : .3 * s + .34 * a;
    c.pie('L', .13, .1 + .02 * a, z, frente ? 1.2 * a : -.2 * a, q); c.pie('R', -.14, .1 + .02 * a, z - .14 * a, frente ? 1.2 * a : -.15 * a, q); c.pon('rod', .2 * s); const e = s * (1 - a);
    if (frente) { c.mano('L', .3, .12, .35 + .25 * a, s); c.mano('R', -.3, .12, .35 + .25 * a, s); c.codo('L', .8, .6, -.2); c.codo('R', -.8, .6, -.2); c.mas('hx', -.35 * a); } else { c.mano('L', .42 + .1 * a, .1, -.18 - .1 * a, s); c.mano('R', -.4 - .12 * a, .1, -.22 - .2 * a, s); c.codo('L', .7, .5, -.4); c.codo('R', -.7, .5, -.4); c.mas('hx', .25 * a); }
    if (p.dy) { const t = p.T * 17; c.mano('L', .55, .55 + .2 * S(t), .25 * S(t * .7)); c.mano('R', -.55, .6 + .2 * S(t + 2), .25 * S(t * .8 + 1)); c.mas('Ay', .25); c.mas('By', .12); }
    if (a > .6) c.mas('hy', .25 * S(p.T * 2));
  },
};
