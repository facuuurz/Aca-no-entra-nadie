# Álbum de ladrones

Una figurita por cada uno de los trece ladrones. Se abre con «Álbum» en la portada o desde los resultados.

| Estado | Cuándo | Qué se ve |
|---|---|---|
| Sin ver | Nunca lo echaste ni lo detuviste | Silueta, sin nombre |
| Visto | Se fue con las manos vacías | Retrato gris y apodo |
| Pegada | Lo detuvieron al menos una vez | Retrato, apodo, truco y excusa |

- Los textos están en `js/album.js`. Cada uno tiene 90 letras como máximo.
- Se guarda en la partida: `album: { cacho: [detenciones, espantadas] }`. El campo es opcional y la versión sigue siendo la 3.
- Una partida vieja arranca con el álbum vacío. Un dato roto se descarta y el resto de la partida se conserva.
- Suma solo la campaña, se gane o se pierda la noche. La Guardia del día y la práctica no suman.
- Mientras está abierto no se dibuja la casa de atrás, así los retratos salen antes.
- «Empezar de cero» también lo vacía, porque es parte de la campaña.
