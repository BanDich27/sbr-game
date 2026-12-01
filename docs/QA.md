# QA log

## Revisión QA (2026-12-01, BB1/BB2/BB5)
- `npm ci`, `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (exit 0). Sin cambios en `src/` ni `tests/`.
- TDZ revisado: `consejoEl`, `fovVuelo`, `vueloPrev`, `caePrev` y `consejosVistos` se inicializan antes de `start()` (l. 452) y de `setAnimationLoop` (l. 654); replay no llama a `pintaAvisos`/BB5. Bugs: QA-B1 (baja, «+N m» espurio si se reinicia en pleno salto) y QA-B2 (nit, `typeof` sobre const en TDZ; latente).
- Anillo táctil inocuo en escritorio (`getElementById` null → retorno). En E1/E3/E5/E7 no hay bandas de barranco: `zonaSalto` y `rampaCerca` dan falso y el bloque BB5 no hace nada.

## Revisión QA (2026-12-01, N4a salto del barranco)
- `npm run build`, `npm test` y `npm run e2e` en verde (exit 0). Simulación de 15 carreras (E2/E4/E6, 11 IA, seeds distintos): 0 saltos de IA, 0 caídas, todos terminan en 104-135 s; parada máx. 3.0 s (umbral de recolocar ya existente).
- Jugadores: `zonaSalto` usa solo `track.bandas[].saltos`, que solo existen en E2/E4/E6 (sinCamino). Etapas con relieve sin salto no cambian; `_vuelo` se limpia al aterrizar. Bugs nuevos: QA-191 (recolocar en vuelo) y QA-192 (ciclo caída-salto en la rampa, decisión de diseño). Quitada una línea muerta en `tests/bandas.mjs`.
## Revisión QA (2026-12-01, Z5 objetivos de etapa, QA-164)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Z5 revisado: +3 por objetivo se suma una sola vez en `calcular`; `zonas`, `resistencia` y `nemesis` no se marcan en vivo.
- Bugs nuevos: QA-167 (alta) la ×1,5 de la final nunca se aplica en campaña (usa índice 6 y la campaña acaba en 4); QA-168 (baja) semilla no persistida hasta acabar etapa; QA-169 (baja) sentido de `t` en `delanteNemesis` sin verificar.
- QA-164 verificado en código (`clearKeys`). Sin cambios de código en esta revisión.

## Revisión QA (2026-12-01, Y2b, QA-161, Z4, Z8)
- `npm run build` y `npm test` en verde (exit 0). Añadido en `tests/options.mjs` la comprobación de valores por defecto y guardados de zurdo/galope/vibración (Z8).
- Bugs nuevos en Z8 (táctil): QA-164 (media) `clearKeys` apaga el galope automático al cambiar de app; QA-165 (baja) cambiar «Galope automático» en carrera no sincroniza `keys.KeyW`; QA-166 (baja) «Zurdo» requiere recargar. Y2b, QA-161 y Z4 revisados sin fallos evidentes; sin verificar en navegador.

## Revisión QA (2026-12-01, X5b podio, Y3b zonas IA, QA-154/155/157)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Añadido en `tests/perfil.mjs` la comprobación de maestría al leer (QA-154); `ai.mjs` ya usa semilla fija (QA-157).
- X5b: `podio.js` libera geometrías y contexto WebGL; el podio solo se pinta con 3+ terminados y sin `reducirDestellos`. Bug QA-158 (media-baja): el podio de una carrera anterior queda visible si la siguiente no lo muestra (el `Hud` se reutiliza). QA-159 (baja): `champion.js` no llama `forceContextLoss`. QA-160 (nit): texturas de `buildRacer` sin liberar.
- Y3b / QA-155 / QA-157: `zonaCoste` y triángulos del minimapa revisados sin fallos; `usosUtiles` se reinicia en `race.js`. Sin verificar en navegador (podio, minimapa y rodeo de zonas).

## Revisión QA (2026-12-01, QA-146/147, X11, X8b, X10)
- `npm ci`, `npm run build` y `npm test` en verde (test exit 0, sin FAIL; solo el aviso de chunk >500 kB ya conocido). QA-146/147 verificados en código (línea de salida en la parrilla; retroceso sin negativos); X11 (CSS velocímetro) y X8b (rombo de parte en minimapa y brújula) sin errores de sintaxis ni imports.
- X8b: la flecha de parte escribe en `metaT` solo si hay parte libre a < 150 u y no hay otro escritor de color en ese elemento; sin choque en otros modos (arena oculta `#h-meta`). Riesgo: el texto puede partirse en móvil estrecho (QA-148).
- X10: 4 rivales con modelo completo (3 en baja); riesgo de popping entre puestos 4 y 5 por el corte dinámico (QA-149). Ambos sin verificar en navegador. Sin cambios de código.

## Revisión QA (2026-12-01, X3 arena, X7 minimapa, X4 chispas, QA-139b)
- `npm ci`, `npm run build` y `npm test` en verde (test exit 0, sin FAIL; solo el aviso de chunk >500 kB ya conocido). Sin imports rotos; `chispas` se define en l. 243 y solo se usa en handlers y `frame()`, así que no hay uso antes de definir. `stage.arena` solo lo fija `etapaArena`, las etapas normales no lo tienen.
- Añadido a `tests/arena.mjs`: la etapa de arena lleva `arena: true`, la normal no, y la arena no genera obstáculos. Modo arena en reinicio: `store.get('sbrModo')` lo lee `hud.js` y `game.js` sin cambios.
- Bugs: QA-141 (nit, regla CSS huérfana), QA-142 (baja, minimapa 84 px escalado y borroso), QA-143 (nit, comentario mal colocado en `audio.js`). Sin verificar en navegador.

## Revisión QA (2026-12-01, W9 Récords, W5b rampa, QA-137)
- `npm run build` y `npm test` en verde (exit 0, sin FAIL). Sin imports rotos: `limpiarFinal` existe en `standSystem.js`; `tablaRecords` usa 7 etapas, igual que `STAGES`; fantasmas sin `id` caen en `def` (`RACERS.find(...) || def`); botón Récords sin colisión de ids/clases con Pase y Álbum.
- Bugs nuevos: QA-139 (baja) la tabla muestra el id del corredor en vez del nombre; QA-140 (baja) el impostor de rivales lejanos no sigue la rampa (W5b). Sin verificar en navegador.
- W5b: `yRampa` recorre `race.rampas` por cada corredor y frame (coste bajo, 0-2 rampas por etapa).

## Revisión QA (2026-12-01, QA-127 lecho/barro, M3d bosque en embudos, QA-133 verificado)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Sin imports circulares (terrain→atajos, relieve→terrain, obstacles→reparto→terrain). QA-133 verificado: 0 obstáculos en muro en etapas 1–7.
- `buildCaras` medido: etapa 4 57 ms, etapa 5 54 ms (20 k y 15 k llamadas a `restante`, aceptable como coste de carga). Test de tiempo añadido a `tests/terrenoBloque.mjs`.
- Bugs nuevos: QA-135 (barro de barrancos desfasado hasta 4.3 u por usar índice de `pts` en vez de `pointAt`), QA-136 (en ciudad las arboledas se rellenan con coches). Lecho de ríos y barro sin verificar en navegador.

## Revisión QA (2026-12-01, QA-132 asentado, M1f reparto abierto)
## Revisión QA (2026-12-01, QA-132 asentado, M1f reparto abierto)
- `npm run build` y `npm test` en verde (exit 0). Revisado QA-132 (`terrenoBloque.js` asentar/alturaHuella) y M1f (`reparto.js`, `obstacles.js`, `decor.js`, `tests/reparto.mjs`): sin imports rotos ni errores obvios; `repartoAbierto` determinista y fuera de muro/agua.
- Bug nuevo: QA-133 (media): las arboledas de M1f no comprueban muro ni agua; 5–10 % de árboles caen dentro de muros en etapas 3–6 (medido). Tarea [dev] abierta en "Bugs (QA)".
- Sin verificar en navegador (captura de la etapa 4 y FPS con `?debug` pendientes de M1f).

## Revisión QA (2026-11-30, J4/J1/J2/J6 roles de Stands, QA-109 a QA-118)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Sin cambios de código ni tests: la revisión solo añade bugs en "Bugs (QA)".
- Bugs verificados con scripts sobre `src/` (no en navegador): reflejo sin fin (QA-109), fantasma congelado tras terminar (QA-111, alta), lazo sobre eliminado (QA-112), coste de fantasma (QA-113) y Armadura de IA muerta (QA-114). Spec sin implementar: raptor +30 % alcance, G +50 % stun, señuelo en IA (QA-115/116).
- Nombres viejos (Bandera, Embestida, Raptores) no aparecen en src/ ni en la ayuda; solo en `docs/specs/moveset.md` y `docs/specs/fase8-jefe-d4c.md` (históricos, sin cambios).

## Revisión QA (2026-11-30, W1 cámara, W2 mira, W3 racha)
- `npm ci`, build y `npm test` en verde (exit 0, 0, 0). W1 (`paramsCamara`, opción Cámara, handlers de Opciones) y W2 (mira) revisados sin fallo; el comentario `//` de Opciones ya no traga los handlers.
- Fallo real: QA-97 (media) en W3, `tropPrev` queda dentro de un comentario en `game.js` (temblor y racha se reasignan cada frame durante el tropiezo). Baja: QA-98 (R no rompe la racha). Racha: reinicio en `start()` y bonus de fin de etapa una sola vez, sin doble pago.
- Sin cambios en `src/` ni `src/render/`; no se lanzó a ningún agente. Sin verificar: que la cámara no atraviese los arcos de salida/meta (requiere captura visual).

## Revisión QA (2026-11-30, QA-47/48/50 y QA-88)
- `npm ci`, build y `npm test` en verde (exit 0, 0, 0; sin FAIL). Revisados los cambios de `menu.js`, `champion.js`, `characters.js` y `game.js`: sin imports rotos ni errores obvios; `compartida`/`cacheada`/`propio` se marcan donde corresponde y QA-88 resetea `eliminado` antes de `Race`.
- Bugs [dev]: QA-89 (baja) el podio no libera materiales propios (`collar`) al cerrarse; QA-90 (baja) QA-88 no tiene test pedido en su tarea (`tests/eliminatoria.mjs`).
- Sin cambios en `src/` ni en `tests/`; no se lanzó a ningún agente.

## Revisión QA (2026-11-30, V5 atajos, QA-82 a QA-86)
- HEAD 5e6bc7b en exportación limpia: build y `npm test` en verde; e2e pasa 2 de 2 (campeonato, 8 FPS). Las fallas del e2e vistas antes venían del árbol de trabajo con cambios sin commit y son intermitentes (QA-86).
- Coste OK: `terrenoEn` con 39 manchas × 11 corredores ≈ 0.013 ms por frame. Manchas de atajo: 38–50 por etapa (más de las ~30 esperadas), dentro del camino quedan ocultas bajo la cinta (y=0.05).
- Bugs: QA-82 (media) la IA atascada en un atajo no vuelve al camino; QA-83 (media) el atajo no da ventaja de tiempo (fácil/normal/difícil +0.3 a +1.8 s de media); QA-84 (media) cuerdas hasta 57 u fuera del camino con obstáculos y ríos; QA-85 (baja) z-fighting barro/río; QA-86 (baja) e2e intermitente.

## Revisión QA (2026-11-30, V1 repetición, fix camp en resultados)
- `npm ci`, build y `npm test` en verde; e2e en los 5 modos (campeonato, jefes, eliminatoria, semanal, exploracion) sin errores de consola. Ahora el e2e comprueba resultados visibles, «+$» y `sbrPerfil` con contratos y pase (dólares/XP en campeonato, eliminatoria y semanal).
- Sin referencias no definidas en el bloque de resultados de `hud.js` ni en el código V1 de `game.js` (`camp` sin `this.` solo aparece en el constructor, donde es parámetro). Repetición verificada en código: 3 cámaras, Esc y clic la cierran.
- Bugs nuevos: QA-80 (baja-media) jefe y partes quedan estáticos en la repetición de jefes/exploración; QA-81 (baja) el botón de repetición tapa el ◀ táctil.

## Revisión QA (2026-11-30, V4 sprints intermedios, QA-69/70)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e sin errores de consola, 6 FPS). Revisados sin fallo: reinicio (`start()` crea `Race` nuevo), doble pago, marcha atrás (`pasaron` evita repetir cruce) y puertas (ningún poste en obstáculo ni agua).
- Fallo real: QA-69 (media). Con un solo corredor (Contrarreloj/Exploración) el jugador gana siempre los dos sprints: +$200 extra por etapa (reproducido: `sprintsOro` 2).
- QA-70 (baja, decidir): el bono de sprint entra en el ×2 del Desafío diario.

- 2026-11-30 (f91acd3, V9 polvo en cubitos + V10 subetiquetas): `npm ci`, build, `npm test` y `npm run e2e` en verde (exit 0, sin errores de consola). Capturas etapas 1 y 6 (`capturas/qa-etapa1.png`, `qa-etapa6.png`): polvo y nieve en cubitos pequeños, sin cuadrados enormes; `Dust` solo se usa en `game.js` y ya no quedan referencias a `.pts.material.size`.
- Bugs [dev]: QA-65 (media) subetiquetas V10 solapan la barra de vida en táctil (captura 740x360 `capturas/qa-movil1.png`); QA-66 (baja) update de matrices por frame aun sin partículas; QA-67 (baja) rayas de rebufo cercanas a la cámara se ven como franjas.
- Sin cambios en `src/` ni en `tests/`; `tests/etiquetas.mjs` no cubre la posición de las etiquetas en táctil.

- 2026-11-30 (ccfe237, U2 retos de habilidad): `npm ci`, build, `npm test`, `npm run e2e` y `E2E_MODO=exploracion npm run e2e` en verde (exit 0, sin errores de consola). Premio sin doble cobro (`cobrarReto` solo paga el salto de rango) y meshes creados una vez; `start()` regenera los retos al reintentar, sin efecto en dólares.
- Bugs [dev] QA-62 (pozos siempre oro con 1 punto), QA-63 (puntos de reto dentro de ríos: etapa 4 pozos, etapas 2 y 6 slalom) y QA-64 (puntos dentro de obstáculos en etapas 1, 2, 3, 6 y 7); `tests/retos.mjs` solo cubre la etapa 1 y no comprueba colisiones.
- Sin cambios en `src/` ni en tests; el e2e de exploración marca 5 FPS en headless por software (sin error).

- 2026-11-30 (ee6f502 + d8acbfc, U6 racha y U7 poder Santo): `npm ci`, build, test y e2e en verde (exit 0; e2e sin errores de consola). Revisada la racha (cobro una vez por día al abrir el menú, sin doble cobro en el mismo día; fecha futura o inválida no se valida: QA-53; cambio de huso: QA-54).
- Bug alta [dev] QA-51: la tecla H no activa el Santo con teclado (solo el botón táctil), aunque la ayuda y el remapeo la anuncian. Baja QA-52: `santoT` sin uso.
- IA y Santo revisados: `race.position` y `r.t` (0..1) existen y se usan bien; `santoUsado` impide un segundo uso por carrera. Sin tests nuevos (el bug alta impediría un test verde de teclado).

- 2026-11-29 (5b19b5a + 1038e7a, S5 parcial tren y viento, HUD): `npm ci`, build y test en verde (exit 0, 0, 0). Revisado el tren: el aviso y la estampida no se pisan (zonas [0.25,0.3] y [0.45,0.65]), la IA atraviesa el tren y se aturde sin atascarse, y `start()` recrea `Hazards` y los vagones.
- Bug media latente [dev] QA-14: si `tren` es el primer evento de una etapa, los vagones no se mueven ni caducan (medido). Baja [dev] QA-15 (hueco 1 u, no 4 u), QA-16 (IA no espera el tren, según spec), QA-17 (cooldown compartido), QA-18 (viento sin test). Corregido `&&` por `||` en la comprobación del aviso de `tests/hazards.mjs`.
- Viento: solo actúa sin `reducirDestellos` (correcto, no desorienta). MAX (32) y el InstancedMesh de vagones (8) no desbordan: máximo 6 vagones vivos.

- 2026-11-29 (d8bf6d2, S4 etapas 5-7 + migración de récords): `npm ci`, build y test en verde (exit 0, 0, 0). Revisados `leerFantasmas` (migra una vez y guarda `_v`), `migrarEtapas`, decor/obstáculos/terreno de pantano e invierno y los textos de etapa (sin números fijos en menú, HUD ni campeón).
- Bug [dev] QA-9 (media): la campaña guardada (`sbrSave`/`sbrCamp`) no se migra y las partidas a mitad de campaña saltan a Misisipi. Corregidos los textos «5 etapas» de `tests/stages.mjs` y `tests/render.mjs` (el test ya recorría las 7).

- 2026-11-29 (8ad4a23, P10 tutorial contextual): `npm ci`, build y test en verde (exit 0, 0, 0). Revisado `siguienteConsejo` (sin solape con la presentación: el estado es 'cuenta' durante `pres`) y el renombre `letrero` en hud.js (ya resuelto).
- Bug alta [dev]: `sbrConsejos` no-array en localStorage (p. ej. `5`) lanza `vistos.includes is not a function` en cada frame de la etapa 1 y detiene el juego (verificado con node). Media: consejo congelado al pausar o al reiniciar. Baja: faltan tests de `consejos` en options.mjs y de algunos consejos.
- Pendiente de juego: si `combate` (rival a menos de 4 m) puede salir al inicio de la parrilla; no verificado en navegador.
- 2026-11-29 (6a0d5cf + dd2e3e8, P9 rendimiento + calidad auto): `npm ci`, build y test en verde (exit 0, 0, 0). Revisadas `esBaja` (ahora solo baja en 'auto' con `bajaAuto`, `start()` reinicia), homing (bucle equivalente al filtro+sort previo, mismo desempate) y `KIND`/`CLAVES` (las claves son las de `proyectil()`).
- HUD: casillas Q/F/G y barra de Spin sin regresiones visibles (Spin oculta sin habilidad vía `est`); caché `est`/`txt` correcto porque el Hud recrea elementos. Bugs [dev] de baja prioridad en "Bugs (QA)": nombre `txt` sombreado en hud.js, caché por elemento frágil y falta de test de homing.
- 2026-11-29 (702af1f + 758fb76, P7 música + catalejo): `npm ci`, build y test en verde (exit 0, 0, 0). Música revisada: se para en pausa (`suspender(true)`), en resultados/fin (`running` falso) y no arranca en menú; `setInterval` único y limpiado en `parar`; `leerOpciones` tolera `musica` corrupto.
- Test nuevo en `tests/audio.mjs` con AudioContext falso: un solo intervalo, parar corta notas nuevas, `suspender(true)` para la música (antes el bloque de música era un no-op sin contexto).
- Bugs [dev] en "Bugs (QA)": catalejo solo en la mira del HUD, no en el alcance real de melee/proyectil/pull/swap (media, reabre 2eb80bd); ráfaga de notas tras retraso del intervalo y opciones del establo sin `sfx.aplicar` (baja).

- 2026-11-29 (2c46cbd, P3 combos + reenvío fallo/combo): `npm ci`, build y test en verde (exit 0, 0, 0). Comprobado el camino completo: `standSystem.js` emite `fallo`/`combo` -> `standFx.js:66` los reenvía a `onEvento` -> `game.js:241-242` los consume (`race.time` existe en `Race`; `fx.update` corre cada frame).
- Bug de cinta de 496e7b1 (`cl.userData.c` sin resetear) resuelto en este commit; sin bugs nuevos, sin imports rotos ni variables sin uso.
- Test nuevo al final de `tests/render.mjs` (sin WebGL, sin archivos nuevos): `StandFx` reenvía `combo` y `fallo` a `onEvento`.

- 2026-11-29 (af0ce21, pulido QA): `npm ci`, build y test en verde (exit 0, 0, 0). Revisados `ai.js` (`dirMov` siempre inicializado a 0, quitar `?? heading` es seguro), `hazards.js` (aviso de carruajes con `nAvisos` indefinido = falsy, correcto), `modelos.js` (timeout y `incompleto`), `standFx.js`/`menu.js` (dispose respeta `userData.cacheada`) y `hud.js` (posiciones y medallas en empate).
- 2026-11-29 (496e7b1, P1 polvo/splash + P2 cintas y fallo): `npm ci`, build y test en verde (exit 0, 0, 0). Evento `fallo` y sonido correctos (handler `onEvento` recibe `e.racer`; `evento('fallo')` protegido por `ctx`).
- Bug [dev] nuevo en "Bugs (QA)": cinta de proyectil no resetea `c` al reutilizar el pool (estela con puntos viejos, prioridad media). Sin otros problemas en polvo/splash (`Dust` acepta `subida`, `emit` con lado opcional).
- Sin bugs funcionales; se quitó un espacio sobrante en `hazards.js`. Bugs [dev] nuevos en "Bugs (QA)": cobertura de test del aviso de carruajes (baja) y `MODELOS.incompleto` tras carga tardía (baja).
- Pendiente de decisión: si las carreras que arrancan con respaldo procedural deben regenerar sus modelos al cargar los GLB tardíos.

- 2026-11-29 (f8fca00, núcleo de carrera): `npm ci`, build y test en verde; smoke + simulación de carrera (123 s) + nuevas comprobaciones de cuenta atrás, posiciones y resultados en `tests/race.mjs`.
- Sin imports rotos ni bucles pesados; se quitó la variable sin uso `pt` de `tests/race.mjs`.
- Bugs apuntados en "Bugs (QA)" del ROADMAP: fin de carrera ligado a `racers[0]`, teclas atascadas al perder el foco, limpieza de campos en `src/race`.
- 2026-11-29 (3c9ef97, menú + IA + toon): `npm ci`, build y test en verde. Quitadas variables/parámetros sin uso (`inputs` en `src/main.js`, `i` en `initAi`); sin imports rotos.
- Tests ampliados (sin WebGL) en `tests/race.mjs` y `tests/ai.mjs`: forma de Racer/Track, sprint y cansancio, colisiones, orden de resultados, formato de tiempo, rango de entradas IA.
- Pendiente en ROADMAP "Bugs (QA)": fuga de geometrías en el menú, `throw` como control de flujo y `sessionStorage` sin try/catch en `main.js`, coste de contornos por corredor (rendimiento).
- 2026-11-29 (4a466c6, campeonato + stands + etapas): `npm ci`, build y test en verde; imports sin uso y rotos: ninguno en los archivos nuevos o cambiados.
- Tests ampliados en `tests/stands.mjs` (invulnerabilidad vs stun, cooldown a 0, Tusk sin objetivo, IA a 10/60 u, pesos de `pick`) y `tests/campeonato.mjs` (vistaPrevia sin mutar, desempate por tiempo). Sin archivos nuevos.
- Bugs apuntados en "Bugs (QA)" del ROADMAP: Tusk acto 4 apunta al objetivo equivocado, E mantenida dispara sola, guarda de invulnerabilidad con flag obsoleto (baja), constante duplicada de carrera a pie (baja).
- 2026-11-29 (f47792c, decoración por etapa + Tusk acto 4 + tecla E): `npm ci`, build y test en verde; sin imports rotos. Quitada variable sin uso `mp` en `src/render/decor.js`.
- Tests nuevos en `tests/decor.mjs` (enlazado en `package.json`): instancias finitas, <=300 por malla, fuera de la pista y deterministas en las 5 etapas.
- Bugs apuntados en "Bugs (QA)": `leader()` quedó sin uso tras el fix de Tusk y la capa "ventana" de la ciudad no dibuja ventanas (prioridad baja).
- 2026-11-29 (b617e6c, arranque + fusión de mallas + Stands visuales): `npm ci`, build y test en verde; sin imports rotos. Quitadas variables sin uso y la expresión `T.z * 0` en `src/render/standFx.js`.
- Tests nuevos en `tests/render.mjs` (enlazado en `package.json`, sin WebGL): mallas fusionadas de los 11 corredores con patas animadas conservadas, pool y ciclo de vida de `StandFx`, y `store` con respaldo si `sessionStorage` lanza.
- Bugs apuntados en "Bugs (QA)": "Repetir" deja efectos de Stands congelados en escena (media), figura compartida, pool de proyectiles, `modelOf` sin uso, guarda de `mergeGeometries` y `visibilitychange`.
- 2026-11-29 (5950a67, peligros + audio + fix de fuga): `npm ci`, build y test en verde; revisados `hazards.js`, `hazardsFx.js`, `audio.js`, cambios en `game.js`, `race.js` y `standFx.js` dispose: sin imports rotos ni variables sin uso relevantes.
- Tests: `tests/render.mjs` ahora comprueba que `StandFx.dispose()` retira todas las mallas de la escena; nuevo `tests/audio.mjs` (enlazado en `package.json`) verifica que `Sfx` no lanza sin WebAudio.
- Bugs apuntados en "Bugs (QA)": sonido de Stand espurio al reiniciar carrera (baja), destello de Mandom tiñe el HUD (baja), `this.noise` sin uso en `audio.js` (baja).
- 2026-11-29 (dd9be97, guardado + táctil + parrilla invertida): `npm ci`, build y test en verde; revisados `touch.js`, `storage.js` (save), Continuar en `menu.js`, `hud.js`, `game.js`, `race.js`, `audio.js`; sin imports rotos ni variables sin uso nuevas.
- Test nuevo en `tests/race.mjs` (sin WebGL, sin archivos nuevos): parrilla de 11 corredores sin posiciones repetidas y jugador en la fila trasera.
- Bugs apuntados en "Bugs (QA)": jugador en parrilla fuera de pista (media), `save.get` sin validar `camp` (media), "¡A CORRER!" borra progreso sin aviso (media), id `go` duplicado (baja).
- 2026-11-29 (0dea7e9, polvo de cascos + limpieza QA): `npm ci`, build y test en verde; revisados `dust.js` (pool fijo, sin objetos por frame), `game.js`, `characters.js` (patas de caballo y `toonMat`), `racer.js`, `standSystem.js`, `storage.js`, `menu.js` (id `#go` único) y `race.js` (parrilla z>=0): sin imports rotos ni variables sin uso.
- Tests: `tests/stands.mjs` ampliado con invulnerabilidad añadida en el mismo frame bloqueando stun (sin archivos nuevos).
- Bugs apuntados en "Bugs (QA)": `save.get` no valida el id del jugador con `getRacer` (baja).
- 2026-11-29 (5e9ea17 + d10e872, dificultad + minimapa + resultados justos): `npm ci`, build y test en verde; revisados `dificultad.js`, `ai.js`, `race.js`, `stageRun.js`, `minimap.js`, `hud.js`, `menu.js`, `game.js`, `main.js`: sin imports rotos ni variables sin uso.
- Tests: `tests/dificultad.mjs` (sin archivos nuevos) comprueba que los niveles tienen nombre y rangos ordenados. Sin WebGL.
- Bugs apuntados en "Bugs (QA)": rival que cruza después del jugador recibe el tiempo congelado del jugador (media, reproducido con script), `estimado` sin reinicio en "Repetir" (baja) y rama muerta del penalti `+30` en `Campeonato.calcular` (baja).
- 2026-11-29 (a4ba929 + 8053c02, recuperación + FOV + audio de carrera + reloj de resultados): `npm ci`, build y test en verde; revisados `recovery.js`, `race.js` (reloj `clock`/`clockFin`), `audio.js` (`evento`), `game.js`, `touch.js` (botón R, sin solape con E): sin imports rotos ni variables sin uso.
- Tests: `tests/recovery.mjs` (enlazado en `package.json`) ahora comprueba que `recolocar` deja el coche en el centro de la pista, mirando a la tangente; `tests/audio.mjs` comprueba que los eventos no lanzan sin WebAudio.
- Bugs apuntados en "Bugs (QA)": R da invulnerabilidad en vez de stun (media) y la cámara de sprint no se baja ni acerca (baja).
- 2026-11-29 (22c7195, ?debug + stun en R + cámara de sprint + chevrones + confirmación): `npm ci`, build y test en verde; revisados `game.js` (`?debug`, `sprintK`, stun de R), `menu.js` (diálogo Sí/No, `etapaActual` 0-based) y `decor.js` (`detectarCurvas`/`buildChevrones`, lado y orientación correctos): sin imports rotos ni variables sin uso.
- Tests: `tests/decor.mjs` (ya enlazado en `package.json`) comprueba que los chevrones son finitos, coinciden en número con las curvas y quedan fuera de la pista. Sin WebGL, sin archivos nuevos.
- Bugs apuntados en "Bugs (QA)": chevrones agrupados (2-3 por curva, baja).
- 2026-11-29 (77b6e70, pausa/opciones + pantalla de campeón + récords): `npm ci`, build y test en verde; revisados `options.js`, `optionsPanel.js`, pausa en `game.js`, volumen en `audio.js`, `records.js`, `champion.js`, botón Siguiente/Terminar de `hud.js` y `menu.js`: sin imports rotos ni variables sin uso.
- Tests: `tests/records.mjs` ampliado (sin WebGL, sin archivos nuevos) con persistencia de récords sin localStorage y con almacenamiento que lanza; `package.json` sin cambios.
- Bugs apuntados en "Bugs (QA)": "Nuevo campeonato" no borra `sbrPlayer` (baja, decisión de diseño) y sonidos de fanfarria programados tras pausa (baja).
- 2026-11-29 (9be8f2c, efectos de Stand con identidad propia): `npm ci`, build y test en verde; revisados `standFx.js` (FIGURAS, proyectiles, cuerda, concha, textos), `gallery.js` (`?galeria=stands`), `standSystem.js` (`valor` en eventos) y `data/stands.js`: claves de FIGURAS y STANDS alineadas, sin imports rotos.
- Tests: `tests/render.mjs` ampliado (sin WebGL, sin archivos nuevos; `package.json` sin cambios) con cuerda de Oh! Lonesome Me, concha de 20th Century Boy y variante disco de Tusk.
- Bugs apuntados en "Bugs (QA)": color de proyectil perdido por bloque vacío (baja) y `visual.proyectil` sin uso (baja).
- 2026-11-29 (62c665f, 892ff91, 1782496: progreso A1, giro/derrape B1, caballo con rig E1): `npm ci`, build y test en verde; revisados `track.js` (`restante`/`_scan`), `racer.js` (`giroEfectivo`, `dirMov`), `race.js` (llegada por radio) y `characters.js` (`horse`, `mergeStatic`, `animateRacer`): sin imports rotos ni variables sin uso. Comprobado con script que los tramos no consecutivos de cada etapa están a más de un ancho de pista (el escaneo global no salta de segmento).
- Tests: `tests/race.mjs` ampliado (sin WebGL, sin archivos nuevos) con distancia restante igual al arco que queda y meta/radio de `Track`; `package.json` sin cambios.
- Bugs apuntados en "Bugs (QA)": E1 dice "geometría compartida" pero `mergeStatic` fusiona por corredor y deja cabeza/crines/cola sin fusionar (media); el rig del caballo solo anima las patas (baja).
- 2026-11-29 (fd542e9, terreno por zonas + obstáculos + marcha): `npm ci`, build y test en verde (`npm test` sale con 0); sin imports rotos ni variables sin uso en `terrain.js`, `recovery.js`, `racer.js`, `obstacles.js`, `obstaclesFx.js`, `anim.js` y `animateRacer`. Los ríos están en `src/data/stages.js` (no en `src/race/stages.js`, que no existe).
- Sin cambios de código ni tests nuevos. Bugs apuntados en "Bugs (QA)": obstáculos "saltables" sin salto ni uso de `bajo` (media), ríos sin efecto sobre el camino (baja) y `tropiezo`/`y` fuera del constructor de `Racer` (baja).
- Revisado a mano: índice espacial `Rejilla.cerca` cubre el radio máximo de obstáculo, instancing y `distSeg` correctos; `animateRacer` con `vmax` > 0 sin división por cero. Nada más que reseñar.
- 2026-11-29 (4603e1d, 1d27cb7, 8eee7ef: B3 salto, A4 baliza y brújula, A6 IA ruta/sondas): `git pull --rebase` sin cambios, `npm run build` y `npm test` en verde (salida 0); revisados `racer.js` (salto y aire), `race.js` (colisión con `bajo` y `y`), `ai.js` (salto, sondas, atajo, atasco), `hud.js` (brújula) y `track.js` (baliza): sin imports rotos ni variables sin uso.
- Tests: sin cambios en `tests/` (los de salto en `fisica.mjs` y `ai.mjs` ya cubren el flujo); el error de salto de la IA no es comprobable sin fijar `Math.random`, queda como bug.
- Bugs apuntados en "Bugs (QA)": tirada de salto IA por frame que anula el error por dificultad (media), atasco con 1/60 fijo (baja) y Space que bloquea botones de menú (baja).
- 2026-11-29 (030557b, b3e3e9e, dd2b21f: C1 proyectiles reales, C3 cono de apuntado, D1 mira): `npm ci`, `npm run build` y `npm test` en verde (salida 0); revisados `standSystem.js` (`enCono`, `enConoMejor`, proyectiles), `ai.js` (`aim` con fallback de alcance 400) y `hud.js` (`actualizarMira`, `#h-fijo` sin imports rotos ni variables sin uso).
- Sin tests nuevos ni cambios de código: los tests existentes en `tests/stands.mjs` pasan, pero no cubren Tusk acto 4 cuando el disparador es el líder.
- Bugs apuntados en "Bugs (QA)": regresión de Tusk acto 4 al quitar el chequeo de líder (media) y criterio de mira distinto al de `ready`/`activar` en proyectil y pull (baja).
- 2026-11-29 (02a4059, d24e2ac: C2 apuntar con E, D2 cámara orbital, C4 costes/Hey Ya!/bloqueo, fix homing Tusk): `npm ci`, `npm run build` y `npm test` en verde (salida 0); revisados `game.js` (apuntado, guía, órbita), `standSystem.js` (coste, Hey Ya!, bloqueo, homing) y `hud.js` sin imports rotos ni variables sin uso.
- Tests: `tests/stands.mjs` sin cambios (no cubre el chequeo de líder de Tusk acto 4 ni los modos de apuntado/órbita, que requieren DOM/WebGL); sin archivos nuevos.
- Bugs apuntados en "Bugs (QA)": regresión Tusk acto 4 reabierta (el líder sigue disparando; media), órbita atascada al soltar fuera de ventana (baja) y E apuntable al soltar tras fin de carrera (baja).
- 2026-11-29 (79f6ada, 3fd4647, 5a1b44f: C5 IA de Stands con retardo y puntería, E3 jinete, A3 límites del mundo): `npm run build` y `npm test` en verde (salida 0); revisados `ai.js` (`espera`, `sigma`, `invuln` definido en `data/stands.js`), `characters.js` (`buildRacer`, lean/side de `animateRacer`) y `track.js`/`racer.js` (`limites`, clamp): sin imports rotos ni variables sin uso.
- Sin cambios de código ni tests nuevos: el retardo y el error de puntería de la IA no están cubiertos (requieren fijar `Math.random` y un objeto de carrera); el clamp de A3 ya tiene comprobaciones en `tests/fisica.mjs`.
- Bugs apuntados en "Bugs (QA)": predicción de puntería con `heading` en vez de `dirMov` (baja), riendas sin liberar material en `disposeModel` (baja) y expresión sin efecto en el borde de `track.js` (baja).
- 2026-11-29 (dcff187, B4 fatiga, A4b minimapa, E5 carrera a pie): `npm run build` y `npm test` en verde (salida 0; B4 "dosificar gana" 127.9 s frente a 148.9 s); sin imports rotos. Ríos y meta llegan al minimapa porque `track.buildMesh()` (game.js:44) corre antes de crear el HUD.
- Bugs apuntados en "Bugs (QA)": variable `n` sin usar en `minimap.js` (baja) y corredores fuera de la caja del trazado no se ven en el minimapa (baja). Sin cambios en `tests/`: `fisica.mjs` ya cubre B4; la fatiga de E5 (animación) no tiene test directo.
- `git pull --rebase origin main` sin cambios que integrar antes de la revisión.
- 2026-11-29 (608ee87: F1 pozos/oasis, F3 rebufo y roce, E4 animaciones de estado): `npm run build` y `npm test` en verde (salida 0); revisados `terrain.js`/`racer.js`/`track.js`/`minimap.js` (pozos), `race.js` (draft, roce) y `characters.js`/`game.js` (`estadoAnim`) sin imports rotos; rig de `characters.js` (`cuerpo`, `cuello`, `patas`) verificado.
- Bugs apuntados en "Bugs (QA)": F3 marcada [x] sin líneas de viento en el render (baja), mezcla de estados de E4 con parámetro sin uso y decaimiento de `rig.cuerpo` dependiente de fps (baja), y E4 en ROADMAP incluye la pose de Stand que está en E4b (baja).
- Sin tests nuevos: el oasis/roce tiene cobertura en `tests/fisica.mjs` y `tests/terrain.mjs`; la animación de estado no es testeable sin WebGL. Riesgo de equilibrio sin medir: el roce a > 8 u/s recupera 0.05 de resistencia por obstáculo cada 1 s (revisar con F10).
- 2026-11-29 (8af4ec0, G1 cuerpo/cara, G2 Johnny/Gyro, G12 meta gigante): `npm ci`, `npm run build` y `npm test` en verde (salida 0); revisados `meta.js` (monumentos por etapa, `mergeGeometries`, banderas), `track.js` (`buildMesh`, `q`/`tan` en ámbito) y `game.js` (`monumento.userData.update`, far 2000) sin imports rotos ni variables sin uso; `decor` de `stages.js` coincide con `MONUMENTOS`.
- Tests: añadida comprobación en `tests/render.mjs` de que el arco del monumento queda perpendicular a la tangente del trazado; la cara pintada y la distancia de cámara no tienen test (requieren WebGL).
- Bugs apuntados en "Bugs (QA)": texturas de `buildMeta` y `textoTex` (gyro, detalle alto) creadas sin cachear ni liberar (baja).
- 2026-11-29 (bee01a8, G6 figuras fantasmales, G7 Tusk actos 1-4, G3 Diego y Valentine): `npm ci`, `npm run build` y `npm test` en verde (salida 0); revisados `standFiguras.js` (tusk por acto, `fantasma`, `setOpacidad`), `standFx.js` (pool de figuras por clave `tusk`+acto, fade, `dispose`) y `characters.js` sin imports rotos ni variables sin uso.
- Tests: `tests/render.mjs` ampliado (sin WebGL, sin archivos nuevos; `package.json` sin cambios) con FIGURAS.tusk para actos 1-4 y comprobación de que `fantasma()` deja materiales transparentes con opacidad < 1 y `userData.mats` completo.
- Bugs apuntados en "Bugs (QA)": `reducirDestellos` nunca llega a `StandFx` (media), clones de materiales de `fantasma()` sin liberar en `dispose` (baja) y figura reactivada en salida sin fade de entrada (baja).
- 2026-11-29 (64850e1, G13 celebración en meta, G8 Diego-raptor): `npm ci` y `npm run build` en verde; `npm test` FALLA en `tests/render.mjs` ("diego: 61 mallas tras fusionar, se esperan <= 48"): las mallas del dino no se fusionan y el bloque 7 (Diego-raptor) no llega a ejecutarse.
- Revisados `meta.js` (Celebracion: pools fijos, sin mallas nuevas por frame, dispose correcto salvo geometría compartida), `characters.js` (`dino`, `estadoAnim`/`animateRacer` con `p.humano`) y `game.js` (`celeb` recreado en `start()`, `update` solo con carrera): sin imports rotos; `escamasTex` sin uso.
- Bugs apuntados en "Bugs (QA)": test rojo por dino sin fusionar (alta), `escamasTex` sin uso, `upd` de público cada frame en reposo y materiales/geometrías del dino sin liberar (baja). Sin cambios en `src/` ni `tests/` (el arreglo es del Desarrollador).
- 2026-11-29 (f931c0f, G5 caballos + G9/G10 figuras + G4a piezas): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin uso. `standFx.js` (offset y `base` de escala) y `standFiguras.js` revisados: coherentes.
- Hallazgo: `Object3D.add` devuelve el padre, así que `.rotation`/`.scale` encadenados tras `g.add(...)` afectan al grupo: caballo appaloosa de Johnny aplastado (alta), accesorios volteados de Mountain Tim (media) y sombrero de Hot Pants inclinado (baja). Tareas en "Bugs (QA)"; no se añade test en rojo para no romper main.
- Sin tests nuevos en esta tanda (todos los existentes en verde).
- 2026-11-29 (65c2f8d + c710458, G4b piezas + G11 estela): `npm ci`, build y test en verde; piezas nuevas (traje_magent, chaleco_pocoloco, haori) y helpers `M/cyl/ico/cone` revisados, sin imports rotos.
- Test nuevo en `tests/render.mjs` (sin WebGL): estela de técnica sin Stand en pool fijo de 30, expira y `dispose()` libera las mallas.
- Bug [dev] en "Bugs (QA)": G11 solo dispara para habilidades activas; la estela de Sandman (carrera a pie) y Norisuke (veterano) nunca aparece (media).
- 2026-11-29 (76fd87e, F7 bocadillos + G1b impostor): `npm ci`, build y test en verde; sin imports rotos ni variables sin uso en lo nuevo.
- Test nuevo `tests/qa.mjs` (en `npm test`): impostor LOD de los 11 corredores (1-2 mallas, finitas), ids de `FRASES` válidos y bocadillo añadido antes que nameTag (`children[último]`).
- Bugs [dev] en "Bugs (QA)": `roundRect` sin fallback (media), bocadillo espurio al reiniciar etapa y texto recortado (bajas).
- 2026-11-29 (148dea2 F2a temblor/aviso, 14a53be E4 decaimiento): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin definir (`opts`, `dt`, `now2`, `aviso`, `avisoEl` en ámbito); `avisoEl` se crea una sola vez a nivel de módulo, sin fuga de DOM al reiniciar.
- Bugs apuntados en "Bugs (QA)": temblor de sprint ignora `reducirDestellos` (media) y `shake`/`lastAviso`/`avisoT` sin reset en `start()` (baja). E4 con `Math.pow(0.8, dt*60)` correcto y los llamadores sin `dt` usan el valor por defecto.
- Sin tests nuevos en esta tanda: F2a (DOM y temblor) no tiene cobertura en `tests/`; no se añadió por depender de DOM y `performance.now`.
- 2026-11-29 (a7d72c9 F4 galope rítmico): `npm ci`, build y test en verde (salida 0); `phase`, `race`, `player`, `ritmoT` y `ritmoEl` en ámbito de módulo, sin imports rotos ni variables sin definir.
- Bugs [dev] en "Bugs (QA)": el keydown de Shift no respeta la pausa (media) y el feedback de ritmo no se limpia en `start()` (baja). No se tocó `src/` (propiedad del Desarrollador); sin test nuevo porque el handler depende de DOM y `race`.
- 2026-11-29 (4634e9f F8a medallas): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin uso. Puesto = 1 + finalizados con tiempo menor (empates comparten puesto, no finalizados sin medalla), medallas solo suben y récords antiguos sin `medallas` funcionan.
- Test ampliado en `tests/records.mjs`: `medallaDePuesto` (1-3 medalla, 4+ null) y récord antiguo sin `medallas`. Sin bugs nuevos: empates de 1.º dan oro a ambos (diseño, no bug, anotado aquí).
- 2026-11-29 (842de61 F8b medalla, dc4215c F10 equilibrio): `npm ci`, build y test en verde; imports de hud.js (`medallaDePuesto`, `store`) correctos.
- Flaky corregido en `tests/balance.mjs`: la IA usa `Math.random` sin semilla y el test fallaba ~1 de cada 30 (8/8 victorias de Diego). Ahora usa semilla fija (reproducible, ~5 s). Bugs [dev] apuntados: Diego domina el playtest y la medalla usa índice en vez de puesto compartido.
- 2026-11-29 (365480c F6a desprendimientos): `npm ci`, build y test en verde; zona [0.55,0.8] sobre el camino (gotas a <= ancho/2 del eje), río de la etapa 2 en t=0.4, fuera de zona.
- Test nuevo en `tests/hazards.mjs`: 24 rocas, todas sobre el camino y dentro de la zona de la etapa 2. Sin tests previos de stages/hazards para el tipo nuevo.
- Bug [dev] en "Bugs (QA)": `desprendimientos` no está en `data/stands.js` (baja).
- 2026-11-29 (7be974e F3 viento, 2ffcf36 + d1e3529 C6a aviso): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin definir; `alertaEl` y `viento` se crean una sola vez a nivel de módulo (sin fuga de DOM ni de Points por reinicio); `race.stands` se recrea en cada carrera, así que los proyectiles no sobreviven a "Reiniciar etapa".
- Bug [dev] en "Bugs (QA)": lado del aviso de proyectil invertido (alta: el borde rojo aparece en el lado contrario); `Dust.emit(lado)` con signo al revés respecto a su nombre (baja). Test ampliado en `tests/audio.mjs`: `evento('alerta')` sin WebAudio no lanza. Lado y reducirDestellos (opacidad 0.5, sin viento) verificados por lectura; sin test de DOM.
- 2026-11-29 (89bc782 F5 partes del Cadáver Santo): `npm ci`, build y test en verde (salida 0); imports de race.js/terrain.js/stageRun.js correctos. Reinicio OK (Race y mallas nuevas en `start()`), guardados antiguos OK (`r.partes || 0` en hud.js y stageRun.js; `sbrCamp` no guarda partes).
- Bugs [dev] en "Bugs (QA)": 2 de 15 partes caen en río (etapa 3 y 5; media) y mallas de partes sin dispose al reiniciar (baja). Verificado con script: todas dentro de límites del mapa y a 30-40 u del camino.
- Sin test nuevo: un test de "no en río" fallaría con los datos actuales y dejaría main roto; queda pendiente hasta arreglar el bug.
- 2026-11-29 (ae2d524 limpieza QA: aiInput dt, minimapa, track.js, standFx.js): `npm ci`, build y test en verde (salida 0); sin referencias a `n` en minimap.js ni a `col` en standFx.js; `dt` definido en `frame()` de game.js.
- `aiInput(r, race, player, dt = 1/60)`: tests/ai.mjs pasa sin cambios (usa el valor por defecto). Sin bugs nuevos; "Bugs (QA)" solo tiene pendiente la tarea E4 del ROADMAP, que sigue sin resolver (la línea E4 aún menciona "pose de Stand").
- Sin cambios en `src/` ni en ROADMAP; no hubo que marcar ninguna tarea `[x]`.
- 2026-11-29 (2d24b85 C6 sonidos impacto/bloqueo, 9b076fe F2b aviso ¡RÉCORD!): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin definir; `fx.onEvento` se fija en `start()` y se filtra por distancia < 80 al jugador.
- F2b: el récord se guarda en `hud.js` al pulsar "Siguiente etapa" (después de la comprobación de `frame`), así que `player.time < mejor` es correcto; sin récords previos `leerRecords()` devuelve null y el aviso sale en la primera meta de cada etapa (diseño). Bug [dev] de timer no cancelado (baja) y de cooldown de sonidos (baja) en "Bugs (QA)"; sin tests nuevos (DOM/WebAudio).
- 2026-11-29 (b7a49b2 F6b tormenta de arena): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin definir. Meta gigante OK: sus materiales (src/render/meta.js) llevan `fog: false`, así que siguen visibles con la niebla cerrada (near 8 / far 75).
- Bugs [dev] en "Bugs (QA)": pop de niebla al cambiar opciones en plena tormenta (`aplicarOpciones`, baja), `start()` no resetea el estado de tormenta (baja) y costura cielo/niebla (`scene.background` no tintado, baja). Calidad 'baja' consistente fuera de la tormenta; sin test (lógica inline en `frame`, depende de DOM/WebGL).
- 2026-11-29 (adb1fb7 H1 movimientos Q/F): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin definir; HUD oculta casillas sin Stand y la técnica pasiva Norisuke usa Q sin E.
- Bugs [dev] en "Bugs (QA)": slot 3 (definitivo) activable sin Spin ni cooldown por `activar(r, 3)` (media, no alcanzable hoy); IA usa Q/F sin `standOk` (baja-media); `update` sin defensa para `cds` (baja).
- Test ampliado en `tests/stands.mjs`: técnica pasiva (Norisuke) con Q y sin E, cooldown Q, `movimientosDe(null)` vacío. Sin test del bug de slot 3 para no dejar main en rojo hasta arreglarlo.
- 2026-11-29 (56186c0 H2+H3 barra de Spin y definitivo G): `npm ci`, build y test en verde (salida 0); sin imports rotos. Verificado con script: `ganarSpin` sin NaN, proyectiles y melee con stun definido, `new Race` reinicia Spin, `ready(r,3)` y `activar(r,3)` correctos.
- Bugs [dev] en "Bugs (QA)": Hey Ya no aplica `pot` a sus opciones (media), botón G siempre visible (baja-media), barra sin `#h-spin`/pulso `.llena` (baja) y R resta 0.10 de Spin (baja). Test ampliado en `tests/stands.mjs` (stun definido y Spin al aturdir); import duplicado de `race.js` unificado.
- 2026-11-29 (b70abfb H4+H5+H6 perfil, establo y desbloqueos): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables usadas antes de definirse (`libre`, `refrescaBloqueo`, `pintaCab` en orden correcto).
- Bugs [dev] en "Bugs (QA)": recompensa solo en la primera etapa porque `hud.premiado` no se resetea en `start()` (alta), perfil sin validar que puede romper el menú o dar NaN (media-alta) y código muerto/renderer sin liberar en menú (baja).
- Test añadido en `tests/fisica.mjs`: `mods.vel = 1.1` multiplica `maxSpeed` ×1.1 y `mods.salto` cambia el `vy` del salto (por defecto 7, con 9 → 9). Pasa; sin test de la recompensa (DOM).
- 2026-11-29 (b1eb01c H9 juice de Stands): `npm ci`, build y test en verde (salida 0); sin imports rotos. Verificado: `flotEls` no indexa `undefined` (índice consistente) y `vFlot.z > 1` descarta textos detrás de cámara.
- Bugs [dev] en "Bugs (QA)": hitStop re-armable por impactos seguidos (media-baja); letrero sin reinicio con texto repetido e ignora reducirDestellos (baja).
- Pool de onda agotado omite la onda en silencio (baja). Sin test nuevo (DOM/WebGL).
- 2026-11-29 (550c5b9 H7+H8 combate ligero y robo de partes): `npm ci`, build y test en verde (salida 0); sin import circular roto (combate.js <-> standSystem.js: solo funciones hoisted, Node y Vite OK); tests/ai.mjs y balance.mjs pasan 3 veces seguidas, la IA termina.
- Bugs [dev] en "Bugs (QA)": pulsos V/X en pausa se ejecutan al reanudar (media), golpes a rivales ya terminados roban partes (media-alta), golpe a invulnerable emite ¡PUM! (baja) y dash fuera de pista sin límite (baja).
- Sin cambios de código: el resto de revisiones (`cb` en Racers, partes negativas, `hud.poderes` sin `race.partes`, bloqueo con C en inputs) están bien.
- 2026-11-29 (3cb0d90 H10 jefes Sandman, Blackmore y Ringo): `npm ci`, build y test en verde (salida 0); sin imports rotos. Revisado: `standSystem` protege `robarParte` con `p.owner.cb` y `ganarSpin` ignora Jefe (sin `spin`); `standFx` usa `owner.st.id` válido; jefe no dispara tras `superado`/`derrotado`; recompensa $300 y `pl.jefes` se reinician en `new Race`.
- Bugs [dev] en "Bugs (QA)": proyectil del jugador consumido durante la invulnerabilidad (media), malla del jefe sin dispose al reiniciar (baja-media), sin feedback al golpear al jefe con proyectiles (baja) y golpe cuerpo a cuerpo a jefe invulnerable (baja).
- Sin cambios de código: los proyectiles del jefe que aturden a rivales IA se resuelven con el stun normal (no bloquean la carrera; `add` y el decremento funcionan). Sin test nuevo (los casos de daño ya cubiertos en `tests/jefes.mjs`).
- 2026-11-29 (8fab5b8 H11 Contrarreloj/Exploración): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin uso. Test nuevo en `tests/qa.mjs`: carrera de un solo corredor completa la etapa (`results()` de 1, posición 1, sin estimado).
- Bugs [dev] en "Bugs (QA)": crash al terminar Contrarreloj/Exploración en `hud.js` (`nom` sobre corredores ausentes, alta), Contrarreloj/Exploración borran la campaña guardada en `main.js` (media), fantasma desfasado 0.2 s y sin colocar en la salida (baja) y récords de Contrarreloj globales (baja, a decidir). Sin cambios en `src/`; localStorage del fantasma estimado en ~20 KB por etapa (OK).
- 2026-11-29 (06e8e03 H12 botones táctiles, panel Controles): `npm ci`, build y test en verde (salida 0). Playwright: pausa (P) > Controles muestra el panel; Cerrar lo quita; botón Controles del menú abre el panel sin errores de consola.
- Bugs [dev] en "Bugs (QA)": Esc dentro del panel cierra la pausa entera (baja-media) y solapes táctiles a 360x640 de la barra de Spin, #h-bar y #h-vel con los botones (media). Los handlers de pausa (i==='4' antes del else Menú) y el z-index 30 del panel están bien.
- Sin cambios en `src/` ni `tests/` (el panel es DOM, sin test automatizable en Node). Medición de solapes en `/tmp` (scratchpad), no versionada.
- 2026-11-29 (2511f23 H13 desafío diario): `npm ci`, build y test en verde (salida 0). Revisados `desafio.js`, `perfil.js`, `game.js` (filtro de rivales, `desafio`), `hud.js` (premio), `menu.js`, `standSystem.js` (usosE) y `racer.js`. Sin Playwright (no instalado en node_modules).
- Bugs [dev] en "Bugs (QA)": premio doble repetible sin límite diario (media-alta, `perfil.desafios` nunca se consulta), `usosE` no se reinicia en Repetir (media, condición sinE imposible tras reintento) y orden de rivales dependiente del motor + zona horaria (baja). Sin fallo en némesis (nunca es el jugador), Sandman/Valentine ni etapa de jefe.
- Sin cambios en `src/` ni `tests/`: todos los bugs son de comportamiento, no triviales. Desafío sin test de integración en Node (hud/game dependen del DOM).
- 2026-11-29 (646d876, H14 revisión Fase 5): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin uso.
- Balance: `tests/balance.mjs` OK. Simulación propia (scratchpad, no versionada), 16 carreras IA por etapa con semillas distintas. Etapa 1: Diego 7/16 (44 %), Pocoloco 4, Sandman 3, Norisuke 1, Gyro 1. Etapa 3: Pocoloco 6/16 (38 %), Sandman 4, Diego 3, Valentine 2, Gyro 1. Ninguno > 50 %: no se propone ajuste.
- `reducirDestellos`: respetado en temblor, pausa de impacto y zoom FOV (game.js), viento, destello de flash (×0.3) y animación del letrero (hud.js). Incumplido: la onda de choque de standFx.js no baja opacidad (bug [dev] en "Bugs (QA)"). Escudo y flotantes son estáticos o de texto: no requieren cambio.
- Rendimiento: sin querySelector por frame ni listeners duplicados (teclado a nivel de módulo; `fx` y `onEvento` se recrean por carrera). Pendiente: escrituras de estilo del HUD sin cambio y arrays temporales en standFx/homing (bugs [dev], baja). Draw calls con `?debug` no medidos (sin navegador en este entorno).
- 2026-11-29 (03a15be C6b, e77f4ae E4b): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin usar.
- C6b: el clon del material de la bola evita contaminar el caché de `toonMat`; Tusk/Ball Breaker correctos (color silver forzado en las bolas). Fuga menor en `dispose()` (24 materiales por carrera) y E4b: pose correcta en rig (jugador 'alto' y rivales 'bajo' comparten rig), Sandman a pie ignora `pose` sin error, menú/galería/campeón sin `est` usan pose neutra. Pendiente: 7 corredores sin pose propia (fallback 'generica').
- Bugs [dev] añadidos en "Bugs (QA)": pose sin variantes (baja) y fuga de materiales del proyectil (baja). Sin cambios en `src/` ni `tests/`.
- 2026-11-29 (a961cbd D1/D2, carga de modelos): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin usar. Test nuevo en `tests/qa.mjs`: sin carga, los constructores GLB devuelven null (respaldo procedural).
- Revisado `main.js` (overlay de carga y `.then` sin catch), `menu.js` (`disposeModel` respeta `userData.compartida`, aviso «Modelos simplificados») y `modelos.js` (pose de brazos/piernas, `zancada` y `rotar` con cuaterniones correctos); sin fallos de render comprobables en Node.
- Bugs [dev] añadidos en "Bugs (QA)": `.catch` ausente en el arranque de main.js (baja) y aviso «Modelos simplificados» desfasado tras el timeout de carga (baja).
- 2026-11-29 (430c53d, bugs medios): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin usar. Revisados `src/race/ai.js` (salto IA con una sola tirada por obstáculo), `src/stands/standSystem.js` (Tusk acto 4 del líder no gasta) y `tests/stands.mjs` (test nuevo del líder). Sin cambios en `src/` ni `tests/`.
- Sin bugs nuevos: el salto IA se re-tira solo al salir de la ventana o al aterrizar (r.y === 0); el guard de Tusk solo afecta a `porAct` del slot 0. Riesgo menor no tratado: si la física rechaza el salto, la IA reintenta cada frame (inocuo).
- Bugs [dev] en "Bugs (QA)": ninguno nuevo; los medios de 430c53d ya están marcados [x].
- 2026-11-29 (1722829 F6b, estampida y carruajes): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin usar. Liberación de geometría correcta: `geoMovil` marca `compartida` y `start()` no la desecha; `MATERIAL_MOVIL` no se libera; el reinicio crea un `Hazards` nuevo, así que `avisado` no se repite.
- Bugs [dev] añadidos en "Bugs (QA)": regresión de etapa 4 (el `return` de `buildHazards` oculta el reloj de Mandom, media-alta), segunda estampida sin aviso (media), aviso de carruajes al empezar (baja) y tope silencioso de 16 móviles (baja). IA: los bisontes también aturden a rivales; sin test de la segunda estampida ni del render.
- Sin cambios en `src/` ni `tests/`: los fallos son de comportamiento visual o de aviso, no triviales; se dejan para el Desarrollador.
- 2026-11-29 (a4844fa, botón G táctil y barra de Spin): `npm ci`, build y test en verde (salida 0); sin imports rotos ni variables sin usar. `opts` y `ab` están en alcance en hud.js; `#tq-g` se crea en `setupTouch` y se muestra solo con Spin ≥ 1 (`visibility`, así que no recibe toques oculto).
- `#h-spin.llena` pulsa con `spinpulso` solo sin `reducirDestellos`; el aviso «G: DEFINITIVO» y el brillo fijo siguen el mismo criterio. Sin bugs nuevos: no hay cambios en `src/` ni `tests/`.
- Riesgo menor no tratado: `touch.js` usa `document.body.lastChild` para obtener el botón G (depende de que `mk` añada al final del body); `hud.js` busca `#tq-g` por frame (inocuo).
- 2026-11-29 (330b29a + 3b20f54, chevrones + tecla R): `npm ci`, build y test en verde (exit 0); 330b29a había roto el build (un `//` en línea se comía `rec.reset(); }`), arreglado en 3b20f54.
- Revisados `decor.js` (un chevrón por curva, correcto) y `game.js` (R conserva Spin restaurando `player.spin` tras el stun, correcto); sin bugs nuevos que apuntar.
- Test ampliado en `tests/decor.mjs`: dos chevrones consecutivos deben distar >= 40 u (un chevrón por curva). Sin archivos nuevos.
- 2026-11-29 (7aff0cd, audio: cancelar pitidos al pausar): `npm ci`, build y test en verde (exit 0: 0, 0, 0). Sin imports rotos ni variables sin uso; `suspender` solo lo llaman `game.js` (pausa y `onFin`).
- Test ampliado en `tests/audio.mjs`: `retardo` dispara una vez y `suspender(true)` cancela el pendiente (pasa en Node sin WebAudio).
- Bug [dev] añadido en "Bugs (QA)": pitidos programados con el juego ya pausado sonarían al reanudar (baja, a verificar).
- 2026-11-29 (05f2d0c, órbita al perder foco, IA dirMov, clamp del minimapa): `npm ci`, build y test en verde (exit 0, 0, 0). Sin imports rotos ni variables sin uso; `blur`/`visibilitychange` liberan `orbita` y el clamp [3, S-3] del minimapa es correcto.
- Bug [dev] nuevo en "Bugs (QA)": `o.dirMov ?? o.heading` en ai.js es código muerto (dirMov inicia en 0; baja). Sin cambios en `src/` ni `tests/`.
- 2026-11-29 (af2d317, libera materiales fantasma, fade al reactivar, público a 20 Hz en reposo): `npm ci`, build y test en verde (exit 0, 0, 0). Sin imports rotos ni variables sin uso; `userData.propio` se copia en `clone()` y `dispose()` libera solo los clones propios, no el `toonMat` compartido.
- `Celebracion.update` limita `upd` a ~20 Hz en reposo (`_ult`) y sigue a 60 Hz durante la celebración; el `now` llega de `performance.now()` en game.js. Sin bugs nuevos: no hay cambios en `src/` ni `tests/`.
- 2026-11-29 (fa985ef, dispose único en Celebracion y cds defensivo): `npm ci`, build y test en verde (exit 0, 0, 0). Sin imports rotos ni variables sin uso; `cds ??= [0,0,0]` es inocuo porque `activar` ya lo inicializa.
- `Celebracion.dispose` libera la geometría compartida una sola vez (correcto hoy), pero depende del orden del array: bug [dev] de baja prioridad añadido para simplificarlo con un `Set`.
- 2026-11-29 (a0c4dda, medalla por puesto compartido, E solo dispara si está listo, riendas con material compartido): `npm ci`, build y test en verde (exit 0, 0, 0). `RIENDAS` se define a nivel de módulo (línea 267) y solo se usa dentro de funciones llamadas en runtime, sin TDZ; `race.stands.ready(player, 0)` existe en standSystem.js.
- Keyup de E: si el Stand no está listo al soltar, no dispara; el keydown sigue disparando sin comprobar `ready` cuando no es apuntable (la comprobación ya está en `activar`), así que no hay regresión.
- Bug [dev] nuevo en "Bugs (QA)": empate en la tabla de resultados muestra posiciones distintas (1º, 2º) con la misma medalla de oro (baja prioridad).
- 2026-11-29 (74493a2, niebla en tormenta + pool de anillos): `npm ci`, build y test en verde (exit 0, 0, 0). Revisado `aplicarOpciones` (guarda de niebla coherente con `frame`, variables `stage`/`player` definidas antes de uso) y `_anillo` (libre o más antiguo, correcto con pool de 6).
- Test nuevo en `tests/render.mjs` (2c) para `_anillo`. Bug [dev] baja prioridad añadido en "Bugs (QA)": `reduce` sin valor inicial en `_anillo` (latente).
- 2026-11-29 (108dc6d, fantasma en t=0 + stands + standFx): `npm ci`, build y test en verde (exit 0). Revisados `prepararFantasma` (la posición inicial se fija tras `new Race`, así que el jugador ya está en parrilla), `data/stands.js` (sin referencias restantes a `visual.proyectil` ni `esfera_acero`) y `standFx.js`.
- Sin imports rotos ni variables sin uso. `_anillo` con valor inicial no protege un pool vacío: apuntado como bug baja en "Bugs (QA)".
- Bugs apuntados en "Bugs (QA)": `StandFx._anillo` sin guarda real para pool vacío (baja).
- 2026-11-29 (0157a8f, cache de textoTex/cartelTex/banderaTex y material de proyectil liberable): `npm ci`, build y test en verde (exit 0, 0, 0). Sin imports rotos ni variables sin uso; `userData.propio` se fija tras `clone()` y `StandFx.dispose` solo libera el clon propio, no el `toonMat` compartido.
- Las texturas cacheadas que libera `disposeModel` (menu.js) se reutilizan sin error porque three.js las vuelve a subir al próximo uso; solo se pierde eficiencia. Bug [dev] de baja prioridad añadido en "Bugs (QA)".
- Sin bugs funcionales nuevos; `textoTex` cachea por clave `a.join('|')`, sin colisiones relevantes con los argumentos actuales.
- 2026-11-29 (6571238, catch de arranque en main.js): `npm ci` (exit 0), `npm run build` (exit 0) y `npm test` (exit 0) en verde; sin imports rotos ni variables sin uso nuevas.
- Bug apuntado en "Bugs (QA)": `import('./game.js')` no se devuelve en el `then`, así que el `.catch` no cubre fallos de carga de `game.js` (media).
- Sin cambios funcionales nuevos desde 0157a8f; sin tests nuevos (el arranque depende del DOM).
- 2026-11-29 (Director, D3): `?debug` en la salida de la etapa 1 con Johnny (Chromium headless + SwiftShader, 1280×720): GLB 363-364 draw calls, 133 590 triángulos; `?procedural` 495-565 draw calls, 54 316 triángulos. FPS ~20 en ambos (render por software, no representativo). Umbral 450 no superado: impostor a 60 u.
- 2026-11-29 (6780a31, P4 recompensa animada + resumen de carrera): `npm ci`, build y test en verde (exit 0, 0, 0). Conversión km/h (×3.6) coherente con el HUD existente; el conteo animado usa rAF con salida por clic y respeta `reducirDestellos`.
- Bug [dev] media añadido en "Bugs (QA)": `velMax`/`aciertos` no se reinician en `Race`, así que se acumulan entre reintentos del mismo corredor (campaña/desafío).
- Sin cambios en tests/ (el bug está en src/, propiedad del Desarrollador; un test ahora fallaría y dejaría main roto).
- 2026-11-29 (2eb80bd, P5 equipamiento): `npm ci`, build y test en verde (exit 0, 0, 0); la migración de perfiles viejos (sin `equipo`) está cubierta por `tests/perfil.mjs` y devuelve equipo vacío.
- Bugs [dev] añadidos en "Bugs (QA)": `catalejo` no tiene efecto porque nadie lee `mods.catalejo` (media) y el botón "Equipar" no avisa con las 2 ranuras llenas (baja).
- Sin cambios en src/ ni tests/; `comprar`, `equipar`, `quitar`, tope de 2 ranuras y `mods` de equipo ya tienen test. Nota de diseño: "Tropiezos −35 %" solo acorta el aturdimiento, no la pérdida de velocidad.
- 2026-11-29 (2b217f9, P6 presentación de parrilla y cámara lenta; edaa36c, música): `npm ci`, build y test en verde (exit 0, 0, 0). `pres`/`presK`/`slowT`/`slowHecho` se declaran antes de `start()` (sin TDZ); `start()` los reinicia y solo hay presentación en campaña sin `reducirDestellos`/`?sinpres`; la pausa congela la presentación (el `return` de `paused` va antes del decremento).
- Bug [dev] de baja prioridad: la guarda de `Musica.tick` usa umbral de 0.3 s, así que un retraso corto aún da una ráfaga de ~2 notas; marcado en "Bugs (QA)" (línea de música). Tecla o clic de pausa cancelan la presentación (`pres = 0`), decisión menor sin bug.
- Sin tests nuevos: P6 vive en `game.js` (DOM y WebGL), no es testable en Node; la guarda de música ya tiene cobertura en `tests/audio.mjs`.
- 2026-11-29 (6522cb9, P8 calidad automática): `npm ci`, build y test en verde (exit 0, 0, 0); `tests/calidad.mjs` cubre la decisión pura y `tests/options.mjs` ahora cubre el defecto `auto`, valores desconocidos y `alta` guardada.
- Bugs [dev] añadidos en "Bugs (QA)": `esBaja` ignora que el jugador eligió «Alta» tras una bajada automática (alta), `start()` no reinicia `calEst`/`bajaAuto` (media) y la migración deja a los jugadores con `sbrOpts` guardado en «Alta» (media, decisión de diseño).
- Sin cambios en src/; la lógica de `game.js` depende del DOM/WebGL y no es testable en Node.
- 2026-11-29 (51d4345, P12 frases de Stand + fixes de consejos): `npm ci`, build y test en verde (exit 0, 0, 0). `activar` se reenvía una vez; `definitivo` sigue emitiéndose aparte y el handler de `activar` retorna antes de sfx/avisos, así que no hay duplicados. Test nuevo en `tests/render.mjs` (P12).
- Bug [dev] media en "Bugs (QA)": `cdFrase` de los rivales no se reinicia en `start()`, así que un reintento puede dejarlos mudos hasta el tiempo de la carrera anterior. Los fixes de consejos (validación de `sbrConsejos`, `consejoT` en pausa/reinicio) verificados por lectura; sin test propio (game.js depende del DOM).

## P11 Dificultad (medición, 2026-11-29)
Bot «jugador medio» (ritmo 0.9, IA propia) con Johnny/Gyro/Diego, 6 carreras por celda, etapas 1 y 4:
Fácil: 3/6 victorias (puesto medio 2.3 y 3.3) · Normal: 0/6 (5.7 y 6.3) · Difícil: 0-1/6 (5.8 y 7.5).
Conclusión: Fácil se gana con regularidad, Normal exige mejorar el ritmo y Difícil exige ritmo + Stand. Sin cambios en `dificultad.js`.

## Q1 Revisión visual y de rendimiento (Director, 2026-11-29)
Chromium headless + SwiftShader, 1280×720 (`npm run captura` y carrera con `?debug`/`?procedural`). Consola limpia en las 5 páginas.
- Galería: 11 corredores con GLB, colores y accesorios reconocibles; Stands: Tusk Act 1 y Hey Ya! demasiado pequeños para leerse (O8).
- Rendimiento salida etapa 1: GLB 365-366 draw calls y ~133 400 triángulos; `?procedural` 454 draw calls y ~51 400 triángulos; ~20-22 FPS (software, no representativo). Triángulos del GLB → O9.
- Bug corregido: la cuenta atrás mostraba «4» durante toda la presentación de parrilla (la `Race` está congelada con `count = 3.99`); ahora se oculta mientras dura.
- Saturación en la salida: 6-8 bocadillos + 4 avisos centrales superpuestos y un bocadillo gigante pegado a la cámara (S1). Presentación de 11 corredores en 2.5 s ilegible (S2). Nombres de rivales solapados en la parrilla y botón E sin nombre (S12).

## S8 Balance de dificultad (2026-11-29)
Ajuste de `ritmo`: Fácil [0.78, 0.84] (antes 0.82-0.88), Normal [0.84, 0.91] (antes 0.88-0.95); Difícil sin cambios.
Bot «jugador medio» (ritmo 0.9), 6 carreras por celda: Fácil 4/6 y 3/6 victorias (puesto medio 2.0 y 2.8) · Normal 1/6 y 2/6 (3.8 y 5.2) · Difícil 0/6 y 0/6 (7.0 y 9.5).

## Revisión QA (2026-11-29, tanda S1/S2/S8/O8/O9)
- `npm ci`, build y test en verde (exit 0, 0, 0). Fallo corregido en `tests/ai.mjs`: el rango de Normal era el de antes de S8 (0.88-0.95); ahora se lee de `DIFICULTADES.normal.ritmo`.
- Sin TDZ en `game.js`: todo lo que usa `start()` (llamado en línea 294) se declara antes, incl. `race` (234), `pres`/`presK`/`slowT` (253) y `charla` (import). `presentacion.js` cubre rivales vacíos y solo jugador; la tarjeta se oculta en el frame siguiente a la tecla (`pres = 0` + rama `else`).
- Bugs apuntados en "Bugs (QA)": QA-1 (`start()` no reinicia `avisoP`/`avisoT0`, baja) y QA-2 (aviso sin cola frente a lo prometido en S1, baja). Pendiente de captura, no de QA: el `conLOD` de O9 clona mallas con esqueleto y no lo cubre ningún test de Node.

## Revisión QA (2026-11-29, S6 logros)
- `npm ci`, build y test en verde (exit 0, 0, 0). Sin dependencias circulares: `data/logros.js` importa `perfil.js`, que solo importa `data/equipo.js`. Sin doble cobro al reabrir: el bloque de recompensa corre una vez (`shown` y `premiado`). `velMax` es m/s x 3.6, coherente con el HUD.
- Bugs apuntados en "Bugs (QA)": QA-3 (media, contrarreloj cobra logros en dólares pese a ser sin premio) y QA-4 (baja, logro con valor vacío en el perfil vuelve a cobrarse).
- Sin cambios de código por QA: ambos bugs son de comportamiento y van a `dev`.

## Revisión QA (2026-11-29, S3 D4C y S12 HUD parcial)
- `npm ci`, build y test en verde (exit 0, 0, 0). Sin división por cero (`L = track.length`) ni eventos `jefeAviso` duplicados (`standFx` drena la cola una vez y `game.js` retorna tras atenderlo). Clones y vida se reinician con la carrera; `txt` está definido en `hud.js`.
- Bug real medido con `node`: en la carga de bandera (c 5-7) y la recuperación (c 7-9) el jefe D4C queda fuera de pista (11.6 u del centro, mitad de ancho 7) y salta de vuelta en c=0 (QA-5, media).
- Apuntados en "Bugs (QA)": QA-5 (media), QA-6 (barra de vida de 3 segmentos frente a 4/6/8 PV), QA-7 (¡GOLPE! al tocar un clon sin daño) y QA-8 (clon congelado al terminar, sin verificar en navegador).

## Revisión QA (2026-11-29, S9 parcial y migración de partidas)
- `npm ci`, build y test en verde (exit 0, 0, 0). Migración de `sbrSave` correcta y opciones antiguas sin campos nuevos caen a valores por defecto (cubierto en `tests/options.mjs`).
- Bugs apuntados en "Bugs (QA)": QA-10 (QA-9 incompleto: `sbrCamp` no migra en `game.js`, media), QA-11 (`body.hud-grande` pisa `--hud-escala`, media), QA-12 (HUD táctil desplazado por el zoom, baja-media, sin verificar en navegador) y QA-13 (daltonico/escala no se aplican en el menú, baja).

## Revisión QA (2026-11-30, B1 parcial y QA-7)
- `npm ci`, build y test en verde (exit 0). Cambios de `retardo` (flag `susp`), `Musica.tick` (umbral 0), guardas de `_anillo` y evento `destello` revisados: sin regresiones en los tests.
- Bug nuevo: QA-19 (baja). El evento `destello` de QA-7 no tiene consumidor, así que al tocar un clon no hay feedback visual; apuntado en "Bugs (QA)".
- Sin cambios de código por QA: el fallo es de comportamiento y va a `dev`. Faltan los tests de B1 (hazards, `_anillo`, opciones) que siguen en la tarea B1.

## Revisión QA (2026-11-30, últimos 3 commits: S11, QA-2/16/17, QA-18/19)
- `npm ci`, build y test en verde (exit 0). Revisados S11 (`escalarDecor`: los grupos del decorado tienen el mismo `n` por objeto, así que el 60 % no deja troncos sin copa), `derivaViento`, `_anillo` con guarda y el evento `destello` con su letrero: sin regresiones.
- Faltaba la comprobación de `destello` que pedía QA-19 en `tests/jefes.mjs`; añadida (QA-19 sigue [x]). Sin bugs nuevos: no se añaden tareas a "Bugs (QA)".
- Abiertos sin cambios: QA-12 y QA-13 (baja-media/baja, pendientes de verificar en navegador).

## Revisión QA (2026-11-30, S13 e2e y S7 récords por modo)
- `npm ci`, build y test en verde (exit 0). `npm run e2e` en verde (OK, 8 FPS, sin errores de consola).
- Revisado S7: `registrarTiempoModo` no pierde entradas en `hud.js` (cada escritura relee `leerRecords()`); `actualizarRecords` conserva `mejorTiempoModo`.
- Bug nuevo: QA-20 (baja). En `exploracion` y `desafio` el «¡RÉCORD!» aparece siempre al terminar, porque esos modos no guardan récords; apuntado en "Bugs (QA)".

## Revisión QA (2026-11-30, T1 etiquetas, QA-20 y T2 superficies)
- `npm ci`, build y test en verde (exit 0). Nuevo `tests/ia-superficies.mjs` (en `npm test`): la IA termina las etapas 5 (barro/vados) y 6 (hielo) por camino y atajo en 98-130 s, sin atascarse; pelotón de 11 con IA: 10/11 terminan (el 11.º es el jugador parado en la simulación).
- Revisados T1 (`colocarEtiquetas` mapea índices bien), QA-20 y T2 (`terrenoEn` con orden camino > vado > agua > barro/hielo): sin bugs nuevos confirmados. Sin verificar en navegador: solape real de etiquetas (sprites de 256×48 px frente a los 90 px supuestos) y z-fighting de las manchas de hielo/barro con la pista (y = 0.03).
- Limpieza: quitada la función `dirT` sin uso en `tests/terrain.mjs`. "Bugs (QA)" sin entradas nuevas.

## Revisión QA (2026-11-30, T3 contratos diarios y T4 némesis parcial)
- `npm ci`, build, `npm test` y `npm run e2e` en verde. Guardado de `camp.nemesis` correcto (Campeonato lo copia al cargar y `toJSON` lo guarda; `save.get()` migra conservando el campo) y sin doble premio en `hud.js` (bloque protegido por `premiado`; contratos y logros se suman una sola vez sobre `a.perfil`).
- Bugs nuevos apuntados en "Bugs (QA)": QA-21 (venganza aplicada aunque el némesis no termine), QA-22 (desempate de `nemesisDe` distinto de lo documentado), QA-23 (cofre con $500 fijo), QA-24 (`perfil.contratos` sin validar en `leerPerfil`).
- Limpieza: quitada una aserción sin efecto (`&& false`) en `tests/nemesis.mjs`.

## Revisión QA (2026-11-30, T5 cuadra de caballos)
- `npm ci`, build y test en verde (exit 0). Movido el `import` de `caballos.js` al principio de `src/perfil.js` (limpieza).
- Balance por caballo (node, etapa 1, 6 carreras pareadas, jugador con mods del caballo): Árabe es el mejor; Mustang y Percherón son más lentos que el propio, también con mejoras al máximo. Appaloosa empata con el propio al máximo (su bonus de salto queda recortado por el tope).
- Bugs nuevos en "Bugs (QA)": QA-25 (suelo de resistencia rompe el tope ×1.35), QA-26 (Mustang dominado, balance), QA-27 (claves heredadas en `limpiaCuadra`), QA-28 (tope de salto recorta al Appaloosa).

## Revisión QA (2026-11-30, T6 duelo final y QA-25..28)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e: sin errores de consola). Revisados `src/race/duelo.js`, `game.js` y `audio.js` del T6, y los commits QA-25..28 (`perfil.js` usa `n.salto` correctamente; `Object.hasOwn` en cuadra).
- Bugs nuevos en "Bugs (QA)": QA-29 (duelo por distancia euclídea, sin progreso en pista) y QA-30 (música intensa/duelo activo sin limpiar si la carrera acaba sin meta).
- Limpieza: `Musica` inicializa `intenso = false` en el constructor (antes era implícito).

- (2026-11-30) T7: obstáculos por tipo y trozo de 150 u con frustum culling. Mallas (draw calls máx.): etapa 4: 2 → 60; etapa 7: 2 → 54 (con culling solo se dibujan los trozos visibles, ~6-10). Sin medición de FPS en navegador (pendiente con `?debug`).

## Revisión QA (2026-11-30, T7 obstáculos por trozos, T9 remapeo, T10 tope de bocadillos)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (exit 0; e2e sin errores de consola). Añadido caso en `tests/options.mjs`: con sprint remapeado, Shift queda libre y la nueva tecla da sprint.
- Bugs nuevos en "Bugs (QA)": QA-31 (media: R/E/salto pulsados en pausa se ejecutan al reanudar) y QA-32 (baja: sprint atascado si se remapea con la tecla pulsada); QA-33 (Escape en Opciones desde pausa reanuda la carrera).
- T10: el tope de bocadillos no filtra por cámara ni por distancia (QA-34) y no tiene tests; `sbrBajaAuto` no se revierte en la sesión (QA-35). T7 sin incidencias (72 mallas en el test, sin pérdida de obstáculos).

## Revisión QA (2026-11-30, S10 mapa grande y QA-31/32)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (exit 0; e2e sin errores de consola, 8 FPS). QA-31/32 revisados: pulsos limpios en pausa y keyup libera la tecla física, sin regresiones visibles.
- S10 (`src/ui/mapaGrande.js`, listener Tab/Esc en `game.js`): Esc/clic/Tab cierran bien y la campaña no pausa. Fallo real: P con el mapa abierto fuera de campaña reanuda la carrera y el audio debajo (QA-36, media).
- Bugs nuevos en "Bugs (QA)": QA-36 (P reanuda bajo el mapa), QA-37 (blur con mapa abierto: sin pausa visible, reanuda al cerrar), QA-38 (input activo bajo el mapa en campaña, diseño), QA-39 (sin acceso táctil al mapa), QA-40 (canvas sin DPR ni resize).

## Revisión QA (2026-11-30, T8 carrera de jefes)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (exit 0; e2e sin errores de consola). Sin cambios de código en esta revisión.
- Revisado: ORDEN de etapas con jefe (1, 2, 3, 6), encadenado en `sbrJefes` sin bucle de recarga, récord `jefes|dif|0` (clave correcta), recompensas por tramo (`pl.jefes`) y menú (sin rivales en este modo). Sandman no afecta: el jefe siempre está en su etapa.
- Fallo real: la meta cuenta como fin de tramo aunque el jefe no esté derrotado (QA-41, media): se puede completar la carrera de jefes sin combatir.

## Revisión QA (2026-11-30, QA-41, U5 parry, U4 Eliminatoria)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e sin errores de consola, 6 FPS). Sin cambios de código en esta revisión.
- Fallo real U4: los rivales eliminados siguen atacando, siendo objetivo y empujando a los vivos; el minimapa y la tabla de puestos los cuentan (QA-42 alta, QA-43 y QA-44 media, QA-45 baja). U5 parry: ventana de `bloqueoT` con un frame de desfase (QA-46 baja, por lectura).
- QA-41 revisado: sin regresiones; la meta de jefes exige jefe derrotado. Recompensas y récord de Eliminatoria correctos para el jugador eliminado (sin premio, texto ELIMINADO).

## Revisión QA (2026-11-30, U1 vestuario, QA-42..46 eliminados/parry)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e sin errores de consola, 7 FPS). Añadido caso en `tests/perfil.mjs`: perfil heredado sin `vestuario`, puesto sin compra descartado y compra de dorado con rango Campeón; `PERFIL_VACIO` no se muta.
- Revisado U1 (compra/poner inmutables, `limpiaVestuario`, claves heredadas con `Object.hasOwn`, `varianteDe` y menú/carrera/podio): sin fallos funcionales. Fallo leve de memoria: `disposeModel` omite materiales sin `map` (collar), y el podio libera geometrías compartidas (QA-47 baja, QA-48 baja de rendimiento).
- Tareas nuevas: QA-47 (fuga por materiales sin textura al cambiar de corredor), QA-48 (dispose de compartidos en el podio), QA-49 (`copia()` comparte `vestuario` con `PERFIL_VACIO`), QA-50 (lecturas duplicadas en menú y podio). Sin cambios en `src/`.

## Revisión QA (2026-11-30, U8 Establo 3D, U9 adelantamientos, QA-51/53)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e sin errores de consola, 21 FPS en headless por software). Sin cambios en `src/`; solo bugs nuevos en ROADMAP.
- Establo (Playwright, 6 aperturas y 3 clics de nombre): sin fuga de contextos WebGL (10 creados, 9 perdidos por `forceContextLoss`, 0 vivos en el diálogo) y sin errores de consola. Es un coste de rendimiento (QA-57), no una fuga.
- Render con `?debug` (contrarreloj, Johnny): etapa 1 = 151 draw calls / 67k tris; etapa 4 = 138 / 127k; etapa 7 = 131 / 126k. Texturas no medibles (el renderer no es accesible desde `window`).
- Nuevos bugs QA-55..58 (U9 adelantamientos y barra de rango; U8 renderer por compra y liberación). Sin fallo funcional grave.

## Revisión QA (2026-11-30, U3 desafío semanal, QA-59..61)
- `npm ci`, build y `npm test` en verde; `npm run e2e` en verde en modos campeonato, semanal, jefes y eliminatoria (sin errores de consola).
- Revisado U3 (`desafioSemanal`, semanas lunes-domingo, reglas, premio semanal sin doble cobro, `perfil.semanal`, `dobleSpin` sin acumulación en reintentos porque `start()` no recrea el corredor): correcto salvo lo siguiente.
- Fallos: QA-59 la regla Nocturna se revierte por el lerp de niebla en ~1 s; QA-60 la etapa semanal cambia según el corredor; QA-61 la tarjeta del menú no se refresca al cambiar de corredor.

## Revisión QA (2026-11-30, V3 personalidades IA, QA-65/66, simulación de carreras)
- `npm ci`, build, `npm test` (incluye `balance.mjs` y `ia-personalidad.mjs`) y `npm run e2e` en verde (e2e sin errores de consola, 6 FPS). Sin cambios en `src/`.
- Simulación de 42 carreras completas con IA (7 etapas × normal/difícil × 3) y 56 metricas de Pocoloco/Sandman: Pocoloco nunca se queda persiguiendo una parte (0 casos); las partes están en campo, no en agua; Sandman esprinta el 84 % del remate y solo deja de esprintar con stamina < 0.3 (diseño, no fallo).
- Fallo real: QA-68 (media). En la etapa 6, ~1 de cada 5 carreras deja a alguna IA clavada en `atajo` fuera de pista; la lógica de atasco no lo detecta. El cambio V3 (`1519223`) no toca la ruta, así que el fallo es previo.

## Revisión QA (2026-11-30, V2 pase de temporada, QA-71..74)
- `npm ci`, build, `npm test` y `npm run e2e` en verde (e2e sin errores de consola, 7 FPS). Contrarreloj no suma XP al pase (correcto); cambio de mes y `perfil.pase` no validado: correctos.
- Fallo real QA-71 (media): repetir un traje del pase (niveles 10/15/20) ya comprado da $0 y se pierde el premio. Balance QA-73: nivel 20 = 7500 XP/mes, probablemente inalcanzable (estimación).
- Quitado un `if` vacío en `tests/pase.mjs`; tareas nuevas QA-71..74 en "Bugs (QA)".

## Revisión QA (2026-11-30, V6 lluvia, V7 títulos, build/test/e2e)
- `npm ci`, build, `npm test` y `npm run e2e` (default y `E2E_MODO=exploracion`) en verde (e2e sin errores de consola, 5 y 8 FPS). Sin imports circulares (`perfil.js` no importa `titulos.js`); contrarreloj sin lluvia y `reiniciar` sin residuos relevantes.
- Fallo real QA-75 (media): la lluvia cae en Montañas Rocosas (`id 3`) y no en Llanuras (`id 4`); los ids de etapa son 1-based y el test de `tests/stages.mjs` lo ha dado por bueno. Verificado con capturas.
- Bugs QA-76..79 (selector de título sin «Sin título», títulos de pase caducados por mes, lluvia casi invisible, emisión por frame). Capturas en `/tmp/claude-0/-home-user-sbr-game/4490bee9-b76d-5355-a49d-12496fc9e717/scratchpad/`.

## Revisión QA (2026-11-30, O17-O21 bloques, QA-82..84, QA-87)
- `npm ci`, build y `npm test` x3 en verde (exit 0 en las tres pasadas). `npm run e2e` en verde en campeonato, jefes, semanal y eliminatoria (sin errores de consola ni 404; 7-8 FPS en headless por software, no representativo).
- Render `?debug` (contrarreloj, Johnny, W sostenido 6 s): etapa 1 ~150-160 draw calls / 53k tris en carrera (80-110 en resultados); etapa 4 ~140 / 42k; etapa 7 ~140 / 117k. Sin errores de consola en ninguna etapa. Repetición final x3 (Esc) sin crecimiento de recursos GL.
- Fuga nueva QA-87 (media): reiniciar etapa desde la pausa deja 2 buffers netos por reinicio en etapa 1 y 4 en etapas 4 y 7; texturas, programas y VAO estables. Método: hook de `createX/deleteX` en `WebGL2RenderingContext`, sin tocar `src/`. Al medir, teletransportar a la meta en etapa 4 activa el peligro «mandom» (rebobina a todos): hay que poner `race().hazards.hecho = true` antes; el primer fallo de medición se debió a eso, no al juego.

## Revisión QA (2026-11-30, QA-45, QA-34, QA-55)
- `npm ci`, build y `npm test` en verde (exit 0). Cambios revisados sin errores de sintaxis ni imports rotos; `topeVisibles` y el conteo de adelantamientos (sin doble cuenta) correctos.
- Bug nuevo QA-88 (media): tras una Eliminatoria, reiniciar desde la pausa deja a los rivales eliminados fuera de carrera (`eliminado` nunca se resetea en `start()`/`Race`). Tarea [dev] en "Bugs (QA)"; QA-45 queda parcialmente inoperante hasta arreglarlo.
- Sin tests nuevos: `topeVisibles` ya tiene caso en `tests/etiquetas.mjs`; el reinicio no es testable sin tocar `src/` (pendiente en QA-88).

## Revisión QA (2026-11-30, QA-52/89/90, QA-54/38/56)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Sin referencias a `santoT` que quedaran tras quitarlo; `propio` en materiales lo marcan `characters.js`, `standFx.js` y `standFiguras.js`, así que la liberación de QA-89 es coherente.
- Barra de rango (QA-56) correcta en subida normal (inicio = XP previa, restando `rec.xp` y `ct.premio.xp`; cofre incluido). Bug nuevo QA-91 (baja-media): al subir de rango la barra baja hacia atrás; tarea [dev] en "Bugs (QA)".
- Cambios sin commitear en `src/render/` (bloque.js, standFiguras.js) del Director: no incluidos ni revisados.

## Revisión QA (2026-11-30, QA-91 / QA-57/58/61)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). QA-91 (barra de rango) correcto en subida normal; QA-57/58 (un único renderer del Establo, bucle que se libera al desconectarse) sin fugas evidentes; QA-61 (`refrescaSemanal`) sin errores.
- Bugs nuevos por lectura de código, sin reproducir en navegador: QA-92 (media, XP de contratos puede cruzar rango sin «¡SUBES DE RANGO!» y la barra retrocede), QA-93 (baja, materiales del caballo sin `dispose`), QA-94 (baja, `<style>` del HUD acumulado por instancia).
- `src/ui/hud.js` tiene cambios sin commitear de otra sesión: no incluidos ni revisados por este QA.

## Revisión QA (2026-11-30, QA-92/93/94, V12-V15)
- `npm ci`, `npm run build`, `npm test` y `npm run e2e` en verde (exit 0). Revisado `race` en el handler de eventos (módulo `let`, asignado en `start()` antes de `fx.onEvento`) y `race.state`/`race.time` (existen): sin errores.
- QA-92/93/94 correctos por lectura (XP total en `subeRango` y barra, `dispose` de materiales del Establo, `<style id="hud-css">` único). Sin bugs nuevos. Caso añadido en `tests/perfil.mjs` (QA-95: rango que cruza solo por XP de contrato).
- Sin verificar visualmente: botón de pausa (top 178 px) junto a la tabla de posiciones (top 84 px, hasta 5 filas), margen de ~4 px; y la nueva posición de arcos y etiquetas en salida.

## Revisión QA (2026-11-30, QA-87 / QA-80 / QA-12)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). `scripts/fuga.mjs` (QA-87) depende de `__sbr.start` (solo con `?debug`, presente) y de `RACERS`, correcto; no se ejecuta en `npm test` ni se ha lanzado en navegador.
- QA-80 (`frameReplay` oculta jefe/partes/clones) correcto: el bucle normal vuelve a mostrarlos cada frame tras la repetición. QA-12 usa `calc(... / var(--hud-escala,1))` válido, pero solo compensa las posiciones verticales: nuevo bug QA-96 (baja) en "Bugs (QA)".
- Sin verificar en navegador: QA-12 a escalas 0.8 y 1.4 en modo táctil; no se lanzó `npm run e2e`.

- W6 (Dev): precarga de figuras de Stand (jugador y némesis) con un render previo en start(); sin medición de frame largo porque el navegador headless va por software (3-8 FPS) y no es representativo.

## Revisión QA (2026-11-30, QA-99/100: Álbum W4 y precarga W6)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Álbum: el hook de `frame()` no pisa el perfil (hud.js relee `leerPerfil()` al terminar) y `limpiaAlbum` cubre perfiles viejos sin `album`.
- Bugs nuevos: QA-99 (el Álbum paga $2000 en Contrarreloj, contra QA-3) y QA-100 (Spin inicial del Álbum en Contrarreloj). W6 `precalentarStands` correcto: figuras ocultas tras el render y error capturado.
- Sin verificar en navegador: precarga W6 (headless por software); menú «Álbum» solo comprobado por código.

## Revisión QA (2026-11-30, W8 Relevos por equipos y QA-99/100)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). `tests/bandos.mjs` tenía una aserción muerta (`&& false`) y un caso de empate que no empataba: ahora hay empate real (15/15/15) con desempate por mejor puesto.
- Fuego amigo: `enConoMejor` excluye compañeros y cubre melee, pull, swap, golpe de combate e IA; los proyectiles aún golpean a aliados (QA-101). Rivales sin bando son `null`, no `undefined`; el jugador sin bando (Magent/Norisuke) funciona.
- Pendiente: QA-102 a QA-104 en "Bugs (QA)" (equipo vacío, ringo/blackmore sin bando, rebufo de aliado). Sin verificar en navegador.

## Revisión QA (2026-11-30, W5 rampas y QA-101/102/103)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). QA-101 (fuego amigo, homing), QA-102 (bandos vacíos) y QA-103 (ringo/blackmore excluidos de Relevos) revisados en código: correctos.
- Bugs W5: QA-105 (estado de rampa/truco/giroVis no se resetea al reiniciar: Spin gratis o giro en la cuenta atrás), QA-106 (rampas sobre tronco/valla bajos en etapas 3 y 7), QA-107 (agua solo comprobada en el eje), QA-108 (sin feedback al despegar). Sin bug en meshes (geometría memoizada, se quitan al reiniciar) ni en rampas sobre meta/salida.
- Pendiente: QA-103 no tiene entrada en `DECISIONS.md` (lo pide su tarea). Sin verificar en navegador.

- J5 (Dev): equilibrio por rol con 8 carreras seeded (etapa 1): melee 3, distancia 3, apoyo 1, control 1, defensivo 0 (sin victorias, con 8 carreras no es concluyente). Pendiente QA-118: subir a 40 carreras en un script aparte (no en npm test, por tiempo).

## Revisión QA (2026-11-30, J5 icono de rol, QA-109/111–114/117)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Sin cambios de código: los commits de QA-109/111–114/117 revisados y correctos; sin `//` que tape código ni `rolEl` duplicado (guardado con `if (!this.rolEl)`), `limpiarFinal` no rompe resultados.
- Bugs nuevos: QA-119 (icono #h-rol solapa #h-st2 en escritorio y no tiene override táctil), QA-120 (regresión: `limpiar` ya no quita lentitudes ajenas), QA-121 (guarda preventiva en menú para `ROLES`).
- Sin verificar en navegador (solo código, build y tests). QA-118 sigue abierto; QA-110/115/116 siguen abiertos sin cambios.

## Revisión QA (2026-11-30, J7b fantasma, QA-110/115 reflejo y Forma raptor, J3b/QA-116 IA melee)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0). Sin `//` que tape código ni llaves desbalanceadas en la rama homing; `limpiarFinal` sí se llama al terminar, así que el rider no queda invisible tras resultados ni en repetición.
- Bugs nuevos: QA-122 (`vuelve` apunta a un eliminado en x=z=1e5), QA-123 (proyectil propio que rebota en su dueño), QA-124 (IA melee empuja contra muro o fuera de pista al perseguir; sin verificar en simulación).
- Sin cambios de código; QA-110/115/116 revisados en código, no verificados en navegador.

## Revisión QA (2026-11-30, M1a relieve, M1b física, M1c campo de distancias, QA-122/123/124)
- `npm ci`, `npm run build`, `npm test` y `npm run e2e` en verde (e2e: sin errores de consola, 5 FPS en swiftshader). Etapa 4 sin cambios jugables: `relieveFisico` no está puesto, `track.relieve`/`track.campo` quedan sin definir y `pend`/`suelo` valen 0 en etapas sin relieve.
- Medido: `crearRelieve` 1.45 s en la etapa 4 (casi todo `cerca`, O(celdas×puntos)); `crearCampoMeta` 72–88 ms. Dijkstra revisado: signo de la pendiente y Float64 correctos.
- Bugs: QA-125 (carga 1.45 s), QA-126 (acantilado no es muro), QA-127 (spec M1a/M1b sin implementar: lecho de ríos, barro en barrancos, puentes), QA-128 (dash atraviesa muros), QA-129 (`idx` sin usar). Sin verificar en navegador (relieve aún no se dibuja).

## Revisión QA (2026-11-30, QA-125..129 relieve/racer, M1e cruzaMeta, M2 IA por campo)
- `npm ci`, `npm run build`, `npm test` y `npm run e2e` en verde (e2e: sin errores de consola). Sin `stage.relieveFisico` en HEAD: `track.campo`/`track.relieve` quedan sin definir, `cruzaMeta` y la recolocación no se ejecutan en etapas normales. Ojo: el árbol de trabajo tiene `relieveFisico: true` en la etapa 4 sin commitear (WIP, no revisado aquí).
- Revisado: `cruzaMeta` correcto con su guarda (`track.campo ? … : …`); `//` sin código tapado en ai.js (los `/* */` van bien); QA-129 resuelto (`idx` eliminado, sin referencias).
- Bugs: QA-130 (`a.parado` recoloca a corredores terminados/eliminados; medido un salto tras la meta). Sin verificar en navegador.

- QA-118 (Dev): equilibrio por rol, 40 carreras seeded (node scripts/balance40.mjs), etapa 1: distancia 23 %, melee 28 %, defensivo 5 %, apoyo 30 %, control 15 % (límite spec: ni >35 % ni <5 %). Ajustes: stats de Pocoloco a la baja y de Magent/Hot Pants al alza, Armadura speedMult 0.3 (antes 0) y Curar con speedMult 1.2.
- 2026-12-01 M1i: draw calls medidos con ?debug: E3 174, E4 143-187, E5 105, E7 235 (software render); sin cambios.

## Revisión QA (2026-12-01, QA-135/136 terreno/obstáculos, M1i medición, M1j ALTOS)
- `npm ci`, `npm run build` y `npm test` en verde (test exit 0; build sin errores, solo aviso de chunk >500 kB ya conocido).
- Revisado: `terrain.js` usa `track.pointAt` con el mismo marco que relieve (OK); `obstacles.js` guarda `arbol` undefined (OK); `decor.js` oculta instancias dentro de manzanas con escala 0 (OK, `track.relieve` en scope). Sin bugs nuevos. Comentario obsoleto de `ciudadBloque.js` (alturas 32-80, «12 InstancedMesh») corregido a 40/72.
- Sin verificar en navegador (no se ejecutó e2e en esta pasada).

## Revisión QA (2026-12-01, R1a pasillo IA, R1b LOD rivales, R1c opacidad baliza)
- `npm run build` y `npm test` en verde (exit 0). Test `ia-abierta` pasa: dispersión lateral E4 67.1 u (≥ 15), sin paradas.
- Medido `aiInput` con 11 rivales (node, E4/E7): media 0.13–0.17 ms por frame, picos ~2 ms por las 9 llamadas `restante(…, true)` del `lat()`; aceptable, vigilar si crece el nº de rivales.
- Bugs: QA-13 (popping del impostor al cambiar de rango, sin histéresis). Sin verificar en navegador.

## Revisión QA (2026-12-01, QA-13 histéresis LOD, QA-134 puentes, W7 Arena de Stands)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0; solo el aviso de chunk >500 kB ya conocido). Tests de arena, relieve (puentes) e IA en OK.
- Revisado: arena (vida/asaltos/premio, racha, reinicio y HUD ocultado al terminar; `arenaEl` se crea una vez y el cambio de modo recarga la página, sin fugas). Puentes: `buildPuentes` en `game.js` L105, `enPuente` en `terrenoEn` y `relieve`; sin bugs. Melee sí se emite (`standSystem.js` L109).
- Bugs: QA-137 (arrastre de efectos entre asaltos de la arena, sin verificar) y QA-138 (comentario de QA-13 invertido, nit). Sin cambios de código.

## Revisión QA (2026-12-01, X1 letreros, X2 opacidad Stand, X5 fin de carrera)
- `npm ci`, `npm run build` y `npm test` en verde (test exit 0; solo el aviso de chunk >500 kB ya conocido). Test `letreros` pasa.
- Revisado: `avisoP`/`avisoT0` ya no existen; quedaba `avisoT` sin usar en game.js (eliminado). Reinicio: `cola.limpiar()` en `start()`, `fin`/`fin-carrera` se quitan en l. 408; sin errores de strict mode.
- Bugs: QA-139 (opacidad X2 no se reinicia al reactivar el Stand, baja, sin verificar en navegador). Sin más bugs nuevos.

## Revisión QA (2026-12-01, X9 música por etapa, X8 partes abiertas)
- `npm ci`, `npm run build` y `npm test` en verde (exit 0; solo el aviso de chunk >500 kB ya conocido). Tests `audio` y `partes-abiertas` en OK (21 partes en 7 etapas abiertas, deterministas, fuera de muro/agua y alcanzables).
- Revisado: `construirPartes` solo se llama desde `Race` (tras crear relieve y campo; no lo usan Stands/Hazards/Jefe en el constructor). Etapas cerradas siguen por la rama antigua. Sin errores de imports ni de variables.
- Bugs: QA-144 (media, música de X9 desplazada una etapa respecto a su nombre) y QA-145 (nit, entrada sobrante en `PATRONES`).

## Revisión QA (2026-12-01, X4b retroceso, X12 arco de salida, X13 avisos, X14 menú, QA-141/143, QA-144/145)
- `npm run build` y `npm test` en verde (exit 0; solo el aviso de chunk >500 kB ya conocido). Revisado `Musica`: 7 etapas ↔ 7 escalas/patrones (sin índices fuera de rango).
- Corregido: QA-141 había quitado la regla `#hud.arena #h-tabla`, pero `minimap.js` sí crea ese elemento, así que en la Arena la tabla volvía a verse; regla restaurada. Comentario de `Musica.iniciar` (ids 1..5 → 1..7).
- Bugs: QA-146 (media, X12: la línea de salida pintada va con el arco y queda ~14 u por delante de la parrilla) y QA-147 (nit, un frame de desplazamiento negativo en `retroceso`). Arena, X13 y X14 sin verificar en navegador.
- 2026-12-01 (Y1/Y2/Y4/Y4b, ejecución QA): `npm ci`, build y `npm test` en verde en 3 de 3 ejecuciones (exit 0 cada una); no se reprodujo el fallo flaky. Sin imports rotos ni variables sin definir en `racer.js`, `ai.js`, `standSystem.js`, `combate.js` ni `racers.js`.
- Bugs [dev] apuntados: QA-150 (media, los bonos de velocidad Y1 se apilan sin tope porque cada acierto añade un `speedMult` nuevo) y QA-151 (baja, tests con carreras sin semilla y umbrales de tiempo como posible origen del flaky). Sin cambios en `src/` ni en tests.
- Fuentes de aleatoriedad revisadas: `src/race/ai.js` (`Math.random`, ya con semilla en `balance`, `dificultad` e `ia-abierta`); el resto de tests de carrera sigue sin semilla. El pasillo de Y2 ya es determinista (hash del id).

## Revisión QA (2026-12-01, QA-150 tope de bonos, Y3 zonas de evento)
- `npm run build` y `npm test` en verde (exit 0; solo el aviso de chunk >500 kB ya conocido). Revisado `src/race/zonas.js`, `buildZonas`, evento `zona` en `game.js`/`standFx.js` y `new Race` sin `stage.zonas` (cubierto por `|| []`, sin errores).
- Coste por frame despreciable (solo recorre zonas y corredores; sin asignaciones en el bucle). Tope de `speedMult` a 1,35 correcto y el comentario ya no rompe el bloque.
- Bugs [dev]: QA-152 (baja, `zonasG` no se retira ni libera al reiniciar, a diferencia de `hz`) y QA-153 (nit, `tests/zonas.mjs` solo cubre la etapa 1).

## Revisión QA (2026-12-01, Y6 figuras translúcidas, Y8 maestría de Stand, Y9 polvo)
- `npm run build` en verde; `npm test` en verde en 2 de 3 ejecuciones (una caída intermitente en `tests/ai.mjs` etapa 7, QA-157). Corregido solo el doble import de `perfil.js` en `src/ui/menu.js`.
- Bug alta-media: `leerPerfil()` no conserva `maestria` (QA-154), así que la maestría de Stand no progresa; `usosUtiles` no se reinicia al reiniciar (QA-155) y Arena/Jefes otorgan maestría (QA-156, decisión).
- Y6 (figuras cerca de cámara) y Y9 (umbral 6 u en `dust.js`) revisados por lectura: sin errores obvios ni imports rotos.

## Revisión QA (2026-12-01, Y8b/Z1/Z2/Z7/Z9)
- `npm run build` en verde. `npm test` en verde en la última ejecución (tras Y2b cf2a2ea); antes falló por `ia-personalidad` (Sandman sin `remate`, arreglado por Y2b) y una caída intermitente de `tests/ai.mjs` etapa 7 (QA-157, sin reproducir en 3 ejecuciones).
- Revisado por lectura: `Zonas` se crea tras relieve y campo, y sin `stage.zonas` no hace nada (arena y etapas cerradas bien). Aviso de zona con `race.time > 3` presente en `game.js`. Bugs nuevos: QA-161 (`p.speed||p.v` cae a 40 y el umbral de invuln queda en 24 u en vez de 36), QA-162 (cambio de balance `carrera_a_pie` sin descripción en el commit heartbeat), QA-163 (coste de `buscaSitio` sin medir).
- No revisado en detalle: podio mayor, botón de pausa con `data-touch` y el uso de E en defensivos (sin hallazgos en la lectura rápida).

## Revisión QA (2026-12-01, QA-167/168, ReferenceError camp, Z7b, Z3)
- `npm run build` y `npm test` en verde (exit 0). `captura-stands` y `captura-pos` sin errores de página (solo 404 de `/favicon.ico`, QA-172). Nuevo `tests/hud-resultados.mjs` (stub de DOM): la pantalla de resultados del campeonato no lanza ReferenceError; verificado que falla si se reintroduce `camp` (mutación, revertida).
- Bugs [dev]: QA-170 (reabre QA-10: `sbrCamp` sin migración en `game.js` l. 69, media), QA-171 (Z3: estampida/tormenta/ventisca/carruaje usan el visual de rayos) y QA-172 (nit: falta favicon).
- Sin cambios en `src/`. Limitación: `hud-resultados` solo cubre el camino de resultados de campeonato, no los botones ni la pantalla de podio.

## Revisión QA (2026-12-01, QA-170/171/172, Z6, Z8b)
- `npm run build` y `npm test` en verde (exit 0). Capturas `captura-stands` en 844x390 y 390x844 sin errores de página; el 404 de favicon ya no aparece (QA-172 cerrado).
- Bugs nuevos [dev]: QA-173 (media: en vertical el aviso «E: tu Stand» tapa H, R, F y SPIN), QA-174 (baja: título de etapa solapa el cronómetro), QA-175 (baja: línea de FPS tapa ⤒ y »), QA-176 (nit: ✖ y etiqueta «E-Scary» en horizontal).
- Limitación: los tests de `cajasTactiles` solo comprueban solapes entre botones, no con el HUD; la revisión de HUD fue visual sobre capturas.

## Revisión QA (2026-12-01, AA1/AA4/AA5, Z5b)
- `npm run build` y `npm test` en verde (exit 0). `E2E_MODO=final,menu node scripts/e2e.mjs` OK: sin errores de consola ni de página, 4 FPS, menú con 33 botones probados.
- Revisado: tabla general (`vistaPrevia` no muta, `prev` = general previa porque `registrar()` ocurre al pulsar continuar), gran final ×1,5 y `nemesisDe(undefined)` sin error. Nuevo check en `tests/qa.mjs` para estas reglas.
- Bugs [dev]: QA-177 (baja-media: el objetivo en vertical no se revierte al girar a horizontal en `pintaObjetivo()`).

## Revisión QA (2026-12-01, N1a/N1b/N1c sin camino)
- `npm run build` y `npm test` en verde (exit 0; incluye `tests/sinCamino.mjs`). `E2E_MODO=campeonato,final,menu node scripts/e2e.mjs` OK: sin errores de consola ni de página. Captura de etapa 4 (`MODO=rapida ETAPA=3`) sin errores: eje recto, meta y HUD correctos.
- Revisado por código: `buildMesh` no crea cinta ni postes sin camino, `cruzaMeta`/`parrilla` 6×2, retos/atajos/rampas/hazards/jefes usan `pointAt` sobre el eje recto sin excepciones; `recolocar` cae al `track.pts` si no hay `seguro`. Sin bugs nuevos [dev].
- Limitación: `captura-pos.mjs` con `MODO=campeonato` ignora `ETAPA` (la campaña siempre empieza en la etapa 1); usar `MODO=rapida ETAPA=n` para una etapa concreta.

## Revisión QA (2026-12-01, N1d-N1h + N1c2 SIN CAMINO)
- `npm run build` y `npm test` en verde (exit 0, 156 comprobaciones OK). `E2E_MODO=campeonato,final,menu node scripts/e2e.mjs` OK: sin errores de consola ni de página, 33 botones de menú probados.
- Etapa 4 (`MODO=rapida ETAPA=3`): capturas de sprint, barranco con puentes, río con vado y mapa grande (Tab) sin errores de página; IA termina en las 7 etapas sin atascos (`tests/ia-abierta.mjs`, tiempos 100-149 s). `stage.obstaculos` ausente sigue sin romper nada (`buildBandas` usa `|| []`).
- Bugs nuevos [dev]: QA-178 (mapa grande sin fondo opaco, baja-media), QA-179 (bosque de la etapa 4 no visible en la captura de t=0.8, sin verificar).

## N1o assets sin camino (Director, 2026-12-01)
- Draw calls etapa 4 (`ETAPA=3 node scripts/captura-pos.mjs`): salida 314 → 205; junto al barranco 157 → 94 (los puentes eran ~24 mallas cada uno; ahora 1 malla para todos). Vados +1, banderas +1 por línea.

## Revisión QA (2026-12-01, AA1b ui-humo, N3f parrilla libre)
- `npm run build` y `npm test` en verde (exit 0; incluye `tests/ui-humo.mjs`, que pasa sin ReferenceError en menú, ayuda, opciones, campeón, letreros/podio/mapa).
- N3f revisado por código: la franja de salida solo aplica con `track.sinCamino` (no toca etapas con camino); añadido check en `tests/reparto.mjs` (ningún punto con |x| < 50 y z < salida + 60). Sin bugs nuevos; nota: la franja cubre 60 u por delante de la salida, la spec dice ~40 u (decisión aceptable, sin ticket).

## Revisión QA (2026-12-01, N3d río helado/barro, QA-165/166, AA10 repetición)
- `npm run build` y `npm test` en verde (exit 0; incluye `tests/bandas.mjs` con hielo, grieta y orilla de barro del río).
- Revisado por código: `game.js` (galope sincronizado, repetición ≥ 1 s con guardas de `grab` nulo), `terrain.js`/`track.js` (grietas y hielo sin errores obvios); sin bugs nuevos. Nota: el galope automático solo se aplica en dispositivos táctiles (intencionado).

## Revisión QA (2026-12-01, AA9 pestañas Establo, N4c/N4d huecos y carros, IA hueco fijo/desvío de muros)
- `npm run build` y `npm test` en verde; `E2E_MODO=menu,campeonato,eliminatoria node scripts/e2e.mjs` sin errores de consola. Captura ETAPA=6 (calle con carros aparcados y carruaje) correcta.
- Arreglado trivial: `src/race/obstacles.js` importaba dos veces de `bandas.js` (unificado en una línea). Sin variables sin usar en el código nuevo; sin bugs nuevos. Nota: e2e reporta 2 FPS (headless con swiftshader, no es regresión).

## MC1 — recuento inicial de coherencia (2026-12-01, Desarrollador)
Por etapa (r1 apoyo, r2 solapes, r3 agua continua, r4 puentes, r5 contexto): E1 r2=1 r5=43 · E2 r2=1 r5=39 · E3 r2=2 r3=1 r5=2 · E4 r2=3 r3=1 r5=2 · E5 r2=1 r3=2 r5=44 · E6 r3=1 r5=29 · E7 r2=2 r3=1 r5=1 (r1 y r4 = 0). Los umbrales de `tests/coherencia.mjs` solo bajan.

## Revisión QA (2026-12-01, JS1/JS2/JS3 jugabilidad simple)
- `npm run build` y `npm test` en verde (exit 0; incluye `tests/controles.mjs` con E/Q/F, migración G→F y `objetivoAuto`). Sin referencias huérfanas a `KeyG`, `mov3` ni `carga` en `src/`; `tq-g` (botón F) funciona, solo tiene nombre antiguo.
- Bug [dev] QA-180 (media): el apuntado automático nunca se aplica en `game.js` `frame()`: `standPulse`/`movPulse` se resetean antes de comprobarlos, así que E dispara recto. Tests no lo cubren (solo la función pura).
- Bugs [dev] QA-181 (texto de ayuda de distancia sigue diciendo «mantén E») y QA-182 (id `tq-g` del botón F). La IA (`race/ai.js`) sigue usando sus slots sin romperse (código revisado, sin cambios en ese archivo).
- e2e (`E2E_MODO=campeonato,eliminatoria,arena,jefes,menu`) NO terminó: en swiftshader fue muy lento (campeonato y eliminatoria arrancaron, sin resultado final tras ~2 min por modo) y el límite de 900 s lo corta. Pendiente de repetir por modo.

## Revisión QA (2026-12-01, JS4/JS5/JS6/JS9/JS10 + MC1/MC2a, QA-180 arreglado)
- `npm run build` y `npm test` en verde (exit 0, incl. `tests/coherencia.mjs`). e2e en verde por modo, uno cada vez (<300 s cada uno): campeonato, arena, eliminatoria, jefes y menu (33 botones); sin errores de consola.
- Código: botón ★ tiene id `tq-g` (correcto, pero nombre antiguo: QA-182 sigue abierto); táctil solo muestra 👊🛡⇆ en Arena. Huérfanos: `santoPulse` y el parámetro `onSanto`/`onReset` de `setupTouch` no se usan (nuevo QA-183); `KeyH` reservada sin uso.

## AA2 Equilibrio de roles (2026-12-01)
Antes (24 carreras E1+E4, semillas 1-12): distancia 11/24 (46 %). Ajuste: cooldown Tusk 8→13 y Ball Breaker 10→12; Diego resistencia 0.60→0.66. Después: distancia 8, defensivo 5, apoyo 7, melee 2, control 2; Sandman 2/24. `tests/balance-roles.mjs` (13 s) en `npm test`.
- 2026-12-01 (d8c7829 AA2, 5dc8a30 "AA7", 6222dab AA7 real: stageRun/standFx/hud): `npm run build` en verde; `npm test` en verde en HEAD limpio (170 OK, salida 0), en el árbol de trabajo MC6 sin commit rompía `tests/decor.mjs` (QA-184, ya resuelto en d25c45f). `balance-roles.mjs` y `racha.mjs` pasan; `npm run e2e` (campeonato) OK.
- Revisados `stageRun.js` (`rachas`, `maestros`, `registrar`), `standFx.js` (`maestro` como Set, `oros` por maestro en `extra` para `dispose`), `game.js` (`camp`/`rivals`/`modo` en ámbito) y `hud.js` (★): sin imports rotos ni variables sin uso. Nit: `hud.js` `nom` busca el corredor dos veces (sin efecto).
- Mensaje mal etiquetado: el commit 5dc8a30 "AA7" solo contiene MC6 (`terrenoBloque.js`) y la lógica AA7 está en 6222dab "MC5o". Sin tests nuevos (la racha tiene `tests/racha.mjs`; el aura requiere WebGL). Bug QA-184 resuelto por MC6 (d25c45f).

## Revisión QA (2026-12-01, MC9 obstáculos con contexto + MC10 charcas)
- `npm run build` y `npm test` en verde; `npm run e2e` (campeonato) en verde; `npm run e2e:todo` falló una vez; el fallo intermitente (`final` tras `jefes`, `window.__sbr` undefined) no se reproduce en solitario: QA-185.
- Código MC9/MC10: sin imports rotos ni variables sin usar (quitado el parámetro `rel2` sin uso de `cand` en `obstacles.js`); `charcas()` 0.45 ms, `generarObstaculos` 18 ms, `crearRelieve` ~470 ms (coste previo, no de MC10); sin solapes de obstáculos sólidos con charcas (solo cipreses dentro, a propósito).
- Bugs nuevos: QA-186 (comentario sobre hitos/asentamientos sin comprobación), QA-187 (lecho de charcas solo si la etapa tiene rios/puentes/obstáculos), QA-188 (nit de orden de cálculo en relieve).

## Revisión QA (2026-12-01, MC11 plazas + QA-185/QA-188)
- `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (exit 0, sin errores de consola; QA-185 no reaparece). Sin imports rotos ni variables sin usar en `plazas.js`, `plazasBloque.js`, `obstacles.js` (rama plazas), `game.js` ni `coherencia.mjs`.
- Árboles de plaza (r 1.3): a más de 60 u del borde de cualquier banda (no tapan calles ni huecos en E7), fuera de muros y sobre terreno plano; IA de E7 termina con 11 corredores en normal. QA-188 correcto: el radio máximo de charca es 1.305 × r, dentro del corte 1.35 × r.
- Sin bugs nuevos; pendientes sin cambios: QA-186 y QA-187 (MC10).

## Revisión QA (2026-12-01, MC12 valles de río en LOD lejano)
- `npm run build`, `npm test` y `npm run e2e` en verde (exit 0). `buildTerreno` etapa 5: ~230 ms (27 trozos), etapa 7: ~100 ms (18 trozos), en node; el coste extra de MC12 es despreciable. Sin imports rotos ni variables sin usar en `terrenoBloque.js`, `relieve.js` ni `charcas.js`.
- Grietas: el mínimo del LOD lejano aumenta el desfase con el borde cercano en la etapa 5 (157 muestras > 6 u frente a 29 antes; máx. 30.5 u): nuevo bug QA-189 (dev). Cenital e5 sin huecos visibles (no concluyente: desde arriba no se ven; falta captura a ras de suelo).
- Sin cambios en `src/` por QA (no hay arreglo trivial). QA-186/187 ya cerrados en 033d261.

## Revisión QA (2026-12-01, QA-142/148/160 + QA-189)
- `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (exit 0, sin errores de consola). QA-189 (b37df8b): cambio de condición en `terrenoBloque.js` verificado por lectura (desfase por nodo < 2.2 u); no re-medido.
- Minimapa (QA-142): todos los cálculos usan `S` (canvas, proyección, clamp, `clearRect`); sin tamaños fijos. Texto de parte (QA-148): ningún test lo espera; `mapaGrande.js` no depende de él.
- Podio (QA-160): dispose correcto (texturas de `textoTex` marcadas `cacheada`). Nuevo nit QA-190: la cara cacheada no tiene la marca. Sin cambios en `src/` por QA.

## Revisión QA (2026-12-01, MC11b + QA-191/192 + X5c)
- `npm run build` y `npm test` en verde (exit 0); `tests/ia-abierta.mjs` termina todas las etapas, E7 normal en 100 s con parada máx. 3.0 s (límite 3.5): las 2 casas de afueras no bloquean carriles. `npm run e2e` campeonato en verde en la 2.ª ejecución y en HEAD aislado; `e2e:todo` falló en las dos pasadas («el mapa (Tab) no se abre», «la repetición no se inicia») mientras otro agente corría `captura-pos.mjs` en la misma máquina: fallo de tiempos, no reproducido.
- Bug nuevo QA-193 (media, X5c): las tarjetas de premios quedan fuera de la ventana (y≈683-867 a 1280x720; y=491 a 844x390) y solapan los botones de resultados; antes de X5c el bloque cabía. Captura de resultados a 844x390 sin scroll horizontal (sw = cw = 844). Sin cambios en `src/` por QA.

## Revisión QA (2026-12-01, R7a + MC13)
- `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (exit 0, sin errores de consola). Sin imports rotos ni variables sin usar en `hud.js`, `touch.js`, `terrenoBloque.js` ni `track.js`.
- Bug QA-194 (media, regresión de R7a): en táctil se ocultan los círculos de habilidad y `touch.js` no tiene anillo de recarga; el jugador táctil no ve la recarga de Q/F/Stand. Sin cambios en `src/` por QA (requiere decidir el diseño).
- MC13 en cenital (E3 y E6): el agua se lee en su sitio y el torrente de E3 cruza la ladera sin cortes evidentes; el hielo de E6 tiene poco contraste sobre la nieve. Altura del agua a ras de suelo no concluyente desde la cenital.
- 2026-12-01 (db3fd3e N4a2, IA del barranco / separación de sólidos): `npm run build` y `npm test` en verde (salida 0); `npm run e2e` en verde (campeonato, 5 FPS, sin errores de consola). Sin imports rotos ni variables sin usar en lo nuevo.
- Carreras de comprobación con 4 semillas nuevas en E1-E7 (11 corredores, 400 s): todos terminan en ≤ 137 s, sin corredores atrapados ni lentos; ningún bug nuevo apuntado.
- Test nuevo `tests/puentes-salida.mjs` (en `npm test`): ningún sólido cierra la salida ni la entrada de puentes/vados (37 huecos, holgura mínima 7.1 u).

## Revisión QA (2026-12-01, BB6 + BB8)
- `npm run build`, `npm test` (178 OK), `npm run e2e` y `npm run e2e:todo` en verde (exit 0, sin errores de consola); `carga:` se imprime en e2e. Menú a 390×844: sin solapes ni scroll horizontal (sin sugerencia y con «¿Probamos Fácil?»). `leerPerfil` con JSON antiguo, nulo, corrupto o con `partidas` basura: carga bien.
- `guardarPerfil` del menú no pisa cambios: todo (racha, compras, sugerencia) va sobre la misma variable `perfil`. Sugerencia: una vez por carrera nueva (`sugN`) verificada.
- Bugs nuevos: QA-195 (media) «¿Listo para Normal?» es rama muerta en el menú; QA-196 (baja-media) veteranos sin `partidas` arrancan en Fácil. Nit: `hud.js` registra el modo `'rapida'`, que el menú no ofrece.

## Revisión QA (2026-12-01, BB7 + BB3)
- `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (exit 0, sin errores de consola; menú: 34 botones probados). Ambiente: sin nodos colgados (un solo juego de fuentes por página, osciladores de un solo uso, sin audio en resultados ni repetición; respeta silencio y volumen vía `sfx.master`).
- Bug QA-197 (media, BB3): a 390×844 el botón «¡A CORRER!» tapa «Campeonato» y «Contrarreloj» al cargar el menú, y tocarlos inicia la carrera. Sin cambios en `src/` por QA (requiere ajustar el layout).
- Bug QA-198 (nit, BB7): el ambiente crea sus fuentes de ruido también en menú y galería (a volumen 0). Pendiente de arreglo en `src/audio/ambiente.js`.

## BB4 Rendimiento móvil simulado (2026-12-01)
`node scripts/perf-movil.mjs 1,4,7 12` (390×844 táctil, CPU ×4, WebGL por software SwiftShader, eliminatoria 11 corredores, calidad alta). El contador de draw calls ahora suma todas las render() del frame (`?debug`, `window.__perf`).

| etapa | FPS medio | frame p95 (ms) | draw calls | triángulos |
|---|---|---|---|---|
| E1 | 2.7 | 447 | 158 | 149 k |
| E4 | 2.3 | 536 | 189 | 178 k |
| E7 | 2.8 | 455 | 231 | 155 k |

Todas las etapas medidas quedan por debajo de 320 draw calls (objetivo de AA6/Y5/X10b), así que no se toca `fusionar()`. Los FPS son de CPU+rasterizador por software y solo sirven para comparar antes/después; en un móvil real la GPU manda.

## Revisión QA (2026-12-01, CC1/CC2/CC3/CC8)
- `npm run build` y `npm test` en verde; `npm run e2e` y `npm run e2e:todo` (campeonato, rapida, eliminatoria, arena, jefes, final, menu) sin errores de consola ni pageerror.
- Capturas 1280×720 y 390×844: la píldora de objetivo solo aparece en campeonato y no pisa el aviso (píldora en y 54 px / 170–188 px, aviso desde 22 % / 27 % del alto). Rápida: «Meta: 948 m», 6 corredores, sin píldora.
- Bugs nuevos: QA-199 (contratos y logros pagan completo en Rápida) y QA-200 (Rápida cuenta en BB6 con 6 corredores, sube la tasa de podios).

## Revisión QA (2026-12-01, CC4/CC5/CC7/CC9)
- `npm run build`, `npm test`, `npm run e2e` y `npm run e2e:todo` en verde (sin errores de consola ni pageerror).
- Tutorial CC5 (perfil nuevo, 390×844): arranca en la primera carrera, pasa a W/Shift/E y, sin ninguna pulsación, salta a los 5 s por paso (termina a los 15 s, nunca se cuelga). Rivales a 0,7 y restaurados con `/0,7` (exacto salvo error de coma flotante de 1 ulp).
- Bugs: QA-201 (arreglado: medalla de rápida escalaba por 1500 en vez del largo real de la etapa) y QA-202 (tabla de resultados 451 px en 390 px de ancho).

## Revisión QA (2026-12-01, DD1/DD2/DD3/DD6)
- `npm run build` y `npm test` en verde. `npm run e2e:todo` no terminó (se quedó en Carrera rápida); se ejecutaron `E2E_MODO=reto,menu` (sin errores de consola, 35 botones del menú) y `npm run e2e` (campeonato) en sesiones anteriores.
- Bug arreglado: QA-203 (`leerPerfil()` nunca devolvía `retoDia`: racha, mejor marca y medalla no persistían y el premio se repetía en cada carrera); test en `tests/reto.mjs`. Revisado: rivales del reto casi iguales por corredor, reto sin dificultad sugerida, sin contratos ni logros.
- Bugs nuevos: QA-204 (carrera a medianoche cuenta para el día nuevo), QA-205 (garantías de la rápida sin cablear), QA-206 (menú 390×844 con solape inferior).

## Revisión QA (2026-12-01, DD4/DD5)
- `npm run build` y `npm test` en verde; `E2E_MODO=campeonato,rapida,arena npm run e2e` sin errores de consola ni pageerror. Etiquetas de Stand (`tests/etiquetasStand.mjs`) cubiertas: alcance 60 u, máx. 2, caducan a 1.5 s.
- DD4 (Playwright, 390×844 / 360×640 / 1280×720): `#h-res` NO cabe sin scroll con 4 premios y personaje nuevo (1178 / 1349 / 965 px). El clic en «Detalles ▸» y «+N premios ▸» no funciona (`prem.onclick` re-renderiza el bloque). Podio «¡Nuevo!» OK, contexto WebGL liberado con `forceContextLoss`.
- Bugs nuevos: QA-207 (clics en resultados), QA-208 (scroll en resultados), QA-209 (botones sticky a 360 px), QA-210 (`etqEventos` sin vaciar al empezar), QA-211 (etiqueta de Stand solapa con ¡PUM!).
