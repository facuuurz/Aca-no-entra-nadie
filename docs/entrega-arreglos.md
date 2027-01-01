# Entrega de arreglos, balance y animaciones

Rama `mejora/arreglos-y-balance`, montada sobre `mejora/tutorial-jugable`. 31 de diciembre de 2026.

| Criterio | Estado | Evidencia |
|---|---|---|
| La noche arranca en las nueve casas con cualquier equipo | Hecho | `equipos.test.mjs`, y la Quinta con 47 equipos en el navegador |
| Un error al empezar no congela el juego | Hecho | Vuelve al armado con todo intacto. Se probó provocando una falla |
| Ningún personaje dentro de una pared | Hecho | Era el caminante de la portada. Al trepar, el cuerpo se separa del muro |
| Uso, ventaja y debilidad siempre visibles | Hecho | [Ficha](capturas/ui-ficha.jpg), prueba sobre los 62 |
| Equipos que una casa no puede usar | Hecho | [Reja de claraboya en lo de Mariano](capturas/ui-claraboya.jpg) |
| Perro con debilidades y que no gana solo | Hecho | [Balance](balance.md) |
| Tabla de los 62 equipos | Hecho, con pocas noches | [Balance](balance.md) |
| Nadie llega con la policía | Hecho | `arreglos.test.mjs` en cuatro casas |
| Bajar de una pared en menos de un segundo | Hecho | Entre 0,40 y 0,88 s. Antes, hasta 11 |
| Trepar y bajar naturales | Hecho en muro, reja y caño | [Grabación](videos/trepar.mp4). Escalera y ventana ya tenían su animación |
| Todos saltan el murete | Hecho | [Imagen](capturas/salto-murete.jpg), prueba en cuatro casas |
| Partidas guardadas | Hecho | Las mismas pruebas de guardado |

## Para tener en cuenta

- Quien tenga equipos que bajaron de precio recupera el precio nuevo al venderlos.
- Los perros y gansos que ya estaban puestos siguen aunque sean más de dos.
- El balance se midió con un jugador automático.
- No se probó en celulares reales, Firefox ni Safari.

## Grabaciones

[Trepar y bajar](videos/trepar.mp4), [caminata](videos/caminata.mp4), [persecución y arresto](videos/persecucion.mp4), [barra de miedo](videos/miedo.mp4), [mejoras](videos/mejoras.mp4) y [guardia del día](videos/diaria.mp4). Van a 12 cuadros por segundo porque se dibujaron sin placa de video.
