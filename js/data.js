// Datos del juego: equipos, ladrones y casas. Todo el balance se toca acá.
export const PROTOCOLS = Object.freeze({
  manual: 'Manual', luces: 'Luces', voz: 'Altavoz', sirena: 'Sirenas'
});
export const CATS = [
  { id: 'ver', n: 'Cámaras' }, { id: 'sentir', n: 'Sensores' }, { id: 'espantar', n: 'Alarmas' },
  { id: 'trabar', n: 'Trabas' }, { id: 'perim', n: 'Perímetro' }, { id: 'vivos', n: 'Guardianes' }, { id: 'energia', n: 'Energía y red' },
];
// mount: wall | ground | opening | loot | system | perimeter.  where: in | out | any
// w = watts, batt = funciona sin enchufe, net = wifi | cable
export const DEV = {
  // ---- CÁMARAS
  cam_wifi: { cat: 'ver', n: 'Cámara WiFi', p: 60, w: 6, net: 'wifi', mount: 'wall', where: 'any', u: 1, range: 9, fov: 100, cam: 1, up: [['Lente antivandálico', 90, 'El aerosol se limpia solo en 6 s'], ['IA de personas', 220, 'Dispara la alarma sola y junta pruebas el doble de rápido']] },
  cam_falsa: { cat: 'ver', n: 'Cámara falsa', p: 15, w: 0, batt: 1, mount: 'wall', where: 'out', u: 1, range: 8, fov: 100, up: [['LED titilante', 30, 'Asusta más'], ['Motor de juguete', 70, 'Gira. Engaña a casi todos']] },
  cam_timbre: { cat: 'ver', n: 'Timbre con cámara', p: 90, w: 3, net: 'wifi', mount: 'opening', on: 'door', u: 2, range: 6, fov: 150, cam: 1, up: [['Contestador', 80, 'Les habla: suma miedo'], ['Reconoce caras', 200, 'Pruebas instantáneas']] },
  cam_poe: { cat: 'ver', n: 'Bullet cableada', p: 110, w: 8, net: 'cable', mount: 'wall', where: 'any', u: 2, range: 15, fov: 65, cam: 1, up: [['Carcasa metálica', 130, 'Se limpia sola del aerosol'], ['Zoom 4K', 300, 'Más alcance y pruebas más rápidas']] },
  gnomo: { cat: 'ver', n: 'Enano espía', p: 45, w: 0, batt: 1, net: 'wifi', mount: 'ground', where: 'out', u: 3, range: 6.5, fov: 360, cam: 1, hid: 1, up: [['Barba con 4G', 80, 'No lo frena un inhibidor'], ['Mirada penetrante', 150, 'Ve más lejos y da miedo']] },
  cam_ptz: { cat: 'ver', n: 'Domo motorizado', p: 420, w: 20, net: 'cable', mount: 'wall', where: 'out', u: 5, range: 18, fov: 55, cam: 1, ptz: 1, up: [['Seguimiento veloz', 250, 'Gira más rápido y limpia el lente'], ['Láser verde', 450, 'Marca al ladrón y lo aterra']] },
  cam_term: { cat: 'ver', n: 'Cámara térmica', p: 380, w: 10, net: 'cable', mount: 'wall', where: 'any', u: 6, range: 16, fov: 55, cam: 1, term: 1, up: [['Sensor refrigerado', 260, 'Más alcance'], ['Fusión de imagen', 420, 'Pruebas más rápidas']] },
  dron: { cat: 'ver', n: 'Dron guardián', p: 650, w: 0, batt: 1, mount: 'ground', where: 'out', u: 7, range: 7, fov: 360, cam: 1, hid: 1, up: [['Hélices silenciosas', 300, 'Vuela más rápido'], ['Reflector y sirena', 500, 'Suma mucho miedo']] },
  // ---- SENSORES
  pir: { cat: 'sentir', n: 'Sensor de movimiento', p: 25, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'in', u: 1, range: 7, fov: 100, sens: 1, up: [['Doble tecnología', 60, 'Más alcance'], ['Antisabotaje', 140, 'No lo frena un inhibidor']] },
  magnetico: { cat: 'sentir', n: 'Sensor magnético', p: 15, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'any', u: 1, sens: 1, up: [['Imán blindado', 40, 'No lo frena un inhibidor'], ['Chicharra', 90, 'Suena y asusta al abrir']] },
  vibracion: { cat: 'sentir', n: 'Sensor de vibración', p: 30, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'any', u: 2, sens: 1, up: [['Sísmico', 70, 'Avisa casi al instante'], ['Antisabotaje', 130, 'No lo frena un inhibidor']] },
  rotura: { cat: 'sentir', n: 'Rotura de vidrio', p: 35, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'in', u: 2, range: 6, fov: 360, sens: 1, up: [['Oído fino', 60, 'Más alcance'], ['Antisabotaje', 130, 'No lo frena un inhibidor']] },
  grava: { cat: 'sentir', n: 'Grava ruidosa', p: 45, w: 0, batt: 1, mount: 'ground', where: 'out', u: 2, range: 2, area: 1, sens: 1, up: [['Canto rodado', 40, 'Zona más grande'], ['Piedra volcánica', 90, 'Frena y cruje incluso mojada']] },
  microfono: { cat: 'sentir', n: 'Micrófono', p: 35, w: 1, net: 'wifi', mount: 'wall', where: 'any', u: 3, range: 8, fov: 360, sens: 1, up: [['Arreglo de 4', 70, 'Más alcance'], ['Filtro con IA', 150, 'Escucha hasta a los silenciosos']] },
  barrera: { cat: 'sentir', n: 'Barrera infrarroja', p: 160, w: 1, net: 'cable', mount: 'ground', where: 'out', u: 4, line: 8, sens: 1, up: [['Doble haz', 120, 'La tormenta no la engaña'], ['Cuádruple haz', 260, '12 metros de largo']] },
  alfombra: { cat: 'sentir', n: 'Alfombra de presión', p: 50, w: 0, batt: 1, net: 'cable', mount: 'ground', where: 'in', u: 4, range: 1, area: 1, sens: 1, up: [['Más grande', 60, 'Cubre el doble'], ['Pegajosa', 140, 'Los frena 3 segundos']] },
  pir_ext: { cat: 'sentir', n: 'Detector exterior', p: 120, w: 0, batt: 1, net: 'wifi', mount: 'wall', where: 'out', u: 4, range: 11, fov: 100, sens: 1, up: [['Inmune a mascotas', 110, 'Sin falsas alarmas'], ['Antisabotaje', 220, 'No lo frena un inhibidor']] },
  radar: { cat: 'sentir', n: 'Radar mmWave', p: 85, w: 1, net: 'wifi', mount: 'wall', where: 'any', u: 5, range: 8, fov: 120, sens: 1, xray: 1, up: [['Más antenas', 120, 'Más alcance'], ['Blindado', 240, 'No lo frena un inhibidor']] },
  // ---- ALARMAS
  sirena_ext: { cat: 'espantar', n: 'Sirena exterior', p: 80, w: 0, batt: 1, mount: 'wall', where: 'out', u: 1, range: 16, siren: 1, up: [['Estrobo', 110, 'Más miedo'], ['Bocina de barco', 260, 'Más alcance. Se escucha en Uruguay']] },
  luz: { cat: 'espantar', n: 'Reflector con sensor', p: 45, w: 20, mount: 'wall', where: 'out', u: 1, range: 8, fov: 130, light: 1, up: [['LED 200 W', 60, 'Más alcance y miedo'], ['Batería propia', 150, 'Funciona en el corte de luz']] },
  cartel: { cat: 'espantar', n: 'Cartel de vigilancia', p: 10, w: 0, batt: 1, mount: 'ground', where: 'out', u: 1, range: 6, up: [['Reflectante', 25, 'Se ve de más lejos'], ['Con foto del perro', 60, 'Más miedo']] },
  simulador: { cat: 'espantar', n: 'Simulador de presencia', p: 35, w: 8, mount: 'ground', where: 'in', u: 1, range: 11, up: [['Sombras y charla', 60, 'Más creíble'], ['Asado simulado', 140, 'Con humo y olor. Irresistiblemente creíble']] },
  sirena_int: { cat: 'espantar', n: 'Sirena interior', p: 45, w: 0, batt: 1, mount: 'wall', where: 'in', u: 2, range: 9, siren: 1, up: [['120 dB', 90, 'Más miedo'], ['Tono mosquito', 200, 'Los paraliza un segundo']] },
  central: { cat: 'espantar', n: 'Central de alarma', p: 150, w: 10, mount: 'system', u: 2, max: 1, up: [['Batería de 15 h', 120, 'Sigue viva sin luz'], ['Verificación doble', 300, 'Llama a la policía mucho antes']] },
  altavoz: { cat: 'espantar', n: 'Altavoz disuasivo', p: 90, w: 10, net: 'wifi', mount: 'wall', where: 'out', u: 2, range: 10, up: [['Voz automática', 110, 'Habla solo cuando los ve'], ['Voz de la suegra', 260, 'El doble de miedo']] },
  vecinal: { cat: 'espantar', n: 'Alarma vecinal', p: 90, w: 2, batt: 1, mount: 'system', u: 3, max: 1, up: [['Vecina en la ventana', 100, 'Detecta a los que rondan'], ['Cacerolazo', 220, 'La sirena asusta 30% más']] },
  cumbia: { cat: 'espantar', n: 'Parlante con cumbia', p: 70, w: 30, mount: 'ground', where: 'any', u: 3, range: 4, up: [['Más bajo', 80, 'Bailan 8 segundos'], ['Bola de boliche', 180, 'Bailan dos temas']] },
  monitoreo: { cat: 'espantar', n: 'Monitoreo 24 h', p: 200, w: 0, batt: 1, mount: 'system', u: 4, max: 1, up: [['Línea directa', 180, 'Llegan antes'], ['Móvil propio', 420, 'Todavía antes']] },
  holograma: { cat: 'espantar', n: 'Holograma de la abuela', p: 300, w: 30, mount: 'ground', where: 'in', u: 5, range: 4.5, up: [['Con chancleta', 200, 'Más miedo'], ['Sabe tu nombre', 380, 'Terror absoluto']] },
  niebla: { cat: 'espantar', n: 'Cañón de niebla', p: 900, w: 40, mount: 'wall', where: 'in', u: 6, range: 5, up: [['Doble carga', 400, 'Dura más'], ['Aroma a cebolla', 600, 'Además lloran']] },
  // ---- TRABAS
  traba: { cat: 'trabar', n: 'Traba de ventana', p: 10, w: 0, batt: 1, mount: 'opening', on: 'window', u: 1, hard: 3, up: [['Acero', 25, '+2 s'], ['Con llave', 60, '+3 s']], hup: [0, 2, 5] },
  cerrojo: { cat: 'trabar', n: 'Cerrojo extra', p: 30, w: 0, batt: 1, mount: 'opening', on: 'door', u: 1, hard: 6, up: [['Antibumping', 50, '+3 s'], ['Cilindro europeo', 110, '+5 s']], hup: [0, 3, 8] },
  bloquecitos: { cat: 'trabar', n: 'Piso de bloquecitos', p: 20, w: 0, batt: 1, mount: 'ground', where: 'in', u: 2, range: .9, area: 1, up: [['Edición castillo', 30, 'Zona más grande'], ['Con purpurina', 70, 'Los marca: suma pruebas']] },
  rejas: { cat: 'trabar', n: 'Rejas', p: 110, w: 0, batt: 1, mount: 'opening', on: 'window', u: 2, hard: 16, up: [['Hierro macizo', 120, '+6 s'], ['Acero al manganeso', 260, '+8 s']], hup: [0, 6, 14] },
  film: { cat: 'trabar', n: 'Film de seguridad', p: 70, w: 0, batt: 1, mount: 'opening', on: 'window', u: 2, hard: 8, hid: 1, up: [['Doble capa', 60, '+4 s'], ['Laminado', 160, '+6 s']], hup: [0, 4, 10] },
  senuelo: { cat: 'trabar', n: 'Caja señuelo', p: 45, w: 0, batt: 1, mount: 'ground', where: 'in', u: 2, up: [['Purpurina eterna', 50, 'Más miedo'], ['Con rastreador', 140, 'Pruebas al 100%']] },
  multipunto: { cat: 'trabar', n: 'Cerradura multipunto', p: 180, w: 0, batt: 1, mount: 'opening', on: 'door', u: 3, hard: 13, up: [['Marco reforzado', 130, '+6 s'], ['Escudo magnético', 280, '+8 s']], hup: [0, 6, 14] },
  caja: { cat: 'trabar', n: 'Caja fuerte', p: 320, w: 0, batt: 1, mount: 'loot', u: 3, up: [['Amurada', 160, '+10 s'], ['Con trampa de tinta', 320, '+12 s y los marca']] },
  smart: { cat: 'trabar', n: 'Cerradura inteligente', p: 160, w: 0, batt: 1, net: 'wifi', mount: 'opening', on: 'door', u: 4, hard: 9, sens: 1, up: [['Huella digital', 120, '+4 s'], ['Cifrado militar', 260, 'No la frena un inhibidor']], hup: [0, 4, 8] },
  persiana: { cat: 'trabar', n: 'Persiana metálica', p: 190, w: 5, mount: 'opening', on: 'window', u: 4, hard: 14, up: [['Lamas de acero', 130, '+6 s'], ['Resorte manual', 220, 'Funciona sin luz']], hup: [0, 6, 10] },
  blindada: { cat: 'trabar', n: 'Puerta blindada', p: 620, w: 0, batt: 1, mount: 'opening', on: 'door', u: 5, hard: 28, up: [['Bisagras ocultas', 280, '+10 s'], ['Grado bóveda', 520, '+15 s']], hup: [0, 10, 25] },
  reja_sky: { cat: 'trabar', n: 'Reja de claraboya', p: 80, w: 0, batt: 1, mount: 'opening', on: 'sky', u: 3, hard: 15, up: [['Hierro macizo', 90, '+6 s'], ['Con candado adentro', 200, '+8 s']], hup: [0, 6, 14] },
  // ---- PERÍMETRO
  grasa: { cat: 'perim', n: 'Grasa en el caño', p: 35, w: 0, batt: 1, mount: 'opening', on: 'pipe', u: 3, up: [['Grasa de motor', 40, 'Alcanza para 6 en vez de 3'], ['Receta de la abuela', 110, 'Se caen casi siempre y asusta más']] },
  puas: { cat: 'perim', n: 'Collar de púas', p: 60, w: 0, batt: 1, mount: 'opening', on: 'pipe', u: 3, climb: 9, up: [['Doble collar', 70, 'Más demora'], ['Púas de acero', 160, 'Todavía más, y asusta']] },
  espinas: { cat: 'perim', n: 'Plantas espinosas', p: 110, w: 0, batt: 1, mount: 'perimeter', u: 2, max: 1, climb: 4, up: [['Fertilizante', 80, 'Más densas'], ['Rosal mutante', 180, 'Mucho más miedo']] },
  porton: { cat: 'perim', n: 'Reja y portón al frente', p: 260, w: 5, mount: 'perimeter', u: 2, max: 1, up: [['Más alto', 150, '+3 s para treparlo'], ['Puntas de lanza', 300, '+4 s y asusta']] },
  aspersor: { cat: 'perim', n: 'Aspersor sorpresa', p: 60, w: 0, batt: 1, mount: 'ground', where: 'out', u: 3, range: 3.5, up: [['Alta presión', 60, 'Más alcance'], ['Agua helada', 140, 'Más miedo']] },
  concertina: { cat: 'perim', n: 'Concertina', p: 180, w: 0, batt: 1, mount: 'perimeter', u: 3, max: 1, climb: 8, up: [['Doble rollo', 130, 'Más demora'], ['Acero inoxidable', 260, 'Todavía más']] },
  cerco: { cat: 'perim', n: 'Cerco eléctrico', p: 420, w: 15, mount: 'perimeter', u: 4, max: 1, climb: 3, sens: 1, up: [['Más joules', 220, 'Más miedo'], ['Batería propia', 420, 'Funciona en el corte']] },
  // ---- GUARDIANES
  perro: { cat: 'vivos', n: 'Ovejero alemán', p: 180, w: 0, batt: 1, mount: 'ground', where: 'out', u: 1, range: 9, up: [['Adiestrado', 160, 'No acepta bifes de extraños'], ['Doctorado en ladridos', 320, 'Más miedo y más rápido']] },
  gansos: { cat: 'vivos', n: 'Patrulla de gansos', p: 95, w: 0, batt: 1, mount: 'ground', where: 'out', u: 4, range: 7, up: [['Entrenamiento militar', 110, 'Corren más'], ['Gansos de elite', 240, 'Nadie está a salvo']] },
  aspiradora: { cat: 'vivos', n: 'Aspiradora patrulla', p: 180, w: 0, batt: 1, net: 'wifi', mount: 'ground', where: 'in', u: 5, range: 1.2, up: [['Modo turbo', 120, 'Más rápida'], ['Con cámara', 240, 'Además los filma']] },
  garita: { cat: 'vivos', n: 'Garita con vigilador', p: 560, w: 5, batt: 1, mount: 'ground', where: 'out', u: 5, max: 2, range: 11, up: [['Más café', 220, 'Corre más rápido'], ['Rubén y handy', 420, 'Llama a la policía él mismo']] },
  // ---- ENERGÍA Y RED
  ups: { cat: 'energia', n: 'UPS', p: 120, w: 0, batt: 1, mount: 'system', u: 2, max: 3, wh: 120, up: [['Más baterías', 120, '220 Wh'], ['Litio', 280, '400 Wh']] },
  gabinete: { cat: 'energia', n: 'Gabinete del medidor', p: 90, w: 0, batt: 1, mount: 'system', u: 3, max: 1, up: [['Con candado', 60, '+10 s'], ['Con descarga', 150, 'Le da una patada']] },
  poe: { cat: 'energia', n: 'Switch y cableado', p: 120, w: 6, mount: 'system', u: 3, max: 1, up: [['Gestionable', 80, 'Consume menos'], ['Fibra', 200, 'Cámaras ven 15% más lejos']] },
  nvr: { cat: 'energia', n: 'Grabador NVR', p: 170, w: 12, mount: 'system', u: 3, max: 1, up: [['Disco en la nube', 90, 'Pruebas más rápidas'], ['Búsqueda con IA', 220, 'Paga el doble']] },
  g4: { cat: 'energia', n: 'Respaldo 4G', p: 90, w: 4, mount: 'system', u: 4, max: 1, up: [['Doble chip', 70, 'El inhibidor no lo tapa'], ['Satelital', 200, 'Llegan antes']] },
  generador: { cat: 'energia', n: 'Grupo electrógeno', p: 430, w: 0, batt: 1, mount: 'system', u: 5, max: 1, up: [['Arranque rápido', 180, 'En 4 segundos'], ['Insonorizado', 320, 'Arranca al instante']] },
  firewall: { cat: 'energia', n: 'Router con firewall', p: 110, w: 4, mount: 'system', u: 5, max: 1, up: [['Clave que no es 12345678', 90, 'Cada intento lo identifica del todo'], ['Trampa para hackers', 240, 'Le devuelve el golpe: se asusta y pierde el turno']] },
  antijam: { cat: 'energia', n: 'Detector de inhibidor', p: 130, w: 2, batt: 1, mount: 'system', u: 6, max: 1, up: [['Triangula', 120, 'Muestra dónde está'], ['Contraataque', 280, 'Le quema el aparato']] },
  solar: { cat: 'energia', n: 'Paneles y batería', p: 1000, w: 0, batt: 1, mount: 'system', u: 7, max: 1, up: [['Más paneles', 300, 'Te paga $80 por noche'], ['Vender a la red', 600, 'Te paga $200 por noche']] },
};
// ficha de cada equipo: para qué sirve, ventaja y debilidad
const INFO = {
  cam_wifi: ['Muestra quién anda y junta pruebas. Con pruebas, cada detenido paga más.', 'La más barata: va en cualquier pared, adentro o afuera.', 'Sin luz o sin internet se apaga. Un hacker la anula.'],
  cam_falsa: ['Hace dudar al que la ve. No graba nada.', 'No gasta luz, no se hackea, y La Grafo gasta en ella todo el aerosol.', 'A los vivos no los engaña.'],
  cam_timbre: ['Filma al que se para frente a esa puerta.', 'Desenmascara a los disfrazados: el perro y los vecinos dejan de confiar.', 'Solo mira esa puerta y depende del WiFi.'],
  cam_poe: ['Vigila de lejos: un frente o un pasillo completo.', 'Va por cable: ni hackers, ni inhibidores, ni cortes de internet.', 'De costado no ve nada. Sin luz se apaga.'],
  gnomo: ['Un enano de jardín que filma para todos lados.', 'Nadie sospecha de él: no lo esquivan ni lo pintan, y tiene batería.', 'Ve de cerca y, al principio, no asusta a nadie.'],
  cam_ptz: ['Gira, sigue solo al intruso y hace saltar la alarma.', 'Un solo equipo cubre casi todo el frente, y va por cable.', 'Sigue a uno por vez. Sin luz se apaga.'],
  cam_term: ['Ve el calor del cuerpo y junta pruebas.', 'Ve entre la niebla, incluso la de tu propio cañón.', 'Ángulo angosto y precio alto.'],
  dron: ['Despega con la primera alerta, persigue y filma.', 'Vuela por encima de todo: los sigue hasta la terraza.', 'Necesita que otro equipo dé la alerta. No entra a la casa.'],
  pir: ['Avisa cuando alguien se mueve en ese ambiente.', 'Barato, a batería, y siente hasta a los silenciosos.', 'Avisa cuando ya están adentro. Un hacker lo apaga.'],
  magnetico: ['Avisa apenas se abre esa puerta, ventana o claraboya.', 'Nunca da una falsa alarma y cuesta casi nada.', 'No frena a nadie: cuando suena, ya abrieron.'],
  vibracion: ['Avisa cuando empiezan a forzar.', 'Ganás tiempo: la alerta llega antes de que entren.', 'Cubre una sola abertura. Un hacker lo apaga.'],
  rotura: ['Escucha cuando rompen un vidrio.', 'Uno solo cubre todas las ventanas que tenga cerca.', 'A las puertas no las escucha.'],
  grava: ['Cruje cuando la pisan y avisa.', 'Sin luz, sin WiFi y sin forma de hackearla.', 'Con lluvia no suena, y a los silenciosos no los delata.'],
  microfono: ['Escucha cuando fuerzan algo cerca.', 'Escucha a través de las paredes: cubre varias aberturas.', 'Los silenciosos no hacen ruido.'],
  barrera: ['Un haz invisible de 8 metros. Cruzarlo da la alerta.', 'Cubre un costado entero del terreno y va por cable.', 'La tormenta le da falsas alarmas.'],
  alfombra: ['Avisa cuando la pisan. Ponela frente al botín.', 'No se ve: caen hasta los vivos y los silenciosos.', 'Cubre apenas un metro.'],
  pir_ext: ['Detecta gente en el jardín o en la terraza.', 'La alerta más temprana: avisa antes de que toquen la casa.', 'La tormenta lo confunde y un hacker lo apaga.'],
  radar: ['Detecta gente aunque esté quieta.', 'Ve a través de las paredes.', 'No filma ni da pruebas. Un hacker lo apaga.'],
  sirena_ext: ['Asusta a todos los que estén cerca, en los dos pisos.', 'Les pega a todos a la vez y tiene batería propia.', 'Si suena muy seguido, se acostumbran.'],
  luz: ['Se prende sola y los deja duros un segundo.', 'Con luz, las cámaras juntan pruebas casi el doble de rápido.', 'En un corte de luz no prende.'],
  cartel: ['Avisa que la casa está vigilada.', 'Por $10: si además tenés una cámara prendida, asusta el doble.', 'Solo es puro chamuyo. A los vivos casi no les hace nada.'],
  simulador: ['Luces y tele: parece que hay gente.', 'Asusta de lejos, antes de que toquen la casa.', 'A los vivos casi no los engaña. Sin luz se apaga.'],
  sirena_int: ['Aturde a los que ya entraron, en los dos pisos.', 'La que más miedo mete por segundo: sueltan lo robado y se van.', 'A los que siguen afuera no les hace nada.'],
  central: ['Cuando salta un sensor, hace sonar las sirenas y llama al 911.', 'Reacciona sola y al instante, sin que toques nada.', 'Para llamar necesita luz e internet, o 4G.'],
  altavoz: ['Les hablás vos con el botón Voz.', 'Los frena y los asusta justo cuando vos querés, hasta en la terraza.', 'Va por WiFi, y hay que esperar para volver a hablar.'],
  vecinal: ['Los vecinos avisan: el patrullero llega 30% antes.', 'Funciona sin luz y sin internet.', 'No detecta ni frena a nadie por su cuenta.'],
  cumbia: ['El que pasa cerca baila y pierde 5 segundos.', 'Nadie es inmune, ni el más vivo.', 'Funciona una vez por ladrón y gasta mucha luz.'],
  monitoreo: ['Un operador apura a la policía cuando llama la central.', 'Llegan 25% antes y nunca te multan por una falsa alarma.', 'Sin la central no hace nada.'],
  holograma: ['La abuela aparece y los reta.', 'Uno de los sustos más grandes que hay, y nadie es inmune.', 'Funciona una vez por ladrón. Sin luz no aparece.'],
  niebla: ['Llena el ambiente de humo: no ven ni sus manos.', 'Deja casi quietos a todos los que estén ahí durante 12 segundos.', 'Una sola carga por noche. Tapa también tus cámaras comunes.'],
  traba: ['Suma 3 segundos para forzar una ventana.', 'Por monedas trabás toda la casa.', 'Sola no alcanza para los que saben.'],
  cerrojo: ['Suma 6 segundos a una puerta.', 'Se acumula con las otras cerraduras de la misma puerta.', 'Frena, pero no avisa.'],
  bloquecitos: ['El que los pisa grita y se frena.', 'Al que anda en medias le duele el doble.', 'Cubre poco y funciona una vez por ladrón.'],
  rejas: ['Suman 16 segundos a una ventana o ventanal.', 'Lo que más frena por lo que cuesta, sin luz ni WiFi.', 'Se ven: muchos buscan otra entrada.'],
  film: ['Suma 8 segundos a un vidrio.', 'Es invisible: eligen esa ventana creyendo que es fácil.', 'Los vivos lo notan.'],
  senuelo: ['Parece un tesoro y explota en purpurina.', 'Los atrae a donde vos quieras y los deja marcados con pruebas.', 'Se usa una vez por noche. Los vivos no caen.'],
  multipunto: ['Traba la puerta en tres puntos: suma 13 segundos.', 'Se suma a las otras cerraduras y no se puede hackear.', 'Frena, pero no avisa.'],
  caja: ['Guarda un objeto de valor.', 'Aunque ya estén adentro, llevárselo les cuesta 18 segundos.', 'Protege un solo objeto.'],
  smart: ['Suma 9 segundos a una puerta y avisa si la tocan.', 'Se vuelve a trabar sola: el siguiente tiene que forzarla de nuevo.', 'Un hacker la abre sin tocarla.'],
  persiana: ['Cierra la ventana con metal: suma 14 segundos.', 'Si la fuerzan, vuelve a bajar sola. Y se suma a las rejas.', 'En un corte sin UPS queda a medio cerrar.'],
  blindada: ['La puerta más dura del juego: suma 28 segundos.', 'Sola frena tanto como todas las otras cerraduras juntas.', 'Cara. Van a buscar otra entrada.'],
  reja_sky: ['Suma 15 segundos a una claraboya.', 'Es lo único que frena de verdad al que entra por el techo.', 'No avisa: sumale un sensor magnético.'],
  grasa: ['Engrasa un caño para que no puedan trepar.', 'Más de la mitad se cae de cola: susto y tiempo perdido.', 'Alcanza para 3 caídas por noche.'],
  puas: ['Suma 9 segundos para trepar por un caño.', 'No se gasta nunca y se suma a la grasa.', 'Protege solo ese caño.'],
  espinas: ['Plantas en el cerco: trepar duele y tardan más.', 'No gasta luz y el country las permite.', 'Si el frente está abierto, entran caminando igual.'],
  porton: ['Cierra el frente: ya no entran caminando.', 'Los obliga a trepar, y ahí trabajan tus espinas y tu cerco.', 'Solo, los frena unos segundos.'],
  aspersor: ['Los empapa y van a la mitad de velocidad.', 'Funciona cada vez que pasan, no una sola.', 'No le avisa a la central. Va solo en el jardín o la terraza.'],
  concertina: ['Suma 8 segundos para trepar el cerco.', 'Es lo que más demora en el cerco, y sin gastar luz.', 'Prohibida en el country.'],
  cerco: ['Le da una patada al que trepa.', 'Frena, asusta y avisa, todo en el mismo golpe.', 'Sin luz es un alambre.'],
  perro: ['Firulais corre, ladra y mete miedo en el jardín.', 'Va solo hasta el intruso, sin luz ni WiFi.', 'Con un bife se distrae. No sube a la terraza.'],
  gansos: ['Tres gansos que atacan en el jardín.', 'No aceptan bifes y pueden correr a tres ladrones a la vez.', 'Corren menos que un perro.'],
  aspiradora: ['Recorre el piso y los hace caer de cola.', 'Se mueve: ni los vivos saben dónde va a estar.', 'Tarda en cruzarse con alguien. Cuida un solo piso.'],
  garita: ['El Rubén corre a los intrusos del jardín.', 'El único guardián que detiene ladrones sin la policía.', 'Le lleva unos segundos. No entra a la casa.'],
  ups: ['Mantiene todo prendido en un corte de luz.', 'Arranca en el acto: no se apaga nada ni un segundo.', 'Dura según lo que consuma la casa.'],
  gabinete: ['Blinda el medidor de la calle.', 'Le suma 16 segundos al que te quiere cortar la luz.', 'No ayuda si el corte es de toda la cuadra.'],
  poe: ['Pasa a cable todo lo que usa WiFi.', 'Adiós hackers, inhibidores y cortes de internet, de una vez.', 'Necesita luz.'],
  nvr: ['Guarda todas las grabaciones.', 'Cada detenido con pruebas paga 50% más.', 'Sin cámaras no sirve de nada.'],
  g4: ['Si cae internet, la central igual llama y las cámaras siguen.', 'La policía se entera sola aunque te corten la conexión.', 'Necesita luz. Sin central ni cámaras no suma.'],
  generador: ['Alimenta toda la casa durante un corte.', 'No se agota: dura toda la noche.', 'Tarda 10 segundos en arrancar.'],
  firewall: ['Protege tu WiFi de los hackers.', 'Hackearte les lleva el triple, y mientras tanto los ves.', 'Contra un inhibidor no hace nada.'],
  antijam: ['Da la alarma cuando alguien tapa o hackea tu señal.', 'Convierte el ataque del hacker en un aviso para vos.', 'Con los que no usan aparatos no hace nada.'],
  solar: ['Paneles y una batería enorme.', 'No hay más cortes: ni del barrio ni del medidor.', 'Lo más caro del catálogo.'],
};
for (const [k, v] of Object.entries(DEV)) { v.id = k; [v.uso, v.ven, v.deb] = INFO[k]; }

// Ladrones. br = coraje (divide el miedo), sk = habilidad para forzar, sp = velocidad
export const THIEF = {
  cacho: { tier: 1, n: 'Cacho Improvisado', m: 'Male_Adult_18', sp: 1.35, br: .75, sk: 1, cap: 1, perk: [], bio: 'Sin plan, sin herramientas, sin suerte.', walk: 'walk_slow',
    say: ['Dale que es una pavada', '¿Y si mejor me vuelvo?', 'Shhh, Cacho, shhh'], ex: 'Me confundí de casa, oficial. Las tres veces.' },
  chuly: { tier: 2, n: 'Chuly Medias', m: 'Male_Adult_18', tint: '#5c7a5a', sp: 1.4, br: 1, sk: 1.05, cap: 1, perk: ['silencioso'], bio: 'Entra en medias para no hacer ruido. La grava no lo delata.', walk: 'walk_slow',
    say: ['Ni me escuchan', 'En medias soy un gato', 'Qué frío el piso'], ex: 'Vine a buscar una media que se me perdió.' },
  melli: { tier: 1, n: 'Melli Desastre', m: 'Male_Adult_17', sp: 1.7, br: .85, sk: 1, cap: 1, perk: [], bio: 'Vienen de a dos y se echan la culpa.', walk: 'walk_cool',
    say: ['¡Fue idea tuya!', 'Vos adelante', 'Mamá me quiere más a mí'], ex: 'Fue mi hermano.' },
  tito: { tier: 2, n: 'Tito Trepador', m: 'Male_Adult_09', sp: 1.9, br: 1.1, sk: 1, cap: 1, perk: ['trepa'], bio: 'Trepa cualquier muro y entra por el techo si hay claraboya.', walk: 'walk_fast',
    say: ['Parkour', 'Las paredes son sugerencias', '¿Vieron ese salto?'], ex: 'Estaba entrenando, amigo.' },
  volta: { tier: 2, n: 'El Electricista', m: 'Construction_Male_05', sp: 1.35, br: 1.1, sk: 1.1, cap: 1, perk: ['cortaluz', 'disfraz'], bio: 'Overol impecable. Lo primero que hace es cortarte la luz desde el medidor.', walk: 'walk_neutral',
    say: ['Vengo por el reclamo', 'Un segundito y corto', 'Esto es un peligro así'], ex: 'Tenía la orden de trabajo en el otro overol.' },
  delivery: { tier: 2, n: 'El Delivery', m: 'Delivery_Male_01', sp: 1.6, br: 1.05, sk: 1.15, cap: 1, perk: ['disfraz', 'bife'], bio: 'Pizza en una mano, ganzúa en la otra. Al perro le tira un bife.', walk: 'walk_neutral',
    say: ['¿Pidieron una de muzza?', 'Tome, perrito', 'Me dijeron que pase'], ex: 'La propina la iba a buscar yo mismo.' },
  fito: { tier: 3, n: 'Wi Fito', m: 'Male_Adult_13', sp: 1.3, br: 1, sk: 1, cap: 1, perk: ['inhibidor'], bio: 'Vive con la madre. Su mochila tapa todo lo que use WiFi.', walk: 'walk_neutral',
    say: ['Sin señal, ¿no?', 'Lo armé yo solo', 'Ma, estoy trabajando'], ex: 'Era una auditoría de seguridad gratuita.' },
  grafo: { tier: 2, n: 'La Grafo', m: 'Female_Adult_14', sp: 1.6, br: 1.1, sk: 1, cap: 1, perk: ['aerosol'], bio: 'Artista urbana. Toda cámara que ve, la pinta.', walk: 'walk_neutral',
    say: ['Tu cámara necesitaba color', 'Arte efímero', 'Fssss'], ex: 'Es una intervención artística, no lo entendés.' },
  sombra: { tier: 3, n: 'La Sombra Elegante', m: 'Business_Male_01', sp: 1.6, br: 1.5, sk: 1.35, cap: 2, perk: ['silencioso', 'experto'], bio: 'Prefiere objetos de valor. Critica tu decoración mientras tanto.', walk: 'walk_cool',
    say: ['Qué cortinas, por Dios', 'Amateur', 'El sillón no combina'], ex: 'Lo robé para salvarlo de esa pared.' },
  pocho: { tier: 1, n: 'Pocho Batata', m: 'Male_Adult_09', tint: '#c47a3a', sp: 1.45, br: .8, sk: .95, cap: 1, perk: [], bio: 'Trajo la escalera, se olvidó la bolsa.', walk: 'walk_slow',
    say: ['¿Esta era la casa?', 'Ya vengo, me olvidé algo', 'Yo empujo, ¿no?'], ex: 'La puerta decía tire. Ahí me di cuenta.' },
  ruth: { tier: 3, n: 'Ruth Root', m: 'Business_Female_03', tint: '#5a5f78', sp: 1.45, br: 1.15, sk: 1, cap: 1, perk: ['hackea'], bio: 'No fuerza puertas: las convence por WiFi.', walk: 'walk_neutral',
    say: ['Tu WiFi se llama «Familia Pérez»', 'Dos minutos y es mía', '¿admin y admin? Por favor'], ex: 'Les dejé un informe con todas las fallas.' },
  mono: { tier: 3, n: 'El Mono Cornisa', m: 'Male_Adult_18', tint: '#39404f', sp: 1.75, br: 1.15, sk: 1.05, cap: 1, perk: ['trepa', 'silencioso'], bio: 'Nunca usó una puerta. Va siempre por arriba.', walk: 'walk_fast',
    say: ['La planta baja es para turistas', 'Qué linda terraza', 'Shhh, estoy en la cornisa'], ex: 'Subí a mirar las estrellas.' },
  profe: { tier: 3, n: 'El Profesor Ganzúa', m: 'Business_Male_04', sp: 1.5, br: 1.6, sk: 1.5, cap: 2, perk: ['cortaluz', 'aerosol', 'bife', 'experto', 'aprende'], bio: 'Dio clases en tres cárceles. Estudió tu casa: ignora la mitad de lo que más usaste.', walk: 'walk_neutral',
    say: ['Clase magistral', 'Página 47: la siesta', 'Tomen nota'], ex: 'Reprobado. Me reprobaron.' },
};
export const PERK = {
  silencioso: ['Silencioso', 'No activa grava ni micrófonos'], trepa: ['Trepador', 'Salta muros, sube por los caños y entra por la claraboya'], cortaluz: ['Corta la luz', 'Va directo al medidor'],
  disfraz: ['Disfrazado', 'Perro, vecinos y garita no sospechan hasta que fuerza algo'], bife: ['Soborna al perro', 'Le tira un bife'], inhibidor: ['Inhibidor', 'Apaga el WiFi a 7 metros'],
  aerosol: ['Aerosol', 'Tapa las cámaras que ve'], experto: ['Experto', 'Fuerza todo más rápido y puede llevarse dos cosas'],
  hackea: ['Hackea', 'Apaga cámaras y sirenas WiFi y abre cerraduras inteligentes'], aprende: ['Aprendió de vos', 'Tus dos equipos más usados le hacen la mitad'],
};
// tres tipos de ladrón
export const TIER = [null, { n: 'Burro', p: 'Burros', d: 'Hace todo mal: se tropieza, hace ruido y elige la peor entrada' }, { n: 'Mañoso', p: 'Mañosos', d: 'Tiene un truco y sabe cuándo usarlo' }, { n: 'Vivo', p: 'Vivos', d: 'Busca tu punto más flojo y no cae en engaños' }];
export const EVENT = {
  apagon: ['Corte de luz', 'Se va la luz en toda la cuadra'], internet: ['Se cae internet', 'El WiFi sigue, pero nada sale a la calle'], tormenta: ['Tormenta', 'Lluvia y truenos: la grava no suena y los sensores exteriores se confunden'],
  partido: ['Noche de final', 'Todos miran el partido: el patrullero tarda el doble'], niebla: ['Niebla cerrada', 'Las cámaras comunes ven la mitad'],
};

// ---- CASAS.  Eje z positivo = calle. Habitaciones [nombre,x,z,ancho,fondo,piso]. Aberturas [tipo,x,z,orientación,ancho]
const R = (n, x, z, w, d, f) => ({ n, x, z, w, d, f });
const O = (t, x, z, o, w, sty) => ({ t, x, z, o, w, sty });
const F = (m, x, z, r = 0, s = 1, y = 0) => ({ m, x, z, r, s, y });
const L = (m, n, v, x, z, r = 0, s = 1, y = 0) => ({ m, n, v, x, z, r, s, y });
// Los pisos de arriba van en la misma grilla, corridos hacia la derecha (L.off metros). ter = terrazas y balcones donde se puede caminar.
// caño: C(x, z, hacia dónde mira la pared, celda de arriba x, z). escalera: S(x, z, ancho, fondo, hacia dónde sube)
const C = (x, z, nx, nz, tx, tz) => ({ t: 'pipe', x, z, nx, nz, tx, tz, w: .3, o: nz ? 'h' : 'v' });
const S = (x, z, w, d, dir) => ({ t: 'stair', x: x + w / 2, z: z + d / 2, rx0: x, rz0: z, w, d, dir, o: 'h' });
export const LEVELS = [
  { id: 1, fail: 0.4, n: 'La casita de Nati', sub: 'Barrio San Agustín', budget: 260, reward: 160, eta: 22, dur: 95, lot: [13, 17], fence: 'medianera', style: { wall: 'stucco', tint: '#e8dcc4', roof: 'teja', trim: '#6b4a32' },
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
    waves: [['cacho', 5], ['chuly', 26], ['melli', 48], ['melli', 50], ['pocho', 74]], ev: [['partido', 0, 200]] },
  { id: 3, fail: 0.5, n: 'El chalet de los cortes', sub: 'Barrio Toma Vieja', budget: 150, reward: 380, eta: 29, dur: 125, lot: [18, 23], fence: 'medianera', style: { wall: 'plaster', tint: '#cfd8d2', roof: 'grey', trim: '#3a3f46' },
    intro: 'Primera casa de dos pisos: ojo con los caños, que suben por ahí. Y en este barrio se corta la luz, así que conseguí una UPS.', lit: [0, 5, 1],
    rooms: [R('Living', -7, -1, 8, 6, 'wood'), R('Comedor', 1, -1, 6, 6, 'herring'), R('Cocina', -7, -6, 5, 5, 'tiles'), R('Pasillo', -2, -6, 3, 5, 'wood'), R('Dormitorio', 1, -6, 6, 5, 'wood')],
    ops: [O('door', 0, 5, 'h', 1), O('window', -4.5, 5, 'h', 2.5), O('window', 4, 5, 'h', 2), O('door', -.5, -6, 'h', 1, 'back'), O('window', -4.5, -6, 'h', 1.5), O('window', 4, -6, 'h', 2), O('window', -7, 2, 'v', 1.5), O('window', 7, 2, 'v', 1.5), O('arch', 1, 2, 'v', 2), O('arch', -4.5, -1, 'h', 1.5), O('arch', -.5, -1, 'h', 1.5), O('arch', 1, -3, 'v', 1), O('arch', -2, -3.5, 'v', 1)],
    loot: [L('television_flat', 'Tele de 65"', 420, -6.6, .8, 1.57, 1.1, .5), L('gaming_console', 'Consola', 260, 6.4, -5.4, -1.2, 1.2, .75), L('horse_statue_01', 'Caballo de porcelana', 340, 6.4, 0, -1.2, 1.5, .8), L('classic_laptop', 'Notebook vintage', 180, 3.5, 2, .3, 1, .8)],
    furn: [F('sofa_02', -3.3, .9, -1.57), F('modern_coffee_table_01', -4.8, .9, 1.57, .8), F('modern_wooden_cabinet', -6.6, .8, 1.57, .8), F('modern_arm_chair_01', -4.6, 3.3, 3), F('WoodenTable_01', 3.7, 2, 0, .85), F('dining_chair_02', 3, 3, 3.14), F('dining_chair_02', 4.4, 3, 3.14), F('dining_chair_02', 3, 1, 0), F('dining_chair_02', 4.4, 1, 0), F('drawer_cabinet', 6.5, 0, -1.57, .6), F('GothicBed_01', 3.2, -3.4, 1.57), F('metal_office_desk', 6.2, -5.2, -1.57, .8), F('electric_stove', -6.6, -5.5, 0), F('potted_plant_02', -6.4, 4.4), F('potted_plant_02', .4, -5.4), F('wooden_bookshelf_worn', -6.7, -2.6, 1.57), F('outdoor_table_chair_set_01', 4.5, -9, .4)],
    up: { rooms: [R('Pasillo de arriba', -7, -2, 14, 2, 'wood'), R('Cuarto grande', -7, -6, 6, 4, 'wood'), R('Baño', -1, -6, 3, 4, 'tiles'), R('Cuarto de los chicos', 2, -6, 5, 4, 'wood')], ter: [[-7, 0, 14, 5], [-5.5, -7, 3, 1]],
      ops: [O('sliding', -3, 0, 'h', 2.5), O('window', 6, 0, 'h', 1.5), O('window', -4, -6, 'h', 2), O('sky', .5, -4, 'h', 1), O('arch', -4, -2, 'h', 1), O('arch', .5, -2, 'h', 1), O('arch', 5.75, -2, 'h', 1)],
      via: [S(1.5, -1, 3.5, 1, 'w'), C(6.7, 5, 0, 1, 6.75, 4.25), C(-2.75, -6, 0, -1, -2.75, -6.75)],
      loot: [L('treasure_chest', 'Ahorros del colchón', 380, -6.3, -5.4, .6, .6), L('boombox', 'Equipo de música', 220, 6.4, -5.3, -1.2, 1.1, .8)],
      furn: [F('GothicBed_01', -4.6, -3.7, 1.57), F('GothicBed_01', 3.6, -4.4, 1.57, .85), F('drawer_cabinet', 6.5, -5.3, -1.57, .6), F('wooden_bookshelf_worn', -6.6, -1.2, 1.57), F('potted_plant_02', -1.6, -5.4), F('outdoor_table_chair_set_01', 2.4, 2.7, .3), F('plastic_monobloc_chair_01', -5.6, 3.6, 2.4), F('planter_box_01', -6.2, .6, 0, .6)] },
    waves: [['chuly', 5], ['volta', 22], ['tito', 46], ['pocho', 48], ['melli', 76], ['melli', 78], ['cacho', 94]], ev: [['apagon', 40, 42]] },
  { id: 4, fail: 0.5, n: 'La quinta de Oro Verde', sub: 'Ruta 11, km 12', budget: 200, reward: 520, eta: 40, dur: 135, lot: [27, 29], fence: 'reja', style: { wall: 'stone', tint: '#ffffff', roof: 'teja', trim: '#4a3728' },
    intro: 'Terreno enorme, policía lejos y tormenta anunciada. Acá mandan los gansos.', lit: [0, 1],
    rooms: [R('Galería', -8, 1, 9, 5, 'terrazzo'), R('Estar', 1, 1, 7, 5, 'wood'), R('Cocina', -8, -5, 6, 6, 'tiles'), R('Dormitorio', -2, -5, 5, 6, 'wood'), R('Suite', 3, -5, 5, 6, 'herring')],
    ops: [O('door', 2, 6, 'h', 1), O('sliding', -4, 6, 'h', 3), O('window', 5.5, 6, 'h', 2), O('door', -5, -5, 'h', 1, 'back'), O('window', .5, -5, 'h', 1.5), O('window', 5.5, -5, 'h', 2), O('window', -8, -2, 'v', 1.5), O('window', 8, -2, 'v', 1.5), O('window', 8, 3.5, 'v', 1.5), O('sky', 4, 3.5, 'h', 1), O('arch', 1, 3.5, 'v', 2), O('arch', -5, 1, 'h', 1.5), O('arch', 0, 1, 'h', 1), O('arch', 5.5, 1, 'h', 1), O('arch', 3, -2, 'v', 1)],
    loot: [L('television_flat', 'Tele de 75"', 520, 7.6, 2.4, -1.57, 1.2, .5), L('marble_bust_01', 'Busto del abuelo', 450, -7.4, 5.3, .8, 1.3, .8), L('boombox', 'Radiograbador de colección', 220, -7.4, -4.3, .8, 1.2, .9), L('fancy_picture_frame_01', 'Paisaje al óleo', 600, 5.5, -4.85, 0, .9, 1.7)],
    furn: [F('Sofa_01', 4.6, 2.6, 1.57), F('modern_coffee_table_01', 6, 2.6, 1.57, .8), F('modern_wooden_cabinet', 7.5, 2.4, -1.57, .8), F('WoodenTable_01', -4, 3.4, 0), F('dining_chair_02', -4.8, 4.4, 3.14), F('dining_chair_02', -3.2, 4.4, 3.14), F('dining_chair_02', -4.8, 2.4, 0), F('dining_chair_02', -3.2, 2.4, 0), F('planter_box_01', -7.4, 5.3, 0, .6), F('electric_stove', -7.6, -1, 1.57), F('drawer_cabinet', -7.6, -4.2, 1.57, .7), F('GothicBed_01', .4, -2.6, 1.57), F('GothicBed_01', 5.6, -1.6, 3.14), F('wooden_bookshelf_worn', 1.6, 1.4, 0), F('potted_plant_02', 1.6, 5.4), F('outdoor_table_chair_set_01', -7, -8.5, .3), F('plastic_monobloc_chair_01', -4.6, -9.2, 2), F('covered_car', 10.6, 7, 0)],
    waves: [['tito', 5], ['delivery', 18], ['pocho', 36], ['melli', 50], ['melli', 52], ['volta', 66], ['tito', 88], ['delivery', 92]], ev: [['tormenta', 0, 200], ['apagon', 70, 34]] },
  { id: 5, fail: 0.4, n: 'Country Los Teros', sub: 'Lote 42', budget: 0, reward: 600, eta: 36, dur: 140, lot: [24, 27], fence: 'cerco', noConcertina: 1, style: { wall: 'stucco', tint: '#f3f1ec', roof: 'flat', trim: '#1f2226', clad: 1 },
    intro: 'Dos pisos con terraza, y el reglamento prohíbe la concertina. Hay una artista que pinta cámaras y una hacker que las apaga.', lit: [0, 6, 2],
    rooms: [R('Estar', -9, -1, 10, 7, 'marble'), R('Hall', 1, -1, 3, 7, 'marble'), R('Escritorio', 4, -1, 5, 7, 'herring'), R('Cocina', -9, -6, 7, 5, 'terrazzo'), R('Pasillo', -2, -6, 3, 5, 'wood'), R('Suite', 1, -6, 8, 5, 'wood')],
    ops: [O('door', 2.5, 6, 'h', 1), O('window', -5, 6, 'h', 3), O('window', 6.5, 6, 'h', 2), O('sliding', -6, -6, 'h', 3), O('window', 5, -6, 'h', 2.5), O('door', -.5, -6, 'h', 1, 'back'), O('window', -9, 2.5, 'v', 2), O('window', 9, 3, 'v', 1.5), O('sky', -4, 2, 'h', 1), O('arch', 1, 3, 'v', 2.5), O('arch', 4, 3, 'v', 1), O('arch', -6, -1, 'h', 2), O('arch', -.5, -1, 'h', 1.5), O('arch', -2, -3.5, 'v', 1), O('arch', 1, -3.5, 'v', 1)],
    loot: [L('television_flat', 'Tele de 85"', 700, -8.6, 2.4, 1.57, 1.3, .45), L('gothic_statue', 'Escultura gótica', 900, 2.5, .5, 0, 1.05, 0), L('classic_laptop', 'Compu del trabajo', 420, 6.6, 3.1, 3.14, 1, .78), L('fancy_picture_frame_02', 'Cuadro flamenco', 800, 8.8, -3.5, -1.57, .7, 1.5)],
    furn: [F('sofa_02', -5.4, 2.4, -1.57, 1.1), F('modern_coffee_table_01', -7, 2.4, 1.57), F('modern_wooden_cabinet', -8.6, 2.4, 1.57), F('modern_arm_chair_01', -6.4, 4.6, 3), F('potted_plant_02', .2, 5.4), F('metal_office_desk', 6.6, 3.2, 0), F('modern_arm_chair_01', 6.6, 4.5, 3.14), F('wooden_bookshelf_worn', 8.6, 1, -1.57), F('electric_stove', -8.5, -3.6, 1.57), F('WoodenTable_01', -4.4, -3.2, 0, .85), F('dining_chair_02', -5, -2.2, 3.14), F('dining_chair_02', -3.8, -2.2, 3.14), F('dining_chair_02', -5, -4.2, 0), F('dining_chair_02', -3.8, -4.2, 0), F('GothicBed_01', 5.5, -3.4, 1.57), F('drawer_cabinet', 1.7, -5.5, 0, .8), F('outdoor_table_chair_set_01', -7, -9.4, .3), F('potted_plant_04', -7, 2.4, 0, 1, .42)],
    up: { rooms: [R('Living de arriba', -9, -2, 13, 3, 'wood'), R('Suite principal', -9, -6, 7, 4, 'wood'), R('Vestidor', -2, -6, 6, 4, 'herring')], ter: [[-9, 1, 13, 5], [4, -6, 5, 12], [-7, -7, 3, 1]],
      ops: [O('sliding', -5, 1, 'h', 3), O('window', 1.5, 1, 'h', 2), O('door', 4, -.5, 'v', 1), O('window', 4, -4, 'v', 1.5), O('window', -5.5, -6, 'h', 2), O('sky', 1, -4, 'h', 1), O('arch', -5, -2, 'h', 1.5), O('arch', 1, -2, 'h', 1)],
      via: [S(-5, -1, 3.5, 1, 'w'), C(8.7, 6, 0, 1, 8.75, 5.25), C(-4.25, -6, 0, -1, -4.25, -6.75), C(9, -4.75, 1, 0, 8.25, -4.75)],
      loot: [L('marble_bust_01', 'Busto de diseño', 650, 3.2, .2, -.8, 1.3, .8), L('gaming_console', 'Consola de colección', 480, -2.6, -5.4, -.4, 1.2, .75)],
      furn: [F('planter_box_01', 3.2, .2, 0, .6), F('sofa_02', -7.6, .3, 3.14), F('modern_coffee_table_01', -7.6, -1, 0, .8), F('GothicBed_01', -6.4, -3.9, 1.57), F('metal_office_desk', -3, -5.4, 0, .8), F('modern_wooden_cabinet', 3, -5.6, 0, .8), F('modern_arm_chair_01', -.8, -4.6, .8), F('outdoor_table_chair_set_01', 1, 3.6, .3), F('potted_plant_02', -8.4, 1.6), F('plastic_monobloc_chair_01', 6.4, -2, -1.2), F('plastic_monobloc_chair_01', 6.8, -.8, -1.9)] },
    waves: [['grafo', 5], ['delivery', 14], ['tito', 24], ['grafo', 40], ['volta', 48], ['ruth', 54], ['melli', 68], ['melli', 69], ['mono', 70], ['delivery', 88], ['fito', 94]], ev: [['niebla', 30, 50]] },
  { id: 6, fail: 0.4, n: 'La casa inteligente', sub: 'Parque Industrial', budget: 250, reward: 600, eta: 44, dur: 150, lot: [25, 27], fence: 'muro', style: { wall: 'conc', tint: '#d9dbdc', roof: 'flat', trim: '#15181c', clad: 1 },
    intro: 'Todo se maneja con el celular, y la hacker lo sabe: abre cerraduras y apaga cámaras desde la vereda. Encima hoy se cae internet.', lit: [0, 3],
    rooms: [R('Estar', -9, 0, 9, 6, 'terrazzo'), R('Hall', 0, 0, 3, 6, 'terrazzo'), R('Sala gamer', 3, 0, 6, 6, 'wood'), R('Cocina', -9, -6, 6, 6, 'marble'), R('Servidores', -3, -6, 4, 6, 'tiles'), R('Suite', 1, -6, 8, 6, 'wood')],
    ops: [O('door', 1.5, 6, 'h', 1), O('window', -5, 6, 'h', 3), O('window', 6, 6, 'h', 2.5), O('sliding', -6, -6, 'h', 3), O('window', -1, -6, 'h', 1), O('window', 5, -6, 'h', 2.5), O('window', -9, 3, 'v', 2), O('window', 9, 3, 'v', 2), O('window', 9, -3, 'v', 1.5), O('sky', -4, 3, 'h', 1), O('arch', 0, 3, 'v', 2.5), O('arch', 3, 3, 'v', 1), O('arch', -6, 0, 'h', 2), O('arch', -1, 0, 'h', 1), O('arch', 1, -3, 'v', 1), O('arch', -3, -3, 'v', 1)],
    loot: [L('television_flat', 'Pantalla de 100"', 1100, -8.6, 3, 1.57, 1.4, .4), L('gaming_console', 'Consola prototipo', 700, 8.4, 1, -1.57, 1.4, .6), L('classic_laptop', 'Servidor con tus fotos', 900, -1, -5.2, 0, 1.1, .8), L('horse_statue_01', 'Escultura 3D', 800, 8.4, -5.3, -1, 1.7, .8)],
    furn: [F('sofa_02', -5.2, 3, -1.57, 1.1), F('modern_coffee_table_01', -7, 3, 1.57), F('modern_wooden_cabinet', -8.6, 3, 1.57), F('mid', -4, 5, 2.6), F('modern_wooden_cabinet', 8.5, 1, -1.57, .8), F('metal_office_desk', 4, 4.8, 3.14), F('modern_arm_chair_01', 6, 2.2, 2), F('electric_stove', -8.5, -3, 1.57), F('WoodenTable_01', -5.6, -2.6, 1.57, .85), F('dining_chair_02', -6.7, -2.6, 1.57), F('dining_chair_02', -4.5, -2.6, -1.57), F('metal_office_desk', -1, -5.2, 0, .9), F('GothicBed_01', 5, -3, 1.57), F('drawer_cabinet', 8.4, -5.3, -1.57, .6), F('potted_plant_02', .6, .7), F('outdoor_table_chair_set_01', -7, -9.4, .3)].filter(f => f.m !== 'mid'),
    waves: [['fito', 4], ['grafo', 10], ['tito', 14], ['ruth', 32], ['pocho', 36], ['volta', 40], ['melli', 56], ['pocho', 57], ['delivery', 58], ['grafo', 78], ['ruth', 84], ['tito', 88], ['delivery', 104], ['sombra', 106]], ev: [['internet', 25, 85], ['apagon', 80, 30]] },
  { id: 7, fail: 0.25, n: 'La mansión del Parque', sub: 'Avenida Rivadavia', budget: 0, reward: 750, eta: 50, dur: 165, lot: [31, 33], fence: 'muro', style: { wall: 'stone', tint: '#efe6d6', roof: 'grey', trim: '#2b2118' },
    intro: 'Dos pisos, terraza por todos lados y un ladrón de guante blanco que solo quiere el arte. Cuidá también los techos.', lit: [0, 6, 1],
    rooms: [R('Salón', -12, 0, 10, 8, 'marble'), R('Hall', -2, 0, 4, 8, 'marble'), R('Biblioteca', 2, 0, 10, 8, 'herring'), R('Cocina', -12, -8, 7, 8, 'terrazzo'), R('Galería', -5, -8, 10, 8, 'marble'), R('Suite', 5, -8, 7, 8, 'wood')],
    ops: [O('door', 0, 8, 'h', 1.5), O('window', -8.5, 8, 'h', 2), O('window', -5, 8, 'h', 2), O('window', 5, 8, 'h', 2), O('window', 9, 8, 'h', 2), O('sliding', 0, -8, 'h', 3), O('door', -9, -8, 'h', 1, 'back'), O('window', 8.5, -8, 'h', 2), O('window', -12, 4, 'v', 2), O('window', -12, -4, 'v', 2), O('window', 12, 4, 'v', 2), O('window', 12, -4, 'v', 2), O('sky', 0, 4, 'h', 1.5), O('arch', -2, 4, 'v', 2.5), O('arch', 2, 4, 'v', 2.5), O('arch', 0, 0, 'h', 2.5), O('arch', -8.5, 0, 'h', 2), O('arch', -5, -4, 'v', 1.5), O('arch', 5, -4, 'v', 1.5), O('arch', 8, 0, 'h', 1.5)],
    loot: [L('gothic_statue', 'El Monarca de bronce', 1600, -3.5, -6.5, .8, 1.25, 0), L('marble_bust_01', 'Busto romano', 1400, 3.8, -6.8, -.8, 1.4, 1), L('fancy_picture_frame_01', 'Paisaje flamenco', 1800, -4.85, -1.6, 1.57, 1.1, 1.8), L('vintage_grandfather_clock_01', 'Reloj del virrey', 900, 11.6, 1.6, -1.57, 1.1), L('horse_statue_01', 'Corcel de porcelana', 1000, -11.4, 7.2, .8, 1.8, .9)],
    furn: [F('Sofa_01', -7.4, 2, 0), F('Sofa_01', -7.4, 5.8, 3.14), F('modern_coffee_table_01', -7.4, 3.9, 0), F('modern_arm_chair_01', -10, 3.9, 1.57), F('potted_plant_02', -2.6, 7.3), F('potted_plant_02', 2.6, 7.3), F('metal_office_desk', 7, 4, 1.57), F('modern_arm_chair_01', 5.6, 4, 1.57), F('wooden_bookshelf_worn', 11.6, 6, -1.57), F('wooden_bookshelf_worn', 11.6, 4.8, -1.57), F('wooden_bookshelf_worn', 3, .5, 0), F('wooden_bookshelf_worn', 4.2, .5, 0), F('WoodenTable_01', -8.6, -4, 1.57), F('dining_chair_02', -9.8, -3.4, 1.57), F('dining_chair_02', -9.8, -4.6, 1.57), F('dining_chair_02', -7.4, -3.4, -1.57), F('dining_chair_02', -7.4, -4.6, -1.57), F('electric_stove', -11.5, -1.4, 1.57), F('GothicBed_01', 8.8, -4, -1.57), F('drawer_cabinet', 11.5, -7.2, -1.57), F('planter_box_01', -11.4, 7.2, 0, .6), F('Chandelier_01', -7.4, 3.9, 0, 1, 2.9), F('covered_car', 13, 11, 0), F('outdoor_table_chair_set_01', -8, -12, .3)],
    up: { rooms: [R('Galería alta', -8, -2, 16, 3, 'marble'), R('Cuarto del virrey', -8, -8, 6, 6, 'herring'), R('Escritorio privado', -2, -8, 4, 6, 'wood'), R('Cuarto de huéspedes', 2, -8, 6, 6, 'wood')], ter: [[-12, 1, 24, 7], [-12, -8, 4, 9], [8, -8, 4, 9]],
      ops: [O('sliding', 0, 1, 'h', 3), O('window', 5, 1, 'h', 2), O('door', 8, -.5, 'v', 1), O('window', -8, -5, 'v', 2), O('window', 8, -5, 'v', 2), O('sky', 0, -5, 'h', 1.5), O('arch', -5, -2, 'h', 1.5), O('arch', 0, -2, 'h', 1), O('arch', 5, -2, 'h', 1.5)],
      via: [S(-7, 0, 3.5, 1, 'e'), C(-11.3, 8, 0, 1, -11.25, 7.25), C(11.3, -8, 0, -1, 11.25, -7.25), C(12, 6.75, 1, 0, 11.25, 6.75)],
      loot: [L('treasure_chest', 'Cofre de la familia', 1500, -7.2, -7.3, .6, .8), L('fancy_picture_frame_02', 'Retrato de la suegra', 1300, 7.85, -.9, -1.57, .8, 1.4)],
      furn: [F('GothicBed_01', -5, -5, 1.57), F('GothicBed_01', 4.8, -5, -1.57), F('metal_office_desk', 0, -7.2, 0, .9), F('modern_arm_chair_01', 0, -6.2, 3.14), F('wooden_bookshelf_worn', -1.6, -3.4, 1.57), F('Sofa_01', 4.6, -.6, 0), F('potted_plant_02', 7.4, .4), F('potted_plant_02', -7.4, -1.4), F('outdoor_table_chair_set_01', 5.6, 4.4, .3), F('outdoor_table_chair_set_01', -6, 4.6, 1.2), F('planter_box_01', -11.2, 1.6, 0, .7), F('planter_box_01', 11.2, 1.6, 0, .7)] },
    waves: [['delivery', 4], ['sombra', 8], ['volta', 14], ['grafo', 28], ['tito', 32], ['mono', 33], ['fito', 36], ['sombra', 54], ['melli', 58], ['melli', 59], ['pocho', 60], ['volta', 78], ['delivery', 80], ['sombra', 82], ['ruth', 100], ['tito', 103], ['sombra', 106], ['sombra', 108], ['mono', 120], ['delivery', 122], ['grafo', 124], ['sombra', 126]], ev: [['apagon', 55, 45], ['tormenta', 90, 200]] },
  { id: 8, fail: 0.25, n: 'El museo secreto', sub: 'Ubicación clasificada', budget: 0, reward: 3000, eta: 52, dur: 185, lot: [29, 33], fence: 'muro', style: { wall: 'conc', tint: '#b9bcc0', roof: 'flat', trim: '#0f1114', clad: 1 },
    intro: 'La última noche. El Profesor Ganzúa estudió todas tus casas y sabe qué usás. Apagón, tormenta y la banda completa.', lit: [0, 1],
    rooms: [R('Sala Norte', -11, 1, 9, 7, 'marble'), R('Hall', -2, 1, 4, 7, 'marble'), R('Sala Sur', 2, 1, 9, 7, 'marble'), R('Depósito', -11, -8, 6, 9, 'tiles'), R('Sala Central', -5, -8, 10, 9, 'marble'), R('Oficina', 5, -8, 6, 9, 'herring')],
    ops: [O('door', 0, 8, 'h', 1.5), O('window', -6.5, 8, 'h', 3), O('window', 6.5, 8, 'h', 3), O('door', -8, -8, 'h', 1, 'back'), O('sliding', 0, -8, 'h', 3), O('window', 8, -8, 'h', 2), O('window', -11, 4.5, 'v', 2), O('window', 11, 4.5, 'v', 2), O('window', 11, -4, 'v', 1.5), O('sky', 0, -3, 'h', 1.5), O('sky', 6.5, 4, 'h', 1.5), O('arch', -2, 4.5, 'v', 2.5), O('arch', 2, 4.5, 'v', 2.5), O('arch', 0, 1, 'h', 2.5), O('arch', -5, -3, 'v', 1.5), O('arch', 5, -3, 'v', 1.5)],
    loot: [L('fancy_picture_frame_02', 'La Dama del Mate', 5000, 0, .85, 3.14, 1, 1.6), L('gothic_statue', 'Rey sin corona', 2200, -8, 4.5, .4, 1.5, 0), L('marble_bust_01', 'El Emperador', 2000, 6.5, 4.5, -.4, 1.6, 1), L('horse_statue_01', 'Caballo de Troya (mini)', 1800, -2.8, -5.4, .6, 2, 1), L('treasure_chest', 'Cofre del Paraná', 2600, 2.8, -5.4, -.6, 1, 0)],
    furn: [F('planter_box_01', -10.4, 7.2, 0, .7), F('potted_plant_02', -2.6, 7.3), F('potted_plant_02', 2.6, 7.3), F('metal_office_desk', 8, -4, 0), F('modern_arm_chair_01', 8, -5.2, 0), F('wooden_bookshelf_worn', 10.6, -1.5, -1.57), F('cardboard_box_01', -10, -6.5, .4), F('cardboard_box_01', -9.2, -6.8, 1), F('cardboard_box_01', -10, -5.6, 2), F('cardboard_box_01', -6, -1, 2), F('metal_trash_can', -10.4, -.2)],
    waves: [['grafo', 3], ['volta', 6], ['sombra', 10], ['fito', 24], ['tito', 27], ['tito', 28], ['delivery', 32], ['sombra', 50], ['melli', 53], ['melli', 54], ['pocho', 55], ['grafo', 58], ['ruth', 78], ['sombra', 80], ['volta', 82], ['mono', 84], ['profe', 104], ['sombra', 107], ['fito', 110], ['delivery', 112], ['profe', 128], ['mono', 130], ['sombra', 131], ['volta', 133]], ev: [['tormenta', 20, 200], ['apagon', 62, 40], ['internet', 100, 60]] },
];
for (const L of LEVELS) {
  if (!L.up) continue; const D = L.off = Math.ceil(L.lot[0]) + 8, U = L.up, s = o => ({ ...o, x: o.x + D, up: 1 });
  L.rooms.push(...U.rooms.map(s)); L.ops.push(...U.ops.map(s), ...U.via); L.loot.push(...U.loot.map(s)); L.furn.push(...U.furn.map(s)); L.ter = U.ter;
}
// amoblado de cocina: mesadas junto a la cocina y otra tira en la pared más libre, sin tapar aberturas ni otros muebles
for (const L of LEVELS) for (const s of L.furn.filter(f => f.m === 'electric_stove')) {
  const r = L.rooms.find(r => s.x > r.x && s.x < r.x + r.w && s.z > r.z && s.z < r.z + r.d);
  const walls = [[0, r.z, 0, r.x, r.x + r.w, 1], [1, r.x, 1.5708, r.z, r.z + r.d, 1], [0, r.z + r.d, 3.1416, r.x, r.x + r.w, -1], [1, r.x + r.w, -1.5708, r.z, r.z + r.d, -1]].map(([V, wl, rot, a0, a1, sg]) => { const off = wl + sg * .4, at = p => V ? [off, p] : [p, off]; return { rot, a0, a1, at, ok: (p, h) => { const [x, z] = at(p); return p - h > a0 + .1 && p + h < a1 - .1 && !L.ops.some(o => !['sky', 'pipe'].includes(o.t) && (Math.abs((V ? o.x : o.z) - wl) < .2 && (o.o === 'v') === !!V && Math.abs((V ? o.z : o.x) - p) < o.w / 2 + h + .1 || Math.hypot(o.x - x, o.z - z) < o.w / 2 + h + .1)) && ![...L.furn, ...L.loot].some(f => (f !== s || Math.abs(s.r - rot) > .01) && Math.hypot(f.x - x, f.z - z) < h + (f.k ? .27 : f === s ? .48 : f.m === 'wooden_bookshelf_worn' ? .8 : .34) && !(f.k && Math.abs(f.r - rot) < .01)); } }; });
  const put = (w, m, p) => { const [x, z] = w.at(p); L.furn.push({ ...F(m, x, z, w.rot), k: 1 }); }; const w0 = walls[s.r > 1 ? 1 : 0], me = s.r > 1 ? s.z : s.x; let n = 0, pil = 0, hel = 0;
  for (const g of [1, -1]) for (let p = me + g * .66, k = 0; k < 3 && w0.ok(p, .3); p += g * .6, k++) { put(w0, k === 1 && !pil ? (pil = 1, 'pileta') : n++ % 2 ? 'cajonera' : 'mesada', p); }
  let b = null; for (const w of walls) for (let p = w.a0 + .42; p < w.a1; p += .1) { if (w === w0 && Math.abs(p - me) < 2.6) continue; let k = 0; while (k < 4 && w.ok(p + k * .6, .3)) k++; if (k && (!b || k > b[2])) b = [w, p, k]; }
  if (b) { const [w, p, k] = b, seq = k === 1 ? ['heladera'] : pil ? ['heladera', 'cajonera', 'mesada', 'cajonera'] : ['heladera', 'pileta', 'mesada', 'cajonera']; for (let i = 0; i < k; i++) put(w, seq[i], p + i * .6 - (i ? 0 : .06)); }
}

export const TIPS = [
  ['Con un sensor magnético y el protocolo Luces, la primera abertura que se abra enciende la casa.', 'Guardia barrial'],
  ['Un reflector ayuda a que la cámara reúna pruebas más rápido. Apuntalos al mismo lugar.', 'Comisaría'],
  ['Los gansos trabajan sin enchufe y no aceptan bifes. El perro está negociando.', 'Club de barrio'],
  ['La tormenta puede disparar el detector exterior. Guardá la sirena para cuando veas movimiento.', 'Pronóstico'],
  ['Los vivos cambian de camino cuando ven vigilancia. Un enano espía pasa inadvertido.', 'Vecina de enfrente'],
  ['Si se corta internet, el respaldo 4G necesita energía. Revisá la autonomía de la UPS.', 'La cooperativa'],
  ['La banda se acostumbra a una misma defensa. Combiná varios sustos o mejorá el equipo.', 'Guardia barrial'],
  ['Juntá pruebas antes de que llegue el patrullero. Los arrestos con pruebas pagan más.', 'Comisaría'],
];
