# P7 Música procedural de carrera
Sin archivos de audio: todo WebAudio en `src/audio.js` (clase nueva `Musica` o métodos en `Sfx`), silenciosa sin contexto (como el resto, para los tests de Node).

## Diseño
- Secuenciador con `setInterval` de 25 ms que programa notas 100 ms por delante (`ctx.currentTime`), no un `setTimeout` por nota.
- Tempo: 120 BPM en salida; sigue a la velocidad del jugador entre 110 y 150 BPM (suavizado), para que case con el galope.
- Capas: bombo (seno 60→40 Hz, 0.15 s) en 1 y 3; caja de ruido filtrado en 2 y 4; bajo (triangular) con un patrón de 8 corcheas por etapa; arpegio (cuadrada suave, filtro paso bajo) que entra en el último 20 % de la etapa o en encuentro de jefe.
- Escala por etapa: 1 Mi menor (playa), 2 Re frigio (desierto), 3 La menor (montaña), 4 Sol mayor (llanuras), 5 Do menor (ciudad).
- Bus propio `musica` (GainNode) con volumen en opciones (`opts.musica`, 0..1, defecto 0.5) además del general; `suspender` lo pausa con la pausa del juego.
- Se para en resultados; en el menú, nada (o un bucle tranquilo opcional).

## Criterios
- No sube de 6 nodos por nota ni deja nodos vivos (cada oscilador `stop()` al acabar).
- `tests/audio.mjs`: sin `AudioContext`, iniciar/parar/cambiar tempo no lanza.
- Opción nueva en el panel de opciones («Música») y en `options.js` validada como `volumen`.
