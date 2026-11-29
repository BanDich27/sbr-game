# QA log

- 2026-11-29 (f8fca00, núcleo de carrera): `npm ci`, build y test en verde; smoke + simulación de carrera (123 s) + nuevas comprobaciones de cuenta atrás, posiciones y resultados en `tests/race.mjs`.
- Sin imports rotos ni bucles pesados; se quitó la variable sin uso `pt` de `tests/race.mjs`.
- Bugs apuntados en "Bugs (QA)" del ROADMAP: fin de carrera ligado a `racers[0]`, teclas atascadas al perder el foco, limpieza de campos en `src/race`.
