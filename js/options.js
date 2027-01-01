const channels = {music:'Música y tensión',fx:'Efectos',ambient:'Ambiente',voice:'Voz del altavoz'};
const actions = {'1':'Sirena','2':'Luces','3':'Altavoz','4':'911',c:'Cámaras',v:'Vista',n:'Empezar noche',r:'Vender',z:'Deshacer',q:'Girar izquierda',e:'Girar derecha'};
const keys = '1234567890abcdefghijklmnoqrstuvwxyz';
const volume = v => Number.isFinite(v) ? Math.max(0,Math.min(100,v)) : 100;

export function settings(raw) {
  const op = {vol:volume(raw?.vol),mov:raw?.mov===0?0:1,keys:{}};
  for (const channel in channels) op[channel]=volume(raw?.[channel]);
  for (const id of Object.keys(actions)) {
    const key=raw?.keys?.[id];
    op.keys[id]=typeof key==='string' && key.length===1 && keys.includes(key) ? key : id;
  }
  if (new Set(Object.values(op.keys)).size!==Object.keys(actions).length)
    for (const id in actions) op.keys[id]=id;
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
    $('oMov').closest('label').before(label);
  }
  const bindings=document.createElement('details');
  bindings.innerHTML='<summary>Personalizar teclas</summary><small>Si la tecla ya está en uso, intercambiamos las dos acciones.</small>';
  $('oDef').before(bindings);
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
