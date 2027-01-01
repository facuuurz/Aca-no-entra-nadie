# Guardia barrial · decisiones y balance

## Punto de partida

En `940f3bf` corrí las ocho casas sin equipos, semillas 1 a 6, con pasos de 50 ms. Perdieron las 48. Hubo diez eventos de recogida de objetos desde afuera, uno en la casa 5, seis en la 6 y tres en la 7. La ruta siempre descartaba la celda final, incluso si cruzaba una ventana. Ahora sólo la descarta si la celda anterior está en la misma habitación y no media un portal. La suite comprueba la habitación para cada recogida.

El resultado expandía las estadísticas después del pago. Eso sobrescribía la recompensa, dejaba derrotas de $15 y premiaba al jugador por oleadas que se marchaban tras vaciar la casa. Ahora una salida sin contacto ni susto no genera premio. Ganar paga entre 70 y 100 % de la recompensa más el desempeño y descuenta un cuarto del valor perdido, con piso de $40. Perder otorga $60 más el 30 % del desempeño, con piso de $30. El adicional solar se suma antes del piso. La cifra del HUD de detenidos y espantados sigue siendo parcial.

## Decisiones de diseño

- La simulación usa estados para tareas físicas y puntúa el botín según distancia, valor, personalidad, altura y rivalidad. El plano, el inventario de objetivos disponibles y el perímetro son datos compartidos de la ficción. El experto conoce las tasaciones. Los demás estiman $150 a distancia. No se modela conocimiento parcial de todo el mundo.
- La memoria por personaje registra las cámaras, refuerzos y guardianes visibles del mismo piso a 6, 8 o 10 m según categoría. La niebla reduce esa distancia al 55 %. Las defensas ocultas no entran al mapa de riesgo. Los mañosos pueden revisar una vez su decisión, los vivos dos. Si ven un compañero con el mismo objetivo a menos de 5 m, bajan al 12 % la utilidad de ese objetivo. Su diálogo indica cuándo cambian de idea.
- El amanecer impide iniciar otra búsqueda. Quien carga botín todavía debe salir. El límite de emergencia original continúa en 130 segundos adicionales. Se corrige la huida durante una trepada para terminar la animación antes de trazar la salida.
- Dijkstra comparte el cálculo para todos los objetivos y termina al confirmar el último. La simulación indexa cantidades al iniciar la noche, cuando ya no hay compras. El consumo y la conectividad siguen siendo dinámicos.
- Un aviso de un sensor, incluso falso, intenta activar el protocolo elegido. Luces requiere energía, Altavoz y Sirenas requieren equipos operativos. La espera es compartida con las teclas, respectivamente 18, 13 y 16 segundos. La central sigue su propia lógica. La UPS ofrece 120, 220 o 400 Wh según mejora, con desconexión inmediata al agotarse.

## Referencias evaluadas

[Game AI Pro, capítulo 9](https://www.gameaipro.com/GameAIPro/GameAIPro_Chapter09_An_Introduction_to_Utility_Theory.pdf) orientó la comparación ponderada de objetivos. [Red Blob Games](https://www.redblobgames.com/pathfinding/early-exit/) explica las condiciones de salida para varias metas. [Behavior3JS](https://github.com/behavior3/behavior3js) propone árboles compartidos y serializables, bajo MIT. Sus [releases](https://github.com/behavior3/behavior3js/releases) y la falta de necesidad de un editor desaconsejaron depender de él. GOAP exigiría describir precondiciones y efectos para planes que aquí siguen una secuencia breve. Se conservó la máquina de estados y se añadieron decisiones locales. No se incorporaron bibliotecas ni código ajeno.

## Protocolo de prueba

Ejecutar `node --test tests/sim.test.mjs` desde la raíz. Cada fila de la matriz informa casa, estrategia, victorias, pago medio redondeado, revisiones, automatizaciones y cambios por coordinación. Las semillas 1 a 9 se repiten en cada casa. El kit inicial sintético combina una cámara, reflector, sirena y hasta cuatro magnéticos. La defensa automática usa el protocolo Sirenas. La activa dispara luces, sirena y llamada ante una detección. El ensayo avanzado usa otras tres semillas por casa final, con mejoras y cajas. Su última columna indica el costo.

Los ensayos aíslan la lógica. No usan el selector de posiciones del navegador y no reproducen el ahorro ni las penalizaciones acumuladas entre casas. Las victorias muestran sensibilidad a decisiones y equipamiento, sin demostrar que el presupuesto sea suficiente al llegar a cada casa. Pendientes de pruebas con personas la dificultad percibida, el tiempo de ahorro y la variedad de estrategias del tramo final. La prueba del catálogo revisa datos de los 62 equipos, sin certificar cada combinación ni cada mejora.

## Resultados registrados con Node 24.24.0

Pasaron las 11 pruebas en 35,7 s de entorno compartido. Se simularon 216 noches de matriz, nueve avanzadas y dos ejecuciones adicionales para reproducibilidad. En la matriz no hubo recogidas desde otra habitación ni intrusos activos al final. La prueba avanzada descubrió inicialmente dos cierres prematuros en el museo con las semillas 2 y 3. Tras limitar las nuevas búsquedas al horario nocturno, las nueve terminaron sin intrusos activos.

| Casa | Vacía | Automática | Activa | Avanzada | Costo avanzado |
|---|---:|---:|---:|---:|---:|
| 1 | 0/9 | 0/9 | 9/9 | — | — |
| 2 | 0/9 | 0/9 | 9/9 | — | — |
| 3 | 0/9 | 0/9 | 8/9 | — | — |
| 4 | 0/9 | 0/9 | 4/9 | — | — |
| 5 | 0/9 | 0/9 | 1/9 | — | — |
| 6 | 0/9 | 0/9 | 0/9 | 3/3 | $6240 |
| 7 | 0/9 | 0/9 | 0/9 | 3/3 | $7575 |
| 8 | 0/9 | 0/9 | 0/9 | 2/3 | $6650 |

La sirena automática sola nunca alcanzó con el kit inicial. Es una ayuda para reaccionar mientras se supervisa otra zona. La tasa de victoria del kit activo básico cae con fuerza desde la cuarta casa. Conviene verificar con jugadores nuevos si el salto de inversión se entiende a tiempo.
