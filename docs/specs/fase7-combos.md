# P3 Combos de Stand
Objetivo (directiva Roblox): premiar encadenar movimientos distintos en vez de pulsar E en cuanto sale.

## Reglas
- `r.combo = { n: 0, t: 0, ultimo: -1 }` en `StandSystem.init`.
- Al **acertar** (impacto de proyectil, melee, `swap`, efecto aplicado a un rival) con el slot `s`: si `s !== combo.ultimo` y `time - combo.t <= 1.5`, `n++`; si no, `n = 1`. Guarda `ultimo = s`, `t = time`.
- Fallar o recibir un stun reinicia `n = 0`.
- Potencia: `pot *= n >= 3 ? 1.3 : n === 2 ? 1.15 : 1` (se suma al multiplicador de Spin ya existente en `activar`). En x3: `ganarSpin(r, 0.1)` extra.
- El definitivo (slot 3) cuenta como movimiento distinto y, si llega con `n >= 2`, dura +1 s.
- Evento `{ tipo: 'combo', racer, n }` cuando `n >= 2`. `game.js` (jugador): letrero «¡COMBO x2!» / «¡COMBO x3!» con el mismo estilo que el letrero de Stand (H9) y un acorde ascendente. Récord de mejor combo en `r.mejorCombo` (lo usa P4).

## IA
- En dificultad Difícil, tras acertar, la IA prioriza un slot distinto disponible si hay objetivo; en Normal con probabilidad 0.4; en Fácil nunca.

## Tests (`tests/stands.mjs` o nuevo `tests/combos.mjs`)
- E acierta y luego Q acierta a 1 s → `n = 2`; repetir E → `n = 1`; dejar pasar 2 s → `n = 1`.
- La potencia de x3 es ×1.3 respecto a x1 con el mismo Spin.
- `tests/balance.mjs` sigue cumpliendo (ningún corredor > 50 % de victorias).
