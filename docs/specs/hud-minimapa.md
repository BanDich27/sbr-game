# Spec: Minimapa y tabla de posiciones en vivo

## Qué
El jugador no sabe dónde están los rivales ni cuánto le queda. Añadir un minimapa del trazado y una mini-tabla de posiciones.

## Cómo
1. `src/ui/minimap.js`: clase `Minimap(track)` con un `<canvas>` 2D de 160×160 (120×120 si `innerWidth < 600`), esquina superior izquierda bajo el nombre de etapa.
   - Al construir: normaliza `track.pts` al canvas (margen 8 px, misma escala en x/z, z hacia arriba) y dibuja la polilínea UNA vez en un canvas offscreen (línea 4 px color `stage.pista` aclarado, contorno negro 6 px). Salida verde, meta a cuadros (cuadrado blanco/negro).
   - `update(race, player)` cada 2 frames: copia el fondo y dibuja un punto por corredor (radio 3, color `def.colores` principal o `st.def.visual.color`); jugador radio 5 con borde blanco y flecha de `heading`.
2. Tabla de posiciones (`#h-tabla`, derecha bajo la posición): 5 filas = líder, 2 por delante del jugador, jugador (resaltado amarillo), 1 por detrás (sin duplicados). Cada fila: `1º Gyro  +12 m` (distancia `(o.t - player.t) * track.length`, signo). Se actualiza 4 veces por segundo, no cada frame.
3. Barra de progreso fina (`#h-prog`) en la parte superior: % recorrido del jugador con marcas de los rivales.
4. Todo con `pointer-events:none`; ocultar minimapa y tabla en la pantalla de resultados.
5. Respetar la opción "HUD reducido" de `pausa-opciones.md` si ya existe (oculta tabla, mantiene minimapa).

## Aceptación
- 60 fps sin caída medible: el trazado no se redibuja cada frame (test en `tests/render.mjs` o comentario con medición).
- Función pura `proyectar(pts, w, h, margen)` exportada y testeada en Node (puntos dentro de [margen, w-margen]).
- Legible en móvil (no tapa los botones táctiles: estos están abajo).
