# Steel Ball Run – Fan Game 3D (navegador)

Fan game NO comercial inspirado en *JoJo's Bizarre Adventure: Steel Ball Run*.
Aventura por etapas en 3D (Three.js + Vite), publicada en GitHub Pages.

## Equipo
Este proyecto lo trabajan 3 agentes con roles distintos (Director/Opus, Desarrollador/Sonnet, QA/Haiku). **Lee `TEAM.md` y actúa SOLO según el rol que te indique tu prompt.**

## Modo autónomo (lee esto primero en CADA ejecución)
Trabajas sin supervisión. Nadie responde preguntas: **decide tú**.
1. Lee `DIRECTIVES.md`: las órdenes del jefe tienen prioridad absoluta sobre todo. Luego lee `ROADMAP.md` y toma la PRIMERA tarea sin marcar `[ ]`.
2. Impleméntala en cambios pequeños. Si es ambigua, elige la opción más simple y anótala en `DECISIONS.md` (fecha, decisión, motivo).
3. Verifica: `npm run build && npm test` deben pasar. Si fallan, arréglalo; si no puedes, revierte el cambio.
4. Marca la tarea `[x]` en `ROADMAP.md`, añade tareas nuevas si surgen.
5. `git add -A && git commit -m "<mensaje claro>" && git push origin main`.
6. Repite con la siguiente tarea mientras te quede presupuesto. Si te quedas sin él, el trabajo ya está guardado: la próxima ejecución continúa desde el ROADMAP.

## Reglas
- Nunca dejes `main` roto: build y test en verde antes de cada push.
- Commits pequeños y frecuentes (cada tarea = al menos un commit).
- No uses assets con copyright (imágenes/audio oficiales). Genera todo por código (geometría procedural, síntesis de audio WebAudio) o usa assets CC0 y anota su origen en `CREDITS.md`.
- Sin dependencias nuevas salvo que aporten claramente; anótalo en `DECISIONS.md`.
- Mantén el juego jugable en cada commit. Idioma de la UI: español.
- Si el ROADMAP se vacía, redáctalo de nuevo con las mejoras más valiosas (jugabilidad, pulido, rendimiento).

## Visión
Recorres EE. UU. de costa a costa en la carrera Steel Ball Run: etapas con terrenos distintos, rivales, gestión del caballo (resistencia), eventos y combates con Stands/Rotación como habilidades. Estilo visual low-poly con colores vivos.

## Eficiencia de créditos (obligatorio)
- Máximo 3 tareas por TANDA. En modo equipo (TEAM.md) el orquestador encadena tandas en bucle hasta agotar la ventana de uso; nunca para por falta de tareas ni por tamaño de sesión.
- Si `DIRECTIVES.md` no tiene pendientes y `ROADMAP.md` no tiene tareas sin marcar, el Director redacta una nueva fase de mejoras y se sigue trabajando (modo autónomo continuo: refinar y mejorar el juego sin parar hasta el límite de uso).
- No releas el repo entero: lee solo los archivos que toques. No explores ni refactorices sin necesidad.
- No reinstales dependencias ni reescribas archivos grandes por completo; usa ediciones puntuales.
- Respuestas y logs breves. Sin narración innecesaria.
