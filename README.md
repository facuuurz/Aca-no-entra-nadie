# Acá no entra nadie

Juego 3D para el navegador. De día blindás una casa con cámaras, sensores, alarmas, UPS y gansos. De noche te escondés adentro o te vas de vacaciones y mirás por las cámaras. Son 8 casas, 58 equipos y 10 ladrones.

## Correrlo en tu compu

No hay que compilar nada. Necesita un servidor local, porque los módulos no cargan abriendo el archivo directo:

```
python3 -m http.server 8000
```

Después abrí http://localhost:8000

## Controles

| Tecla | Acción |
|---|---|
| WASD, mouse, Shift | Caminar, mirar, correr |
| Tab | Catálogo de día, cámaras de noche |
| 1 a 9, ruedita | Equipar |
| Clic | Colocar de día, usar lo que tenés en la mano de noche |
| Q y E | Girar el equipo antes de colocarlo |
| X | Guardar lo que tenés en la mano |
| F | Agarrar un equipo de día, linterna de noche |
| Z | Deshacer de día, sirena de noche |
| V | Cambiar de vista |
| N | Empezar la noche |
| C | Agacharse de noche |
| E mantenido | Reparar, atar o usar el armario de noche |
| R, T, G | Luces, voz y 911 de noche |
| Esc o P | Menú con opciones y controles |

## Código

| Archivo | Qué tiene |
|---|---|
| `js/main.js` | Flujo del juego, controles e interfaz |
| `js/sim.js` | Simulación de la noche |
| `js/oculto.js` | Modo Escondido |
| `js/menu.js` | Lista de controles y opciones por defecto |
| `js/data.js` | Casas, equipos, ladrones y precios |
| `js/world.js`, `js/view.js`, `js/stage.js` | Casa, animación y render |

Las licencias de modelos, texturas y sonidos están en `creditos.txt`.
