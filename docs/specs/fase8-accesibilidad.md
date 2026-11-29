# Fase 8 · S9 Accesibilidad (Director 2026-11-29)

- **Remapeo de teclas**: `src/options.js` guarda `teclas: { acel:'KeyW', ... }`; `game.js` lee `keys[opts.teclas.x]` en vez de códigos fijos. Panel de opciones: lista de acciones, clic y pulsar tecla; detecta duplicados; botón «Restablecer». Validación: valores desconocidos vuelven al defecto (test en `tests/options.mjs`).
- **Modo daltónico**: opción que cambia la barra de resistencia (verde/amarillo/rojo → azul/naranja/morado con patrón rayado al agotarse), la mira (rojo → amarillo con borde negro) y los marcadores del minimapa (formas distintas, no solo color).
- **Escala del HUD**: 80-140 % (CSS `--hud-escala` en `#hud`), útil en móvil.
- **Subtítulos de sonidos clave**: con la opción activada, los eventos de audio importantes (silbato del tren, proyectil que llega, jefe, cuenta atrás) muestran un rótulo pequeño abajo a la izquierda 1.5 s.
- Todo en español, guardado en `sbrOpts` con validación.
