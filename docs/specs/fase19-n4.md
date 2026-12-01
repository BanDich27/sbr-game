# Fase 19 · N4: rutas con riesgo y premio (Director, 2026-12-01)
Objetivo: que elegir ruta en el mapa sin camino importe de verdad (directiva MAPA ABIERTO: «varias rutas válidas con su riesgo y su premio»). Todo puro en `src/race/` con tests; el render mínimo lo hace el Desarrollador con bloques sencillos (assets finos → `[opus]`).

## N4a Salto del barranco (riesgo)
- Dato: banda `barranco` acepta `saltos: [{ x, ancho: 8 }]` (u del estrechamiento). En `relieve.js` el tajo se estrecha a `ancho` en esa u (±10 u de transición) y hay una rampa de tierra de 12 u en cada orilla (sube 1.5 u hacia el borde).
- Física (`racer.js`): si un corredor llega al borde por la rampa con `speed ≥ 0.8·maxSpeed` y salta (o va con galope a fondo, salto automático en la rampa), vuela por encima y aterriza al otro lado (mismo sistema de salto existente; si no hay arco, `vy` inicial suficiente para cruzar 8 u). Si no llega: cae al fondo → `recolocar` a la orilla de partida, −15 resistencia y 1.5 s de parón.
- Datos: 1 salto por barranco en E2, E4 y E6 (lejos de los puentes, > 40 u).
- IA: solo lo intenta si su personalidad es agresiva y lleva ≥ 0.8·maxSpeed; si no, va al puente.
- Tests (`tests/bandas.mjs`): a velocidad máxima el corredor cruza; a media velocidad cae y vuelve a la orilla de partida con −15 resistencia; el campo de flujo NO usa el salto (sigue yendo a puentes).

## N4b Abrevaderos en los rodeos (premio)
- En cada banda con ≥ 2 huecos, el hueco con mayor |u| (el rodeo) tiene un abrevadero a 8 u antes de la banda (lado de llegada). Puro: `src/race/abrevaderos.js` → `crearAbrevaderos(track)` = [{x, z, usados: Set}].
- Pasar a < 4 u recupera +25 resistencia (máx.), una vez por corredor. Sonido corto y texto «+25 resistencia».
- Render: artesa de bloques (madera + agua azul), 1 InstancedMesh. Minimapa: punto azul claro.
- IA: si su resistencia < 50 % pondera el rodeo (−30 u de coste en su elección de hueco).
- Tests: un abrevadero por banda con ≥ 2 huecos; recupera 25 una sola vez; ninguno en muro/agua.

## N4c Aviso de huecos al llegar a una banda
- A ≤ 120 u de una banda, el HUD muestra 3 s una línea con los huecos ordenados por distancia: icono (▬ puente, ≈ vado, ⛰ paso, ▦ calle) y diferencia de recorrido respecto al mejor según `campo.restante` («▬ 0 m · ≈ +35 m · ⛰ +60 m»).
- Función pura `huecosCercanos(track, x, z)` en `src/race/bandas.js`; test de orden y diferencias.
- Sin solaparse con `#h-meta` (usa la línea de avisos existente).

## N4d Carros aparcados sólidos en Nueva York
- `buildCalles` (render/sinCaminoBloque.js) pone un carro aparcado en cada calle de ancho ≥ 20. Sacar su posición a una función pura `carrosCalles(stage, track)` (misma fórmula hash) que use también `generarObstaculos` como obstáculo no saltable radio 1.8; `buildCalles` la reutiliza. Test: cada carro es obstáculo y la calle sigue con ≥ 12 u libres.

## N4e IA: rutas distintas medibles
- Test en `tests/ia-abierta.mjs`: con 11 corredores, en cada banda de E1-E7 se usan ≥ 2 huecos distintos (registrar el hueco por el que cruza cada uno). Si falla, ajustar `a.pasillo` / coste del hueco por personalidad (no por azar puro).
