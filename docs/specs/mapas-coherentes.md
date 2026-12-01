# Spec: mapas mejores y más coherentes (directiva 2026-12-01) — Fase 20 «MC»

Objetivo: cada etapa se lee como un lugar real de su bioma; todo lo que hay está donde tiene sentido y ayuda a orientarse hacia la meta.
Herramienta de revisión: `node scripts/captura-cenital.mjs [etapas 0-6]` → `capturas/cenital-e<N>.png` (etapa entera, sin niebla) y `-a/-b/-c` (tercios a 320 u). Vista a ras de suelo: `ETAPA=n node scripts/captura-pos.mjs nombre:t:lado:off[:giro]`. **Ninguna tarea MC se marca sin las dos capturas antes/después.**
Ojo: en la vista entera el LOD lejano oculta parte del agua (E5); el agua se juzga en los tercios.

## Diagnóstico (capturas cenitales 2026-12-01, las 7 etapas)
| Problema | Dónde | Causa probable |
|---|---|---|
| Manchas de tierra/barro rectangulares de 8 u con bordes en escalón, repartidas sin motivo (en E6 marrón sobre nieve) | todas, peor E3/E4/E6 | color por celda escalonado + `superficies`/ruido sin suavizar |
| Bosques = disco perfecto de árboles equiespaciados | E2 (cactus), E4, E5, E6 | rejilla 9 u ± 2.5 dentro de un círculo (N1f) |
| Ríos finos y cortados (tramos sin agua donde el suelo asoma), rectos de borde a borde, sin origen ni desembocadura, el río E4 casi no se ve | E3, E4, E5, E7 | plano de agua a una altura que el relieve atraviesa; banda recta |
| Charcas azules redondas en mitad del prado (pozos), barriles/cajas rojos y troncos sueltos por todo el campo | todas | `repartoAbierto` uniforme sin reglas de contexto |
| Montañas = pirámides grises sueltas en mitad del llano; nieve a cota baja junto a la meta (E3) | E3, E6 | decor «montaña» repartido al azar, nieve por decor y no por altura |
| Sierras de banda = dos muros rectos paralelos con techo plano (desde arriba parecen una caja) | E2, E3, E4, E6 | perfil de `sierra` en `relieve.js` |
| Borde del mundo = muro de cubos gigantes volcados, igual en todos los biomas | E2-E6 | sierra de bloques de R1 |
| E1 y E7 son una isla rectangular rodeada de mar por los 4 lados | E1, E7 | mar = plano infinito por decor |
| E5 «pantano» se ve como una pradera verde normal | E5 | sin agua estancada ni vegetación propia |
| E7 Nueva York = 4 filas de manzanas sobre una explanada gris vacía | E7 | banda `manzanas` sin tejido urbano entre filas |
| Sin pueblos ni granjas junto a puentes/pasos; nada indica «aquí se cruza» salvo las balizas | todas | no existe el concepto |

## Reglas de coherencia (las comprueba `tests/coherencia.mjs`, MC1)
1. **Apoyo**: todo objeto de decorado u obstáculo se asienta en el suelo (|y − alturaSuelo| ≤ 0.5) y no cae en muro, agua (salvo juncos/cipreses de pantano marcados `enAgua`) ni sobre un hueco (puente/vado/paso ± 8 u).
2. **Sin solapes**: dos objetos no se interpenetran (distancia entre centros ≥ suma de huellas × 0.8); nada a < 40 u tras la línea de salida (ya N3f).
3. **Agua continua**: a lo largo del eje de cada río, la altura del suelo está ≥ 0.4 u por debajo del nivel del agua en el 100 % de las muestras cada 4 u (salvo vados y puentes). Ancho mínimo de río de banda 12 u.
4. **Puentes con sentido**: cada puente está sobre agua o barranco en su centro y sus dos cabezas en suelo transitable.
5. **Contexto**: pozos/abrevaderos a ≤ 60 u de un asentamiento o de un río; barriles/cajas/carros solo dentro de un asentamiento; rocas sueltas a ≤ 80 u de muro, sierra o barranco; juncos solo a ≤ 10 u de agua.
6. **Bioma**: cada tipo de decorado lleva la lista de biomas donde puede aparecer (`BIOMAS_DECOR` en `src/data/`); nada fuera de su bioma.
7. **Asentamientos**: cada banda (barranco, río, sierra) tiene ≥ 1 asentamiento a 25-70 u de uno de sus huecos, en la orilla de llegada o salida, en suelo llano.

## Diseño por etapa (objetivo de las revisiones [opus] MC-E1…E7)
- **E1 San Diego (playa)**: mar solo en el lado oeste (x < xMin) con playa de arena y espuma; el interior pasa de dunas a pradera costera con matorral. La ría nace en el borde este y desemboca en el mar (cauce que se ensancha). Pueblo de pescadores en la desembocadura.
- **E2 Desierto**: mesas agrupadas en 2-3 formaciones (no cubos sueltos), cañones con cauce seco serpenteante que acaba en ellos, oasis = charca + palmeras + verde alrededor (único sitio verde), bosque de cactus con contorno irregular.
- **E3 Montañas Rocosas**: cordilleras = bandas con picos de alturas variadas y nieve solo por encima de una cota; montañas sueltas solo en las faldas (a ≤ 120 u de una sierra o del borde); el torrente baja de la sierra (nace en ella) y cruza el valle; pinar en laderas.
- **E4 Llanuras**: pradera con trigales/campos en parcelas junto a granjas (manchas de cultivo rectangulares SOLO como campos con valla), río serpenteante ancho con granja en un puente, bosque irregular, colinas suaves; barro solo en orillas.
- **E5 Pantano/Misisipi**: agua estancada en charcas irregulares, cipreses en el agua, barro en orillas, el Misisipi ancho con embarcadero y pueblo junto al puente largo; la zanja de la ciénaga con pasarelas.
- **E6 Invierno**: nieve continua; la tierra/roca solo asoma en laderas empinadas (por pendiente, no manchas cuadradas); río helado; pinar nevado irregular; cabañas junto a los pasos.
- **E7 Nueva York**: tejido urbano que crece hacia la meta: afueras con granjas (t < 0.3) → pueblo de casas bajas (0.3-0.6) → manzanas densas (0.6-1); muelle y mar solo en un lado (East River); calles continuas, ninguna explanada vacía.

## Orientación
- Meta visible de lejos (arco + haz de luz ya existen). Un **hito por tercio** (molino, torre de agua, árbol gigante, faro, campanario…) del bioma, alineado con una ruta razonable y visible a 300 u.
- Balizas de huecos (N3h) se quedan; el asentamiento junto al hueco es la segunda pista.

## Transiciones
- Color del terreno interpolado entre celdas (sin escalón de 8 u) y manchas por ruido suave con borde irregular; franja de mezcla ≥ 12 u entre suelos (hierba→tierra→roca, arena→hierba, nieve→roca por pendiente).
- Bioma secundario por tercio permitido (p. ej. E3 valle verde → puerto nevado), con mezcla gradual.

## Rendimiento
- Asentamientos e hitos horneados en 1 malla por etapa o InstancedMesh por pieza; +≤ 6 draw calls por etapa; triángulos de decorado visibles +≤ 15 %.
- No cambiar `campoMeta` salvo que lo exijan los nuevos obstáculos (asentamientos sólidos → entran en `race.obstaculos`).

## Tareas (ROADMAP Fase 20) — orden
MC1 validador (dev) → MC2a/MC2b ríos (dev) → MC3 contexto y bioma del decorado (dev) → MC4 bosques irregulares (dev) → MC5 asentamientos datos (dev) → MC5o asentamientos de bloques (opus) → MC6 terreno suave y montañas/sierras (opus) → MC7 borde del mundo por bioma (opus) → MC8 hitos (opus) → MC-E1…E7 revisión por etapa (opus).

## Revisión MC-E (Director, 2026-12-01) y tareas MC9-MC12
Hecho por el Director: MC5o (asentamientos de bloques + corral), MC6 (`colorVertice`: color por vértice, roca por pendiente, nieve por altura, hondonadas más oscuras; sierras con picos y cimas nevadas; montañas sueltas solo en faldas), MC7 (`render/bordeBloque.js`: borde por bioma, mar solo al oeste en E1, East River al este en E7), MC8 (`race/hitos.js` + `render/hitosBloque.js`: hito por tercio a ≥ 40 u de las rutas rectas de la IA). Rocas del decorado (decor.js) solo a ≤ 80 u de sierra/barranco/borde.
Pendiente (lo peor que queda en las capturas):
- **MC9**: obstáculos sueltos sin motivo: `roca_grande` y `tronco` repartidos por todo el llano (E1, E5), vallas sueltas en E4. Misma técnica que MC3 con `roca` (recolocar junto a su contexto o quitar). El validador cuenta las tres en la regla 5.
- **MC10**: E5 sigue pareciendo una pradera. Charcas = polígono de contorno `r·(1 + Σ aₖ·sin(kθ + φₖ))` (k = 2..4) como los bosques de MC4; lecho a −1.2 u (el plano de agua del río sirve como referencia de altura); cipreses dentro marcados `enAgua` (la regla 1 ya los admite).
- **MC11**: E7 es una explanada gris con 4 filas de manzanas. Graduar: afueras (granja/casas con corral), casas bajas en hilera, plazas. Reutilizar `TIPOS.casa`/`corral` de `asentamientosBloque.js` y `edificioGeo` de `ciudadBloque.js` (1 InstancedMesh o 1 malla horneada).
- **MC12**: el agua de los ríos desaparece en el LOD lejano (vista cenital entera y de lejos en carrera).
