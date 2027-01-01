// Se dibuja una sola señal. El resto del selector usa los estados de Sim.
const css = `
#feed #scr {outline-color:var(--signal);background:linear-gradient(#000b,transparent 28%,transparent 68%,#000b)}
#feed #f1 {font-size:clamp(11px,1.4vw,14px);max-width:calc(100% - 18px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#feed #f2,#feed #f3,body.cel :is(#k1,#k2,#k3,#view),body:not(.cel) #cam #monitor{display:none}
#feed #ftabs {flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;padding:2px}
#feed #ftabs button.on {box-shadow:inset 0 -4px var(--y)}
#feed #ftabs button.dd {opacity:1;background:#301817;color:#ffb5ae}
#feed #ftabs button.al::after {content:'!'}
#feed #scr .readout,#monitor .readout {display:block;position:absolute;bottom:0;left:0;right:0;padding:6px 8px;background:#101312eb;color:var(--signal);font:700 clamp(11px,1.4vw,14px)/1.15 ui-monospace,monospace;text-shadow:none}
.readout::before,.readout::after {position:absolute;bottom:0;left:0;height:3px;content:''}
.readout::before {width:100%;background:linear-gradient(90deg,#ffffff26 49.5%,#fff 49.5% 50.5%,#ffffff26 50.5%);display:var(--meter)}
.readout::after {width:var(--proof);background:currentColor}
#cam #monitor {display:grid;position:absolute;top:max(82px,calc(env(safe-area-inset-top) + 70px));left:50%;transform:translateX(-50%);width:min(96%,480px);background:#0c0f0ef2;border-top:2px solid var(--signal);grid-template-columns:auto 1fr auto;text-align:center;pointer-events:auto}
#monitor .details {position:relative;display:grid;align-content:center;padding:8px 4px;font-size:15px;gap:3px}
#monitor .model {font-size:12px;color:#ddd}
#monitor .readout {position:relative;background:transparent;font-size:13px;padding:2px 0 6px}
#cam #monitor button {position:static;transform:none;min-width:46px;background:#ffffff12;font-size:24px}
#cam #monitor button:hover {background:var(--y);color:#111}
body.cel #kx {background:#161716ed;font-size:17px;white-space:nowrap}
@media(max-width:820px) and (min-height:481px){#cam #monitor{top:176px}}
@media(max-height:480px){#cam #monitor{top:64px;width:min(94%,410px)}#monitor .details{padding:3px;font-size:13px}#monitor .model{display:none}body.cel #kx{bottom:86px}body.cel #log{display:none}}
`;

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
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);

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
