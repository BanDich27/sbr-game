# Spec: Carreras de mundo abierto (directiva 2026-11-29, punto 4)

## Idea
Salida y meta fijas; entre medias, terreno libre. `stage.puntos` pasa a ser un **camino de tierra opcional**: más rápido y seguro, pero más largo. Campo a través = terreno más lento, obstáculos y ríos. No hay penalización general "fuera de pista".

## Tarea A1 · Progreso por distancia a meta (núcleo)
Archivos: `src/race/track.js`, `src/race/racer.js`, `src/race/race.js`, tests.
- `Track` precalcula `this.acum[i]` = longitud de arco desde `pts[0]` hasta `pts[i]` (suma de segmentos) y `this.meta = pts[N]`, `this.radioMeta = ancho * 1.5`.
- `Track.restante(x, z, hint)`: busca el punto `i` más cercano. Búsqueda local ±12 alrededor de `hint`; **cada 10 frames o si la distancia local > ancho*2**, búsqueda global (401 puntos, barato). Devuelve `{ i, dist, restante: dist + (length - acum[i]) }`.
  - Así, atajar una curva hace saltar `i` hacia delante: el atajo cuenta como progreso de forma natural.
- `r.t = clamp(1 - restante / track.length, 0, 1)`. Mantener `r.t` y `track.length` con la misma semántica (0→1) para no romper `StandSystem`, minimapa, hazards y tests. Añadir `r.restante` (u) para el HUD.
- Meta: `r.finished` cuando `hypot(r.x - meta.x, r.z - meta.z) < radioMeta` (sustituye `r.t >= 0.995`). Mantener también `r.t >= 0.995` como seguro.
- `Race.position` sigue usando `r.t` (ahora derivado de distancia restante).
- Tests: `tests/race.mjs` añade caso: un corredor colocado en un atajo (en `pts[200]` desplazado 30 u fuera) tiene `t` coherente (≈ 0.5 ± 0.1) y uno en la meta termina.

## Tarea A2 · Terreno por zonas (camino opcional)
Archivos: `src/race/terrain.js` (nuevo, puro, sin Three), `src/data/stages.js`, `racer.js`.
- `terrenoEn(stage, track, x, z, dist)` → `{ tipo, vel, resist }`:
  - `dist <= ancho/2` → `camino` `{vel: 1, resist: 1}`.
  - Dentro de un río (`stage.rios`: polilíneas `[[x,z],...]` con `ancho`) → `agua` `{vel: 0.55, resist: 1.6}`.
  - Resto → `stage.terreno.campo` (sustituye a `fueraPista`): playa 0.85/1.1 (arena), desierto 0.8/1.3, montaña 0.75/1.4 (cuesta), llanura 0.9/1.0, ciudad 0.8/1.0.
- `Racer.maxSpeed` multiplica por `terreno.vel` (no por `fueraPista`); el gasto de resistencia por `terreno.resist`. Sandman (`carrera_*`) ignora el `vel` de campo pero no el de agua.
- `r.offTrack` se mantiene como `tipo !== 'camino'` (lo usan HUD/polvo).
- 1-2 ríos por etapa (no en etapa 1) cruzando el atajo obvio, que el camino cruza con un puente (zona de camino tiene prioridad sobre agua).
- Recuperación (`recovery.js`): quitar el aviso "Fuera de pista"; mantener "Sentido contrario" calculado respecto a la dirección a la meta (no a la tangente) y añadir "atascado" (velocidad < 1 con acelerador 3 s). R recoloca en el punto del camino más cercano.
- Test: `tests/terrain.mjs` (camino / agua / campo).

## Tarea A3 · Límites del mundo
- `stage.limites = { xMin, xMax, zMin, zMax }` (bbox del trazado + 250 u). `Racer.update` hace clamp y pone `speed *= 0.5` al tocar el borde.
- Render: borde natural por etapa en `decor.js` (mar en etapa 1 y 5, acantilados/rocas altas en 2-4) con InstancedMesh. Suelo que cubra todo el bbox.

## Tarea A4 · Orientación
- Baliza de meta: columna de luz (cilindro alto aditivo, 80 u, color de la etapa) + bandera alta en `track.meta`. Visible desde cualquier punto.
- HUD: flecha/brújula arriba en el centro que gira según `atan2(meta - jugador) - heading de cámara`, con "Meta: 1240 m" (`r.restante`, redondeado).
- Minimapa: dibuja el camino, la meta (bandera), los ríos y los corredores en coordenadas libres (no solo sobre el trazado).

## Tarea A6 · IA navega hacia la meta
- `r.ai.ruta`: `'camino'` o `'atajo'` (probabilidad por perfil/dificultad, ~40 % atajo).
  - Camino: comportamiento actual (punto del camino 25 u por delante).
  - Atajo: objetivo = punto del camino `acum` + 150 u por delante (o la meta si está a < 200 u), en línea recta.
- Evitación: 3 sondas (frente, ±25°) de 12 u contra obstáculos (cuando existan, B2) y bordes; gira hacia la sonda libre. Si queda atascado 2 s, vuelve a `ruta = 'camino'`.
- Test obligatorio: la IA termina las 5 etapas en 60-260 s sin atascarse (`tests/race.mjs`/`tests/stages.mjs`).

## Criterios de aceptación
- Ir por el camino o atajar son ambas viables; atajar ahorra ~10-20 % de distancia y cuesta velocidad.
- `npm run build && npm test` en verde en cada tarea; el juego sigue jugable.
