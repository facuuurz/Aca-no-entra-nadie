# Acá no entra nadie

Juego 3D para el navegador. De día blindás una casa con cámaras, sensores, alarmas, UPS y gansos. De noche vigilás, asustás y decidís cuándo llamar al 911. Son 9 casas, 62 equipos, 13 ladrones y una guardia distinta cada día.

![Armado](docs/capturas/ui-plan.jpg)
![Noche](docs/capturas/ui-noche.jpg)

## Correrlo en tu compu

No hay que compilar nada, pero necesita un servidor local:

```
python3 -m http.server 8000
```

Abrí http://localhost:8000. En Windows el comando es `py -m http.server 8000`. Hace falta WebGL 2.

## Los ladrones

| Tipo | Qué hacen |
|---|---|
| Burros | Se tropiezan, estornudan, empujan la puerta que dice tire y se sacan selfies |
| Mañosos | Tienen un truco: cortan la luz, pintan cámaras, se disfrazan, trepan |
| Vivos | Buscan tu punto más flojo, no caen en engaños, hackean el WiFi y entran por arriba |

Cada uno se mueve distinto, elige qué robar según valor y peso, y lleva un cartel con su miedo y lo que está haciendo.

## Controles

| Tecla | Acción |
|---|---|
| Arrastrar, clic derecho, ruedita | Girar, mover y acercar la vista |
| V | Cambiar de piso, o sacar y poner el techo |
| Clic | Colocar o elegir un equipo |
| Ctrl y clic, Shift y clic, Shift y arrastrar | Elegir varios equipos |
| Q y E, X, R | Apuntar, mover y quitar |
| Z e Y | Deshacer y rehacer |
| K, T, G | Catálogo, taller de mejoras, cobertura |
| N | Empezar la noche |
| 1, 2, 3, 4 | Sirena, luces, voz y 911 |
| Tab o C, F, Espacio | Cámaras, seguir a un ladrón, frenar el tiempo |
| H | Todos los controles |
| M, Esc | Silenciar y menú |

Casi todas se pueden cambiar en el menú. También se juega con el dedo.

## Código

| Archivos | Qué tienen |
|---|---|
| `sim.js`, `ladron.js`, `policia.js`, `guardianes.js` | La noche: reglas, ladrones, arrestos y animales |
| `rejilla.js`, `cuerpo.js`, `muebles.js`, `huellas.js` | Plano, movimiento y choques |
| `foto.js` | Lo que la simulación le muestra al resto |
| `casas.js`, `amoblar.js`, `botin.js`, `data.js` | Casas, muebles, objetos y equipos |
| `mejoras.js`, `campania.js`, `daily.js`, `save.js` | Mejoras por equipo, orden de casas, guardia diaria y guardado |
| `album.js`, `libre.js` y sus vistas | Álbum de ladrones y práctica sin límite de plata |
| `audio.js`, `musica.js` | Efectos y música según el peligro |
| `world.js`, `view.js`, `elenco.js`, `stage.js` | Escena y render |
| `actors.js`, `pose.js`, `poses.js`, `animales.js` | Animación de personas y animales |
| `main.js` y el resto | Interfaz |

## Pruebas y paquete

```sh
node --test tests/*.test.mjs
python tools/build.py
python -m pip install playwright==1.56.0 && python -m playwright install chromium
python tests/browser.py --shots dist/capturas
```

El ZIP de `dist` es el juego estático listo para subir a cualquier hosting con HTTPS. Las partidas se guardan en el navegador.

## Documentación

[Entrega](docs/entrega.md) · [Auditoría](docs/auditoria.md) · [Investigación](docs/investigacion.md) · [Físicas](docs/fisicas.md) · [Animaciones](docs/animaciones.md) · [Inteligencia artificial](docs/inteligencia-artificial.md) · [Interfaz](docs/interfaz.md) · [Tutorial](docs/tutorial.md) · [Mejoras investigadas](docs/investigacion-mejoras.md) · [Mejoras](docs/mejoras.md) · [Economía](docs/economia.md) · [Balance](docs/balance.md) · [Propiedades](docs/propiedades.md) · [Casa de Mariano](docs/casa-de-mariano.md) · [Rendimiento](docs/rendimiento.md) · [Pruebas](docs/testing.md) · [Licencias](docs/licencias.md) · [Contratos](docs/contratos.md) · [Sonido](docs/sonido.md) · [Álbum](docs/album.md) · [Modo libre](docs/modo-libre.md)
