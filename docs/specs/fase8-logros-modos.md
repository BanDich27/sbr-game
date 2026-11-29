# Fase 8 · S6/S7 Logros y modos (Director 2026-11-29)

## S6 Logros con recompensa
- `src/data/logros.js`: 15 logros `{ id, nombre, desc, premio, comprobar(resumen, perfil) }`. Ejemplos: Primera victoria; Ganar las 7 etapas; Combo x3; Combo x4; Derrotar a cada jefe (4); Robar 3 partes en una carrera; Ganar sin esprintar más de 10 s; Velocidad > 70 km/h; Contrarreloj por debajo del récord de bronce en las 7 etapas; Desafío diario 3 días; Golden Spin (maestría 3); Ganar en Difícil; Completar la exploración de una etapa recogiendo todas las partes.
- El resumen de carrera de P4 es la entrada (`race` ya cuenta velMax, aciertos, mejorCombo, partes); añadir lo que falte (tiempo de sprint, jefes derrotados).
- Guardado en el perfil (`perfil.logros = { id: fecha }`), con migración. Premio en dólares al desbloquear, letrero «¡LOGRO!» en resultados.
- Panel «Logros» en el menú: rejilla con icono, nombre, desc y progreso (gris si bloqueado).
- Test `tests/logros.mjs`: cada `comprobar` con resúmenes fabricados, no se cobra dos veces.

## S7 Modo «Carrera de jefes» y récords por modo
- Modo nuevo en el menú: los 4 encuentros seguidos (Sandman, Blackmore, Ringo, D4C) en tramos cortos (solo la zona del jefe, ~600 m cada uno), sin rivales, cronometrado. Récord propio.
- Récords: `records.js` guarda por `modo|dificultad|etapa` (absorbe el bug QA de Contrarreloj mezclado con campaña). El fantasma guarda el id del corredor que lo marcó y usa su modelo. Migración: los récords viejos pasan a `campeonato|normal|etapa`.
- Tabla de récords en el menú con pestañas por modo.
