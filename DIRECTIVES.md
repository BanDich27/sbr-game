# DIRECTIVAS DEL JEFE (prioridad máxima)

El dueño del proyecto escribe aquí órdenes en cualquier momento (añadir, quitar, cambiar cosas).
La IA las lee ANTES que el ROADMAP, las ejecuta primero, las traduce a tareas en ROADMAP.md si son grandes,
y las mueve a la sección "Hechas" con fecha. Si una orden choca con el ROADMAP, gana la orden.

## Pendientes
(ninguna)

## Hechas
- (2026-11-29) VALENTINE CORRE. Funny Valentine pasa a ser un corredor más del roster, jugable y rival de IA en todas las carreras (no solo antagonista de etapa). Su Stand D4C pasa a ser habilidad de corredor (tecla E / IA) en vez de peligro de etapa: actualiza `src/data/racers.js`, `src/data/stands.js`, los specs en `docs/specs/` y las tareas del ROADMAP en consecuencia, y anota la decisión en `DECISIONS.md`. Mantén su identidad visual (traje, peinado y colores propios) en estilo toon.
  → Hecha 2026-11-29 (Director): Valentine añadido a RACERS (11 corredores), D4C = habilidad activa `swap` en stands.js; specs stands/toon/rivals/race-core/arquitectura actualizados; peligro D4C eliminado del ROADMAP; decisión en DECISIONS.md.
- (2026-11-29) CARRERAS Y PERSONAJES. Prioridad alta, antes que el resto del ROADMAP:
  1. Carreras de Steel Ball Run jugables, etapa a etapa, con competidores de la carrera original (mínimo: Johnny Joestar, Gyro Zeppeli, Diego Brando, Mountain Tim, Sandman, Hot Pants, Wekapipo, Magent Magent, Pocoloco, Norisuke Higashikata/Benjamin Bunny; el Director puede ajustar la lista y añadir más).
  2. Los 10 Stands más importantes de la saga SBR como habilidades/mecánicas, con identidad propia. Propuesta inicial (el Director decide la lista final): Tusk (Acts 1-4), Ball Breaker, D4C, Scary Monsters, Mandom, Hey Ya!, Cream Starter, Oh! Lonesome Me, Catch the Rainbow, 20th Century Boy.
  3. Cada personaje y Stand debe ser identificable de un vistazo, pero SIN buscar realismo: estilo low-poly estilizado/cel-shading con contorno grueso, siluetas y paleta de colores distintivas, accesorios icónicos (p. ej. sombrero y esferas de Gyro, uniforme y látigo de Diego), y poses/efectos visuales propios por Stand. Todo procedural o CC0, sin assets oficiales.
  4. Por ahora solo esto: carreras + personajes + Stands. Nada de combates complejos ni historia hasta nueva orden.
  → Hecha 2026-11-29 (Director): traducida a tareas en ROADMAP, roster y Stands en src/data/, specs en docs/specs/. Lista final de Stands en docs/specs/stands.md.
