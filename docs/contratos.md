# Contratos entre sistemas

Reglas compartidas por la simulación, la escena y la interfaz. Los nombres de estados son parte del formato: si cambian, cambian acá primero.

## Datos

- `LEVELS[id-1]` conserva su `id`. `pos` ordena la campaña y `dif` escala la dificultad. Las aberturas y objetos existentes no cambian de índice. Los objetos nuevos se agregan al final (`mas`, `up.mas`), después de sumar la planta alta, porque los guardados apuntan por índice.
- `js/muebles.js` da la huella de cada mueble (`huella`, `solido`, `solape`, `empuje`). Lo que choca en la simulación es lo mismo que se audita.
- Cada objeto robable lleva `peso` (kg), `tam` (1 chico, 2 mediano, 3 grande), `t` (segundos para levantarlo), `manos` (1 o 2), `ruido` (0 a 1), `vis` (0 a 1), `rar` (1 a 3). Salen de `js/botin.js` y se pueden pisar por objeto.
- Mejoras por equipo en `js/mejoras.js`: `lv`, `paid`, `hist`, `st`. `save.lic[t]` guarda lo que pagaron las partidas viejas.

## Policía y llegadas

Con el patrullero en `aca` o `seva` no aparece ningún ladrón. `sim.pausa` acumula esa espera y `sim.reloj(t)` da la hora de la noche sin contarla. Las olas, el comienzo de los eventos y el amanecer usan `reloj()`. Después de una visita, entre una llegada y la siguiente pasan como mínimo cuatro segundos, o lo que tenían de distancia si era menos.

## Foto de la simulación (`js/foto.js`)

`foto(sim)` copia el estado y `mezcla(a, b, k)` interpola dos fotos. La vista nunca lee `Sim`.

Ladrón `th[i]`: `id, x, z, y, sx, up, r, st, an, v` (m/s reales), `w` (giro rad/s), `ac` (aceleración m/s²), `fear, known, seen, visto` (el jugador lo está viendo), `say, flee, carry[], carga` (0 nada, 1 una mano, 2 dos manos), `prog` (0 a 1), `act` (acción en curso o ''), `lk` ([x, z] adonde mira, o null), `alt` (altura de lo que manipula), `op` (abertura que toca, o -1), `fall, stun, ar, end, inside, pk, glit, ev, n`.

`an` de ladrón: `quieto camina sigilo corre observa miraCam esconde fuerza palanca abre trepa baja salta roba suelta susto tropieza cae levanta rinde esposado escoltado subeAuto hackea corta selfie estornuda baila atado cruza descuelga vuela desliza aterriza`.

Trepar un cerco tiene cuatro tramos en `th.tr`: `s` subir, `c` pasar por arriba, `b` descolgarse y `v` caer. Solo `s` crece con las defensas. `v` sale de la altura y la gravedad.

`ar` (arresto) es null o `{ ph, k, c }`. Fases: `rinde` (manos arriba), `rodillas` (espera), `esposa`, `escolta`, `sube`, `auto` (ya no se dibuja). `k` es el avance 0 a 1 de la fase y `c` el índice del policía, -1 si es El Rubén.

Policía `police`: `st` (`viene`, `aca`, `seva`), `eta, t, car:{x, z, k}`, `cops[]` con `x, z, y, sx, up, r, v, w, an, th, vis`. `an` de policía: `bajaAuto quieto camina corre alto esposa escolta subeAuto abre trepa`.

Geometría del arresto: al esposar, el policía está a 0,52 m detrás del detenido y con su misma orientación. Al escoltar va 0,5 m atrás y 0,2 m a la derecha. El auto está en `(car.x, car.z)` con la trompa hacia -x. La puerta trasera del lado de la casa queda en `(car.x + 0.55, car.z - 0.95)`.

Guardianes `mobs[i]`: `t, x, z, y, r, v, w, an, est, lk, th, k`. `est` del perro y los gansos: `descansa patrulla investiga sospecha alerta persigue intercepta vuelve come`. `an`: `duerme sentado quieto olfatea camina trote corre alerta ladra ataca come aletea`.
