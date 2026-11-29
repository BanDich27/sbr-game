# Spec: Stands con puntería, mira y cámara (directiva 2026-11-29, puntos 3 y 5)

Archivos: `src/stands/standSystem.js`, `src/data/stands.js`, `src/game.js`, `src/ui/hud.js`, `src/render/standFx.js`, `src/race/ai.js`.

## Dirección de apuntado
- `r.aim` (radianes, mundo). Jugador: yaw de la cámara mientras se mantiene clic derecho; si no, `heading`. IA: ver C5. Decisión anotada en DECISIONS.md.

## C1 · Proyectiles en el mundo
- Proyectil = `{ owner, x, z, vx, vz, recorrido, alcance, radio: 1.5, stun, manejoMult, dur, homing? }`, sale desde `owner` con `VEL_PROYECTIL = 60` en dirección `r.aim`.
- Cada frame avanza; impacta al primer rival (≠ owner) a `< radio + 1`. Se descarta al superar `alcance` (80 u por defecto, `ef.alcance` si existe) o al chocar con un obstáculo no `bajo` (cuando existan).
- **Siempre** se gasta el cooldown al activar, aunque no haya objetivo (fin de `ok = false` para proyectiles).
- Tusk Act 4: único con `homing` (gira hacia el rival vivo más adelantado a 2.5 rad/s, alcance 400). Acts 1-3 rectos.
- Los proyectiles tienen `x, z` reales para que `standFx` los dibuje donde están (sustituye el render por `t`).
- Tests `tests/stands.mjs`: proyectil recto acierta a un rival delante en línea, falla a uno a 30° fuera; fallo gasta cooldown; Act 4 persigue.

## C2 · Apuntar con E mantenida
- `keydown E` (sin repeat) → `r.apuntando = true` (HUD muestra guía: línea/abanico en el suelo con la trayectoria y el alcance). `keyup E` → dispara. Táctil: igual con el botón.
- Carga opcional: si se mantiene > 0.4 s, `carga = min(1, (tiempo-0.4)/0.8)`; alcance ×(1 + 0.5·carga). Mientras se carga, sprint desactivado.
- Habilidades no apuntables (speedMult, invuln, staminaRestore) se disparan al pulsar (flanco), como ahora.

## C3 · Cono para Oh! Lonesome Me y D4C
- Función pura `enCono(r, o, angulo, alcance)` (ángulo entre `r.aim` y la dirección a `o` ≤ `angulo/2` y distancia ≤ `alcance`). Pull: cono 40°, 50 u. Swap: cono 30°, 30 u, y el rival debe ir por delante (`o.t > r.t`).
- Objetivo = el del cono más cercano al centro. Sin objetivo: **se gasta el cooldown** igual (anotado en DECISIONS.md: fallar cuesta, la mira avisa).

## C4 · Coste o riesgo por habilidad (`ef.coste` en datos)
- Todas las activas: `costeResistencia` (0.05-0.15) se resta al activar.
- Scary Monsters: `turnMult 0.7` mientras dure.
- 20th Century Boy: inmóvil (`speedMult 0`, sin giro) 1.5 s; si un proyectil le alcanza en esa ventana lo anula y devuelve 0.2 de resistencia ("¡BLOQUEO!"). Los proyectiles se ven venir (C6).
- Hey Ya!: pulso en el HUD (ciclo 1.2 s, zona verde 0.25 s). Activar en verde = mejor resultado (`opciones` altas); fuera = peor. Sustituye el azar puro por timing.
- Ball Breaker: alcance largo pero lento (40 u/s) y cooldown alto.

## C5 · IA con stands humanos
- Tras salir del cooldown espera `retardo = 1-4 s` (aleatorio) y solo activa si hay oportunidad (rival en cono/línea a distancia útil).
- Error de puntería: `aim = dirección al objetivo (con anticipación lineal) + N(0, σ)` con σ por dificultad (Fácil 0.25, Normal 0.15, Difícil 0.07 rad) en `data/dificultad.js`.
- 20th Century Boy IA: lo activa si un proyectil se acerca a < 25 u.

## C6 · Lectura de ataques (enlaza con `render/standFx.js`)
- Proyectil visible con estela y color del Stand (arregla el bug de color perdido). Aviso al jugador cuando un proyectil se le acerca (< 40 u): borde de pantalla en el lado de procedencia + sonido corto.
- Sonidos de disparo, impacto y fallo en `audio.js` (WebAudio).

## D1 · Mira / retícula (`src/ui/hud.js`)
- Retícula centrada (CSS). Gris normal; **roja** si hay un rival en cono/línea a tiro; marca el rival fijado con un rombo sobre su cabeza (proyectado a pantalla) y su distancia "42 m". Para Stands no apuntables, la mira se oculta.

## D2 · Cámara en órbita (`src/game.js`)
- Clic derecho mantenido + ratón: `camYaw` ±150° y `camPitch` entre −10° y 35° alrededor del jinete. Al soltar vuelve detrás con `lerp` (≈0.4 s).
- `contextmenu` → `preventDefault` sobre el canvas. Pointer lock opcional mientras se mantiene (si falla, se ignora).
- Mientras se orbita, `r.aim = heading + camYaw` (apuntar a los lados).

## Criterios
- Puede fallarse un ataque; la IA falla a veces; ninguna habilidad gratis. Build y tests en verde.
