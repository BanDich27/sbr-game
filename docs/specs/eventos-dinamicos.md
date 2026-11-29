# F6b Eventos dinámicos: estampida (llanuras) y carruajes (Nueva York)
Ya existen: tormenta de arena (etapa 2, `game.js` niebla) y desprendimientos (`race/hazards.js`). Esto añade dos eventos **móviles**.

## Qué
- **Estampida** (etapa 4, llanuras): manada de 8-12 bisontes que cruza el camino de lado a lado en una franja `t ∈ [0.45, 0.65]`. Sale cuando el líder entra en la franja; dura ~12 s y se repite una vez más (cada 25 s) mientras haya corredores en la franja.
- **Carruajes** (etapa 5, Nueva York): 4-6 carruajes que circulan por el camino en sentido contrario, en `t ∈ [0.3, 0.9]`, en bucle durante toda la etapa.

## Cómo
- Lógica en `src/race/hazards.js` (sin THREE salvo vectores; testeable en Node): nueva lista `this.moviles = [{ x, z, vx, vz, r, tipo }]`.
  - Estampida: nacen en un lateral a 40 u del eje del camino (normal de `track.tangentAt`), velocidad 9 u/s hacia el otro lado, separación aleatoria con la semilla de la etapa (`seed` como en las gotas). Mueren al pasar 40 u del otro lado.
  - Carruajes: avanzan por el trazado con `tc` propio decreciendo (8 u/s), desplazados `+ancho/4` del centro; al llegar a 0.3 vuelven a 0.9.
  - Colisión (radio 1.8 bisonte, 2.2 carruaje) con corredores sin `fx.invuln` y `r.y < 0.5`: `stands.add(r, { tipo: 'stun', restante: 0.8 })` + `r.speed *= 0.4`; cooldown por corredor 1.5 s (`m.cd` Map). Saltar (`r.y > 0.5`) los esquiva: es el juego de habilidad.
  - Datos en `src/data/stages.js`: `eventos: [{ tipo: 'estampida', zona: [0.45, 0.65] }]` (etapa 4) y `[{ tipo: 'carruajes', zona: [0.3, 0.9] }]` (etapa 5). Hazards los lee además de `peligro`.
- IA (`race/ai.js`): si un móvil está a < 12 u delante y en trayectoria de choque, desviar `hint` lateralmente o saltar (misma tirada `saltoOk` que obstáculos).
- Render: `src/render/hazardsFx.js` dibuja los móviles con `InstancedMesh` (bisonte: caja marrón oscuro + joroba + cuernos; carruaje: caja negra con 4 ruedas). **No** son assets: el Director puede sustituirlos luego por .glb (tarea [opus]). Polvo con `Dust` al pasar la estampida. Aviso «¡ESTAMPIDA!» / «¡CARRUAJES!» la primera vez (como `tormentaAviso`).
- Audio: retumbar grave (ruido filtrado lowpass 120 Hz) mientras la estampida esté a < 60 u del jugador.

## Criterios de aceptación
- `tests/hazards.mjs`: con la etapa 4 simulada, aparecen bisontes, cruzan y un corredor parado en su camino recibe `stun`; uno con `y = 1` no. Etapa 5: los carruajes se mueven en sentido contrario y vuelven a 0.9.
- `tests/stages.mjs` sigue pasando (la IA termina las 5 etapas en el rango de tiempo).
- Sin nuevas mallas por bisonte (InstancedMesh: ≤ 2 draw calls por tipo).
