# Spec: Roles de Stands (directiva 2026-11-30 «Que los poderes tengan sentido») — J0

Cada Stand/técnica tiene un **rol** y sus 4 movimientos (E, Q, F, G) son coherentes con él.
Reglas duras (las comprueba `tests/stands.mjs`):
- `apoyo` y `defensivo`: **ningún** movimiento es `projectile` ni `melee`.
- `melee`: ≥ 2 movimientos `melee`; ninguno `projectile`. Sin rival a tiro el melee falla y gasta cooldown.
- `distancia`: ≥ 2 movimientos `projectile`.
- `control`: ≥ 2 movimientos de tipo `swap`, `pull`, `senuelo`, `fantasma` (o `rewind`/`zone` en jefes).
- Todos los movimientos activos tienen coste (resistencia `coste`, quedarse quieto, peor giro o cooldown largo).

## Datos (`src/data/stands.js`)
Añadir `rol` a cada entrada de `STANDS` y `TECNICAS`, y `ROLES`:
```js
export const ROLES = {
  distancia:  { nombre: 'Distancia',     icono: '◎', color: '#3a8ee0' },
  melee:      { nombre: 'Cuerpo a cuerpo', icono: '✖', color: '#e04040' },
  defensivo:  { nombre: 'Defensivo',     icono: '⬢', color: '#40b060' },
  apoyo:      { nombre: 'Apoyo',         icono: '✚', color: '#e0b020' },
  control:    { nombre: 'Control',       icono: '↻', color: '#a050d0' },
};
```
Iconos: caracteres de texto (no emoji), dibujados en un círculo del color del rol.

## Movesets (E · Q · F · G)
| Stand (usuario) | Rol | E | Q | F | G (definitiva) |
|---|---|---|---|---|---|
| Tusk (Johnny) | distancia | Uñas giratorias (`projectile`, Act por progreso; igual que hoy) | Ráfaga de uñas (3 en abanico) | Agujero giratorio (`speedMult` 1.2, 2.5 s) | Rotación infinita (homing) |
| Ball Breaker (Gyro) | distancia | Esfera de acero (`projectile`) | Doble esfera | Rotación curativa (`staminaRestore` 0.25) | Ball Breaker |
| Scary Monsters (Diego) | melee | Zarpazo (`melee` 7 u, cono 1.0, stun 0.9, **empuje** 4 u) | Mordisco (`melee` 5 u, cono 0.8, stun 1.4, **roba** 0.15 de resistencia) | Forma raptor (`speedMult` 1.3, 4 s, `turnMult` **1.15**, melee +30 % alcance mientras dura; coste 0.1) | Mundo jurásico (igual que hoy; los melee durante G aturden +50 %) |
| Oh! Lonesome Me (Mountain Tim) | melee | Desmontar (`melee` 9 u, stun 1.2) | Lazo (`pull` 40 u en cono 40°: te acerca al rival; al llegar a < 6 u le das un `melee` automático stun 0.6) | Trocearse (`invuln` 1.0: los golpes te atraviesan) | Cuerda larga (`pull` 80 u + stun 1.0 al llegar) |
| 20th Century Boy (Magent) | defensivo | Armadura (`invuln` 1.5, `speedMult` 0, **`refleja`**) | Armadura móvil (`invuln` 1.0, `speedMult` 0.6, sin reflejo) | Contragolpe (`invuln` 0.5, `refleja`, cd 9: el que te golpee en esa ventana queda aturdido 1.5 s y ganas 0.15 de Spin) | Muralla (`invuln` 3, `speedMult` 1.0, `refleja`) |
| Cream Starter (Hot Pants) | defensivo | Curar (`staminaRestore` 0.5) | Sellar heridas (`limpiar`: quita stun/manejo reducidos + `invuln` 1.2) | Nube de carne (**`trampa`**: nube en el suelo 4 u detrás, 5 s; el rival que la cruce: `manejoMult` 0.5 2.5 s y, si es el jugador, pantalla tapada a medias 1.5 s) | Restauración total (igual que hoy) |
| Hey Ya! (Pocoloco) | apoyo | ¡Tú puedes! (`speedMult` con timing del pulso, igual que hoy) | Mira esa piedra (**`revelar`** 8 s: resalta obstáculos a < 80 u y pone flecha al atajo más cercano; los tropiezos con obstáculos se reducen a la mitad) | Ánimo (`staminaRestore` 0.3) | Golpe de suerte (`speedMult` 1.6, 4 s + **`suerte`**: el siguiente golpe recibido falla) |
| D4C (Valentine) | control | Entre mundos (`swap` con el rival de delante, igual que hoy) | Otro yo (**`senuelo`**: deja un doble 3 s que atrae proyectiles teledirigidos y la puntería/IA rival; `invuln` 0.6) | Pasar a otro mundo (**`fantasma`** 1.5 s: atraviesas obstáculos y rivales, no puedes atacar) | Love Train (`invuln` 4, `speedMult` 1.2, `refleja`) |
| Wrecking Ball (Wekapipo) | distancia | (igual que hoy) | Bola doble | Rebote (`speedMult`) | Wrecking Ball máxima |
| Carrera a pie (Sandman) | distancia | Cuchilla de arena (igual) | Zancada | — | Tormenta de arena |
| Rebufo del veterano (Norisuke) | apoyo | pasivo | Rebufo largo (`speedMult`) | Respiro (`staminaRestore`) | Experiencia |
| Mandom (jefe Ringo), Catch the Rainbow (jefe Blackmore) | control | peligros de etapa: sin cambios | | | |

Bandera de D4C y Embestida de 20CB desaparecen (no encajan con su rol). Raptores (proyectil) de Scary Monsters pasa a Mordisco.

## Efectos nuevos en `StandSystem` (puros, testeables sin DOM)
- `melee` (ya existe) + `empuje` (desplaza al rival `empuje` u en la dirección del golpe), `roba` (resta resistencia al rival y la suma al atacante). Al acertar: evento `impacto` con `melee: true` → `game.js` hace sacudida de cámara 0.15 s, parón de 60 ms y sonido «golpe» (J1).
- `refleja` en `invuln`: si un proyectil toca a un corredor con reflejo, invierte `vx/vz`, cambia `owner` y apunta al dueño original (homing 1 s); si un `melee` le toca, el atacante recibe stun 0.8 (1.5 en Contragolpe).
- `limpiar`: borra efectos `stun`, `turn` < 1 y `manejo` del corredor.
- `trampa`: `this.trampas.push({x, z, r: 4, t: 5, owner, manejoMult, dur})`; en `update`, a quien no sea el dueño y entre en el radio: efecto y la trampa desaparece.
- `revelar`: efecto `{tipo:'revelar', restante}`; `racer.js` lo consulta para el tropiezo (×0.5) y el render resalta obstáculos.
- `suerte`: efecto que consume el próximo `stun` recibido (como `invuln` de un uso).
- `senuelo`: `this.senuelos.push({x, z, t: 3, owner})`; los proyectiles homing y la IA rival apuntan al señuelo más cercano a < 30 u en vez de al dueño.
- `fantasma`: efecto que desactiva colisión con obstáculos/rivales y bloquea activar ataques.

## IA por rol (J3, en `StandSystem.deberiaUsar` + `ai.js`)
Reacción humana: la IA no activa en cuanto sale el cooldown: espera `0.3-0.9 s` (menos en Difícil) desde que se cumple la condición; puntería con error `±0.25·(1-dif)` rad.
- distancia: rival en cono 20° entre 15 y 80 u.
- melee: si hay un rival a < 30 u, `ai.js` desvía su carril hacia él (`objetivoMelee`); usa el golpe con el rival en cono y alcance. Usa la forma raptor/lazo para acercarse si está a 10-40 u.
- defensivo: Armadura/Contragolpe cuando un proyectil enemigo va hacia él a < 15 u o un rival melee está a < 8 u. Cream cura con resistencia < 0.35; trampa cuando un rival va detrás a < 15 u.
- apoyo: ¡Tú puedes! en rectas con resistencia > 0.3; revelar si hay obstáculos a < 80 u; ánimo con resistencia < 0.4.
- control: swap si hay rival en cono delante a ≤ 30 u y (`t > 0.6` o es el líder); señuelo si le apuntan; fantasma ante un obstáculo a < 10 u.

## HUD y menú (J5)
- Icono del rol (círculo de color con el carácter) junto al botón E del HUD y en la ficha del menú de selección/presentación, con el nombre del rol en el `title`.
- Tutorial/ayuda: una línea por rol («Cuerpo a cuerpo: pégate al rival»).

## Equilibrio
`tests/balance.mjs` simula carreras: ningún rol gana > 35 % ni < 5 % de las carreras de IA (11 corredores, 40 carreras con semilla). Anotar el resultado en `docs/QA.md`.

## Tareas
J4 datos y movesets + tests de reglas · J1 melee con sensación (empuje, parón, cámara, sonido) · J2 defensivo y apoyo (refleja, limpiar, trampa, revelar, suerte) · J6 control (señuelo, fantasma, lazo con golpe) · J3 IA por rol · J5 icono de rol en HUD/menú + equilibrio.
