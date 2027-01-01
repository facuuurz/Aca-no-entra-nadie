# Interfaz

La casa ocupa la pantalla. Los paneles entran por los bordes y se pueden cerrar.

| Zona | De día | De noche |
|---|---|---|
| Arriba a la izquierda | Casa, plata y consumo | Casa y estado de la luz |
| Arriba al centro | Consejos | Hora y ladrones que quedan |
| Arriba a la derecha | Pisos, capas y menú | Pisos, menú y señal de la cámara |
| Izquierda | Informe desplegable | Registro de la noche |
| Derecha | Ficha del equipo o taller de mejoras | Cámara |
| Abajo | Catálogo plegable | Sirena, luces, voz y 911 |
| Abajo a la derecha | Botón «Que venga la noche» | Velocidad, seguir y cámaras |

![Armado](capturas/ui-plan.jpg)
![Catálogo plegado](capturas/ui-plegado.jpg)

## Barra de miedo: por qué desaparecía

Había tres causas en `main.js`:

1. Una sola barra dibujaba `h.prog ? h.prog : h.fear`. Mientras forzaban una ventana, el miedo dejaba de verse.
2. La barra se ocultaba si el ladrón huía o estaba detenido.
3. El cartel completo dependía de `h.seen > 0`, que baja a cero al segundo de salir de cámara.

`js/etiquetas.js` separa las reglas del dibujo. Miedo y acción son dos barras independientes. El cartel sigue mientras el ladrón está a la vista. Si se lo pierde, queda atenuado cinco segundos en el último lugar visto, con los datos de ese momento. Quien no fue descubierto no aparece nunca, y tampoco mueve la cámara automática. Cada estado cambia de cara, color y trama. `acomodar` evita que dos carteles se pisen o tapen los comandos.

![Miedo y acción](capturas/ui-noche.jpg)

## Capas para planificar

`js/cobertura.js` calcula sobre la misma grilla que usa la noche:

- **Cobertura**: qué ve cada equipo según su nivel.
- **Puntos ciegos**: celdas de la casa y del terreno que ninguna cámara ni sensor mira.
- **Accesos**: cada entrada se marca como regalada, a medias o bien, según si alguien avisa y si tardan 9 segundos o más en abrirla.

El repaso previo muestra plata, cámaras, sensores, consumo y autonomía en todas las casas. Las entradas sin cubrir se avisan solo en la casa 1. Nunca impide empezar. Se desactiva desde el mismo cuadro o desde el menú.

## Fichas

La ficha muestra siempre para qué sirve el equipo, su ventaja, su debilidad, contra quién rinde y con qué se combina, antes y después de comprarlo. `js/relaciones.js` también detecta lo que le falta para funcionar, como una central sin sensores. Los 16 equipos de toda la casa se instalan con un botón y no al primer toque. Lo que una casa no puede usar va al final del catálogo con el motivo.

![Ficha de la central](capturas/ui-ficha.jpg)

## Accesibilidad

Letra de 90 % a 130 %, más contraste, paleta azul y naranja, movimiento reducido, diecinueve teclas reasignables, foco visible y atrapado en los cuadros. Las teclas nuevas nunca pisan una que el jugador ya había cambiado.

## Módulos

| Archivo | Qué hace |
|---|---|
| `main.js` | Carga, cambio de pantallas, puntero, teclado y bucle |
| `comun.js` | Estado compartido, avisos y cuadros de confirmación |
| `planificar.js`, `cobertura.js` | Colocar, mover, elegir, deshacer y capas |
| `catalogo.js`, `busqueda.js`, `miniaturas.js` | Catálogo, filtros y fotos de equipos |
| `taller.js`, `fichas.js` | Ficha, comparación y mejoras |
| `noche.js`, `etiquetas.js` | Noche interpolada, avisos y carteles |
| `resultados.js`, `parte.js` | Análisis, repetición y clip |
| `titulo.js`, `menu.js` | Inicio, menú y hoja de controles (tecla H) |
| `guia.js`, `pasos.js`, `guiada.js` | [Tutorial](tutorial.md) |
| `album.js`, `libre.js` | [Álbum](album.md) y [práctica](modo-libre.md) |

## Pruebas

`tests/ui.test.mjs` cubre las reglas puras. `tests/browser.py` usa puntero y teclado: selección con Ctrl y recuadro, mover arrastrando, deshacer, plegar, treinta cámaras, carteles, noche completa y guardia diaria. Se revisaron capturas en 1280 × 720, 1366 × 768, 1920 × 1080, 2560 × 1440, 820 × 1180, 390 × 844 y 844 × 390, con SwiftShader. Falta probar con personas, pantallas táctiles físicas, Firefox y Safari.
