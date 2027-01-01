# Animaciones

La vista lee la foto de la simulación (`contratos.md`) y arma cada cuerpo en tres pasos: clip de captura, canales de pose e IK.

| Archivo | Qué hace |
|---|---|
| `tools/clips.mjs` | Convierte los FBX de Microsoft Rocketbox (MIT) en `assets/p/anims.glb` y `js/clips.js` |
| `js/pose.js` | IK de dos huesos, canales suavizados, pies plantados y mezcla de marchas |
| `js/poses.js` | Rasgos de cada ladrón y pose de cada estado |
| `js/actors.js` | `Person`: elige clip, mide la velocidad real y aplica todo |
| `js/animales.js` | Perro y gansos, sin clips |
| `js/elenco.js` | Contacto con puertas, ventanas, caños y objetos, arresto y patrullero |
| `js/caida.js` | Lo que se suelta: gravedad, rebote, rozamiento y apoyo sobre una cara |

## Cómo se mueven

- **Marcha.** Trece caminatas y carreras empiezan cuando apoya el pie izquierdo. Eso permite mezclarlas en fase según la velocidad. La fase avanza por metros recorridos, así que las piernas no se adelantan ni patinan.
- **Pies.** Mientras un pie apoya queda fijo en el mundo. Parado y girando, la persona da pasitos para reacomodarse. En la escalera cada pie busca su escalón.
- **Manos.** Van al picaporte, al marco, al caño, al borde del muro, al objeto o a las muñecas del detenido.
- **Poses propias.** La biblioteca no trae trepar, saltar una ventana, esposar, escoltar, subir al auto, caerse ni cargar peso. Son objetivos de manos, pies, cadera y torso resueltos con IK sobre un clip real.
- **Trepar y bajar.** Sube con intentos que resbalan y uno que llega, pasa la panza por el borde, se descuelga de cara al muro y cae con la gravedad. Aterriza flexionando las rodillas con una mano en el piso. En el caño sube a tirones y baja deslizándose. Los burros y los que huyen a veces caen mal. Mirá la [grabación](videos/trepar.mp4).
- **Arrancar y frenar.** Al salir, el peso se adelanta a los pies. Al frenar una corrida, se sienta hacia atrás y abre los brazos. Son poses, no clips grabados.
- **Personalidad.** `RASGO` define por ladrón la marcha, la carrera, el reposo, la postura, el vaivén y el nervio.
- **Perro.** Caminata de cuatro tiempos, trote en diagonal y galope con vuelo. La cabeza compensa el lomo y sigue lo que percibe. El modelo del ganso no tiene alas móviles: al enojarse despliega unas agregadas.
- **Detalle por distancia.** Lejos anima la mitad de los cuadros. Fuera de cámara, uno de cada seis y sin IK de manos ni pies.

![Arresto completo](capturas/arresto.jpg)
![Perro: caminata, trote, galope y posturas](capturas/perro.jpg)
![Andar de nueve ladrones](capturas/andares.jpg)

## Mediciones

`MIDE=1 node --test tests/anim.test.mjs`, en Node sobre CPU virtual y sin dibujar.

| Medida | Resultado | Límite de la prueba |
|---|---:|---:|
| Patinaje por paso, 6 ladrones de 0,9 a 3,8 m/s | 0 a 2,0 cm | 3 cm |
| Patinaje del perro, 0,6 a 4,2 m/s | 0,1 a 1,1 cm por metro | 4 cm |
| Costo de una persona por cuadro | 0,10 ms | |
| La misma, fuera de cámara | 0,01 ms | 60 % del anterior |
| Costo del perro por cuadro | 0,09 ms | |
| `anims.glb` | 0,83 MB (antes 2,5 MB) | 3,5 MB |

Las pruebas controlan además que los huesos no cambien de largo, que nadie atraviese el piso y que las muñecas esposadas queden juntas, atrás y en manos del policía.

## Límites

- No se usan los clips de arranque y frenada: el arranque sale de la mezcla y de la inclinación por aceleración. Tampoco hay motion matching ni ragdoll: las caídas son poses con gravedad.
- Las tiras se revisaron con render por software. Falta mirar la fluidez en una GPU física.

`tools/banco.html` muestra personajes sueltos en cualquier estado. Se sirve desde la raíz del repositorio.
