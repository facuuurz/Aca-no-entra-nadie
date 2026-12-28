# Acá no entra nadie

Juego 3D para el navegador. De día blindás una casa con cámaras, sensores, alarmas, UPS y gansos. De noche mirás quién se anima a entrar. Son 8 casas (tres de dos pisos), 62 equipos y 13 ladrones.

## Los ladrones

| Tipo | Qué hacen |
|---|---|
| Burros | Se tropiezan, estornudan, empujan la puerta que dice tire y se sacan selfies |
| Mañosos | Tienen un truco: cortan la luz, pintan cámaras, se disfrazan, trepan |
| Vivos | Buscan tu punto más flojo, no caen en engaños, hackean el WiFi y entran por arriba |

## Correrlo en tu compu

No hay que compilar nada. Necesita un servidor local, porque los módulos no cargan abriendo el archivo directo:

```
python3 -m http.server 8000
```

Después abrí http://localhost:8000

## Controles

| Tecla | Acción |
|---|---|
| Arrastrar, clic derecho, ruedita | Girar, mover y acercar la vista |
| V | Cambiar de piso, o sacar y poner el techo |
| Clic | Colocar o elegir un equipo |
| Q y E | Apuntar o girar el equipo |
| R o Supr | Vender el equipo elegido |
| Z | Deshacer |
| N | Empezar la noche |
| 1, 2, 3, 4 | Sirena, luces, voz y 911 de noche |
| Tab | Ver las cámaras de noche |
| Espacio | Frenar el tiempo de noche |
| Esc o P | Menú con opciones y controles |

## Código

| Archivo | Qué tiene |
|---|---|
| `js/main.js` | Flujo del juego, controles e interfaz |
| `js/sim.js` | Simulación de la noche |
| `js/menu.js` | Lista de controles y opciones por defecto |
| `js/data.js` | Casas, equipos, ladrones y precios |
| `js/world.js`, `js/view.js`, `js/stage.js` | Casa, animación y render |

Las licencias de modelos, texturas y sonidos están en `creditos.txt`.
