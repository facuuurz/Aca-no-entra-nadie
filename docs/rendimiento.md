# Rendimiento

Medido con `tools/medir.py` en Chrome 159, dibujo por software (SwiftShader), 2 núcleos, sin placa de video, 1280 × 720. **Ningún número de acá dice cuántos cuadros por segundo da una placa real.** Los conteos (triángulos, llamadas, bytes, texturas) valen en cualquier equipo. Los milisegundos solo sirven para comparar, y varían bastante de una corrida a otra.

«Antes» es el commit `0add560`. Las dos versiones usan la misma semilla, el mismo segundo de la noche y la misma cámara. La mansión es la casa id 7; el id 8 es el museo.

## Dibujo por cuadro

| Escena, calidad baja | Triángulos antes | Ahora | Llamadas antes | Ahora |
|---|---:|---:|---:|---:|
| Mansión de noche, 11 ladrones en escena | 1.238.894 | 579.920 | 983 | 520 |
| Museo de noche, 12 ladrones en escena | 817.890 | 413.346 | 621 | 331 |
| Casita de Nati de noche | 512.212 | 257.058 | 514 | 296 |
| Mansión, armado | 643.248 | 419.744 | 448 | 324 |
| Casita de Nati, armado | 342.824 | 238.840 | 325 | 269 |

En calidad media, la mansión de noche pasó de 1.318.769 a 697.859 triángulos y de 1.004 a 541 llamadas.

| Mansión de noche, calidad baja | Antes | Ahora |
|---|---:|---:|
| Sombras: triángulos | 250.862 | 6.070 |
| Sombras: llamadas | 308 | 9 |
| Muebles: triángulos | 536.606 | 240.396 |
| Ladrones, sin sombra: triángulos | 118.792 | 62.640 |
| Código por cuadro, promedio de dos corridas | 0,74 ms | 0,78 ms |
| Armado de comandos, mediana de cada corrida | 23,4 y 23,0 ms | 16,5 y 23,3 ms |

Las dos últimas filas no muestran una mejora: la diferencia es menor que la variación entre corridas.

**Las sombras de la tabla son las de un cuadro sin cambios en la casa.** Mientras se abre una puerta o desaparece un objeto, la capa quieta se rehace y ese cuadro cuesta más. En 15 segundos de noche en la mansión, avanzando de a 0,1 s, se rehízo 38 veces en 150 cuadros.

### Qué se hizo

- **Niveles de detalle** (`tools/niveles.mjs`, `js/detalle.js`). Cada modelo trae hasta tres listas de triángulos más livianas sobre los mismos vértices. Se usa la más liviana cuyo error calculado ocupa menos de medio píxel. Las hojas de árboles y arbustos no se simplifican.
- **Sombras en dos capas** (`js/sombras.js`). La sombra de lo quieto se guarda y se copia; encima se dibujan los cuerpos, con una malla liviana por personaje.
- **Un esqueleto por persona** en lugar de uno por malla, y recorte de los personajes fuera de cámara.
- **Menos llamadas.** Marcos, caños, postes y cables se unen por material. Árboles y arbustos van en lotes.
- **Cajas redondeadas con índice:** 216 vértices en lugar de 900.

Cambio visible: los muebles de la terraza ahora también hacen sombra de noche.

## Descarga

En KB, con gzip estimado para HTML, CSS y JavaScript.

| Tramo | Antes | Ahora, media | Ahora, baja |
|---|---:|---:|---:|
| Hasta el título, sin comprimir | 10.944 | 10.447 | 7.887 |
| Hasta el título, con gzip | 8.471 | 7.957 | 5.571 |
| Empezar la casa 1 | 0 | 0 | 0 |
| Primera noche de la casa 1 | 1.518 | 1.468 | 1.468 |

Antes, la calidad baja bajaba lo mismo que las demás.

Al pasar por las otras casas en orden, cada una baja solo lo que falta. Medido antes de sumar las texturas de 512 y de compartir las del árbol:

| Casa (id) | 2 | 9 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Entrar, antes | 1.796 | 88 | 1.271 | 465 | 514 | 0 | 270 | 0 |
| Entrar, después | 1.677 | 91 | 1.142 | 490 | 725 | 0 | 283 | 0 |
| Su noche, antes | 538 | 516 | 0 | 316 | 1.019 | 455 | 0 | 183 |
| Su noche, después | 556 | 427 | 0 | 324 | 1.049 | 414 | 0 | 192 |

La casa 5 baja más porque antes parte de sus texturas ya se había bajado de más en la primera casa. El recorrido completo pasó de 19,43 a 19,00 MB.

- Los materiales se crean cuando la casa los pide, y N8AO (292 KB) se baja solo si la calidad lo usa.
- `tools/encoger.mjs` ajusta las texturas de siete modelos y saca las repetidas del arbusto: 1.079 KB menos.
- `tools/modulos.mjs` escribe los 76 `modulepreload` de `index.html`. No se midió cuánto tiempo ahorran con una red real.
- `assets/` pesa 19,6 MB en disco (antes 19,1): suma los niveles de detalle y las versiones de 512.

**Descartado:**

| Opción | Motivo |
|---|---|
| Recomprimir pisos y paredes en WebP | A calidad 80 pasan de 4.772 a 4.665 KB |
| AVIF | Con el mismo error medido (PSNR), pesa entre 1 % y 5 % más que WebP en las tres texturas comparables |
| KTX2 | No se midió. Reduciría memoria de video, pero suma un transcodificador |
| Minificar | three r186 no publica versión minificada y haría falta otra herramienta para armar el ZIP. three pesa 417 KB con gzip |

## Memoria

Dos vueltas por las nueve casas, con armado y comienzo de la noche: `tools/medir.py memoria`.

| Segunda vuelta | Texturas antes | Ahora | Geometrías antes | Ahora | Heap antes | Ahora |
|---|---:|---:|---:|---:|---:|---:|
| Casita de Nati | 288 | 134 | 220 | 196 | 56,6 MB | 52,4 MB |
| Mansión | 289 | 180 | 327 | 275 | 66,5 MB | 61,4 MB |
| Museo | 291 | 140 | 224 | 203 | 59,8 MB | 56,7 MB |

No había una fuga sin límite: las texturas de todas las casas visitadas quedaban en la placa. Ahora se liberan al cambiar de casa. Entre la primera y la segunda vuelta, el museo queda en 203 geometrías y 62 programas, con 0,4 MB más de heap. Las primeras casas muestran más geometrías en la segunda vuelta porque personajes y equipos quedan guardados para volver a usarse.

| Texturas en video, estimadas | Antes | Ahora, media | Ahora, baja |
|---|---:|---:|---:|
| Casita de Nati, armado | 243 MB | 219 MB | 132 MB |
| Mansión de noche | 471 MB | 423 MB | 267 MB |

La estimación es ancho × alto × 4 bytes más mipmaps. No incluye sombras ni posproceso.

## Calidad automática

`js/calidad.js` elige la calidad inicial por placa, memoria, núcleos, pantalla y si es táctil. Con menos de 40 cuadros por segundo durante dos ventanas de 2 segundos, baja la nitidez y después la oclusión ambiental. Vuelve a subir después de 10 segundos buenos. Si la subida sale mal, espera el doble antes de reintentar. Si bajar no ayuda, supone que el límite es el procesador y devuelve nitidez.

Si el jugador eligió calidad en el menú, no se cambia nada. Las reglas se probaron con un equipo simulado en `tests/rendimiento.test.mjs`. **Falta probarlas en equipos reales.**

## Sin internet

`sw.js` pide siempre el código a la red y usa la copia solo si no hay respuesta. Los recursos se guardan con la huella que da `archivos.json`. Lo visitado queda disponible sin conexión; el juego completo se guarda al instalarlo. En el servidor local está apagado, salvo con `?sw=1`.

`tests/sinred.py` apaga el servidor, juega una casa nunca visitada, cambia el código y un recurso, y comprueba que la primera carga con red trae lo nuevo. La instalación en un teléfono no se probó.

**Al agregar un módulo o cambiar algo en `assets/`, correr `node tools/modulos.mjs`.** Si se olvida, falla `tests/rendimiento.test.mjs`.

## WebGPU

Banco con la mansión real, 12 personajes animados, sombras y sin posproceso. Lienzo de 64 × 36 para que pese el armado de comandos y no el relleno. Tres corridas de 60 cuadros con three r186.

| Motor | `render()`, mediana por corrida | Llamadas | Primer cuadro |
|---|---:|---:|---:|
| WebGLRenderer | 21,5 a 23,1 ms | 986 | 3,3 s |
| WebGPURenderer sobre WebGL 2 | 30,3 a 31,5 ms | 757 | 14,0 a 14,3 s |
| WebGPURenderer sobre WebGPU | sin dato válido | 0 | |

- WebGPU arranca, pero SwiftShader pierde el dispositivo («A valid external Instance reference no longer exists»). Sus tiempos se descartan.
- Los dos primeros no dibujan lo mismo: el segundo ignora los shaders propios y hace otra cantidad de llamadas. La comparación es orientativa.
- No se puede concluir cómo rinde WebGPU en una placa física.

Para pasar el juego habría que reescribir en TSL el cielo, la lluvia, las partículas, la cobertura, el cono del farol, la corrección de color y la cámara de seguridad; el viento del pasto, las hojas y la bandera, que usan `onBeforeCompile`; y la cadena de posproceso con N8AO y bloom. `js/sombras.js` también depende de WebGL. Con estos datos no conviene: el juego sigue en WebGLRenderer.

## Pendiente

- Medir los objetivos de 60 y 30 cuadros en equipos físicos.
- Sumar «Automática» al menú: quien ya eligió una calidad no puede volver al ajuste automático.
