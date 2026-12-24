# Cómo conducen los rivales (`src/race/conductor.js`)

Se usa en las 7 etapas. La Arena y las pistas con camino de los tests usan `porCamino` (`race/ai.js`).

1. **Plan.** Grafo de rutas de `piezas.js` (salida → huecos → meta). Cada rival elige la cadena más barata: metros + cruce (el vado cuesta más, el salto menos) + su gusto + 22 por cada rival que ya vaya por ahí. Las rutas elegidas se unen en una línea con rumbo, curvatura y holgura a cada lado. `preparar(race)` lo deja hecho en la carga.
2. **Carril.** Cada ~0,2 s puntúa 9 posiciones a lo ancho: su carril, el interior de la curva, rivales a los que alcanza (rodear), rivales al mismo ritmo (rebufo), tiras de turbo, manadas, rocas y proyectiles.
3. **Manos.** Mira a un punto por delante (6,5 u + 0,36 × velocidad), frena solo si la curva no cabe y derrapa con la misma mecánica que el jugador. Los despistes dependen de `error`.
4. **Líos.** Fuera de su línea vuelve a la más cercana que vea; parado 1,3 s busca salida; recolocarlo es el último recurso (4 s, u 8 s si el jugador lo ve).
5. **Ritmo.** `hueco()` da a cada rival una distancia respecto al jugador (+48 a −42 u, que se cierra al final). `frena` y `caza` (`data/dificultad.js`) dicen cuánto cede o aprieta.

Medido con `scripts/equilibrio.mjs` en Normal: jugador novato 6,6.º de media, medio 5.º, bueno 1,1.º.
Antes → ahora por rival y carrera: choques 2-6 → 0-1; recolocaciones 1-2,4 → 0.
