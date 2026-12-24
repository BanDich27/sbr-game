# CHULETAS – Steel Ball Run Fan Game

## Qué es esto
Un equipo de 3 agentes de IA (rutinas en la nube de Claude) que desarrolla el juego solo, aunque tengas el PC apagado.
Se paga con tu **suscripción de Claude** (límites de uso de claude.ai), no con API de pago.

## Enlaces
- Repo: https://github.com/BanDich27/sbr-game
- Juego jugable (público): https://bandich27.github.io/sbr-game/
- Cómo se juega ahora: `docs/specs/flujo.md`
- Panel de rutinas (pausar, ver logs, ejecutar): https://claude.ai/code/routines
- Carpeta en tu PC: `C:\Users\joseg\Desktop\sbr-game`

## El equipo
Trabajan como UN equipo en una sola sesión: un orquestador (Sonnet) llama a subagentes Opus (Director) y Haiku (QA) hasta que se agota la ventana de uso (~5 h). El equipo se reactiva entero cada 8 h (09:07, 17:07 y 01:07 hora Madrid en invierno) = 3 ventanas al día. Solo hay UNA rutina con horario ("Equipo", id del Desarrollador); las rutinas Director y QA quedan desactivadas, no se usan.

| Rol | Modelo | Cuándo | ID de rutina |
|---|---|---|---|
| Director | Opus | lo lanza la cadena (≈1/día o si hay directivas) | trig_019bsbDbHtqsAx9Xq9yRv1oo |
| Desarrollador | Sonnet | arranque del equipo cada 8 h + cadena | trig_0187KCahuWKfRU11dsTgdSrN |
| QA | Haiku | lo lanza el Desarrollador | trig_016xMVTNJkKEhnFzckWSFBmT |
