# Fase 22: una carrera corta, clara y con premio (Director 2026-12-01, tras R9)

Capturas de R9: `capturas/r9/` (390×844 Diego campeonato: E/Q/F, resultados, menú), `capturas/salto-e3-*.png`, `capturas/cenital-e{1,5,7}*.png`, `capturas/menu-390x844.png` y `menu-360x640.png` (`node scripts/captura-menu.mjs`).
Regla común (directiva de simplicidad): ninguna tarea añade teclas; lo nuevo entra por el menú, el HUD existente o los avisos. Cada AC incluye `npm run build && npm test` en verde y, si toca `src/ui/` o `game.js`, `npm run e2e`.

## CC1 Carrera rápida de 90 s (modo nuevo, el primero del menú)
Hoy la partida mínima es una etapa entera (≈ 3-4 min). Para móvil y para «una más» hace falta algo corto.
- Modo `rapida` (ya existe el nombre en `hud.js:227` para `registrarPartida`): etapa al azar de las desbloqueadas, **6 corredores**, tramo de **~1 000 m** (`stage.largo` recortado: la meta se coloca en `t = 1000 / largo` de la ruta; reutilizar el mecanismo de meta en recta de N1), dificultad elegida, sin presentación larga (cuenta atrás directa).
- Menú: botón «Carrera rápida (90 s)» primero de los 3 visibles (`BAS` de BB3 pasa a `['rapida','campeonato','desafio']`; Contrarreloj entra en «Más modos»). En un perfil nuevo queda seleccionado por defecto.
- Resultados: podio + $ y XP reducidos (×0.4 de una etapa de campeonato), botón «Otra» (misma configuración, etapa nueva) con foco.
- AC: test puro `tramoRapido(stage, semilla)` (largo 900-1 100 m, meta en suelo llano fuera de bandas); e2e del modo hasta resultados; duración media con IA ≤ 100 s en `tests/ia-semillas` (añadir caso).

## CC2 Cruces que se entienden (sustituye el aviso «▬ 0 m · ▬ +19 m»)
En R9 (salto E3/E4) el aviso N4c sale en grande como «▬ 0 m · ▬ +19 m · ▬ +124 m»: nadie sabe qué significa.
- Al acercarse a una banda (`huecosCercanos`) se muestra UNA línea pequeña (carril secundario, tamaño de aviso «grande=false» reducido a 24 px) con el **mejor cruce**: «Puente ← 40 m», «Vado → 15 m», «Rampa ↑» (palabra + flecha relativa al rumbo + distancia lateral). Los demás cruces solo en el minimapa (punto parpadeante 2 s).
- Función pura `mejorCruce(track, x, z, heading)` → `{ tipo, lado: 'izq'|'der'|'frente', d }` en `bandas.js`; nombres `NOMBRE_HUECO = { puente:'Puente', vado:'Vado', paso:'Paso', calle:'Calle', rampa:'Rampa' }`.
- AC: test puro (rumbo hacia un puente a la izquierda → `lado:'izq'`); captura `captura-salto.mjs` sin símbolos sueltos.

## CC3 Objetivo de etapa visible toda la carrera, con progreso y premio
Hoy el objetivo (🎯 «Termina por delante de tu némesis») sale 6 s arriba y desaparece (JS7); en vertical pisa los avisos.
- Píldora pequeña fija bajo la posición (vertical) o bajo la meta (horizontal): icono + texto ≤ 28 caracteres + progreso si es contable («Adelanta a 3 · 1/3»). Se tacha y brilla al cumplirse, con sonido y «+$50» volando hacia el dinero del menú en resultados.
- `objetivos.js`: cada objetivo expone `progreso(estado) → { n, de } | null` (puro). Sustituye la regla de 6 s por la píldora (la opción «HUD completo» ya no hace falta para verla).
- AC: test puro de `progreso` para cada tipo; captura 390×844 y 1280×720 sin solapes con el aviso (usar `cajasHudTexto` de R7b si ya existe).

## CC4 Recompensa visible al acabar
- Resultados: contador de $ y barra de XP que **suben animados** (0.8 s) desde el valor previo; si algo se desbloquea (personaje, traje, caballo, nivel de Stand) tarjeta grande «¡Nuevo: Diego Brando!» con el modelo del menú girando 2 s.
- Próxima meta: línea «Te faltan 2 podios para desbloquear a Diego» (función pura `siguienteDesbloqueo(perfil)` → `{ texto, falta }` sobre `BLOQUEO` de `perfil.js`).
- AC: test puro de `siguienteDesbloqueo`; captura de resultados 390×844 sin desbordar (QA-193 sigue cumpliéndose).

## CC5 Tutorial jugable de 10 s en la primera carrera
JS8 enseña iconos durante la cuenta atrás; no comprueba que el jugador lo haga.
- Solo perfil nuevo (0 carreras) y en la primera carrera: tras «¡YA!», tres pasos en el carril grande que esperan la acción: «Mantén W / ▶ para galopar» → «Shift / » para esprintar» → «E: usa tu Stand» (con el rival más cercano resaltado). Cada paso se cumple al hacerlo (o a los 5 s se salta); los rivales arrancan al 70 % durante esos pasos. Luego no vuelve a salir (`perfil.tutorialHecho`).
- Función pura `pasoTutorial(estado, input, dt)`.
- AC: test puro (secuencia completa, salto por tiempo, no sale con perfil antiguo); e2e de perfil nuevo.

## CC6 Rendimiento móvil: resolución dinámica (tras BB4)
- Con la tabla de BB4 delante: si `fpsMed < 40` durante 3 s en táctil, bajar `setPixelRatio` en pasos (2 → 1.5 → 1.25 → 1) antes de la «calidad baja» completa; subir un paso si `fpsMed > 55` durante 8 s. Sombras: solo el jugador y los 3 rivales más cercanos proyectan sombra en táctil.
- Función pura `pasoResolucion(estado, fps, dt)`.
- AC: test puro; `scripts/perf-movil.mjs` mejora los FPS medios de E1/E7 frente a la tabla de BB4 (anotar ambas en `docs/QA.md`); captura sin diferencia visible a 390×844.

## CC7 Medallas por tiempo en cada etapa (rejugabilidad)
`records.js` ya guarda medallas por puesto. Añadir tiempos objetivo por etapa (bronce/plata/oro = tiempo medio de la IA en Normal ×1.10 / ×1.0 / ×0.93, calculados una vez y escritos en `src/data/`) visibles en Contrarreloj y en la Carrera rápida: en el selector de etapa «E3 ★★☆», en el HUD el tiempo del siguiente objetivo y en resultados la medalla nueva.
- AC: test puro `medallaDeTiempo(etapa, t)`; las 7 etapas tienen 3 tiempos crecientes.

## CC8 Avisos pequeños y fallos de lectura (pulido visto en R9)
- «Recargando» al pulsar F sin Spin lleno sale enorme (40 px) en el centro: `noListo` va al carril pequeño (24 px) y para la definitiva dice «Falta Spin».
- El aviso N4c/CC2 y los de sprint/racha nunca usan el tamaño grande.
- Debug: el contador de `?debug` lee `window.__perf` (BB4); comprobar que no muestra «0 draw calls».
- AC: captura `captura-stands.mjs` 390×844 (pulsar F sin Spin) con texto pequeño.

## CC9 Dificultad adaptativa suave dentro del campeonato
BB6 sugiere dificultad entre partidas. Añadir dentro del campeonato: si el jugador acaba 2 etapas seguidas fuera del top 5, la etapa siguiente aplica −4 % al ritmo de la IA (aviso discreto «Los rivales están cansados»); si gana 2 seguidas por > 200 m, +3 %. Nunca más de ±8 % acumulado; nunca en Desafío/Contrarreloj.
- Pura en `dificultadProgresiva.js`: `ajusteAdaptativo(historialEtapas)`.
- AC: test puro (límites, sin efecto fuera de campeonato).

## Notas del Director
- MC2b (meandro) y R7b siguen pendientes de la Fase 20/21; CC2 no depende de MC2b.
- Assets [opus] de esta fase: R10 (revisión visual tras CC1-CC4) y el seguimiento de la directiva de parecido (pendiente del visto bueno del jefe).
