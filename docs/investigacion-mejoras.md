# Investigación de mejoras

Revisado el 31/12/2026. Complementa a [investigacion.md](investigacion.md), que ya cubre motores, físicas, personajes y audio. Acá no se repite nada de eso.

**Cómo se verificó.** Las fechas y licencias salen de cada repositorio con `git`, y los tamaños, del registro de npm. Las páginas web se leyeron directo o a través de un extractor que las resume. En algunos casos ese extractor usó copias guardadas de los últimos días. Antes de pagar algo, confirmá el monto en la página oficial. No se ejecutó código de los repositorios. Las mediciones «propias» se hicieron sobre este juego.

## En un minuto

- El tutorial actual son cinco carteles que se leen. Conviene una noche corta que se juegue, donde cada paso avanza cuando la persona hace la acción.
- WebGPU no conviene hoy. Con muchas mallas sueltas, tarda más por cuadro y mucho más en el primero.
- La primera carga pide 145 archivos y 11,2 MB sin comprimir. Lo que más pesa en un celular es la memoria: unas 280 MB de texturas descomprimidas.
- La racha de días seguidos volvía a cero si faltabas. Ahora se muestra el total de guardias ganadas, que nunca baja.
- itch.io se puede hacer con el paquete actual. Steam y Google Play piden trabajo y pagos previos.

## 1. ¿Qué hacen bien los tutoriales?

La base es [Playful Teaching](https://www.gamedeveloper.com/design/playful-teaching-how-to-create-fun-and-immersive-tutorials), de Zein Okko (2017). Propone nueve puntos. Los que más sirven acá son: que enseñar tenga sentido dentro de la historia, que haya un mentor, sumar una mecánica por vez, dejar equivocarse sin castigo, usar poco texto, permitir saltearlo y dar cada instrucción recién cuando hace falta.

| Juego | Qué dice la fuente | Mi interpretación para este juego |
|---|---|---|
| Plants vs. Zombies | [George Fan](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan) apunta a ocho palabras en pantalla como máximo, prefiere hacer antes que leer y muestra ayudas solo a quien se equivoca. La plata aparece después de diez niveles | Los pasos actuales pasan de quince palabras. En la primera noche sobran el presupuesto, el taller y los filtros |
| Portal 2 | Según Okko, el arma arranca con un solo portal utilizable. Las primeras salas tienen pocas opciones y quien ya sabe pasa rápido | Mostrar una sola tarjeta y una sola entrada floja |
| Civilization VI | Okko cuenta que hay un recorrido guiado opcional, y que al empezar pregunta cuánto sabés para ajustar los avisos | Ofrecer «Primera vez» y «Ya sé jugar» |
| Into the Breach | [Subset Games](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) muestra qué va a hacer cada unidad antes de que actúe. Reemplazó descripciones que no se entendían por animaciones cortas | En la ficha, mostrar el efecto del equipo. En la noche guiada, dibujar el camino que va a tomar el ladrón |
| Kingdom Rush | [David Harlow](https://www.gamedeveloper.com/design/kingdom-rush---the-wonderful-campaign-level-design) señala que la primera oleada, tres duendes contra tres soldados, demuestra sola para qué sirve el cuartel. Casi cada nivel suma uno o dos enemigos y el quinto da un respiro | Un ladrón burro que solo se resuelve con lo que acabás de poner. Después, una novedad por casa |
| Bad North | [PC Gamer](https://www.pcgamer.com/bad-north-is-easy-to-pick-up-but-its-a-fiendish-strategy-game) cuenta que el tiempo se frena al elegir y ubicar tropas, y que la vida se lee por la cantidad de soldados | Frenar la noche guiada hasta que toques el botón pedido |
| They Are Billions | [PC Gamer](https://www.pcgamer.com/they-are-billions-campaign-patch-alters-difficulty-time-limits) informa que, tras una recepción mala, la campaña pasó a una dificultad inicial más accesible y perdió varios límites de tiempo | Es el ejemplo de qué evitar: no apurar ni castigar en la primera noche |

De Kingdom Rush se leyó hasta el nivel 7. Bad North se apoya en una prueba previa al lanzamiento.

**Decisión: noche guiada en la casita de Nati, de dos a tres minutos.**

1. Nati habla por teléfono: «Poné un sensor en la ventana» (el magnético). Solo se puede tocar esa tarjeta y se ilumina la ventana.
2. Cae la noche. Entra un burro por ahí y el sensor suena.
3. El tiempo se frena: «Tocá la sirena». Se asusta y corre.
4. El tiempo se frena otra vez: «Llamá al 911». Lo detienen.
5. El resultado muestra qué funcionó y abre la casa normal con toda la plata.

Reglas: ocho palabras por aviso, ayuda extra solo después de unos segundos sin acción, sin derrota, botón para saltear siempre visible y repetible desde el menú. El taller, los puntos ciegos y las mejoras se explican la primera vez que sirven.

[driver.js](https://github.com/kamranahmedse/driver.js) no hace falta: ilumina elementos de la página, algo que `guia.js` ya hace, y no sabe señalar una ventana dentro de la escena 3D.

## 2. ¿Conviene WebGPU?

**No por ahora.** La comparación publicada en el [foro de three.js](https://discourse.threejs.org/t/webgpurenderer-2x-slower-cpu-and-5-10x-slower-first-frame-than-webglrenderer-on-many-mesh-scenes-r183-same-on-both-backends/91904) es de mayo de 2026, con r183, 4.000 mallas y una RTX 4090 portátil:

| Dibujante | CPU por cuadro | Primer cuadro |
|---|---:|---:|
| WebGLRenderer, el que usa el juego | 4,5 ms | 32 ms |
| WebGPURenderer | 9,7 ms | 167 ms |
| WebGPURenderer sobre WebGL 2 | 10,3 ms | 344 ms |

- **Sigue sin resolverse.** La [incidencia 30560](https://github.com/mrdoob/three.js/issues/30560) figura abierta y con prioridad alta. La causa señalada es que cada objeto maneja su propio bloque de datos. En un Pixel 8a, un mantenedor midió 19 cuadros contra 57 usando el respaldo WebGL 2.
- **Nuestra versión tiene un reporte propio.** Una persona informó en septiembre que en r186 ese respaldo tarda cerca de 31 % más en enviar el trabajo. Es un reporte, no una medición confirmada.
- **Hubo arreglos parciales.** El [historial de three.js](https://github.com/mrdoob/three.js) muestra cambios menores entre junio y diciembre, y la versión actual es r188. No encontré uno que cierre el problema.
- **La compatibilidad mejoró.** [Can I use](https://caniuse.com/webgpu) da 88 % de uso global, con Firefox todavía apagado de fábrica. El resto caería en el respaldo, que es el caso más lento.
- **La descarga crece.** Con los archivos de r188 sin minificar, el dibujante nuevo suma unos 374 kB comprimidos (medición propia).
- **Hay que reescribir.** El juego usa oclusión N8AO, `EffectComposer` y materiales modificados en `stage.js`, `view.js` y `world.js`. La [guía oficial](https://threejs.org/manual/pages/webgpurenderer) describe otro sistema de materiales y de posprocesado.

El juego llega a 974 llamadas de dibujo, no a 4.000. La diferencia real puede ser menor y por eso hace falta medirla acá.

**Medición propia.** En la mansión, con three r186 y sin placa de video, WebGLRenderer tardó entre 21,5 y 23,1 ms por cuadro, y WebGPURenderer sobre WebGL 2, entre 30,3 y 31,5. El primer cuadro pasó de 3,3 a 14 segundos. Sobre WebGPU no hubo un dato válido en este entorno. El detalle está en [rendimiento](rendimiento.md).

**Decisión:** seguir con WebGLRenderer. Volver a mirar cuando se cierre la incidencia 30560 o si aparece una función que WebGL no pueda dar.

## 3. ¿Cómo bajar los tiempos de carga?

Medición propia de la primera casa, con servidor local y navegador de escritorio en tamaño de celular:

| Parte | Archivos | Sin comprimir |
|---|---:|---:|
| Texturas sueltas y cielos | 47 | 3,77 MB |
| Modelos y animaciones | 18 | 3,96 MB |
| three.js y complementos | 20 | 2,72 MB, cerca de 0,62 MB con gzip |
| Código del juego | 54 | 0,62 MB, cerca de 0,23 MB con gzip |
| Página, estilos y letras | 6 | 0,14 MB |
| **Total** | **145** | **11,2 MB** |

Esas texturas ocupan hasta unos 280 MB de memoria gráfica una vez descomprimidas. Es un cálculo por ancho y alto, no una lectura del celular.

| Opción | Qué aporta | Decisión |
|---|---|---|
| Carga por nivel | Ya existe en gran parte: los modelos se piden al abrir cada casa. Falta que el celular pida texturas más chicas | **Hacer.** Guardar versiones de 512 píxeles y usarlas en calidad baja. Pasar de 1.024 a 512 usa la cuarta parte de memoria |
| Precarga de código | El navegador descubre los 54 módulos en cadena. `modulepreload` los anuncia de entrada | **Hacer.** Que `tools/build.py` escriba la lista. No agrega dependencias |
| Minificar | Hoy `vendor` y `js` viajan sin minificar | **Hacer al armar el paquete**, con [esbuild](https://github.com/evanw/esbuild). El código fuente sigue igual |
| Service worker | La segunda visita sale del equipo y puede andar sin conexión | **Hacer a mano**, con un archivo corto: lista con versión, borrado de lo viejo y aviso de actualización |
| meshopt | Comprime geometría y animaciones | **Ya está** en los modelos. No rehacer |
| KTX2 | La textura queda comprimida en la placa. [glTF Transform](https://github.com/donmccurdy/glTF-Transform) indica que PNG, JPEG y WebP pueden usar de 4 a 8 veces más memoria | **Probar después, solo en celulares.** El [decodificador](https://github.com/mrdoob/three.js/tree/dev/examples/jsm/libs/basis) suma unos 260 kB comprimidos y el archivo puede pesar más que WebP |

Si se prueba KTX2, glTF Transform sugiere UASTC para los mapas de relieve y ETC1S para el resto. [Workbox](https://github.com/GoogleChrome/workbox) resuelve el service worker, pero para una lista fija de archivos alcanza con código propio.

**Riesgo:** un service worker mal versionado deja a la gente con un juego viejo. Hay que probar el paso de una versión a la siguiente antes de publicarlo.

## 4. ¿Qué da ganas de volver sin obligar?

**Qué dicen las fuentes**

- Josh Wardle, el autor de Wordle, [explicó](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success) que buscaba un juego de pocos minutos por día. También le incomodaba que un juego empuje a compartir por conveniencia propia.
- [Silverman y Barasch](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive) reunieron siete experimentos con más de 4.000 personas. Una racha intacta motiva, pero destacar una rota baja las ganas de seguir, sobre todo si la persona se culpa.
- En Into the Breach, [perder una unidad no termina la partida](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-). Lo que importa es la ciudad, y por eso conviene arriesgar.

**Decisión para la guardia diaria**, que ya es igual para todos y dura poco:

| Hacer | Evitar |
|---|---|
| Cambiar «días seguidos» por «guardias hechas», un total que nunca baja | Rachas que vuelven a cero y avisos de «la perdiste» |
| Dejar jugar guardias anteriores. `daily(now)` ya arma cualquier fecha | Premios que solo se consiguen hoy |
| Desafíos opcionales por casa: sin sirena, sin perro, con la mitad de la plata | Equipos bloqueados por no entrar |
| Compartir un código con la casa y la defensa para que otro la mejore | Pedir que compartas para seguir |
| Álbum de ladrones: qué hizo cada uno y con qué lo frenaste | Energía, esperas y notificaciones |

La derrota debería dejar algo útil. El resultado puede señalar por dónde entraron y ofrecer reintentar con la misma defensa puesta.

## 5. ¿Qué haría falta para publicarlo?

| Tienda | Costo | Requisitos principales | Situación del juego |
|---|---|---|---|
| [itch.io](https://itch.io/docs/creators/html5) | La página leída no menciona un costo de alta | ZIP con `index.html`, hasta 1.000 archivos, 500 MB en total, 200 MB por archivo y rutas relativas | **Entra hoy:** 244 archivos y 22,8 MB |
| [Steam](https://partner.steamgames.com/doc/gettingstarted/appfee) | USD 100 por juego. No se devuelve, pero se recupera al llegar a USD 1.000 de ingresos ajustados | [Alta](https://partner.steamgames.com/doc/gettingstarted/onboarding) con identidad, banco e impuestos, página «próximamente» dos semanas y revisión de 1 a 5 días | Falta una versión de escritorio |
| [Google Play](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | USD 25 por única vez | Mayor de 18, identidad verificada y [Android 16 (API 36)](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) como destino | Falta manifiesto, íconos y prueba en celulares reales |

**Detalles que cambian el plan**

- En itch.io, un juego que se juega en la página solo puede recibir donaciones. Para cobrar hay que ofrecerlo como descarga.
- Steam aplica 21 días de espera entre el pago y la salida en los primeros títulos. La verificación de impuestos puede llevar hasta 30 días.
- En Google Play, una cuenta personal creada después del 13/11/2023 necesita [12 personas probando durante 14 días seguidos](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en).
- Las partidas viven en el navegador. Entre la web, itch.io y una app no se comparten, así que antes conviene agregar «exportar e importar partida».
- `licencias.md` ya avisa que falta revisar la procedencia archivo por archivo antes de vender.

**Decisión:** itch.io primero, con `butler` para subir cada versión. Google Play después, con [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap), que convierte una web instalable en el paquete que pide la tienda. Steam solo si hay interés demostrado. Para Steam conviene Electron: usa Chromium, el mismo motor que ya se prueba en CI.

No se revisaron la clasificación por edades, el formulario de datos de Google ni los impuestos argentinos.

## 6. ¿Qué aceleraría el desarrollo?

1. **Editor propio de casas.** Las casas son listas de rectángulos y aberturas en `casas.js`. Una página en `tools/` puede dibujar el plano, moverlo con el mouse, correr `auditar.mjs` y copiar el resultado. [LDtk](https://github.com/deepnight/ldtk) y [Tiled](https://github.com/mapeditor/tiled) son buenos editores 2D, pero habría que escribir el conversor y no muestran la casa en 3D.
2. **Panel de ajustes** con [lil-gui](https://github.com/georgealways/lil-gui), solo en modo desarrollo, para mover luces, miedo, ruido y velocidad sin recargar.
3. **Pruebas con casos al azar.** [fast-check](https://github.com/dubzzz/fast-check) puede inventar series de comprar, mover, mejorar y deshacer, y comprobar que la plata siempre cierre.
4. **Comparación de imágenes.** CI ya guarda capturas, pero nadie las compara. [pixelmatch](https://github.com/mapbox/pixelmatch) marca las diferencias. Hay que fijar semilla, hora y cámara.
5. **Accesibilidad automática.** Las pruebas están en Python, así que alcanza con cargar el archivo de [axe-core](https://github.com/dequelabs/axe-core) en la página y revisar menú, taller y resultado.
6. **Diagnóstico gráfico** con [Spector.js](https://github.com/BabylonJS/Spector.js), para ver qué provoca cada llamada de dibujo.

## Opciones evaluadas

El peso es el del paquete npm descomprimido, salvo aclaración. No equivale a lo que descarga quien juega.

### Ya señaladas en el pedido

| Proyecto | Problema que resuelve | Última actividad | Licencia | Tamaño y costo | Decisión |
|---|---|---|---|---|---|
| [Spector.js](https://github.com/BabylonJS/Spector.js) | Ver cada llamada de dibujo | 2026-12 | MIT | 1,4 MB, nada en producción | Usar solo en desarrollo |
| [stats-gl](https://github.com/RenaudRohlinger/stats-gl) | Medir CPU y GPU | 2026-07 | MIT según `package.json`; sin archivo de licencia | 4,6 MB | Usar solo en desarrollo, en celulares reales |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) | Achicar modelos y texturas | 2026-12 | MIT | 0,4 MB más dependencias | Usar solo en desarrollo |
| [meshoptimizer](https://github.com/zeux/meshoptimizer) | Comprimir y simplificar mallas | 2026-12 | MIT | 0,3 MB | El decodificador ya está. Usar el simplificador en desarrollo |
| [KTX-Software](https://github.com/KhronosGroup/KTX-Software) | Crear texturas KTX2 | 2026-12 | Apache-2.0 en general; un archivo de Ericsson no es libre | Programa de escritorio | Alternativa futura, solo para convertir |
| [detect-gpu](https://github.com/pmndrs/detect-gpu) | Elegir calidad según la placa | 2026-12 | MIT | 0,7 MB; baja datos de un tercero salvo que se alojen | Descartar: sus datos no se actualizan desde 12/2025. Mejor medir los primeros segundos |
| [driver.js](https://github.com/kamranahmedse/driver.js) | Recorridos guiados | 2026-11 | MIT | 0,4 MB | Descartar: `guia.js` ya hace lo mismo |
| [Shepherd](https://github.com/shipshapecode/shepherd) | Recorridos guiados | 2026-12 | AGPL-3.0 o comercial | Sin medir | Descartar por licencia |
| [axe-core](https://github.com/dequelabs/axe-core) | Errores de accesibilidad | 2026-12 | MPL-2.0 | 3,4 MB, solo en CI | Usar solo en desarrollo |
| [fast-check](https://github.com/dubzzz/fast-check) | Casos de prueba al azar | 2026-12 | MIT | 0,5 MB, solo en CI | Usar solo en desarrollo |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) | Auditar la carga | 2026-12 | Apache-2.0 | 19,6 MB | Usar solo en desarrollo, a mano |
| [Workbox](https://github.com/GoogleChrome/workbox) | Service worker | 2026-09 | MIT | 0,5 MB la herramienta de armado | Descartar: alcanza un archivo propio |
| [Tone.js](https://github.com/Tonejs/Tone.js) | Música interactiva | 2026-12 | MIT | 5,4 MB | Descartar: el juego ya mezcla con Web Audio |
| [ZzFX](https://github.com/KilledByAPixel/ZzFX) | Efectos sintéticos | 2026-12 | MIT | Menos de 1 kB comprimido, según el autor | Descartar: el sintetizador propio cubre lo mismo |
| [Capacitor](https://github.com/ionic-team/capacitor) | App con los archivos adentro | 2026-12 | MIT | 0,4 MB más el proyecto Android | Alternativa futura, si Bubblewrap no alcanza |
| [Tauri](https://github.com/tauri-apps/tauri) | Versión de escritorio | 2026-12 | Apache-2.0 o MIT | Usa el navegador del sistema | Descartar: obliga a probar gráficos en varios motores |
| [Electron](https://github.com/electron/electron) | Versión de escritorio | 2026-12 | MIT | Lleva Chromium entero | Alternativa futura, para Steam |

### Agregadas en esta búsqueda

| Proyecto | Problema que resuelve | Última actividad | Licencia | Tamaño y costo | Decisión |
|---|---|---|---|---|---|
| [esbuild](https://github.com/evanw/esbuild) | Minificar el paquete | 2026-08 | MIT | Nada en producción | **Incorporar** al armado |
| [butler](https://github.com/itchio/butler) | Subir solo los cambios a itch.io | 2026-12 | MIT | Programa de consola | **Incorporar** al publicar en itch.io |
| [lil-gui](https://github.com/georgealways/lil-gui) | Ajustar valores en vivo | 2025-10 | MIT | 0,2 MB, fuera del paquete | Usar solo en desarrollo |
| [Tweakpane](https://github.com/cocopon/tweakpane) | Lo mismo, más completo | 2026-03 | MIT | 0,4 MB | Descartar: alcanza lil-gui |
| [pixelmatch](https://github.com/mapbox/pixelmatch) | Comparar capturas | 2026-11 | ISC | 37 kB, solo en CI | Usar solo en desarrollo |
| [Lost Pixel](https://github.com/lost-pixel/lost-pixel) | Pruebas visuales completas | 2026-04 | MIT | 0,5 MB | Descartar: para pocas capturas alcanza pixelmatch |
| [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | Detectar modelos rotos | 2026-11 | Apache-2.0 | 0,4 MB, solo en CI | Usar solo en desarrollo |
| [instanced-mesh](https://github.com/agargaro/instanced-mesh) | Repetir objetos con descarte y niveles de detalle | 2026-11 en npm | MIT | 0,9 MB, por medir | Alternativa futura, si un celular real se queda corto |
| [batched-mesh-extensions](https://github.com/agargaro/batched-mesh-extensions) | Descarte y detalle en lotes de mallas distintas | 2026-06 | MIT | 0,5 MB, versión 0.0.12 | Descartar por ahora: muy temprana |
| [Mediabunny](https://github.com/Vanilagy/mediabunny) | Crear MP4 en el navegador | 2026-12 | MPL-2.0 | 12 MB; solo se incluye lo usado | Alternativa futura: el clip actual ya graba con `MediaRecorder` |
| [GoatCounter](https://github.com/arp242/goatcounter) | Visitas sin cookies | 2026-09 | EUPL modificada | 3,5 kB según el autor | Alternativa futura: saber en qué paso abandonan el tutorial. Decide el dueño |
| [Umami](https://github.com/umami-software/umami) | Visitas y eventos sin cookies | 2026-12 | MIT | Pide servidor y PostgreSQL | Descartar: demasiado mantenimiento |
| [i18next](https://github.com/i18next/i18next) | Traducciones | 2026-12 | MIT | 0,6 MB | Alternativa futura, si se traduce para Steam |
| [nipple.js](https://github.com/yoannmoinet/nipplejs) | Joystick táctil | 2026-05 | MIT | 0,5 MB | Descartar: no se maneja un personaje |
| [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap) | Llevar la web a Google Play | 2026-12 | Apache-2.0 | 0,2 MB, nada en la web | Alternativa futura, primera opción para Android |
| [steamworks.js](https://github.com/ceifa/steamworks.js) | Logros de Steam desde JavaScript | 2025-09; npm sin cambios desde 08/2024 | MIT | 8,9 MB | Alternativa futura, revisando antes si sigue vivo |
| [LDtk](https://github.com/deepnight/ldtk) y [Tiled](https://github.com/mapeditor/tiled) | Editar planos 2D | 2026-10 y 2026-12 | MIT; Tiled combina GPL, BSD y Apache | Programas de escritorio | Descartar: conviene una página propia |
| [Pascal Editor](https://github.com/pascalorg/editor) | Diseñar edificios en 3D | 2026-12 | MIT | 16 MB solo el núcleo; usa React y WebGPU | Descartar: otro formato y otro motor |

## Recomendaciones, en orden

| # | Qué hacer | Beneficio para quien juega | Esfuerzo |
|---:|---|---|---|
| 1 | Noche guiada jugable en la casita de Nati | Muy alto: entiende el juego en tres minutos | Medio |
| 2 | Cambiar la racha por un total que no baja | Alto: faltar un día no castiga | Muy bajo |
| 3 | Precarga de módulos y paquete minificado | Alto: entra antes en redes lentas | Bajo |
| 4 | Texturas de 512 en calidad baja | Alto en celulares: menos memoria y descarga | Bajo |
| 5 | Guardias anteriores y desafíos por casa | Alto: más para jugar sin apuro | Bajo a medio |
| 6 | Service worker propio con aviso de versión | Medio a alto: la segunda visita es rápida | Medio |
| 7 | Mostrar el efecto del equipo en su ficha | Medio a alto: se entiende sin leer | Medio |
| 8 | Exportar e importar partida, y código de defensa | Medio: no perder avances y desafiar a otros | Medio |
| 9 | Publicar en itch.io | Medio: llega gente nueva | Bajo, con cuenta del dueño |
| 10 | Pruebas al azar, visuales y de accesibilidad en CI | Indirecto: menos errores | Medio |
| 11 | Editor propio de casas | Indirecto: más casas y mejores | Alto |
| 12 | Probar KTX2 en celulares reales | Por confirmar | Medio a alto |

**Qué falta comprobar:** tiempos y memoria en celulares físicos, si la noche guiada se entiende con personas que nunca jugaron y la comparación propia de WebGPU.
