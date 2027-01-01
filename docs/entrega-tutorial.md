# Entrega del tutorial y las mejoras

Rama `mejora/tutorial-jugable`, montada sobre `mejora/fisicas-ux-expansion`. 31 de diciembre de 2026.

| Criterio | Estado | Evidencia |
|---|---|---|
| La casa 1 se completa jugando | Hecho | [Tutorial](tutorial.md), `tests/tutorial.py` |
| Cada paso detecta la acción y responde | Hecho | La prueba espera cuatro segundos en cada paso y comprueba que no avanza solo |
| Controles, teclas cambiadas y pantalla táctil | Hecho | Con mouse en 1366 × 768, y con gestos en 390 × 844 y 844 × 390 |
| Hoja de controles siempre disponible | Hecho | Tecla H y menú |
| Sin forma de quedar trabado | Hecho | Ocho situaciones raras probadas |
| Aviso de entradas solo en la casa 1 | Hecho | Revisado en las nueve casas y en la guardia del día |
| Datos del repaso en todas las casas | Hecho | La misma prueba |
| Partidas anteriores intactas | Hecho | La misma prueba |
| Investigación con fuentes y licencias | Hecho | [36 opciones](investigacion-mejoras.md) |
| Mediciones antes y después | Hecho, por software | [Rendimiento](rendimiento.md) |
| 60 cuadros en PC y 30 en celular | **Sin medir** | No hay placa de video en este entorno |
| Menos de 900.000 triángulos en la mansión de noche | Hecho | 579.920 en calidad baja y 697.859 en media |

Además: [álbum de ladrones](album.md), [práctica sin límite de plata](modo-libre.md), [sonidos propios y música según el peligro](sonido.md), calidad automática, instalación y juego sin internet.

## Qué no se hizo

- Comparar la Casa de Mariano con el plano: la imagen no llegó.
- Probar en celulares reales, Firefox, Safari y con personas.
- Editor de casas, joystick y dificultad elegible. Quedaron evaluados, sin empezar.
- Minificar el paquete y probar KTX2.

El balance, los arreglos y las animaciones siguen en la rama `mejora/arreglos-y-balance`.
