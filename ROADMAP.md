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
- [ ] [dev] Resultados justos: cuando el jugador llega y la carrera termina, los rivales sin llegar reciben un tiempo estimado (`time = race.time + (1 - r.t) * track.length / max(r.speed, 0.6 * r.maxSpeed(false))`) marcado como "≈" en la tabla, en vez de "—" y de `ganador + 30` en `Campeonato.calcular`. Orden de resultados por ese tiempo. Exportar `estimarTiempo` puro y testearlo en `tests/race.mjs`. Ver DECISIONS.md.
- [ ] [dev] Dificultad Fácil/Normal/Difícil + rampa por etapa + IA de resistencia más lista → spec `dificultad.md`
- [ ] [dev] Minimapa del trazado, tabla de posiciones en vivo con distancias y barra de progreso → spec `hud-minimapa.md`
- [ ] [dev] Efectos con identidad propia por Stand (figuras, proyectiles y efectos distintos, `?galeria=stands`) → spec `stand-fx-v2.md`
- [ ] [dev] Pantalla de campeón: podio 3D con top 3, confeti, resumen de GC, récords en localStorage, fanfarria → spec `campeon.md`
- [ ] [dev] Pausa (Esc/P/botón táctil) y opciones: volumen/silencio, calidad gráfica, reducir destellos, HUD grande → spec `pausa-opciones.md`
- [ ] [dev] Recuperación: si el jugador está fuera de pista >6 u del borde durante 3 s o va en sentido contrario (`cos(heading - tangente) < -0.3` durante 1.5 s) mostrar "¡Sentido contrario!" / "Pulsa R"; tecla R (y botón táctil) recoloca en el punto de pista más cercano mirando a la tangente con `speed = 0` y 1.5 s de penalización (stun). Test en `tests/race.mjs` de la función pura de recolocación.
- [ ] [dev] Sensación de velocidad: FOV de cámara 70→80 según `speed / maxSpeed(true)` con suavizado, sacudida leve (±0.05) al esprintar, cámara más baja y cercana en sprint; respetar `reducirDestellos` si existe (sin sacudida).
- [ ] [dev] Audio de carrera: pitidos de cuenta atrás (3 graves + 1 agudo en "¡YA!"), sonido al cruzar meta, aviso grave cuando la resistencia baja de 0.2 (una vez por bajada). Todo WebAudio en `audio.js`, silencioso sin contexto (test en `tests/audio.mjs`).
- [ ] [dev] Confirmación en el menú: si existe guardado y se pulsa "¡A CORRER!", mostrar "Se borrará tu campeonato en curso (etapa N). ¿Continuar?" con botones Sí/No (sin `confirm()` nativo). Ver DECISIONS.md.
- [ ] [dev] Rendimiento: `setPixelRatio(min(devicePixelRatio, 2))`, contador de FPS y draw calls con `?debug` (`renderer.info.render.calls`), ocultar contornos de rivales a >80 u de la cámara. Anotar medidas antes/después en DECISIONS.md.
- [ ] [dev] Indicadores en curvas: flechas/chevrones (InstancedMesh) en el exterior de las curvas cerradas (cambio de tangente > 25° en 40 u) y postes de borde de pista cada 20 u para leer el trazado a alta velocidad. Test en `tests/decor.mjs` (nº de chevrones > 0 en etapas 3 y 5).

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
