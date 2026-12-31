# Mejoras por equipo

Cada equipo instalado tiene número, nivel, inversión e historial. Mejorar una cámara no cambia las demás. Las reglas están en `js/mejoras.js` y todas las compras pasan por `mejorar`, que cobra todo o nada.

## Cómo se compra

- **Desde la casa**: tocás un equipo y la ficha compara antes y después. Podés mejorar ese, todos los del modelo o elegir cuáles.
- **Desde el taller** (tecla T): elegís un modelo y aparecen todos los que lo admiten, agrupados por habitación. Se resaltan en la casa y la mira lleva la cámara hasta cada uno.

Para elegir varios: Ctrl y clic, Shift y clic en otro igual para sumar los del medio, Shift y arrastrar para un recuadro, casilla de habitación o de la lista. Más de tres equipos pide confirmación con el total. Si no alcanza la plata, dice cuánto falta y no cobra nada.

## Reglas de plata

- Quitar un equipo o mudarse devuelve lo pagado por el equipo y por sus mejoras.
- Deshacer y rehacer alcanza a comprar, quitar, mover, apuntar y mejorar, hasta que empieza la noche.
- La central, la UPS o el cerco trabajan para toda la casa y se mejoran como un equipo más.
- La banda aprende un modelo. Cada nivel de un equipo compensa un 25 % de lo aprendido, solo en ese equipo.

## Partidas anteriores

Las mejoras viejas eran del modelo. Al abrir la partida pasan a ser una licencia: los equipos puestos y los que compres de ese modelo nacen en el nivel que ya habías pagado. Venderlos devuelve el precio del equipo, no una mejora que se pagó una sola vez.

## Caso de aceptación

`treinta` en `tests/browser.py` instala treinta cámaras, elige dos en el taller, paga $180, intenta una tercera sin plata, recarga la página y comprueba que solo esas dos siguen en nivel 2.

![Taller](capturas/ui-taller.jpg)
