# Fase 9 · T4 Rival némesis
**Qué.** En la campaña, el rival que más veces adelanta al jugador (o le gana más etapas) pasa a ser su NÉMESIS: icono de calavera junto a su nombre, frases propias y bonus por ganarle. Da una historia emergente sin historia escrita.

**Cómo.**
- Contador puro en `src/race/nemesis.js`: `registrar(estado, eventos)` con eventos `adelanta(idRival)` (un rival pasa al jugador en posición) y `final(posiciones)`. Puntuación por rival: +1 por adelantamiento, +3 si termina por delante del jugador. `nemesisDe(estado)` = rival con más puntos si ≥ 5; si no, ninguno. Se guarda en el estado de la campaña (`camp.nemesis`, mismo sitio que `etapaActual` en `storage.js`) y se reinicia con una campaña nueva.
- Diego tiene preferencia de partida: si el jugador es Johnny o Gyro, empieza con 3 puntos (directiva «Rivalidad viva»).
- En carrera: la IA del némesis sube su agresividad un nivel (usa el mismo parámetro que `dificultad.js`) y su etiqueta de nombre se ve siempre (aunque no esté entre los 4 más cercanos) con color rojo.
- Charla (`src/ui/charla.js`): 4 frases de némesis en español con prioridad de Stand (p. ej. «¡Esta vez no te escapas!», «Te estaba esperando…»).
- Resultados: si el jugador termina por delante del némesis, letrero «¡VENGANZA!» y +$ 150; el némesis pierde 4 puntos.
- Presentación de parrilla (S2): si hay némesis, es uno de los 3 rivales destacados con la etiqueta «NÉMESIS».

**Criterios.** `tests/nemesis.mjs`: umbral de 5 puntos, empate (gana el primero que llegó), bonus de Diego, «venganza» resta puntos, reinicio con campaña nueva, guardado inválido se ignora. `tests/campeonato.mjs` sigue en verde.
