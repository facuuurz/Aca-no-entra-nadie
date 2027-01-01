# Balance

Medido el 31/12/2026 con `tools/valor.mjs`, `tools/planes.mjs` y `tools/masiva.mjs`. El jugador automático reacciona cada uno a seis segundos y sabe dónde poner las cosas. **No reemplaza probar con personas.**

## El perro

Se jugaron 32 noches por fila en las casas 1 a 4, con sirena, reflector, cámara y un jugador activo. Las reglas de la policía también cambiaron, así que la comparación justa es contra la fila «Ninguna» de cada columna.

| Defensa agregada | Huían antes | Huyen ahora | Entraban antes | Entran ahora |
|---|---:|---:|---:|---:|
| Ninguna | 27 % | 51 % | 24 % | 35 % |
| Un perro | 57 % | 52 % | 8 % | 23 % |
| Dos perros | 59 % | 56 % | 4 % | 15 % |
| Gansos | 51 % | 60 % | 8 % | 13 % |

Antes, un perro sumaba 30 puntos de huidas. Ahora suma 1, y su aporte es que entren menos porque los demora.

| Qué cambió | Antes | Ahora |
|---|---|---|
| Miedo por segundo, de cerca | 15 | 8 |
| Tope de miedo que puede sumar | 58 | 35 |
| Resistencia | Sin límite | Corre 7, 9 o 12 segundos según el nivel, y descansa 6 |
| Tormenta o sirena exterior | Nada | Mitad de olfato y de miedo, salvo en nivel 3 |
| Máximo por casa | Sin límite | 2 |

Ya cuidaba a un ladrón por vez y se distraía con un bife. Ahora la ficha lo dice.

## Otros equipos

| Equipo | Cambio | Motivo |
|---|---|---|
| Gansos | $95 a $130, máximo 2, menos miedo y menos freno | Eran lo más rendidor por lo que costaban |
| Garita | $560 a $420, detiene antes | Casi no cambiaba la noche |
| Cañón de niebla | $900 a $520 | El aporte no justificaba el precio |
| Dron | $650 a $420 | Igual |
| Puerta blindada | $620 a $380 | Igual: buscaban otra entrada |
| Caja fuerte | $320 a $260 | Protege un solo objeto |
| Holograma | $300 a $220 | Funciona una vez por ladrón |
| Barrera infrarroja | $160 a $110 | Falsas alarmas con tormenta |
| Cerradura inteligente | $160 a $130 | La abren los hackers |
| Trabas, rejas y cerraduras | Después de 4 segundos forzando, ponen nervioso | Solo demoraban |

Los demás equipos quedaron igual. La medición completa, con seis noches por casa, está abajo: con tan pocas noches, una diferencia menor que diez puntos en las casas difíciles puede ser azar.

## La policía

Con el patrullero en la puerta no llega nadie más. Eso solo volvía fácil el final del juego: las cuatro estrategias ganaban siempre la mansión y el museo. Para compensar, el 911 tarda más en volver a estar disponible: de 3 segundos más 3 por dificultad, a 6 más 9. Una falsa alarma suma otros 12, y el patrullero se va a los 5 segundos si no encuentra a nadie.

## Estrategias

Victorias con 110 % de la plata de referencia. Antes: 15 noches por celda. Ahora: 10 noches, con clima y demora variados.

| Casa | Versión | Sensores | Trabas | Guardianes | Mixta |
|---|---|---:|---:|---:|---:|
| La casa inteligente | Antes | 93 % | 93 % | 100 % | 100 % |
| | Ahora | 100 % | 100 % | 100 % | 100 % |
| La mansión del Parque | Antes | 47 % | 13 % | 47 % | 93 % |
| | Ahora | 100 % | 90 % | 60 % | 100 % |
| El museo secreto | Antes | 33 % | 13 % | 7 % | 87 % |
| | Ahora | 90 % | 50 % | 40 % | 100 % |

Las 1.080 noches de `masiva.mjs 10` terminaron, sin ladrones colgados, y las 90 guardias diarias siguientes se pueden ganar.

**Qué falta.** Las primeras seis casas siguen siendo fáciles para el jugador automático. La defensa mixta sigue siendo la más segura en el museo. Las dos cosas hay que mirarlas con personas.

## Medición de los 62 equipos

Cada número es cuántos puntos porcentuales cambia la noche al sumar $360 de ese equipo a una defensa común. Positivo es mejor para el jugador. Entre paréntesis, robo, entradas y detenciones.

```
Base: robo    0 entran   28 detenidos   18 gana  100 | robo   33 entran   70 detenidos   22 gana   72 | robo   76 entr
equipo        precio  fáciles: robo- entran- det+ | medias | difíciles (puntos porcentuales) | valor
garita         $420        —              12  21  20  x1.0    1   1   2  x1.0 | 14.7
aspersor        $60    0  42   3  x4.0    4   5   2  x4.0   -2   1   2  x4.0 | 7.1
concertina     $180    0   0   0  x1.0    6   0  -1  x0.7   15   4  -5  x1.0 | 6.8
cumbia          $70    0  33   6  x4.0    3   0   5  x4.0   -1   3  -1  x4.0 | 6.1
luz             $45    0  28 -17  x3.0    9  13  -5  x3.0    3  -2  -2  x3.0 | 5.8
simulador       $35    0  28 -15  x5.0   10  17  -9  x5.0   -1  -1  -1  x5.0 | 5.4
cam_poe        $110    0  26  -6  x3.0    5  -3  -1  x3.0    5   2  -1  x3.0 | 5.3
senuelo         $45    0   4  -0  x5.0   16  -2   6  x5.0   -3  -7   1  x5.0 | 4.9
altavoz         $90    0  41 -27  x3.0    7  15  -9  x3.0   -0   0  -1  x3.0 | 4.7
cam_falsa       $15    0  27 -14  x3.0    7  12  -7  x3.0    1  -2   1  x3.0 | 4.6
grasa           $35        —              -0   2   3  x2.5    6   2   2  x3.0 | 4.3
niebla         $520        —                   —               5  -1  -1  x1.0 | 4.2
persiana       $190        —               6   1   3  x1.0   -1   5  -2  x1.0 | 3.9
gansos         $130        —               3   4  -1  x2.0    2   4  -1  x2.0 | 3.9
bloquecitos     $20   -0   2   1  x5.0    8   2   3  x5.0    1   0  -0  x5.0 | 3.9
rejas          $110    0  14   2  x2.5    4  -0   3  x3.0   -1   1   2  x3.0 | 3.7
porton         $260   -4  -1  21  x1.0    5   5   4  x1.0    0   0   1  x1.0 | 3.7
traba           $10    0   5   0  x3.3    7  -2   1  x8.7    3  -2  -1  x9.7 | 3.6
puas            $60        —               0  -5   2  x2.5    6   3   3  x3.0 | 3.5
gabinete        $90    0  17   6  x1.0    5  -1  -1  x1.0   -1  -2   1  x1.0 | 3.5
perro          $180   -0  12   3  x2.0    4  11  -2  x2.0   -4   2   1  x2.0 | 3.4
cartel          $10    0  23  -8  x4.0    3   6  -5  x4.0    0   0   0  x4.0 | 3.1
cam_wifi        $60    0  13  -9  x3.0    6   5  -3  x3.0    1  -2   1  x3.0 | 3.0
espinas        $110    0   0   0  x1.0    4   1   0  x1.0    4   1   0  x1.0 | 3.0
pir             $25    0   1  -3  x3.3    3  -1   2  x4.0    3  -0   3  x4.0 | 2.1
barrera        $110        —               3   3   2  x3.0   -0   0  -1  x3.0 | 2.1
sirena_int      $45    0   6  -3  x3.5    5  -4   0  x4.0    0   0   0  x4.0 | 1.7
ups            $120    0   0  -1  x3.0    4   2  -2  x3.0    1  -1   1  x3.0 | 1.2
solar         $1000        —                   —               1  -2   1  x1.0 | 1.2
nvr            $170   -0  11   0  x1.0    0   0   0  x1.0   -0   0  -1  x1.0 | 1.0
gnomo           $45    0  -6  -0  x4.0   -0  -0   1  x4.0    4   6  -3  x4.0 | 1.0
poe            $120   -0  11   0  x1.0    0   1   1  x1.0   -2   1   0  x1.0 | 0.9
generador      $430        —               1   0   0  x1.0    1  -1   1  x1.0 | 0.9
vibracion       $30    0  -2   0  x5.0    2   3   1  x11.3   -0   2  -2  x11.0 | 0.7
cam_timbre      $90   -3  18  -0  x1.5    1  -0  -0  x2.3   -1  -4  -3  x2.0 | 0.4
caja           $260    0   0   0  x1.0   -1  -2   0  x1.0    3  -2   0  x1.0 | 0.4
grava           $45   -0   7  -2  x4.0    1   2  -1  x4.0   -1  -0   0  x4.0 | 0.3
vecinal         $90   -1   6 -14  x1.0    2   5   1  x1.0   -2   5   0  x1.0 | 0.2
central        $150    0   0   0  x0.0    0   0   0  x0.0    0   0   0  x0.0 | 0.0
monitoreo      $200        —               0   0   0  x1.0    0   0   0  x1.0 | 0.0
dron           $420        —                   —               0  -0   0  x1.0 | -0.1
rotura          $35    0   0   0  x3.5    1   0  -1  x4.0   -0  -1  -3  x4.0 | -0.2
g4              $90        —               0   0   0  x1.0   -0   0  -1  x1.0 | -0.3
radar           $85        —              -0   2  -0  x3.0   -1   1  -2  x3.0 | -0.3
microfono       $35    0   0   0  x3.0    1   0   0  x3.0   -3   1   0  x3.0 | -0.4
holograma      $220        —               6   2   0  x1.0   -7   1  -2  x1.0 | -0.5
film            $70    0   8  -9  x3.5    3   2   3  x5.0   -4  -4  -0  x5.0 | -0.5
magnetico       $15    0   0   0  x3.0   -0   1  -2  x10.3   -1  -0  -1  x11.3 | -0.8
multipunto     $180    0  14   8  x1.0   -2  -5   2  x2.0   -5  -4  -3  x1.7 | -0.9
cerco          $420        —               3  -2  -3  x1.0   -6   5   2  x1.0 | -1.0
cam_term       $380        —                   —              -1   1  -2  x1.0 | -1.3
cerrojo         $30    0   5   3  x1.7    1  -4   1  x2.3   -5  -3  -4  x2.0 | -1.5
alfombra        $50        —              -1   2   2  x5.0   -3  -2   1  x5.0 | -1.7
sirena_ext      $80   -5   4  -4  x3.0   -1   1  -1  x3.0    0   0   0  x3.0 | -1.8
aspiradora     $180        —              -0  -8   2  x2.0   -1   1  -1  x2.0 | -1.8
reja_sky        $80        —               1  -1   1  x1.3   -4  -3  -1  x1.7 | -2.0
pir_ext        $120        —               1   0  -1  x3.0   -6   0  -0  x3.0 | -2.6
firewall       $110        —              -1   0   0  x1.0   -4  -2  -0  x1.0 | -3.0
smart          $130        —              -1  -2  -1  x2.0   -5  -4  -3  x1.7 | -5.0
antijam        $130        —                   —              -5  -2   1  x1.0 | -5.1
blindada       $380        —              -7   2  -0  x1.0   -3  -3  -4  x1.0 | -6.2
cam_ptz        $420        —             -11  -8   5  x1.0   -6   3   2  x1.0 | -8.2
```

La central y el monitoreo figuran en cero porque la central ya está en la defensa común. Los que dependen de un corte de luz, de internet o de un hacker rinden solo en las casas donde eso pasa. Antes de estos cambios, los gansos encabezaban la misma tabla con 31 puntos, y el perro sumaba 21. Ahora suman 4 y 3.
