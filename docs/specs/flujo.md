# Spec: el flujo de la carrera (2026-12-24, encargo directo del jefe: «mejorarlo entero»)

**Idea:** correr bien da velocidad y arriesgar da premio. Las mismas teclas de siempre; nada nuevo que aprender salvo que Espacio también derrapa.
Código: `src/race/flujo.js` (turbos, derrape, salida, combo), `src/race/piezas.js` (rutas y piezas del mapa), `src/ui/hudFlujo.js`, `src/render/espectaculo.js` y los módulos que junta. Tests: `tests/flujo.mjs`.

| Acción | Cómo | Premio |
|---|---|---|
| Salida perfecta | Espacio o acelerar justo antes del «¡YA!» | turbo 2 |
| Derrape | girar + mantener Espacio, y soltar | turbo 1/2/3 (azul 0,6 s · naranja 1,35 s · morado 2,4 s) |
| Salto limpio | saltar una valla sin tocarla | turbo 1; si la rompes, frenas y pierdes 2 herraduras |
| Rampa / giro completo | aterrizar recto / dar una vuelta en el aire | turbo 1 / turbo 3 |
| Tira naranja | pisarla | turbo 2 |
| Rebufo | 1,3 s pegado detrás de un rival | turbo 1 |
| Herraduras | recogerlas (máx. 10) | +0,8 % de velocidad cada una; chocar quita 3 |
| Combo | encadenar cualquiera de las anteriores en < 5 s | más Spin para la definitiva |

**Resistencia:** solo la gasta el sprint. Galopar la recupera. Agotado = -20 % (antes -40 %), nunca te saca de la carrera.
**Mapas:** `generarPiezas` tiende rutas de hueco a hueco (sin pintar camino: directiva SIN CAMINO) y coloca regueros, vallas, rampas, tiras y arcos del bioma. Puerta roja = estrecha con turbo, ámbar = intermedia, verde = ancha y tranquila. Todo es determinista por etapa. Obstáculos y decorado respetan el pasillo (`enRuta`). Solo Nueva York pinta avenidas.
**Pelotón:** el jugador sale el último; goma continua; cada rival tiene sus manías de ruta (`gusto`).
**Aturdimientos:** al jugador, máximo 1,1 s y 1,8 s de respiro entre golpes.
