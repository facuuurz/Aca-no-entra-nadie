# Auditoría inicial

Punto de partida: `mejora/guardia-integral` en `c583e43`, que contiene todo `main` y todo `feature/guardia-barrial`. El PR #1 estaba abierto, sin conflictos y con la CI aprobada. La etiqueta local `base-pre-expansion` marca ese estado.

| Problema | Causa encontrada | Dónde se resolvió |
|---|---|---|
| Andar robótico | Velocidad constante entre centros de celda y dibujo sin interpolar | [Físicas](fisicas.md) |
| Atravesar muebles | Cada mueble bloqueaba una celda de 50 cm sin importar su tamaño | [Físicas](fisicas.md) |
| Arresto instantáneo | El ladrón cambiaba de estado y desaparecía a los nueve segundos | [IA](inteligencia-artificial.md) |
| Perro adivino | Elegía al ladrón más cercano del jardín sin verlo ni oírlo | [IA](inteligencia-artificial.md) |
| Barra de miedo que desaparece | La misma barra mostraba `prog` o `fear`, se ocultaba al huir y todo el cartel se iba cuando `seen` llegaba a cero | [Interfaz](interfaz.md) |
| Mejorar una cámara mejoraba todas | `save.tech[tipo]` era global | [Mejoras](mejoras.md) |
| Camas en el medio del cuarto | Muebles puestos a mano, sin medidas | [Propiedades](propiedades.md) |
| Luces navideñas | Guirnalda de `frente()` en `world.js` | Eliminada con sus materiales |
| Bloqueadas con pistas | El botón mostraba "2 pisos" | [Interfaz](interfaz.md) |
