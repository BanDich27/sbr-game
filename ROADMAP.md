# ROADMAP
Cada tarea lleva etiqueta de rol: `[dev]` Sonnet, `[opus]` Director, `[qa]` Haiku. Ver TEAM.md.
Prioridad (directiva 2026-11-29): carreras + personajes + Stands. Specs en `docs/specs/` (lee `arquitectura.md` primero).

- [x] [dev] Escena 3D base: suelo, jinete y caballo placeholder, cámara trasera, controles WASD
- [x] [opus] Arquitectura de módulos y datos del roster (10 corredores) y de los 10 Stands → `src/data/`, `docs/specs/arquitectura.md`
- [x] [dev] Núcleo de carrera Etapa 1 (San Diego): pista con curva, salida/meta, cuenta atrás, HUD (tiempo, posición, velocidad), resultados → spec `race-core.md` (sin resistencia aún)
- [x] [dev] Resistencia del caballo con sprint (Shift) y barra en HUD → spec `race-core.md` §Resistencia
- [ ] [dev] Estilo toon (`render/toon.js`) + factoría `buildRacer` con los 10 personajes identificables y galería `?galeria` → spec `toon-characters.md`
- [ ] [dev] Rivales IA: los 9 corredores restantes del roster compiten, colisiones y etiquetas de nombre → spec `rivals-ai.md`
- [ ] [dev] Menú principal y selección de personaje (10 corredores, muestra modelo girando, Stand/técnica y stats)
- [ ] [dev] Núcleo `standSystem` + tecla E + icono de cooldown en HUD + Tusk, Ball Breaker y Scary Monsters (jugador e IA) → spec `stands.md`
- [ ] [dev] Resto de habilidades: Oh! Lonesome Me, Cream Starter, Hey Ya!, 20th Century Boy y técnicas de Sandman/Wekapipo/Norisuke → spec `stands.md`
- [ ] [dev] Efectos visuales de Stand (`render/standFx.js`): figura del Stand, aura, pool de proyectiles, grito en pantalla → spec `stands.md` §Visual
- [ ] [opus] Spec de etapas (`data/stages.js`): 5 etapas costa a costa (San Diego, Desierto de Arizona, Montañas Rocosas, Llanuras, Nueva York) y clasificación general por puntos
- [ ] [dev] Sistema de etapas + clasificación general entre etapas
- [ ] [dev] Peligros de antagonistas: Catch the Rainbow (Etapa 3), Mandom (Etapa 4), D4C (final) → spec `stands.md` §Peligros
- [ ] [dev] Audio procedural (WebAudio): galope, viento, sonido al activar Stand
- [ ] [dev] Guardado de progreso en localStorage
- [ ] [dev] Pulido visual: cielo dinámico, sombras, partículas de polvo
- [ ] [dev] Optimización y soporte móvil (controles táctiles)

## Aparcado (por directiva: nada de combates ni historia hasta nueva orden)
- Eventos entre etapas (diálogos, decisiones)
- Combates/encuentros con Stands

## Bugs (QA)
- [ ] [dev] Fin de carrera: `Race.update` (src/race/race.js) termina cuando `racers[0]` llega, no cuando llega el primero. Con rivales el fin depende del orden del array. Usar "el jugador llega" o "el primero llega", según decida el Director, y documentarlo en DECISIONS.md.
- [ ] [dev] Teclas atascadas: si la ventana pierde el foco (Alt+Tab) con W/Shift pulsados, `keys` (src/main.js) no se limpia y el caballo sigue acelerando. Limpiar `keys` en `blur` (y `visibilitychange`).
- [ ] [dev] Limpieza en src/race: `Racer` no declara `sprinting` ni `offTrack` en el constructor (forma de objeto inconsistente) y `Track._tan` no se usa. Inicializar en constructor y eliminar el campo sobrante.
