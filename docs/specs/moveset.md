# Spec: varios movimientos por Stand (H1) y definitivo (H3)

Directiva 2026-11-29 (inspiración Roblox). Hoy cada corredor tiene UNA habilidad (`efecto` + `cooldown` en `src/data/stands.js`) que se lanza con E. Pasamos a **3 movimientos con tecla y cooldown propios + 1 definitivo** que se carga con la barra de Spin (ver `spin.md`).

Teclas: **E** (movimiento 1, el actual, con apuntado al mantener), **Q** (movimiento 2), **F** (movimiento 3), **G** (definitivo, H3). R sigue siendo recolocar. Q/F disparan al pulsar (sin guía de apuntado), hacia `r.aim ?? r.heading`.

## Datos (`src/data/stands.js`)
- Se mantienen `efecto` y `cooldown` de nivel superior: son el movimiento 1 (E). No cambiar sus valores.
- Se añade a cada Stand activo y a cada técnica: `extra: [mov2, mov3]` y `definitivo: mov`. Cada `mov = { nombre, cooldown, efecto }` (el definitivo no tiene cooldown: gasta la barra de Spin).
- Técnicas pasivas (`carrera_a_pie`, `veterano`) también reciben `extra` y `definitivo`: así Sandman y Norisuke tienen Q/F/G; su E sigue sin existir.
- Nuevos campos de efecto (primitivas, ver abajo): `projectile` admite `n` (nº de proyectiles, por defecto 1) y `abanico` (rad entre proyectiles); nuevo tipo `melee`; `staminaRestore` admite `speedMult`+`duracion` opcionales.

Tabla (valores exactos; duraciones en s):

| Stand/técnica | Q (mov2) | F (mov3) | G (definitivo) |
|---|---|---|---|
| tusk | Ráfaga de uñas: projectile n 3, abanico 0.15, stun 0.6, cd 12 | Agujero giratorio: speedMult 1.2, duracion 2.5, cd 14 | Act 4 · Rotación infinita: projectile stun 3, homing, alcance 400 |
| ball_breaker | Doble esfera: projectile n 2, abanico 0.1, stun 0.8, manejoMult 0.5, duracion 2, cd 11 | Rotación curativa: staminaRestore 0.25, cd 16 | Ball Breaker: projectile stun 2.5, alcance 120 + speedMult 1.3 duracion 3 |
| scary_monsters | Zarpazo: melee alcance 7, cono 1.0, stun 0.9, cd 6 | Raptores: projectile n 3, abanico 0.25, stun 0.5, cd 13 | Mundo jurásico: speedMult 1.5, duracion 6, sinGastoResistencia |
| oh_lonesome_me | Desmontar: melee alcance 9, cono 0.9, stun 1.2, cd 9 | Trocearse: invuln duracion 1.0, cd 12 | Cuerda larga: pull alcance 80, duracion 2.5 |
| cream_starter | Spray cegador: projectile stun 0.5, manejoMult 0.5, duracion 2.5, cd 9 | Sellar heridas: invuln duracion 1.2, cd 14 | Restauración total: staminaRestore 1.0, speedMult 1.2, duracion 4 |
| hey_ya | ¡Tú puedes!: staminaRestore 0.3, cd 14 | Mira esa piedra: speedMult 1.15, duracion 3, sinGastoResistencia, cd 12 | Golpe de suerte: speedMult 1.6, duracion 4 |
| twentieth_century_boy | Embestida: melee alcance 6, cono 1.2, stun 1.0, cd 8 | Armadura móvil: invuln duracion 1.0, speedMult 0.6, cd 12 | Muralla: invuln duracion 3 (bloqueo), speedMult 1.0 |
| d4c | Bandera: melee alcance 9, cono 0.8, stun 0.8, cd 8 | Otro yo: invuln duracion 1.0, cd 13 | Love Train: invuln duracion 4, speedMult 1.2 |
| wrecking_ball | Bola doble: projectile n 2, abanico 0.12, manejoMult 0.3, duracion 2, cd 13 | Rebote: speedMult 1.2, duracion 2, cd 12 | Wrecking Ball máxima: projectile n 3, abanico 0.2, stun 1.2, manejoMult 0.3, duracion 3 |
| carrera_a_pie (Sandman) | Cuchilla de arena: projectile stun 0.6, manejoMult 0.5, duracion 2, cd 9 | Zancada: speedMult 1.2, duracion 2, cd 12 | Tormenta de arena: projectile n 5, abanico 0.2, stun 0.8 |
| veterano (Norisuke) | Rebufo largo: speedMult 1.15, duracion 3, cd 12 | Respiro: staminaRestore 0.25, cd 15 | Experiencia: speedMult 1.35, duracion 4, sinGastoResistencia |

`coste` (resistencia) por defecto 0.08 como hoy (`staminaRestore` no cuesta). Los peligros (mandom, catch_the_rainbow) no cambian.

## Motor (`src/stands/standSystem.js`)
1. Exportar `movimientosDe(ab)` → `[m1, m2, m3, ult]` donde `m1 = ab.tipo === 'activo' ? { nombre: ab.nombre, cooldown: ab.cooldown, efecto: ab.efecto } : null`, `m2/m3 = ab.extra?.[0|1] || null`, `ult = ab.definitivo || null`. `ab` nulo → `[null, null, null, null]`.
2. `init(r)`: añadir `r.st.cds = [0, 0, 0]`. El slot 0 sigue usando `r.st.cd` (los tests lo ponen a 0 a mano): `cdDe(r, s) = s === 0 ? r.st.cd : r.st.cds[s]`.
3. `hasActive(r, slot = 0)` = `!!movimientosDe(r.st.def)[slot]`. `ready(r, slot = 0)` = `hasActive(r, slot) && (slot === 3 || cdDe(r, slot) <= 0) && !r.fx.stun` (el slot 3 además exige Spin lleno, en `spin.md`).
4. `activar(r, slot = 0)`: tomar `mv = movimientosDe(r.st.def)[slot]`; usar `mv.efecto`, `mv.cooldown`, `mv.nombre` donde hoy usa `ab.efecto/ab.cooldown/ab.nombre`. Mover el `switch` a un método `aplicar(r, ef)` que devuelve `ok`. Al final: `if (slot === 0) r.st.cd = cd; else if (slot < 3) r.st.cds[slot] = cd;`. El evento `activar` lleva además `slot` y `nombre: mv.nombre`; el grito `shout` muestra `¡${mv.nombre}!`.
   - `projectile`: bucle `for (let i = 0; i < (ef.n || 1); i++)` con ángulo `ang + (i - (n - 1) / 2) * (ef.abanico || 0)`. `homing` = `ef.homing || act4`. El cálculo de Act de Tusk solo aplica en slot 0.
   - `melee` (nuevo): `o = this.enConoMejor(r, ef.cono, ef.alcance, false)`; si hay `o`: `this.add(o, { tipo: 'stun', restante: ef.stun })`, `o.speed *= 0.6`, evento `{ tipo: 'impacto', racer: o, por: r }`. Sin objetivo también gasta cooldown.
   - `staminaRestore`: si `ef.speedMult`, añadir también el `speedMult` con `ef.duracion`.
   - `invuln` del definitivo de 20th Century Boy con `bloqueo: true` (ya lo hace el caso actual).
5. `update(dt)`: restar `dt` a `r.st.cds[1]` y `[2]` (mín. 0) igual que `r.st.cd`.
6. `aiWants(r, slot = 0)`: usar `movimientosDe(...)[slot].efecto` en vez de `r.st.def.efecto`. Caso nuevo `melee`: `!!this.enConoMejor(r, ef.cono, ef.alcance, false)`. Caso `invuln` en slots 1-2: `this.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < 15)`.

## Carrera e input
- `src/race/race.js` `update`: tras la línea de `inputs[i]?.stand`, añadir `if (inputs[i]?.mov && !r.finished) this.stands.activar(r, inputs[i].mov)` (mov ∈ {1, 2, 3}).
- `src/game.js`: `movPulse = 0`; `keydown` KeyQ → `movPulse = 1`, KeyF → `movPulse = 2` (solo `race.state === 'carrera'`, sin `e.repeat`). En `frame`: `input.mov = movPulse; movPulse = 0;`. G (slot 3) se cablea en H3 (`spin.md`).
- `src/ui/touch.js`: `setupTouch(keys, onStand, onReset, onSalto, onMov)`; botones `Q` (`right:96px;bottom:252px`) y `F` (`right:178px;bottom:176px`) que llaman `onMov(1|2)`.
- `src/race/ai.js`: además de `stand`, devolver `mov`: si no `quiere` el slot 0, para s = 1 y 2, si `race.stands.aiWants(r, s)` y `a.movEspera <= 0` → `mov = s` y `a.movEspera = 2 + Math.random() * 3`. `a.movEspera -= dt` cada frame (inicializar a 2 en `initAi`). Puntería: reutilizar el cálculo de `r.aim` existente.

## HUD (`src/ui/hud.js`)
- Sustituir el icono único `#h-st2` por una barra `#h-moves` (abajo al centro, `display:flex; gap:8px`) con 3 casillas (4 en H3) creadas con la misma estructura que hoy (`<span>` tecla + `<b>` capa de cooldown) y un `<small>` con el nombre corto del movimiento. Casilla vacía (sin movimiento) → oculta.
- Cooldown: altura de la capa `cdDe(player, s) / mv.cooldown * 100 %`; cuando llega a 0, animación breve `scale(1.15)` (clase CSS `.lista` 150 ms).
- El borde verde de Hey Ya! se mantiene en la casilla E. `actualizarMira` usa el efecto del slot 0 (sin cambios).

## Criterios de aceptación
- `npm run build && npm test` en verde; los tests actuales de `tests/stands.mjs` pasan sin tocarlos (slot 0 idéntico).
- Nuevos tests en `tests/stands.mjs`: (a) todo Stand activo y toda técnica tiene `extra` de 2 y `definitivo` con `efecto.tipo` válido; (b) `activar(r, 1)` pone `r.st.cds[1] > 0` y deja `r.st.cd === 0`; (c) Ráfaga de uñas crea 3 proyectiles; (d) `melee` aturde a un rival a 5 u delante y no a uno a 20 u.
- En partida: E/Q/F lanzan cosas distintas, cada casilla muestra su cooldown; la IA usa Q/F a veces (no en cada frame).
