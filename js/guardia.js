import { DEV, PROTOCOLS } from './data.js';

const badges = ['Sin un rasguño', 'A puro pulmón', 'Con pruebas'];
const rules = ['Sin robos ni ingresos','Sin automatizaciones y con protocolo manual','Al menos una detención con evidencia'];
export function award(save, sim) {
  const id = sim.L.id, r = sim.result, prev = save.medals[id] || 0;
  if (!r.win) return [];
  const earned = [!r.stolen && !r.entered, sim.protocol === 'manual' && !r.automations,
    sim.th.some(t => t.end === 'detenido' && t.ev >= .5)];
  let mask = prev;
  const names = badges.filter((name,i) => {
    if (!earned[i]) return false;
    mask |= 1 << i;
    return !(prev & (1 << i));
  });
  save.medals[id] = mask;
  return names;
}

export function briefing(panel, save, persist, daily) {
  const box = document.createElement('section');
  box.className = 'guardia';
  box.innerHTML = '<label>Al dispararse un sensor<select id="protocol"></select></label><small role="status"></small><details><summary></summary><ul></ul></details>';
  const select = box.querySelector('select');
  for (const [id,name] of Object.entries(PROTOCOLS)) select.add(new Option(name,id));
  select.value = save.protocol;
  function update() {
    const has = t => save.devices.some(d => d.t === t);
    const missing = !save.devices.some(d => DEV[d.t].sens) ? 'Instalá un sensor.' :
      select.value === 'voz' && !has('altavoz') ? 'Falta un altavoz.' :
      select.value === 'sirena' && !has('sirena_ext') && !has('sirena_int') ? 'Falta una sirena.' : '';
    box.querySelector('small').textContent = select.value === 'manual' ? 'Vos elegís cuándo actuar.' :
      missing || 'También reacciona a falsas alarmas. Comparte la espera con la tecla.';
  }
  select.onchange = () => { save.protocol = select.value; persist(); update(); };
  let count = 0;
  badges.forEach((name,i) => {
    const done = (save.medals[save.lv] || 0) & (1<<i);
    if (done) count++;
    const li = document.createElement('li');
    li.textContent = (done ? 'Ganada · ' : '') + name + ' — ' + rules[i];
    box.querySelector('ul').append(li);
  });
  box.querySelector('summary').textContent = 'Medallas por victoria · '+count+'/3';
  if (daily) {
    box.querySelector('details').innerHTML = '<summary>Reglas de la guardia</summary><small>Defendé la casa en una noche. Sumás por valor salvado, estrellas, detenidos y ahorro. Si perdés, cero puntos. La campaña queda aparte.</small>';
    box.querySelector('details').open = true;
  }
  panel.prepend(box);
  update();
  return update;
}
