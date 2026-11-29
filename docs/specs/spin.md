# Spec: barra de Spin (H2), definitivo con G (H3) y maestría (H2b)

La Rotación de acero es un recurso: sube con buenas acciones, potencia las habilidades y, llena, permite el definitivo (G). Depende de `moveset.md` (slot 3 = `definitivo`).

## H2 · Barra de Spin
- `src/race/racer.js` constructor: `this.spin = 0; this.spinGanado = 0; this.maestria = 0;`. `src/race/race.js` constructor (reset por corredor): `r.spin = 0; r.spinGanado = 0`.
- `src/stands/standSystem.js`: exportar `ganarSpin(r, v)`:
  `if (!r || r.spin === undefined) return; const g = v * (1 + 0.15 * (r.maestria || 0)); r.spin = Math.min(1, Math.max(0, r.spin + g)); if (g > 0) r.spinGanado += g;`
- Fuentes (valores exactos):
  | Acción | Dónde | Spin |
  |---|---|---|
  | Galope rítmico acertado | `src/game.js` handler de Shift, rama `ok` | +0.06 |
  | Galope fuera de ritmo | mismo handler, rama else | −0.02 |
  | Roce sin chocar | `race.js` `colisionObstaculos`, rama roce | +0.05 |
  | Proyectil propio que acierta (sin bloqueo) | `standSystem.update`, bucle de impacto: `ganarSpin(p.owner, 0.12)` | +0.12 |
  | `melee` que acierta | caso `melee` de `aplicar` | +0.10 |
  | Bloqueo con 20th Century Boy | rama `bloqueo` del impacto | +0.15 |
  | Parte del Cadáver recogida | `race.js` `recogerPartes` | +0.25 |
  | Recibir un aturdimiento (`add` con tipo `stun` aceptado) | `StandSystem.add` | −0.10 |
  Rivales IA ganan Spin por las mismas vías (salvo el ritmo, que es solo del jugador).
- Potencia: `pot = 1 + 0.3 * r.spin` al activar (leer antes de aplicar). Multiplica: `stun` de proyectiles y `melee`, `alcance` de proyectiles, y el bonus de `speedMult` (`v' = 1 + (v - 1) * pot`, solo si `v > 1`). No toca `invuln` ni `staminaRestore`.
- HUD (`src/ui/hud.js`): barra `#h-spin` justo bajo la de resistencia (`#h-bar`), mismo ancho, fondo `#0007`, relleno con degradado `linear-gradient(90deg,#b8860b,#ffd700,#fff6b0)` y texto pequeño «SPIN». Al llegar a 1: clase `.llena` con brillo pulsante (`box-shadow` dorado, `animation 0.6s infinite alternate`; sin animación si `reducirDestellos`) y etiqueta «G: DEFINITIVO».

## H3 · Definitivo (tecla G)
- `ready(r, 3)` exige además `r.spin >= 1`. `activar(r, 3)`: al terminar con `ok`, `r.spin = 0` (sin cooldown). Grito `shout` con `t: 1.6` y bandera `definitivo: true` en el evento `activar`.
- `src/game.js`: KeyG → `movPulse = 3` (mismo canal que Q/F de `moveset.md`). `src/ui/touch.js`: botón `G` dorado (`right:178px;bottom:252px`) visible solo con `player.spin >= 1` (se pasa una función `visible()` o se actualiza desde `frame`).
- HUD: 4.ª casilla en `#h-moves` con borde dorado; capa de "cooldown" = `(1 - spin) * 100 %`.
- IA (`src/race/ai.js`): si `r.spin >= 1` y `race.stands.aiWants(r, 3)` → `mov = 3` (prioridad sobre Q/F).
- Juice mínimo aquí (el resto en H8): `aviso('¡DEFINITIVO! ' + nombre)` en `src/game.js` cuando el evento `activar` del jugador trae `definitivo`.

## H2b · Maestría del Spin (necesita `progresion.md`)
- Al mostrar resultados, sumar `player.spinGanado` a `perfil.spinXp` (ver `aplicarRecompensa`).
- `nivelMaestria(spinXp)`: 0 «Rotación» (<30), 1 «Rotación de acero» (≥30), 2 «Rotación perfecta» (≥100), 3 «Golden Spin» (≥250). Exportarla en `src/perfil.js`.
- En `src/game.js`, tras crear `player`: `player.maestria = nivelMaestria(perfil.spinXp)`. Rivales: `maestria` = 0 fácil, 1 normal, 2 difícil (campo `maestria` en `src/data/dificultad.js`).
- Golden Spin (nivel 3): el definitivo dura +50 % (`duracion * 1.5` en `aplicar` si `slot === 3 && r.maestria >= 3`) y la barra se pinta en dorado puro con destellos.
- Menú: mostrar el nombre del nivel de maestría junto al rango.

## Criterios de aceptación
- Tests nuevos en `tests/stands.mjs`: `ganarSpin` respeta [0,1] y la maestría; un proyectil que acierta sube el Spin del dueño; `ready(r, 3)` es false con spin 0.99 y true con 1; `activar(r, 3)` deja spin a 0; con spin 1 el stun aplicado es ×1.3.
- En partida: la barra sube al ir al ritmo, rozar y acertar; llena, brilla y G lanza el definitivo una vez.
- `npm run build && npm test` en verde; `tests/balance.mjs` sigue sin un ganador absoluto (si se rompe, bajar `pot` a 0.2 y anotarlo en DECISIONS.md).
