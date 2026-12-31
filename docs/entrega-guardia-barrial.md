# Guardia barrial · Informe de entrega

**Dictamen**. Candidata para una prueba cerrada en escritorio. No se certifican rendimiento comercial, compatibilidad universal ni derechos individuales sobre todos los modelos. Se preservó main en 940f3bf. El [PR 1](https://github.com/facuuurz/Aca-no-entra-nadie/pull/1) incluye los cambios existentes de feature/guardia-barrial y las integraciones nuevas. Sin despliegue ni fusión.

## Auditoría y decisiones

La base tenía ocho casas, 62 equipos, trece perfiles, tres niveles de calidad, audio, campaña y un clip automático. Cuatro commits en main. La única rama adicional al iniciar traía trabajo aprovechable de simulación y arte. Los archivos JS de aplicación sumaban unas 1.700 líneas, muchas con funciones completas comprimidas. Se conservaron el motor local, el paso de 50 ms y los recursos. Una migración completa a ECS o TypeScript agregaría riesgo a la integración del render con el simulador. Se priorizaron módulos ES puros para reglas y pruebas.

| Etapa | Riesgo y evidencia | Cambio verificable |
|---|---|---|
| P0 | La base pagó $15 al perder con la semilla 7. Los datos inválidos podían llegar a devices.filter. El navegador ocultaba errores de escritura. | 0d0f9c5 corrige el cálculo y recogidas a través de aberturas. b88d226 valida y versiona la campaña, conserva copia y avisa si falla. |
| P1 | La IA compartía información y los protocolos de la rama no estaban conectados al HUD. La repetición automática elegía un solo suceso. | 0d0f9c5 añade memoria y cooperación. b88d226 conecta sensores, muestra evidencia y permite seleccionar un incidente con trayectoria. |
| P1 | Sombras y miniaturas costosas, incluso sin intervención. | a15a31f incorpora lotes, ambientación, correcciones de personaje y sombra estática. b88d226 evita reconstruir pestañas sin cambios y desactiva AO al degradar calidad. |
| P2 | Sin partida diaria independiente, teclas fijas y un volumen único. | b88d226 incorpora desafío, tres medallas por casa, mezcla y reasignación. Se eliminó la dependencia de fuentes remotas. |
| P2 | Sin paquete reproducible ni pruebas de navegador en main. | a70971c agrega empaquetado, pruebas y workflow. 758905a adjunta capturas reales. |
| P3 | No se justificó asumir el costo de servidores, cuentas ni de otro motor. | Sin tabla en línea, ni pagos, ni servicios nuevos. |

## Diseño y referencias

La decisión del día es dónde mirar y qué automatizar. La de la noche es cuándo gastar la recarga y si ya se reunió prueba suficiente. El parte indica dónde cambiar la defensa. Tres victorias especiales por casa permiten intentar no recibir ingresos ni robos, defender manualmente o detener a alguien con evidencia. Son distinciones sin ventaja económica. La guardia diaria puntúa sólo victorias. Suma el porcentaje resguardado escalado a 1000 y redondeado, 250 por estrella, 30 por detenido y un punto por cada $10 libres. Usa un presupuesto de $300 a $8200 según la casa. No hay premio de campaña por repetir el desafío.

La vigilancia con energía limitada de [Five Nights at Freddy’s](https://store.steampowered.com/app/319510/) orientó la tensión entre señal y suministro. La concentración de atención se resuelve aquí con protocolos y cámaras del propio barrio. [Three.js](https://github.com/mrdoob/three.js) ya está integrado y permite [instancias de geometría](https://threejs.org/docs/pages/InstancedMesh.html). Su licencia MIT exige conservar el aviso. Se conservó la copia existente. Para rutas y alternativas de IA ver [simulación](sim.md), incluidas las condiciones de salida de Dijkstra y el descarte de Behavior3JS. No se incorporaron recursos nuevos de terceros. La investigación se centró en estas decisiones, sin análisis individual de todos los juegos sugeridos.

## Arquitectura y guardado

- main coordina escenas y eventos. sim mantiene Grid, Sim, energía, alarmas y decisiones. data define catálogo y propiedades. guardia y daily encapsulan objetivos, reglas y puntuación.
- stage, world, kit, devices3d, actors, rbox y view componen la escena. surveillance aprovecha el estado de la cámara sin otro renderizador. parte conserva coordenadas en cada incidente, reutiliza cuadros y localiza el intervalo de reproducción por búsqueda binaria.
- menu y options gestionan ayuda, asignaciones y buses de audio. audio conserva las muestras y síntesis existentes. La voz depende del navegador y del sistema. No se compuso una banda sonora completa.
- save valida nivel, importes, identificadores, catálogo y referencias. La campaña versión 2 se guarda en acanoentranadie1 y su última versión válida anterior en acanoentranadie1.previous. Con dos copias ilegibles se conserva el original y se juega en memoria. La comparación antes de escribir detecta cambios de otra pestaña, sin exclusión atómica. No hay respaldo en nube. Recargar durante una noche vuelve al armado guardado. Los controles y volúmenes usan una clave separada.
- Se limita la lectura de partidas a un millón de caracteres y 4096 dispositivos. La interfaz del parte usa texto y opciones del DOM. El cliente sigue siendo modificable por el jugador. No habilitar rankings competitivos con esta puntuación. No hubo auditoría independiente de seguridad. El inventario en creditos.txt agrupa procedencias y falta contrastarlo archivo por archivo antes de vender.

## Validación y comparación

| Plan original | Plan revisado |
|---|---|
| ![Antes](capturas/antes.jpg) | ![Después](capturas/plan.jpg) |

![Guardia diaria](capturas/diaria.jpg)
![Incidentes](capturas/parte.jpg)

Node 24.24.0 completó **21 pruebas, cero fallos**, en 17,02 s en una ejecución compartida. La matriz de 216 noches y los nueve casos avanzados se detallan en sim.md. Se agregaron seis campañas sintéticas con semillas iniciales 1, 2 y 3, respuesta cada uno o cinco segundos, reventa y adaptación. Las 48 casas se superaron al primer intento. El agente sabe dónde colocar defensas, utiliza posiciones programadas y no interactúa con el puntero. El resultado demuestra una estrategia viable y plantea un riesgo de estrategia dominante. No permite determinar diversión o dificultad humana. Un ensayo aparte recuperó la primera casa tras perder.

Chromium 143.0.7499.0 con SwiftShader a 1280 × 720 y perfil bajo. Se probó main y el ZIP extraído con tests/browser.py. El script controla el reloj, compra una cámara con el puntero, entra en CCTV, acelera la simulación sin dibujar cada paso, comprueba pago y recarga. En la revisión prueba además volumen, tecla B para empezar, protocolo Luces, selección de incidente, guardia diaria, reinicio y aislamiento del guardado. En la primera derrota ambas versiones registraron $270 robados y tres ingresos. Pago de $15 a $60. El ensayo no certifica percepción sonora ni tiempos a velocidad normal.

| Plan de casa 1 sin techo | Base | Revisión |
|---|---:|---:|
| Llamadas iniciales por cuadro | 918 | 918 |
| Triángulos iniciales | 745229 | 749104 |
| Mediana inicial en ms, 4 muestras | 997 | 979 |
| Llamadas estables | 612 | 327 |
| Triángulos estables | 557983 | 322894 |
| Mediana estable en ms, 3 muestras | 998 | 901 |

En la prueba estable se avanzaron nueve cuadros extra antes de medir. Repetir con WARM_PROFILE=1 y descartar la primera lectura que sincroniza trabajo acumulado. Muestras iniciales en ms de 1015, 990, 1001, 993 frente a 994, 972, 962, 986. Estables de 951, 998, 1008 frente a 902, 897, 901. El contador cayó 46,6 % en esa vista estable. El costo inicial en triángulos subió 0,52 %. SwiftShader usa CPU. La muestra corta no predice FPS en GPU discreta. El ensayo de arte.md usa otra cámara y resolución.

**Distribución**. Python 3.12.16 generó dos veces los mismos 203 archivos en un ZIP de 18 770 238 bytes con SHA-256 `2ddc0824897816c3c6fa3eccd470bf25666116e67ba4d872095793c3d206e95f`. El hash corresponde al entorno indicado. Seguir el README para construir. El workflow busca regresiones mediante pruebas, comparación de hashes y prueba del paquete. Su ejecución remota requiere confirmación en Actions.

## Evaluación editorial

Escala orientativa de 1 a 10. Un 5 indica función básica, 7 indica integración con pruebas y 9 exigiría validación amplia en dispositivos y con usuarios. La valoración de diversión es una hipótesis de diseño.

| Dimensión | Base → revisión | Evidencia o límite |
|---|---|---|
| Gameplay | 6 → 8 | Respuesta de sensor y revisión de incidentes en el ciclo |
| Diversión estimada | 6 → 7 | La revancha tiene un punto de mejora visible. Falta prueba humana |
| Estrategia | 6 → 7 | Recarga compartida y falsos positivos. Una receta ganó 48 veces |
| IA | 5 → 7 | Memoria visual, niebla y cooperación probadas. Conocimiento parcial limitado |
| Dirección artística | 6 → 7 | Frente, banderas, canteros y título |
| Gráficos | 6 → 7 | Lotes y luces. Persisten límites del perfil bajo |
| Animación | 5 → 6 | Reinicio de clips y trepada. Falta revisar todos los avatares |
| Sonido | 5 → 6 | Mezcla independiente. Falta escucha en varios equipos |
| UX/UI | 5 → 7 | Selector de señal y parte. Revisar densidad móvil |
| Accesibilidad | 4 → 6 | Teclas reasignables y movimiento reducido parcial |
| Rendimiento | 4 → 6 | Menos llamadas estables. Sin medición de GPU física |
| Estabilidad | 4 → 7 | Recuperación de partidas y cierre de noches probados |
| Arquitectura | 5 → 6 | Reglas separadas. main todavía concentra integración |
| Mantenibilidad | 4 → 6 | Cobertura repetible, persisten funciones largas |
| Rejugabilidad | 5 → 7 | Desafío diario y 24 medallas posibles |
| Originalidad | 7 → 7 | Se preservan el humor y los guardianes argentinos |
| Contenido | 6 → 7 | Mismo catálogo y casas con objetivos nuevos |
| Distribución | 3 → 6 | Paquete probado. Falta validación externa y de licencias |

## Próximos criterios de salida

1. Comparar al menos dos estrategias alternativas con personas, sobre todo entre casas cuatro y seis. Revisar la receta de magnéticos antes de ajustar precios.
2. Probar la campaña completa con puntero y táctil, noches largas, ventanas pequeñas, pérdida de contexto WebGL, exportación de clips, Firefox y Safari. Medir percentiles de tiempo, memoria y audio en equipos físicos.
3. Confirmar CI, asociar licencia y origen a cada activo, cerrar la revisión de accesibilidad y preparar distribución comercial sólo tras resolver los hallazgos.
