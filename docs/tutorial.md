# Tutorial

La casa 1 enseña a jugar haciendo. Son quince pasos y cada uno avanza cuando el juego comprueba la acción. Solo la bienvenida y el cierre tienen un botón para seguir.

![Colocar una cámara](capturas/tutorial-camara.jpg)
![Llamar al 911](capturas/tutorial-911.jpg)
![En el celular](capturas/tutorial-celular.jpg)

## Cómo funciona

| Archivo | Qué hace |
|---|---|
| `js/pasos.js` | Los quince pasos: texto, tareas, condición de cada una, teclas, gestos y pista |
| `js/guia.js` | Panel, resaltado, mano animada, avance, retroceso, guardado y cierre |
| `js/guiada.js` | La noche guiada. Reglas puras, con pruebas en Node |

- **Partida aparte.** Mientras `G.tutor` existe, `persist()` no escribe. La campaña no se toca.
- **Permisos.** `deja(acción)` se consulta antes de comprar, mejorar, empezar la noche, usar un comando o abrir la cámara. Si no corresponde, explica por qué y qué toca ahora.
- **Sin trabas.** Si se vende la cámara o el sensor, vuelve a ese paso y después sigue donde estaba. Si falta plata, Nati gira la diferencia.
- **Pistas.** Aparecen a los ocho segundos sin avanzar.
- **Recarga.** El paso, los equipos y la plata quedan en `acanoentranadie1t`. De noche se vuelve al paso de empezar la noche.
- **Controles.** Las teclas salen de `OP.keys`. En pantallas táctiles se muestran gestos.

## La noche guiada

`SimGuiada` usa la simulación normal con cuatro cambios. Cacho sale siempre del mismo lado, entra por la puerta del frente, no escapa antes del arresto y tarda más en forzar que el patrullero en llegar. El tiempo se frena mientras hay una instrucción.

## Plata

La práctica arranca con los $260 de la casa 1 y usa los precios reales. Al terminar, la campaña recibe esos $260 más $215. Es lo mínimo que dejó la casa 1 en 32 noches con el jugador automático. Los equipos de práctica no pasan a la campaña. Se gana una estrella, y las otras dos se consiguen al repetir la casa sin ayuda.

## Quién lo ve

Los jugadores nuevos, al tocar «Jugar». Quien ya tiene avance entra directo. Se puede repetir desde el menú.

## Aviso de entradas sin cubrir

`flojas: 1` en `js/casas.js` marca la casa donde el repaso dice qué quedó sin cubrir. Solo la tiene la de Nati. El repaso lo aclara, y la primera vez que se entra a otra casa un cartel señala Cobertura, Puntos ciegos y Accesos.
