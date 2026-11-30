# Fase 12 · Carreras con más historia propia (V1-V5)

## V1 Repetición del final (replay)
**Qué:** al cruzar la meta el jugador (campaña, contrarreloj, eliminatoria), botón/tecla «R: ver repetición» en resultados que reproduce los últimos 8 s de la carrera con 3 cámaras cinemáticas (lateral baja, persecución, frente en la meta), cámara lenta ×0.5 en el último segundo antes de cruzar, y «Saltar» con Esc/clic. Sin HUD, solo una franja «REPETICIÓN» arriba.
**Cómo:** `src/race/grabacion.js` puro: `crearGrabador(n, hz = 20)` guarda en un buffer circular por corredor `[x, z, heading, v, aire, stun, dino]` (y `y` si salta) cada 1/20 s → `muestra(grabador, id, t)` interpola. En `game.js` grabar siempre (coste mínimo: arrays fijos, sin crear objetos por frame) y en la repetición mover los modelos existentes con `animateRacer` usando los valores interpolados. Cámaras: cambian cada ~2,7 s; la de meta mira al arco.
**Aceptación:** `tests/grabacion.mjs`: el buffer circular no crece; `muestra` interpola posición y ángulo (paso por ±π correcto); al pedir t fuera del rango devuelve el extremo. En navegador: no deja errores de consola ni cambia los resultados guardados.

## V2 Pase de la carrera (temporada)
**Qué:** 20 niveles de «Pase» que suben con XP (la misma que ya da `aplicarRecompensa`), con un premio por nivel: dólares (200-800 $), trajes ya existentes del vestuario (gratis en el pase), títulos (V7) y un traje dorado de pase en el nivel 20. Temporada = mes natural (`'2026-12'`); al cambiar de mes se reinicia el progreso, lo cobrado se conserva.
**Cómo:** `src/data/pase.js` (tabla de 20 niveles, XP por nivel creciente 150 → 600) y funciones puras en `src/pase.js`: `nivelPase(perfil, mes)`, `premiosPendientes(perfil, mes)`, `cobrarPase(perfil, mes, nivel)`. Panel en el menú (fila horizontal con scroll, nivel actual resaltado, candado en los no alcanzados, botón «Cobrar»). Letrero «¡NIVEL DE PASE!» en resultados si se sube.
**Aceptación:** `tests/pase.mjs`: nivel por XP, reinicio al cambiar de mes, no se cobra dos veces, no se cobra un nivel no alcanzado, perfil viejo sin campo `pase` funciona.

## V3 Personalidades de la IA
**Qué:** cada rival corre «como es»: Diego agresivo (golpea y bloquea el paso, +15 % de agresividad, usa el definitivo antes), Gyro táctico (guarda el Spin y lo gasta en el último 30 %), Hot Pants y Wekapipo saltadores (buscan saltar obstáculos en vez de esquivarlos), Sandman corredor de fondo (ritmo constante, casi nunca esprinta al inicio y remata fuerte), Mountain Tim cauto (frena antes de curvas cerradas), Pocoloco con suerte (recoge más partes: se desvía hasta 25 u a por ellas), Valentine imperturbable (no cae en el rebufo, golpea solo si le golpean).
**Cómo:** campo `ia: { agresividad, sprintInicio, gastoSpin, salto, desvioPartes, ... }` en `src/data/racers.js` (multiplicadores sobre `dificultad.js`, 1 = neutro). `ai.js` los lee en los puntos ya existentes (no crear lógica nueva salvo el desvío a partes y el gasto tardío de Spin). La dificultad global sigue mandando.
**Aceptación:** `tests/ai.mjs`: con la misma semilla, Diego golpea más que Valentine en 60 s simulados; Sandman va por detrás de la media a los 20 s y por delante en la meta en ≥ 50 % de 10 semillas; `tests/balance.mjs` sigue dentro de los objetivos de S8.

## V4 Sprints intermedios
**Qué:** 2 «sprints» por etapa (al 33 % y 66 % del recorrido, puerta de bloques con banderines). Los 3 primeros en cruzar suman 3/2/1 puntos de campaña y el 1.º del jugador gana 100 $. Aviso «SPRINT a 300 m», letrero «¡SPRINT! 1.º» y lista en resultados.
**Cómo:** `src/race/sprints.js` puro: `crearSprints(track)`, `actualizarSprints(estado, corredores)` (registra el orden de paso por `t`, ignora eliminados y corredores que vuelven atrás). Puntos sumados en `stageRun.js`/`campeonato`. La puerta usa geometría simple de cajas en `game.js` (los assets definitivos los hace Opus en O18).
**Aceptación:** `tests/sprints.mjs`: orden correcto con empates por fotograma (gana el de menor `t` interpolado), un corredor puntúa una vez por sprint, puntos en la clasificación general.

## V5 Atajos de riesgo
**Qué:** 1 atajo por etapa (2 en las largas): ramal más corto (−8 a −12 % de distancia en ese tramo) pero con terreno lento (barro/agua/arena profunda), más obstáculos o un salto obligatorio. Marcado en el minimapa y el mapa grande con línea discontinua; cartel de bloques en la bifurcación.
**Cómo:** en `src/data/stages.js`, `atajos: [{ desde: t0, hasta: t1, puntos: [[x, z]...], superficie: 'barro' }]`. `track.js` expone `enAtajo(x, z)` y el progreso `t` del corredor se calcula con el atajo proyectado al tramo principal (no debe romper `posición`, `recovery` ni `wrongWay`). IA Difícil lo toma si tiene resistencia > 50 %; Normal al 30 %; Fácil nunca.
**Aceptación:** `tests/atajos.mjs`: el progreso es continuo al entrar y salir del atajo; recorrerlo es más corto pero no más rápido de media sin saltar bien (simulación con el bot); la IA respeta los umbrales por dificultad. Ningún obstáculo bloquea el atajo por completo.
