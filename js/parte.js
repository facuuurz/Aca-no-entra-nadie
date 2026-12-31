// Retener coordenadas del incidente, nunca las referencias mutables del simulador.
const events = new Set(['seen','open','in','grab','drop','arrest','stolen','gone','cut','spray','cae']);
export function record(log, e, sim) {
  if (!events.has(e.k) || !e.th || !e.m) return;
  const {x,z,n} = e.th;
  log.push({k:e.k, m:e.m, t:e.t, x,z,n, index:sim.th.indexOf(e.th),
    zone:sim.where(x,z), upper:!!sim.g.up(x), ...(e.o ? {op:e.o.i} : {})});
}

export function advice(log) {
  const breach = log.find(e => e.k === 'in');
  const blind = log.find(e => e.k === 'in' &&
    !log.some(a => a.index === e.index && a.k === 'seen' && a.t <= e.t));
  if (blind) return [blind, 'Entró sin detección previa. Apuntá una cámara al acceso o instalá un magnético.'];
  const grab = log.find(e => e.k === 'grab');
  if (grab) return [grab, 'Llegó hasta el botín. Ganá tiempo con una traba y llamá al 911 cuando lo detectes.'];
  if (breach) return [breach, 'Lo viste venir. Probá encender las luces antes de que cruce.'];
  return [log.find(e => e.k === 'arrest') || log[0], 'Ni pasaron del patio. La comisión vecinal te debe una docena de facturas.'];
}

// Un índice binario evita recorrer toda la noche por cada cuadro de la repetición.
export function upperFrame(frames, time) {
  let lo = 1, hi = frames.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (frames[mid].t > time) hi = mid;
    else lo = mid + 1;
  }
  return hi;
}

export function showPart(G, container, clock, replay) {
  const log = G.incidents;
  if (!log.length) return;
  const [focus, tip] = advice(log);
  const panel = document.createElement('section');
  panel.className = 'parte';
  panel.innerHTML = `<strong>PARTE DE LA CUADRA</strong><p></p>
    <label>Revisar incidente<select aria-label="Incidente de la noche"></select></label>
    <canvas width="800" height="400" role="img"></canvas>
    <label class="chk"><input type="checkbox"> Ver los recorridos de todos</label>
    <small></small><button type="button">Ver en la repetición</button>`;
  panel.querySelector('p').textContent = focus.zone + ' · ' + tip;
  const list = panel.querySelector('select');
  for (const e of log) list.add(new Option(clock(e.t)+' · '+e.m));
  list.selectedIndex = log.indexOf(focus);
  const map = panel.querySelector('canvas');
  const draw = () => {
    const e = log[list.selectedIndex], {g,L} = G.sim;
    const [w,d] = L.lot;
    const ctx = map.getContext('2d');
    const todos = panel.querySelector('input').checked;
    const route = todos ? G.frames.flatMap(f=>f.th).filter(p=>!!p.up===e.upper && p.st!=='fin')
      : G.frames.filter(f=>f.t<=e.t).map(f=>f.th[e.index]).filter(p=>p && !!p.up===e.upper);
    const xs=[-w/2,w/2,g.rx(e.x),...route.map(p=>p.x)];
    const zs=[-d/2,d/2,e.z,...route.map(p=>p.z)];
    const cx=(Math.min(...xs)+Math.max(...xs))/2, cz=(Math.min(...zs)+Math.max(...zs))/2;
    const scale = Math.min(750/(Math.max(...xs)-Math.min(...xs)+1),365/(Math.max(...zs)-Math.min(...zs)+1));
    const up = e.upper, offset = up ? g.off : 0;
    ctx.setTransform(scale,0,0,scale,400-cx*scale,200-cz*scale);
    ctx.fillStyle = '#121210';
    ctx.fillRect(cx-400/scale,cz-200/scale,800/scale,400/scale);
    ctx.lineWidth = .1;
    ctx.strokeStyle = '#5c594e';
    ctx.strokeRect(-w/2,-d/2,w,d);
    for (const r of L.rooms) if (!!r.up === up) {
      ctx.fillStyle='#2f2d27';
      ctx.fillRect(r.x-offset,r.z,r.w,r.d);
      ctx.strokeStyle='#b9b4a2';
      ctx.strokeRect(r.x-offset,r.z,r.w,r.d);
    }
    ctx.fillStyle='#8fd0ff';
    for (const o of g.ops) if (!!o.up === up)
      ctx.fillRect(o.x-offset-.22,o.z-.22,.44,.44);
    let moving=false;
    // Cada recorrido lleva color y trazo propios, para no depender solo del color.
    const trazar = (index, hasta, color, trazo) => {
      moving=false;
      ctx.strokeStyle=color; ctx.setLineDash(trazo); ctx.beginPath();
      for (const frame of G.frames) {
        if (frame.t > hasta) break;
        const p = frame.th[index];
        if (!p || !!p.up !== up || p.st === 'fin') { moving=false; continue; }
        if (moving) ctx.lineTo(p.x,p.z);
        else ctx.moveTo(p.x,p.z);
        moving=true;
      }
    };
    const x=g.rx(e.x);
    if (todos) {
      ctx.lineWidth=.13;
      const colores=['#ff9a6b','#8fd0ff','#b8ff8a','#ff8ad0','#d6c2ff','#fff06b'];
      G.sim.th.forEach((_,i)=> { if (i !== e.index) { trazar(i,1e9,colores[i%6],[[],[.5,.25],[.15,.2]][i%3]); ctx.stroke(); } });
    }
    ctx.lineWidth=.2;
    trazar(e.index,todos?1e9:e.t,'#ffd64f',[]);
    if (moving && !todos) ctx.lineTo(x,e.z);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x,e.z,.45,0,Math.PI*2);
    ctx.fillStyle='#ff725e';
    ctx.fill();
    ctx.strokeStyle='white';
    ctx.stroke();
    const label = e.n+' · '+(up?'Planta alta':'Planta baja')+' · '+e.zone;
    map.setAttribute('aria-label','Recorrido hasta el incidente de '+label);
    panel.querySelector('small').textContent=label;
  };
  list.onchange=draw;
  panel.querySelector('input').onchange=draw;
  panel.querySelector('button').onclick=()=> {
    if (!G.rec) replay(log[list.selectedIndex]);
  };
  container.querySelector('.bs').after(panel);
  draw();
}
