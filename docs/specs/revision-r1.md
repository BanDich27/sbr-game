# Revisión visual R1 del mapa abierto (Director, 2026-12-01)

Capturas: `ETAPA=n node scripts/captura-pos.mjs …` (7 etapas, salida/mitad/meta, 60 u fuera del camino) y
`MODO=eliminatoria ETAPA=n node scripts/captura-pos.mjs nombre:pack:segundos:distancia` (detrás del grupo de rivales).
Para saber qué objeto hay bajo un píxel: `ETAPA=n node scripts/captura-pick.mjs t lado off px py [giro]` (lista mallas e instancias en el rayo).

## Ya corregido por el Director (R1)
- El «objeto gris redondo con raya negra flotando sobre el camino» de la etapa 4 (QA-131) era el reloj de Mandom
  (`hazardsFx.js`): un disco de 7 u a 12 u de altura en mitad de la pista. Ahora es una torre del reloj junto al camino
  (base, fuste, cabeza de madera, tejado, esfera dibujada con «6» rojo, aro dorado y agujas que giran hacia atrás).
- Borde del mundo: 4 cajas lisas de 45 u (una losa gris sin forma que se veía al fondo en todas las etapas de interior)
  → `sierraBorde()` en `track.js`: 3 filas de bloques de alturas variadas con color por etapa, 1 InstancedMesh.
- «Vivos 11/11» (eliminatoria) pisaba «Meta: … m» → bajado a `top:48px`.
- LOD lejano de jinetes (`?galeria&distancias`): impostor y modelo completo coinciden en silueta y color. Sin cambios.

## R1a [dev] Rivales por rutas distintas (mapa abierto)
Hoy (captura E4, 10-15 s, eliminatoria) los 10 rivales van en fila por la cinta del camino: el campo de distancias hace
que el camino sea siempre la bajada más rápida y `sesgo` (±4 por paso de sonda) apenas cambia nada.
- En `initAi`: `a.pasillo` = desplazamiento lateral preferido respecto al camino, repartido entre rivales
  (p. ej. `[-90,-60,-30,0,0,30,60,90…]` barajado con la semilla de la carrera; 2-3 rivales con 0 = camino).
- En la sonda del campo (`ai.js` ~l. 36): coste extra `+ 0.25 * |lat(px,pz) - a.pasillo|` donde `lat` es la distancia
  lateral con signo al punto del trazado más cercano (`track.pointAt(r.t)` + tangente). El peso se anula
  progresivamente en el último 15 % (`r.t > 0.85`) para que todos entren al embudo.
- Si la sonda del pasillo cae en muro/río sin puente, se usa el pasillo 0 durante 3 s (como `sinCampo`).
- Test `tests/ai.mjs` (o nuevo): simular E4 con 10 rivales 40 s → desviación típica de la distancia lateral al camino
  entre t 0.3 y 0.7 ≥ 25 u, y todos terminan (sin atascos) en < 1,15 × el tiempo actual del más lento.

## R1b [dev] Draw calls en la salida de Nueva York
Captura `MODO=eliminatoria ETAPA=6 … pack` en la salida: **591 draw calls** (E4: ~300). Medir con `?debug` cuánto
aportan los 10 rivales a cámara (modelo completo) frente a la ciudad. Si son los jinetes: al construir cada rival,
fusionar por material las piezas rígidas que no se animan por separado (torso+cabeza+sombrero; tronco del caballo)
con `mergeGeometries` (mismo aspecto), o adelantar el impostor a partir de 45 u en calidad baja/media.
Objetivo: ≤ 350 draw calls en esa captura sin cambiar el aspecto cercano (captura antes/después en `?galeria&cerca`).

## R1c [dev] Baliza de meta cerca
La columna de luz de la meta (`meta.js`, cilindro aditivo r=5) a menos de ~250 u parece un pilar blanco macizo
(capturas de llegada E2/E7). Bajar su opacidad con la distancia de la cámara: 0.4 a > 400 u → 0.08 a < 150 u
(en `onBeforeRender`, ya hay la distancia en `proxy`). Captura de la llegada en E2 y E7.
