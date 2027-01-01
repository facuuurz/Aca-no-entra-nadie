import {LEVELS} from './data.js';
import {decode} from './save.js';

// El turno cambia a medianoche de Argentina (UTC−3). La fecha queda fija al jugar.
const capital = [300,700,1350,2250,3300,4750,6500,8200];
export function daily(now=Date.now()) {
  const day = Math.floor((now - 10800000)/86400000);
  const index = day % LEVELS.length;
  const lv = index + 1;
  return {
    date:new Date(day*86400000).toISOString().slice(0,10),
    seed:1 + day % 200000,
    level:LEVELS[index],
    budget:capital[index],
    save:decode(JSON.stringify({lv,max:lv,money:capital[index],devices:[],adv:{[lv]:1}}))
  };
}
export function score(sim, remaining) {
  const r=sim.result;
  return r.win ? Math.round(1000*(1-r.lost)) + 250*r.stars + 30*r.det + Math.floor(remaining/10) : 0;
}
