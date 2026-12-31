// Se dibuja una sola señal. El resto del selector usa los estados de Sim.
function signal(d) {
  if (!d.ok) {
    const remaining = d.why === 'pintada' ? d.blind : d.why === 'hackeada' ? d.hk : 0;
    const eta = remaining > 0 && remaining < 60 ? ' · ' + Math.ceil(remaining) + ' s' : '';
    return ['#ff9992', (d.why || 'sin señal').toUpperCase() + eta, 'Sin señal'];
  }
  if (!d.see) return ['#94efbc', 'EN LÍNEA', 'Sin movimiento'];
  const percent = Math.floor(d.see.ev * 100);
  if (percent >= 100) return ['#94efbc', 'IDENTIFICADO', d.see.n];
  return ['#ffdb61', (percent >= 50 ? 'PRUEBA ' : 'CAPTANDO ') + percent + '%',
    percent >= 50 ? 'Detención con prueba' : 'Con luz se identifica más rápido'];
}

export function install(G) {
  const $ = id => document.getElementById(id);
  const panel = document.createElement('section');
  panel.id = 'monitor';
  panel.setAttribute('aria-label', 'Selector de cámaras');
  panel.innerHTML = `
    <button aria-label="Cámara anterior" title="Cámara anterior (←)">←</button>
    <div class="details"><b></b><span class="model"></span><span class="readout"></span></div>
    <button aria-label="Cámara siguiente" title="Cámara siguiente (→)">→</button>`;
  $('cam').append(panel);
  const [prev, next] = panel.querySelectorAll('button');
  const title = panel.querySelector('b'), model = panel.querySelector('.model');
  const status = panel.querySelector('.readout'), mini = status.cloneNode();
  $('scr').append(mini);
  const tabs = $('ftabs');
  function cycle(step) {
    const list = tabs.children;
    if (list.length < 2) return;
    const index = Array.prototype.findIndex.call(list, b => +b.dataset.i === G.feed);
    // El selector original administra el sonido y la prioridad manual.
    list[(index + step + list.length) % list.length].click();
  }
  prev.onclick = () => cycle(-1);
  next.onclick = () => cycle(1);
  window.addEventListener('keydown', e => {
    if (G.mnu || G.ph !== 'night' || $('feed').hidden || e.altKey || e.metaKey || e.ctrlKey || e.repeat) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      cycle(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });

  let first, lastFeed, lastLabel;
  G.surveillance = () => {
    if ($('feed').hidden) return;
    const s = G.sim, d = s.dev[G.feed];
    if (!d?.D.cam) return;
    if (first !== tabs.firstElementChild) {
      first = tabs.firstElementChild;
      prev.hidden = next.hidden = tabs.childElementCount < 2;
      for (const b of tabs.children) {
        const device = s.dev[+b.dataset.i];
        const place = s.where(device.x, device.z);
        const label = device.D.n + ' · ' + place + ' · ' + signal(device)[1];
        b.title = label;
        b.setAttribute('aria-label', 'Cámara ' + b.textContent + ' · ' + label);
        b.setAttribute('aria-pressed', String(+b.dataset.i === G.feed));
        if (+b.dataset.i === G.feed && lastFeed !== G.feed) {
          b.scrollIntoView({block:'nearest', inline:'nearest'});
        }
      }
      lastFeed = G.feed;
    }
    const [color, message, info] = signal(d);
    const header = $('f1').textContent, label = header + d.D.n + message + info;
    if (lastLabel === label) return;
    lastLabel = label;
    const show = d.ok && d.see;
    for (const el of [panel, $('scr')]) {
      el.style.setProperty('--signal', color);
      el.style.setProperty('--proof', show ? Math.floor(d.see.ev * 100) + '%' : '0%');
      el.style.setProperty('--meter', show ? 'block' : 'none');
    }
    title.textContent = header;
    model.textContent = d.D.n;
    mini.textContent = message;
    status.textContent = message + ' · ' + info;
    $('scr').title = d.D.n + ' · ' + info + ' · Ampliar (' + G.op.keys.c.toUpperCase() + ') · Cambiar (← →)';
  };
}
