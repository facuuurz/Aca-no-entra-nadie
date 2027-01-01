// Jugar sin internet. El código se pide siempre a la red y la copia guardada se usa solo si la red no contesta:
// nadie queda con una versión vieja. Modelos, texturas y sonidos se guardan con la huella que da archivos.json,
// así que se bajan una vez y solo se vuelven a pedir si cambiaron.
const CAJA = 'aca-no-entra-nadie-1', BASE = new URL('./', self.location).href, LISTA = BASE + 'archivos.json';
const sinRed = new Set(); let lista = null;
const relativa = u => u.split(/[?#]/)[0].slice(BASE.length);
const plazo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('sin respuesta')), ms))]);

// Pide a la red revalidando, guarda y devuelve. Solo guarda respuestas completas.
async function red(url, clave = url) {
  const r = await fetch(url, { cache: 'no-cache' }); if (r.status === 200) { const c = await caches.open(CAJA); await c.put(clave, r.clone()); } return r;
}
const guardado = async clave => (await caches.open(CAJA)).match(clave);
const leer = () => lista ||= plazo(red(LISTA), 4000).catch(() => guardado(LISTA)).then(r => r.json()).catch(() => { lista = null; return { codigo: [], assets: {} }; });
async function limpiar() { // copias de versiones anteriores
  const { assets, codigo } = await leer(); if (!codigo.length) return; const c = await caches.open(CAJA), vale = new Set([LISTA, BASE, ...codigo.map(f => BASE + f), ...Object.entries(assets).map(([f, h]) => BASE + f + '?h=' + h)]);
  for (const q of await c.keys()) if (!vale.has(q.url)) await c.delete(q);
}
async function recurso(f) { const h = (await leer()).assets[f], url = BASE + f; if (!h) return red(url).catch(() => guardado(url)).then(r => r || Response.error()); return await guardado(url + '?h=' + h) || red(url, url + '?h=' + h); }
// Sin esta marca el navegador puede reutilizar de memoria un módulo viejo sin preguntar, si el servidor no aclara nada.
const fresco = r => { if (!r || r.status !== 200) return r || Response.error(); const h = new Headers(r.headers); h.set('Cache-Control', 'no-cache'); h.delete('Content-Encoding'); h.delete('Content-Length'); return new Response(r.body, { status: 200, headers: h }); };
async function codigo(e, url) {
  if (sinRed.has(e.clientId)) { const g = await guardado(url); if (g) return fresco(g); }
  try { return fresco(await red(url)); } catch { return fresco(await guardado(url)); }
}
// La primera respuesta decide para toda la visita: o todo de la red o todo de la copia, sin mezclar versiones.
async function pagina(e) {
  lista = null; try { const r = await plazo(red(BASE), 5000); e.waitUntil(limpiar()); return r; } catch { const g = await guardado(BASE); if (!g) return Response.error(); sinRed.add(e.resultingClientId); return g; }
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('aca-no-entra-nadie') && k !== CAJA) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || !q.url.startsWith(BASE) || q.headers.has('range')) return; const f = relativa(q.url);
  if (q.mode === 'navigate') { if (f === '' || f === 'index.html') e.respondWith(pagina(e)); } else if (f.startsWith('assets/')) e.respondWith(recurso(f)); else if (f !== 'sw.js') e.respondWith(codigo(e, BASE + f));
});
// La página manda lo que ya había bajado antes de que esto arrancara, o pide guardar el juego entero al instalarlo.
self.addEventListener('message', e => {
  const { guardar, todo } = e.data || {}; if (!guardar && !todo) return;
  e.waitUntil((async () => {
    const { codigo, assets } = await leer(), l = todo ? ['', ...codigo, ...Object.keys(assets)] : guardar.filter(u => u.startsWith(BASE)).map(relativa); let mal = 0;
    for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(async f => { try { const url = BASE + f, clave = assets[f] ? url + '?h=' + assets[f] : url; if (!await guardado(clave)) await red(url, clave); } catch { mal++; } }));
    e.source?.postMessage({ listo: l.length - mal, de: l.length });
  })());
});
