// Álbum de ladrones. Los datos no conocen la pantalla: así se prueban sin navegador.
// save.album[id] = [detenciones, espantadas]. Es opcional: una partida vieja arranca vacía.
import { THIEF } from './data.js';
// Truco y declaración en la comisaría de cada uno
export const FIGURITAS = {
  cacho: ['Improvisa todo. Le sale mal.', 'Vi la puerta cerrada y me preocupé. Entré a ver si estaba todo bien.'],
  pocho: ['Empuja las puertas que dicen «tire».', 'Vine a devolver una escalera. No me acordaba a quién, así que fui probando.'],
  melli: ['Vienen de a dos y se delatan entre ellos.', 'Yo no fui, fue el otro. Y si el otro dice que fui yo, seguro fue el otro.'],
  chuly: ['Entra en medias y no hace ruido.', 'Soy sonámbulo, oficial. Las medias son para no despertarme.'],
  tito: ['Trepa cualquier pared.', 'Se me voló el barrilete al techo. ¿Qué barrilete? Justamente, se voló.'],
  volta: ['Te corta la luz desde el medidor.', 'Vine a bajarles la boleta. Fíjese: desde que llegué no gastaron nada.'],
  delivery: ['Al perro lo compra con un bife.', 'El pedido decía «dejar adentro de la caja fuerte». Yo cumplo.'],
  grafo: ['Pinta toda cámara que ve.', 'La cámara me pidió un retoque. Hay testigos, pero están pintados.'],
  fito: ['Tapa el WiFi con la mochila.', 'En la mochila llevo los apuntes. Son tan aburridos que cortan la señal.'],
  ruth: ['Abre cerraduras por WiFi.', 'La clave era 12345678. Técnicamente, la puerta la dejaron abierta ustedes.'],
  mono: ['Entra siempre por arriba.', 'Estaba bajando a tocar el timbre. Desde el techo queda más cerca.'],
  sombra: ['Va a lo más caro y carga de a dos.', 'No estaba robando. Estaba corrigiendo la decoración.'],
  profe: ['Estudió tu casa y sabe qué usás.', 'Era un trabajo práctico. Traigo la planificación firmada, por mí.'],
};
export const IDS = Object.keys(FIGURITAS);
const cuenta = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e6;
// Limpia lo guardado. Un dato roto se descarta sin perder el resto de la partida.
export function validar(a) {
  const r = {}; if (!a || typeof a !== 'object') return r;
  for (const id of IDS) { const v = a[id]; if (Array.isArray(v) && v.length === 2 && v.every(cuenta) && v[0] + v[1]) r[id] = [v[0], v[1]]; }
  return r;
}
// Suma la noche y devuelve los id de las figuritas que se pegaron recién.
export function sumar(save, ladrones) {
  const a = { ...save.album }, nuevas = [];
  for (const t of ladrones) {
    const k = t.end === 'detenido' ? 0 : t.end === 'espantado' || t.end === 'disuadido' ? 1 : -1; if (k < 0 || !FIGURITAS[t.id]) continue;
    const v = a[t.id] = a[t.id] ? [...a[t.id]] : [0, 0]; if (!k && !v[0]) nuevas.push(t.id); v[k] = Math.min(1e6, v[k] + 1);
  }
  if (Object.keys(a).length) save.album = a; return nuevas;
}
export const estado = (save, id) => { const v = save.album?.[id]; return !v ? 'nada' : v[0] ? 'pegada' : 'visto'; };
export const pegadas = save => IDS.filter(id => estado(save, id) === 'pegada').length;
export const nombre = id => THIEF[id].n;
