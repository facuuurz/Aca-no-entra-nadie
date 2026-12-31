# Dirección de arte y perfil 3D

> Notas de la versión anterior. Las mediciones actuales están en [rendimiento](rendimiento.md).

El barrio se reconoce desde dos distancias. Desde el timbre, el mástil con el paño celeste y blanco acompaña el viento en las cuatro primeras casas. Desde arriba, el sendero entre los canteros señala el ingreso. El color de las flores cambia entre propiedades. La iluminación nocturna separa sombras azuladas de ventanas cálidas y la cámara conserva su propia escala de grises. El movimiento reducido detiene el viento, la onda de cobertura, el rebote al instalar y los relámpagos. No se garantiza la supresión de todos los destellos.

## Decisiones

- La [documentación de InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html) explica el límite entre capacidad y cantidad activa. Los canteros usan un lote por fachada con capacidad calculada según sus medidas. Se liberan sus buffers al salir. No hay modelos externos nuevos.
- En calidad baja se evita crear los pases de bloom. El cielo se dibuja detrás de los opacos aprovechando el test de profundidad. En planificación estable se conservan mapas de sombras hasta modificar la instalación o cambiar el piso. Se vuelven a calcular con guardianes o de noche. La desactivación de N8AO conmuta al RenderPass convencional.
- La miniatura de vigilancia pide una imagen al cambiar de señal y luego a intervalos de tiempo simulado de al menos 1/8 s en baja o 1/15 s en los otros perfiles. Se evita renderizar una miniatura sin superficie visible. La pantalla completa dibuja a la frecuencia de la escena.
- Los extremos de cada gota comparten el mismo reinicio vertical. Antes, cuando un extremo volvía al cielo, el otro quedaba en el suelo. En personajes se reinicia el clip común al pasar de saltar a robar para evitar que conserve una pose congelada.

## Medición aislada

Chromium 143.0.7499.0 con SwiftShader, AMD EPYC 9V74 virtualizado, ventana 960 × 540, DPR del dispositivo 1 limitado a 0,85 por el perfil bajo. Se conservó la interfaz de 940f3bf para comparar únicamente los módulos gráficos. La petición original de fuentes externas falló en ambos casos. El perfil no incluye la interfaz nueva ni sirve para afirmar 60 FPS.

Se detuvo el bucle con G.stop=1, se abrió la casa 1 sin equipos y se fijó la cámara en G.home con techo, G.fly=null y G.S.setNight(0). Tras un cuadro de preparación, con G.S.r.info.autoReset=false, se reiniciaron los contadores por cuadro y se midieron ocho llamadas a G.tick(.016), forzando lectura de un píxel RGBA con readPixels. Se informa el último cuadro estabilizado y la mediana de tiempos de pared. La carga concurrente de la máquina varió, por lo que los contadores son más comparables que los tiempos.

| Métrica | Base | Revisión |
|---|---:|---:|
| Llamadas de dibujo | 634 | 339 |
| Triángulos | 558303 | 323074 |
| Geometrías en memoria | 177 | 181 |
| Texturas en memoria | 140 | 129 |
| Mediana en ms | 2405 | 2195 |

Tiempos originales en ms (3210, 2470, 2990, 2170, 2644, 2228, 2222, 2340) y finales (2535, 2452, 2159, 2470, 2231, 1945, 1880, 1702). Un ensayo adicional preparó las ocho casas en baja y media, verificó capacidad en cada InstancedMesh y alternó salto, robo, bajada, robo y caminata del primer personaje. También dibujó una tormenta en la última casa y comprobó el respaldo de render en media. Falta perfilar en una GPU física, en sesiones prolongadas y en cámaras múltiples.
