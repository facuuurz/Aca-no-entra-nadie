// Contra quién rinde cada equipo, con qué se combina y qué le falta para funcionar. Reglas puras para la ficha.
import { DEV } from './data.js';
const hay = (S, f) => S.devices.some(d => f(DEV[d.t], d.t));
const sensor = D => D.sens || D.cam, sirena = D => D.siren, wifi = D => D.net === 'wifi';
// contra: a quién frena o molesta. con: equipos que lo potencian.
const R = {
  cam_wifi: ['Todos. Con pruebas, cada detenido paga más.', ['luz', 'nvr', 'poe']], cam_falsa: ['Burros y mañosos. Los vivos se dan cuenta.', ['cam_wifi', 'cartel']], cam_timbre: ['Disfrazados, como El Delivery.', ['perro', 'cerrojo']],
  cam_poe: ['Hackers y los que llevan inhibidor.', ['luz', 'nvr']], gnomo: ['Los que pintan o esquivan cámaras.', ['luz']], cam_ptz: ['Los que rondan el frente.', ['central', 'luz']], cam_term: ['Noches de niebla.', ['niebla']], dron: ['Los que trepan a la terraza.', ['pir_ext', 'magnetico']],
  pir: ['Silenciosos que ya entraron.', ['central', 'sirena_int']], magnetico: ['Cualquiera que abra algo.', ['central', 'cerrojo', 'rejas']], vibracion: ['Los que fuerzan despacio.', ['central', 'rejas']], rotura: ['Los que rompen vidrios.', ['central']], grava: ['Los que rondan el jardín.', ['luz', 'perro']], microfono: ['Los que fuerzan a lo bruto.', ['central']],
  barrera: ['Los que entran por el costado.', ['central', 'cerco']], alfombra: ['Vivos y silenciosos.', ['caja', 'central']], pir_ext: ['Todos, antes de que toquen la casa.', ['central', 'sirena_ext']], radar: ['Los que se quedan quietos.', ['central', 'poe']],
  sirena_ext: ['Todos los que estén cerca, a la vez.', ['central', 'vecinal']], luz: ['Los que vienen a oscuras.', ['cam_wifi', 'cam_poe']], cartel: ['Burros y mañosos.', ['cam_wifi']], simulador: ['Burros y mañosos, desde la vereda.', ['luz', 'cartel']], sirena_int: ['Los que ya están adentro.', ['central', 'pir']],
  central: ['Todos: reacciona mientras vos mirás otra cosa.', ['magnetico', 'sirena_ext', 'monitoreo', 'g4']], altavoz: ['El que está por entrar.', ['cam_wifi', 'poe']], vecinal: ['Los que rondan mucho.', ['sirena_ext', 'central']], cumbia: ['Todos, hasta el más vivo.', ['caja', 'cam_wifi']], monitoreo: ['Bandas grandes: la policía llega antes.', ['central']], holograma: ['Todos los que lleguen al botín.', ['caja', 'ups']], niebla: ['Grupos que entran juntos.', ['cam_term', 'pir']],
  traba: ['Burros en las ventanas.', ['magnetico', 'rejas']], cerrojo: ['Burros en las puertas.', ['magnetico', 'multipunto']], bloquecitos: ['Los que andan en medias.', ['caja', 'cam_wifi']], rejas: ['Los que entran por ventanas.', ['vibracion', 'magnetico']], film: ['Los que rompen vidrios sin mirar.', ['rotura', 'traba']], senuelo: ['Burros y mañosos.', ['cam_wifi', 'alfombra']], multipunto: ['Los que saben de cerraduras.', ['cerrojo', 'magnetico']], caja: ['Los que van directo a lo más caro.', ['alfombra', 'cumbia']],
  smart: ['Bandas: se vuelve a trabar para el siguiente.', ['poe', 'firewall']], persiana: ['Ventanales y vidrios grandes.', ['ups', 'rejas']], blindada: ['Los que insisten con la puerta.', ['magnetico']], reja_sky: ['Los que trepan y entran por el techo.', ['magnetico', 'puas']], grasa: ['Los que trepan por el caño.', ['puas']], puas: ['Los que trepan por el caño.', ['grasa', 'reja_sky']],
  espinas: ['Los que saltan el cerco.', ['porton', 'concertina']], porton: ['Los que entran caminando por el frente.', ['espinas', 'cerco']], aspersor: ['Los que cruzan el jardín.', ['perro', 'luz']], concertina: ['Los que saltan el cerco.', ['porton', 'cerco']], cerco: ['Los que saltan el cerco.', ['porton', 'ups']],
  perro: ['El que anda solo por el jardín.', ['luz', 'aspersor', 'cam_timbre']], gansos: ['Los que traen bifes.', ['perro', 'aspersor']], aspiradora: ['Los que ya entraron.', ['pir']], garita: ['Los que se quedan en el jardín.', ['perro', 'luz']],
  ups: ['Cortes de luz.', ['central', 'cam_wifi']], gabinete: ['Volta y El Profesor, que cortan el medidor.', ['ups']], poe: ['Hackers, inhibidores y cortes de internet.', ['cam_wifi', 'ups']], nvr: ['Todos: pagan más si hay pruebas.', ['cam_wifi', 'cam_poe']], g4: ['Cortes de internet.', ['central', 'ups']], generador: ['Cortes de luz largos.', ['ups']], firewall: ['Hackers, como Ruth y La Sombra.', ['poe', 'smart']], antijam: ['Los que llevan inhibidor.', ['central']], solar: ['Cualquier corte de luz.', ['cerco', 'niebla']],
};
export const contra = t => R[t]?.[0] || '';
// Solo recomienda lo que esa casa puede usar y todavía no está puesto
export const combina = (t, S, sirve) => (R[t]?.[1] || []).filter(x => sirve(x) && !hay(S, (_, k) => k === x)).slice(0, 2);
// Lo que impide que funcione hoy. Devuelve { m: aviso, t: equipo para resolverlo } o null.
export function falta(t, S) {
  const no = f => !hay(S, (D, k) => k !== t && f(D, k)), D = DEV[t];
  if (t === 'central') { if (no(sensor)) return { m: 'Nadie le avisa: necesita un sensor.', t: 'magnetico' }; if (no(sirena)) return { m: 'Llama al 911, pero no suena nada: sumale una sirena.', t: 'sirena_ext' }; }
  if (t === 'monitoreo' && no((_, k) => k === 'central')) return { m: 'Sin central de alarma no hace nada.', t: 'central' };
  if (t === 'nvr' && no(D => D.cam)) return { m: 'No tiene qué grabar: poné una cámara.', t: 'cam_wifi' };
  if (t === 'g4' && no((D, k) => k === 'central' || D.cam)) return { m: 'No tiene a quién conectar: necesita una central o una cámara.', t: 'central' };
  if (t === 'dron' && no(sensor)) return { m: 'Nadie le avisa que despegue: necesita un sensor o una cámara.', t: 'magnetico' };
  if ((t === 'firewall' || t === 'poe') && no(wifi)) return { m: 'Todavía no tenés equipos con WiFi para proteger.', t: 'cam_wifi' };
  if ((t === 'concertina' || t === 'espinas') && D && no((_, k) => k === 'porton') && S.frenteAbierto) return { m: 'El frente está abierto: entran caminando y no trepan.', t: 'porton' };
  return null;
}
