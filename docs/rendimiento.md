# Rendimiento

Medido en Chrome 159 con dibujo por software (SwiftShader) en un servidor de 2 núcleos sin placa de video, 1280 × 720 y calidad baja. **Estos números no dicen cuántos cuadros por segundo da una placa real.** Sirven para comparar versiones. Falta medir en equipos físicos los objetivos de 60 y 30 cuadros.

| Mansión, la casa más pesada | Antes | Ahora |
|---|---:|---:|
| Armado: llamadas de dibujo | 521 | 448 |
| Armado: triángulos | 522.570 | 643.248 |
| Noche con 11 o 12 ladrones: llamadas | 848 | 974 |
| Noche: triángulos | 893.715 | 1.265.582 |
| Noche: código por cuadro, promedio | 0,16 ms | 0,53 ms |
| Noche: código por cuadro, percentil 99 | 0,8 ms | 1,8 ms |

| Casita de Nati, armado | Antes | Ahora |
|---|---:|---:|
| Llamadas | 322 | 325 |
| Triángulos | 309.838 | 342.824 |

El código por cuadro incluye simulación, animación e interfaz. A 60 cuadros hay 16,67 ms, así que usa cerca del 3 %. La noche dibuja más que antes: hay más muebles, más objetos y personajes con más partes.

## Qué se hizo

- Los muebles repetidos van en un lote por piso y los sueltos con igual material se unen.
- La biblioteca llena bajó de 32.700 triángulos a libros simples.
- De noche la sombra de los muebles se calcula una vez. Antes de ese cambio la mansión llegaba a 1.198 llamadas y 1,84 millones de triángulos.
- Los personajes lejanos o fuera de cámara se animan con menos frecuencia y sin ajuste de pies y manos.
- La simulación corre a 20 pasos por segundo y el dibujo interpola.
- Los clips de animación pesan 0,83 MB. Antes eran 2,5 MB.
