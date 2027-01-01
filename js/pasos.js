// Los quince pasos del tutorial. Cada tarea se cumple cuando el juego comprueba que se hizo.
// tarea: t texto, ok condición, tk teclas o gestos, foco selectores que se resaltan, mano gesto animado, pista ayuda extra.
import { DEV } from './data.js';
import { accesos, lugarDe } from './cobertura.js';
import { ENTRADA, miraEntrada, sensorPuesto } from './guiada.js';
import { $, G } from './comun.js';
import { proxima } from './mejoras.js';

const cam = () => G.save.devices.find(d => DEV[d.t].cam);
const enLista = (t, cat) => document.querySelector(`#cards .card[data-t="${t}"]`) ? [`#cards .card[data-t="${t}"]`] : $('dock').classList.contains('plegado') && !document.querySelector(`#tabs [data-c="${cat}"]`) ? ['#bCat'] : [`#tabs [data-c="${cat}"]`];
const colocar = t => $('insp').hidden || !document.querySelector(`#insp [data-put="${t}"]`) ? null : [`#insp [data-put="${t}"]`];
const rojas = () => accesos(G.grid, G.save).filter(a => a.n === 2);
const peor = n => accesos(G.grid, G.save).filter(a => a.n >= n);
const niveles = () => G.save.devices.reduce((a, d) => a + (d.lv || 1), 0);
const pared = (x, z, nx, nz, y = 2.3) => ({ x, y, z, nx, nz, w: .85, h: .85 });
const abertura = o => ({ x: o.x + o.nx * .16, y: o.t === 'door' ? 1.05 : 1.45, z: o.z + o.nz * .16, nx: o.nx, nz: o.nz, w: o.t === 'door' ? 1.05 : 1.35, h: o.t === 'door' ? 2.05 : 1.15 });
const entrada = () => G.grid.ops[ENTRADA];
const cacho = () => G.sim?.th[0];

export const PASOS = [
  { id: 'vista', n: 'Mirar la casa', t: 'Date una vuelta por la casa', m: 'Nati se fue de vacaciones y te dejó las llaves. Mirá bien por dónde se puede entrar.', luz: [],
    tareas: [
      { t: 'Girala', ok: E => E.vista.giro > .4, tk: [['raton', 'izq'], 'arrastrar'], to: ['un dedo', 'arrastrar'], mano: 'girar', pista: 'Apretá el botón izquierdo sobre el pasto y mové el mouse sin soltar.', pistaT: 'Apoyá un dedo sobre el pasto y movelo sin levantarlo.' },
      { t: 'Movela', ok: E => E.vista.corre > .7, tk: [['raton', 'der'], 'arrastrar'], to: ['dos dedos', 'juntos'], mano: 'correr', pista: 'Es lo mismo, pero con el botón derecho.', pistaT: 'Apoyá dos dedos y llevalos para el mismo lado.' },
      { t: 'Acercate', ok: E => E.vista.zoom > .09, tk: [['raton', 'rueda'], 'ruedita'], to: ['dos dedos', 'separar'], mano: 'zoom', pista: 'Girá la ruedita del mouse hacia adelante o hacia atrás.', pistaT: 'Apoyá dos dedos y separalos.' }],
    bien: 'Ya conocés el barrio.' },
  { id: 'techo', n: 'Sacar y poner el techo', t: 'La casa tiene techo, por ahora', m: 'Sacalo para trabajar adentro y ponelo para ver la casa entera.', luz: ['#der'], orden: 1,
    tareas: [
      { t: 'Poné el techo', ok: () => G.V.lv === 2, tk: [['tecla', 'v']], to: ['tocar', 'Techo'], foco: () => ['#vRoof'] },
      { t: 'Volvé a mirar adentro', ok: () => G.V.lv === 0, tk: [['tecla', 'v']], to: ['tocar', 'Adentro'], foco: () => ['#vP0'] }],
    pista: 'Los botones están arriba a la derecha.', bien: 'Ni un albañil lo hace tan rápido.' },
  { id: 'informe', n: 'Leer el informe', t: 'Enterate de quién viene', m: 'El informe te cuenta quiénes vienen esta noche y qué saben hacer.', luz: ['#bInf', '#intel'],
    tareas: [{ t: 'Abrí el informe', ok: () => !$('intel').hidden, tk: [['raton', 'izq'], 'clic'], to: ['tocar'], foco: () => ['#bInf'] }], alSalir: () => { if (!$('intel').hidden) G.informe(false, 1); },
    pista: 'Es el botón que dice «Esta noche», arriba a la izquierda.', bien: 'Cacho. Sin plan y sin herramientas. Buen comienzo.', espera: 3 },
  { id: 'camara', frente: 1, n: 'Colocar una cámara', t: 'Que alguien mire la puerta', m: 'Elegí la Cámara WiFi y ponela donde brilla la pared. Sin cámaras no hay pruebas.', luz: ['#dock', '#insp', '#der'], orden: 1, cat: 'ver', compra: ['cam_wifi'],
    tareas: [
      { t: 'Elegí la Cámara WiFi', ok: () => G.pick === 'cam_wifi' || !!cam(), tk: [['raton', 'izq'], 'clic'], to: ['tocar', 'Colocar'], foco: () => colocar('cam_wifi') || enLista('cam_wifi', 'ver') },
      { t: 'Ponela mirando la entrada', ok: () => !!miraEntrada(G.grid, G.save), tk: [['raton', 'izq'], 'clic en la pared'], to: ['tocar', 'la pared'], brillo: () => [pared(entrada().x + 1.35, entrada().z + .12, 0, 1)], mano: 'tocar', foco: () => G.pick || cam() ? [] : enLista('cam_wifi', 'ver') }],
    pista: 'La pared que brilla está al lado de la puerta del frente.', bien: 'Ahora la puerta tiene quien la mire.',
    mal: () => cam() && !G.mov && !miraEntrada(G.grid, G.save) ? 'Esa cámara mira para otro lado. Arrastrala hasta donde brilla la pared.' : '' },
  { id: 'apuntar', frente: 1, n: 'Apuntar la cámara', t: 'Apuntala bien', m: 'Todavía se le escapa la puerta. Elegí la cámara y girala hasta que la vea.', luz: ['#insp', '#der'], orden: 1,
    entra: E => { E.giro0 = new Map(G.save.devices.map(d => [d.uid, d.r])); },
    tareas: [
      { t: 'Tocá la cámara que pusiste', ok: () => G.sel && !!DEV[G.sel.t].cam, tk: [['raton', 'izq'], 'clic en la cámara'], to: ['tocar', 'la cámara'], brillo: () => { const d = cam(); return d ? [pared(d.x, d.z, Math.sin(d.wr ?? 0), Math.cos(d.wr ?? 0))] : []; }, mano: 'tocar' },
      { t: 'Girala hasta que vea la puerta', ok: E => { const d = miraEntrada(G.grid, G.save, true); return !!d && Math.abs(d.r - (E.giro0.get(d.uid) ?? d.r + 1)) > .15; }, tk: [['tecla', 'q'], ['tecla', 'e']], to: ['deslizar', 'Apuntar'], foco: () => $('insp').hidden ? [] : ['#insp #iAim'], suelto: E => !G.sel && !E.hechas.has(1) }],
    pista: () => { const d = G.sel, p = entrada(); return d?.x == null ? 'Si se soltó la cámara, volvé a tocarla.' : `Girá con ${d.x > p.x ? 'E' : 'Q'} hasta que la zona amarilla tape la puerta.`; }, pistaT: 'Mové la barra «Apuntar» de la ficha hasta que la zona amarilla tape la puerta.', bien: 'Cara, perfil y hasta el número de zapatilla.' },
  { id: 'sensor', frente: 1, n: 'Poner un sensor', t: 'Una puerta que avisa', m: 'El sensor magnético grita apenas abren. Va en una puerta o una ventana.', luz: ['#dock', '#insp', '#der'], orden: 1, compra: ['magnetico'],
    tareas: [
      { t: 'Elegí el Sensor magnético', ok: () => G.pick === 'magnetico' || !!sensorPuesto(G.save), tk: [['raton', 'izq'], 'clic'], to: ['tocar', 'Colocar'], foco: () => colocar('magnetico') || enLista('magnetico', 'sentir') },
      { t: 'Tocá una puerta o una ventana', ok: () => !!sensorPuesto(G.save), tk: [['raton', 'izq'], 'clic'], to: ['tocar'], brillo: () => G.grid.ops.filter(o => o.ext).map(abertura), mano: 'tocar', foco: () => G.pick ? [] : enLista('magnetico', 'sentir') }],
    pista: 'Está en la segunda pestaña del catálogo, la de Sensores.', bien: 'Si la tocan, te enterás vos y media cuadra.' },
  { id: 'mover', frente: 1, n: 'Mover y deshacer', t: 'Equivocarse es gratis', m: 'Mové un equipo a cualquier lado y después deshacelo. No cuesta plata.', luz: ['#insp', '#deshacer', '#dock', '#der'], orden: 1,
    tareas: [
      { t: 'Elegí un equipo tuyo', ok: () => !!G.sel || !!G.mov, tk: [['raton', 'izq'], 'clic'], to: ['tocar', 'un equipo'], brillo: () => { const d = cam(); return d ? [pared(d.x, d.z, Math.sin(d.wr ?? 0), Math.cos(d.wr ?? 0))] : []; }, mano: 'tocar' },
      { t: 'Movelo a otro lugar', ok: E => E.hizo('mover'), tk: [['tecla', 'x'], 'y clic'], to: ['Mover', 'y tocar'], foco: () => $('insp').hidden || G.mov ? [] : ['#insp [data-mv]'], suelto: () => !G.sel && !G.mov },
      { t: 'Deshacelo', despeja: 1, ok: E => E.hizo('deshacer mover'), tk: [['tecla', 'z']], to: ['tocar', '↶'], foco: () => ['#bUndo'] }],
    pista: 'También podés arrastrar un equipo elegido con el mouse.', pistaT: 'El botón Mover está en la ficha del equipo.', bien: 'Acá no pasó nada, señor juez.' },
  { id: 'capas', n: 'Ver lo que falta cubrir', t: 'Mirá lo que ellos miran', m: 'Cobertura muestra qué ve cada equipo. Accesos marca en rojo las entradas regaladas.', luz: ['#der'],
    tareas: [
      { t: 'Prendé Cobertura', ok: () => G.capa === 'cov', tk: [['tecla', 'g']], to: ['tocar', 'Cobertura'], foco: () => ['#vCov'] },
      { t: 'Prendé Accesos', ok: () => G.capa === 'acc', tk: [['raton', 'izq'], 'clic'], to: ['tocar', 'Accesos'], foco: () => ['#vAcc'] }],
    pista: 'Los tres botones están arriba a la derecha, debajo del techo.', bien: 'Lo rojo es una invitación.' },
  { id: 'refuerzo', frente: 1, n: 'Reforzar una entrada', t: 'Cerrale la puerta a uno', m: 'Elegí una entrada en rojo y sumale algo que avise o que la frene.', luz: ['#dock', '#insp', '#der'], orden: 0, compra: ['cerrojo', 'traba', 'magnetico'],
    entra: E => { if (G.capa !== 'acc') G.verCapa('acc'); const n = rojas().length ? 2 : 1; E.flojas = new Set(peor(n).map(a => a.o.i)); E.corte = n; },
    tareas: [{ t: 'Que una entrada deje de estar en rojo', ok: E => accesos(G.grid, G.save).some(a => E.flojas.has(a.o.i) && a.n < E.corte), tk: [['raton', 'izq'], 'clic'], to: ['tocar'], brillo: E => accesos(G.grid, G.save).filter(a => E.flojas.has(a.o.i) && a.n >= E.corte).map(a => abertura(a.o)), mano: 'tocar', foco: () => G.pick ? [] : colocar('magnetico') || enLista('magnetico', 'sentir') }],
    pista: 'Lo más directo: otro sensor magnético en una entrada que brille.', bien: 'Una menos para preocuparse.',
    mal: E => { const o = G.save.devices.at(-1); const a = o?.op != null && E.compras ? accesos(G.grid, G.save).find(x => x.o.i === o.op) : null; return a?.n === 2 ? `${lugarDe(G.grid, a.o)}: ahora se abre en ${Math.round(a.t)} s. Tiene que aguantar 9 o avisar.` : ''; } },
  { id: 'mejora', n: 'Mejorar un equipo', t: 'Del taller salís mejor', m: 'Cada equipo se mejora por separado y sube hasta el nivel 3. Esta la paga Nati.', luz: ['#dock', '#taller', '#insp', '#der'], orden: 1, mejora: 1,
    entra: E => { E.nivel0 = niveles(); const l = G.save.devices.map(d => proxima(d)?.precio).filter(Boolean); if (l.length) E.asegura(Math.min(...l)); },
    tareas: [
      { t: 'Abrí el taller', ok: E => !$('taller').hidden || niveles() > E.nivel0, tk: [['tecla', 't']], to: ['tocar', '▲'], foco: () => ['#bTal'] },
      { t: 'Elegí uno y mejoralo', ok: E => niveles() > E.nivel0, tk: [['raton', 'izq'], 'clic'], to: ['tocar'], foco: () => $('taller').hidden ? [document.querySelector('#insp [data-up=uno]') ? '#insp [data-up=uno]' : '#bTal'] : G.tal ? G.elegidos.size ? ['#taller [data-pagar]'] : ['#taller .eq:not(.max) input'] : ['#taller .modelo'] }],
    pista: 'Tocá un modelo, marcá el equipo y apretá Mejorar.', bien: 'Recién salido del taller y sin olor a nafta.', alSalir: () => G.cerrarTaller(),
    mal: E => { const l = G.save.devices.map(d => proxima(d)?.precio).filter(Boolean); if (l.length && G.save.money < Math.min(...l)) E.asegura(Math.min(...l)); return ''; } },
  { id: 'noche', n: 'Empezar la noche', t: 'Que venga la noche', m: 'Antes de arrancar te muestro cuánta plata te queda y qué te falta. Leelo siempre.', luz: ['#bGo', '#dock', '#der'], orden: 1, noche: 1,
    tareas: [
      { t: 'Tocá el botón rojo', ok: () => !!$('repaso') || G.ph !== 'plan', tk: [['tecla', 'n']], to: ['tocar', 'el botón rojo'], foco: () => ['#bGo'] },
      { t: 'Leé el repaso y arrancá', ok: () => G.ph === 'trans' || G.ph === 'night', tk: [['raton', 'izq'], 'clic'], to: ['tocar'], foco: () => $('repaso') ? [] : ['#bGo'], suelto: () => !$('repaso') && G.ph === 'plan' }],
    pista: 'Está abajo a la derecha.', bien: 'Apagá el mate. Empezó.' },
  { id: 'luces', n: 'Prender las luces', t: 'Ahí viene Cacho', m: 'Un ladrón con luz encima se pone nervioso, y la cámara junta pruebas más rápido.', luz: ['#aLuz', '#act'], accion: 'luces',
    cuando: () => G.ph === 'night' && G.sim.distancia() < 7.4 && cacho().known, antes: 'Quedate atento. Alguien viene por la vereda.',
    tareas: [{ t: 'Prendé las luces', ok: E => E.hizo('luces'), tk: [['tecla', '2']], to: ['tocar', 'Luces'], foco: () => ['#aLuz'] }], pista: 'Es el segundo botón de abajo.', bien: 'Lo agarraste en pijama. Bueno, casi.' },
  { id: 'monitor', n: 'Mirar por la cámara', t: 'Miralo por la cámara', m: 'Desde la cámara ves lo mismo que va a ver el juez.', luz: ['#feed', '#spd', '#kx'], camara: 1,
    cuando: () => G.ph === 'night' && G.sim.t > G.tutor.E.t0sim + 1.4, antes: 'Mirá cómo se le va la cara de valiente.', orden: 1,
    tareas: [
      { t: 'Abrí la cámara', ok: () => !!G.S.cctv, tk: [['tecla', 'c'], 'o', ['fija', 'Tab']], to: ['tocar', 'Cámaras'], foco: () => ['#nView'] },
      { t: 'Volvé a la casa', ok: () => !G.S.cctv, tk: [['tecla', 'c'], 'o', ['fija', 'Esc']], to: ['tocar', 'Volver'], foco: () => ['#kx'], corre: 4 }],
    pista: 'El botón Cámaras está abajo a la derecha.', pista2: 'Para volver, tocá «Volver a la casa».', bien: 'Sonrió y todo. Un profesional.' },
  { id: 'sirena', n: 'Tocar la sirena', t: 'Está forzando la puerta', m: 'La sirena lo asusta de a poco mientras suena. Después tarda en recargarse.', luz: ['#aSir', '#act'], accion: 'sirena',
    cuando: () => G.ph === 'night' && cacho()?.st === 'fuerza', antes: 'Va derecho a la puerta. Esperá a que la toque.',
    tareas: [{ t: 'Hacé sonar la sirena', ok: E => E.hizo('sirena'), tk: [['tecla', '1']], to: ['tocar', 'Sirena'], foco: () => ['#aSir'] }], pista: 'Es el primer botón de abajo.', bien: 'Se despertó hasta el perro de enfrente.' },
  { id: '911', n: 'Llamar al 911', t: 'Llamá al 911', m: 'El patrullero tarda unos segundos. Llamá solo cuando tengas a alguien a la vista: la falsa alarma se paga.', luz: ['#a911', '#act', '#pPow'], accion: '911',
    cuando: () => G.ph === 'night' && G.sim.t > G.tutor.E.t0sim + 1.6, antes: 'Escuchá ese escándalo.', orden: 1,
    tareas: [
      { t: 'Llamá', ok: E => E.hizo('911'), tk: [['tecla', '4']], to: ['tocar', '911'], foco: () => ['#a911'] },
      { t: 'Mirá cómo se lo llevan', ok: () => cacho()?.st === 'detenido' && ['escolta', 'sube', 'auto'].includes(cacho().ar?.ph), tk: [['fija', 'Espacio'], 'frena el tiempo'], to: ['tocar', '❚❚'], corre: 1e9 }],
    pista: 'Es el botón de la derecha, el del 911.', bien: 'Preso y con la remera puesta.' },
];
export const NOCHE = PASOS.findIndex(p => p.noche);
