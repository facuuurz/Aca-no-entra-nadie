import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaign, decode} from '../js/save.js';
import {award} from '../js/guardia.js';
import {record, advice, upperFrame} from '../js/parte.js';

const legacy = {money:60, lv:1, max:1, devices:[], used:{cam_wifi:4.25}, bag:{cam_wifi:1}};
const db = () => {
  const values = new Map();
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
};
test('migración conserva contribuciones y devuelve inventario una vez',()=>{
  const s = decode(JSON.stringify(legacy));
  assert.equal(s.money,120);
  assert.deepEqual(decode(JSON.stringify(s)),s);
  assert.equal(s.used.cam_wifi,4.25);
});
test('datos rotos, tipo heredado y apertura inexistente',()=>{
  for (const d of [null,{uid:1,t:'constructor'},{uid:1,t:'magnetico',op:900,x:1,z:1,r:0}])
    assert.equal(decode(JSON.stringify({...legacy,devices:[d]})),null);
  assert.equal(decode('{'),null);
});
test('rotación, recuperación y protección ante otra pestaña',()=>{
  const storage=db(), msgs=[], open=()=>campaign('s',m=>msgs.push(m),()=>storage);
  const a=open(), b=open();
  assert.ok(a.write(a.save));
  a.save.money=15;
  assert.ok(a.write(a.save));
  assert.equal(b.write(b.save),false);
  assert.equal(open().save.money,15);
  storage.setItem('s','{');
  const c=open();
  assert.equal(c.save.money,0);
  assert.ok(c.write(c.save));
  assert.equal(msgs.length,2);
});
test('preserva el original y permite jugar sin almacenamiento',()=>{
  const storage=db();
  storage.setItem('s','x');
  for (const provider of [()=>storage,()=>{throw Error()}]) {
    const c=campaign('s',()=>{},provider);
    assert.equal(c.write(c.save),false);
    assert.equal(storage.getItem('s'),'x');
  }
});
test('medallas únicas por propiedad y condicionadas a victoria',()=>{
  const save={medals:{}}, sim={L:{id:1},result:{win:false},protocol:'manual',th:[{end:'detenido',ev:.5}]};
  assert.deepEqual(award(save,sim),[]);
  sim.result.win=true;
  assert.equal(award(save,sim).length,3);
  assert.deepEqual(award(save,sim),[]);
  sim.L.id=2;
  sim.result.entered=1;
  sim.protocol='luces';
  assert.equal(award(save,sim).length,1);
});
test('el parte conserva la posición y distingue intrusos del mismo tipo',()=>{
  const log=[], th=[{x:2,z:3},{x:1,z:5}], sim={th,g:{up:()=>false},where:()=> 'Patio'};
  for (const [k,i] of [['seen',0],['in',0],['in',1]]) record(log,{k,m:k,t:log.length,th:th[i]},sim);
  th[1].z=9;
  assert.equal(advice(log)[0].z,5);
  const frames=[0,1,2,3,4].map(t=>({t}));
  assert.deepEqual([-1,1,2.4,5].map(t=>upperFrame(frames,t)),[1,2,3,4]);
});
import {settings,translate} from '../js/options.js';
test('teclas reasignadas, conflictos y valores fuera de escala',()=>{
  const o=settings({keys:{n:'b'},voice:180,fx:-1});
  assert.equal(o.voice,100);
  assert.equal(o.fx,0);
  assert.equal(translate(o.keys,'b'),'n');
  assert.equal(translate(o.keys,'n'),'');
  assert.equal(settings({keys:{n:'c'}}).keys.n,'n');
});
import {daily,score} from '../js/daily.js';
import {registro,anotar,rotacion,OBJETIVOS} from '../js/daily.js';
import {LEVELS} from '../js/data.js';
test('la guardia cambia a las 03 UTC, preserva presupuesto y no paga derrotas',()=>{
  const day=Date.UTC(2026,11,31,3);
  const a=daily(day), b=daily(day+1);
  assert.notEqual(daily(day-1).seed,a.seed);
  assert.equal(a.seed,b.seed);
  assert.equal(a.prox,day+86400000);
  a.save.money=0;
  assert.equal(b.save.money,b.budget);
  assert.equal(score({result:{win:false}},1000),0);
  assert.equal(score({result:{win:true,stars:2,det:2,lost:.25}},100),1320);
});
test('la rotación incluye todas las casas y nunca repite dos días seguidos',()=>{
  for (const total of [LEVELS.length, 5, 12]) for (let d=20000; d<22000; d++) assert.notEqual(rotacion(d,total),rotacion(d+1,total));
  const n=LEVELS.length, c=Math.ceil(20000/n)*n;
  assert.equal(new Set(Array.from({length:n},(_,i)=>rotacion(c+i))).size,n);
  assert.ok(LEVELS.some(l=>l.n==='Casa de Mariano'));
});
test('historial diario: mejor puntaje, intentos, racha y datos rotos',()=>{
  const storage=db(), turno=f=>({...daily(Date.UTC(2026,11,20)),date:f,budget:100,objetivos:OBJETIVOS.slice(0,1)});
  const noche=(win,stars)=>({dev:[],th:[],result:{win,stars,det:0,lost:0,stolen:0,entered:0,combo:0}});
  anotar(storage,turno('2026-12-20'),noche(true,1),0);
  const r=anotar(storage,turno('2026-12-21'),noche(true,3),0);
  assert.equal(r.racha,2); assert.equal(r.record,true);
  const peor=anotar(storage,turno('2026-12-21'),noche(false,0),0);
  assert.equal(peor.record,false); assert.equal(peor.hist.at(-1).intentos,2); assert.equal(peor.mejor,r.mejor);
  assert.equal(registro(storage,'2026-12-24').racha,0);
  storage.setItem('acanoentranadie1d','{'); assert.deepEqual(registro(storage).hist,[]);
});
