// Características físicas de lo que se puede robar.
// peso en kg, tam 1 chico, 2 mediano, 3 grande, t segundos para levantarlo, manos necesarias,
// ruido y visibilidad de 0 a 1, rar de 1 (común) a 3 (pieza única).
const B = (peso, tam, t, manos, ruido, vis, rar = 1) => ({ peso, tam, t, manos, ruido, vis, rar });
export const BOTIN = {
  // pantallas y electrónica
  Television_01: B(14, 3, 3.6, 2, .5, .9), television_flat: B(18, 3, 3.8, 2, .5, 1), monitor: B(5, 2, 2.6, 2, .35, .8), classic_laptop: B(4, 2, 1.8, 1, .2, .6, 2), notebook: B(1.6, 1, 1.3, 1, .15, .6), gabinete_pc: B(11, 2, 3.6, 2, .5, .7, 2), teclado: B(1, 1, 1.2, 1, .35, .4), auriculares: B(.3, 1, .9, 1, .1, .4), celular: B(.2, 1, .7, 1, .05, .5), tablet: B(.5, 1, .8, 1, .05, .5), parlante: B(4, 2, 1.8, 1, .3, .6), boombox: B(5, 2, 1.8, 1, .4, .7, 2), camara_fotos: B(1, 1, 1, 1, .1, .5, 2), gaming_console: B(3.5, 1, 1.7, 1, .2, .6), consola: B(2.5, 1, 1.5, 1, .2, .4), microondas: B(12, 2, 2.8, 2, .45, .6), licuadora: B(2.5, 1, 1.4, 1, .35, .4), ventilador: B(4, 2, 1.6, 1, .35, .7),
  // valores chicos
  joyero: B(.9, 1, 1.1, 1, .25, .5, 3), reloj: B(.2, 1, .8, 1, .05, .4, 3), billetes: B(.2, 1, .8, 1, .05, .4, 2), libro_mayor: B(1.2, 1, 1, 1, .1, .3, 2), treasure_chest: B(26, 3, 4.6, 2, .6, .9, 3),
  // arte y antigüedades
  fancy_picture_frame_01: B(4, 2, 2.6, 1, .25, .9, 3), fancy_picture_frame_02: B(6, 2, 2.8, 2, .25, .9, 3), marble_bust_01: B(16, 2, 3.4, 2, .4, .9, 3), horse_statue_01: B(3, 1, 1.8, 1, .3, .7, 2), gothic_statue: B(38, 3, 5.4, 2, .6, 1, 3), vintage_grandfather_clock_01: B(30, 3, 5, 2, .8, 1, 3),
  // de taller y de patio
  caja_herramientas: B(9, 2, 1.9, 1, .8, .6), bicicleta: B(13, 3, 2.8, 2, .5, .9, 2), garrafa: B(25, 2, 3.4, 2, .6, .7), disco_arado: B(12, 3, 3, 2, .8, .8, 2), reposera: B(3, 2, 1.4, 1, .3, .6),
  // instrumentos y cosas nuestras
  Ukulele_01: B(.6, 1, 1.1, 1, .4, .5, 2), guitarra: B(2.2, 2, 1.5, 1, .55, .7, 2), mate_equipo: B(1, 1, 1.2, 1, .35, .3), termo: B(1.4, 1, .8, 1, .2, .3), fernet: B(1.3, 1, .8, 1, .25, .4), camiseta: B(1.5, 2, 1.6, 1, .1, .8, 3), pava: B(.7, 1, .8, 1, .3, .3), sifon: B(1.8, 1, .9, 1, .3, .3),
};
export const ficha = l => ({ peso: 4, tam: 2, t: 2.4, manos: 1, ruido: .3, vis: .5, rar: 1, ...BOTIN[l.m], ...l });
