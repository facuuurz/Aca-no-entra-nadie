# Físicas y movimiento

## Qué pasaba

Los ladrones iban del centro de una celda de 50 cm al centro de la siguiente, a velocidad constante. Arrancaban y frenaban en un solo paso, giraban sin inercia y pasaban por adentro de sillones y camas, porque cada mueble bloqueaba una sola celda. La escena dibujaba el último paso de 50 ms sin interpolar. Eso daba el andar robótico.

## Qué hay ahora

| Pieza | Archivo | Qué hace |
|---|---|---|
| Cuerpo | `js/cuerpo.js` | Aceleración, frenado, velocidad angular con inercia, choque de círculo contra paredes y muebles |
| Gente | `js/gente.js` | Cuerpos sólidos entre personajes, filas, turnos para trepar y rodeos |
| Plano | `js/rejilla.js` | Paredes, aberturas, cerco con entrada y murete, huella real de cada mueble y rutas |
| Huellas | `js/huellas.js`, `js/muebles.js` | Medidas sacadas de los modelos 3D con `tools/huellas.mjs` |
| Foto | `js/foto.js` | Interpola entre dos pasos de la simulación al ritmo de la pantalla |

El recorrido sigue saliendo de la búsqueda de rutas por celdas, pero el cuerpo apunta al tramo más lejano que ve libre, baja la velocidad antes de una esquina y frena según la distancia que le queda. Dos personas de frente se corren cada una hacia su derecha. El que lleva un televisor acelera menos, gira más lento y no puede subir por un caño.

Las ventanas, el murete, el cerco, los caños, la escalera y el techo son acciones con duración propia. Entrar por la claraboya era un arco por el aire. Ahora hay que trepar la pared, caminar por las tejas, forzar y dejarse caer con gravedad de 9,81 m/s².

La simulación conserva el paso fijo de 50 ms, no depende de los cuadros por segundo y repite el mismo resultado con la misma semilla.

## Rapier contra el sistema propio

Se midió la misma escena en Node 22: la mansión (casa 7), 26 cuerpos durante 3.000 pasos, con las mismas paredes y muebles. Rapier corrió con su controlador de personajes, escalón automático y ajuste al piso.

| | Propio | Rapier 0.21 (compat) |
|---|---:|---:|
| Mediana por paso | 0,033 ms | 3,83 ms |
| Peor paso | 1,5 ms | 17,5 ms |
| Repite el resultado | sí | sí |
| Descarga comprimida | menos de 4 kB | 1,65 MB |
| Arranque | ninguno | 83 ms |

Las 842 cajas de pared se cargaron sin fusionar. Unirlas le mejoraría el tiempo a Rapier, pero no cambia la descarga ni la necesidad de esperar WebAssembly antes de poder correr las pruebas.

**Decisión:** no se incorpora. Acá los personajes son cápsulas sobre pisos planos, no pilas de cuerpos rígidos. Rapier conviene si más adelante se suman muñecos de trapo completos o muebles que se empujan. Para repetir la medición alcanza con `node tools/banco-fisico.mjs` después de instalar el paquete fuera del repositorio.

## Qué se prueba

`tests/fisica.test.mjs` recorre noches completas en todas las casas y exige:

- ningún salto mayor a 30 cm por paso en ladrones ni a 42 cm en policías,
- ningún cuerpo dentro de un mueble o del otro lado de una pared,
- menos de 5 roces cada 10.000 situaciones de cercanía entre dos personajes cualesquiera (`tests/gente.test.mjs`),
- caída del caño con el tiempo que da la gravedad,
- aceleración y giro acotados.

Cuando algo queda trabado más de dos segundos, el personaje pasa rozando el mueble y se cuenta en `stat.atascos`. Las paredes no se ignoran nunca.

## Nadie atraviesa a nadie

Cada ladrón, policía, detenido, perro, ganso, aspiradora y Rubén es un cuerpo sólido con ancho y altura. El que está tirado en el piso ocupa su largo.

- Después de mover a todos, `separar` corrige los cuerpos que se pisan. Cede primero el más liviano. Si está contra una pared, cede el otro.
- El que trepa, salta o usa la escalera sigue un recorrido fijo y los demás se corren. Un segundo antes de caer ya tiene reservado el lugar.
- Cercos, ventanas y caños se cruzan de a uno. Si hay fila en el cerco, el ladrón busca otro tramo libre al costado. En la escalera pueden ir varios en el mismo sentido, sin pisar al de adelante.
- Los caminos rodean a los arrodillados, a los tirados y a la garita.
- Si dos no entran por el mismo hueco, pasa primero el que huye o lleva algo.
- El policía que esposa o lleva a un detenido va pegado a él, pero no adentro.

Antes, el que quedaba trabado dejaba de chocar con la gente durante 1,2 segundos. Eso ya no existe.

Medido en 108 noches, con el mismo programa y mirando solo la distancia entre centros: 7,4 % de las situaciones de cercanía tenían cuerpos encimados y ahora 0,14 %. Ese resto incluye casos correctos, como un ganso debajo de alguien que ya está arriba del muro. Con la forma y la altura real de cada cuerpo queda por debajo del 0,01 %: roces de uno o dos pasos al caer de un salto.

Hacer fila les cuesta tiempo a los ladrones. Para que las últimas tres casas no quedaran más fáciles, su coraje sube 8 % por nivel de dificultad en lugar de 5 %. En 972 noches, el resultado quedó a pocos puntos del anterior.

## Obstáculos bajos

El murete del frente se pasa de un salto. Lo hacen los ladrones, los policías, el perro y Rubén, sin frenar y en medio segundo. El perro y Rubén siguen hasta la vereda al que ya venían corriendo. Un policía que lleva a un detenido rodea el murete y sale por la entrada. Con portón instalado, el frente es alto y no se salta. Al bajar a la calle, los pies acompañan el escalón del cordón.

![Policía y perro saltando el murete](capturas/salto-murete.jpg)
