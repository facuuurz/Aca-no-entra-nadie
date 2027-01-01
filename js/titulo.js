// Portada: campaña y Guardia del día.
import { LEVELS } from './data.js';
import * as D from './daily.js';
import { ORDEN, casa, lugar, libre } from './campania.js';
import { $, G, esc, fmt, plural } from './comun.js';
import { ico } from './iconos.js';
import { pintarBotonAlbum } from './albumvista.js';
export function pintarCampania(jugar) {
  const S = G.save; pintarBotonAlbum();
  // De una casa bloqueada no sale ningún dato: ni el nombre, ni los pisos, ni el id.
  $('lvls').innerHTML = ORDEN.map((id, i) => libre(S, id) ? `<button data-i="${i}">${i + 1}. ${esc(casa(id).n)}<small>${'★'.repeat(S.stars[id] || 0) + '☆'.repeat(3 - (S.stars[id] || 0))}${casa(id).off ? ' · 2 pisos' : ''}</small></button>` : `<button disabled>${ico('candado')}${i + 1}. Bloqueada</button>`).join('');
  $('lvls').onclick = e => { const b = e.target.closest('button[data-i]'); if (b) jugar(ORDEN[+b.dataset.i]); };
  $('bPlay').textContent = Object.keys(S.stars).length || S.devices.length ? `Seguir en la casa ${lugar(S.lv)}` : 'Jugar';
}
const almacen = () => { try { return window.localStorage; } catch { return null; } };
export const registro = hoy => { try { return D.registro?.(almacen(), hoy) || null; } catch { return null; } };
export function anotar(turno, sim, plata) { try { return D.anotar?.(almacen(), turno, sim, plata) || null; } catch (e) { console.warn('Registro diario', e); return null; } }
export const turnoDe = () => D.daily(); export const cumplidos = (turno, sim, plata) => { try { return D.cumplidos?.(turno, sim, plata) || []; } catch { return []; } };
export const puntos = (sim, plata, turno) => D.score(sim, plata, turno);
let reloj = 0;
export function pintarDiaria(jugar) {
  const t = D.daily(), r = registro(t.date), hoy = r?.hist?.find(h => h.date === t.date), fecha = d => d.slice(8, 10) + '/' + d.slice(5, 7), prox = t.prox || (Math.floor((Date.now() - 108e5) / 864e5) + 1) * 864e5 + 108e5;
  const mods = t.mods || [], ob = t.objetivos || [];
  $('diaria').innerHTML = `<h2>Guardia del día</h2><p class="sub">${esc(t.level.n)}, ${fmt(t.budget)} para gastar. La misma casa y la misma banda para todos.</p>${mods.length ? `<ul>${mods.map(m => `<li><b>${esc(m.n)}.</b> ${esc(m.d || '')}</li>`).join('')}</ul>` : ''}<button class="btn" id="daily">${hoy ? 'Mejorar mi marca' : 'Hacer la guardia'}</button><div class="cuenta"><span>Cambia a medianoche</span><b class="num" id="cuenta"></b></div>${r?.hist.length ? `<div class="marcas"><span><b class="num">${hoy ? hoy.score : '–'}</b>puntos hoy</span><span><b class="num">${r.mejor}</b>tu récord</span><span><b class="num">${r.total}</b>${r.total === 1 ? 'guardia ganada' : 'guardias ganadas'}</span></div>${r.racha > 1 ? `<p class="sub">Venís de ${r.racha} días seguidos.</p>` : ''}` : ''}${ob.length || r?.hist?.length ? `<details><summary>${hoy ? `Medallas de hoy: ${hoy.medallas} de ${ob.length}` : 'Medallas del día e historial'}</summary>${ob.length ? `<ul>${ob.map(o => `<li>${esc(o.n)}</li>`).join('')}</ul>` : ''}${r?.hist?.length ? `<div class="hist num">${r.hist.slice(-7).reverse().map(h => `<span>${fecha(h.date)}</span><span>${'★'.repeat(h.stars || 0) + '☆'.repeat(3 - (h.stars || 0))}${h.medallas ? ' · ' + plural(h.medallas, 'medalla', 'medallas') : ''}${h.intentos > 1 ? ` · ${h.intentos} intentos` : ''}</span><b>${h.score}</b>`).join('')}</div>` : ''}</details>` : ''}`;
  $('daily').onclick = jugar; clearInterval(reloj); const tic = () => { if (G.ph !== 'title') { clearInterval(reloj); return; } const s = Math.floor((prox - Date.now()) / 1000); if (s <= 0) { pintarDiaria(jugar); return; } $('cuenta').textContent = [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); }; reloj = setInterval(tic, 1000); tic();
}
