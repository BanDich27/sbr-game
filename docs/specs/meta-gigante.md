# Meta gigante y celebración (directiva 2026-11-29, tareas G12-G13)

## G12 Monumento de meta por etapa (`src/render/meta.js`, lo usa `Track.build` en vez de los arcos/mástil actuales de meta)
- `buildMeta(stage, meta, tangente) → Group`, centrado en `track.meta`, orientado según la tangente final del camino. El arco de paso (zona de llegada) cubre el ancho del camino; el monumento puede ser mucho más grande (60-120 u de alto).
- Visible desde cualquier punto: materiales con `fog: false` (solo las piezas del monumento) y `camera.far` ≥ 1500 (en `game.js`). Silueta simple y reconocible (pocas mallas grandes: ≤ 30 mallas en total, fusionar lo estático con `mergeGeometries`).
- Siluetas por etapa (`stage.decor`):
  - playa (E1): gran ARCO de Steel Ball Run de 2 pilares (~70 u) con travesaño, cartel "STEEL BALL RUN" (CanvasTexture) y 6-8 banderas ondeando arriba.
  - desierto (E2): arco de roca natural tipo mesa con banderas en lo alto y un mástil enorme.
  - montana (E3): torre vigía de madera (~90 u) con plataforma, banderas y faro en la cima.
  - llanura (E4): torre-molino gigante / silo con bandera y gradas de troncos.
  - ciudad (E5): PUERTA DE LA CIUDAD de Nueva York: arco triunfal monumental (~100 u) de piedra clara con columnas y bandera de EE. UU. enorme encima.
- Baliza: conserva la columna de luz existente (pásala a meta.js) dentro/encima del monumento, más ancha (r 5) y alta (200 u), `fog: false`. La brújula y el minimapa ya apuntan a `track.meta`: no cambian.
- Las banderas ondean (rotación/escala en `update(t)` del grupo; sin geometría nueva por frame).
- La salida conserva su arco actual.

## G13 Celebración al cruzar la meta
- Gradas de público a ambos lados del tramo final: `InstancedMesh` de figuras simples (cápsula + cabeza, 60-120 instancias, colores variados) que saltan con fase aleatoria; brazos arriba cuando alguien cruza.
- Al cruzar el JUGADOR (y más pequeño al cruzar el primero): confeti (pool de 200 quads de colores, gravedad y giro, 3 s) y fuegos artificiales (4-6 estallidos de sprites aditivos sobre el monumento, 2 s), sonido de vítores/explosiones con `sfx` (síntesis WebAudio).
- `reducirDestellos`: sin fuegos (solo confeti) y sin parpadeos.
- Los efectos viven en `render/meta.js` (`celebrar(tipo)`), llamados desde `game.js` al detectar `finished`.

## Criterios de aceptación
- Desde la salida de cada etapa se ve el monumento en el horizonte (QA: captura en la salida de E1 y E5).
- FPS sin caída apreciable (≤ 30 mallas del monumento; partículas en pool).
- Test en `tests/` que construye `buildMeta` para las 5 etapas sin error (con stub de canvas como el resto de tests de render) y cuenta mallas ≤ 30.
