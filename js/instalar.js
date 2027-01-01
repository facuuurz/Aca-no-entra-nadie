// Registra sw.js para poder instalar el juego y jugar sin internet. En el servidor local queda apagado,
// salvo que se abra con ?sw=1, para que quien programa vea siempre sus cambios.
const local = /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname), quiere = !local || new URLSearchParams(location.search).has('sw');
const instalada = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
async function arranca() {
  const r = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }), manda = m => navigator.serviceWorker.ready.then(q => q.active.postMessage(m)); navigator.serviceWorker.addEventListener('message', e => { window.sinRed = e.data; });
  manda({ guardar: [location.href.split(/[?#]/)[0], ...performance.getEntriesByType('resource').map(e => e.name)] });
  // El juego entero pesa 20 MB: se guarda completo solo si lo instalaron.
  const todo = () => { if (!navigator.connection?.saveData) manda({ todo: 1 }); }; addEventListener('appinstalled', todo); if (instalada()) todo(); return r;
}
if (quiere && 'serviceWorker' in navigator && isSecureContext) { const listo = () => window.G?.ph && window.G.ph !== 'load' ? arranca().catch(e => console.warn('Sin modo sin conexión', e.message)) : setTimeout(listo, 1000); listo(); }
