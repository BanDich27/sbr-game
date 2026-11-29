# Spec: Física con habilidad, obstáculos y salto (directiva 2026-11-29, punto 2)

## B1 · Inercia de giro y derrape (`src/race/racer.js`)
- Función pura exportada `giroEfectivo(manejo, speed, vmaxBase)`: `manejo * (1 - 0.45 * clamp(speed / vmaxBase, 0, 1.4)^2)` (con `vmaxBase = 14 + 8*vel`). Más rápido = peor giro. Se mantiene el factor actual `min(1, |speed|/8)` para velocidades bajas.
- Derrape: si `|giro| > 0.8` y `speed > 0.85 * vmaxBase`, `speed *= 1 - 0.5 * dt` y `r.derrape = true` (para polvo/anim/sonido). La dirección real de movimiento se retrasa respecto al `heading`: `r.dirMov += (heading - dirMov) * min(1, 6*dt)` y la posición avanza según `dirMov` (sensación de deslizar). Con `speed < 6`, `dirMov = heading`.
- Test (`tests/fisica.mjs`): `giroEfectivo` decrece con la velocidad; un giro cerrado a tope reduce la velocidad.

## B2 · Obstáculos (`src/race/obstacles.js`, puro, sin Three)
- `generarObstaculos(stage, track, seed)` determinista (PRNG mulberry32 con `seed = stage.id`). Devuelve `[{ tipo, x, z, r, bajo }]`.
- Tipos por `decor`: playa (roca, tronco), desierto (cactus, roca), montaña (roca grande, árbol, tronco), llanura (valla, árbol), ciudad (carro, valla). `bajo: true` = saltable (tronco, valla, roca pequeña); `r` 0.8-2.5.
- Densidad: ~1 cada 600 u² en campo; sobre el camino muy pocos (1 cada 250 u de camino, siempre `bajo`). Nunca en la parrilla (`< 40 u` de `pts[0]`) ni a `< radioMeta` de la meta.
- Rejilla espacial (celdas de 20 u) para consultas: `obs.cerca(x, z, radio)`.
- Colisión en `Race.update`: si `hypot < o.r + 0.9` y el corredor no está en el aire sobre un `bajo`: empujar fuera; si `speed > 8` → tropiezo: `stands.add(r, {tipo:'stun', restante: 0.6})` (respeta invuln), `speed *= 0.4`, evento `r.tropiezo = 0.6` para anim/cámara.
- Render: `render/obstaclesFx.js` con un `InstancedMesh` por tipo (geometrías low-poly toon compartidas). Integrar con `decor.js`: la decoración puramente visual queda fuera de los 15 u del camino o se convierte en obstáculo.
- Test: generación determinista, ninguno en parrilla/meta, colisión a velocidad aturde.

## B3 · Salto (Espacio, botón táctil "⤒")
- `input.salto` por flanco (keydown sin `repeat`). Requiere en suelo, `stamina > 0.08`; gasta 0.08.
- `r.y`, `r.vy`: `vy = 7`, gravedad 20 → ~0.7 s en el aire, ~1 u de altura. En el aire: sin giro (o 30 %), sin aceleración.
- En el aire se ignoran obstáculos `bajo` y el agua estrecha (ríos con `ancho <= 6`: el corredor no recibe el `vel` de agua si está en el aire).
- IA: salta un obstáculo `bajo` que esté en su sonda frontal a 5-8 u; con `error` según dificultad (Fácil 35 %, Normal 20 %, Difícil 8 %) salta demasiado pronto o no salta. Añadir `error` a `src/data/dificultad.js`.
- Render: el grupo del corredor sube `r.y`.
- Test: salto gasta resistencia, aterriza, y un salto bien temporizado evita el tropiezo con un tronco.

## B4 · Resistencia con más profundidad
- `r.fatiga` (0-1) sube 0.05/s mientras se esprinta y baja 0.03/s sin esprintar; el gasto de sprint se multiplica por `1 + fatiga` y la recuperación por `1 - 0.5*fatiga`. Esprintar todo el rato debe acabar más lento que dosificar (test que compare ambas estrategias en la etapa 1).
- El terreno (`terreno.resist`) ya multiplica el gasto (A2).

## Criterios
- La IA termina las 5 etapas sin atascarse (test). Build y tests en verde.
