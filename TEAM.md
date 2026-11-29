# Equipo de agentes (cada uno es una rutina en la nube con su modelo)

**Funcionan como UN equipo, sin horarios individuales.** Trabajan encadenados (cada uno lanza al siguiente) hasta que se agota la ventana de uso (~5 h). Después el equipo se reactiva entero cada 8 h (00:07, 08:07 y 16:07 UTC = 3 ventanas al día).

| Rol | Modelo | Frecuencia (UTC) | Función |
|---|---|---|---|
| Director | Opus | lo lanza la cadena (≈1/día) | Cerebro: convierte DIRECTIVES en tareas, revisa la calidad del trabajo del día, diseña specs, decide arquitectura |
| Desarrollador | Sonnet | arranque del equipo cada 8 h + cadena | Implementa tareas `[dev]` del ROADMAP: código, escenas 3D, mecánicas |
| QA / Mantenimiento | Haiku | lo lanza el Desarrollador | Build, tests, detectar bugs, tareas triviales y limpieza |

## Cadena automática (los agentes se llaman entre sí)
IDs de rutina (usa la herramienta del conector Claude_Code_Remote para lanzarlas con "run"):
- Desarrollador: trig_0187KCahuWKfRU11dsTgdSrN
- QA: trig_016xMVTNJkKEhnFzckWSFBmT
- Director: trig_019bsbDbHtqsAx9Xq9yRv1oo

Al TERMINAR tu trabajo (y haber hecho push), decide quién va después y lánzalo:
- Desarrollador -> lanza QA (solo si hiciste commits nuevos).
- QA -> si hay DIRECTIVES pendientes, o ROADMAP con menos de 3 tareas [dev] sin marcar, o `director_last` tiene más de 24 h: lanza Director. Si no, si quedan tareas [dev]: lanza Desarrollador.
- Director -> lanza Desarrollador.
- Si no había nada que hacer (sin cambios, sin tareas), NO lances a nadie: la cadena se detiene.

Estado compartido en `.team/state.json`:
- Al empezar: lee `heartbeat`. Si es de hace MENOS de 60 minutos y NO te ha lanzado otro agente (tu prompt no dice "lanzado por la cadena"), otra cadena está viva: termina sin hacer nada.
- Al empezar y justo antes de lanzar al siguiente: actualiza `heartbeat` (hora UTC actual, comando `date -u +%Y-%m-%dT%H:%M:%SZ`) y `last_agent`, haz commit y push. El Director actualiza además `director_last`.

Límites de uso: si algo falla por límite de uso o error al lanzar al siguiente, NO reintentes y termina. La cadena queda parada y el Desarrollador, que tiene el arranque programado del equipo cada 8 h, la reinicia. QA y Director ya NO tienen horario propio (solo los lanza la cadena).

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
