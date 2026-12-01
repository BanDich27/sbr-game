# Spec N0 — Sin camino, meta en recta, obstáculos y ruta libre (Fase 19)

Directiva del jefe (2026-12-01, URGENTE): **no hay camino**. Salida y meta en recta, línea de salida y de meta de lado a lado,
y entre ambas terreno libre cortado por **obstáculos que obligan a elegir ruta**: barrancos con 2-4 puentes, montañas con
pasos, ríos con vados/puentes y bosques. Etapa de prueba: **etapa 4** (Grandes Llanuras). Después (N2) las 7 etapas.

Idea clave (para que cada paso sea pequeño): **el `Track` se queda, pero su trazado es un eje recto interno e invisible**
de (0,0) a (0,`largo`). Todo lo que hoy se coloca por `(t, lado, off)` (colinas, zonas, pozos, partes, superficies, jefe,
Mandom) sigue funcionando sin tocar datos: en un eje recto `(t, lado, off)` es simplemente `x = −lado·off`, `z = t·largo`.
Lo que se quita es lo que hace del eje un **camino**: la cinta, los postes, la bonificación de velocidad, el aplanado y el
pasillo despejado a lo largo del eje, y la IA/recuperación que vuelven «al camino».

---

## 1. Datos de etapa (`src/data/stages.js`)

```js
{ id: 4, ..., sinCamino: true, largo: 1500, anchoMapa: 440,   // `puntos` y `escala` se ignoran si sinCamino (se pueden borrar en N2)
  ancho: 18,                                                  // solo arco de salida/parrilla; ya NO es un camino
  embudo: { desde: 0.9, ancho: 80 },                          // opcional: últimos 10 % entre paredes; meta de lado a lado del embudo
  obstaculos: [                                               // bandas que cruzan TODO el ancho (x de xMin a xMax)
    { tipo: 'rio',      t: 0.2,  giro: 0.15, ancho: 16, puentes: [{ x: -120, ancho: 12 }, { x: 70, ancho: 10 }], vados: [{ x: 160, ancho: 30 }] },
    { tipo: 'barranco', t: 0.42, giro: -0.1, ancho: 26, hondo: 12, puentes: [{ x: -150, ancho: 12 }, { x: -10, ancho: 10 }, { x: 140, ancho: 14 }] },
    { tipo: 'sierra',   t: 0.64, giro: 0,    fondo: 70, alto: 32, pasos: [{ x: -100, ancho: 26, alto: 0 }, { x: 120, ancho: 44, alto: 14 }] },
    { tipo: 'bosque',   t: 0.8,  x: -40, r: 70 },                // círculo; no corta todo el ancho
  ],
  relieve: { colinas: [...] },                                // lo de (t,lado,off) sigue valiendo; quitar acantilados/barrancos viejos
}
```

- **Banda** = recta que pasa por `(0, t·largo)` con ángulo `giro` (rad, |giro| ≤ 0.3) respecto al eje X. Coordenadas de una
  banda: `u` = posición a lo largo de la banda (≈ x), `v` = distancia con signo a la recta (≈ z − zBanda). Los huecos
  (`puentes`, `vados`, `pasos`) se dan por `x` (centro) y se colocan en `u = x`.
- Reglas de diseño por etapa (valen para N2): 2-4 bandas que crucen todo el ancho, separadas ≥ 0.12 de t, ninguna en
  t < 0.1 ni t > embudo.desde − 0.04; cada barranco con 2-4 puentes; cada sierra con 2-3 pasos (uno llano y estrecho, otro
  ancho y en cuesta = riesgo/premio); cada río con ≥ 1 puente y ≥ 1 vado; huecos a ≥ 60 u entre sí y a ≥ 40 u del borde.
  El hueco más corto en línea recta nunca está en x = 0 para todas las bandas (que «todo recto» no sea siempre lo mejor).
- N2 (Nueva York): banda `{ tipo: 'manzanas', t, fondo, calles: [{x, ancho}] }` = fila de edificios de lado a lado (muro) cuyas
  `calles` son los huecos (avenidas anchas y callejones ≥ 10 u); solo giro 0. Cuenta como banda que cruza (máx. 6 en total, 0-4 naturales).
- Medidas mínimas por la rejilla (relieve 4 u, campo 8 u): puente ≥ 10 u de ancho, paso ≥ 22 u, barranco ≥ 22 u de ancho
  (más que un salto: vy 7, g 20 → ~0.7 s ≈ 17 u) y hondo ≥ 8 (muro por pendiente).

## 2. Módulo nuevo `src/race/bandas.js` (puro, sin Three)

```js
construirBandas(stage, track) → [{ tipo, t, cx, cz, dx, dz /*dirección u*/, nx, nz /*normal v*/, ancho|fondo, hondo|alto, huecos:[{tipo:'puente'|'vado'|'paso', u, ancho, alto?}] }]
coordBanda(b, x, z) → { u, v }
hueco(b, u, margen = 0) → hueco | null
puentesDeBandas(bandas) → [{ x, z, tx, tz, largo, ancho }]   // mismo formato que construirPuentes; tx,tz = normal de la banda
```
- Cacheado en `track.bandas ||= construirBandas(...)`. Sin `stage.obstaculos` → `[]` (el resto de etapas no cambia).
- Puente de barranco/río: rectángulo centrado en el hueco, `largo = ancho de banda + 10`, eje largo = normal de la banda.
  `construirRios` añade estos puentes a `rios.puentes` → `enPuente`, `terrenoEn`, `relieve`, `campoMeta` y `buildPuentes`
  los ven sin cambios de interfaz. Un río de banda es un segmento `{ax,az,bx,bz,ancho}` de borde a borde del mapa con
  `vados: [{u, ancho}]` (los ríos viejos por `t` siguen igual).

## 3. Qué se quita y qué depende del camino (inventario contra el código)

| Sistema | Hoy (camino) | Sin camino (`stage.sinCamino`) | Paso |
|---|---|---|---|
| `track.js` constructor | Catmull-Rom de `stage.puntos`·escala; `limites` = bbox + 250 | eje `[(0,0),(0,largo)]`; `limites = {xMin:−anchoMapa/2, xMax:+anchoMapa/2, zMin:−40, zMax:largo+120}`; `track.sinCamino = true` | N1a |
| `track.buildMesh` | cinta de tierra, postes cada 20 u, arco de salida de `ancho` | sin cinta ni postes; `lineaSalida(anchoMapa)` en z = 0 de lado a lado + arco en el centro; meta igual (embudo) o, sin embudo, franja de lado a lado | N1a |
| Parrilla (`race.js` ctor) | 2 columnas a x ±3 | fila de 6 × 2: `x = (i%6 − 2.5)·7`, `z = ⌊i/6⌋·−5` (detrás de la línea) | N1a |
| `cruzaMeta` | ancho = embudo o `track.ancho` | sin embudo: `anchoMapa` | N1a |
| `terrenoEn` / `racer.update` | `dist ≤ ancho/2` → CAMINO (vel 1) frente a campo 0.75-0.9 | `racer` pasa `dist = 999` (nunca CAMINO); campo base **vel 1** (`resist` del decor); lo lento es explícito: barro, agua, vado, bosque, cuesta | N1b |
| `campoMeta` | celdas de cinta = vel 1 | no marca cinta | N1b |
| Lluvia / regla `campoTraves` / técnica `carrera*` | actúan sobre `tipo === 'camino'` | lluvia: campo × `LLUVIA.velCamino`; `campoTraves`: no aplica (sin efecto, `desafio.js` la filtra en etapas sinCamino); `carrera*` ignora la penalización de barro y bosque (no la de agua) | N1b |
| `offTrack` | `tipo !== 'camino'` | siempre false (no hay pista) | N1b |
| `relieve.js` | aplanado a ±(ancho/2+28) del eje → pasillo llano visible | sin aplanado del eje; solo salida (z < 40) y meta (r 50); embudo por `|x|` (ya funciona: d = |x| en eje recto) | N1b |
| `reparto.js`, `obstacles.js`, `decor.js` | excluyen ancho/2+8 del eje; obstáculos y decorado en filas a los lados del eje | sin exclusión del eje; obstáculos/decor solo por `repartoAbierto` (todo el mapa); ningún obstáculo «sobre el camino» | N1b |
| Atajos, chevrones | por curvatura del trazado | eje recto ⇒ `construirAtajos` = [] y 0 chevrones solos; no hace falta código | — |
| IA (`ai.js`) | `ruta: 'camino'|'atajo'`; atasco → vuelve al camino; `lat()` por punto del camino | siempre campo de flujo (sin rama `atajo` ni objetivo en `track.pts`); `a.pasillo` = x preferida por corredor repartida en ±150 (elige puente/paso distinto); atasco → `sinPasillo` + recolocar seguro; recorte del melee por `anchoMapa`; `lat(x,z) = −x` | N1c |
| Recuperación (`recovery.js` `recolocar`) | al punto del camino `pts[hint]` (podría caer en un barranco) | `r.seguro`: última posición (cada 0.5 s) en suelo, sin muro, sin agua y con campo finito; `recolocar` va ahí mirando a la bajada del campo (mejor de 8 direcciones a 10 u) | N1c |
| Progreso `r.t`, posición, distancia a meta | ya por `campo.restante` (M1c) | igual; el campo ya rodea barrancos/sierras porque son muro | — |
| Sprints (`sprints.js`, puertas en `game.js`) | `r.t ≥ T` y puerta de `stage.ancho` en el eje | cruce por plano: `actualizarSprints(e, corredores, prog)` con `prog = r => r.z / largo` en sinCamino; visual = línea de banderines de lado a lado + puerta de 30 u en el centro | N1g |
| Checkpoints | no existen (los «controles» son los sprints) | — | — |
| Peligros (`hazards.js`) | gotas/rocas en ±ancho/2 del eje; estampida/tren cruzan ±50 u; reloj de Mandom en el eje | gotas en ±(anchoMapa/2 − 40); estampida y tren cruzan todo el ancho (lat ±anchoMapa/2); reloj sigue en el eje (es una torre en el campo) | N1g |
| Rampas (`rampas.js`) | en el centro del eje en tramos rectos | x al azar determinista en ±150, sobre suelo llano (pendiente < 0.15), fuera de bandas/agua/bosque | N1g |
| Zonas, pozos, partes, jefe, retos | `(t,lado,off)` | sin cambio (eje recto) | — |
| Minimapa / mapa grande | `proyector(track.pts)` + línea del trazado | `proyector` sobre las 4 esquinas de `limites` (el eje recto da ancho 0); sin línea; dibujar bandas (barranco marrón oscuro, río azul, sierra gris) con sus huecos en color claro, bosques verdes, línea de salida y de meta | N1h |
| Cámara | sigue al jinete (no usa el camino) | sin cambio | — |

## 4. Obstáculos en relieve, terreno y render

- **Barranco** (relieve): `h = −hondo` si `|v| < ancho/2 − 2`, transición en 2 u ⇒ pendiente > 1 ⇒ **muro** a ambos
  lados (no transitable ni saltable); aplanar a 0 el terreno a < 20 u de la banda (bordes limpios para los puentes).
  Puentes: tablero a `PUENTE_ALTO` sobre el ancho del puente; **tras** calcular muros por pendiente, forzar `mur = 0` en las
  celdas `enPuente(…, 0)` (si no, el gradiente del borde marca el tablero como muro y el puente queda cerrado). Las celdas
  justo fuera del tablero siguen siendo muro ⇒ barandilla física. Superficie del fondo: barro (no se alcanza).
- **Sierra**: `h += alto·perfil(|v| / (fondo/2))` (perfil = 1 − suave(x) con borde abrupto ⇒ muro en las laderas).
  Pasos: dentro de `|u − x| < ancho/2` la altura baja a `alto` del paso (0 = garganta llana y estrecha entre paredes de
  roca; > 0 = puerto en cuesta, pendiente ≤ 0.8 a lo largo, que cansa: `racer.pend`) con 8 u de transición (flancos muro ⇒
  cañón; `buildCaras` ya pone caras de roca en muros).
- **Río de banda**: segmento de borde a borde, lecho −1.5 (QA-127 ya lo hace), `AGUA` (vel 0.55) — se puede vadear nadando
  despacio, es la opción mala; `vados` → `VADO` (0.75); puentes → tablero (vel 1). Render: el plano de río actual sirve.
- **Bosque**: círculo `{x, z = t·largo, r}`; terreno `BOSQUE = { tipo: 'bosque', vel: 0.85, resist: 1.1 }` en `terrenoEn`;
  árboles no saltables (`arbol`, colisión por `Rejilla`) en rejilla de 9 u con jitter ±2.5 (pasillos ≥ 4 u), máx. 220 por
  bosque, nunca en muro/agua. Más corto en línea recta pero lento y con zigzag.
- `campoMeta` no necesita cambios: barrancos y laderas son muro (vel 0), agua/vado/bosque tienen su vel, y el coste de la
  cuesta ya está. Verificar solo que cada puente/paso tiene celdas de campo finitas (test).

## 5. Orden de implementación (cada paso: build + test en verde y juego jugable)

Ver ROADMAP Fase 19, tareas N1a-N1h (+ N1o de assets). Los tests que hoy fijan datos de la etapa 4 (`relieve.mjs`,
`relieveFisica.mjs`, `campoMeta.mjs`, `ia-abierta.mjs`, `reparto.mjs`, `terrenoBloque.mjs`, `stages.mjs`, `hazards.mjs`)
se adaptan en el paso que los rompa: si comprueban algo del camino, pasarlos a otra etapa abierta (3 o 5) o a la nueva lógica.

1. **N1a** eje recto, límites, salida y meta en recta (la etapa 4 ya se corre en línea recta; aún hay «camino invisible»).
2. **N1b** fuera el camino: sin bonificación, sin aplanado ni pasillo, decorado/obstáculos por todo el mapa.
3. **N1c** IA y recuperación sin camino (antes de poner obstáculos que encierren).
4. **N1d** `bandas.js` + barranco con puentes.
5. **N1e** sierra con pasos.
6. **N1f** río de banda con vados y puentes + bosque.
7. **N1g** sprints, peligros y rampas a lo ancho.
8. **N1h** minimapa y mapa grande sin camino.
9. **N1o** [opus] assets: puente largo de barranco, garganta/puerto, vados, bosque, línea de salida y banderines; capturas.
10. **N2** [opus] revisión con capturas y paso a las 7 etapas (datos `obstaculos` por etapa, Nueva York = calles como bandas
    de manzanas, ver §1 reglas de diseño).

## 6. Criterios de aceptación de N1 (etapa 4)

- No se ve ninguna cinta de tierra ni postes; desde la salida se ve la meta al fondo en línea recta.
- Líneas de salida y meta de lado a lado (salida = todo el ancho; meta = ancho del embudo).
- Ningún punto del mapa da bonificación por estar en el eje: `terrenoEn` nunca devuelve `camino` en sinCamino.
- Hay que cruzar el barranco por un puente (3), la sierra por un paso (2) y el río por puente, vado o nadando.
- Con 10 rivales (semilla fija, 240 s simulados): todos terminan, ≥ 2 puentes distintos usados en el barranco y ≥ 2 pasos
  o puentes distintos en total, ninguno parado > 5 s seguidos.
- FPS/draw calls de la etapa 4 no peor que antes (+≤ 10 draw calls; anotar en `docs/QA.md`).
