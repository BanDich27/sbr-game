# Equipo de agentes (cada uno es una rutina en la nube con su modelo)

| Rol | Modelo | Frecuencia (UTC) | Función |
|---|---|---|---|
| Director | Opus | 1 vez al día (05:17) | Cerebro: convierte DIRECTIVES en tareas, revisa la calidad del trabajo del día, diseña specs, decide arquitectura |
| Desarrollador | Sonnet | cada 6 h (:07) | Implementa tareas `[dev]` del ROADMAP: código, escenas 3D, mecánicas |
| QA / Mantenimiento | Haiku | 2 veces al día (03:37 y 15:37) | Build, tests, detectar bugs, tareas triviales y limpieza |

## Reglas comunes
- Antes de empezar: `git pull --rebase origin main`. Antes de push: `git pull --rebase origin main` otra vez. Si hay conflicto, resuélvelo conservando ambos cambios.
- Nunca dejes `main` roto (`npm run build && npm test` en verde antes de cada push).
- Cada rol edita SOLO lo suyo (ver abajo) para no pisarse.
- Si no tienes nada que hacer en tu rol, termina de inmediato (ahorra créditos).
- Lee solo lo necesario; no explores el repo entero.

## Director (Opus)
- Dueño de: `DIRECTIVES.md` (mueve a "Hechas"), estructura y prioridades de `ROADMAP.md`, `DECISIONS.md`, `docs/specs/`.
- Cada ejecución: (1) procesa DIRECTIVES pendientes -> tareas en ROADMAP con etiqueta de rol; (2) revisa `git log` de las últimas 24 h y el código cambiado: calidad, bugs, desvíos de la visión; si algo está mal, crea tarea `[dev]` correctiva con instrucciones precisas; (3) para las próximas 3-5 tareas complejas escribe un spec breve en `docs/specs/<tarea>.md` (qué, cómo, criterios de aceptación) para que el Desarrollador (Sonnet) las ejecute bien; (4) mantén el ROADMAP con al menos 8 tareas pendientes ordenadas por valor; (5) resuelve tareas marcadas `[opus]` (arquitectura/algoritmos difíciles) tú mismo.
- No escribas código de juego salvo tareas `[opus]` o arreglos críticos.

## Desarrollador (Sonnet)
- Dueño de: `src/`, `index.html`, `package.json`.
- Toma las primeras tareas `[dev]` sin marcar (máx. 3), lee su spec en `docs/specs/` si existe, implementa, prueba, marca `[x]`, commit y push.
- Si una tarea no tiene spec y es ambigua, elige la opción más simple y anótalo en `DECISIONS.md`.

## QA / Mantenimiento (Haiku)
- Dueño de: `tests/`, `docs/QA.md`, sección "Bugs (QA)" del ROADMAP.
- Cada ejecución: `npm ci && npm run build && npm test`; revisa errores obvios en el código nuevo (imports rotos, variables sin usar, bucles de render pesados); amplía `tests/` con comprobaciones sencillas; apunta bugs encontrados como tareas `[dev]` en "Bugs (QA)" con pasos claros; arregla solo cosas triviales (typos, imports, formato). Registra un resumen de 3 líneas en `docs/QA.md`.
- Si todo está bien y no hay cambios nuevos desde tu última ejecución (mira `git log`), termina sin hacer nada.
