# Acá no entra nadie

Juego 3D para el navegador. De día blindás una casa con cámaras, sensores, alarmas, UPS y gansos. De noche vigilás, coordinás alarmas y decidís cuándo llamar al 911. Son 8 casas (tres de dos pisos), 62 equipos y 13 ladrones.

## Los ladrones

| Tipo | Qué hacen |
|---|---|
| Burros | Se tropiezan, estornudan, empujan la puerta que dice tire y se sacan selfies |
| Mañosos | Tienen un truco: cortan la luz, pintan cámaras, se disfrazan, trepan |
| Vivos | Buscan tu punto más flojo, no caen en engaños, hackean el WiFi y entran por arriba |

## Correrlo en tu compu

No hay que compilar nada. Necesita un servidor local, porque los módulos no cargan abriendo el archivo directo:

```
python3 -m http.server 8000
```

Después abrí http://localhost:8000

## Controles

| Tecla | Acción |
|---|---|
| Arrastrar, clic derecho, ruedita | Girar, mover y acercar la vista |
| V | Cambiar de piso, o sacar y poner el techo |
| Clic | Colocar o elegir un equipo |
| Q y E | Apuntar o girar el equipo |
| R o Supr | Vender el equipo elegido |
| Z | Deshacer |
| N | Empezar la noche |
| 1, 2, 3, 4 | Sirena, luces, voz y 911 de noche |
| Tab | Ver las cámaras de noche |
| Espacio | Frenar el tiempo de noche |
| Esc o P | Menú con opciones y controles |

## Código

| Archivo | Qué tiene |
|---|---|
| `js/main.js` | Flujo del juego, controles e interfaz |
| `js/sim.js` | Simulación de la noche |
| `js/menu.js` | Guía de controles |
| `js/data.js` | Casas, equipos, ladrones y precios |
| `js/world.js`, `js/view.js`, `js/stage.js` | Casa, animación y render |

Las licencias de modelos, texturas y sonidos están en `creditos.txt`.

## Guardia barrial

![Título de la revisión](docs/capturas/titulo.jpg)

Para tu primera noche, probá con una cámara que mire al frente, magnéticos en las aberturas y una sirena. En **Informe** podés elegir qué hacen los sensores. Si elegís Luces y se corta la energía, el protocolo puede fallar. Una falsa alarma también consume el tiempo de espera. La llamada al 911 queda en tus manos salvo que tengas monitoreo automático.

En **Opciones** podés reasignar once teclas, bajar el movimiento y separar música, efectos, ambiente y voz. Las flechas izquierda y derecha recorren las cámaras. En el **Parte de la cuadra** elegí un incidente y mirá la repetición antes de volver a armar la casa. La línea amarilla sigue al intruso en ese piso. El círculo señala el incidente.

![Vigilancia](docs/capturas/noche.jpg)
![Parte y repetición](docs/capturas/parte.jpg)

La **Guardia del día** abre una casa con presupuesto y semilla comunes. Cambia a medianoche argentina, usa el reloj del equipo y deja intacta la campaña. Podés reiniciarla las veces que quieras. El resultado se comparte como texto. Las medallas se ganan en campaña y quedan guardadas por propiedad.

## Pruebas y distribución

Desde la raíz, con Node 24 y Python 3.12, ejecutá los siguientes comandos.

```sh
node --test tests/*.test.mjs
python tools/build.py
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/browser.py --shots dist/capturas
```

El ZIP de dist contiene el juego estático. Descomprimilo y serví la carpeta con HTTP. En Windows podés usar `py -m http.server 8000`. Abrí [localhost](http://localhost:8000/). Para un host web subí el contenido descomprimido conservando nombres y rutas, con JavaScript servido como módulo y HTTPS para compartir. Necesitás WebGL 2. Los guardados dependen del navegador, el dominio y el puerto.

[Informe de entrega y comparación](docs/entrega.md) · [Simulación](docs/sim.md) · [Arte y rendimiento](docs/arte.md) · [PR 1](https://github.com/facuuurz/Aca-no-entra-nadie/pull/1)
