# Fase 18: Que nada se rompa sin verse, que el final emocione y que cada rol se juegue (Director 2026-12-01, tras R6)

Origen: R6 (capturas de zonas `DIAG=1 ESPERA=3500 ETAPA=n node scripts/captura-pos.mjs nombre:zona:i:dist`, pantalla de campeón `node scripts/captura-campeon.mjs`), git log del día (ReferenceError de `camp` en resultados que solo vio una captura; `npm run e2e` en rojo porque esperaba 5 s de reloj y con WebGL por software eran 0,5 s de carrera) y bugs QA-174..176.
Reglas comunes: lógica pura en `src/race/` con test en `tests/`, render en `src/render/` (modelos nuevos = `[opus]`), UI en español, sin dependencias nuevas.

## AA1 Cobertura E2E que pille los errores de pantalla
**Qué.** Hoy `npm test` no abre navegador y `npm run e2e` solo prueba un modo, así que un ReferenceError en resultados/campeón/menú llega a `main`.
**Cómo.**
1. `scripts/e2e.mjs`: `E2E_MODO` admite lista (`campeonato,eliminatoria,arena,jefes,contrarreloj`); bucle por modo en la misma instancia de Chromium (una página nueva por modo). Esperas siempre por condición (`race().time`, `state`), nunca por reloj.
2. Modo `final`: `addInitScript` guarda un campeonato en `sbrCamp` con `etapaActual = 4` (ver `Campeonato` en `stageRun.js`); se llega a resultados, se pulsa «Siguiente etapa» y debe aparecer la pantalla de campeón (texto «CAMPEÓN») sin errores de página; luego «Menú».
3. Menú: abrir `/` sin `sbrPlayer`, pulsar cada pestaña/botón del menú principal (Controles, Opciones, vestuario, mejoras) y cerrar; ningún `pageerror`.
4. `package.json`: `"e2e:todo": "E2E_MODO=campeonato,eliminatoria,arena,jefes,final,menu node scripts/e2e.mjs"`.
5. `tests/ui-humo.mjs` (dentro de `npm test`, sin navegador): con el stub Proxy de `tests/hud-resultados.mjs`, importa `hud.js`, `menu.js` (si se puede sin efectos), `champion.js` con un `THREE.WebGLRenderer` falso, `ayuda.js`, `optionsPanel.js` y llama a su función principal; falla con cualquier ReferenceError/TypeError.
6. `TEAM.md` (QA): tras cambios en `src/ui/` o `src/game.js`, `npm run e2e:todo` (ya anotado por el Director).
**Aceptación.** `npm run e2e:todo` en verde en este contenedor (Chrome en `/usr/bin/google-chrome`, ~4 FPS); meter a propósito un `camp.x` sin definir en `champion.js` hace fallar `ui-humo` y el modo `final` (comprobar y revertir).

## AA2 Equilibrio de roles con test (cierra Z1)
**Qué.** Z1 quedó parcial: no existe `tests/balance-roles.mjs`.
**Cómo.** Ver fase17.md §Z1 puntos 1-4. Simulación pura (sin render) con `Race` + IA, semillas 1-12 en E1 y E4, dt 0,1, tope de 400 s simulados por carrera. Si un rol no gana nunca, ajustar SOLO números de `src/data/` (velocidad, cooldowns, duración) y anotar antes/después en `docs/QA.md`.
**Aceptación.** `tests/balance-roles.mjs` en `npm test` y < 60 s de CPU: cada rol gana ≥ 1 de 24, ninguno > 40 %, Sandman ≤ 25 %.

## AA3 Zonas nuevas: niebla local, iconos y test (resto de Z3b)
**Qué.** R6 ya dibuja y anima la manada que cruza, el remolino de arena/nieve que gira y el carruaje con caballo ida y vuelta (`buildZonas` en `hazardsFx.js`). Falta lo de juego.
**Cómo.**
1. Niebla local: en `game.js`, si el jugador está dentro de una zona `tormentaArena`/`ventisca` (distancia < r), `scene.fog.far` baja con lerp a 90 u y el color de la niebla va al de la zona (arena `0xd8b070`, nieve `0xe8f0ff`); al salir vuelve. Respeta la tormenta de E2 existente (F6b) y `opts.reducirDestellos`.
2. Iconos por tipo en `minimap.js` y `mapaGrande.js` (bisonte marrón, remolino arena/blanco, carruaje rojo).
3. `tests/zonas.mjs`: por cada tipo de `ZONAS`, aviso → golpe → esquiva con salto/invulnerable → recarga; la IA no entra en una zona en aviso salvo agresividad > 1,2.
**Aceptación.** Tests en verde; captura `nombre:zona:2:34` de E2 con la niebla cerrada dentro.

## AA4 Final de campeonato con emoción (Z5b)
**Qué.** Tabla general animada y gran final que se note.
**Cómo.**
1. Resultados del campeonato (`hud.js`, `#h-gc`): filas con transición `transform` desde su puesto anterior (0,6 s), flecha ▲ verde / ▼ roja con nº de puestos, puntos que cuentan desde el valor anterior (`requestAnimationFrame`, 0,8 s), némesis con borde rojo, el jugador en amarillo.
2. Presentación de la última etapa (`presentacion.js`): rótulo «GRAN FINAL · puntos ×1,5» en dorado.
3. Pantalla de campeón (`champion.js`): ya tiene el trofeo de bloques (R6); añadir el premio por puesto general (1º $1000, 2º $600, 3º $400, resto $150) sumado al perfil una sola vez (marca en `sbrCamp`) y mostrado bajo el título.
**Aceptación.** `tests/campeonato.mjs`: premio por puesto, no se cobra dos veces; captura `node scripts/captura-campeon.mjs` sin errores.

## AA5 HUD vertical sin solapes (QA-174/175/176)
**Qué.** En 390×844 el título de etapa pisa el cronómetro y «Meta»; la línea de FPS pisa botones; en 844×390 el ✖ se pega al minimapa y «E·Scary» se corta.
**Cómo.** Extender `cajasTactiles(ancho, alto, zurdo)` (o una `cajasHud(ancho, alto)` pura) con las cajas de texto superiores (título, cronómetro, posición, meta, objetivo) y la de FPS; en vertical: título en su línea (máx. 28 caracteres con «…»), cronómetro debajo a la derecha, FPS solo con `?debug`. Etiquetas de los botones de Stand ≤ 7 caracteres (nombre corto en `stands.js` si hace falta).
**Aceptación.** `tests/hud-cajas.mjs` sin solapes a 390×844, 360×740, 844×390 y 1280×720 incluyendo las cajas de texto; captura vertical con `VW=390 VH=844 node scripts/captura-stands.mjs`.
