// Datos del juego: equipos, ladrones y casas. Todo el balance se toca acá.
export const CATS = [
  { id: 'ver', n: 'Cámaras' }, { id: 'sentir', n: 'Sensores' }, { id: 'espantar', n: 'Alarmas' },
  { id: 'trabar', n: 'Trabas' }, { id: 'perim', n: 'Perímetro' }, { id: 'vivos', n: 'Guardianes' }, { id: 'energia', n: 'Energía y red' },
];
// mount: wall | ground | opening | loot | system | perimeter.  where: in | out | any
// w = watts, batt = funciona sin enchufe, net = wifi | cable
export const DEV = {
  // ---- CÁMARAS
  cam_wifi: { cat: 'ver', n: 'Cámara WiFi', p: 60, w: 6, net: 'wifi', mount: 'wall', where: 'any', u: 1, range: 9, fov: 100, cam: 1,
    d: 'Ve y graba. Barata, pero muere si se corta la luz o internet.', up: [['Lente antivandálico', 90, 'El aerosol se limpia solo en 6 s'], ['IA de personas', 220, 'Dispara la alarma sola y junta pruebas el doble de rápido']] },
  cam_falsa: { cat: 'ver', n: 'Cámara falsa', p: 15, w: 0, batt: 1, mount: 'wall', where: 'out', u: 1, range: 8, fov: 100,
    d: 'No graba nada. Los novatos no se dan cuenta.', up: [['LED titilante', 30, 'Asusta más'], ['Motor de juguete', 70, 'Gira. Engaña a casi todos']] },
  cam_timbre: { cat: 'ver', n: 'Timbre con cámara', p: 90, w: 3, net: 'wifi', mount: 'opening', on: 'door', u: 2, range: 6, fov: 150, cam: 1,
    d: 'Mira desde la puerta. Desenmascara a los disfrazados.', up: [['Contestador', 80, 'Les habla: suma miedo'], ['Reconoce caras', 200, 'Pruebas instantáneas']] },
  cam_poe: { cat: 'ver', n: 'Bullet cableada', p: 110, w: 8, net: 'cable', mount: 'wall', where: 'any', u: 2, range: 15, fov: 65, cam: 1,
    d: 'Largo alcance, ángulo angosto. No le importa el WiFi.', up: [['Carcasa metálica', 130, 'Se limpia sola del aerosol'], ['Zoom 4K', 300, 'Más alcance y pruebas más rápidas']] },
  gnomo: { cat: 'ver', n: 'Enano espía', p: 45, w: 0, batt: 1, net: 'wifi', mount: 'ground', where: 'out', u: 3, range: 6.5, fov: 360, cam: 1, hid: 1,
    d: 'Un enano de jardín con cámara. Nadie sospecha de él.', up: [['Barba con 4G', 80, 'No lo frena un inhibidor'], ['Mirada penetrante', 150, 'Ve más lejos y da miedo']] },
  cam_ptz: { cat: 'ver', n: 'Domo motorizado', p: 420, w: 20, net: 'cable', mount: 'wall', where: 'out', u: 5, range: 18, fov: 55, cam: 1, ptz: 1,
    d: 'Gira y sigue solo al intruso.', up: [['Seguimiento veloz', 250, 'Gira más rápido y limpia el lente'], ['Láser verde', 450, 'Marca al ladrón y lo aterra']] },
  cam_term: { cat: 'ver', n: 'Cámara térmica', p: 380, w: 10, net: 'cable', mount: 'wall', where: 'any', u: 6, range: 16, fov: 55, cam: 1, term: 1,
    d: 'Ve calor: niebla, lluvia y disfraces no la engañan.', up: [['Sensor refrigerado', 260, 'Más alcance'], ['Fusión de imagen', 420, 'Pruebas más rápidas']] },
  dron: { cat: 'ver', n: 'Dron guardián', p: 650, w: 0, batt: 1, mount: 'ground', where: 'out', u: 7, range: 7, fov: 360, cam: 1, hid: 1,
    d: 'Despega con la primera alerta y persigue al intruso.', up: [['Hélices silenciosas', 300, 'Vuela más rápido'], ['Reflector y sirena', 500, 'Suma mucho miedo']] },
  // ---- SENSORES
  pir: { cat: 'sentir', n: 'Sensor de movimiento', p: 25, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'in', u: 1, range: 7, fov: 100, sens: 1,
    d: 'Infrarrojo de interior. Avisa cuando alguien se mueve adentro.', up: [['Doble tecnología', 60, 'Más alcance'], ['Antisabotaje', 140, 'No lo frena un inhibidor']] },
  magnetico: { cat: 'sentir', n: 'Sensor magnético', p: 15, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'any', u: 1, sens: 1,
    d: 'Avisa apenas se abre esa puerta o ventana.', up: [['Imán blindado', 40, 'No lo frena un inhibidor'], ['Chicharra', 90, 'Suena y asusta al abrir']] },
  vibracion: { cat: 'sentir', n: 'Sensor de vibración', p: 30, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'any', u: 2, sens: 1,
    d: 'Avisa cuando empiezan a forzar, antes de que entren.', up: [['Sísmico', 70, 'Avisa casi al instante'], ['Antisabotaje', 130, 'No lo frena un inhibidor']] },
  rotura: { cat: 'sentir', n: 'Rotura de vidrio', p: 35, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'in', u: 2, range: 6, fov: 360, sens: 1,
    d: 'Escucha el vidrio. Un solo sensor cubre varias ventanas.', up: [['Oído fino', 60, 'Más alcance'], ['Antisabotaje', 130, 'No lo frena un inhibidor']] },
  grava: { cat: 'sentir', n: 'Grava ruidosa', p: 45, w: 0, batt: 1, mount: 'ground', where: 'out', u: 2, range: 2, area: 1, sens: 1,
    d: 'Cada paso cruje. Con lluvia no sirve.', up: [['Canto rodado', 40, 'Zona más grande'], ['Piedra volcánica', 90, 'Frena y cruje incluso mojada']] },
  microfono: { cat: 'sentir', n: 'Micrófono', p: 35, w: 1, net: 'wifi', mount: 'wall', where: 'any', u: 3, range: 8, fov: 360, sens: 1,
    d: 'Escucha golpes y forcejeos cerca.', up: [['Arreglo de 4', 70, 'Más alcance'], ['Filtro con IA', 150, 'Escucha hasta a los silenciosos']] },
  barrera: { cat: 'sentir', n: 'Barrera infrarroja', p: 160, w: 1, net: 'cable', mount: 'ground', where: 'out', u: 4, line: 8, sens: 1,
    d: 'Un haz invisible de 8 metros. Cruzarlo dispara la alerta.', up: [['Doble haz', 120, 'La tormenta no la engaña'], ['Cuádruple haz', 260, '12 metros de largo']] },
  alfombra: { cat: 'sentir', n: 'Alfombra de presión', p: 50, w: 0, batt: 1, net: 'cable', mount: 'ground', where: 'in', u: 4, range: 1, area: 1, sens: 1,
    d: 'Va debajo de la alfombra, cerca del botín.', up: [['Más grande', 60, 'Cubre el doble'], ['Pegajosa', 140, 'Los frena 3 segundos']] },
  pir_ext: { cat: 'sentir', n: 'Detector exterior', p: 120, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'out', u: 4, range: 11, fov: 100, sens: 1,
    d: 'Alerta temprana en el jardín. La tormenta le da falsas alarmas.', up: [['Inmune a mascotas', 110, 'Sin falsas alarmas'], ['Antisabotaje', 220, 'No lo frena un inhibidor']] },
  radar: { cat: 'sentir', n: 'Radar mmWave', p: 85, w: 1, net: 'wifi', mount: 'wall', where: 'any', u: 5, range: 8, fov: 120, sens: 1, xray: 1,
    d: 'Ondas de 24 GHz: ve a través de las paredes, aunque estén quietos.', up: [['Más antenas', 120, 'Más alcance'], ['Blindado', 240, 'No lo frena un inhibidor']] },
  // ---- ALARMAS
  sirena_ext: { cat: 'espantar', n: 'Sirena exterior', p: 80, w: 0, batt: 1, mount: 'wall', where: 'out', u: 1, range: 16, siren: 1,
    d: '110 decibeles. Hacela sonar vos, o dejá que lo haga la central.', up: [['Estrobo', 110, 'Más miedo'], ['Bocina de barco', 260, 'Más alcance. Se escucha en Uruguay']] },
  luz: { cat: 'espantar', n: 'Reflector con sensor', p: 45, w: 20, mount: 'wall', where: 'out', u: 1, range: 8, fov: 130, light: 1,
    d: 'Se prende solo y los deja congelados.', up: [['LED 200 W', 60, 'Más alcance y miedo'], ['Batería propia', 150, 'Funciona en el corte de luz']] },
  cartel: { cat: 'espantar', n: 'Cartel de vigilancia', p: 10, w: 0, batt: 1, mount: 'ground', where: 'out', u: 1, range: 6,
    d: 'Puro chamuyo, salvo que tengas algo real atrás.', up: [['Reflectante', 25, 'Se ve de más lejos'], ['Con foto del perro', 60, 'Más miedo']] },
  simulador: { cat: 'espantar', n: 'Simulador de presencia', p: 35, w: 8, mount: 'ground', where: 'in', u: 1, range: 11,
    d: 'Luces y tele simulada: parece que hay alguien.', up: [['Sombras y charla', 60, 'Más creíble'], ['Asado simulado', 140, 'Con humo y olor. Irresistiblemente creíble']] },
  sirena_int: { cat: 'espantar', n: 'Sirena interior', p: 45, w: 0, batt: 1, mount: 'wall', where: 'in', u: 2, range: 9, siren: 1,
    d: 'Adentro no se aguanta: huyen y sueltan lo robado.', up: [['120 dB', 90, 'Más miedo'], ['Tono mosquito', 200, 'Los paraliza un segundo']] },
  central: { cat: 'espantar', n: 'Central de alarma', p: 150, w: 10, mount: 'system', u: 2, max: 1,
    d: 'El cerebro: cuando salta un sensor hace sonar las sirenas y llama al 911 sola.', up: [['Batería de 15 h', 120, 'Sigue viva sin luz'], ['Verificación doble', 300, 'Llama a la policía mucho antes']] },
  altavoz: { cat: 'espantar', n: 'Altavoz disuasivo', p: 90, w: 10, net: 'wifi', mount: 'wall', where: 'out', u: 2, range: 10,
    d: 'Les hablás vos: «Te estoy viendo, el de la campera». Usalo con el botón Voz.', up: [['Voz automática', 110, 'Habla solo cuando los ve'], ['Voz de la suegra', 260, 'El doble de miedo']] },
  vecinal: { cat: 'espantar', n: 'Alarma vecinal', p: 90, w: 2, batt: 1, mount: 'system', u: 3, max: 1,
    d: 'El grupo de WhatsApp de la cuadra: el patrullero llega 30% antes.', up: [['Vecina en la ventana', 100, 'Detecta a los que rondan'], ['Cacerolazo', 220, 'La sirena asusta 30% más']] },
  cumbia: { cat: 'espantar', n: 'Parlante con cumbia', p: 70, w: 30, mount: 'ground', where: 'any', u: 3, range: 4,
    d: 'No lo pueden evitar: bailan. Cada ladrón pierde 5 segundos.', up: [['Más bajo', 80, 'Bailan 8 segundos'], ['Bola de boliche', 180, 'Bailan dos temas']] },
  monitoreo: { cat: 'espantar', n: 'Monitoreo 24 h', p: 200, w: 0, batt: 1, mount: 'system', u: 4, max: 1,
    d: 'Un operador verifica y apura a la policía. Necesita la central.', up: [['Línea directa', 180, 'Llegan antes'], ['Móvil propio', 420, 'Todavía antes']] },
  holograma: { cat: 'espantar', n: 'Holograma de la abuela', p: 300, w: 30, mount: 'ground', where: 'in', u: 5, range: 4.5,
    d: 'Aparece y los reta. Efecto devastador en el ánimo.', up: [['Con chancleta', 200, 'Más miedo'], ['Sabe tu nombre', 380, 'Terror absoluto']] },
  niebla: { cat: 'espantar', n: 'Cañón de niebla', p: 900, w: 40, mount: 'wall', where: 'in', u: 6, range: 5,
    d: 'Llena el ambiente en segundos. No ven ni sus manos.', up: [['Doble carga', 400, 'Dura más'], ['Aroma a cebolla', 600, 'Además lloran']] },
  // ---- TRABAS
  traba: { cat: 'trabar', n: 'Traba de ventana', p: 10, w: 0, batt: 1, mount: 'opening', on: 'window', u: 1, hard: 3, d: 'Unos segundos más por casi nada.', up: [['Acero', 25, '+2 s'], ['Con llave', 60, '+3 s']], hup: [0, 2, 5] },
  cerrojo: { cat: 'trabar', n: 'Cerrojo extra', p: 30, w: 0, batt: 1, mount: 'opening', on: 'door', u: 1, hard: 6, d: 'Un segundo punto de cierre.', up: [['Antibumping', 50, '+3 s'], ['Cilindro europeo', 110, '+5 s']], hup: [0, 3, 8] },
  bloquecitos: { cat: 'trabar', n: 'Piso de bloquecitos', p: 20, w: 0, batt: 1, mount: 'ground', where: 'in', u: 2, range: .9, area: 1, d: 'Pisar uno descalzo. El dolor más grande conocido.', up: [['Edición castillo', 30, 'Zona más grande'], ['Con purpurina', 70, 'Los marca: suma pruebas']] },
  rejas: { cat: 'trabar', n: 'Rejas', p: 110, w: 0, batt: 1, mount: 'opening', on: 'window', u: 2, hard: 16, d: 'El clásico argentino. Cortarlas lleva una eternidad.', up: [['Hierro macizo', 120, '+6 s'], ['Acero al manganeso', 260, '+8 s']], hup: [0, 6, 14] },
  film: { cat: 'trabar', n: 'Film de seguridad', p: 70, w: 0, batt: 1, mount: 'opening', on: 'window', u: 2, hard: 8, hid: 1, d: 'Invisible: el ladrón cree que es un vidrio común.', up: [['Doble capa', 60, '+4 s'], ['Laminado', 160, '+6 s']], hup: [0, 4, 10] },
  senuelo: { cat: 'trabar', n: 'Caja señuelo', p: 45, w: 0, batt: 1, mount: 'ground', where: 'in', u: 2, d: 'Parece un tesoro. Explota en purpurina: quedan marcados y asustados.', up: [['Purpurina eterna', 50, 'Más miedo'], ['Con rastreador', 140, 'Pruebas al 100%']] },
  multipunto: { cat: 'trabar', n: 'Cerradura multipunto', p: 180, w: 0, batt: 1, mount: 'opening', on: 'door', u: 3, hard: 13, d: 'Traba arriba, al medio y abajo.', up: [['Marco reforzado', 130, '+6 s'], ['Escudo magnético', 280, '+8 s']], hup: [0, 6, 14] },
  caja: { cat: 'trabar', n: 'Caja fuerte', p: 320, w: 0, batt: 1, mount: 'loot', u: 3, d: 'Guardá un objeto de valor: llevárselo tarda muchísimo.', up: [['Amurada', 160, '+10 s'], ['Con trampa de tinta', 320, '+12 s y los marca']] },
  smart: { cat: 'trabar', n: 'Cerradura inteligente', p: 160, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'door', u: 4, hard: 9, sens: 1, d: 'Traba sola y avisa si la tocan. Un inhibidor la anula.', up: [['Huella digital', 120, '+4 s'], ['Cifrado militar', 260, 'No la frena un inhibidor']], hup: [0, 4, 8] },
  persiana: { cat: 'trabar', n: 'Persiana metálica', p: 190, w: 5, mount: 'opening', on: 'window', u: 4, hard: 14, d: 'Baja sola de noche. En un corte de luz sin UPS queda a medio cerrar.', up: [['Lamas de acero', 130, '+6 s'], ['Resorte manual', 220, 'Funciona sin luz']], hup: [0, 6, 10] },
  blindada: { cat: 'trabar', n: 'Puerta blindada', p: 620, w: 0, batt: 1, mount: 'opening', on: 'door', u: 5, hard: 28, d: 'Alma de acero. Van a buscar otra entrada.', up: [['Bisagras ocultas', 280, '+10 s'], ['Grado bóveda', 520, '+15 s']], hup: [0, 10, 25] },
  // ---- PERÍMETRO
  espinas: { cat: 'perim', n: 'Plantas espinosas', p: 110, w: 0, batt: 1, mount: 'perimeter', u: 2, max: 1, climb: 4, d: 'Santa Rita y cactus sobre el cerco. Trepar duele.', up: [['Fertilizante', 80, 'Más densas'], ['Rosal mutante', 180, 'Mucho más miedo']] },
  porton: { cat: 'perim', n: 'Reja y portón al frente', p: 260, w: 5, mount: 'perimeter', u: 2, max: 1, d: 'Cierra el frente. Ya no entran caminando.', up: [['Más alto', 150, '+3 s para treparlo'], ['Puntas de lanza', 300, '+4 s y asusta']] },
  aspersor: { cat: 'perim', n: 'Aspersor sorpresa', p: 60, w: 0, batt: 1, mount: 'ground', where: 'out', u: 3, range: 3.5, d: 'Los empapa y los frena. Nadie roba con las medias mojadas.', up: [['Alta presión', 60, 'Más alcance'], ['Agua helada', 140, 'Más miedo']] },
  concertina: { cat: 'perim', n: 'Concertina', p: 180, w: 0, batt: 1, mount: 'perimeter', u: 3, max: 1, climb: 8, d: 'Alambre en espiral. Frena mucho. En el country te multan.', up: [['Doble rollo', 130, 'Más demora'], ['Acero inoxidable', 260, 'Todavía más']] },
  cerco: { cat: 'perim', n: 'Cerco eléctrico', p: 420, w: 15, mount: 'perimeter', u: 4, max: 1, climb: 3, sens: 1, d: 'Patada segura y aviso inmediato. Sin luz es un alambre.', up: [['Más joules', 220, 'Más miedo'], ['Batería propia', 420, 'Funciona en el corte']] },
  // ---- GUARDIANES
  perro: { cat: 'vivos', n: 'Ovejero alemán', p: 180, w: 0, batt: 1, mount: 'ground', where: 'out', u: 1, range: 9, d: 'Se llama Firulais. Ladra, corre y mete miedo.', up: [['Adiestrado', 160, 'No acepta bifes de extraños'], ['Doctorado en ladridos', 320, 'Más miedo y más rápido']] },
  gansos: { cat: 'vivos', n: 'Patrulla de gansos', p: 95, w: 0, batt: 1, mount: 'ground', where: 'out', u: 4, range: 7, d: 'Tres gansos. No negocian. No perdonan.', up: [['Entrenamiento militar', 110, 'Corren más'], ['Gansos de elite', 240, 'Nadie está a salvo']] },
  aspiradora: { cat: 'vivos', n: 'Aspiradora patrulla', p: 180, w: 0, batt: 1, net: 'wifi', mount: 'ground', where: 'in', u: 5, range: 1.2, d: 'Recorre la casa. Si la pisan, se caen de cola.', up: [['Modo turbo', 120, 'Más rápida'], ['Con cámara', 240, 'Además los filma']] },
  garita: { cat: 'vivos', n: 'Garita con vigilador', p: 560, w: 5, batt: 1, mount: 'ground', where: 'out', u: 5, max: 2, range: 11, d: 'El Rubén. Termo, mate y linterna. Los corre a pie.', up: [['Más café', 220, 'Corre más rápido'], ['Rubén y handy', 420, 'Llama a la policía él mismo']] },
  // ---- ENERGÍA Y RED
  ups: { cat: 'energia', n: 'UPS', p: 120, w: 0, batt: 1, mount: 'system', u: 2, max: 3, wh: 60, d: 'Batería de respaldo: mantiene todo prendido en un corte. Cuantos más watts, menos dura.', up: [['Más baterías', 120, '120 Wh'], ['Litio', 280, '240 Wh']] },
  gabinete: { cat: 'energia', n: 'Gabinete del medidor', p: 90, w: 0, batt: 1, mount: 'system', u: 3, max: 1, d: 'Blinda el medidor para que no te corten la luz desde afuera.', up: [['Con candado', 60, '+10 s'], ['Con descarga', 150, 'Le da una patada']] },
  poe: { cat: 'energia', n: 'Switch y cableado', p: 120, w: 6, mount: 'system', u: 3, max: 1, d: 'Pasa todo lo WiFi a cable: ni inhibidores ni cortes de internet.', up: [['Gestionable', 80, 'Consume menos'], ['Fibra', 200, 'Cámaras ven 15% más lejos']] },
  nvr: { cat: 'energia', n: 'Grabador NVR', p: 170, w: 12, mount: 'system', u: 3, max: 1, d: 'Guarda todo: cada detenido con pruebas paga 50% más.', up: [['Disco en la nube', 90, 'Pruebas más rápidas'], ['Búsqueda con IA', 220, 'Paga el doble']] },
  g4: { cat: 'energia', n: 'Respaldo 4G', p: 90, w: 4, mount: 'system', u: 4, max: 1, d: 'Si cae internet, la central igual llama y las cámaras siguen.', up: [['Doble chip', 70, 'El inhibidor no lo tapa'], ['Satelital', 200, 'Llegan antes']] },
  generador: { cat: 'energia', n: 'Grupo electrógeno', p: 430, w: 0, batt: 1, mount: 'system', u: 5, max: 1, d: 'Arranca 10 segundos después del corte y alimenta todo.', up: [['Arranque rápido', 180, 'En 4 segundos'], ['Insonorizado', 320, 'Arranca al instante']] },
  antijam: { cat: 'energia', n: 'Detector de inhibidor', p: 130, w: 2, batt: 1, mount: 'system', u: 6, max: 1, d: 'Si alguien tapa la señal, dispara la alarma.', up: [['Triangula', 120, 'Muestra dónde está'], ['Contraataque', 280, 'Le quema el aparato']] },
  solar: { cat: 'energia', n: 'Paneles y batería', p: 1000, w: 0, batt: 1, mount: 'system', u: 7, max: 1, d: 'Autonomía total: los cortes dejan de existir.', up: [['Más paneles', 300, 'Te paga $80 por noche'], ['Vender a la red', 600, 'Te paga $200 por noche']] },
};
for (const [k, v] of Object.entries(DEV)) v.id = k;

// Ladrones. br = coraje (divide el miedo), sk = habilidad para forzar, sp = velocidad
export const THIEF = {
  cacho: { n: 'Cacho Improvisado', m: 'Male_Adult_18', sp: 1.35, br: .75, sk: 1, cap: 1, perk: [], bio: 'Sin plan, sin herramientas, sin suerte.', walk: 'walk_slow',
    say: ['Dale que es una pavada', '¿Y si mejor me vuelvo?', 'Shhh, Cacho, shhh'], ex: 'Me confundí de casa, oficial. Las tres veces.' },
  chuly: { n: 'Chuly Medias', m: 'Male_Adult_18', tint: '#5c7a5a', sp: 1.4, br: 1, sk: 1.05, cap: 1, perk: ['silencioso'], bio: 'Entra en medias para no hacer ruido. La grava no lo delata.', walk: 'walk_slow',
    say: ['Ni me escuchan', 'En medias soy un gato', 'Qué frío el piso'], ex: 'Vine a buscar una media que se me perdió.' },
  melli: { n: 'Melli Desastre', m: 'Male_Adult_17', sp: 1.7, br: .85, sk: 1, cap: 1, perk: [], bio: 'Vienen de a dos y se echan la culpa.', walk: 'walk_cool',
    say: ['¡Fue idea tuya!', 'Vos adelante', 'Mamá me quiere más a mí'], ex: 'Fue mi hermano.' },
  tito: { n: 'Tito Trepador', m: 'Male_Adult_09', sp: 1.9, br: 1.1, sk: 1, cap: 1, perk: ['trepa'], bio: 'Trepa cualquier muro y entra por el techo si hay claraboya.', walk: 'walk_fast',
    say: ['Parkour', 'Las paredes son sugerencias', '¿Vieron ese salto?'], ex: 'Estaba entrenando, amigo.' },
  volta: { n: 'El Electricista', m: 'Construction_Male_05', sp: 1.35, br: 1.1, sk: 1.1, cap: 1, perk: ['cortaluz', 'disfraz'], bio: 'Overol impecable. Lo primero que hace es cortarte la luz desde el medidor.', walk: 'walk_neutral',
    say: ['Vengo por el reclamo', 'Un segundito y corto', 'Esto es un peligro así'], ex: 'Tenía la orden de trabajo en el otro overol.' },
  delivery: { n: 'El Delivery', m: 'Delivery_Male_01', sp: 1.6, br: 1.05, sk: 1.15, cap: 1, perk: ['disfraz', 'bife'], bio: 'Pizza en una mano, ganzúa en la otra. Al perro le tira un bife.', walk: 'walk_neutral',
    say: ['¿Pidieron una de muzza?', 'Tome, perrito', 'Me dijeron que pase'], ex: 'La propina la iba a buscar yo mismo.' },
  fito: { n: 'Wi Fito', m: 'Male_Adult_13', sp: 1.3, br: 1, sk: 1, cap: 1, perk: ['inhibidor'], bio: 'Hacker. Vive con la madre. Su mochila apaga todo lo que use WiFi.', walk: 'walk_neutral',
    say: ['Hackeado', 'Clave: 12345678', 'Ma, estoy trabajando'], ex: 'Era una auditoría de seguridad gratuita.' },
  grafo: { n: 'La Grafo', m: 'Female_Adult_14', sp: 1.6, br: 1.1, sk: 1, cap: 1, perk: ['aerosol'], bio: 'Artista urbana. Toda cámara que ve, la pinta.', walk: 'walk_neutral',
    say: ['Tu cámara necesitaba color', 'Arte efímero', 'Fssss'], ex: 'Es una intervención artística, no lo entendés.' },
  sombra: { n: 'La Sombra Elegante', m: 'Business_Male_01', sp: 1.6, br: 1.5, sk: 1.35, cap: 2, perk: ['silencioso', 'experto'], bio: 'Solo roba arte. Critica tu decoración mientras tanto.', walk: 'walk_cool',
    say: ['Qué cortinas, por Dios', 'Amateur', 'El sillón no combina'], ex: 'Lo robé para salvarlo de esa pared.' },
  profe: { n: 'El Profesor Ganzúa', m: 'Business_Male_04', sp: 1.5, br: 1.6, sk: 1.5, cap: 2, perk: ['cortaluz', 'aerosol', 'bife', 'experto', 'aprende'], bio: 'Dio clases en tres cárceles. Estudió tu casa: ignora la mitad de lo que más usaste.', walk: 'walk_neutral',
    say: ['Clase magistral', 'Página 47: la siesta', 'Tomen nota'], ex: 'Reprobado. Me reprobaron.' },
};
export const PERK = {
  silencioso: ['Silencioso', 'No activa grava ni micrófonos'], trepa: ['Trepador', 'Salta muros en un segundo y usa la claraboya'], cortaluz: ['Corta la luz', 'Va directo al medidor'],
  disfraz: ['Disfrazado', 'Perro, vecinos y garita no sospechan hasta que fuerza algo'], bife: ['Soborna al perro', 'Le tira un bife'], inhibidor: ['Inhibidor', 'Apaga el WiFi a 7 metros'],
  aerosol: ['Aerosol', 'Tapa las cámaras que ve'], experto: ['Experto', 'Señuelos y cámaras falsas no lo engañan'], aprende: ['Aprendió de vos', 'Tus dos equipos más usados le hacen la mitad'],
};
export const EVENT = {
  apagon: ['Corte de luz', 'Se va la luz en toda la cuadra'], internet: ['Se cae internet', 'El WiFi sigue, pero nada sale a la calle'], tormenta: ['Tormenta', 'Lluvia y truenos: la grava no suena y los sensores exteriores se confunden'],
  partido: ['Noche de final', 'Todos miran el partido: el patrullero tarda el doble'], niebla: ['Niebla cerrada', 'Las cámaras comunes ven la mitad'],
};

// ---- CASAS.  Eje z positivo = calle. Habitaciones [nombre,x,z,ancho,fondo,piso]. Aberturas [tipo,x,z,orientación,ancho]
const R = (n, x, z, w, d, f) => ({ n, x, z, w, d, f });
const O = (t, x, z, o, w, sty) => ({ t, x, z, o, w, sty });
const F = (m, x, z, r = 0, s = 1, y = 0) => ({ m, x, z, r, s, y });
const L = (m, n, v, x, z, r = 0, s = 1, y = 0) => ({ m, n, v, x, z, r, s, y });
export const LEVELS = [
  { id: 1, fail: 0.5, n: 'La casita de Nati', sub: 'Barrio San Agustín', budget: 260, reward: 160, eta: 22, dur: 95, lot: [13, 17], fence: 'medianera', style: { wall: 'stucco', tint: '#e8dcc4', roof: 'teja', trim: '#6b4a32' },
    intro: 'Nati se fue de vacaciones y te dejó las llaves. Poné algo antes de que caiga la noche.', lit: [0],
    rooms: [R('Living', -4, -1, 8, 4, 'wood'), R('Cocina', -4, -5, 4, 4, 'tiles'), R('Dormitorio', 0, -5, 4, 4, 'wood')],
    ops: [O('door', -2.5, 3, 'h', 1), O('window', 1.5, 3, 'h', 2), O('door', -2.5, -5, 'h', 1, 'back'), O('window', 2, -5, 'h', 1.5), O('window', -4, 1, 'v', 1.5), O('arch', -2, -1, 'h', 1.5), O('arch', 2, -1, 'h', 1)],
    loot: [L('Television_01', 'Tele del abuelo', 150, 3.4, .3, -1.57, 1, .5), L('Ukulele_01', 'Ukelele firmado', 120, 3.3, -4.4, -.5, 1, 0)],
    furn: [F('sofa_02', .6, .6, 1.57), F('modern_coffee_table_01', 1.9, .5, 1.57, .8), F('modern_wooden_cabinet', 3.5, .4, -1.57, .8), F('GothicBed_01', 1.6, -3.7, 1.57, .85), F('WoodenTable_01', -2.7, -2.6, 0, .75), F('electric_stove', -3.6, -4.5, 0), F('potted_plant_02', -3.4, 2.4), F('plastic_monobloc_chair_01', -1.4, -2.2, 2.5), F('plastic_monobloc_chair_01', 4.9, 5.2, -2.2)],
    waves: [['cacho', 6], ['cacho', 34], ['chuly', 55]], ev: [] },
  { id: 2, fail: 0.55, n: 'La casa de la abuela', sub: 'Barrio Centro', budget: 130, reward: 260, eta: 27, dur: 115, lot: [15, 21], fence: 'medianera', style: { wall: 'brick', tint: '#ffffff', roof: 'teja', trim: '#2f4a3a' },
    intro: 'La abuela viaja a Mar del Plata. Hay medianera, patio y final de fútbol: nadie va a estar mirando la calle.', lit: [0, 2],
    rooms: [R('Living', -5, 0, 6, 5, 'herring'), R('Dormitorio', 1, 0, 4, 5, 'wood'), R('Cocina', -5, -5, 5, 5, 'terrazzo'), R('Costura', 0, -5, 5, 5, 'wood')],
    ops: [O('door', -1, 5, 'h', 1), O('window', -3.5, 5, 'h', 1.5), O('window', 3, 5, 'h', 2), O('door', -2.5, -5, 'h', 1, 'back'), O('window', 2.5, -5, 'h', 1.5), O('window', -5, -2.5, 'v', 1), O('window', 5, 2.5, 'v', 1.5), O('arch', -3, 0, 'h', 1.5), O('arch', 1, 1.5, 'v', 1), O('arch', 0, -2.5, 'v', 1), O('arch', 3, 0, 'h', 1)],
    loot: [L('vintage_grandfather_clock_01', 'Reloj de péndulo', 280, -4.6, 2.4, 1.57), L('television_flat', 'Tele nueva', 260, -4.6, .9, 1.57, 1, .5), L('fancy_picture_frame_02', 'Cuadro heredado', 200, 4.8, -2.5, -1.57, .6, 1.4)],
    furn: [F('Sofa_01', -1.7, 1.2, -1.57), F('modern_coffee_table_01', -3, 1.2, 1.57, .8), F('modern_wooden_cabinet', -4.6, .9, 1.57, .7), F('GothicBed_01', 3.3, 1.5, 0), F('WoodenTable_01', -3, -2.5, 1.57, .75), F('dining_chair_02', -4, -2.6, 1.57), F('dining_chair_02', -2, -2.6, -1.57), F('electric_stove', -4.6, -4.5, 0), F('drawer_cabinet', .5, -.4, 3.14), F('metal_office_desk', 3.6, -4.3, 3.14, .8), F('modern_arm_chair_01', 1.4, -1.2, 2.3), F('potted_plant_02', .3, 4.4), F('plastic_monobloc_chair_01', 4, -8.2, 0), F('plastic_monobloc_chair_01', 5.2, -7.6, -1.2)],
    waves: [['cacho', 5], ['chuly', 26], ['melli', 48], ['melli', 50], ['chuly', 74]], ev: [['partido', 0, 200]] },
  { id: 3, fail: 0.5, n: 'El chalet de los cortes', sub: 'Barrio Toma Vieja', budget: 150, reward: 380, eta: 29, dur: 125, lot: [18, 23], fence: 'medianera', style: { wall: 'plaster', tint: '#cfd8d2', roof: 'grey', trim: '#3a3f46' },
    intro: 'En este barrio la luz se corta más que el pasto. Todo lo enchufado muere en el peor momento: conseguí una UPS.', lit: [0, 1],
    rooms: [R('Living', -7, -1, 8, 6, 'wood'), R('Comedor', 1, -1, 6, 6, 'herring'), R('Cocina', -7, -6, 5, 5, 'tiles'), R('Pasillo', -2, -6, 3, 5, 'wood'), R('Dormitorio', 1, -6, 6, 5, 'wood')],
    ops: [O('door', 0, 5, 'h', 1), O('window', -4.5, 5, 'h', 2.5), O('window', 4, 5, 'h', 2), O('door', -.5, -6, 'h', 1, 'back'), O('window', -4.5, -6, 'h', 1.5), O('window', 4, -6, 'h', 2), O('window', -7, 2, 'v', 1.5), O('window', 7, 2, 'v', 1.5), O('arch', 1, 2, 'v', 2), O('arch', -4.5, -1, 'h', 1.5), O('arch', -.5, -1, 'h', 1.5), O('arch', 1, -3, 'v', 1), O('arch', -2, -3.5, 'v', 1)],
    loot: [L('television_flat', 'Tele de 65"', 420, -6.6, .8, 1.57, 1.1, .5), L('gaming_console', 'Consola', 260, 6.4, -5.4, -1.2, 1.2, .75), L('horse_statue_01', 'Caballo de porcelana', 340, 6.4, 0, -1.2, 1.5, .8), L('classic_laptop', 'Notebook vintage', 180, 3.5, 2, .3, 1, .8)],
    furn: [F('sofa_02', -3.3, .9, -1.57), F('modern_coffee_table_01', -4.8, .9, 1.57, .8), F('modern_wooden_cabinet', -6.6, .8, 1.57, .8), F('modern_arm_chair_01', -4.6, 3.3, 3), F('WoodenTable_01', 3.7, 2, 0, .85), F('dining_chair_02', 3, 3, 3.14), F('dining_chair_02', 4.4, 3, 3.14), F('dining_chair_02', 3, 1, 0), F('dining_chair_02', 4.4, 1, 0), F('drawer_cabinet', 6.5, 0, -1.57, .6), F('GothicBed_01', 3.2, -3.4, 1.57), F('metal_office_desk', 6.2, -5.2, -1.57, .8), F('electric_stove', -6.6, -5.5, 0), F('potted_plant_02', -6.4, 4.4), F('potted_plant_02', .4, -5.4), F('wooden_bookshelf_worn', -6.7, -2.6, 1.57), F('outdoor_table_chair_set_01', 4.5, -9, .4)],
    waves: [['chuly', 5], ['volta', 22], ['tito', 46], ['cacho', 48], ['melli', 76], ['melli', 78], ['cacho', 94]], ev: [['apagon', 40, 42]] },
  { id: 4, fail: 0.5, n: 'La quinta de Oro Verde', sub: 'Ruta 11, km 12', budget: 200, reward: 520, eta: 40, dur: 135, lot: [27, 29], fence: 'reja', style: { wall: 'stone', tint: '#ffffff', roof: 'teja', trim: '#4a3728' },
    intro: 'Terreno enorme, policía lejos y tormenta anunciada. Acá mandan los gansos.', lit: [0, 1],
    rooms: [R('Galería', -8, 1, 9, 5, 'terrazzo'), R('Estar', 1, 1, 7, 5, 'wood'), R('Cocina', -8, -5, 6, 6, 'tiles'), R('Dormitorio', -2, -5, 5, 6, 'wood'), R('Suite', 3, -5, 5, 6, 'herring')],
    ops: [O('door', 2, 6, 'h', 1), O('sliding', -4, 6, 'h', 3), O('window', 5.5, 6, 'h', 2), O('door', -5, -5, 'h', 1, 'back'), O('window', .5, -5, 'h', 1.5), O('window', 5.5, -5, 'h', 2), O('window', -8, -2, 'v', 1.5), O('window', 8, -2, 'v', 1.5), O('window', 8, 3.5, 'v', 1.5), O('sky', 4, 3.5, 'h', 1), O('arch', 1, 3.5, 'v', 2), O('arch', -5, 1, 'h', 1.5), O('arch', 0, 1, 'h', 1), O('arch', 5.5, 1, 'h', 1), O('arch', 3, -2, 'v', 1)],
    loot: [L('television_flat', 'Tele de 75"', 520, 7.6, 2.4, -1.57, 1.2, .5), L('marble_bust_01', 'Busto del abuelo', 450, -7.4, 5.3, .8, 1.3, .8), L('boombox', 'Radiograbador de colección', 220, -7.4, -4.3, .8, 1.2, .9), L('fancy_picture_frame_01', 'Paisaje al óleo', 600, 5.5, -4.85, 0, .9, 1.7)],
    furn: [F('Sofa_01', 4.6, 2.6, 1.57), F('modern_coffee_table_01', 6, 2.6, 1.57, .8), F('modern_wooden_cabinet', 7.5, 2.4, -1.57, .8), F('WoodenTable_01', -4, 3.4, 0), F('dining_chair_02', -4.8, 4.4, 3.14), F('dining_chair_02', -3.2, 4.4, 3.14), F('dining_chair_02', -4.8, 2.4, 0), F('dining_chair_02', -3.2, 2.4, 0), F('planter_box_01', -7.4, 5.3, 0, .6), F('electric_stove', -7.6, -1, 1.57), F('drawer_cabinet', -7.6, -4.2, 1.57, .7), F('GothicBed_01', .4, -2.6, 1.57), F('GothicBed_01', 5.6, -1.6, 3.14), F('wooden_bookshelf_worn', 1.6, 1.4, 0), F('potted_plant_02', 1.6, 5.4), F('outdoor_table_chair_set_01', -7, -8.5, .3), F('plastic_monobloc_chair_01', -4.6, -9.2, 2), F('covered_car', 10.6, 7, 0)],
    waves: [['tito', 5], ['delivery', 18], ['chuly', 36], ['melli', 50], ['melli', 52], ['volta', 66], ['tito', 88], ['delivery', 92]], ev: [['tormenta', 0, 200], ['apagon', 70, 34]] },
  { id: 5, fail: 0.4, n: 'Country Los Teros', sub: 'Lote 42', budget: 0, reward: 600, eta: 36, dur: 140, lot: [24, 27], fence: 'cerco', noConcertina: 1, style: { wall: 'stucco', tint: '#f3f1ec', roof: 'flat', trim: '#1f2226', clad: 1 },
    intro: 'Casa moderna, reglamento estricto: nada de concertina. Y anda suelta una artista que pinta cámaras.', lit: [0, 2],
    rooms: [R('Estar', -9, -1, 10, 7, 'marble'), R('Hall', 1, -1, 3, 7, 'marble'), R('Escritorio', 4, -1, 5, 7, 'herring'), R('Cocina', -9, -6, 7, 5, 'terrazzo'), R('Pasillo', -2, -6, 3, 5, 'wood'), R('Suite', 1, -6, 8, 5, 'wood')],
    ops: [O('door', 2.5, 6, 'h', 1), O('window', -5, 6, 'h', 3), O('window', 6.5, 6, 'h', 2), O('sliding', -6, -6, 'h', 3), O('window', 5, -6, 'h', 2.5), O('door', -.5, -6, 'h', 1, 'back'), O('window', -9, 2.5, 'v', 2), O('window', 9, 3, 'v', 1.5), O('sky', -4, 2, 'h', 1), O('arch', 1, 3, 'v', 2.5), O('arch', 4, 3, 'v', 1), O('arch', -6, -1, 'h', 2), O('arch', -.5, -1, 'h', 1.5), O('arch', -2, -3.5, 'v', 1), O('arch', 1, -3.5, 'v', 1)],
    loot: [L('television_flat', 'Tele de 85"', 700, -8.6, 2.4, 1.57, 1.3, .45), L('gothic_statue', 'Escultura gótica', 900, 2.5, .5, 0, 1.05, 0), L('classic_laptop', 'Compu del trabajo', 420, 6.6, 3.1, 3.14, 1, .78), L('fancy_picture_frame_02', 'Cuadro flamenco', 800, 8.8, -3.5, -1.57, .7, 1.5)],
    furn: [F('sofa_02', -5.4, 2.4, -1.57, 1.1), F('modern_coffee_table_01', -7, 2.4, 1.57), F('modern_wooden_cabinet', -8.6, 2.4, 1.57), F('modern_arm_chair_01', -6.4, 4.6, 3), F('potted_plant_02', .2, 5.4), F('metal_office_desk', 6.6, 3.2, 0), F('modern_arm_chair_01', 6.6, 4.5, 3.14), F('wooden_bookshelf_worn', 8.6, 1, -1.57), F('electric_stove', -8.5, -3.6, 1.57), F('WoodenTable_01', -4.4, -3.2, 0, .85), F('dining_chair_02', -5, -2.2, 3.14), F('dining_chair_02', -3.8, -2.2, 3.14), F('dining_chair_02', -5, -4.2, 0), F('dining_chair_02', -3.8, -4.2, 0), F('GothicBed_01', 5.5, -3.4, 1.57), F('drawer_cabinet', 1.7, -5.5, 0, .8), F('outdoor_table_chair_set_01', -7, -9.4, .3), F('potted_plant_04', -7, 2.4, 0, 1, .42)],
    waves: [['grafo', 5], ['delivery', 14], ['tito', 24], ['grafo', 40], ['volta', 48], ['fito', 54], ['melli', 68], ['melli', 69], ['tito', 70], ['delivery', 88], ['fito', 94]], ev: [['niebla', 30, 50]] },
  { id: 6, fail: 0.3, n: 'La casa inteligente', sub: 'Parque Industrial', budget: 0, reward: 600, eta: 44, dur: 150, lot: [25, 27], fence: 'muro', style: { wall: 'conc', tint: '#d9dbdc', roof: 'flat', trim: '#15181c', clad: 1 },
    intro: 'Todo se maneja con el celular. Wi Fito también lo sabe: trae un inhibidor y hoy se cae internet.', lit: [0, 3],
    rooms: [R('Estar', -9, 0, 9, 6, 'terrazzo'), R('Hall', 0, 0, 3, 6, 'terrazzo'), R('Sala gamer', 3, 0, 6, 6, 'wood'), R('Cocina', -9, -6, 6, 6, 'marble'), R('Servidores', -3, -6, 4, 6, 'tiles'), R('Suite', 1, -6, 8, 6, 'wood')],
    ops: [O('door', 1.5, 6, 'h', 1), O('window', -5, 6, 'h', 3), O('window', 6, 6, 'h', 2.5), O('sliding', -6, -6, 'h', 3), O('window', -1, -6, 'h', 1), O('window', 5, -6, 'h', 2.5), O('window', -9, 3, 'v', 2), O('window', 9, 3, 'v', 2), O('window', 9, -3, 'v', 1.5), O('sky', -4, 3, 'h', 1), O('arch', 0, 3, 'v', 2.5), O('arch', 3, 3, 'v', 1), O('arch', -6, 0, 'h', 2), O('arch', -1, 0, 'h', 1), O('arch', 1, -3, 'v', 1), O('arch', -3, -3, 'v', 1)],
    loot: [L('television_flat', 'Pantalla de 100"', 1100, -8.6, 3, 1.57, 1.4, .4), L('gaming_console', 'Consola prototipo', 700, 8.4, 1, -1.57, 1.4, .6), L('classic_laptop', 'Servidor con tus fotos', 900, -1, -5.2, 0, 1.1, .8), L('horse_statue_01', 'Escultura 3D', 800, 8.4, -5.3, -1, 1.7, .8)],
    furn: [F('sofa_02', -5.2, 3, -1.57, 1.1), F('modern_coffee_table_01', -7, 3, 1.57), F('modern_wooden_cabinet', -8.6, 3, 1.57), F('mid', -4, 5, 2.6), F('modern_wooden_cabinet', 8.5, 1, -1.57, .8), F('metal_office_desk', 4, 4.8, 3.14), F('modern_arm_chair_01', 6, 2.2, 2), F('electric_stove', -8.5, -3, 1.57), F('WoodenTable_01', -5.6, -2.6, 1.57, .85), F('dining_chair_02', -6.7, -2.6, 1.57), F('dining_chair_02', -4.5, -2.6, -1.57), F('metal_office_desk', -1, -5.2, 0, .9), F('GothicBed_01', 5, -3, 1.57), F('drawer_cabinet', 8.4, -5.3, -1.57, .6), F('potted_plant_02', .6, .7), F('outdoor_table_chair_set_01', -7, -9.4, .3)].filter(f => f.m !== 'mid'),
    waves: [['fito', 4], ['grafo', 10], ['tito', 14], ['fito', 32], ['tito', 34], ['volta', 40], ['melli', 56], ['melli', 57], ['delivery', 58], ['grafo', 78], ['fito', 84], ['tito', 88], ['delivery', 104], ['sombra', 106]], ev: [['internet', 25, 85], ['apagon', 80, 30]] },
  { id: 7, fail: 0.25, n: 'La mansión del Parque', sub: 'Avenida Rivadavia', budget: 0, reward: 750, eta: 50, dur: 165, lot: [31, 33], fence: 'muro', style: { wall: 'stone', tint: '#efe6d6', roof: 'grey', trim: '#2b2118' },
    intro: 'Demasiadas puertas, demasiadas ventanas y un ladrón de guante blanco que solo quiere el arte.', lit: [0, 1, 4],
    rooms: [R('Salón', -12, 0, 10, 8, 'marble'), R('Hall', -2, 0, 4, 8, 'marble'), R('Biblioteca', 2, 0, 10, 8, 'herring'), R('Cocina', -12, -8, 7, 8, 'terrazzo'), R('Galería', -5, -8, 10, 8, 'marble'), R('Suite', 5, -8, 7, 8, 'wood')],
    ops: [O('door', 0, 8, 'h', 1.5), O('window', -8.5, 8, 'h', 2), O('window', -5, 8, 'h', 2), O('window', 5, 8, 'h', 2), O('window', 9, 8, 'h', 2), O('sliding', 0, -8, 'h', 3), O('door', -9, -8, 'h', 1, 'back'), O('window', 8.5, -8, 'h', 2), O('window', -12, 4, 'v', 2), O('window', -12, -4, 'v', 2), O('window', 12, 4, 'v', 2), O('window', 12, -4, 'v', 2), O('sky', 0, -4, 'h', 1.5), O('arch', -2, 4, 'v', 2.5), O('arch', 2, 4, 'v', 2.5), O('arch', 0, 0, 'h', 2.5), O('arch', -8.5, 0, 'h', 2), O('arch', -5, -4, 'v', 1.5), O('arch', 5, -4, 'v', 1.5), O('arch', 8, 0, 'h', 1.5)],
    loot: [L('gothic_statue', 'El Monarca de bronce', 1600, -3.5, -6.5, .8, 1.25, 0), L('marble_bust_01', 'Busto romano', 1400, 3.8, -6.8, -.8, 1.4, 1), L('fancy_picture_frame_01', 'Paisaje flamenco', 1800, -4.85, -1.6, 1.57, 1.1, 1.8), L('vintage_grandfather_clock_01', 'Reloj del virrey', 900, 11.6, 1.6, -1.57, 1.1), L('horse_statue_01', 'Corcel de porcelana', 1000, -11.4, 7.2, .8, 1.8, .9)],
    furn: [F('Sofa_01', -7.4, 2, 0), F('Sofa_01', -7.4, 5.8, 3.14), F('modern_coffee_table_01', -7.4, 3.9, 0), F('modern_arm_chair_01', -10, 3.9, 1.57), F('potted_plant_02', -2.6, 7.3), F('potted_plant_02', 2.6, 7.3), F('metal_office_desk', 7, 4, 1.57), F('modern_arm_chair_01', 5.6, 4, 1.57), F('wooden_bookshelf_worn', 11.6, 6, -1.57), F('wooden_bookshelf_worn', 11.6, 4.8, -1.57), F('wooden_bookshelf_worn', 3, .5, 0), F('wooden_bookshelf_worn', 4.2, .5, 0), F('WoodenTable_01', -8.6, -4, 1.57), F('dining_chair_02', -9.8, -3.4, 1.57), F('dining_chair_02', -9.8, -4.6, 1.57), F('dining_chair_02', -7.4, -3.4, -1.57), F('dining_chair_02', -7.4, -4.6, -1.57), F('electric_stove', -11.5, -1.4, 1.57), F('GothicBed_01', 8.8, -4, -1.57), F('drawer_cabinet', 11.5, -7.2, -1.57), F('planter_box_01', -11.4, 7.2, 0, .6), F('Chandelier_01', -7.4, 3.9, 0, 1, 2.9), F('covered_car', 13, 11, 0), F('outdoor_table_chair_set_01', -8, -12, .3)],
    waves: [['delivery', 4], ['sombra', 8], ['volta', 14], ['grafo', 28], ['tito', 32], ['tito', 33], ['fito', 36], ['sombra', 54], ['melli', 58], ['melli', 59], ['melli', 60], ['volta', 78], ['delivery', 80], ['sombra', 82], ['fito', 100], ['tito', 103], ['sombra', 106], ['sombra', 108], ['tito', 120], ['delivery', 122], ['grafo', 124], ['sombra', 126]], ev: [['apagon', 55, 45], ['tormenta', 90, 200]] },
  { id: 8, fail: 0.25, n: 'El museo secreto', sub: 'Ubicación clasificada', budget: 0, reward: 3000, eta: 52, dur: 185, lot: [29, 33], fence: 'muro', style: { wall: 'conc', tint: '#b9bcc0', roof: 'flat', trim: '#0f1114', clad: 1 },
    intro: 'La última noche. El Profesor Ganzúa estudió todas tus casas y sabe qué usás. Apagón, tormenta y la banda completa.', lit: [0, 1],
    rooms: [R('Sala Norte', -11, 1, 9, 7, 'marble'), R('Hall', -2, 1, 4, 7, 'marble'), R('Sala Sur', 2, 1, 9, 7, 'marble'), R('Depósito', -11, -8, 6, 9, 'tiles'), R('Sala Central', -5, -8, 10, 9, 'marble'), R('Oficina', 5, -8, 6, 9, 'herring')],
    ops: [O('door', 0, 8, 'h', 1.5), O('window', -6.5, 8, 'h', 3), O('window', 6.5, 8, 'h', 3), O('door', -8, -8, 'h', 1, 'back'), O('sliding', 0, -8, 'h', 3), O('window', 8, -8, 'h', 2), O('window', -11, 4.5, 'v', 2), O('window', 11, 4.5, 'v', 2), O('window', 11, -4, 'v', 1.5), O('sky', 0, -3, 'h', 1.5), O('sky', 6.5, 4, 'h', 1.5), O('arch', -2, 4.5, 'v', 2.5), O('arch', 2, 4.5, 'v', 2.5), O('arch', 0, 1, 'h', 2.5), O('arch', -5, -3, 'v', 1.5), O('arch', 5, -3, 'v', 1.5)],
    loot: [L('fancy_picture_frame_02', 'La Dama del Mate', 5000, 0, .85, 3.14, 1, 1.6), L('gothic_statue', 'Rey sin corona', 2200, -8, 4.5, .4, 1.5, 0), L('marble_bust_01', 'El Emperador', 2000, 6.5, 4.5, -.4, 1.6, 1), L('horse_statue_01', 'Caballo de Troya (mini)', 1800, -2.8, -5.4, .6, 2, 1), L('treasure_chest', 'Cofre del Paraná', 2600, 2.8, -5.4, -.6, 1, 0)],
    furn: [F('planter_box_01', -10.4, 7.2, 0, .7), F('potted_plant_02', -2.6, 7.3), F('potted_plant_02', 2.6, 7.3), F('metal_office_desk', 8, -4, 0), F('modern_arm_chair_01', 8, -5.2, 0), F('wooden_bookshelf_worn', 10.6, -1.5, -1.57), F('cardboard_box_01', -10, -6.5, .4), F('cardboard_box_01', -9.2, -6.8, 1), F('cardboard_box_01', -10, -5.6, 2), F('cardboard_box_01', -6, -1, 2), F('metal_trash_can', -10.4, -.2)],
    waves: [['grafo', 3], ['volta', 6], ['sombra', 10], ['fito', 24], ['tito', 27], ['tito', 28], ['delivery', 32], ['sombra', 50], ['melli', 53], ['melli', 54], ['melli', 55], ['grafo', 58], ['fito', 78], ['sombra', 80], ['volta', 82], ['tito', 84], ['profe', 104], ['sombra', 107], ['fito', 110], ['delivery', 112], ['profe', 128], ['tito', 130], ['sombra', 131], ['volta', 133]], ev: [['tormenta', 20, 200], ['apagon', 62, 40], ['internet', 100, 60]] },
];
// armario: donde te escondés y donde te encierran. Va contra una pared libre, lo más lejos posible de la puerta
for (const L of LEVELS) {
  const pu = L.ops.find(o => o.t === 'door'); let b = null; L.rooms.forEach((r, i) => { if (/Cocina|Pasillo|Hall|Galer/.test(r.n)) return; for (const [V, wl, rot, a0, a1, sg] of [[0, r.z, 0, r.x, r.x + r.w, 1], [1, r.x, 1.5708, r.z, r.z + r.d, 1], [0, r.z + r.d, 3.1416, r.x, r.x + r.w, -1], [1, r.x + r.w, -1.5708, r.z, r.z + r.d, -1]]) for (let p = a0 + .85; p <= a1 - .85; p += .25) { const off = wl + sg * .42, x = V ? off : p, z = V ? p : off, fx = x + Math.sin(rot) * .9, fz = z + Math.cos(rot) * .9; if (L.ops.some(o => o.t !== 'sky' && Math.hypot(o.x - x, o.z - z) < o.w / 2 + 1) || [...L.furn, ...L.loot].some(f => { const k = /[Bb]ed/.test(f.m) ? 1.25 : /[Ss]ofa|[Tt]able|desk|chest|statue|horse/.test(f.m) ? .55 : 0; return Math.hypot(f.x - x, f.z - z) < 1.25 + k || Math.hypot(f.x - fx, f.z - fz) < .85 + k; })) continue; const s = Math.min(9, Math.hypot(x - pu.x, z - pu.z)) + (/Suite|Dormi|Dep|Ofi|Esc|Bibl/.test(r.n) ? 2 : 0) + (L.lit.includes(i) ? 0 : .5); if (!b || s > b.s) b = { s, x, z, r: rot, room: i }; } }); L.armario = b; L.furn.push(F('armario', b.x, b.z, b.r));
}
// amoblado de cocina: mesadas junto a la cocina y otra tira en la pared más libre, sin tapar aberturas ni otros muebles
for (const L of LEVELS) for (const s of L.furn.filter(f => f.m === 'electric_stove')) {
  const r = L.rooms.find(r => s.x > r.x && s.x < r.x + r.w && s.z > r.z && s.z < r.z + r.d);
  const walls = [[0, r.z, 0, r.x, r.x + r.w, 1], [1, r.x, 1.5708, r.z, r.z + r.d, 1], [0, r.z + r.d, 3.1416, r.x, r.x + r.w, -1], [1, r.x + r.w, -1.5708, r.z, r.z + r.d, -1]].map(([V, wl, rot, a0, a1, sg]) => { const off = wl + sg * .4, at = p => V ? [off, p] : [p, off]; return { rot, a0, a1, at, ok: (p, h) => { const [x, z] = at(p); return p - h > a0 + .1 && p + h < a1 - .1 && !L.ops.some(o => o.t !== 'sky' && (Math.abs((V ? o.x : o.z) - wl) < .2 && (o.o === 'v') === !!V && Math.abs((V ? o.z : o.x) - p) < o.w / 2 + h + .1 || Math.hypot(o.x - x, o.z - z) < o.w / 2 + h + .1)) && ![...L.furn, ...L.loot].some(f => (f !== s || Math.abs(s.r - rot) > .01) && Math.hypot(f.x - x, f.z - z) < h + (f.k ? .27 : f === s ? .48 : f.m === 'wooden_bookshelf_worn' ? .8 : .34) && !(f.k && Math.abs(f.r - rot) < .01)); } }; });
  const put = (w, m, p) => { const [x, z] = w.at(p); L.furn.push({ ...F(m, x, z, w.rot), k: 1 }); }; const w0 = walls[s.r > 1 ? 1 : 0], me = s.r > 1 ? s.z : s.x; let n = 0, pil = 0, hel = 0;
  for (const g of [1, -1]) for (let p = me + g * .66, k = 0; k < 3 && w0.ok(p, .3); p += g * .6, k++) { put(w0, k === 1 && !pil ? (pil = 1, 'pileta') : n++ % 2 ? 'cajonera' : 'mesada', p); }
  let b = null; for (const w of walls) for (let p = w.a0 + .42; p < w.a1; p += .1) { if (w === w0 && Math.abs(p - me) < 2.6) continue; let k = 0; while (k < 4 && w.ok(p + k * .6, .3)) k++; if (k && (!b || k > b[2])) b = [w, p, k]; }
  if (b) { const [w, p, k] = b, seq = k === 1 ? ['heladera'] : pil ? ['heladera', 'cajonera', 'mesada', 'cajonera'] : ['heladera', 'pileta', 'mesada', 'cajonera']; for (let i = 0; i < k; i++) put(w, seq[i], p + i * .6 - (i ? 0 : .06)); }
}

export const TIPS = [
  ['De 422 ladrones presos encuestados en EE. UU., cerca del 83% se fijaba antes si había alarma.', 'UNC Charlotte'],
  ['Traba en ventanas, luz interior con timer, doble cerradura y luz exterior juntas protegen 49 veces más que no tener nada.', 'Nottingham Trent University'],
  ['Mejorar el alumbrado público se asoció a 21% menos delito en promedio, según 13 estudios.', 'College of Policing'],
  ['Una cárcel de Santa Catarina, Brasil, reemplazó a los perros por gansos. El jefe se llama Piu-Piu.', 'CTV News'],
  ['La primera alarma hogareña con cámaras la ideó en 1966 Marie Van Brittan Brown, una enfermera.', 'Lemelson-MIT'],
  ['Entre 94% y 98% de los avisos de alarma en EE. UU. son falsos. Por eso conviene confirmar con dos sensores.', 'POP Center'],
  ['Argentina, 2016: 62,4% de los hogares tenía rejas y 37,1% perro guardián. Alarma, solo 14%.', 'INDEC'],
  ['Las cámaras funcionan mejor cuando alguien las mira y se combinan con otras medidas.', 'Piza y otros, 2019'],
];
