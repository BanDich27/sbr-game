# Fase 13 · Que se vea, que se sienta, que enganche (W1-W8)
Director, 2026-11-30. Sale de la revisión visual con capturas de las etapas 1, 3, 5 y 7 (headless) y de las ideas aparcadas.

## W1 Cámara de persecución legible a alta velocidad
**Problema (capturas):** a ~100 km/h la cámara se aleja tanto que el jinete ocupa ~60 px de alto a 720p (etapas 3, 5 y 7): no se ve el modelo, ni el Stand, ni los golpes. A la salida (36 km/h) sí se ve bien.
**Qué:** a velocidad máxima el jinete debe medir ≥ 110 px de alto a 720p. Limitar el alejamiento por velocidad (la sensación de velocidad la dan el FOV, el rebufo y el polvo, no la distancia), subir el FOV como mucho +6°, bajar algo la cámara para que se vea el lomo y la cabeza. Opción «Cámara: cerca / normal / lejos» en Opciones (`sbrOpts.camara`, por defecto normal = la nueva).
**Cómo:** parámetros de cámara en una tabla pura (`src/calidad.js` u `options.js`: `paramsCamara(modo, vel)` → `{ dist, alto, fov }`), usada por `game.js`. Test en `tests/options.mjs`: `dist` a velocidad máxima ≤ 1,35 × `dist` en reposo para «normal»; los 3 modos ordenados.
**Aceptación:** captura de la etapa 3 a velocidad máxima con el jinete ≥ 110 px; la cámara no atraviesa el arco de salida (V14 sigue bien).

## W2 Mira solo cuando sirve
**Problema:** el círculo blanco de la mira está siempre en el centro y, con la cámara alejada, rodea la cabeza del jugador (capturas etapas 5 y 7).
**Qué:** la mira aparece al mantener E (apuntar) o cuando un movimiento con objetivo está listo y hay un rival en el cono; si no, oculta. Sin cambios en táctil salvo que siga el mismo criterio.
**Aceptación:** captura sin la mira en carrera normal; con E mantenida, visible.

## W3 Racha de adelantamientos
**Qué:** adelantar a 3 rivales en ≤ 8 s (contador de U9) abre una racha: «¡DOBLE!», «¡TRIPLE!», «¡IMPARABLE!» con letrero, sonido creciente y +5 % de Spin por adelantamiento encadenado y 20 $ por nivel al final de la carrera. Un golpe recibido o caer al agua rompe la racha.
**Cómo:** función pura `actualizarRacha(estado, evento, t)` en `src/race/racha.js` (nuevo; distinto de `src/racha.js`, que es la racha diaria: llamarlo `rachaAdelantos.js`). Mostrar con `aviso()`/letreros existentes. Resultados: «Mejor racha: N».
**Aceptación:** `tests/racha.mjs` (o test nuevo): 3 adelantamientos en 7 s → nivel 2; en 9 s → nivel 1; golpe → 0; el bonus no se cobra dos veces.

## W4 Álbum del Cadáver Santo
**Qué:** colección permanente de las 21 partes (3 por etapa: ojos, brazo, corazón). Una parte se registra la primera vez que el jugador la recoge o la roba en esa etapa en cualquier modo. Panel «Álbum» en el menú: 7 filas (etapas) × 3 casillas con silueta gris / icono dorado. Bonus pequeño y permanente: por cada etapa completa (3/3) +1 % de Spin inicial (tope +7 %), y al completar las 21 el título «Guardián del Cadáver» y 2000 $.
**Cómo:** `perfil.album = { '1-ojos': true, ... }` (perfil viejo sin campo funciona). Funciones puras en `src/perfil.js`: `registrarParte(perfil, etapa, poder)`, `bonusAlbum(perfil)`. El Spin inicial se aplica donde ya se fija el Spin de salida.
**Aceptación:** test en `tests/perfil.mjs`: no duplica, bonus por etapas completas, tope, premio una sola vez.

## W5 Rampas y saltos con truco
**Qué:** 2-3 rampas de tierra/madera por etapa (no en Nueva York: allí, cajas apiladas) en tramos rectos. Al pasar por una a > 50 km/h el caballo sale en salto largo (reutiliza el salto existente con más impulso). En el aire, pulsar izquierda/derecha hace un giro de 360° del jinete+caballo («¡GIRO DE ACERO!») que da +10 % de Spin si se aterriza recto; si se aterriza torcido, tropiezo corto.
**Cómo:** `rampas` deterministas por semilla en `obstacles.js` (como los obstáculos, sin chocar con atajos ni sprints), colisión simple por caja en `racer.js`. La rampa visual es de bloques: el Desarrollador usa cajas inclinadas provisionales y Opus la remata (O23). IA: las Normal/Difícil la toman si van rectas.
**Modelo (O23, hecho):** `rampaGeo(stage.decor)` y `RAMPA {largo: 7, alto: 1.6, ancho: 5}` en `src/render/escenarioBloque.js`: geometría horneada con color por vértice (material `vertexColors`, InstancedMesh si hay varias), base en y = 0, sube hacia +Z (orientar con la tangente del trazado); la colisión usa esas medidas.
**Aceptación:** test en `tests/obstacles.mjs`: rampas fuera del agua, atajos y sprints; el salto con rampa recorre ≥ 1,5× el normal; truco: aterrizaje recto da Spin, torcido aturde.

## W6 Sin tirones al usar el Stand por primera vez
**Qué:** precompilar en la pantalla de carga los materiales de la figura de Stand del jugador, del némesis y de los jefes de la etapa (`renderer.compileAsync(scene, camera)` con las figuras invisibles añadidas una vez) y medir el frame más largo de la primera activación con `?debug` antes y después (etapas 1 y 7). Anotar en `docs/QA.md`.
**Aceptación:** frame más largo de la primera activación ≤ 2× el frame medio; sin cambios visuales.

## W7 Modo Arena de Stands (1 contra 1)
**Qué:** modo extra en el menú de modos: arena circular (radio 40 u) con el decorado de la etapa elegida y vallas de bloques, jugador contra 1 rival IA a caballo, ambos con su moveset completo (E/Q/F/G), combate ligero (golpe, bloqueo, parry, dash) y vida 100. Al mejor de 3 asaltos de 60 s (gana quien tenga más vida al acabar el tiempo). Premio 300 $ + 60 XP al ganar; récord de victorias seguidas.
**Cómo:** reutiliza `combate.js`, `standSystem`, la IA de combate de los jefes (`jefes.js`) para el rival y la vida de los jefes para la barra. Pista = círculo (`Track` con puntos en círculo para no tocar el núcleo). Sin rivales extra, sin partes ni sprints.
**Aceptación:** `tests/combate.mjs` (o nuevo): el asalto termina por KO o por tiempo; el ganador del combate es el de más asaltos; la IA usa al menos 2 movimientos distintos en 60 s simulados.

## W8 Relevos por equipos
**Qué:** modo «Relevos por equipos»: 3 bandos de 3 corredores, fijos en `src/data/bandos.js` (Joestar: Johnny, Gyro, Pocoloco; Presidente: Valentine, Diego, Wekapipo; Libres: Sandman, Hot Pants, Mountain Tim; Magent y Norisuke corren sueltos sin puntuar). El jugador corre con su bando. Puntos = suma de puestos de los 3 (menos es mejor). Los compañeros de la IA no golpean al jugador y le dan rebufo extra (+5 %). Clasificación por equipos en el HUD (3 líneas) y en resultados.
**Cómo:** (`src/data/equipo.js` es el equipamiento del establo, no bandos.) Función pura `puntosEquipo(resultados, equipos)`.
**Aceptación:** test de puntos por equipo con empates (desempata el mejor puesto individual).
