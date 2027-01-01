# Economía y balance

Los cambios de precios y de fuerza de diciembre de 2026 están en [balance](balance.md), con sus mediciones. Las tablas de abajo son anteriores.

- Una casa se abre al ganar la anterior. La plata y las mejoras se recuperan completas al mudarse.
- El precio de una mejora es por equipo. Ver [mejoras](mejoras.md).
- La banda aprende hasta dos modelos por victoria y les baja 25 % el rendimiento por escalón. Mejorar un equipo compensa ese equipo.
- Los objetos nuevos suben el total de cada casa entre 28 % y 38 %. La derrota depende de qué parte del total se llevan.
- Se ajustaron los topes de pérdida de las casas 6, 7 y 8 y el dinero inicial de las dos últimas, porque ahora cada mejora se paga por equipo.

## Simulación masiva

`node tools/masiva.mjs 10` juega 1.080 noches: 9 casas, 4 estrategias, 3 presupuestos y 10 semillas, con clima, protocolo, demora de respuesta, equipos mejorados y aprendizaje de la banda variados. Resultado del 31/12/2026, antes de darle más fuerza a La Sombra y El Profesor:

- 0 noches colgadas y 0 ladrones sin resolver.
- 90 de 90 guardias diarias ganables con su plata y sus restricciones.
- Una noche llegó al límite de espera del patrullero por tener seis detenidos seguidos. Se amplió el límite.

| Casa, con el presupuesto de referencia | Sensores | Trabas | Guardianes | Mixta |
|---|---:|---:|---:|---:|
| 1 a 6 en orden de campaña | 100 % | 100 % | 100 % | 100 % |
| La casa inteligente | 60 % | 90 % | 100 % | 100 % |
| La mansión del Parque | 70 % | 40 % | 40 % | 70 % |
| El museo secreto | 50 % | 30 % | 30 % | 100 % |

**Qué falta mirar con personas.** El jugador automático sabe dónde poner cada cosa, así que las primeras casas le resultan fáciles incluso con 70 % del presupuesto. No sirve para medir si se divierten ni si se entiende. En el museo la defensa mixta gana siempre y las otras no: es la estrategia más fuerte del final.

Las estatuas de bronce nunca aparecían robadas porque pesaban más de lo que cualquiera podía levantar. Ahora La Sombra y El Profesor pueden, con las dos manos y a paso lento.
