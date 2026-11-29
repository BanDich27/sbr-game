# QA log

- 2026-11-29 (f8fca00, núcleo de carrera): `npm ci`, build y test en verde; smoke + simulación de carrera (123 s) + nuevas comprobaciones de cuenta atrás, posiciones y resultados en `tests/race.mjs`.
- Sin imports rotos ni bucles pesados; se quitó la variable sin uso `pt` de `tests/race.mjs`.
- Bugs apuntados en "Bugs (QA)" del ROADMAP: fin de carrera ligado a `racers[0]`, teclas atascadas al perder el foco, limpieza de campos en `src/race`.
- 2026-11-29 (3c9ef97, menú + IA + toon): `npm ci`, build y test en verde. Quitadas variables/parámetros sin uso (`inputs` en `src/main.js`, `i` en `initAi`); sin imports rotos.
- Tests ampliados (sin WebGL) en `tests/race.mjs` y `tests/ai.mjs`: forma de Racer/Track, sprint y cansancio, colisiones, orden de resultados, formato de tiempo, rango de entradas IA.
- Pendiente en ROADMAP "Bugs (QA)": fuga de geometrías en el menú, `throw` como control de flujo y `sessionStorage` sin try/catch en `main.js`, coste de contornos por corredor (rendimiento).
- 2026-11-29 (4a466c6, campeonato + stands + etapas): `npm ci`, build y test en verde; imports sin uso y rotos: ninguno en los archivos nuevos o cambiados.
- Tests ampliados en `tests/stands.mjs` (invulnerabilidad vs stun, cooldown a 0, Tusk sin objetivo, IA a 10/60 u, pesos de `pick`) y `tests/campeonato.mjs` (vistaPrevia sin mutar, desempate por tiempo). Sin archivos nuevos.
- Bugs apuntados en "Bugs (QA)" del ROADMAP: Tusk acto 4 apunta al objetivo equivocado, E mantenida dispara sola, guarda de invulnerabilidad con flag obsoleto (baja), constante duplicada de carrera a pie (baja).
- 2026-11-29 (f47792c, decoración por etapa + Tusk acto 4 + tecla E): `npm ci`, build y test en verde; sin imports rotos. Quitada variable sin uso `mp` en `src/render/decor.js`.
- Tests nuevos en `tests/decor.mjs` (enlazado en `package.json`): instancias finitas, <=300 por malla, fuera de la pista y deterministas en las 5 etapas.
- Bugs apuntados en "Bugs (QA)": `leader()` quedó sin uso tras el fix de Tusk y la capa "ventana" de la ciudad no dibuja ventanas (prioridad baja).
- 2026-11-29 (b617e6c, arranque + fusión de mallas + Stands visuales): `npm ci`, build y test en verde; sin imports rotos. Quitadas variables sin uso y la expresión `T.z * 0` en `src/render/standFx.js`.
- Tests nuevos en `tests/render.mjs` (enlazado en `package.json`, sin WebGL): mallas fusionadas de los 11 corredores con patas animadas conservadas, pool y ciclo de vida de `StandFx`, y `store` con respaldo si `sessionStorage` lanza.
- Bugs apuntados en "Bugs (QA)": "Repetir" deja efectos de Stands congelados en escena (media), figura compartida, pool de proyectiles, `modelOf` sin uso, guarda de `mergeGeometries` y `visibilitychange`.
- 2026-11-29 (5950a67, peligros + audio + fix de fuga): `npm ci`, build y test en verde; revisados `hazards.js`, `hazardsFx.js`, `audio.js`, cambios en `game.js`, `race.js` y `standFx.js` dispose: sin imports rotos ni variables sin uso relevantes.
- Tests: `tests/render.mjs` ahora comprueba que `StandFx.dispose()` retira todas las mallas de la escena; nuevo `tests/audio.mjs` (enlazado en `package.json`) verifica que `Sfx` no lanza sin WebAudio.
- Bugs apuntados en "Bugs (QA)": sonido de Stand espurio al reiniciar carrera (baja), destello de Mandom tiñe el HUD (baja), `this.noise` sin uso en `audio.js` (baja).
