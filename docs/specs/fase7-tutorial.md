# P10 Tutorial contextual
- Solo si `perfil.tutorial` no está completo y el modo es Campeonato etapa 1 (o Exploración). Opción en el menú de pausa «Mostrar consejos» (on/off) guardada en el perfil.
- Consejos (cada uno una vez, máx. 1 a la vez, 3.5 s, caja inferior centrada, no tapa la mira):
  1. `sprint`: tras la cuenta atrás → «Mantén Shift para esprintar. Púlsalo al compás de la pisada para gastar menos.»
  2. `salto`: primer obstáculo bajo a < 25 u delante → «¡Espacio para saltar!»
  3. `stand`: primer rival dentro del cono con E disponible → «E: tu Stand. Mantén para apuntar, suelta para disparar.»
  4. `moves`: tras el primer uso de E → «Q y F son más movimientos. G con el Spin lleno: definitivo.»
  5. `combate`: rival a < 4 u → «V golpea, C bloquea, X + A/D esquiva.»
  6. `atasco`: `Recovery` detecta atasco → «Pulsa R para volver al camino.»
  7. `pozo`: pozo a < 30 u y resistencia < 0.4 → «Pasa despacio por el pozo para recuperar resistencia.»
- Lógica pura en `src/tutorial.js` (`siguienteConsejo(estado, vistos)` devuelve id o null) + `tests/tutorial.mjs`.
- Con controles táctiles, los textos nombran los botones en vez de las teclas.
