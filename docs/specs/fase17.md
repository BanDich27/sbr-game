# Fase 17: Que cada rol gane, que el mundo sorprenda y que el campeonato enganche (Director 2026-12-01, tras R5)

Origen: R5 (capturas de zonas con `ETAPA=n node scripts/captura-pos.mjs nombre:zona:i:dist`, resultados con `JUGS=diego MAESTRIA=150 node scripts/captura-stands.mjs`), `balance40` (defensivo 3 %, distancia 58 %) y git log del día.
Reglas comunes: lógica pura en `src/race/` con test en `tests/`, render en `src/render/` (modelos nuevos = `[opus]`), UI en español, sin dependencias nuevas.

## Z1 Equilibrio de roles II (sustituye a Y1b)
**Qué.** Que los 5 roles ganen carreras. Hoy: distancia 58 %, melee 10 %, defensivo 3 %, apoyo 15 %, control 15 % (40 carreras E1); Sandman 12/40.
**Cómo.**
1. `ai.js`: «amenaza» por rival = proyectil enemigo con tiempo de llegada < 0,6 s (distancia/velocidad relativa) o rival melee a < alcance + 2 u con su E lista. Si hay amenaza y su rol es `defensivo`, usa la E (20th Century Boy: Armadura; Cream Starter: Sellar) con probabilidad 0,8 por amenaza (semilla de la carrera). El defensivo además usa la Q de curación con resistencia < 0,35.
2. Sandman: `terrenoIgnorado` hoy no se usa. Decisión: aplicarlo de verdad (sin penalización de arena/barro/nieve en `terrenoEn` para él) y a cambio `velocidad` 0.58. Si con eso sigue > 25 % de victorias, quitar `terrenoIgnorado` y anotarlo en DECISIONS.
3. Premio del defensivo: el reflejo con éxito ya da speedMult; añadir +0,15 de Spin y que la Armadura de 20th Century Boy cure 0,1 de resistencia al terminar.
4. `scripts/balance40.mjs [etapa] [n]` con semilla fija por carrera; `tests/balance-roles.mjs` rápido: 12 carreras con semillas 1-12 en E1 y E4, IA pura, tiempo simulado ≤ 60 s de CPU en total.
**Aceptación.** `tests/balance-roles.mjs`: cada rol gana ≥ 1 de 24 y ninguno > 40 %; Sandman ≤ 25 %. Tabla antes/después en `docs/QA.md`.

## Z2 Zonas de evento en sitios con sentido
**Qué.** R5: la zona de desprendimiento de la E2 cae en un río (el jinete aparece en el agua, rocas sumergidas) y la de rayos de la E3 está metida en una pared de montaña (`relieve.muro`). Los rayos tienen que estar en una **cima** alcanzable, los desprendimientos **al pie** de un acantilado o mesa, los bandidos en un **llano o paso** junto a una ruta.
**Cómo.**
1. En `race.js` crear `Zonas` DESPUÉS de `crearRelieve`/`crearCampoMeta` (hoy se crea antes, l. 29-30).
2. `Zonas` busca el sitio final desde el punto del `stage.zonas` (t, lado, off) en espiral (radio 0-60 u, paso 4 u): válido si en el centro y en 8 puntos del borde `relieve.muro` es falso, no hay río (`terrenoEn(...) !== 'agua'`), `campo` finito (alcanzable) y no está a < 10 u del camino. Rayos: de los válidos, el de mayor `relieve.altura`. Desprendimiento: el válido con más `pendiente` en 20 u alrededor (pie de ladera). Sin relieve (etapas sin mapa abierto) se queda como hoy.
3. Nueva York (E7): una zona `carruaje` (ver Z3) en una calle que no sea la avenida del camino.
**Aceptación.** `tests/zonas.mjs` (incluye QA-153): para las etapas 1-7, cada zona cumple las condiciones de arriba y la de rayos está por encima del 70 % de las alturas de su radio de 60 u. Captura `nombre:zona:i:40` de cada zona revisada por el Director (R6).

## Z3 Más variedad de eventos (3 tipos nuevos)
Añadir a `ZONAS` en `src/race/zonas.js` (misma máquina idle → aviso → golpe → cd):
- `estampida` (E4 Llanuras): franja de 50 × 14 u perpendicular a la ruta; en el golpe, durante 3 s, una manada (6 bisontes) cruza de un lado a otro: quien esté dentro recibe stun 0,6 s y empuje lateral 3 u; se esquiva saltando. Render: reutilizar `bisonteGeo` instanciado (ya existe en `criaturasBloque.js`).
- `ventisca` (E5 nieve) / `tormentaArena` (E2 desierto): zona grande (r 30) de 8 s con niebla local (el render baja `scene.fog.far` a 90 u mientras el jugador esté dentro) y −25 % de manejo; no aturde. Premio: atajo más corto a través. La IA prudente la rodea, la temeraria la cruza.
- `carruaje` (E7 Nueva York): carruaje desbocado que recorre una calle de 120 u ida y vuelta (2 s por pasada); golpe = stun 0,8 s. Render: `carruajeGeo` de `ciudadBloque.js`.
Cada tipo: aviso de texto («¡ESTAMPIDA!», «¡VENTISCA!», «¡TORMENTA DE ARENA!», «¡CARRUAJE!»), color de icono en `minimap.js` y `mapaGrande.js`, coste en `zonaCoste` de la IA. 2-3 zonas por etapa en total.
**Aceptación.** Test puro por tipo (aviso, golpe, esquiva con salto/invulnerable, recarga) y que la IA no entre en una zona en aviso salvo agresividad > 1,2. Modelos nuevos que no existan = tarea `[opus]`.

## Z5 Campeonato que engancha
**Qué.** Entre etapas solo hay una tabla. Queremos pique y objetivos.
**Cómo.**
1. **Objetivo de etapa** (lógica pura `src/race/objetivos.js`): al empezar cada etapa del campeonato se elige con la semilla del campeonato 1 de 6 objetivos («Gana un sprint», «Acaba con más del 30 % de resistencia», «Coge una parte del Cadáver», «Adelanta a tu némesis», «3 golpes acertados», «No caigas en ninguna zona de evento»). Cumplirlo = +3 puntos de campeonato y +$150. Se muestra en la presentación de etapa y en el HUD (una línea bajo la posición, se tacha al cumplirlo).
2. **Tabla general animada** en resultados del campeonato: filas que suben/bajan con flecha ▲▼ y número de puestos, puntos que se suman con contador, el némesis resaltado.
3. **Gran final**: en la última etapa los puntos valen ×1,5 y la presentación dice «GRAN FINAL»; al terminar el campeonato, podio 3D con trofeo de bloques (`[opus]` el trofeo) y premio por puesto general.
**Aceptación.** `tests/objetivos.mjs` (elección determinista por semilla, cada objetivo se cumple/no se cumple con un resumen de carrera simulado) y `tests/campeonato.mjs` ampliado (×1,5 en la final, +3 por objetivo).

## Z8 Accesibilidad móvil
**Qué.** Jugar con una mano y en pantallas pequeñas sin perder lo importante.
**Cómo.**
1. Opción «Galope automático» (`opts.autoGalope`): el caballo acelera solo; el jugador solo gira y usa habilidades. En táctil viene activada por defecto.
2. Botones táctiles ≥ 56 px de diámetro (≥ 48 px a 390 px de alto), separados ≥ 8 px; zona de giro = mitad izquierda entera (arrastrar), habilidades a la derecha. Opción «Zurdo» que espeja el diseño.
3. Vibración opcional (`navigator.vibrate`, si existe) de 30 ms al recibir golpe y 60 ms al acertar un melee; opción «Vibración» (activada por defecto en táctil).
4. Texto mínimo 14 px en HUD táctil; contraste de la brújula y del objetivo de etapa.
**Aceptación.** Función pura `cajasTactiles(ancho, alto, zurdo)` + `tests/hud-cajas.mjs`: sin solapes, tamaños mínimos a 844×390, 390×844 y 1280×720; captura `VW=844 VH=390` revisada.
