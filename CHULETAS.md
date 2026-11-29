# CHULETAS – Steel Ball Run Fan Game

## Qué es esto
Un equipo de 3 agentes de IA (rutinas en la nube de Claude) que desarrolla el juego solo, aunque tengas el PC apagado.
Se paga con tu **suscripción de Claude** (límites de uso de claude.ai), no con API de pago.

## Enlaces
- Repo: https://github.com/BanDich27/sbr-game
- Juego jugable (público): https://bandich27.github.io/sbr-game/
- Panel de rutinas (pausar, ver logs, ejecutar): https://claude.ai/code/routines
- Carpeta en tu PC: `C:\Users\joseg\Desktop\sbr-game`

## El equipo
| Rol | Modelo | Cuándo (hora Madrid, invierno) | ID de rutina |
|---|---|---|---|
| Director | Opus | 1/día, 06:17 | trig_019bsbDbHtqsAx9Xq9yRv1oo |
| Desarrollador | Sonnet | cada 6 h (a los :07 UTC) | trig_0187KCahuWKfRU11dsTgdSrN |
| QA | Haiku | 04:37 y 16:37 | trig_016xMVTNJkKEhnFzckWSFBmT |

## Darle órdenes (lo más importante)
1. Escribe una línea en `DIRECTIVES.md`, sección "Pendientes" (puedes hacerlo desde la web de GitHub o el móvil, sin PC), o
2. Dime aquí en Claude Code "añade/quita X" y lo apunto yo.
El Director las convierte en tareas y tienen prioridad sobre el ROADMAP.
Para quitar algo: pon una orden tipo "elimina X del juego / borra la tarea Y".

## Ver el progreso en tu PC
```
cd C:\Users\joseg\Desktop\sbr-game
git pull                 # traer lo que hizo el equipo
git log --oneline -15    # últimos cambios
npm install              # solo la primera vez o si cambia package.json
npm run dev              # jugar en http://localhost:5173
npm run build && npm test
```
Archivos útiles: `ROADMAP.md` (tareas), `DECISIONS.md` (qué decidió la IA y por qué), `docs/QA.md` (informes de QA), `docs/specs/` (diseños del Director).

## Parar / reanudar / ejecutar ahora
- **Pausar todo o un agente:** https://claude.ai/code/routines → interruptor de cada rutina. O dime "pausa el equipo" y lo hago yo.
- **Reanudar:** mismo interruptor, o "reanuda el equipo".
- **Ejecutar ya:** botón "Run now" de la rutina, o dime "lanza al Director/Desarrollador/QA".
- **Cambiar frecuencia o modelo:** dímelo ("Desarrollador cada 12 h", "QA con Sonnet").
- **Ver qué hizo una ejecución:** panel de rutinas → la rutina → sus ejecuciones (o dime "revisa la última ejecución del Desarrollador").
- **Borrar una rutina:** solo desde el panel web.

## ¿Va infinito?
Sí, mientras las rutinas estén activas: el Director mantiene siempre ≥8 tareas pendientes en el ROADMAP y se rellena solo.
Para controlar el gasto: pausa, o baja la frecuencia. Si llegas al límite de tu suscripción, las ejecuciones fallan o se saltan y retoman solas cuando se renueva.

## Si algo sale mal
- El juego se rompió: `git log` → `git revert <commit>` → `git push`. O dime "revierte lo último".
- Ver si el despliegue falló: pestaña Actions del repo en GitHub.
- Conflictos de git en tu PC: haz `git pull --rebase` antes de tocar nada.

## Privacidad
El repo y la web son **públicos**. Cualquiera con el enlace puede verlos. Para ocultarlos: repo privado (Pages deja de funcionar salvo plan de pago). Pídemelo y lo hago.
