# Fase 11 · U4 Modo Eliminatoria

**Qué:** modo de juego nuevo (menú de modos): la etapa se divide en 4 controles (t = 0.25, 0.5, 0.75 y meta). Al pasar el **líder** por cada control, quien vaya **último** en ese momento queda eliminado (letrero «¡ELIMINADO: Pocoloco!», su modelo frena y desaparece con un fundido de 1 s). Con 11 corredores quedan 8 en la meta; el jugador eliminado ve «ELIMINADO – puesto N» y puede reintentar. Ganar paga como una victoria de campeonato ×1.5. Inspiración: modos «battle royale» de Roblox.

**Cómo**
- Lógica pura en `src/race/eliminatoria.js`: `crearEliminatoria(n)`, `controlar(estado, corredores)` → lista de eliminados nuevos cuando el máximo `t` de los vivos cruza el siguiente control; el último = menor `t` entre vivos no terminados (desempate: mayor distancia a meta). Los eliminados pasan a `r.eliminado = true`, `finished = true`, `tiempo = null` y no cuentan en posiciones ni en la goma elástica.
- `Race`: modo `'eliminatoria'` que llama a `controlar` cada frame. La IA de un eliminado se detiene. HUD: «Vivos 9/11» y aviso 3 s antes de cada control si el jugador va en los 2 últimos («¡PELIGRO!» en rojo).
- Récord por `eliminatoria|dificultad|etapa`; sin fantasma.

**Aceptación:** `tests/eliminatoria.mjs`: 4 eliminaciones en orden correcto con t simulados; el jugador puede ser eliminado; un corredor ya terminado no se elimina; con 3 corredores no se elimina por debajo de 1 superviviente. Carrera completa con IA en las 7 etapas sin errores.
