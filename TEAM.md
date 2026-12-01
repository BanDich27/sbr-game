# Equipo de agentes (cada uno es una rutina en la nube con su modelo)

**Funcionan como UN equipo, sin horarios individuales.** Trabajan juntos en una sola sesión (un orquestador que llama a subagentes Opus/Sonnet/Haiku) hasta que se agota la ventana de uso (~5 h). Después el equipo se reactiva entero cada 8 h (00:07, 08:07 y 16:07 UTC = 3 ventanas al día).

| Rol | Modelo | Frecuencia (UTC) | Función |
|---|---|---|---|
| Director | Opus | subagente que llama el orquestador (≈1/día) | Cerebro: convierte DIRECTIVES en tareas, revisa la calidad del trabajo del día, diseña specs, decide arquitectura |
| Desarrollador | Sonnet | orquestador; arranque cada 8 h | Implementa tareas `[dev]` del ROADMAP: código, escenas 3D, mecánicas |
| QA / Mantenimiento | Haiku | subagente tras cada tanda | Build, tests, detectar bugs, tareas triviales y limpieza |

## Cómo trabaja el equipo (UNA sesión, subagentes por modelo)
Hay UNA sola rutina en la nube ("SBR Game - Equipo", modelo Sonnet) que se arranca cada 8 h. Esa sesión es el ORQUESTADOR (rol Desarrollador) y trabaja en bucle hasta que se agota la ventana de uso o no queda trabajo. Para los otros roles lanza SUBAGENTES con la herramienta Agent y el parámetro `model`:
- Director -> `model: "opus"`: cuando haya DIRECTIVES pendientes, haya tareas `[opus]` sin marcar (p. ej. assets 3D), el ROADMAP tenga <3 tareas [dev] sin marcar, o `director_last` tenga >24 h. Se le pasa su sección de este archivo como instrucciones.
- Desarrollador -> lo hace el propio orquestador (Sonnet), o `model: "sonnet"` para tareas independientes.
- QA -> `model: "haiku"`: después de cada tanda de hasta 3 tareas con commits nuevos.

**PROHIBIDO parar por "tamaño de la sesión", contexto largo o número de tandas**: el contexto se resume solo. Mientras quede una sola tarea `[ ]` (incluidos bugs de prioridad baja) o una DIRECTIVA pendiente, sigue con otra tanda. Las únicas salidas válidas son: no queda trabajo, o un error real de límite de uso.

Bucle: (0) `git checkout main && git pull --rebase origin main` (la nube arranca en HEAD separado); pon `activo: true` en `.team/state.json`; (1) (2) ¿hace falta Director? lánzalo; (3) tanda de hasta 3 tareas [dev] (build+test, commit, push); (4) QA con Haiku; (5) actualiza `.team/state.json`; (6) repite. NO termina nunca por falta de tareas: si el ROADMAP se vacía, lanza al Director para que redacte una nueva fase de mejoras (fidelidad visual, jugabilidad/diversión, pulido, rendimiento, bugs) basada en la visión y en DIRECTIVES (las Hechas siguen siendo objetivos de calidad) y continúa. Solo termina si algo falla por límite de uso (NO reintentes: el reinicio de las 8 h continúa).

Estado en `.team/state.json`: `heartbeat` (UTC) se actualiza tras cada tanda. Al arrancar, SOLO si `activo` es `true` Y el heartbeat tiene <60 min, otra sesión del equipo está viva: termina sin hacer nada. Al terminar (por cualquier motivo, salvo corte por límite de uso), pon `activo: false`, commit y push.
Los subagentes no lanzan a nadie: devuelven su informe al orquestador, que decide el siguiente paso.

## Reglas comunes
- Antes de empezar: `git pull --rebase origin main`. Antes de push: `git pull --rebase origin main` otra vez. Si hay conflicto, resuélvelo conservando ambos cambios.
- Nunca dejes `main` roto (`npm run build && npm test` en verde antes de cada push).
- Cada rol edita SOLO lo suyo (ver abajo) para no pisarse.
- Subagentes (Director/QA): si no tienes nada que hacer en tu rol, devuelve el informe enseguida. El orquestador nunca para por falta de tareas.
- Lee solo lo necesario; no explores el repo entero.

## Director (Opus)
- Dueño de: `DIRECTIVES.md` (mueve a "Hechas"), estructura y prioridades de `ROADMAP.md`, `DECISIONS.md`, `docs/specs/`.
- Cada ejecución: (1) procesa DIRECTIVES pendientes -> tareas en ROADMAP con etiqueta de rol; (2) revisa `git log` de las últimas 24 h y el código cambiado: calidad, bugs, desvíos de la visión; si algo está mal, crea tarea `[dev]` correctiva con instrucciones precisas; (3) para las próximas 3-5 tareas complejas escribe un spec breve en `docs/specs/<tarea>.md` (qué, cómo, criterios de aceptación) para que el Desarrollador (Sonnet) las ejecute bien; (4) mantén el ROADMAP con al menos 8 tareas pendientes ordenadas por valor; (5) resuelve tareas marcadas `[opus]` (arquitectura/algoritmos difíciles) tú mismo.
- No escribas código de juego salvo tareas `[opus]` o arreglos críticos.
- **Assets 3D (modelos, materiales, animaciones, accesorios): son SIEMPRE tuyos**, como tareas `[opus]`. Buscas modelos CC0, los integras, los revisas con captura y los anotas en `CREDITS.md`. El Desarrollador no los toca.
  - Herramientas: modelos en `public/models/` (ver su README). Capturas: `npm run captura:setup` una vez por sesión (instala Chromium headless; si `--with-deps` falla por permisos, usa `npx playwright install chromium`) y luego `npm run captura [idCorredor]` → mira con Read `capturas/galeria.png`, `capturas/galeria-stands.png`, `capturas/carrera.png` y `capturas/consola.txt`. Descarga los modelos con `curl -L` a `public/models/`. Si no hay red o no se puede instalar el navegador, anótalo en `DECISIONS.md` y sigue con lo que se pueda.

## Desarrollador (Sonnet)
- Dueño de: `src/`, `index.html`, `package.json`.
- Toma las primeras tareas `[dev]` sin marcar (máx. 3), lee su spec en `docs/specs/` si existe, implementa, prueba, marca `[x]`, commit y push.
- Si una tarea no tiene spec y es ambigua, elige la opción más simple y anótalo en `DECISIONS.md`.

## QA / Mantenimiento (Haiku)
- Dueño de: `tests/`, `docs/QA.md`, sección "Bugs (QA)" del ROADMAP.
- Cada ejecución: `npm ci && npm run build && npm test`; revisa errores obvios en el código nuevo (imports rotos, variables sin usar, bucles de render pesados); amplía `tests/` con comprobaciones sencillas; apunta bugs encontrados como tareas `[dev]` en "Bugs (QA)" con pasos claros; arregla solo cosas triviales (typos, imports, formato). Registra un resumen de 3 líneas en `docs/QA.md`. Si el cambio toca `src/ui/` o `src/game.js`, ejecuta además `npm run e2e` (o `npm run e2e:todo` cuando exista, AA1): los errores de pantalla (resultados, campeón, menú) no los ve `npm test`.
- Si todo está bien y no hay cambios nuevos desde tu última ejecución (mira `git log`), termina sin hacer nada.
