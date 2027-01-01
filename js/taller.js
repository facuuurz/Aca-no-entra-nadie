// Ficha del equipo elegido y taller de mejoras. Los dos cobran por el mismo camino.
import { DEV } from './data.js';
import { $, G, OP, esc, fmt, plural, have, fijo, toast, confirmar, guardarOpciones, angosta, mobile, persist, tecla } from './comun.js';
import { nivel, proxima, presupuesto, mejorar, mejorables, deTipo, reventa, invertido, desgaste, NIVEL_MAX } from './mejoras.js';
import { numeros, antesDespues, pastillas } from './fichas.js';
import { dondeEsta } from './cobertura.js';
import { ico } from './iconos.js';
import { A } from './audio.js';
import { girar, miniatura } from './miniaturas.js';
import { marcarTarjetas, tocarTarjeta } from './catalogo.js';
import { casa, noVa } from './campania.js';
import { contra, combina, falta } from './relaciones.js';
import { cambio, refrescar, elegir, vender, mover, tomar, cancelar, soltar, localizar, pintarMarcas, mostrarCobertura, hud } from './planificar.js';

const baja = t => DEV[t].n.toLowerCase();
// Qué hace, para qué rinde y qué le falta. Se ve antes y después de comprarlo.
const TECHO = `<svg class="dib" viewBox="0 0 240 96" role="img" aria-label="Un ladrón trepa la pared, camina por el techo y baja por la claraboya"><path class="ca" d="M24 90V46h150v44M12 48 99 14l87 34"/><path class="cl" d="m112 19 26 10-6 9-26-10z"/><path class="fl" d="M206 88V34q0-8-8-10l-40-2q-24-2-36 8v34m-8-9 8 10 8-10"/><circle cx="206" cy="84" r="6"/></svg>`;
const explica = (t, d) => {
  const D = DEV[t], S = G.save, sin = noVa(G.L, D), f = !sin && falta(t, S), con = sin ? [] : combina(t, S, x => DEV[x].u <= (G.L.eq ?? G.L.id) && !noVa(G.L, DEV[x]));
  return `${sin ? `<div class="error">Esta casa no tiene ${sin}, así que acá no sirve. Lo vas a poder usar en otras.</div>` : ''}${D.on === 'sky' ? TECHO : ''}<dl class="fi"><dt>Para qué sirve</dt><dd>${esc(D.uso)}</dd><dt class="v">Ventaja</dt><dd>${esc(D.ven)}</dd><dt class="r">Debilidad</dt><dd>${esc(D.deb)}</dd><dt>Rinde contra</dt><dd>${esc(contra(t))}</dd></dl>${f ? `<div class="aviso">${d ? '' : 'Cuando lo pongas: '}${esc(f.m)}${DEV[f.t].u <= (G.L.eq ?? G.L.id) ? `<button data-ir="${f.t}">Ver ${esc(baja(f.t))}</button>` : ''}</div>` : ''}${con.length ? `<p class="nota">Se lleva bien con ${con.map(x => `<button class="lk" data-ir="${x}">${esc(baja(x))}</button>`).join(' y ')}.</p>` : ''}`;
};
const tablaCambios = (t, lv) => { const f = antesDespues(G.save, t, lv).filter(x => x[3]); return f.length ? `<table class="cmpT">${f.map(([k, a, b]) => `<tr><th>${esc(k)}</th><td class="de">${a}</td><td class="a">${b}</td></tr>`).join('')}</table>` : ''; };
const licencia = t => { const l = G.save.lic?.[t]; return l > 1 ? `<p class="nota">Ya habías pagado esta mejora para todo el modelo: los que compres nacen en nivel ${l}.</p>` : ''; };

// ---------- cobrar
export async function pagar(uids) {
  if (G.tutor && !G.tutor.deja('mejorar')) return false;
  const S = G.save, q = presupuesto(S, uids), n = q.sirve.length; G.errT = '';
  if (!n) { fallo(uids.length ? 'Lo que elegiste ya está al máximo.' : 'Primero elegí qué equipos querés mejorar.'); return false; }
  if (!q.alcanza) { fallo(`Te faltan ${fmt(q.total - S.money)}: cuesta ${fmt(q.total)} y tenés ${fmt(S.money)}. No se cobró nada.`); return false; }
  const tipos = [...new Set(q.sirve.map(d => d.t))], que = n === 1 ? baja(tipos[0]) : tipos.length === 1 ? `${n} equipos «${DEV[tipos[0]].n}»` : `${n} equipos`;
  if (n > 3 && !await confirmar({ titulo: `¿Mejorar ${n} equipos?`, texto: `Vas a pagar <b>${fmt(q.total)}</b> y te quedan <b>${fmt(S.money - q.total)}</b>. ${q.no.length ? plural(q.no.length, 'elegido ya está', 'elegidos ya están') + ' al máximo y no se cobra. ' : ''}Podés deshacerlo antes de la noche.`, si: 'Mejorar por ' + fmt(q.total) })) return false;
  const r = cambio('mejorar ' + que, () => mejorar(S, uids, S.lv)); if (!r.ok) { fallo('No se pudo completar la compra. No se cobró nada.'); return false; }
  A.play('up', .5); A.ok(); for (const v of G.V.dv.values()) if (uids.includes(v.d.uid)) v.pop = 1; toast(n === 1 ? `${DEV[tipos[0]].n} subió a nivel ${nivel(r.sirve[0])}` : `Mejoraste ${n} equipos por ${fmt(q.total)}`); await refrescar(); if (!$('insp').hidden && G.sel) ficha(G.sel.t, G.sel); return true;
}
function fallo(m) { A.no(); G.errT = m; if (!$('taller').hidden) pintarTaller(); else if (!$('insp').hidden && G.insT) ficha(G.insT, G.sel); else toast(m, 1); G.errT = ''; }
const error = () => G.errT ? `<div class="error" role="alert">${esc(G.errT)}</div>` : '';

// ---------- ficha
export function cerrarFicha() { $('insp').hidden = true; $('insp').innerHTML = ''; G.insT = null; marcarTarjetas(); }
export function ficha(t, d) {
  const S = G.save, D = DEV[t], lv = d ? nivel(d) : S.lic?.[t] || 1, p = d && proxima(d), caja = $('insp'); if (!$('taller').hidden) return; const igual = caja.dataset.k === t + lv + (d?.uid || '') && !caja.hidden, y = igual ? caja.scrollTop : 0; G.insT = t; caja.dataset.k = t + lv + (d?.uid || '');
  let h = `<div class="cab"><h3>${esc(D.n)}</h3><button class="x" data-x="1" aria-label="Cerrar la ficha">${ico('cruz')}</button></div>`;
  if (d) {
    const otros = mejorables(S, t), todos = presupuesto(S, otros.map(o => o.uid)); h += `<p class="uid">Equipo n.º ${d.uid} · ${esc(dondeEsta(G.grid, d))}<br>Nivel ${lv} ${pastillas(lv, !!p)}</p>`;
    h += error(); if (!OP.tut.mej && !G.tutor && p) h += pasos();
    if (p) { h += `<div class="sube ${p.precio > S.money ? '' : 'top'}"><h4>${esc(p.nombre)}</h4><p>${esc(p.que)}.</p>${tablaCambios(t, lv)}<div class="fila"><button class="btn" data-up="uno">Mejorar este · ${fmt(p.precio)}</button>${otros.length > 1 ? `<button class="btn sec" data-up="todos">Los ${otros.length} de este modelo · ${fmt(todos.total)}</button><button class="btn sec" data-ta="${t}">Elegir cuáles</button>` : ''}</div>${p.precio > S.money ? `<p class="nota">Te faltan ${fmt(p.precio - S.money)}.</p>` : ''}</div>`; } else h += '<div class="sube"><h4>Al máximo</h4><p>Este equipo ya tiene todas sus mejoras.</p></div>';
    h += explica(t, d);
  } else { h += `<canvas class="giro" width="240" height="150"></canvas>` + explica(t); if ((mobile || angosta() || fijo(t)) && !noVa(G.L, D)) h += `<div class="fila" style="margin-bottom:12px"><button class="btn" data-put="${t}">${fijo(t) ? 'Instalar' : 'Colocar'} · ${fmt(D.p)}</button></div>`; }
  h += `<dl class="st">${numeros(S, t, lv).map(s => `<dt>${s[0]}</dt><dd>${s[1]}</dd>`).join('')}</dl>`;
  if (!d) h += `<details><summary>Mejoras que admite</summary><ul>${D.up.map(u => `<li><b>${esc(u[0])}</b>, ${fmt(u[1])}. ${esc(u[2])}</li>`).join('')}</ul></details>`; h += licencia(t);
  if (desgaste(S, t, lv)) h += '<p class="nota">La banda ya le tomó la mano a este modelo. Cada nivel que le sumes compensa un 25 %.</p>';
  if (d) {
    if (D.mount === 'wall' && D.fov < 360) h += `<label>Apuntar<input type="range" id="iAim" min="-75" max="75" value="${Math.round((d.r - d.wr) * 57.3)}"></label>`; if (D.w && !D.batt && S.devices.some(e => e.t === 'ups')) h += `<label><input type="checkbox" id="iUps" ${d.ups !== false ? 'checked' : ''}> Enchufado a la UPS</label>`;
    h += `<div class="fila">${fijo(t) ? '' : `<button class="btn sec" data-mv="1">Mover</button>`}<button class="btn sec" data-sell="1">Quitar · +${fmt(reventa(d))}</button></div>`;
    const st = d.st, hi = d.hist || []; h += `<details><summary>Rendimiento e historial</summary>${st?.n ? `<ul><li>${plural(st.n, 'noche trabajada', 'noches trabajadas')}</li><li>Dio la alerta ${plural(Math.round(st.a), 'vez', 'veces')}</li><li>Aportó ${Math.round(st.c)} puntos de defensa (${Math.round(st.c / st.n)} por noche)</li></ul>` : '<p class="nota">Todavía no pasó ninguna noche.</p>'}<ul><li>Costó ${fmt(D.p)}${invertido(d) ? ` y le pusiste ${fmt(invertido(d))} en mejoras` : ''}</li>${hi.map(([n, pr, c]) => `<li>Nivel ${n} por ${fmt(pr)} en ${esc(casa(c)?.n || 'otra casa')}</li>`).join('')}</ul></details><p class="nota">Al quitarlo o al mudarte recuperás todo lo invertido.</p>`;
  }
  caja.innerHTML = h; caja.hidden = false; caja.scrollTop = y; const gi = caja.querySelector('.giro'); if (gi) girar(t, gi, lv);
  const a = $('iAim'); if (a) { let r0 = null; a.oninput = () => { r0 ??= d.r; d.r = d.wr + a.value / 57.3; G.V.setDevices(S.devices); mostrarCobertura(); }; a.onchange = () => { const r = d.r; if (r0 != null) d.r = r0; r0 = null; cambio('apuntar ' + baja(t), () => { d.r = r; }); persist(); mostrarCobertura(); }; } const u = $('iUps'); if (u) u.onchange = () => { cambio('enchufe de ' + baja(t), () => { d.ups = u.checked; }); hud(); persist(); }; marcarTarjetas();
}
const pasos = () => `<div class="pasos"><b>Cada equipo se mejora por separado</b><ol><li>Elegí uno, varios con Ctrl y clic, o un recuadro con Shift y arrastrar.</li><li>Fijate el total antes de pagar.</li><li>Los que no elegiste quedan como estaban.</li></ol><button data-tut="1">Entendido</button></div>`;

// ---------- selección múltiple
export function barraSeleccion() {
  let b = $('selb'); const n = G.elegidos.size; if (n < 2 || !$('taller').hidden || G.ph !== 'plan' || G.pick) { b?.remove(); return; } if (!b) { b = document.createElement('div'); b.id = 'selb'; b.className = 'pan'; document.body.append(b); }
  const q = presupuesto(G.save, [...G.elegidos]); b.innerHTML = `<span>${n} elegidos</span>${q.sirve.length ? `<button class="btn" data-a="up">Mejorar ${q.sirve.length < n ? q.sirve.length : ''} · ${fmt(q.total)}</button>` : ''}<button class="btn sec" data-a="ta">Ver en el taller</button><button class="btn sec" data-a="no">Quitar</button><button class="btn sec" data-a="x" aria-label="Soltar la selección">${ico('cruz')}</button>`;
  b.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, l = [...G.elegidos]; if (a === 'up') pagar(l); if (a === 'ta') { const ts = new Set(G.save.devices.filter(d => G.elegidos.has(d.uid)).map(d => d.t)); abrirTaller(ts.size === 1 ? [...ts][0] : 'elegidos'); } if (a === 'no') vender(l); if (a === 'x') cancelar(); };
}

// ---------- taller
export function abrirTaller(t = null) { if (G.ph !== 'plan') return; soltar(); cerrarFicha(); G.tal = t; $('taller').hidden = false; if (t && t !== 'elegidos') elegir([...G.elegidos].filter(u => G.save.devices.some(d => d.uid === u && d.t === t && proxima(d)))); pintarTaller(); $('taller').querySelector('button')?.focus({ preventScroll: true }); }
export function cerrarTaller() { if ($('taller').hidden) return; $('taller').hidden = true; G.tal = null; G.compatibles = null; barraSeleccion(); pintarMarcas(); }
export function pintarTaller() {
  const S = G.save, c = $('taller'), t = G.tal, y = c.querySelector('.rollo')?.scrollTop || 0; barraSeleccion(); if (!t) { G.compatibles = null; pintarMarcas(); lista(c); return; }
  const junta = t === 'elegidos', eq = junta ? S.devices.filter(d => G.elegidos.has(d.uid)) : deTipo(S, t), puede = eq.filter(proxima); if (!eq.length) { G.tal = null; pintarTaller(); return; } G.compatibles = puede.map(d => d.uid); pintarMarcas();
  const el = eq.filter(d => G.elegidos.has(d.uid)), q = presupuesto(S, el.map(d => d.uid)), cuartos = new Map(); for (const d of eq) { const k = dondeEsta(G.grid, d); if (!cuartos.has(k)) cuartos.set(k, []); cuartos.get(k).push(d); }
  const niveles = junta ? [] : [...new Set((el.length ? q.sirve : puede).map(nivel))].sort(); let h = `<div class="cab"><h3>${junta ? 'Equipos elegidos' : esc(DEV[t].n)}</h3><button class="x" data-vo="1" aria-label="Ver todos los modelos">${ico('volver')}</button><button class="x" data-ce="1" aria-label="Cerrar el taller">${ico('cruz')}</button></div><div class="rollo">${error()}${OP.tut.mej || G.tutor ? '' : pasos()}`;
  for (const n of niveles) { const u = DEV[t].up[n - 1]; h += `<div class="sube top"><h4>De nivel ${n} a ${n + 1}: ${esc(u[0])}</h4><p>${esc(u[2])}. ${fmt(u[1])} por equipo.</p>${tablaCambios(t, n)}</div>`; } if (!junta) h += licencia(t);
  h += `<div class="rap"><button data-r="todos">Todos</button><button data-r="nada">Ninguno</button>${new Set(puede.map(nivel)).size > 1 ? '<button data-r="n1">Solo nivel 1</button>' : ''}<button data-r="plata">Los que me alcanzan</button></div>`;
  let i = 0; for (const [k, l] of cuartos) { const p = l.filter(proxima), on = p.length && p.every(d => G.elegidos.has(d.uid)); h += `<label class="cuarto"><input type="checkbox" data-cu="${i++}" data-u="${p.map(d => d.uid)}" ${on ? 'checked' : ''} ${p.length ? '' : 'disabled'}>${esc(k)}</label>`; for (const d of l) { const x = proxima(d), lv = nivel(d); h += `<div class="eq ${x ? '' : 'max'}"><input type="checkbox" id="eq${d.uid}" data-e="${d.uid}" ${G.elegidos.has(d.uid) ? 'checked' : ''} ${x ? '' : 'disabled'}><label for="eq${d.uid}">${junta ? esc(DEV[d.t].n) + ' ' : ''}n.º ${d.uid} ${pastillas(lv, !!x)}<small>${x ? `Nivel ${lv}, pasa a ${lv + 1}` : 'Al máximo'}</small></label><span class="p num">${x ? fmt(x.precio) : ''}</span><button class="loc" data-lo="${d.uid}" aria-label="Buscar el n.º ${d.uid} en la casa" title="Buscarlo en la casa">${ico('mira')}</button></div>`; } }
  h += `</div><div class="pago"><div class="total num">${fmt(q.total)}<small>${q.sirve.length ? `${plural(q.sirve.length, 'equipo', 'equipos')} de ${eq.length}<br>${q.alcanza ? 'Te quedan ' + fmt(S.money - q.total) : 'Te faltan ' + fmt(q.total - S.money)}` : 'Elegí cuáles mejorar'}</small></div><button class="btn" data-pagar="1" style="width:100%" ${q.sirve.length ? '' : 'disabled'}>${q.sirve.length ? `Mejorar ${q.sirve.length === 1 ? 'el elegido' : 'los ' + q.sirve.length + ' elegidos'}` : 'Mejorar'}</button></div>`;
  c.innerHTML = h; c.querySelector('.rollo').scrollTop = y;
}
function lista(c) {
  const S = G.save, tipos = [...new Set(S.devices.map(d => d.t))].map(t => ({ t, l: deTipo(S, t), p: mejorables(S, t) })).sort((a, b) => !!b.p.length - !!a.p.length || desgaste(S, b.t) - desgaste(S, a.t) || b.l.length - a.l.length);
  c.innerHTML = `<div class="cab"><h3>Taller de mejoras</h3><button class="x" data-ce="1" aria-label="Cerrar el taller">${ico('cruz')}</button></div><div class="rollo">${OP.tut.mej || G.tutor ? '' : pasos()}${tipos.map(({ t, l, p }) => { const pr = Math.min(...p.map(d => proxima(d).precio)), pn = p[0] && proxima(p[0]); return `<button class="modelo" data-mo="${t}"><canvas width="240" height="150" data-t="${t}"></canvas><span><b>${esc(DEV[t].n)}</b><small>${plural(l.length, 'instalado', 'instalados')}${p.length ? `${l.length > 1 ? `, ${p.length === l.length ? 'todos' : p.length} para mejorar` : ''}. ${esc(pn.nombre)}: ${esc(pn.que.toLowerCase())}` : ', al máximo'}${desgaste(S, t) ? '. La banda ya lo conoce' : ''}</small></span><span class="num">${p.length ? 'desde<br>' + fmt(pr) : ''}</span></button>`; }).join('') || '<p class="nota" style="padding:18px 0">Todavía no hay nada para mejorar. Poné un equipo y volvé.</p>'}</div>`; c.querySelectorAll('canvas').forEach(x => miniatura(x.dataset.t, x));
}
export function instalarTaller() {
  const tuto = e => { if (!e.target.closest('[data-tut]')) return false; OP.tut.mej = 1; guardarOpciones(); return true; };
  $('insp').onclick = e => { if (tuto(e)) { ficha(G.insT, G.sel); return; } const u = e.target.closest('[data-up]')?.dataset.up, d = G.sel; if (u && d) pagar(u === 'uno' ? [d.uid] : mejorables(G.save, d.t).map(x => x.uid)); if (e.target.closest('[data-sell]') && d) vender([d.uid]); if (e.target.closest('[data-mv]') && d) mover(d); const pt = e.target.closest('[data-put]'), ir = e.target.closest('[data-ir]'); if (pt) tomar(pt.dataset.put); if (ir) { const t = ir.dataset.ir, c = DEV[t].cat; if (!document.querySelector(`#cards .card[data-t="${t}"]`)) document.querySelector(`#tabs [data-c="${c}"]`)?.click(); tocarTarjeta(t); document.querySelector(`#cards .card[data-t="${t}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); return; } if (e.target.closest('[data-x]')) cancelar(); const ta = e.target.closest('[data-ta]'); if (ta) abrirTaller(ta.dataset.ta); };
  $('taller').onclick = e => {
    if (tuto(e)) { pintarTaller(); return; } const q = s => e.target.closest(s), S = G.save; if (q('[data-ce]')) { cerrarTaller(); elegir([]); return; } if (q('[data-vo]')) { G.tal = null; elegir([]); return; } const mo = q('[data-mo]'); if (mo) { A.tick(); G.tal = mo.dataset.mo; elegir([]); return; } const lo = q('[data-lo]'); if (lo) { const d = S.devices.find(x => x.uid === +lo.dataset.lo), estaba = G.elegidos.has(d.uid); A.tick(); localizar(d); if (!proxima(d) && !estaba) setTimeout(() => { G.elegidos.delete(d.uid); pintarMarcas(); }, 2500); pintarTaller(); return; }
    const r = q('[data-r]')?.dataset.r; if (r) { A.tick(); const p = (G.tal === 'elegidos' ? S.devices.filter(d => (G.compatibles || []).includes(d.uid)) : mejorables(S, G.tal)); let l = r === 'nada' ? [] : p; if (r === 'n1') l = p.filter(d => nivel(d) === 1); if (r === 'plata') { let m = S.money; l = [...p].sort((a, b) => proxima(a).precio - proxima(b).precio).filter(d => { const x = proxima(d).precio; if (x > m) return false; m -= x; return true; }); } elegir(l.map(d => d.uid)); return; } if (q('[data-pagar]')) pagar([...G.elegidos]);
  };
  $('taller').onchange = e => { const s = new Set(G.elegidos), x = e.target; if (x.dataset.e) { x.checked ? s.add(+x.dataset.e) : s.delete(+x.dataset.e); const id = x.id; elegir([...s]); $(id)?.focus({ preventScroll: true }); } if (x.dataset.u != null) { for (const u of x.dataset.u.split(',').filter(Boolean).map(Number)) x.checked ? s.add(u) : s.delete(u); const k = x.dataset.cu; elegir([...s]); $('taller').querySelector(`[data-cu="${k}"]`)?.focus({ preventScroll: true }); } };
}
