# Spec: combate ligero a caballo (H7) y robo/poderes de partes del Cadáver (H8)

Directiva 2026-11-29: se permite combate **ligero** integrado en la carrera (golpear, bloquear, dash). No es un juego de lucha: no hay vida; los golpes aturden un instante, frenan y roban partes del Cadáver.

## Controles
- **Golpe**: clic izquierdo sobre el canvas (`mousedown` botón 0 con `e.target === renderer.domElement`) o tecla **V**.
- **Bloqueo**: mantener **C**.
- **Dash**: **X**; dirección = −1 si A/←, +1 si D/→, 0 (adelante) si ninguna.
- Táctil (`src/ui/touch.js`): botones «👊» (pulsación) y «🛡» (mantener → `keys.KeyC`), «⇆» dash.

## H7 · `src/race/combate.js` (módulo nuevo, puro, sin Three.js)
Estado por corredor en `src/race/racer.js` constructor: `this.cb = { golpeCd: 0, dashCd: 0, dashT: 0, dashDir: 0, bloqueo: false };`.
```js
export const GOLPE = { cd: 0.8, alcance: 5, cono: 1.2, stun: 0.35, coste: 0.03 };
export const DASH = { cd: 2.5, dur: 0.25, vel: 18, coste: 0.06 };
export function golpear(race, r)     // → 'fallo' | 'bloqueado' | 'golpe' | false (si cd > 0, stun o r.finished)
export function iniciarDash(r, dir)  // → bool
export function actualizarCombate(race, dt) // baja cds, bloqueo cuesta 0.05 resistencia/s
```
- `golpear`: `cb.golpeCd = GOLPE.cd; r.stamina -= GOLPE.coste`; objetivo `race.stands.enConoMejor(r, GOLPE.cono, GOLPE.alcance, false)`.
  - Sin objetivo → evento `{ tipo: 'golpeFallo', racer: r }`.
  - Objetivo con `cb.bloqueo` → `o.stamina -= 0.05`; el atacante recibe `stun 0.3` (rebote); evento `{ tipo: 'bloqueado', racer: o, por: r }`; `ganarSpin(o, 0.1)`.
  - Si no → `race.stands.add(o, { tipo: 'stun', restante: GOLPE.stun })`, `o.speed *= 0.75`, empuje lateral 1.5 u en la dirección `o - r`; evento `{ tipo: 'golpe', racer: o, por: r }`; `ganarSpin(r, 0.1)`; `robarParte(race, r, o)` (H8).
- `iniciarDash`: si `cb.dashCd > 0`, stun o `stamina < DASH.coste` → false. `cb.dashCd = DASH.cd; cb.dashT = DASH.dur; cb.dashDir = dir; stamina -= coste`; si `dir === 0`: `r.speed += 6`.
- `src/race/racer.js` `update` (tras mover x/z): si `cb.dashT > 0`: `cb.dashT -= dt`; si `dashDir !== 0`, desplazar `DASH.vel * dt` en el vector derecho del jinete `(-cos(heading), sin(heading)) * dashDir`. Mientras `dashT > 0` el corredor es intangible para proyectiles.
- Bloqueo: `maxSpeed` ×0.85 si `cb.bloqueo`; sin sprint (`input.sprint` se ignora). En `standSystem.update` (impacto de proyectil): si `t.cb?.bloqueo` → stun ×0.5 y evento `bloqueo`. Si `t.cb?.dashT > 0` → el proyectil no impacta (sigue volando); si pasó a < 3 u, evento `{ tipo: 'esquiva', racer: t }` (una vez por proyectil: `p.esquivado = true`) y `ganarSpin(t, 0.08)`.
- `src/race/race.js` `update`, en estado `carrera` tras los Stands: `actualizarCombate(this, dt)` y por corredor: `r.cb.bloqueo = !!inputs[i]?.bloqueo && !r.fx.stun`; `if (inputs[i]?.golpe) golpear(this, r)`; `if (inputs[i]?.dash !== undefined && inputs[i].dash !== null) iniciarDash(r, inputs[i].dash)`.
- `src/game.js`: pulsos `golpePulse`, `dashPulse` (null o −1/0/1) como `saltoPulse`; `input.bloqueo = !!keys.KeyC`. Visual: disco azul semitransparente (`CircleGeometry(1.4)`, opacidad 0.35) delante del jinete del jugador mientras bloquea; `aviso('¡ESQUIVA!')` al evento `esquiva` del jugador; `shake = 0.15` al recibir golpe.
- IA (`src/race/ai.js`): `golpe` si hay rival en `enConoMejor(r, 1.2, 5)` y `Math.random() < D.agresividad * dt` (nuevo campo en `dificultad.js`: fácil 0.8, normal 1.5, difícil 2.5 por segundo); `bloqueo` si un proyectil ajeno está a < 12 u acercándose y `Math.random() > D.error`; `dash` ±1 aleatorio con prob. `0.5 * (1 - D.error)` en ese mismo caso si no bloquea. Rivales némesis (F7) golpean ×2.
- Audio (`src/audio.js` `evento`): `golpe` (ruido corto grave), `bloqueado` (metálico), `dash` (barrido de viento).

## H8 · Partes del Cadáver: robo y poderes
- `construirPartes` (`src/race/terrain.js`) añade `poder` en orden `['ojos', 'brazo', 'corazon']` a las 3 partes. Nombres para UI: Ojos del Santo, Brazo del Santo, Corazón del Santo.
- `robarParte(race, ladron, victima)` en `src/race/combate.js`: si `victima.partes > 0` y `(victima.roboCd || 0) <= 0`: tomar la última parte con `dueño === victima`, `dueño = ladron`, ajustar contadores `partes`, `victima.roboCd = 5` (se descuenta en `actualizarCombate`), evento `{ tipo: 'robo', racer: ladron, victima, parte }`. Se llama desde el golpe, desde `melee` y desde los impactos de proyectil con stun (`standSystem.update`, si `p.owner.cb`).
- Poderes mientras se tiene la parte (helper `tienePoder(race, r, poder)`):
  - **ojos**: alcance de proyectiles ×1.3 y cono de `melee`/golpe ×1.2.
  - **brazo**: cooldowns de Q/E/F ×0.85 al asignarlos.
  - **corazon**: +0.02 resistencia/s (en `actualizarCombate`).
- HUD: fila de 3 iconos (◉ ojos, ✋ brazo, ♥ corazón) bajo la barra de Spin; apagados si no los tienes. `src/game.js`: aviso «¡PARTE ROBADA!» / «¡TE HAN ROBADO UNA PARTE!» y la parte robada vuelve a ser visible un instante sobre el ladrón (opcional).
- La GC ya suma `2 * partes` con el valor final de `r.partes` (no cambia `stageRun.js`).

## Criterios de aceptación
- `tests/combate.mjs` (añadir al script `test`): golpe a rival a 3 u delante aturde y frena; a 10 u falla; contra rival bloqueando rebota; cooldown impide golpear dos veces en 0.5 s; dash lateral desplaza ~4.5 u a la derecha; proyectil atraviesa a un corredor en dash; robar parte transfiere `dueño` y contadores y respeta `roboCd`.
- `tests/ai.mjs`: la IA sigue terminando las 5 etapas (los golpes no la atascan).
- En partida: puedes empujar y robar partes a un rival al lado; bloquear frena; el dash esquiva un proyectil y muestra «¡ESQUIVA!».
