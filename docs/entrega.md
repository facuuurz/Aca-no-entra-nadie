# Entrega

Rama `mejora/fisicas-ux-expansion`, montada sobre el PR #1. Diciembre de 2026.

| Criterio | Estado | Evidencia |
|---|---|---|
| Físicas de movimiento | Hecho | [Físicas](fisicas.md), 10 pruebas |
| Sin patinar | Hecho | 0 a 2 cm por paso, `anim.test.mjs` |
| Animaciones humanas | Hecho | Captura de movimiento real y poses con manos y pies apoyados |
| Arrestos animados | Hecho | [Imagen](capturas/arresto.jpg), prueba de todas las fases |
| Perro natural | Hecho | [Imagen](capturas/perro.jpg), caminata, trote y galope |
| Miedo independiente y con porcentaje | Hecho | [Imagen](capturas/ui-noche.jpg) |
| Interfaz y catálogo desplegable | Hecho | [Interfaz](interfaz.md) |
| Mejoras individuales, múltiples y globales, con tutorial | Hecho | [Mejoras](mejoras.md), caso de 30 cámaras |
| Botón rojo abajo a la derecha | Hecho | Siete resoluciones, de 390 × 844 a 3840 × 2160 |
| Sonido y menú unificados | Hecho | Atajo M |
| Casas bloqueadas sin pistas | Hecho | Solo número y candado |
| Guardia del día | Hecho | Nueve casas, contador, racha, objetivos y condiciones |
| Mobiliario y botín | Hecho | Auditor geométrico con 0 errores |
| Casa de Mariano | **A confirmar** | Sigue la descripción escrita. Falta compararla con el plano |
| Sin decoración navideña | Hecho | Guirnaldas eliminadas |
| Guardados anteriores | Hecho | Pasan a la versión 3 con copia de respaldo |
| Rendimiento medido | Parcial | Comparado por software. Falta placa física |
| Pruebas, CI, build y vista previa | Ver el Pull Request | |

Grabaciones de noches reales: [arresto](videos/arresto.mp4), [perro](videos/perro.mp4) y [recorrida por la casa de Mariano](videos/mariano.mp4).

## Lo que no se hizo

- **Muñeco de trapo completo y motion matching.** Las caídas usan gravedad y poses. Motion matching necesita mucha más captura de la que hay disponible.
- **Clips propios de arranque y frenada.** El cuerpo acelera y se inclina, pero no hay un gesto grabado.
- **Sonidos nuevos.** Los arrestos usan los que ya había, con globos de diálogo.
- **Prueba con personas, celulares reales, Firefox y Safari.**
- **Medición a 60 cuadros por segundo en una placa.** Este entorno no tiene.

## Cómo volver atrás

`main` no cambió. El estado previo es `mejora/guardia-integral` en `c583e43`.
