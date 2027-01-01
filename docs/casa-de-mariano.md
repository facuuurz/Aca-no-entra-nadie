# Casa de Mariano

**El archivo `casa mariano.webp` no llegó con el pedido.** La casa se armó con la descripción escrita de la sección 18. La distribución sigue ese texto. Las medidas son supuestas y falta compararlas con el plano.

![Vista cenital](capturas/casas/mariano-cenital.jpg)

## Cómo corregir medidas

Todo sale de `PLANO_MARIANO`, al principio de `js/casas.js`. Los muebles se acomodan solos y `node tools/auditar.mjs 9` avisa si algo dejó de entrar. Usar múltiplos de 0,5 m.

| Campo | Valor | Qué es |
|---|---:|---|
| `ancho` | 8 | Frente de la casa |
| `altoArriba` | 4,5 | Fondo de habitación y baño |
| `altoAbajo` | 4,5 | Fondo de comedor y cocina |
| `anchoHabitacion` | 5 | El baño ocupa el resto |
| `puerta` | -3 | Puerta principal, abajo a la izquierda |
| `ventanaAbajo`, `ventanaArriba` | 1 y -1 | Centro de cada ventana |
| `pasoHabitacion`, `pasoBano` | -0,5 y 2 | Puertas interiores |

## Lo pedido y lo hecho

| Ambiente | Elementos |
|---|---|
| Habitación | Cama horizontal contra la pared superior izquierda, cama vertical junto a la divisoria del baño, ventana superior, escritorio a la izquierda con gabinete, monitor, teclado, mouse y silla, armario, cajas, puerta al comedor |
| Baño | Ducha arriba. Bidet, inodoro, lavamanos y espejo sobre el lateral derecho. Azulejos en las paredes, puerta al comedor |
| Comedor y cocina | Mesa central, cuatro sillas, banco del lado inferior, ventilador, estantería a la izquierda, heladera, cocina, mesada, pileta, batea y lavarropas a la derecha, tacho rojo, ventana inferior |
| Exterior | Vereda, medianeras, medidor, patio con tender, reposera y bicicleta, garrafa al costado |

Supuestos propios: dos sillas arriba y una en cada punta de la mesa, y el orden de los artefactos sobre la pared derecha.

## Juego

Va tercera en la campaña, entre la abuela y el chalet, con `id` 9 para no romper guardados. Dificultad 2,5, equipos hasta el nivel 3, $150 de presupuesto y $320 de premio. Seis visitas y un corte de internet a mitad de la noche. Hay diez objetos por $1250. El balance se valida con la simulación nueva.

| | |
|---|---|
| ![Pieza](capturas/casas/mariano-pieza.jpg) | ![Baño](capturas/casas/mariano-bano.jpg) |

![Comedor](capturas/casas/mariano-comedor.jpg)
