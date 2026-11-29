# Spec: etapas y clasificación general (Director, 2026-11-29)

## Qué
5 etapas costa a costa, datos en `src/data/stages.js` (HECHO, Director). Tras cada etapa se reparten puntos y se muestra la clasificación general (GC). Ganador del Steel Ball Run = más puntos tras la Etapa 5.

| # | Etapa | Ancho | Terreno (fueraPista / gasto resistencia) | Peligro | Decoración |
|---|-------|-------|------------------------------------------|---------|------------|
| 1 | Playa de San Diego | 14 | 0.6 / 1.0 | — | palmeras, olas planas, arena |
| 2 | Desierto de Arizona | 14 | 0.55 / 1.3 | — | cactus saguaro, mesas rojas, calor (shimmer opcional) |
| 3 | Montañas Rocosas | 12 | 0.45 / 1.1 | Catch the Rainbow (t 0.35-0.6) | pinos cono, rocas, picos nevados al fondo |
| 4 | Grandes Llanuras | 18 | 0.75 / 0.9 | Mandom (t ≈ 0.5) | hierba alta, granjas, molinos |
| 5 | Nueva York | 14 | 0.5 / 1.0 | — (D4C ya no es peligro: Valentine corre) | bloques de edificios a ambos lados, meta en el puerto |

## Cómo
- `race/stageRun.js` (lógica pura, sin Three.js): `new Campeonato(racerIds)`; `registrar(resultados)` suma `puntosPorPuesto(pos)` a cada id; `general()` → `[{id, puntos, tiempoTotal}]` ordenado por puntos desc y, a igualdad, tiempo total asc. `etapaActual` 0..4; `terminado` tras la 5.
- Los corredores que no llegan cuando termina la carrera reciben su puesto según `race.results()` y tiempo = tiempo del ganador + 30 s (penalización) para el tiempo total.
- `Track` aplica `stage.terreno.fueraPista` en lugar del valor fijo; `Racer` multiplica su gasto de resistencia por `stage.terreno.resistencia`.
- Decoración por `stage.decor` en `render/decor.js`: una función por tipo, geometrías instanciadas (`InstancedMesh`), colocadas con semilla fija a > ancho/2 + 4 u de la pista. Máx. ~300 instancias por etapa.
- Flujo: menú → Etapa n → resultados de etapa + tabla GC (puesto, nombre, puntos, +puntos de la etapa) → botón "Siguiente etapa" → … → tras la Etapa 5 pantalla "Ganador del Steel Ball Run" con el campeón.
- `Race` sigue recibiendo un único `stage`; `main.js` crea una `Race` nueva por etapa y descarta la escena de la anterior (liberar geometrías).

## Criterios de aceptación
- Test Node: `Campeonato` con 3 etapas simuladas suma puntos y desempata por tiempo.
- Test Node: cada etapa de `STAGES` construye `Track` con longitud entre 1700 y 2600 u y el test de carrera simulada termina en 60-200 s en todas.
- Se pueden jugar las 5 etapas seguidas y la GC se actualiza tras cada una.
