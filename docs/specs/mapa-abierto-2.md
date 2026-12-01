# Mapa abierto, segunda fase (Director 2026-12-01)

Sigue a `mapa-abierto.md`. Desde M3 todas las etapas salvo la 7 son abiertas (`stage.abierto && stage.relieveFisico`):
relieve (`src/race/relieve.js`), campo de distancias (`src/race/campoMeta.js`), terreno por trozos y caras de roca
(`src/render/terrenoBloque.js`: `buildTerreno`, `buildCaras`), meta de lado a lado (`arcoMetaGigante` en
`src/render/escenarioBloque.js`). Capturas desde cualquier punto: `ETAPA=<índice 0-6> node scripts/captura-pos.mjs nombre:t:lado:off[:giro]`
(salida `capturas/pos-<nombre>.png`; lado 1 = izquierda de la marcha, giro en grados, +90 mira al lado −1).

## A. M1f — decorado y obstáculos por todo el terreno
Hoy `buildDecor` (render/decor.js) reparte instancias a `ancho/2 + 4 + dist` (dist por defecto 4-34 u) y
`generarObstaculos` (race/obstacles.js) a ≤ 110 u del camino: el campo abierto lejano está vacío.
- Nuevo `repartoAbierto(stage, track, R, n, seed)` puro en `src/race/reparto.js`: devuelve `n` puntos `{x, z}` con
  semilla (mulberry32) dentro de `track.limites` recortados 40 u, rechazando: < `ancho/2 + 8` del camino (usa
  `track.restante(x, z, 0, true).dist` o el índice espacial), `R.muro(x, z)`, agua (`terrenoEn(...).tipo === 'agua'`),
  < 40 u de salida y < `radioMeta + 20` de meta. Máx. 20 intentos por punto.
- `buildDecor`: si `stage.abierto`, cada def con `n` añade `Math.round(n * 0.6)` instancias extra desde `repartoAbierto`
  (mismo InstancedMesh: crea el InstancedMesh con `n + extra`). Arboledas: agrupa de 3 a 7 instancias en un radio de 12 u
  alrededor de cada punto (arboleda, no árboles sueltos).
- `generarObstaculos`: si `stage.abierto`, +40 obstáculos no saltables (rocas/troncos del `TIPOS` de la etapa) desde
  `repartoAbierto` y +12 «arboledas» (`tipo: 'arboleda'`, `r: 7`, no saltable) que obstaclesFx dibuja como 5 pinos/sauces
  del decor en corro. La IA ya los esquiva por la rejilla (`race.rejilla`).
- Presupuesto: ≤ +15 % de draw calls (las instancias van en los InstancedMesh existentes) y FPS sin caída con `?debug`.
- Test `tests/reparto.mjs`: determinista con la misma semilla; ningún punto en muro/agua/camino; ≥ 90 % de `n` colocados
  en la etapa 4; `generarObstaculos` de la etapa 4 tiene obstáculos a > 150 u del camino.

## B. QA-127 — ríos con lecho, barrancos con barro y puentes
- Relieve: `crearRelieve` lee `stage.rios` (mismo segmento que `construirRios` de terrain.js): dentro de
  `ancho/2 + 2` del eje del río la altura baja a `−1.5` con suavizado de 4 u (no es muro). La cinta de agua se pliega
  con `asentar` (ya lo hace) y queda a −1.4.
- Barrancos: `terrenoEn` devuelve `BARRO` (vel 0.75, resistencia 1.2) si el punto está dentro de un barranco de
  `stage.relieve.barrancos` (exporta de relieve.js una función pura `enBarranco(stage, track, x, z)` reutilizando el marco).
  `campoMeta` lo pondera solo (usa `terrenoEn`).
- Puentes: `stage.puentes = [{ t, lado, off, largo, ancho }]` (puente estrecho fuera del camino sobre el río, como
  dice §7 de mapa-abierto.md). Sobre el rectángulo del puente: altura 0.6 (tablero), `terrenoEn` = camino; fuera del
  tablero dentro del río = agua (caer = vado lento). Render: tablero de tablas + 2 barandillas horneados (`hornear`).
  Datos: un puente en la etapa 4 (t 0.3, lado 1, off 60, largo 30, ancho 6) y otro en la etapa 5.
- Tests en `tests/relieve.mjs`: el lecho del río está por debajo de −1; un punto del puente es transitable y a 0.6;
  `campoMeta` da menos restante cruzando por el puente que vadeando al lado.

## C. M1i — rendimiento del terreno abierto
Medido por el Director (swiftshader, sin GPU, solo orientativo): 86-150 k triángulos y 100-160 draw calls según etapa.
- Medir con `?debug` en E3 (la peor) y E4 en calidad alta y baja; anotar en `docs/QA.md`.
- Si los draw calls > 150: fusionar los niveles lejanos (`LOD_LEJOS`) de todos los trozos en UNA malla (`mergeGeometries`)
  que se dibuja siempre y ocultar el nivel lejano de cada LOD (el cercano sigue por trozo).
- Calidad baja: `LOD_LEJOS` 200 en vez de 300 y sin `receiveShadow` en `buildCaras`.
- No tocar la niebla (520 u) ni la forma del relieve.

## D. M3d — embudos con carácter por decor
`buildCaras` pone bloques de roca en todas las celdas `muro`. Por decor:
- `llanura`/`pantano`: en las celdas de pared del embudo (t ≥ `embudo.desde`) NO caras de roca: arboleda densa
  (InstancedMesh de `pinoGeo`/sauce, 1 árbol por celda de 8 u con escala 1.2-1.8, a la altura `R.altura`), así el
  embudo es un valle entre bosques. El acantilado de la etapa 4 sigue con roca.
- `playa`: caras con color arena (`stage.suelo` ×0.85) y estratos suaves (dunas).
- `invierno`/`montana`: roca + losa de nieve encima de cada bloque cuyo `hi > 8` (segunda InstancedMesh fina blanca).
- `buildCaras(stage, track, R, { excluir })` recibe un filtro opcional; test en `tests/terrenoBloque.mjs`: en la etapa 5
  no hay caras en las celdas del embudo y sí árboles.

## E. QA-131 / QA-132 — objetos flotando
`asentar()` (terrenoBloque.js) sube cada malla/instancia por la altura en su CENTRO. Lo grande (rocas del decorado de
montaña, silos, graneros) sobre ladera queda flotando por el lado bajo.
- En `asentar`, para mallas e instancias con radio de huella > 3 u (usa `geometry.boundingBox` × escala): altura =
  MÍNIMO de `R.altura` en el centro y en 4 puntos del borde de la huella, menos 0.3 u.
- Decorado que caería sobre `R.muro`: escala 0 (no se dibuja).
- Comprobar con las capturas citadas en QA-131/QA-132 y una de la etapa 3 desde una colina.
