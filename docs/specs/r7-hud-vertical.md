# R7: HUD en vertical sin solapes y textos de impacto que no se pisan (Director, 2026-12-01)

Capturas: `VW=390 VH=844 JUGS='diego valentine' MODO=campeonato OUT=capturas/r7 node scripts/captura-stands.mjs` → `capturas/r7/diego-e.png`, `valentine-q.png`.
AA5 cerró la función de cajas táctiles, pero en una carrera real a 390×844 los textos SIGUEN pisándose:

1. **Título** («Etapa 1: Playa de San Diego · Normal», 2 líneas) debajo de «Meta: 1442 m» (`#h-meta` centrado): se cruzan.
2. **Clasificación** (`#h-pos` + tabla, derecha) baja hasta y = 170 y pisa el **objetivo** (`objEl`, «Gana un sprint», `top: 156px`) y el **consejo** del tutorial («E: tu Stand. Pégate al rival…», caja centrada en y ≈ 150-220).
3. **Velocidad** «56 km/h» grande a la izquierda en y ≈ 185, encima del minimapa/consejo.
4. **Texto de impacto** («¡Pasar a otro mundo!», «¡YA!») a 60+ px ocupa 2-3 líneas y medio ancho de pantalla; encima, «SPRINT a 300 m» se escribe a la vez que «¡YA!» en el mismo sitio (también en horizontal: `capturas/pos-mce1.png`).
5. Los círculos de habilidad del HUD (E/Q/F abajo a la izquierda) duplican los botones táctiles Q/E de la derecha.

## Qué hacer (vertical = `innerHeight > innerWidth`)
- Título: en vertical solo el nombre corto de la etapa (sin «Etapa N:» ni dificultad), 1 línea, a la izquierda; `#h-meta` debajo del tiempo o en una fila propia (y ≥ 44).
- Clasificación en vertical: máximo 3 filas (la tuya + la de delante + la de detrás), font 12 px.
- Objetivo y consejo: debajo de la clasificación medida en vivo (`getBoundingClientRect().bottom + 6`), no en `top` fijo; el consejo en vertical va abajo, encima de la barra de resistencia (y ≈ 60 % del alto), ancho ≤ 92 vw.
- Velocidad en vertical: tamaño 22 px, junto a la barra de resistencia (abajo), no arriba.
- Textos de impacto: cola de 1 (el nuevo espera a que acabe el anterior o lo sustituye si es más importante: «¡YA!» > habilidad > aviso de sprint); en vertical `font-size: min(48px, 11vw)` y 1 línea (texto ≤ 16 caracteres; «¡Otro mundo!» en vez de «¡Pasar a otro mundo!»).
- Táctil: ocultar los círculos de habilidad del HUD cuando hay botones táctiles (el anillo de recarga de JS11 va en el botón táctil).

## Criterios de aceptación
- Test nuevo en `tests/hud-cajas.mjs` (o `tests/hud-vertical.mjs`): función pura `cajasHudTexto(w, h, opts)` que devuelve las cajas de título, meta, tiempo, posición/tabla, objetivo, consejo, velocidad e impacto; sin intersecciones a 390×844, 360×640, 844×390 y 1280×720.
- e2e a 390×844 (`VW=390 VH=844`) sin errores; capturas `diego-e.png` y `valentine-q.png` sin textos pisados, antes/después en `DECISIONS.md`.
- «¡YA!» y «SPRINT a 300 m» nunca a la vez (test puro de la cola de impacto).
