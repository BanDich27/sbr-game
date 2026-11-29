# Spec: Pantalla de campeón y final del campeonato

## Qué
Al acabar la Etapa 5 solo aparece "Ganador del Steel Ball Run: X" en la tabla y el botón "Terminar" recarga al menú. Falta una recompensa clara.

## Cómo
1. `src/ui/champion.js`: `showChampion(scene3d?, camp, nombres, playerId, onMenu)`.
   - Escena 3D propia (renderer en un canvas a pantalla completa, como el menú): podio de 3 bloques toon (alturas 2/1.4/1, colores oro/plata/bronce), los 3 primeros de la GC con `buildRacer` encima, cámara orbitando lenta.
   - Confeti: `Points` de 300 partículas de colores cayendo y reciclándose (sin crear objetos por frame).
   - Texto superior: "¡CAMPEÓN DEL STEEL BALL RUN!" + nombre. Si el jugador es 1º: "¡Has ganado!"; si no: "Has quedado Nº (pts)".
   - Tabla resumen de la GC completa (puntos y tiempo total) y fila del jugador resaltada.
   - Botones: "Nuevo campeonato" (mismo corredor, borra guardado) y "Menú".
2. Flujo: en `Hud` (botón "Terminar" en la última etapa) registrar el campeonato y mostrar `showChampion` en vez de `location.reload()`. Liberar el renderer de carrera (`setAnimationLoop(null)`) antes.
3. Récords: guardar en localStorage `sbrRecords` = `{ campeonatosGanados: {idCorredor: n}, mejorTiempoEtapa: {etapaId: s} }`; mostrar en la pantalla "Nuevo récord" si aplica y una estrella junto al corredor en el menú si ha ganado con él. try/catch como en `storage.js`.
4. Audio: fanfarria corta sintetizada (arpegio mayor 4 notas, `Sfx.fanfare()`), silenciosa si no hay WebAudio.

## Aceptación
- Test Node: función pura `actualizarRecords(records, camp, playerId, tiemposEtapa)` devuelve un objeto nuevo correcto (no muta).
- Tras "Nuevo campeonato" la etapa actual es 1 y el guardado se ha borrado.
- `dispose` de la escena del campeón al salir (geometrías y texturas de dorsales).
