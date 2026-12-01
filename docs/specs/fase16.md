# Fase 16 — Que cada carrera sea distinta (Director 2026-12-01)

Sale de pruebas reales del 2026-12-01:
- `node scripts/balance40.mjs` (40 carreras IA, etapa 1): victorias por rol **distancia 58 %, apoyo 30 %, melee 8 %, control 5 %, defensivo 0 %**; por corredor Sandman 14, Norisuke 8, Gyro 7 … Magent, Hot Pants, Mountain Tim y Wekapipo 0.
- Captura a mitad de carrera (eliminatoria, 15 s de juego) en la etapa 4: los 11 corredores entre x = −7 y x = 3 → **siguen en fila** pese a R1a. En la etapa 7 sí se abren (x −18…92).
- Etapa 7: Pocoloco con `t = 0.000` en (14, 138) a los 12 s mientras los demás van por 0.11-0.14 (bug de progreso).
- Solo las etapas 4 (estampida) y 7 (carruajes) tienen `eventos`; el resto del mapa abierto no pasa nada fuera de los peligros fijos.

## Y1 · Equilibrio de roles (pura lógica, `src/data/stands.js`, `src/race/ai.js`, `src/race/race.js`)
**Objetivo:** en 40 carreras IA de la etapa 1 **y** 40 de la etapa 4 ningún rol gana > 40 % ni < 8 % (proporcional a nº de corredores ± margen) y ningún corredor > 22 %.
1. Sandman (`carrera_a_pie`, `resistenciaMult 0.6` + `terrenoIgnorado`): bajar a `resistenciaMult 0.75` y que `terrenoIgnorado` solo quite el castigo de arena/barro, no el de cuesta arriba del relieve. Sigue en `distancia`, pero su ventaja sea de ruta (atajos a pie), no de velocidad pura.
2. Defensivo (Magent, Hot Pants): la IA activa la E defensiva **cuando le llega un proyectil o un melee en < 0,6 s** (mirar `stands.proyectiles` y rivales melee a < 6 u con cd listo). 20th Century Boy: mientras dura la Armadura, devuelve el golpe (`refleja`) y al terminar da `speedMult 1.15` 2 s (sale disparado). Cream Starter: la curación de resistencia también da +10 % de velocidad máxima 3 s si la resistencia estaba < 40 %.
3. Melee (Diego, Mountain Tim): golpe acertado = rival `speedMult 0.7` 1,5 s y el melee gana `+8 %` 2 s (premio por arriesgar). Hoy el melee solo resta.
4. Ajustar con el script, no a ojo: añade a `scripts/balance40.mjs` el argumento de etapa (`node scripts/balance40.mjs 40 4`) y una tabla por corredor.
5. Test rápido nuevo `tests/balance-roles.mjs` (en `npm test`): 12 carreras con semilla fija en etapa 1, comprueba que **todos los roles ganan al menos 1** y ninguno > 60 %. Que tarde < 20 s; si no, 8 carreras.
**Aceptación:** salida de `balance40` (etapas 1 y 4) pegada en `DECISIONS.md`.

## Y2 · Rutas distintas de verdad desde la salida (`src/race/ai.js`)
Hoy `pesoPasillo = 0.25` es demasiado débil frente a `C.restante` (distancias en u) y en la etapa 4 todos van por el camino.
1. Rampa de entrada: el pasillo se activa a partir de `r.t > 0.03` (no amontonar en la parrilla) y el peso sube a `0.6`, bajando a 0 entre `t 0.85` y `0.9` (como ahora).
2. Pasillos con sentido: en vez de un desplazamiento fijo al azar, cada rival elige **un tipo de ruta** según su personalidad (`src/data/ia.js`): `'directa'` (pasillo 0, cruza ríos por el puente si lo hay), `'llana'` (pasillo ±70, evita cuestas: suma `4 * pendiente` al coste con `track.relieve`), `'cima'` (busca partes del Cadáver y cimas: pasillo hacia la parte libre más cercana < 200 u). Reparto aproximado 40/40/20.
3. `?debug` muestra en el minimapa un punto por rival con color de su tipo de ruta (solo debug).
4. Test `tests/ia-abierta.mjs`: tras simular 20 s de juego en la etapa 4 (11 corredores, IA), la desviación típica de la coordenada lateral respecto al camino es **≥ 20 u** y nadie queda atascado (todos `t > 0.05`).

## Y3 · Eventos por todo el mapa abierto (`src/data/stages.js`, `src/race/hazards.js`, `src/render/hazardsFx.js`, HUD)
Cada etapa debe tener **2-3 eventos**, colocados **fuera del camino** (30-180 u de lado) en zonas que obliguen a elegir ruta. Tres eventos nuevos además de `estampida` y `carruajes`:
- `desprendimiento` (barrancos/cañón, etapas 2, 3, 6): sombras circulares que crecen 1,2 s y caen rocas (cubos); golpe = `stun 0.8 s`. Solo en celdas con pendiente alta del relieve (atajo rápido pero peligroso).
- `bandidos` (bosques/llanuras, etapas 1, 4, 5): 3 jinetes NPC quietos junto a un bosque que lanzan un lazo (reutiliza la cuerda de Oh! Lonesome Me) al que pase a < 12 u: `speedMult 0.6` 1,5 s. Se esquivan saltando o con un Stand defensivo (cuenta como bloqueo).
- `tormenta` (llanuras/montaña, etapas 4, 6): durante 20 s caen rayos en los puntos más altos (cimas del relieve) con aviso de 1 s (columna blanca); golpe = `stun 1 s`. Ir por el valle es más lento pero seguro.
Reglas comunes: aviso con `letreros.js` (capa secundaria) al entrar en la zona del evento, icono en minimapa y en `mapaGrande.js`, sonido sintetizado propio en `audio`, pool fijo de mallas (sin crear en el bucle), la IA evita el radio del evento con coste extra en la sonda del campo (salvo personalidad temeraria). Lógica pura en `hazards.js` + test `tests/hazards.mjs` (aparecen, golpean, se esquivan saltando).

## Y8 · Maestría de Stand (progresión con sentido de rol; `src/perfil.js`, menú, `stands.js`)
- `perfil.maestria[standId]` suma 1 por cada uso **útil** de la E según el rol: distancia = impacto, melee = golpe acertado, defensivo = golpe bloqueado, apoyo = aliado/propio beneficiado, control = rival afectado.
- Niveles: 0 (0), 1 (25), 2 (75), 3 (150). Nivel 1: −10 % de recarga de E. Nivel 2: la Q del Stand dura +20 %. Nivel 3: aura dorada (solo visual) y título «Maestro de <Stand>» (`titulos.js`).
- Menú: barra de maestría en la ficha del corredor; resultados: «+N maestría» en la tarjeta de premios (X5b).
- Pura y testeable: `tests/perfil.mjs` amplía con `sumarMaestria` y `nivelMaestria`.
