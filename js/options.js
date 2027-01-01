const channels = {music:'Música y tensión',fx:'Efectos',ambient:'Ambiente',voice:'Voz del altavoz'};
// Las primeras once existen desde la versión anterior. Las nuevas se acomodan sin pisar lo que el jugador eligió.
const viejas = {'1':'Sirena','2':'Luces','3':'Altavoz','4':'911',c:'Cámaras',v:'Vista',n:'Empezar noche',r:'Vender',z:'Deshacer',q:'Girar izquierda',e:'Girar derecha'};
const nuevas = {k:'Catálogo',t:'Taller de mejoras',x:'Mover equipo',y:'Rehacer',g:'Cobertura',f:'Seguir personaje',m:'Silenciar',h:'Ayuda y controles'};
export const actions = {...viejas,...nuevas};
const keys = '1234567890abcdefghijklmnoqrstuvwxyz';
const volume = v => Number.isFinite(v) ? Math.max(0,Math.min(100,v)) : 100;
const si = (v, base = 0) => v === 0 || v === 1 ? v : base;

export function settings(raw) {
  const op = {vol:volume(raw?.vol),mov:raw?.mov===0?0:1,keys:{},mudo:si(raw?.mudo),
    txt:[90,100,115,130].includes(raw?.txt)?raw.txt:100,con:si(raw?.con),dal:si(raw?.dal),
    cat:si(raw?.cat,1),inf:si(raw?.inf,1),res:si(raw?.res,1),
    tut:raw?.tut && typeof raw.tut==='object' ? Object.fromEntries(Object.entries(raw.tut).filter(([k,v])=>/^\w{1,12}$/.test(k)&&v===1).slice(0,12)) : {}};
  for (const channel in channels) op[channel]=volume(raw?.[channel]);
  const buena = id => { const k=raw?.keys?.[id]; return typeof k==='string' && k.length===1 && keys.includes(k) ? k : null; };
  for (const id of Object.keys(viejas)) op.keys[id]=buena(id) || id;
  if (new Set(Object.values(op.keys)).size!==Object.keys(viejas).length)
    for (const id of Object.keys(viejas)) op.keys[id]=id;
  for (const id of Object.keys(nuevas)) {
    const usadas=new Set(Object.values(op.keys));
    op.keys[id]=[buena(id),id,...keys].find(k=>k && !usadas.has(k));
  }
  return op;
}

export function translate(mapping,key) {
  return Object.keys(mapping).find(id=>mapping[id]===key) || (Object.hasOwn(mapping,key)?'':key);
}

export function setupOptions(op,audio,save) {
  const $ = id=>document.getElementById(id);
  const ui = new Map();
  audio.mix=op;
  function refresh() {
    for (const [id,input] of ui) {
      input.value=op[id];
      input.nextElementSibling.textContent=op[id]+'%';
    }
    for (const id in actions) $('bind-'+id).value=op.keys[id];
    document.querySelectorAll('#act kbd').forEach((el,i)=>el.textContent=op.keys[i+1].toUpperCase());
    document.querySelectorAll('[data-tecla]').forEach(el=>el.textContent=op.keys[el.dataset.tecla].toUpperCase());
    audio.updateMix();
  }
  for (const [id,name] of Object.entries(channels)) {
    const label=document.createElement('label');
    label.innerHTML='<span></span><input type="range" step="5" max="100" min="0"><output></output>';
    label.firstChild.textContent=name;
    const input=label.querySelector('input');
    input.oninput=()=>{ op[id]=+input.value; refresh(); };
    input.onchange=save;
    ui.set(id,input);
    $('mnSon').append(label);
  }
  const bindings=$('teclas');
  for (const [id,name] of Object.entries(actions)) {
    const label=document.createElement('label');
    label.textContent=name;
    const select=document.createElement('select');
    select.id='bind-'+id;
    for(const key of keys) select.add(new Option(key.toUpperCase(),key));
    select.onchange=()=>{
      const other=Object.keys(actions).find(k=>op.keys[k]===select.value);
      if (other) op.keys[other]=op.keys[id];
      op.keys[id]=select.value;
      refresh();
      save();
    };
    label.append(select);
    bindings.append(label);
  }
  refresh();
  return refresh;
}
