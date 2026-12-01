# Fase 15 · Mundo abierto con premio, música y rendimiento (X8-X10)

## X8 Partes del Cadáver y pozos donde merece la pena desviarse
**Problema:** `construirPartes` (terrain.js l. 80) pone las 3 partes a 30-40 u del camino, en línea con él: en el mapa abierto no obligan a elegir ruta (directiva: «obstáculos, atajos, objetos y eventos repartidos por todo el terreno»).
**Cómo:** con `stage.abierto`, buscar candidatos (semilla de la etapa) en la rejilla del relieve dentro de t ∈ [0.15, 0.85] y a 60-180 u del camino: cima de colina (altura local máxima), justo tras un puente, o al borde de un barranco (celda vecina con barro). Puntuación = interés (cima/puente/barranco) − coste extra de `campoMeta` (desvío ≤ 25 % del tramo). Nunca en muro, río ni manzana. Pozos: 1 de los 2 en un rodeo llano (premio a la ruta lenta). Marcador de parte libre en minimapa y un rombo dorado en la brújula si está a < 150 u. Pocoloco (`desvioPartes`) ya las busca: ampliar su radio a 200 u en etapas abiertas.
**Aceptación:** `tests/partes-abiertas.mjs`: en las 7 etapas las 3 partes están en terreno transitable, > 50 u del camino, alcanzables (`campoMeta` finito) y deterministas por semilla.

## X9 Música de las etapas 5-7 y final con tensión
**Problema:** `audio.js` l. ~59 limita `musica.etapa` a 0-4: Misisipi, Michigan y Nueva York repiten temas; el embudo final no cambia la música (solo `intenso` en el duelo).
**Cómo:** 3 patrones nuevos en `Musica` (Misisipi: blues lento con slide de onda triangular; Michigan: vals 3/4 frío con campanas; Nueva York: marcha rápida con metales sintetizados) y `etapa` de 0 a 6. Capa de tensión cuando `progreso > 0.85` o al entrar en el embudo: +10 bpm, bombo en negras y nota pedal grave; se quita en resultados.
**Aceptación:** `tests/audio.mjs` comprueba 7 patrones distintos y que `intensidad(progreso)` sube en el último 15 %; sin nodos nuevos por frame (reutilizar el bus).

## X10 Draw calls en la salida
**Medido (R2, `?debug`, 1280×720):** salida de la etapa 1 con 10 rivales = 424 draw calls (415-430 en los primeros 2 s); llegada 84; Arena 99. El público y la grada ya van fusionados (`escenarioBloque.js`), así que el grueso son los jinetes con modelo completo (6 desde R1b) y sus Stands/etiquetas.
**Cómo:** (1) desglose: en `?debug` contar draw calls por grupo (jugador, cada rival, escenario, terreno, efectos) y anotarlo en `docs/QA.md`; (2) en cada jinete/caballo de bloques, fusionar con `fusionar()` (bloque.js) las piezas rígidas que cuelgan del mismo pivote y comparten material (gorro+pelo, torso+ropa, silla+manta); (3) etiquetas de nombre en un solo sprite-atlas si suman > 20.
**Aceptación:** ≤ 320 draw calls en la salida de E1 con 10 rivales, sin cambio visual en `?galeria&id=johnny&cerca` ni en la captura de carrera; animación intacta.
