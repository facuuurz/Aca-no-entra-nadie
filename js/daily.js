import {LEVELS} from './data.js';
import {decode} from './save.js';

// El turno cambia a medianoche de Argentina (UTC−3). La fecha queda fija al jugar.
const DIA = 86400000, HUSO = 10800000;
// Capital según la dificultad de la casa. Una casa nueva entra sola a la rotación.
const CAPITAL = [[1,300],[2,700],[3,1350],[4,2250],[5,3300],[6,4750],[7,6500],[8,8200]];
export function capital(dif) {
  for (let i = 1; i < CAPITAL.length; i++) {
    const [a,x] = CAPITAL[i-1], [b,y] = CAPITAL[i];
    if (dif <= b) return Math.round((x + (y-x) * Math.max(0,(dif-a)/(b-a))) / 10) * 10;
  }
  return CAPITAL.at(-1)[1];
}
const azar = n => () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;

// Cada ciclo recorre todas las casas en otro orden y nunca pega la misma dos días seguidos.
export function rotacion(dia, total = LEVELS.length) {
  const orden = c => { const r = azar(7001 + c * 131), o = Array.from({length:total},(_,i)=>i); for (let i = total-1; i > 0; i--) { const j = Math.floor(r()*(i+1)); [o[i],o[j]] = [o[j],o[i]]; } return o; };
  const ciclo = Math.floor(dia/total), hoy = orden(ciclo);
  // El último del ciclo anterior se calcula con el mismo ajuste, que nunca toca la última posición.
  if (total > 2 && orden(ciclo-1)[total-1] === hoy[0]) [hoy[0],hoy[1]] = [hoy[1],hoy[0]];
  return hoy[dia - ciclo*total];
}

const MODS = [
  {id:'tormenta', n:'Tormenta', d:'Llueve toda la noche: la grava no suena.', ap:l=>({...l,ev:[...l.ev.filter(e=>e[0]!=='tormenta'),['tormenta',0,300]]})},
  {id:'niebla', n:'Niebla cerrada', d:'Las cámaras comunes ven la mitad.', ap:l=>({...l,ev:[...l.ev.filter(e=>e[0]!=='niebla'),['niebla',0,300]]})},
  {id:'final', n:'Noche de final', d:'El patrullero tarda más en llegar.', ap:l=>({...l,eta:Math.round(l.eta*1.25)})},
  {id:'ajuste', n:'Mes ajustado', d:'Arrancás con 12% menos de presupuesto.', plata:.88},
  {id:'aguinaldo', n:'Cobraste el aguinaldo', d:'Arrancás con 20% más de presupuesto.', plata:1.2},
  {id:'alergia', n:'Alergia al pelo', d:'Hoy no hay perro ni gansos.', veda:['perro','gansos']},
  {id:'silencio', n:'Bebé durmiendo', d:'Prohibido usar sirenas interiores y cumbia.', veda:['sirena_int','cumbia']},
];
const usados = sim => new Set(sim.dev.map(d=>d.t));
export const OBJETIVOS = [
  {id:'intacta', n:'Que no se lleven nada', ok:s=>s.result.stolen === 0},
  {id:'puertas', n:'Que no entre nadie', ok:s=>s.result.entered === 0},
  {id:'dos', n:'Detener al menos a dos', ok:s=>s.result.det >= 2},
  {id:'pruebas', n:'Una detención con pruebas', ok:s=>s.th.some(t=>t.end === 'detenido' && t.ev >= .5)},
  {id:'ahorro', n:'Guardar un 20% del presupuesto', ok:(s,resto,turno)=>resto >= turno.budget*.2},
  {id:'variada', n:'Usar cinco equipos distintos', ok:s=>usados(s).size >= 5},
  {id:'combo', n:'Un combo de tres sustos', ok:s=>s.result.combo >= 3},
];

export function daily(now=Date.now()) {
  const day = Math.floor((now - HUSO)/DIA), r = azar(1 + day*97), base = LEVELS[rotacion(day)];
  const mods = [];
  // Dos de cada tres guardias traen una condición especial.
  if (r() < .67) mods.push(MODS[Math.floor(r()*MODS.length)]);
  let level = {...base, veda:mods.flatMap(m=>m.veda||[])};
  for (const m of mods) if (m.ap) level = m.ap(level);
  const budget = Math.round(capital(base.dif ?? base.id) * mods.reduce((a,m)=>a*(m.plata||1),1)/10)*10;
  const bolsa = OBJETIVOS.slice(), objetivos = [];
  while (objetivos.length < 3) objetivos.push(bolsa.splice(Math.floor(r()*bolsa.length),1)[0]);
  return {
    date:new Date(day*DIA).toISOString().slice(0,10), dia:day,
    seed:1 + day % 200000, level, budget, mods, objetivos,
    prox:(day+1)*DIA + HUSO,
    save:decode(JSON.stringify({version:3,lv:base.id,max:1,money:budget,devices:[],adv:{[base.id]:1}}))
  };
}
export function cumplidos(turno, sim, resto) {
  return sim.result.win ? turno.objetivos.filter(o=>o.ok(sim,resto,turno)) : [];
}
export function score(sim, remaining, turno) {
  const r=sim.result;
  return r.win ? Math.round(1000*(1-r.lost)) + 250*r.stars + 30*r.det + Math.floor(remaining/10) + (turno ? 100*cumplidos(turno,sim,remaining).length : 0) : 0;
}

// Historial propio, separado de la campaña. Un dato roto se descarta sin tocar lo demás.
const CLAVE = 'acanoentranadie1d', entero = (v,m=1e6) => Number.isSafeInteger(v) && v >= 0 && v <= m;
const fecha = /^\d{4}-\d\d-\d\d$/, numero = f => Date.parse(f+'T00:00:00Z')/DIA;
export function registro(storage, hoy = null) {
  let hist = [];
  try { const v = JSON.parse(storage.getItem(CLAVE)); if (Array.isArray(v)) hist = v.filter(e=>e && fecha.test(e.date) && entero(e.score) && entero(e.stars,3) && entero(e.intentos) && entero(e.medallas,3)).slice(-120); } catch {}
  hist.sort((a,b)=>a.date < b.date ? -1 : 1);
  const mejor = Math.max(0,...hist.map(e=>e.score)), dias = new Set(hist.filter(e=>e.score>0).map(e=>numero(e.date)));
  let racha = 0, d = hoy ? numero(hoy) : Math.max(...dias,-1); if (hoy && !dias.has(d)) d--;
  while (dias.has(d)) { racha++; d--; }
  // Guardias defendidas en total. Nunca baja, aunque se falte un día o el historial se recorte.
  return {hist, mejor, racha, total:dias.size + (entero(hist[0]?.previas) ? hist[0].previas : 0)};
}
function recortar(hist) {
  const fuera = hist.slice(0,-120), l = hist.slice(-120);
  if (fuera.length) l[0].previas = (l[0].previas || 0) + (fuera[0].previas || 0) + fuera.filter(e=>e.score > 0).length;
  return l;
}
export function anotar(storage, turno, sim, money) {
  const r = registro(storage), pts = score(sim,money,turno), n = cumplidos(turno,sim,money).length;
  let e = r.hist.find(x=>x.date === turno.date);
  const antes = e ? e.score : 0;
  if (!e) r.hist.push(e = {date:turno.date,casa:turno.level.id,score:0,stars:0,intentos:0,medallas:0});
  e.intentos++; e.score = Math.max(e.score,pts); e.stars = Math.max(e.stars,sim.result.stars); e.medallas = Math.max(e.medallas,n);
  try { storage.setItem(CLAVE,JSON.stringify(recortar(r.hist))); } catch {}
  return {...registro(storage,turno.date), puntos:pts, antes, objetivos:n, record:pts > antes};
}
