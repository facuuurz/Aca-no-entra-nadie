import { DEV, LEVELS, PROTOCOLS } from './data.js';

const int = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max;
const known = t => typeof t === 'string' && Object.hasOwn(DEV, t);
const validLevel = n => int(n, LEVELS.length) && n > 0;

export function decode(raw) {
  if (!raw || raw.length > 1000000) return null;
  try {
    const s = JSON.parse(raw);
    if (!s || !validLevel(s.lv) || !validLevel(s.max) || s.max < s.lv ||
        !int(s.money, 1e10) || !Array.isArray(s.devices) || s.devices.length > 4096 ||
        (s.version != null && s.version !== 2)) return null;
    const level = LEVELS[s.lv - 1], ids = new Set();
    const result = { version:2, lv:s.lv, max:s.max, money:s.money, devices:[],
      learned:typeof s.learned === 'string' ? s.learned.slice(0,500) : '',
      protocol:typeof s.protocol === 'string' && Object.hasOwn(PROTOCOLS,s.protocol) ? s.protocol : 'manual',
      max2:s.max2 ? 1 : 0, adv:{}, stars:{}, tech:{}, used:{}, nerf:{}, medals:{} };
    for (const {id} of LEVELS) {
      if (s.adv?.[id]) result.adv[id] = 1;
      if (s['p2'+id]) result['p2'+id] = 1;
      if (int(s.stars?.[id],3)) result.stars[id] = s.stars[id];
      if (int(s.medals?.[id],7)) result.medals[id] = s.medals[id];
    }
    for (const t of Object.keys(DEV)) {
      for (const [field,max] of [['tech',3],['nerf',2],['used',1e9]]) {
        const n = s[field]?.[t];
        if (n > 0 && (field === 'used' ? Number.isFinite(n) && n <= max : int(n,max))) result[field][t] = n;
      }
      if (!s.version && int(s.bag?.[t],4096)) result.money += DEV[t].p * s.bag[t];
    }
    for (const d of s.devices) {
      if (!d || !known(d.t) || !int(d.uid,1e9) || ids.has(d.uid)) return null;
      ids.add(d.uid);
      const mount = DEV[d.t].mount;
      if (mount === 'opening' && !int(d.op, level.ops.length-1)) return null;
      if (mount === 'loot' && !int(d.loot, level.loot.length-1)) return null;
      if (mount === 'wall' && !Number.isFinite(d.wr)) return null;
      if (!['system','perimeter'].includes(mount) &&
          ![d.x,d.z,d.r].every(v => Number.isFinite(v) && Math.abs(v)<500)) return null;
      const clean = {uid:d.uid,t:d.t};
      for (const k of ['x','z','r','wr','nx','nz','ups','fresh','bad','loot','op']) {
        if (k === 'op' && mount !== 'opening' || k === 'loot' && mount !== 'loot') continue;
        if (typeof d[k] === 'boolean' || Number.isFinite(d[k])) clean[k] = d[k];
      }
      result.devices.push(clean);
    }
    return result;
  } catch { return null; }
}

export function campaign(key, notify, storage = () => window.localStorage) {
  const backup = key + '.previous';
  let current, original, locked = false;
  try {
    original = storage().getItem(key);
    current = decode(original);
    if (!current) {
      current = decode(storage().getItem(backup));
      if (current) notify('Recuperamos la copia anterior de tu partida.');
      else if (original !== null) {
        locked = true;
        notify('Partida ilegible. Se conserva el original y jugás sin guardar.');
      }
    }
  } catch { locked = true; notify('Guardado local deshabilitado. Los cambios duran esta sesión.'); }
  return {
    save: current || decode('{"lv":1,"max":1,"money":0,"devices":[]}'),
    write(save) {
      if (locked) return false;
      try {
        const db = storage(), next = JSON.stringify(save);
        if (next === original) return true;
        if (!decode(next)) throw Error('invalid');
        if (db.getItem(key) !== original) {
          locked = true;
          notify('Otra pestaña cambió la partida. Recargá antes de continuar.');
          return false;
        }
        if (decode(original)) db.setItem(backup, original);
        db.setItem(key, next);
        original = next;
        return true;
      } catch { notify('No se pudo guardar. Revisá el espacio del navegador.'); return false; }
    }
  };
}
