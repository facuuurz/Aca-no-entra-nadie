# Sonido

Los sonidos de `assets/s` son CC0. El resto se sintetiza con Web Audio, sin archivos ni librerías.

## Efectos propios (`js/audio.js`)

| Llamada | Cuándo suena |
|---|---|
| `A.esposas(p)` | Al cerrar las esposas |
| `A.puerta(p)` | Al subir al detenido, y dos veces cuando llega el patrullero |
| `A.radio(p)` | Cuando llega la policía. Son sílabas inventadas: no se entiende nada a propósito |
| `A.corrida(p)` | Cuando un ladrón sale corriendo |
| `A.paso()` | Paso cumplido del tutorial |
| `A.pista()` | Error suave del tutorial |

`p` va de -1 (izquierda) a 1 (derecha). `A.suceso(aviso, p)` elige el sonido de cada aviso de la noche.

## Música (`js/musica.js`)

`A.drone(v)` recibe el peligro de 0 a 1. Hay cuatro capas en la menor que se van sumando.

| Peligro | Qué pasa | Qué suena |
|---:|---|---|
| 0 | No hay nadie | Un colchón muy bajo |
| 0,15 a 0,45 | Alguien ronda | Fondo grave y notas sueltas |
| 0,8 | Alguien adentro | Bajo en corcheas y un roce de medio tono |
| 1 | Está robando | Melodía corta y golpecitos agudos |

Va por el canal de música, así que respeta su volumen y «Silenciar». Si nadie la llama por un rato (menú, resultados, armado), se apaga sola.

## Medición

Con `OfflineAudioContext` en Chrome, sin el volumen general de 0,8. El tope sin saturar es 1.

| Sonido | Pico | RMS |
|---|---:|---:|
| Música en calma | 0,06 | -33,8 dB |
| Música con un robo | 0,14 | -30,9 dB |
| Esposas | 0,15 | -33,4 dB |
| Puerta del patrullero | 0,37 | -22,8 dB |
| Radio | 0,20 | -37,2 dB |
| Corrida | 0,16 | -36,4 dB |
| Paso cumplido | 0,09 | -33,7 dB |
| Pista | 0,08 | -33,3 dB |

Falta escucharlo en parlantes y auriculares reales.
