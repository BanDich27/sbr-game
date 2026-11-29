# Spec: encuentros de Stand / jefes (H10)

Blackmore, Ringo y Sandman como encuentros con patrones (a lo Roblox), centrados en el jugador. Requiere `combate.md` (golpe) y `moveset.md`. Sustituye a los peligros pasivos de Catch the Rainbow y Mandom.

## Datos (`src/data/stages.js`)
Campo nuevo `jefe` por etapa: etapa 2 `'sandman'`, etapa 3 `'blackmore'`, etapa 4 `'ringo'`; resto `null`. Se mantiene `zona`.

## `src/race/jefes.js` (módulo nuevo, puro)
```js
export const JEFES = {
  blackmore: { nombre: 'Blackmore', stand: 'Catch the Rainbow', vida: 3, radio: 2.5, color: 0x80c0ff },
  ringo:     { nombre: 'Ringo Roadagain', stand: 'Mandom', vida: 3, radio: 2.0, color: 0x606060 },
  sandman:   { nombre: 'Sandman', stand: 'In a Silent Way', vida: 3, radio: 2.0, color: 0xd9b25a },
};
export class Jefe { constructor(race, id); update(dt); dañar(n, por); }  // estado: 'espera' | 'activo' | 'derrotado' | 'superado'
```
- Posición: `race.track.pointAt((zona[0] + zona[1]) / 2)`, desplazado 6 u a un lado del camino. Objeto con `{ x, z, t: 0, jefe: true }` para poder ser `owner` de proyectiles (`standSystem` solo lee `x/z` del owner; proteger cualquier acceso a `owner.st`/`owner.cb` con `?.`).
- **Activación**: jugador (`race.racers[0]`) a < 60 u → `'activo'`, evento `{ tipo: 'jefe', id, fase: 'inicio' }`. Si el jugador lo deja > 90 u atrás (en `t`) → `'superado'` (sin recompensa).
- **Daño**: el jefe recibe 1 de daño por golpe del jugador (`golpear` con objetivo: incluir al jefe como candidato en `enConoMejor` es invasivo; en su lugar, en `golpear`, si `race.jefe?.estado === 'activo'` y el jefe está en el cono → `race.jefe.dañar(1, r)`), por proyectil del jugador que pase a < `radio` (comprobar en `Jefe.update` recorriendo `race.stands.proyectiles` con `owner === player`; el proyectil se elimina) y por `melee` del jugador en alcance. Invulnerable 0.6 s tras cada daño. Vida 0 → `'derrotado'`, evento `{ tipo: 'jefe', id, fase: 'derrota' }`.
- **Patrones** (temporizadores en s; proyectiles en `race.stands.proyectiles` con `owner: jefe`, `alcance 80`, `radio 1.5`):
  - **Blackmore** (se mueve a 0.9× la velocidad del jugador manteniéndose 25 u por delante dentro de la zona): cada 3 s, abanico de 5 gotas hacia el jugador (abanico 0.18, vel 45, stun 0.6). Cada 8 s, «lluvia suspendida»: 8 gotas estáticas (vx=vz=0, `alcance` = 4 s × 1) en círculo de 6 u alrededor del jugador con aviso 0.8 s antes (evento `jefe-aviso` con x/z para dibujar círculos rojos).
  - **Ringo** (quieto, duelo): cada 2.5 s, 3 balas apuntadas con anticipación (`player.x + sin(dirMov)·speed·0.4`), vel 70, stun 1.0, separadas 0.15 s. Si dos balas aciertan al jugador → Mandom: rebobinar 6 s (reutilizar `hazards.hist`, que ya graba la historia; mover el disparo del rebobinado de `Hazards` a una llamada `hazards.rebobinar()`) una sola vez por carrera. El peligro `mandom` automático se elimina.
  - **Sandman** (el rival IA Sandman se convierte en el jefe si existe y no es el jugador; si el jugador es Sandman, no hay encuentro): mientras está activo su IA lo mantiene a 15-30 u del jugador; cada 2 s, 3 «cuchillas de sonido» en abanico 0.25 (vel 55, stun 0.5, manejoMult 0.5 durante 2 s). Derrotarlo lo aturde 3 s y termina el encuentro (sigue corriendo después).
- `Race`: `this.jefe = stage.jefe ? new Jefe(this, stage.jefe) : null`; `update` en `carrera` → `this.jefe?.update(dt)`. `Hazards`: quitar Catch the Rainbow y Mandom como peligros pasivos solo cuando haya `jefe` en esa etapa (los datos `peligro` se mantienen para las gotas estáticas de la zona, que siguen).
- **Recompensa** al derrotar: aparece una parte del Cadáver extra en su posición (`race.partes.push({ x, z, r: 5, dueño: null, poder: 'corazon' })`; `game.js` crea su malla al ver el evento), `ganarSpin(player, 0.5)` y `player.jefes = (player.jefes || 0) + 1` → `recompensaEtapa({ jefes })` (+$300, `progresion.md`).

## Render (`src/render/jefesFx.js`, nuevo)
- Figura procedural toon (reutilizar `toon.js`): Blackmore con gabardina larga, gorro y gotas orbitando; Ringo con sombrero de vaquero, revólver y un reloj grande flotando (Mandom); Sandman: su modelo de corredor con aura de arena (partículas `dust.js`).
- Barra de vida (sprite de 3 segmentos) sobre la cabeza. Al inicio del encuentro: letrero enorme centrado «¡ENCUENTRO DE STAND! · BLACKMORE · Catch the Rainbow» (1.6 s, ver juice H9) + sonido grave. Círculos rojos en el suelo para los avisos de lluvia.
- Derrota: onda de choque, confeti corto, aviso «¡JEFE DERROTADO! +$300».

## Criterios de aceptación
- `tests/jefes.mjs` (añadir al script `test`): se activa a < 60 u; 3 daños lo derrotan y crean una parte extra; los proyectiles del jefe aturden al jugador; Ringo con 2 aciertos rebobina una sola vez; sin jugador cerca no dispara.
- `tests/ai.mjs`: las 5 etapas se terminan con los jefes activos.
- En partida: en las etapas 2-4 aparece un encuentro con patrón legible y esquivable (dash/bloqueo/salto) y derrotarlo compensa.
