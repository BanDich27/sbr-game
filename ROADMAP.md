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
- [ ] [dev] Peligros de antagonistas: Catch the Rainbow (Etapa 3), Mandom (Etapa 4) → spec `stands.md` §Peligros (D4C ya no es peligro: es habilidad de Valentine)
- [ ] [dev] Audio procedural (WebAudio): galope, viento, sonido al activar Stand
- [ ] [dev] Guardado de progreso en localStorage
- [ ] [dev] Pulido visual: cielo dinámico, sombras, partículas de polvo
- [ ] [dev] Optimización y soporte móvil (controles táctiles)

## Aparcado (por directiva: nada de combates ni historia hasta nueva orden)
- Eventos entre etapas (diálogos, decisiones)
- Combates/encuentros con Stands

## Bugs (QA)
- [x] [dev] Fin de carrera: `Race.update` (src/race/race.js) termina cuando `racers[0]` llega, no cuando llega el primero. Con rivales el fin depende del orden del array. Usar "el jugador llega" o "el primero llega", según decida el Director, y documentarlo en DECISIONS.md.
- [x] [dev] Teclas atascadas: si la ventana pierde el foco (Alt+Tab) con W/Shift pulsados, `keys` (src/main.js) no se limpia y el caballo sigue acelerando. Limpiar `keys` en `blur` (y `visibilitychange`).
- [x] [dev] Limpieza en src/race: `Racer` no declara `sprinting` ni `offTrack` en el constructor (forma de objeto inconsistente) y `Track._tan` no se usa. Inicializar en constructor y eliminar el campo sobrante.
- [ ] [dev] Menú (src/ui/menu.js `pick`): cada clic crea un modelo nuevo con `buildRacer` y quita el anterior sin liberar geometrías ni texturas (dorsal, bandera). Hay fuga de memoria GPU al explorar corredores. Liberar el modelo previo (`geometry.dispose()` y texturas), sin tocar los materiales cacheados de `toonMat`.
- [ ] [dev] Robustez (src/main.js): el arranque usa `throw new Error('galeria'|'menu')` como control de flujo, lo que deja errores no capturados en consola en cada inicio. Sustituir por `if/else` o envolver el bloque. Y `sessionStorage.getItem`/`setItem` sin try/catch: en modo privado o con almacenamiento bloqueado puede lanzar.
- [ ] [dev] Rendimiento (src/render/characters.js): cada corredor tiene ~30 mallas con contorno (`addOutline`, malla duplicada) y geometrías no compartidas; con 11 corredores son ~660 llamadas de dibujo por frame. Compartir geometrías entre corredores o reducir contornos para móvil (ver tarea de optimización).
- [ ] [dev] Limpieza en src/render/characters.js: `horse()` clona la geometría de cada pata y reasigna `l.children[0].geometry` (depende de que el contorno sea el primer hijo); aplicar la traslación antes de crear la malla. `lazo` crea un `MeshToonMaterial` nuevo en vez de usar `toonMat`.
- [x] [dev] Tusk acto 4 (src/stands/standSystem.js, `activar` caso projectile): la spec (`stands.md` §Tusk) dice que persigue al líder, pero el código apunta al rival más cercano por delante (`rivalAhead(r, 1e9)`) y, si el que dispara es el líder, cae en `this.leader(r)` (2.º, por detrás) y el proyectil impacta al instante. Pasos: objetivo = líder (mayor `t`) si va por delante de `r`; si `r` es el líder, no dispara (`ok = false`, sin gastar cooldown). Añadir caso en `tests/stands.mjs`.
- [x] [dev] Entrada E mantenida (src/main.js, `input.stand = !!keys.KeyE`): es nivel, no flanco. Con E pulsada, el Stand se dispara en cuanto aparece un objetivo válido. Usar pulsación (keydown con `!e.repeat`) y consumirla al activar, o pasar a `input.stand` solo en el flanco.
- [ ] [dev] Guarda de invulnerabilidad en `StandSystem.add` (src/stands/standSystem.js): consulta `r.fx.invuln`, que solo se recalcula en `update`; un stun añadido tras una invulnerabilidad del mismo frame no se bloquea. Comprobar `r.st.efectos.some(e => e.tipo === 'invuln')`. Prioridad baja.
- [ ] [dev] Duplicación (src/race/racer.js): `carrera_a_pie` usa 0.6 fijo en `update`, mismo valor que `TECNICAS.carrera_a_pie.efecto.resistenciaMult` en `data/stands.js`. Leer el valor del dato. Prioridad baja.
- [ ] [dev] Código muerto tras el fix de Tusk (src/stands/standSystem.js): `leader(r)` (línea ~74) ya no se usa. Eliminarlo, o usarlo para el objetivo de Tusk acto 4 si se quiere unificar. Prioridad baja.
- [ ] [dev] Ciudad sin ventanas (src/render/decor.js, `TIPOS.ciudad`): la segunda capa con `ventana: true` solo desplaza `y` un 0,1 % y no genera ventanas visibles. Decidir: dibujar ventanas (p. ej. franjas emisivas) o quitar la capa duplicada. Prioridad baja.
