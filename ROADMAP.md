# ROADMAP
Cada tarea lleva etiqueta de rol: `[dev]` Sonnet, `[opus]` Director, `[qa]` Haiku. Ver TEAM.md.
Prioridad (directiva 2026-11-29): carreras + personajes + Stands. Specs en `docs/specs/` (lee `arquitectura.md` primero).

- [x] [dev] Escena 3D base: suelo, jinete y caballo placeholder, cámara trasera, controles WASD
- [x] [opus] Arquitectura de módulos y datos del roster (10 corredores) y de los 10 Stands → `src/data/`, `docs/specs/arquitectura.md`
- [x] [dev] Núcleo de carrera Etapa 1 (San Diego): pista con curva, salida/meta, cuenta atrás, HUD (tiempo, posición, velocidad), resultados → spec `race-core.md` (sin resistencia aún)
- [x] [dev] Resistencia del caballo con sprint (Shift) y barra en HUD → spec `race-core.md` §Resistencia
- [x] [dev] Estilo toon (`render/toon.js`) + factoría `buildRacer` con los 11 personajes identificables (incl. Valentine: melena rizada, traje azul con hombreras, chorrera, banderín) y galería `?galeria` → spec `toon-characters.md`
- [x] [dev] Rivales IA: los 10 corredores restantes del roster (incl. Valentine) compiten, colisiones y etiquetas de nombre → spec `rivals-ai.md`
- [x] [dev] Menú principal y selección de personaje (11 corredores, Valentine jugable, muestra modelo girando, Stand/técnica y stats)
- [x] [dev] Núcleo `standSystem` + tecla E + icono de cooldown en HUD + Tusk, Ball Breaker y Scary Monsters (jugador e IA) → spec `stands.md`
- [x] [dev] Resto de habilidades: Oh! Lonesome Me, Cream Starter, Hey Ya!, 20th Century Boy, D4C (primitiva `swap`, Valentine jugador e IA) y técnicas de Sandman/Wekapipo/Norisuke → spec `stands.md`
- [x] [dev] Efectos visuales de Stand (`render/standFx.js`): figura del Stand, aura, pool de proyectiles, grito en pantalla → spec `stands.md` §Visual
- [x] [opus] Spec de etapas (`data/stages.js`): 5 etapas costa a costa (San Diego, Desierto de Arizona, Montañas Rocosas, Llanuras, Nueva York) y clasificación general por puntos → spec `stages.md`
- [x] [dev] Terreno por etapa: `Track`/`Racer` usan `stage.terreno` (fueraPista, gasto de resistencia) + test que simula las 5 etapas (60-200 s) → spec `stages.md`
- [x] [dev] Sistema de etapas: `race/stageRun.js` (Campeonato, puntos, GC con desempate por tiempo) + test Node + flujo etapa→GC→siguiente etapa→campeón → spec `stages.md`
- [x] [dev] Decoración procedural por etapa (`render/decor.js`, InstancedMesh: playa, desierto, montaña, llanura, ciudad) → spec `stages.md`
- [x] [dev] Peligros de antagonistas: Catch the Rainbow (Etapa 3), Mandom (Etapa 4) → spec `stands.md` §Peligros (D4C ya no es peligro: es habilidad de Valentine)
- [x] [dev] Audio procedural (WebAudio): galope, viento, sonido al activar Stand
- [x] [dev] Guardado de progreso en localStorage
- [x] [dev] Pulido visual: partículas de polvo (cielo dinámico y sombras descartados por rendimiento móvil)
- [x] [dev] Optimización y soporte móvil (controles táctiles)

## Fase 2: pulido de carreras (Director 2026-11-29, ordenado por valor)
- [x] [dev] Resultados justos: cuando el jugador llega y la carrera termina, los rivales sin llegar reciben un tiempo estimado (`time = race.time + (1 - r.t) * track.length / max(r.speed, 0.6 * r.maxSpeed(false))`) marcado como "≈" en la tabla, en vez de "—" y de `ganador + 30` en `Campeonato.calcular`. Orden de resultados por ese tiempo. Exportar `estimarTiempo` puro y testearlo en `tests/race.mjs`. Ver DECISIONS.md.
- [x] [dev] Dificultad Fácil/Normal/Difícil + rampa por etapa + IA de resistencia más lista → spec `dificultad.md`
- [x] [dev] Minimapa del trazado, tabla de posiciones en vivo con distancias y barra de progreso → spec `hud-minimapa.md`
- [x] [dev] Efectos con identidad propia por Stand (figuras, proyectiles y efectos distintos, `?galeria=stands`) → spec `stand-fx-v2.md`
- [x] [dev] Pantalla de campeón: podio 3D con top 3, confeti, resumen de GC, récords en localStorage, fanfarria → spec `campeon.md`
- [x] [dev] Pausa (Esc/P/botón táctil) y opciones: volumen/silencio, calidad gráfica, reducir destellos, HUD grande → spec `pausa-opciones.md`
- [x] [dev] Recuperación: si el jugador está fuera de pista >6 u del borde durante 3 s o va en sentido contrario (`cos(heading - tangente) < -0.3` durante 1.5 s) mostrar "¡Sentido contrario!" / "Pulsa R"; tecla R (y botón táctil) recoloca en el punto de pista más cercano mirando a la tangente con `speed = 0` y 1.5 s de penalización (stun). Test en `tests/race.mjs` de la función pura de recolocación.
- [x] [dev] Sensación de velocidad: FOV de cámara 70→80 según `speed / maxSpeed(true)` con suavizado, sacudida leve (±0.05) al esprintar, cámara más baja y cercana en sprint; respetar `reducirDestellos` si existe (sin sacudida).
- [x] [dev] Audio de carrera: pitidos de cuenta atrás (3 graves + 1 agudo en "¡YA!"), sonido al cruzar meta, aviso grave cuando la resistencia baja de 0.2 (una vez por bajada). Todo WebAudio en `audio.js`, silencioso sin contexto (test en `tests/audio.mjs`).
- [x] [dev] Confirmación en el menú: si existe guardado y se pulsa "¡A CORRER!", mostrar "Se borrará tu campeonato en curso (etapa N). ¿Continuar?" con botones Sí/No (sin `confirm()` nativo). Ver DECISIONS.md.
- [x] [dev] Rendimiento: `setPixelRatio(min(devicePixelRatio, 2))`, contador de FPS y draw calls con `?debug` (`renderer.info.render.calls`), ocultar contornos de rivales a >80 u de la cámara. Anotar medidas antes/después en DECISIONS.md.
- [x] [dev] Indicadores en curvas: flechas/chevrones (InstancedMesh) en el exterior de las curvas cerradas (cambio de tangente > 25° en 40 u) y postes de borde de pista cada 20 u para leer el trazado a alta velocidad. Test en `tests/decor.mjs` (nº de chevrones > 0 en etapas 3 y 5).

## Fase 3: Mundo abierto, habilidad, Stands con puntería y animación (directiva 2026-11-29, PRIORIDAD ALTA: antes que los bugs de baja prioridad)
Orden por dependencias y valor. Specs: `mundo-abierto.md` (A), `fisica-obstaculos.md` (B), `caballo-anim.md` (E), `stands-apuntado.md` (C/D).
- [ ] [dev] A1 Progreso por distancia restante a meta: `Track.acum`/`restante()` con búsqueda global, `r.t` derivado, `r.restante`, meta por radio + tests → `mundo-abierto.md` §A1
- [ ] [dev] B1 Inercia de giro y derrape (`giroEfectivo`, `dirMov`) + `tests/fisica.mjs` → `fisica-obstaculos.md` §B1
- [ ] [dev] E1 Caballo low-poly nuevo con rig (cuello, cabeza, orejas, crin y cola segmentadas, patas de 2 segmentos + casco), geometría compartida, medir draw calls → `caballo-anim.md` §E1
- [ ] [dev] A2 Terreno por zonas (`race/terrain.js`: camino/campo/agua, ríos en `stages.js`, `terreno.campo` sustituye `fueraPista`) + recuperación sin "Fuera de pista" (sentido contrario respecto a meta, atascado) → `mundo-abierto.md` §A2
- [ ] [dev] B2 Obstáculos deterministas (`race/obstacles.js` + rejilla, render InstancedMesh) y tropiezo al chocar a velocidad → `fisica-obstaculos.md` §B2
- [ ] [dev] E2 Ciclo de marcha paso/trote/galope (`render/anim.js` puro + `tests/anim.mjs`), bob, cabeceo, crin y cola con inercia → `caballo-anim.md` §E2
- [ ] [dev] B3 Salto con Espacio (y botón táctil): `r.y/vy`, coste de resistencia, ignora obstáculos bajos y ríos estrechos; IA salta con `error` por dificultad → `fisica-obstaculos.md` §B3
- [ ] [dev] A4 Orientación: baliza de luz y bandera en la meta, brújula HUD con distancia, minimapa con meta, ríos y posiciones libres → `mundo-abierto.md` §A4
- [ ] [dev] A6 IA navega a la meta (ruta camino/atajo, 3 sondas para evitar obstáculos, fallback al camino si se atasca) + test: la IA termina las 5 etapas sin atascarse → `mundo-abierto.md` §A6
- [ ] [dev] C1 Proyectiles reales en (x, z) hacia `r.aim`, fallo gasta cooldown, solo Tusk Act 4 persigue; `standFx` los dibuja en su posición → `stands-apuntado.md` §C1
- [ ] [dev] D1 Mira/retícula en HUD: roja con rival a tiro, rombo y distancia sobre el rival fijado → `stands-apuntado.md` §D1
- [ ] [dev] C2 Mantener E = guía de apuntado, soltar = disparo, carga opcional (alcance) → `stands-apuntado.md` §C2
- [ ] [dev] C3 Cono de apuntado para Oh! Lonesome Me y D4C (`enCono`), sin objetivo gasta cooldown → `stands-apuntado.md` §C3
- [ ] [dev] D2 Cámara en órbita con clic derecho (límites, vuelta suave, `contextmenu` bloqueado, pointer lock opcional), `r.aim` = cámara al orbitar → `stands-apuntado.md` §D2
- [ ] [dev] C4 Coste/riesgo por habilidad (resistencia, Scary Monsters gira peor, 20th Century Boy bloqueo con timing, Hey Ya! con pulso de timing) → `stands-apuntado.md` §C4
- [ ] [dev] C5 IA de Stands humana: retardo tras cooldown, solo con oportunidad, error de puntería σ por dificultad → `stands-apuntado.md` §C5
- [ ] [dev] C6 Lectura de ataques: estela y color por Stand, aviso de proyectil entrante, sonidos de disparo/impacto/fallo → `stands-apuntado.md` §C6
- [ ] [dev] E3 Jinete: estribos, riendas visibles hasta la boca, inclinación en sprint y giro, acompaña el bob → `caballo-anim.md` §E3
- [ ] [dev] A3 Límites del mundo (bbox + 250 u, clamp) y borde natural por etapa (mar/acantilados) → `mundo-abierto.md` §A3
- [ ] [dev] E4 Animaciones de estado: arranque, freno, salto, tropiezo, agotado, pose de Stand por personaje → `caballo-anim.md` §E4
- [ ] [dev] E5 Sandman: animación de carrera a pie con zancada larga → `caballo-anim.md` §E5
- [ ] [dev] B4 Fatiga por sprint continuo (test: dosificar gana a esprintar siempre) → `fisica-obstaculos.md` §B4
- [ ] [dev] F1 Pozos de agua/oasis (1-2 por etapa, fuera del camino): pasar a < 8 u/s recarga resistencia; en minimapa
- [ ] [dev] F2 Sensación de impacto: temblor de cámara al tropezar/recibir golpe, pausa de 80 ms al acertar un Stand, polvo/agua bajo los cascos, avisos "¡ADELANTAMIENTO!", "¡ESQUIVA!", "¡RÉCORD!" (respeta `reducirDestellos`)
- [ ] [dev] F3 Rebufo general (pegado < 8 u detrás de un rival en cono 20° → +8 % vel, líneas de viento) y roce sin chocar (obstáculo/rival a < 1.5 u) recarga 0.05 resistencia o 1 s de cooldown
- [ ] [dev] F4 Galope rítmico: pulsar Shift al compás de la pisada (ventana 0.15 s, señal visual y clic sutil) da impulso y ahorra resistencia; fallar cansa algo más. Opcional
- [ ] [dev] F5 Partes del Cadáver Santo: 3 por etapa en zonas arriesgadas/fuera de ruta, ventaja temporal (+resistencia/cooldown) y +2 puntos de GC cada una
- [ ] [dev] F6 Eventos dinámicos por etapa: tormenta de arena (desierto, visibilidad), estampida (llanuras, bisontes móviles), desprendimientos (montaña), carruajes (Nueva York); uno aleatorio por carrera
- [ ] [dev] F7 Rivalidad viva: bocadillos con frases cortas en español al adelantar/ser adelantado, némesis (Diego vs Johnny/Gyro), IA agresiva/defensiva según posición
- [ ] [dev] F8 Rejugabilidad: medallas bronce/plata/oro por etapa, fantasma del mejor tiempo (localStorage, muestreo 5 Hz), retos opcionales por etapa
- [ ] [dev] F9 Dificultad: ajustar `dificultad.js` con precisión (σ), agresividad y `error` de salto; revisar goma elástica con el mundo abierto
- [ ] [dev] F10 Playtest automático de equilibrio en tests (simular N carreras por dificultad): ningún personaje gana siempre, ninguna habilidad inútil; resultados en `docs/QA.md`

## Aparcado (por directiva: nada de combates ni historia hasta nueva orden)
- Eventos entre etapas (diálogos, decisiones)
- Combates/encuentros con Stands

## Bugs (QA)
- [x] [dev] Fin de carrera: `Race.update` (src/race/race.js) termina cuando `racers[0]` llega, no cuando llega el primero. Con rivales el fin depende del orden del array. Usar "el jugador llega" o "el primero llega", según decida el Director, y documentarlo en DECISIONS.md.
- [x] [dev] Teclas atascadas: si la ventana pierde el foco (Alt+Tab) con W/Shift pulsados, `keys` (src/main.js) no se limpia y el caballo sigue acelerando. Limpiar `keys` en `blur` (y `visibilitychange`).
- [x] [dev] Limpieza en src/race: `Racer` no declara `sprinting` ni `offTrack` en el constructor (forma de objeto inconsistente) y `Track._tan` no se usa. Inicializar en constructor y eliminar el campo sobrante.
- [x] [dev] Menú (src/ui/menu.js `pick`): cada clic crea un modelo nuevo con `buildRacer` y quita el anterior sin liberar geometrías ni texturas (dorsal, bandera). Hay fuga de memoria GPU al explorar corredores. Liberar el modelo previo (`geometry.dispose()` y texturas), sin tocar los materiales cacheados de `toonMat`.
- [x] [dev] Robustez (src/main.js): el arranque usa `throw new Error('galeria'|'menu')` como control de flujo, lo que deja errores no capturados en consola en cada inicio. Sustituir por `if/else` o envolver el bloque. Y `sessionStorage.getItem`/`setItem` sin try/catch: en modo privado o con almacenamiento bloqueado puede lanzar.
- [x] [dev] Rendimiento (src/render/characters.js): cada corredor tiene ~30 mallas con contorno (`addOutline`, malla duplicada) y geometrías no compartidas; con 11 corredores son ~660 llamadas de dibujo por frame. Compartir geometrías entre corredores o reducir contornos para móvil (ver tarea de optimización).
- [x] [dev] Limpieza en src/render/characters.js: `horse()` clona la geometría de cada pata y reasigna `l.children[0].geometry` (depende de que el contorno sea el primer hijo); aplicar la traslación antes de crear la malla. `lazo` crea un `MeshToonMaterial` nuevo en vez de usar `toonMat`.
- [x] [dev] Tusk acto 4 (src/stands/standSystem.js, `activar` caso projectile): la spec (`stands.md` §Tusk) dice que persigue al líder, pero el código apunta al rival más cercano por delante (`rivalAhead(r, 1e9)`) y, si el que dispara es el líder, cae en `this.leader(r)` (2.º, por detrás) y el proyectil impacta al instante. Pasos: objetivo = líder (mayor `t`) si va por delante de `r`; si `r` es el líder, no dispara (`ok = false`, sin gastar cooldown). Añadir caso en `tests/stands.mjs`.
- [x] [dev] Entrada E mantenida (src/main.js, `input.stand = !!keys.KeyE`): es nivel, no flanco. Con E pulsada, el Stand se dispara en cuanto aparece un objetivo válido. Usar pulsación (keydown con `!e.repeat`) y consumirla al activar, o pasar a `input.stand` solo en el flanco.
- [x] [dev] Guarda de invulnerabilidad en `StandSystem.add` (src/stands/standSystem.js): consulta `r.fx.invuln`, que solo se recalcula en `update`; un stun añadido tras una invulnerabilidad del mismo frame no se bloquea. Comprobar `r.st.efectos.some(e => e.tipo === 'invuln')`. Prioridad baja.
- [x] [dev] Duplicación (src/race/racer.js): `carrera_a_pie` usa 0.6 fijo en `update`, mismo valor que `TECNICAS.carrera_a_pie.efecto.resistenciaMult` en `data/stands.js`. Leer el valor del dato. Prioridad baja.
- [x] [dev] Código muerto tras el fix de Tusk (src/stands/standSystem.js): `leader(r)` (línea ~74) ya no se usa. Eliminarlo, o usarlo para el objetivo de Tusk acto 4 si se quiere unificar. Prioridad baja.
- [x] [dev] Ciudad sin ventanas (src/render/decor.js, `TIPOS.ciudad`): la segunda capa con `ventana: true` solo desplaza `y` un 0,1 % y no genera ventanas visibles. Decidir: dibujar ventanas (p. ej. franjas emisivas) o quitar la capa duplicada. Prioridad baja.
- [x] [dev] Fuga al reiniciar (src/main.js `start()` y src/render/standFx.js): "Repetir" crea un `StandFx` nuevo sin destruir el anterior. Sus mallas (figura, aura, proyectiles) quedan visibles y congeladas en la escena. Añadir `StandFx.dispose()` (quitar mallas de la escena, liberar materiales) y llamarlo en `start()` antes de crear el nuevo. Añadir comprobación en `tests/render.mjs`. Prioridad media.
- [x] [dev] Figura compartida (src/render/standFx.js `getFig`): la clave es forma+color, así que dos corredores con la misma forma y color comparten figura y `userData.racer` se sobrescribe. Usar clave por corredor (p. ej. `r` como Map). Prioridad baja.
- [x] [dev] Pool de proyectiles (src/render/standFx.js): `this.proj` tiene 12 mallas; si hay más proyectiles activos, los sobrantes no se dibujan. Ampliar el pool o crearlo bajo demanda. Prioridad baja.
- [x] [dev] Parámetro muerto (src/render/standFx.js): `modelOf` ya no se usa tras quitar la variable `m` (QA). Quitarlo del constructor y de la llamada en `src/main.js`, y el campo `this.fig` sin uso. Prioridad baja.
- [x] [dev] Defensa en fusión (src/render/characters.js `mergeStatic`): `mergeGeometries` puede devolver `null` (atributos distintos) y `new THREE.Mesh(null, mat)` rompería el render. Si es `null`, dejar las mallas sin fusionar. Prioridad baja.
- [x] [dev] Teclas atascadas (src/main.js): se limpia `keys` en `blur`, pero no en `visibilitychange` (pestaña oculta sin perder foco de ventana). Añadir el listener. Prioridad baja.
- [x] [dev] Sonido de Stand al reiniciar (src/game.js `start()` + src/audio.js `update`): `sfx.n` no se reinicia cuando `race.stands.nPlayer` vuelve a 0 en una nueva carrera, así que suena un `stand()` espurio al "Repetir"/siguiente etapa si el jugador usó un Stand antes. Fix: `sfx.n = 0` en `start()`. Prioridad baja.
- [x] [dev] Destello de Mandom (src/game.js, `flash`): el overlay se añade al final del `body` sin `z-index` y tiñe también el HUD durante el destello. Decidir si es intencionado; si no, colocarlo bajo el HUD. Prioridad baja.
- [x] [dev] Limpieza en src/audio.js: `this.noise = buf` no se usa. Eliminarlo. Prioridad baja.
- [x] [dev] Parrilla invertida (src/race/race.js, `Race` constructor): el jugador queda en la fila trasera (z=-20). Su distancia a `pts[0]` (>= 20) supera `ancho/2`, así que `Racer.update` lo marca `offTrack` y aplica `terreno.fueraPista` (0.45-0.75) hasta cruzar la salida. Pasos: no aplicar `offTrack` mientras `r.z < pts[0].z` (zona de parrilla), o extender la pista hacia atrás. Añadir comprobación en `tests/race.mjs`. Prioridad media.
- [x] [dev] Continuar (src/storage.js `save.get`): valida solo `s.player`, no `s.camp`. Si el guardado no tiene `camp`, `showMenu` (src/ui/menu.js, `saved.camp.etapaActual`) lanza en cada visita y el menú no carga. Pasos: exigir `s.camp` objeto y `getRacer(s.player)` válido, si no devolver null. Prioridad media.
- [x] [dev] "¡A CORRER!" (src/main.js): con un corredor elegido llama `save.clear()` y borra el campeonato guardado sin avisar. Decidir (Director): pedir confirmación o mostrar "se borrará tu progreso" cuando exista `save.get()`. Prioridad media.
- [x] [dev] Botón Continuar (src/ui/menu.js): reutiliza `b.id = 'go'`, duplicando el id del botón "¡A CORRER!" (el listener ya usa `.info #go`, pero el CSS `#menu #go` aplica a ambos). Cambiar a clase `.cont`. Prioridad baja.
- [x] [dev] Guardado con jugador inválido (src/storage.js `save.get`): solo se comprueba que `s.player` exista, no que `getRacer(s.player)` sea válido. Si el id no existe, "Continuar" reenvía a `sbrPlayer` inválido, `src/main.js` vuelve a mostrar el menú con el mismo guardado y el botón no sale del bucle hasta elegir otro corredor. Pasos: en `save.get` devolver null si `!getRacer(s.player)` (importar `getRacer` de `./data/racers.js`), y añadir comprobación en `tests/` con `localStorage` simulado. Prioridad baja.
- [x] [dev] Tiempo de rival que llega tras el jugador (src/race/race.js `Race.update`): en estado `resultados` `this.time` queda congelado, así que un rival estimado que cruza después recibe `r.time = this.time` (tiempo del jugador) en vez de su tiempo real. Reproducido en QA: rival estimado 133.5 s, pero queda registrado como 115.1 s, empatado con el ganador. Pasos: mantener un reloj que siga corriendo en `resultados` (p. ej. `this.clock`) solo para `r.time` de los que cruzan, o conservar el estimado si ya existe; el HUD sigue mostrando `race.time` congelado. Añadir comprobación en `tests/dificultad.mjs` (rival que cruza tras el jugador tiene tiempo > jugador). Prioridad media.
- [x] [dev] Reinicio de carrera (src/race/race.js `Race` constructor): no reinicia `r.estimado` ni `r.time`. Tras "Repetir", un corredor que acabó la carrera anterior arrastra `estimado=true`. Resetear ambos en el constructor. Prioridad baja.
- [ ] [dev] Rama muerta en `Campeonato.calcular` (src/race/stageRun.js): el penalti `ganador + 30` nunca se aplica porque `Hud` pasa `finished: r.finished || !!r.estimado`. Decidir si el penalti debe existir (p. ej. para rivales sin estimar) y documentarlo en DECISIONS.md. Prioridad baja.
- [x] [dev] Penalización de recuperación (src/game.js, tecla R): `race.stands.add(player, { tipo: 'invuln', restante: 1.5 })` da invulnerabilidad, no el stun de 1.5 s que pide el ROADMAP (Recuperación). Pasos: cambiar a `tipo: 'stun'` (el stun se ignora si hay invuln, así que el R con invuln activa no castiga; sin cambios en el reset). Prioridad media.
- [x] [dev] Cámara en sprint incompleta (src/game.js `frame`): la tarea "Sensación de velocidad" pide cámara más baja y cercana en sprint, pero solo hay FOV y sacudida (`back` no depende de `player.sprinting`). Pasos: en sprint, `back` con distancia ~7 y altura ~3.8 (lerp como ahora). Prioridad baja.
- [ ] [dev] Chevrones agrupados (src/render/decor.js `detectarCurvas`): se emite un chevrón por cada paso de 20 u en que el cambio de tangente supera 25° en una ventana de 40 u, así que una misma curva genera 2-3 chevrones solapados (16 en etapa 3, 22 en etapa 5). Pasos: emitir uno por curva (p. ej. saltar candidatos mientras el anterior siga dentro de la ventana, o quedarse con el de mayor ángulo). Ajustar `tests/decor.mjs` para que el nº de chevrones sea el de curvas. Prioridad baja.
- [ ] [dev] "Nuevo campeonato" en la pantalla de campeón (src/ui/hud.js rama final, src/ui/champion.js `onNuevo`): la rama final no borra `sbrPlayer` (a diferencia de la rama no final y de "Menú"), así que al recargar entra directo a carrera con el mismo corredor sin pasar por el menú. Decidir (Director): o repetir con el mismo corredor (documentarlo en DECISIONS.md) o volver al menú con `store.remove('sbrPlayer')` antes de `location.reload()`. Prioridad baja.
- [ ] [dev] Sonidos programados tras pausa (src/audio.js `evento('meta')` usa `setTimeout` sin cancelar): si se pausa o se pulsa "Reiniciar etapa" en el primer segundo de la fanfarria, los pitidos siguen sonando (con el AudioContext suspendido se encolan y suenan al reanudar). Pasos: guardar los ids de los timeouts y cancelarlos en `Sfx.suspender(true)`/`start()`. Prioridad baja.
- [ ] [dev] Color de proyectil perdido (src/render/standFx.js, `update`, pool de proyectiles): el bloque `const col = ...; if (...) { }` está vacío, así que la bola (`k.bola`) siempre usa `toonMat(0xc8ccd8)` y el color del Stand no se aplica. Pasos: asignar `k.bola.material = toonMat(col)` (exportado por `src/render/toon.js`, cacheado por color) o borrar el bloque vacío y documentar en DECISIONS.md que el proyectil no toma color del Stand. Prioridad baja.
- [ ] [dev] Dato muerto `visual.proyectil` (src/data/stands.js, p. ej. `'una'`, `'esfera_acero'`): nadie lo lee, y `KIND` (src/render/standFx.js) fija las variantes a mano. Pasos: usar `visual.proyectil` para elegir la variante en `KIND` o quitar el campo de los datos. Prioridad baja.
