# Práctica sin límite de plata

Se abre desde la portada. Permite jugar cualquier casa abierta con $100.000 y todos los equipos que esa casa admite.

## Cómo se aísla

- Usa el mismo camino que la Guardia del día: `G.daily` con una partida propia. Con `G.daily` puesto, `persist()` no escribe.
- `turnoLibre(id)` marca `libre: 1`. Con esa marca los resultados no anotan puntos, racha, medallas ni figuritas.
- Al salir se recarga la página, igual que en la diaria. La campaña se lee otra vez de lo guardado.
- Las casas bloqueadas no muestran ni el nombre.

## Salidas

«Salir de la práctica» en el armado y en los resultados, o «Volver al inicio» en el menú. De noche hay que abandonar primero.

## Diferencias con la campaña

La banda no aprendió nada de vos, así que los equipos rinden completo. Repetir la noche conserva la defensa puesta. Al salir se pierde.
