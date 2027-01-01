// Carteles sobre los ladrones: miedo y acción son dos barras distintas y pueden verse a la vez.
// La primera mitad son reglas puras (se prueban en Node). La segunda dibuja.
export const ESTADOS = [
  { hasta: 20, id: 'tranquilo', n: 'Tranquilo', marcas: 1 }, { hasta: 40, id: 'inquieto', n: 'Inquieto', marcas: 2 },
  { hasta: 60, id: 'nervioso', n: 'Nervioso', marcas: 3 }, { hasta: 80, id: 'asustado', n: 'Asustado', marcas: 4 },
  { hasta: 99, id: 'aterrorizado', n: 'Aterrorizado', marcas: 5 }, { hasta: 100, id: 'huida', n: 'Huida por miedo', marcas: 6 },
];
export const porciento = f => Math.max(0, Math.min(100, f >= 100 ? 100 : Math.min(99, Math.round(f || 0))));
export const estadoMiedo = f => ESTADOS.find(e => porciento(f) <= e.hasta);
const HUIDA = { miedo: 'Huye por miedo', 'policía': 'Huye de la policía', paciencia: 'Se cansó y se va', amanecer: 'Huye porque amanece' };
const ARRESTO = { rinde: 'Manos arriba', rodillas: 'Se entregó', esposa: 'Lo están esposando', escolta: 'Va detenido al patrullero', sube: 'Sube al patrullero', auto: 'Detenido' };
const ABERTURA = { door: 'puerta', window: 'ventana', sliding: 'ventanal', sky: 'claraboya', pipe: 'caño' };

// Lo que hace en este momento. `prog` es null cuando la acción no tiene avance medible.
export function accion(h, ops = []) {
  const p = h.prog > 0 ? Math.min(100, Math.round(h.prog * 100)) : null, que = ABERTURA[ops[h.op]?.t] || 'entrada';
  if (h.ar) return { n: ARRESTO[h.ar.ph] || 'Detenido', p: ['esposa'].includes(h.ar.ph) ? Math.round((h.ar.k || 0) * 100) : null, tipo: 'det' };
  if (h.st === 'detenido') return { n: 'Detenido', p: null, tipo: 'det' };
  if (h.fall > 0) return { n: 'En el piso', p: null, tipo: 'mal' };
  if (h.act === 'baila' || h.an === 'baila') return { n: 'Bailando', p: null, tipo: 'mal' };
  if (h.stun) return { n: 'Aturdido', p: null, tipo: 'mal' };
  const T = { fuerza: 'Forzando ' + que, roba: 'Agarrando algo', corta: 'Cortando la luz', hackea: 'Hackeando el WiFi', trepa: 'Trepando' + (h.pk === 'pipe' ? ' el caño' : ''), salta: h.bajo ? 'Saltando el murete' : 'Saltando la ventana', abre: 'Abriendo la ' + (que === 'entrada' ? 'puerta' : que), suelta: 'Tirando lo robado', selfie: 'Sacándose una selfie', estornuda: 'Estornudando', escalera: 'Usando la escalera' }[h.act || h.st];
  if (T) return { n: T, p, tipo: 'acc' };
  if (h.flee === 'miedo' && h.fear >= 100) return { n: 'Escapando', p: null, tipo: 'huye' };
  if (h.flee) return { n: HUIDA[h.flee] || 'Está huyendo', p: null, tipo: 'huye' };
  if (h.carry?.length) return { n: 'Se lleva ' + (h.carry.length > 1 ? h.carry.length + ' cosas' : 'algo tuyo'), p: null, tipo: 'mal' };
  return null;
}

// Qué mostrar de un ladrón. Nunca aparece uno sin descubrir. Si se lo pierde de vista queda su
// último lugar conocido unos segundos, sin actualizar datos que el jugador ya no puede saber.
export const RECUERDO = 5;
export function presencia(h, mem, t) {
  if (h.st === 'fin' || h.ar?.ph === 'auto' || !h.known) return { ver: 0, mem: null };
  const visto = h.visto ?? h.seen > 0;
  if (visto || h.st === 'detenido' || h.ar || h.act === 'hackea') return { ver: 1, mem: { t, h } };
  if (mem && t >= mem.t && t - mem.t < RECUERDO) return { ver: .55, mem, viejo: 1 };
  return { ver: 0, mem: null };
}
export const escala = d => Math.max(.74, Math.min(1.08, 1.18 - .021 * Math.max(0, d - 6)));

// Acomoda cajas centradas en x y apoyadas en y. Las más cercanas mandan, las otras suben o se corren.
export function acomodar(cajas, W, H, evitar = []) {
  const puestas = evitar.map(z => ({ x0: z.x, x1: z.x + z.w, y0: z.y, y1: z.y + z.h })), toca = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  for (const c of [...cajas].sort((a, b) => a.d - b.d)) {
    const poner = (x, y) => ({ x0: x - c.w / 2, x1: x + c.w / 2, y0: y - c.h, y1: y }), cabe = r => r.x0 >= 0 && r.x1 <= W && r.y0 >= 0 && r.y1 <= H && !puestas.some(p => toca(r, p));
    const cx = Math.max(c.w / 2 + 2, Math.min(W - c.w / 2 - 2, c.x)), cy = Math.max(c.h + 2, Math.min(H - 2, c.y)); let r = poner(cx, cy), mejor = null;
    if (cabe(r)) mejor = r;
    else {
      let m = 1e9; const xs = [cx], ys = [cy];
      for (const p of puestas) { ys.push(p.y0 - 3, p.y1 + c.h + 3); xs.push(p.x0 - c.w / 2 - 3, p.x1 + c.w / 2 + 3); }
      for (const y of ys) for (const x of xs) { const q = poner(x, y), k = Math.hypot((x - cx) * 1.3, y - cy) + (y > cy ? 40 : 0); if (k < m && cabe(q)) { m = k; mejor = q; } }
    }
    r = mejor || r; c.px = (r.x0 + r.x1) / 2; c.py = r.y1; c.libre = !!mejor; puestas.push(r);
  }
  return cajas;
}

// ---------- dibujo
const caras = { tranquilo: 'M5 9.5q3 2.2 6 0', inquieto: 'M5 10h6', nervioso: 'M5 10.5l1.5-1 1.5 1 1.5-1 1.5 1', asustado: 'M5 11q3-2.6 6 0', aterrorizado: 'M6 10.5a2 1.6 0 1 0 4 0a2 1.6 0 1 0-4 0', huida: 'M5.6 11a2.4 2 0 1 0 4.8 0a2.4 2 0 1 0-4.8 0' };
const svg = id => `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7"/><circle cx="5.6" cy="6.2" r=".9"/><circle cx="10.4" cy="6.2" r=".9"/><path d="${caras[id]}"/></svg>`;
export class Etiquetas {
  // proyectar(x, y, z) → [px, py, delante, distancia]
  constructor(capa, { nombre, nivel, tocar }) { this.capa = capa; this.nombre = nombre; this.nivel = nivel; this.tocar = tocar; this.l = []; }
  limpiar() { for (const q of this.l) { q?.e.remove(); q?.y.remove(); q?.hilo.remove(); } this.l = []; for (const y of this.voz || []) y?.remove(); this.voz = []; }
  // Globos de la policía
  policia(cops, proyectar, th = []) { cops.forEach((c, i) => { let y = (this.voz ||= [])[i]; if (!c.say || !c.vis) { if (y) y.hidden = true; return; } if (!y) { y = this.voz[i] = document.createElement('div'); y.className = 'say cana'; this.capa.append(y); } const [x, q, ok] = proyectar(c.x, c.y + 2.1, c.z); y.hidden = !ok; if (y.textContent !== c.say) y.textContent = c.say; const t = th[c.th], lado = t?.say ? (proyectar(t.x, t.y + 2, t.z)[0] > x ? -1 : 1) : 0; y.style.transform = `translate(${x + lado * 96}px,${q - 6 + Math.abs(lado) * 34}px) translate(-50%,-100%)`; }); }
  crear(i, h) {
    const e = document.createElement('button'); e.type = 'button'; e.className = 'tag'; e.dataset.t = this.nivel(h.id); e.tabIndex = -1; e.onclick = () => this.tocar(i);
    e.innerHTML = '<b class="nm"></b><span class="mi"><i class="cara"></i><em></em></span><span class="barra miedo"><u></u></span><span class="ac"></span><span class="barra acto"><u></u></span>';
    const y = document.createElement('div'); y.className = 'say'; y.hidden = true; const hilo = document.createElement('div'); hilo.className = 'hilo'; hilo.hidden = true;
    this.capa.append(hilo, e, y); const s = q => e.querySelector(q);
    return this.l[i] = { e, y, hilo, nm: s('.nm'), cara: s('.cara'), mi: s('.mi em'), bm: s('.miedo'), bmu: s('.miedo u'), ac: s('.ac'), ba: s('.acto'), bau: s('.acto u'), mem: null, f: h.fear, id: '' };
  }
  pintar(q, h, k, viejo, dt) {
    const meta = porciento(h.fear); q.f += (h.fear - q.f) * Math.min(1, dt * 9); if (Math.abs(q.f - h.fear) < .4) q.f = h.fear;
    const E = estadoMiedo(h.fear), n = this.nombre(h.id); if (q.nm.textContent !== n) q.nm.textContent = n;
    if (q.id !== E.id) { q.id = E.id; q.cara.innerHTML = svg(E.id); q.e.dataset.m = E.id; }
    const tx = `Miedo ${meta} % · ${E.n}`; if (q.mi.textContent !== tx) q.mi.textContent = tx;
    q.bmu.style.transform = `scaleX(${Math.min(1, q.f / 100)})`;
    const A = viejo ? { n: 'Lo perdiste de vista', p: null, tipo: 'viejo' } : accion(h, this.ops); q.ac.hidden = !A; q.ba.hidden = !A || A.p == null;
    if (A) { const s = A.p == null ? A.n : `${A.n} ${A.p} %`; if (q.ac.textContent !== s) q.ac.textContent = s; q.ac.dataset.k = A.tipo; if (A.p != null) q.bau.style.transform = `scaleX(${A.p / 100})`; }
    q.e.classList.toggle('viejo', !!viejo); q.e.style.opacity = k;
  }
  // Devuelve los descubiertos que quedaron fuera de la pantalla, para las flechas del borde.
  actualizar(foto, { proyectar, W, H, evitar = [], ops = [], dt = .016, seguido = -1 }) {
    this.ops = ops; const cajas = [], fuera = [];
    foto.th.forEach((h, i) => {
      let q = this.l[i]; const P = presencia(h, q?.mem, foto.t); if (!P.ver) { if (q) { q.mem = null; q.e.hidden = q.y.hidden = q.hilo.hidden = true; } return; }
      q ||= this.crear(i, h); q.mem = P.mem; const v = P.mem.h, [x, y, ok, d] = proyectar(v.x, v.y + (v.fall > 0 || v.ar?.ph === 'rodillas' ? 1.3 : 2.05), v.z), en = ok && x > -30 && x < W + 30 && y > -10 && y < H + 60;
      if (!en) { q.e.hidden = q.y.hidden = q.hilo.hidden = true; fuera.push({ i, h: v }); return; }
      this.pintar(q, v, P.ver, P.viejo, dt); q.e.classList.toggle('sigue', seguido === i); q.e.hidden = false; const k = escala(d) * (this.zoom || 1);
      if (!q.w || q.k0 !== q.ac.textContent + q.ba.hidden) { q.k0 = q.ac.textContent + q.ba.hidden; q.w = q.e.offsetWidth; q.h = q.e.offsetHeight; }
      cajas.push({ q, v, viejo: P.viejo, x, y, d, k, w: q.w * k, h: q.h * k });
    });
    this.policia(foto.police?.cops || [], proyectar, foto.th);
    acomodar(cajas, W, H, evitar);
    for (const c of cajas) {
      const { q } = c, s = Math.min(1, dt * 14); q.x = q.x == null || Math.abs(q.x - c.px) > 160 ? c.px : q.x + (c.px - q.x) * s; q.py = q.py == null || Math.abs(q.py - c.py) > 160 ? c.py : q.py + (c.py - q.py) * s;
      q.e.style.transform = `translate(${q.x.toFixed(1)}px,${q.py.toFixed(1)}px) translate(-50%,-100%) scale(${c.k.toFixed(3)})`;
      const dx = c.x - q.x, dy = c.y - q.py, D = Math.hypot(dx, dy); q.hilo.hidden = D < 16; if (D >= 16) q.hilo.style.transform = `translate(${q.x}px,${q.py}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${D})`;
      const habla = c.v.say && !c.viejo; q.y.hidden = !habla; if (habla) { q.y.textContent = c.v.say; q.y.style.transform = `translate(${q.x}px,${q.py - c.h - 8}px) translate(-50%,-100%)`; }
    }
    return fuera;
  }
}
