# Inteligencia artificial

## Ladrones

Conocen el plano de la casa y la lista de cosas de valor. Las defensas las descubren al verlas y quedan en su memoria. Eligen objetivo por valor, distancia, tiempo para levantarlo y peso. Un objeto que supera su fuerza no entra en la cuenta, y uno de dos manos lo dejan para cuando no llevan nada.

- **Burros**: se tropiezan, estornudan, se sacan selfies y se entregan fácil.
- **Mañosos**: van agachados mientras no los vieron. Pueden zafarse una vez de la policía.
- **Vivos**: cambian de plan al ver una cámara y casi no se entregan.

Si a uno se le cae algo dentro del terreno, otro puede levantarlo. Si se cae en la vereda, ya es tuyo.

## Perro y gansos

No saben dónde están los ladrones. Un guardián se entera de tres maneras:

| Sentido | Perro | Gansos |
|---|---|---|
| Vista | Hasta su alcance, 100° a cada lado, sin paredes en el medio | Igual |
| Oído | 6 m si camina, 10 m si corre, menos de 3 m si va en medias | 5 m como base |
| Olfato | 3 m | No |

Además oyen ruidos puntuales: golpes contra una puerta, un vidrio roto, un estornudo o una caída.

| Estado | Qué hace | Pasa a |
|---|---|---|
| Descansa | Se sienta o duerme. Dormido ve menos | Patrulla cada tanto |
| Patrulla | Camina y se para a olfatear | Vuelve |
| Investiga | Trota hasta donde oyó el ruido | Sospecha o vuelve |
| Sospecha | Se planta mirando y se acerca de a poco | Alerta o vuelve |
| Alerta | Ladra en el lugar | Persigue |
| Persigue e intercepta | Corre. Si el ladrón corre, apunta adonde va a estar | Sospecha al perderlo |
| Vuelve | Trota a su lugar | Descansa |

El Rubén usa los mismos sentidos. Cuando detiene a alguien lo esposa y lo deja de rodillas. Al final de la noche pasa un móvil a buscarlo.

## Policía

Abre puertas y portón, no trepa medianeras ni rompe ventanas. Corre hacia el tramo del recorrido donde va a estar el ladrón. Cada arresto pasa por fases: manos arriba, esposas, escolta y entrada al auto. Si queda alguien suelto, deja al detenido de rodillas y sigue la persecución. En la puerta del patrullero espera su turno. La plata del arresto se cobra una sola vez, al rendirse.

`tests/fisica.test.mjs` comprueba que todos los detenidos terminen en el auto, a 52 cm del policía al esposar y con la misma orientación.
