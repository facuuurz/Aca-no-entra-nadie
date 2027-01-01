// Compara el sistema propio con Rapier en la misma escena. RAPIER=/ruta/al/paquete/dist/rapier.mjs node tools/banco-fisico.mjs
import fs from 'fs';import zlib from 'zlib';import crypto from 'crypto';
const R=new URL('..',import.meta.url).pathname;
const {Grid,CS}=await import(R+'/js/rejilla.js');const {LEVELS}=await import(R+'/js/data.js');const C=await import(R+'/js/cuerpo.js');const {separar}=await import(R+'/js/gente.js');
const L=LEVELS[6];const PASOS=20*150,N=26;
function guion(i,n){return [Math.sin(i*2.3+n*.011*(1+i%3))*11,Math.cos(i*1.7+n*.009)*9]}
function propio(){const g=new Grid(L);const E=Array.from({length:N},(_,i)=>C.cuerpo({x:-10+i*.8,z:10+(i%3),r:0}));const t=performance.now();let mx=0;
 for(let n=0;n<PASOS;n++){const a=performance.now();for(const [i,e]of E.entries()){const [x,z]=guion(i,n);C.andar(e,x,z,2.8,1e9,C.PASO.corre,.05);C.mover(g,e,.05)}separar(E.map(e=>({e,x:e.x,z:e.z,ox:0,y:0,h:1.75,m:1,cin:0,rp:.22,o:{},pts:[[0,0,.28]]})),g);mx=Math.max(mx,performance.now()-a)}
 return {ms:performance.now()-t,mx,h:crypto.createHash('md5').update(JSON.stringify(E.map(e=>[e.x,e.z]))).digest('hex')}}
const t0=performance.now();const RAPIER=(await import(process.env.RAPIER||'@dimforge/rapier3d-compat')).default;await RAPIER.init();const ini=performance.now()-t0;
function rapier(){const g=new Grid(L);const w=new RAPIER.World({x:0,y:-9.81,z:0});w.timestep=.05;let n=0;
 w.createCollider(RAPIER.ColliderDesc.cuboid(80,.1,60).setTranslation(0,-.1,0));
 for(let z=0;z<=g.nz;z++)for(let x=0;x<g.nx;x++)if(g.H[z*g.nx+x]&&g.tapa(g.H[z*g.nx+x])){w.createCollider(RAPIER.ColliderDesc.cuboid(.25,1.3,.07).setTranslation(g.ox+(x+.5)*CS,1.3,g.oz+z*CS));n++}
 for(let z=0;z<g.nz;z++)for(let x=0;x<=g.nx;x++)if(g.V[z*(g.nx+1)+x]&&g.tapa(g.V[z*(g.nx+1)+x])){w.createCollider(RAPIER.ColliderDesc.cuboid(.07,1.3,.25).setTranslation(g.ox+x*CS,1.3,g.oz+(z+.5)*CS));n++}
 for(const h of g.sol){const a=Math.atan2(h.s,h.c);w.createCollider(RAPIER.ColliderDesc.cuboid(h.hx,.5,h.hz).setTranslation(h.x,.5,h.z).setRotation({x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)}));n++}
 const E=Array.from({length:N},(_,i)=>{const b=w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(-10+i*.8,.92,10+(i%3)));return{b,c:w.createCollider(RAPIER.ColliderDesc.capsule(.65,.22),b),e:C.cuerpo({x:-10+i*.8,z:10+(i%3),r:0})}});
 const k=w.createCharacterController(.02);k.enableAutostep(.35,.2,true);k.enableSnapToGround(.3);w.step();const t=performance.now();let mx=0;
 for(let s=0;s<PASOS;s++){const a=performance.now();for(const [i,o]of E.entries()){const p=o.b.translation();o.e.x=p.x;o.e.z=p.z;const [x,z]=guion(i,s);C.andar(o.e,x,z,2.8,1e9,C.PASO.corre,.05);k.computeColliderMovement(o.c,{x:o.e.vx*.05,y:-.1,z:o.e.vz*.05});const m=k.computedMovement();o.b.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z})}w.step();mx=Math.max(mx,performance.now()-a)}
 return {ms:performance.now()-t,mx,n,h:crypto.createHash('md5').update(JSON.stringify(E.map(o=>{const p=o.b.translation();return[p.x,p.z]}))).digest('hex')}}
propio();const A=[propio(),propio(),propio()],B=[rapier(),rapier(),rapier()];
const med=l=>l.map(o=>o.ms).sort((a,b)=>a-b)[1]/PASOS;
console.log('propio ms/paso',med(A).toFixed(4),'peor',Math.max(...A.map(a=>a.mx)).toFixed(2),new Set(A.map(a=>a.h)).size===1);
console.log('rapier ms/paso',med(B).toFixed(4),'peor',Math.max(...B.map(a=>a.mx)).toFixed(2),new Set(B.map(a=>a.h)).size===1,'colisionadores',B[0].n,'init ms',ini.toFixed(0));
const sz=f=>{const b=fs.readFileSync(f);return [b.length,zlib.gzipSync(b,{level:9}).length]};
console.log('tamaño rapier','','propio',sz(R+'/js/cuerpo.js'));
