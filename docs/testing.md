# Pruebas

```sh
node --test tests/*.test.mjs
node tools/auditar.mjs
CHROMIUM=/ruta/a/chrome python tests/browser.py --shots dist/capturas
node tools/masiva.mjs 10
node tools/valor.mjs 20   # cuánto aporta cada equipo
node tools/planes.mjs 20  # victorias por estrategia
```

| Archivo | Qué cuida |
|---|---|
| `campaign.test.mjs` | Seis campañas completas comprando con plata real |
| `sim.test.mjs` | Reglas, energía, reproducibilidad, 243 noches y casas finales |
| `fisica.test.mjs` | Aceleración, choques, caída, arrestos, sentidos del perro, interpolación |
| `casas.test.mjs` | Muebles, apoyos, puertas libres, alcance de cada objeto, plano de Mariano |
| `anim.test.mjs` | Patinaje de pies, esqueleto, esposado, patas del perro |
| `gente.test.mjs` | Ningún personaje atraviesa a otro, turnos para trepar, rodeos, misma semilla igual resultado |
| `ui.test.mjs` | Carteles de miedo, colocación sin encimarse, filtros |
| `guardia.test.mjs` | Guardado, migración, guardia diaria, historial |
| `sonido.test.mjs` | Capas de música, apagado solo y juego sin permiso de sonido |
| `album.test.mjs`, `libre.test.mjs` | Figuritas, partidas viejas y práctica aislada de la campaña |
| `guiada.test.mjs`, `equipos.test.mjs` | Noche guiada, aviso solo en la casa 1 y arranque con cada equipo en cada casa |
| `arreglos.test.mjs` | Bajada de menos de un segundo, nadie llega con la policía, perro con debilidades, fichas completas y varias formas de ganar |
| `rendimiento.test.mjs`, `sinred.py` | Calidad automática, lista de módulos y juego sin internet |
| `tutorial.py` | Los quince pasos con mouse y teclado, y con gestos táctiles parado y acostado. Vender lo pedido, quedarse sin plata, recargar, cambiar teclas, abandonar, perder, saltear y entrar con una partida vieja |
| `browser.py` | Juego real: comprar, treinta cámaras, mover, deshacer, noche, repetición, diaria |

La CI corre todo menos la simulación masiva, que tarda unos ocho minutos.

## Errores que encontraron estas pruebas

- Un ladrón y Rubén podían quedar trabados frente a frente toda la noche.
- Con el gabinete del medidor, la noche no arrancaba en ninguna casa.
- El personaje de la portada podía aparecer dentro de la casa.
- En el celular, «Volver a la casa» quedaba debajo de las velocidades.
- El control de sintaxis de la CI no revisaba los módulos.
- Un ladrón podía "agarrar" en su lugar original un objeto que otro había dejado caer en la vereda.
- Entrar por la claraboya era un vuelo de siete metros por segundo.
- Dos ladrones que esperaban el mismo caño se bloqueaban para siempre.
- Mejorar una cámara no ampliaba lo que veía de noche.
- Los ladrones atravesaban el tacho, el poste y los árboles de la vereda.

## Sin probar

Placa de video física, celulares reales, Firefox, Safari, lectores de pantalla, sonido en parlantes y partidas con personas.
