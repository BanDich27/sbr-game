# Spec: Efectos con identidad propia por Stand

## Qué
`render/standFx.js` usa la misma figura genérica (cilindro+icosaedro) para casi todos y un proyectil esfera único. La directiva pide que cada Stand sea identificable de un vistazo. Rehacer los efectos por Stand manteniendo el pool (sin crear mallas por frame).

## Cómo
Mapa `FX` por id de Stand/técnica en `src/render/standFx.js` (o `src/render/standFxDefs.js`) con `{ figura(), proyectil(), alActivar(racer), update(dt) }`. Estilo toon (`toonMat` + contorno grueso en la figura), colores de `visual`.

| Stand | Figura | Activación / efecto |
|---|---|---|
| Tusk (Johnny) | Criatura pequeña rosa con estrellas; tamaño crece con el Act (0.5→1.1) | Proyectil = uña giratoria (disco plano, rota rápido) y estela de puntos; Act 4: espiral dorada alrededor del proyectil |
| Ball Breaker (Gyro) | Figura dorada tipo armadura con esfera en el pecho | Esfera de acero con dos anillos dorados girando; al activar, anillos concéntricos dorados en el suelo (espiral áurea de 8 segmentos) |
| Scary Monsters (Diego) | Dinosaurio (ya existe) | Durante los 5 s, el modelo de Diego se tiñe verde y aparece una cola triangular tras el caballo; huellas de garra (decals simples) |
| Oh! Lonesome Me (Mountain Tim) | Cuerda con trozos separados | Línea (THREE.Line) entre Tim y el objetivo durante `duracion`, discontinua |
| Cream Starter (Hot Pants) | Spray | Nube rosada de 12 partículas sobre el caballo, sube y se desvanece |
| Hey Ya! (Pocoloco) | Animador pequeño con brazos arriba | Texto flotante según suerte: "¡Suerte!" / "¡Gran suerte!" / "¡¡JACKPOT!!" (sprite) y estrellas |
| 20th Century Boy (Magent) | Armadura | El jinete queda envuelto en una cáscara gris metálica (malla escalada sobre el modelo) mientras dura `invuln` |
| D4C (Valentine) | Conejo humanoide (ya existe) | Destello azul-blanco en ambas posiciones + bandera de EE. UU. estilizada (plano rayas rojo/blanco) que "pasa" entre los dos durante 0.4 s |
| Wrecking Ball (Wekapipo) | Sin figura | Bola de acero con mini-satélites (3 esferas pequeñas orbitando) |

- Figura detrás del corredor con animación propia (bob vertical, giro, escala de entrada 0→1 en 0.15 s y salida con fade).
- El grito en pantalla (`shout`) usa el color del Stand (texto latino, sin tipografías oficiales).
- Pool: máximo 1 figura por corredor, proyectiles por tipo creados bajo demanda y reutilizados.
- `dispose()` libera todo lo nuevo.

## Aceptación
- En `?galeria` añadir modo `?galeria=stands` que muestra las 9 figuras en fila con su efecto en bucle.
- `tests/render.mjs`: cada Stand activo y `wrecking_ball` tiene entrada en `FX`; activar 50 veces no crea mallas nuevas tras la primera (contar `scene.children`).
- `dispose()` deja la escena sin hijos de StandFx.
