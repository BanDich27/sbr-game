# Spec: rivales con IA

## Qué
Los otros 10 corredores (incluye a Funny Valentine) del roster compiten de verdad en la pista.

## Cómo
- `race/ai.js`: `aiInput(racer, race) -> {acel, giro, sprint, stand}`.
  - Seguir la curva: objetivo = punto de la pista a `t + lookahead` (lookahead ~25 u) con desplazamiento lateral propio (`carril` aleatorio en [-4,4], cambia lentamente). `giro` = signo del ángulo hacia el objetivo, suavizado.
  - Ritmo: vel. objetivo = vmax * stats.velocidad * dificultad (Etapa 1: 0.88-0.95 aleatorio por corredor).
  - Sprint si resistencia > 0.6 y (último 25% de la carrera o hay un rival a < 10 u por delante).
  - Goma elástica suave: si va > 150 u detrás del jugador +5% vel.; si va > 150 u delante −5%. Nunca más.
  - Stand: usar cuando esté listo y se cumpla su condición (ver stands.md, apartado IA).
- Colisión simple entre corredores: esferas radio 1.2, separar y reducir 10% la velocidad del que golpea por detrás.
- Etiqueta flotante con nombre sobre cada rival (sprite CanvasTexture), visible a < 60 u.

## Criterios de aceptación
- Los 10 rivales terminan la Etapa 1 sin quedarse atascados ni salirse de pista de forma continuada.
- El jugador que no use sprint queda entre 6º y 11º; jugando bien puede ganar.
