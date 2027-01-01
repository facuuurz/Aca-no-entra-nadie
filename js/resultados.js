// Amanecer: resultado, análisis de la defensa, repetición y clip.
import { DEV, LEVELS, TIPS } from './data.js';
import { $, G, KEY, esc, fmt, plural, persist, consejo } from './comun.js';
import { nivel, invertido, mudanza } from './mejoras.js';
import { siguiente, lugar } from './campania.js';
import { award } from './guardia.js';
import { showPart, upperFrame } from './parte.js';
import { mezcla } from './foto.js';
import { lugarDe, NOMBRE } from './cobertura.js';
import { prontuario } from './miniaturas.js';
import { anotar, puntos, cumplidos } from './titulo.js';
import { A } from './audio.js';
import { sumar } from './album.js';
import { anuncio, abrirAlbum } from './albumvista.js';
import { camFull, clock, limpiarNoche } from './noche.js';

// ---------- análisis. Trabaja con lo que pasó de verdad en la noche.
export function analizar(sim, agarrados, incidentes) {
  const r = sim.result, robado = sim.th.filter(t => t.end === 'robo').flatMap(t => t.carry.map(i => sim.loot[i])), recup = [...new Map((agarrados || []).map(l => [l.i, l])).values()].filter(l => !robado.includes(l) && !robado.some(x => x.i === l.i));
  const costo = sim.dev.reduce((a, d) => a + DEV[d.t].p + invertido(d), 0), salvado = sim.total - r.stolen, miedo = sim.th.map(t => ({ n: t.n, m: Object.values(t.by || {}).reduce((a, v) => a + v, 0), f: Math.min(100, Math.round(t.fear)) }));
  const tipo = {}; for (const d of sim.dev) { const q = tipo[d.t] ||= { t: d.t, n: 0, c: 0, a: 0 }; q.n++; q.c += d.st?.c || 0; q.a += d.st?.a || 0; } if (!sim.dev.some(d => d.st)) for (const [t, c] of Object.entries(r.contrib)) if (tipo[t]) tipo[t].c = c;
  const rank = Object.values(tipo).filter(q => q.c > .5).sort((a, b) => b.c - a.c), ojos = q => DEV[q.t].cam || DEV[q.t].sens, quietos = sim.dev.some(d => d.st) ? sim.dev.filter(d => (DEV[d.t].cam || DEV[d.t].sens) && !d.st?.a && !(d.st?.c > 0)) : Object.values(tipo).filter(q => ojos(q) && !(q.c > 0)).flatMap(q => sim.dev.filter(d => d.t === q.t));
  return { robado, recup, costo, salvado, miedo, total: r.miedo ?? miedo.reduce((a, m) => a + m.m, 0), rank, quietos, rinde: costo ? salvado / costo * 100 : 0 };
}
export function consejos(sim, q, L) {
  const o = [], abiertas = {}; for (const e of sim.bitacora || []) abiertas[e] = (abiertas[e] || 0) + 1; const peor = Object.entries(abiertas).sort((a, b) => b[1] - a[1])[0], tiene = t => sim.dev.some(d => d.t === t);
  if (peor) { const op = sim.g.ops[peor[0]], n = peor[1]; o.push(`${n > 1 ? n + ' veces entraron por' : 'Entraron por'} el mismo lado: ${lugarDe(sim.g, op).toLowerCase()}. ${op.t === 'door' ? 'Sumale una cerradura' : op.t === 'sky' ? 'Ponele la reja de claraboya' : op.t === 'pipe' ? 'Engrasá ese caño' : 'Ponele rejas o una traba'} y un sensor magnético.`); }
  if (q.quietos.length) { const n = q.quietos.length, d = q.quietos[0]; o.push(`${plural(n, 'equipo no detectó', 'equipos no detectaron')} a nadie, como ${DEV[d.t].n.toLowerCase()} n.º ${d.uid}. Movelo hacia por donde vinieron o vendelo.`); }
  if (sim.th.some(t => t.end === 'detenido' && t.ev < .5)) o.push('Hubo detenidos sin pruebas. Una cámara con un reflector apuntando al mismo lugar los identifica antes.'); if (sim.result.false911) o.push('Llamaste al 911 sin nadie a la vista. Esperá a tener a alguien descubierto.');
  if (!sim.result.det && !sim.result.automations && !tiene('central') && L.id > 1) o.push('Nadie terminó detenido. Con central de alarma y monitoreo la policía sale antes.'); if (sim.th.some(t => t.perk.includes('hackea') || t.perk.includes('inhibidor')) && !tiene('poe') && !tiene('firewall')) o.push('Te atacaron el WiFi. El switch con cableado deja sin trabajo a los hackers.');
  if (!o.length) o.push('Defensa redonda. Probá gastar menos y repetí la noche.'); return o.slice(0, 3);
}
export function results() {
  if (G.ph !== 'night' || !G.sim?.over) return; const { S, L } = G, s = G.sim, r = s.result, Sv = G.save; S.cam.clearViewOffset(); S.torch.forEach(t => t.intensity = 0); for (const i of ['der', 'intel', 'night', 'hint', 'pClock', 'top']) $(i).hidden = true; G.ph = 'res'; $('ban').innerHTML = ''; camFull(false); for (const k of ['police', 'rain', 'heart']) A.loop(k, 0); A.drone(0); S.grade.uniforms.pulse.value = 0; limpiarNoche(); consejo(''); G.fr = null;
  const ops = G.incidents.filter(e => e.k === 'open' && e.op != null).map(e => e.op); s.bitacora = ops; let learned = '', premio = null, nuevas = [];
  if (G.daily) { if (r.win) A.ok(); else A.play('laugh', .8); if (!G.daily.libre) premio = anotar(G.daily, s, Sv.money); }
  else {
    nuevas = sumar(Sv, s.th); Sv.money += r.pay; for (const d of s.dev) { const q = Sv.devices.find(x => x.uid === d.uid); if (q && d.st) { const v = q.st || { n: 0, c: 0, a: 0 }; q.st = { n: v.n + 1, c: Math.round((v.c + (d.st.c || 0)) * 10) / 10, a: v.a + (d.st.a || 0) }; } }
    if (r.win) {
      A.ok(); setTimeout(() => A.play('cash', .8), 250); Sv.max2 = 1; const first = !Sv.stars[L.id]; Sv.stars[L.id] = Math.max(Sv.stars[L.id] || 0, r.stars); for (const [t, v] of Object.entries(r.contrib)) if (DEV[t]) Sv.used[t] = (Sv.used[t] || 0) + v;
      if (first && siguiente(L.id)) { const top = Object.entries(r.contrib).filter(([t]) => DEV[t] && (Sv.nerf[t] || 0) < 2 && s.dev.some(d => d.t === t)).sort((a, b) => b[1] - a[1]).slice(0, (L.dif ?? L.id) >= 4 ? 2 : 1).map(x => x[0]); for (const t of top) Sv.nerf[t] = (Sv.nerf[t] || 0) + 1; if (top.length) learned = 'La banda aprendió: ya le tomaron la mano a ' + top.map(t => DEV[t].n.toLowerCase()).join(' y ') + '. Rinde 25 % menos en los equipos que no mejores.'; }
    } else A.play('laugh', .8);
  }
  const earned = G.daily ? [] : award(Sv, s); if (learned) Sv.learned = learned; persist(); pintar(s, r, learned, earned, premio, nuevas); startReplay();
}
function pintar(s, r, learned, earned, premio, nuevas) {
  const { L, save: Sv } = G, practica = !!G.daily?.libre, q = analizar(s, G.agarrados, G.incidents), cupo = Math.floor(L.waves.length / 6), fin = !G.daily && r.win && !siguiente(L.id), out = { detenido: ['DETENIDO', 'var(--b)'], espantado: ['HUYÓ', 'var(--g)'], disuadido: ['NI ENTRÓ', 'var(--g)'], robo: ['ROBÓ', '#ff6a5e'] }, H = fin ? 'Ganaste el juego' : ['Te vaciaron la casa', 'Sobreviviste', 'Casi perfecto', 'Acá no entró nadie'][r.stars], tp = TIPS[(L.id + r.stars * 3) % TIPS.length], mx = q.rank[0]?.c || 1, est = (on, t) => `<div class="${on ? 'on' : ''}"><b>${on ? '★' : '☆'}</b>${t}</div>`, nom = l => l.map(x => esc(x.n)).join(', ');
  $('res').innerHTML = `<h2 style="color:${r.win ? 'var(--y)' : '#ff6a5e'}">${H}</h2><div class="stars">${est(r.stars > 0, 'La casa aguantó')}${est(r.win && !r.stolen, 'No robaron nada')}${est(r.win && r.entered <= cupo, cupo ? 'Entró como mucho ' + cupo : 'No entró nadie')}</div>${earned.length ? `<div class="lrn">Nuevas medallas: ${earned.map(e => esc(e.n || e)).join(', ')}</div>` : ''}${anuncio(nuevas)}
  <table class="num"><tr><td>Se llevaron</td><td>${r.stolen ? '−' + fmt(r.stolen) : 'nada'}</td></tr>${q.recup.length ? `<tr><td>Recuperaste ${nom(q.recup)}</td><td>${fmt(q.recup.reduce((a, l) => a + l.v, 0))}</td></tr>` : ''}<tr><td>Quedó a salvo</td><td>${fmt(q.salvado)}</td></tr>${practica ? '' : G.daily ? cumplidos(G.daily, s, Sv.money).map(o => `<tr><td>Medalla: ${esc(o.n.toLowerCase())}</td><td>+100</td></tr>`).join('') : `<tr><td>Por detenidos y espantados</td><td>${fmt(r.pay && s.stat.pay)}</td></tr>`}${r.false911 ? `<tr><td>Falsas alarmas al 911</td><td>${r.false911}</td></tr>` : ''}<tr><td><b>${practica ? 'Práctica' : G.daily ? 'Puntos del día' : 'Cobrás'}</b></td><td class="cobro">${practica ? 'no suma' : G.daily ? puntos(s, Sv.money, G.daily) : fmt(r.pay)}</td></tr></table>${premio ? `<div class="lrn">${premio.record ? premio.antes ? `Nueva marca de hoy: antes tenías ${premio.antes}.` : 'Primera marca de hoy.' : premio.antes ? `Tu marca de hoy sigue en ${premio.antes}.` : 'Todavía no sumaste puntos hoy.'}${premio.total ? ` Llevás ${plural(premio.total, 'guardia ganada', 'guardias ganadas')}${premio.racha > 1 ? `, ${premio.racha} seguidas` : ''}.` : ''}</div>` : ''}${q.robado.length ? `<p class="nota">Se fueron con: ${nom(q.robado)}.</p>` : ''}${learned ? `<div class="lrn">${esc(learned)}</div>` : ''}
  <div class="bs">${!G.daily && r.win && !fin ? '<button class="btn" data-a="next">Siguiente casa</button>' : ''}${G.daily ? '<button class="btn sec" data-a="home">' + (practica ? 'Salir de la práctica' : 'Volver al inicio') + '</button>' : ''}<button class="btn ${r.win && !G.daily ? 'sec' : ''}" data-a="again">${practica ? 'Cambiar la defensa y repetir' : G.daily ? 'Reiniciar desafío' : r.win ? 'Repetir esta noche' : 'Reforzar y reintentar'}</button><button class="btn sec" data-a="clip">Guardar clip</button><button class="btn sec" data-a="copy">Copiar para compartir</button></div>
  <section><h3>Para la próxima</h3><ul>${consejos(s, q, L).map(c => `<li>${esc(c)}</li>`).join('')}</ul></section><div id="mug">${s.th.map(t => { const o = out[t.end] || ['SE FUE', '#b4b1a6']; return `<div><canvas width="160" height="160" data-m="${t.id}"></canvas><em style="color:${o[1]}">${o[0]}</em>${esc(t.n)}${t.end === 'detenido' ? `<q>«${esc(t.T.ex)}»</q>` : ''}</div>`; }).join('')}</div>
  <section><h3>Tu defensa</h3><table class="num"><tr><td>Costó</td><td>${fmt(q.costo)}</td></tr><tr><td>Salvó por cada $100 invertidos</td><td>${q.costo ? fmt(q.rinde) : '–'}</td></tr><tr><td>Miedo que metió</td><td>${Math.round(q.total)}</td></tr><tr><td>Mejor combo contra un ladrón</td><td>x${Math.max(1, r.combo)}</td></tr></table>${q.rank.length ? `<div class="rank" style="margin-top:12px">${q.rank.slice(0, 5).map(x => `<div><span>${esc(DEV[x.t].n)}${x.n > 1 ? ' x' + x.n : ''}</span><b class="num">${Math.round(x.c)}</b><u><i style="width:${x.c / mx * 100}%"></i></u></div>`).join('')}</div>` : ''}${q.quietos.length ? `<p class="rank no" style="margin-top:10px">No detectaron a nadie: ${[...new Set(q.quietos.map(d => DEV[d.t].n.toLowerCase()))].join(', ')}.</p>` : ''}</section><div class="tip">${esc(tp[0])} <b>${esc(tp[1])}</b></div>`;
  $('res').hidden = false; $('res').scrollTop = 0; $('res').querySelectorAll('#mug canvas').forEach(c => prontuario(c.dataset.m, c)); showPart(G, $('res'), clock, startReplay);
}
export function instalarResultados({ casaNueva, plan, desafio }) {
  $('res').onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b || G.rec) return; const a = b.dataset.a, { L } = G;
    if (a === 'next') { b.disabled = true; stopReplay(); $('res').hidden = true; await casaNueva(siguiente(L.id)); } if (a === 'home') location.reload(); if (a === 'again') { stopReplay(); if (G.daily && !G.daily.libre) await desafio(); else plan(); }
    if (a === 'album') abrirAlbum();
    if (a === 'copy') { const r = G.sim.result, t = `${r.win ? 'Defendí' : 'Me vaciaron'} "${L.n}" ${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}\n${r.det} detenidos, ${r.esp + r.dis} espantados, combo x${Math.max(1, r.combo)}\n${G.rep?.m ? G.rep.m + '\n' : ''}Acá no entra nadie`; try { await navigator.clipboard.writeText(G.daily?.libre ? 'Práctica: ' + t : G.daily ? `Guardia del día ${G.daily.date}: ${puntos(G.sim, G.save.money, G.daily)} puntos\n${t}` : t); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => b.textContent = 'Copiar para compartir', 1800); } if (a === 'clip') recClip(b);
  };
}

// ---------- repetición
const mov = {};
export function startReplay(elegido) {
  $('lab').replaceChildren(); const { S, V, grid } = G, ev = elegido || G.evs.slice().sort((a, b) => b.sc - a.sc || b.t - a.t)[0] || { t: 8, x: 0, z: 4, m: '' }, T0 = Math.max(0, ev.t - 4.6), T1 = Math.min(G.frames.at(-1)?.t ?? ev.t, ev.t + 3.2); let best = null, bs = -1; const inn = grid.roomAt(ev.x, ev.z) >= 0;
  for (let i = 0; i < 60; i++) { const a = i * 2.399, d = inn ? 2 + (i % 7) * .55 : 4.5 + (i % 5) * .6, x = ev.x + Math.sin(a) * d, z = ev.z + Math.cos(a) * d; if (inn ? grid.roomAt(x, z) !== grid.roomAt(ev.x, ev.z) : grid.roomAt(x, z) >= 0) continue; if (!grid.los(x, z, ev.x, ev.z)) continue; const sc = d + (inn ? 0 : z > ev.z ? 1.5 : 0) + (grid.inLot(x, z) ? 1 : 0); if (sc > bs) { bs = sc; best = [x, z]; } } best ||= [ev.x + 4, ev.z + 4];
  mov.y = []; G.rep = { T0, T1, t: T0, ev, c: [grid.rx(best[0]), best[1]], y: grid.fy(ev.x), ex: grid.rx(ev.x), m: ev.m, inn }; S.active = S.cctvCam; S.cctv = 1; $('cam').hidden = false; $('kx').hidden = true; $('cam').style.right = innerWidth > 820 ? '490px' : 0; $('k1').textContent = 'REPETICIÓN ' + G.sim.where(ev.x, ev.z).toUpperCase(); S.cctvCam.fov = 62; S.cctvCam.aspect = innerWidth / innerHeight; corrida(); S.cctvCam.updateProjectionMatrix(); V.resetNight(); for (const p of V.people) if (p) p.cur = null;
}
const corrida = () => { const c = G.S.cctvCam; if (innerWidth > 820) c.setViewOffset(innerWidth, innerHeight, 245, 0, innerWidth, innerHeight); else c.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .3, innerWidth, innerHeight); };
export function stopReplay() { const { S } = G; G.rep = null; S.cctvCam.clearViewOffset(); S.cctv = 0; S.active = S.cam; $('kx').hidden = false; $('cam').hidden = true; $('cam').style.right = 0; $('lab').replaceChildren(); }
export function repTick(dt) {
  const R = G.rep, { V, S } = G; if (!R) return; const near = Math.abs(R.t - R.ev.t) < .5; R.t += dt * (near ? .4 : 1); if (R.t > R.T1) { R.t = R.T0; R.done = 1; for (const p of V.people) if (p) p.cur = null; } const i = upperFrame(G.frames, R.t), a = G.frames[i - 1], b = G.frames[i]; if (!a || !b) return;
  const s = mezcla(a, b, Math.max(0, Math.min(1, (R.t - a.t) / (b.t - a.t || 1)))); V.lv = 2; V.sync(s, dt * (near ? .4 : 1), V.t + dt, 1); S.setNight(1); const c = S.cctvCam; c.position.set(R.c[0], R.y + (R.inn ? 2.45 : 3), R.c[1]); c.lookAt(R.ex, R.y + (R.ev.k === 'pipe' ? 1.8 : .95), R.ev.z); $('k3').textContent = clock(R.t) + '  ' + (R.ev.m || '').toUpperCase(); $('k2').style.opacity = V.t % 1 < .6 ? 1 : .2; globos(s);
}
function globos(s) { s.th.forEach((h, i) => { let y = mov.y[i]; if (!y) { y = mov.y[i] = document.createElement('div'); y.className = 'say'; $('lab').append(y); } const v = G.S.cctvCam.position.clone().set(h.x, h.y + 2.05, h.z).project(G.S.active), x = (v.x + 1) / 2, q = (1 - v.y) / 2, on = h.say && h.st !== 'fin' && h.ar?.ph !== 'auto' && v.z < 1 && (innerWidth < 700 || x * innerWidth < innerWidth - 610); y.hidden = !on; y._p = on ? [x, q, h.say] : null; if (on) { y.textContent = h.say; y.style.transform = `translate(${x * innerWidth}px,${q * innerHeight}px) translate(-50%,-100%)`; } }); }
async function recClip(b) {
  if (G.rec) return; const S = G.S, cv = $('c'), ty = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm'].find(t => window.MediaRecorder?.isTypeSupported(t)); if (!ty) { b.textContent = 'Este navegador no graba'; return; } b.disabled = true; const cw = 1280, ch = 720, c = document.createElement('canvas'); c.width = cw; c.height = ch; const g = c.getContext('2d'), st = c.captureStream(30); if (A.x) { const d = A.x.createMediaStreamDestination(); A.out.connect(d); d.stream.getAudioTracks().forEach(t => st.addTrack(t)); }
  const mr = new MediaRecorder(st, { mimeType: ty, videoBitsPerSecond: 7e6 }), ch0 = []; mr.ondataavailable = e => e.data.size && ch0.push(e.data); G.rep.t = G.rep.T0; G.rep.done = 0; S.cctvCam.clearViewOffset(); mr.start(500);
  G.rec = { draw() {
    const w = cv.width, h = cv.height, r = Math.max(cw / w, ch / h); g.drawImage(cv, (cw - w * r) / 2, (ch - h * r) / 2, w * r, h * r); g.shadowColor = '#000'; g.shadowBlur = 6; g.font = '600 24px ui-monospace,Menlo,monospace'; g.fillStyle = '#eef'; g.fillText($('k1').textContent.replace('REPETICIÓN', 'CAM 01'), 36, 52); g.fillText($('k3').textContent, 36, ch - 34); g.fillStyle = '#ff5a50'; g.fillText('● REC', cw - 130, 52); g.shadowBlur = 0;
    for (const y of mov.y) if (y?._p) { const [x, q, t] = y._p, X = x * w * r + (cw - w * r) / 2, Y = q * h * r + (ch - h * r) / 2; g.font = '700 24px Barlow, sans-serif'; const m = g.measureText(t).width + 28; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(X - m / 2, Y - 46, m, 42, 14); g.fill(); g.fillStyle = '#111'; g.fillText(t, X - m / 2 + 14, Y - 17); }
    g.font = '900 34px "Barlow Condensed", sans-serif'; const T = 'ACÁ NO ENTRA NADIE', tw = g.measureText(T).width; g.fillStyle = '#f4c400'; g.fillRect(cw - tw - 56, ch - 72, tw + 28, 46); g.fillStyle = '#141200'; g.fillText(T, cw - tw - 42, ch - 37); b.textContent = 'Grabando ' + Math.round((G.rep.t - G.rep.T0) / (G.rep.T1 - G.rep.T0) * 100) + '%'; if (G.rep.done && mr.state === 'recording') mr.stop();
  } };
  mr.onstop = async () => { G.rec = null; corrida(); const bl = new Blob(ch0, { type: ty.split(';')[0] }), fn = 'aca-no-entra-nadie-casa' + lugar(G.L.id) + (ty.includes('mp4') ? '.mp4' : '.webm'); b.textContent = 'Guardar clip'; b.disabled = false; const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = fn; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); };
}
