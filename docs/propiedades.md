# Propiedades, muebles y botín

Las casas están en `js/casas.js`. Cada una tiene una función `arma` que ubica los muebles con ayudas de `js/amoblar.js`: `pared('n', x, modelo)` apoya la espalda real del modelo contra la pared del fondo, `sobre(mueble, objeto)` usa la altura medida del estante y `mesa(...)` reparte las sillas mirando al centro. No hay coordenadas a ojo para lo que va contra una pared o arriba de otra cosa.

| Orden | Casa | Muebles | Objetos robables | Valor total |
|---:|---|---:|---:|---:|
| 1 | La casita de Nati | 22 | 6 | $370 |
| 2 | La casa de la abuela | 30 | 8 | $1020 |
| 3 | Casa de Mariano | 39 | 10 | $1250 |
| 4 | El chalet de los cortes | 57 | 12 | $2410 |
| 5 | La quinta de Oro Verde | 45 | 10 | $2470 |
| 6 | Country Los Teros | 64 | 11 | $5250 |
| 7 | La casa inteligente | 45 | 9 | $4700 |
| 8 | La mansión del Parque | 76 | 13 | $12500 |
| 9 | El museo secreto | 31 | 11 | $17480 |

## Qué se encontró y cómo quedó

| Problema | Ejemplo | Solución |
|---|---|---|
| Camas en el medio | Nati, respaldo a 2,4 m de la pared | Respaldo contra la pared, con mesas de luz |
| Muebles a escala de juguete | Cajonera al 60 % | Escala real en todo el mobiliario |
| Mesa de comedor de 47 cm | Cocinas y comedores | Mesas nuevas de 75 cm |
| Cuadros sobre una abertura | Paisaje al óleo sobre la ventana de la quinta | Pared libre más cercana |
| Objeto en el aire | La Dama del Mate flotaba en el paso del museo | Pared de la sala central, con soga |
| Caída de claraboya sobre muebles | Busto del museo | Zona de caída libre |
| Baño vacío | Chalet, planta alta | Ducha, inodoro, bidet, lavamanos y azulejos |

Se quitaron las guirnaldas de luces de todas las fachadas junto con sus cables y sus buffers. Siguen los faroles, los canteros y las banderas.

## Auditoría automática

`node tools/auditar.mjs [id]` revisa cada casa con las mismas huellas que usa la simulación. También corre como prueba en `tests/casas.test.mjs`.

- Solapes, muebles metidos en paredes o fuera del cuarto.
- Apoyo real: piso, un estante medido, una pared o el techo.
- Espalda contra la pared y respaldos que no tapen ventanas. Televisor con asiento enfrente.
- Puertas con lugar para abrir. Aberturas, claraboyas, caños y escaleras sin obstrucción.
- Recorrido a pie con radio de 0,24 m desde la puerta principal hasta todos los cuartos, y todo objeto a 0,9 m o menos de un lugar alcanzable.

Permite a propósito una silla metida hasta 22 cm bajo su mesa y las alfombras debajo de los muebles. No mide si una casa es linda: eso se revisó mirando las capturas.

## Botín

`js/botin.js` define peso, tamaño, segundos para levantarlo, manos, ruido, visibilidad y rareza de cada modelo. Los objetos nuevos se agregan al final de la lista (`mas`) porque los guardados apuntan por índice.

Los 61 modelos nuevos de `js/objetos3d.js` se generan por código, sin archivos externos ni marcas. Si cambiás uno, corré `python3 tools/medir_objetos.py` para actualizar sus medidas en `js/propios.js`.

## Capturas cenitales

| | |
|---|---|
| ![Nati](capturas/casas/nati.jpg) | ![Abuela](capturas/casas/abuela.jpg) |
| ![Chalet](capturas/casas/chalet.jpg) | ![Chalet, planta alta](capturas/casas/chalet-alta.jpg) |
| ![Quinta](capturas/casas/quinta.jpg) | ![Casa inteligente](capturas/casas/inteligente.jpg) |
| ![Country](capturas/casas/country.jpg) | ![Country, planta alta](capturas/casas/country-alta.jpg) |
| ![Mansión](capturas/casas/mansion.jpg) | ![Mansión, planta alta](capturas/casas/mansion-alta.jpg) |
| ![Museo](capturas/casas/museo.jpg) | ![Mariano](capturas/casas/mariano-cenital.jpg) |
