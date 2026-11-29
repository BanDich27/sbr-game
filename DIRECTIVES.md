# DIRECTIVAS DEL JEFE (prioridad máxima)

El dueño del proyecto escribe aquí órdenes en cualquier momento (añadir, quitar, cambiar cosas).
La IA las lee ANTES que el ROADMAP, las ejecuta primero, las traduce a tareas en ROADMAP.md si son grandes,
y las mueve a la sección "Hechas" con fecha. Si una orden choca con el ROADMAP, gana la orden.

## Pendientes


## Hechas
- (2026-11-29) MODELOS, JUGABILIDAD CON HABILIDAD Y CARRERAS DE MUNDO ABIERTO. Prioridad alta: va antes que el resto del ROADMAP. El Director la parte en tareas `[dev]`/`[opus]` con spec en `docs/specs/`. Hay que tocar el núcleo (`Track`, `Racer`, `ai.js`, `standSystem`), así que necesita diseño previo.

  **1. Modelos y animaciones de personajes y caballos** (`src/render/characters.js`)
  - Caballo: hoy son cajas con 4 patas rígidas. Hay que hacer uno low-poly con más forma: pecho, grupa, cuello curvado, cabeza con hocico y orejas, crin y cola en varios segmentos, y patas con 2 segmentos (muslo + caña con rodilla/corvejón) y casco.
  - Galope de verdad: un ciclo de 4 tiempos con desfase entre patas, que cambie según la velocidad (paso, trote, galope). Que el cuerpo suba y baje y se incline, que la cabeza y el cuello cabeceen, y que la crin y la cola se muevan con inercia.
  - Jinete: piernas en los estribos, brazos que sujetan riendas visibles hasta la boca del caballo, torso que se inclina hacia delante al esprintar y hacia los lados al girar. Que acompañe el rebote del galope.
  - Animaciones de estado: al arrancar, al frenar, al saltar (ver punto 2), al tropezar o quedar aturdido, al estar agotado (el caballo baja la cabeza y va más lento) y al activar el Stand (pose propia de cada personaje).
  - Sandman (a pie) necesita su propia animación de carrera con zancada larga.
  - Se mantienen el estilo toon, las siluetas y los colores identificables (spec `toon-characters.md`). Las geometrías se comparten entre corredores para no empeorar el rendimiento (ver bug QA de las ~660 llamadas de dibujo).

  **2. Jugabilidad que pida habilidad**
  - Física del caballo con inercia: cuanto más rápido vas, peor giras. Derrapes o pérdida de velocidad en giros cerrados a toda velocidad.
  - Obstáculos en el terreno (rocas, cactus, árboles, vallas, troncos, ríos). Chocar a velocidad hace tropezar: aturdimiento corto y pérdida de velocidad.
  - Salto con Espacio para superar obstáculos bajos y zanjas. Gasta resistencia y exige calcular el momento.
  - Más profundidad en la resistencia: esprintar todo el rato no debe compensar, y el terreno (agua, arena, cuesta) cuenta.
  - La IA juega con las mismas reglas: esquiva obstáculos, salta y a veces se equivoca, según su dificultad.

  **3. Stands que no sean triviales**
  - Hoy, si no hay objetivo, no se gasta el cooldown, y los proyectiles siguen el progreso `t` y aciertan casi seguro. Eso tiene que cambiar.
  - Proyectiles reales en el mundo (x, z) que salen hacia donde mira el jinete. Hay que apuntar y pueden fallar. Si fallas, se gasta el cooldown igual. Mantener E muestra una guía de apuntado y al soltar se dispara. La carga es opcional y da más alcance o potencia. Tusk Act 4 puede ser el único que persigue al objetivo.
  - Oh! Lonesome Me y D4C solo funcionan sobre un rival dentro de un cono de apuntado y a cierta distancia.
  - Cada habilidad tiene un coste o riesgo. Por ejemplo: gastar resistencia al activarla; con Scary Monsters se gira peor; 20th Century Boy deja quieto y hay que usarlo justo cuando llega un proyectil (que ahora se ve venir); Hey Ya! premia algún tipo de timing en vez de ser solo azar.
  - Efectos visuales y de sonido claros para leer y esquivar los ataques: se enlaza con la tarea pendiente `render/standFx.js`.
  - La IA apunta con error humano y no usa la habilidad en cuanto sale del cooldown.

  **4. Carreras de mundo abierto**
  - Cada etapa tiene una salida y una meta, pero entre ambas hay terreno abierto. No hay que seguir un camino ni hay penalización general por salirse de la pista.
  - El trazado actual (`stage.puntos`) pasa a ser un camino de tierra opcional: más rápido y seguro, pero más largo. Hay atajos campo a través con terreno lento, obstáculos, ríos o pendientes. Elegir la ruta es parte de la habilidad.
  - Opcional: algún punto de control obligatorio o pozo de agua para recuperar resistencia, para que haya decisiones de ruta.
  - El progreso y la posición se calculan por la distancia que queda hasta la meta, no por el índice del trazado. El `StandSystem` y los tests usan `r.t` y `track.length`: se adaptan sin romper nada.
  - Orientación: baliza visible en la meta (columna de luz o bandera alta), brújula o flecha en el HUD con la distancia a la meta, y opcionalmente un minimapa.
  - Mundo con límites naturales (mar, acantilados, cañones) y terreno variado por etapa (se integra con la tarea de `render/decor.js`).
  - La IA navega hacia la meta eligiendo su ruta (unos van por el camino y otros atajan) y evita obstáculos.

  **5. Cámara y mira**
  - Mira o retícula en pantalla para apuntar los Stands y técnicas de proyectil. Se enlaza con el punto 3.
  - La mira indica si hay un rival en el cono de apuntado y a qué distancia: cambia de color cuando está a tiro y marca al rival fijado.
  - Clic derecho mantenido + mover el ratón: la cámara gira libremente alrededor del jinete (órbita horizontal y algo de inclinación vertical, con límites). Al soltar vuelve suavemente detrás del jinete.
  - Decidir y anotar en `DECISIONS.md` si se apunta hacia donde mira la cámara (más preciso, permite disparar a los lados) o hacia donde mira el caballo. Recomendado: hacia la cámara mientras se mantiene el clic derecho.
  - Que el clic derecho no abra el menú contextual del navegador (`contextmenu` → `preventDefault`). Opcional: bloquear el puntero (pointer lock) mientras se gira la cámara.

  **6. Diversión y sensación de juego** (el Director prioriza por valor y diversión)
  - Galope rítmico: pulsar la tecla de sprint al compás de la pisada del caballo (con una señal visual y sonora sutil) da un impulso extra y ahorra resistencia. Fallar el ritmo cansa más. Recompensa la habilidad sin ser obligatorio.
  - Rebufo: ir pegado detrás de un rival da velocidad extra y se ve con líneas de viento. Pasar rozando obstáculos o rivales sin chocar recarga un poco la resistencia o el cooldown del Stand. Así se premia el riesgo.
  - Partes del Cadáver Santo como coleccionables escondidos en el mundo abierto (en zonas arriesgadas o fuera de ruta). Dan una ventaja temporal o permanente durante la etapa y puntos extra en la general. Encajan con el lore y premian explorar. Es exploración, no historia, así que no choca con la directiva anterior.
  - Eventos dinámicos de etapa: tormenta de arena en el desierto, estampida de bisontes en las llanuras, desprendimientos en las montañas y tráfico de carruajes en Nueva York. Cambian la ruta óptima en cada partida.
  - Pozos de agua y oasis donde parar o pasar despacio recupera resistencia: decidir si merece la pena desviarse.
  - Rivalidad viva: los rivales cercanos te pican (bocadillos con frases cortas en español), algunos tienen némesis (Diego contra Johnny y Gyro) y la IA se vuelve agresiva o defensiva según la posición.
  - Sensación de velocidad e impactos: el campo de visión (FOV) aumenta con la velocidad, la cámara tiembla al tropezar o recibir un golpe, hay una pausa breve al acertar con un Stand, partículas de polvo y agua bajo los cascos, y avisos en pantalla ("¡ADELANTAMIENTO!", "¡ESQUIVA!", "¡RÉCORD!").
  - Rejugabilidad: medallas por etapa (bronce, plata y oro por tiempo y posición), fantasma con tu mejor tiempo guardado en localStorage, y retos opcionales por etapa (ganar sin usar el Stand, coger todas las partes del cadáver, etc.).
  - Dificultad seleccionable (Fácil, Normal, Difícil) que ajuste la precisión y agresividad de la IA y la goma elástica.
  - Equilibrio: playtest automático en los tests (simular carreras con IA de distinta dificultad). Ningún personaje debe ganar siempre y ninguna habilidad debe ser inútil. Los resultados se anotan en `docs/QA.md`.

  **Criterios generales:** el juego sigue jugable en cada commit y con los tests actualizados (la IA termina las 5 etapas y no se queda atascada en obstáculos). La UI sigue en español. Todo procedural, sin assets con copyright. Las decisiones de diseño se anotan en `DECISIONS.md`.
  → Hecha 2026-11-29 (Director): partida en 32 tareas [dev] (Fase 3 del ROADMAP: A mundo abierto, B física/obstáculos/salto, C Stands con puntería, D mira/cámara, E caballo y animaciones, F diversión), ordenadas por dependencias y antes que los bugs de baja prioridad. Specs: mundo-abierto.md, fisica-obstaculos.md, caballo-anim.md, stands-apuntado.md. Decisiones en DECISIONS.md.
- (2026-11-29) VALENTINE CORRE. Funny Valentine pasa a ser un corredor más del roster, jugable y rival de IA en todas las carreras (no solo antagonista de etapa). Su Stand D4C pasa a ser habilidad de corredor (tecla E / IA) en vez de peligro de etapa: actualiza `src/data/racers.js`, `src/data/stands.js`, los specs en `docs/specs/` y las tareas del ROADMAP en consecuencia, y anota la decisión en `DECISIONS.md`. Mantén su identidad visual (traje, peinado y colores propios) en estilo toon.
  → Hecha 2026-11-29 (Director): Valentine añadido a RACERS (11 corredores), D4C = habilidad activa `swap` en stands.js; specs stands/toon/rivals/race-core/arquitectura actualizados; peligro D4C eliminado del ROADMAP; decisión en DECISIONS.md.
- (2026-11-29) CARRERAS Y PERSONAJES. Prioridad alta, antes que el resto del ROADMAP:
  1. Carreras de Steel Ball Run jugables, etapa a etapa, con competidores de la carrera original (mínimo: Johnny Joestar, Gyro Zeppeli, Diego Brando, Mountain Tim, Sandman, Hot Pants, Wekapipo, Magent Magent, Pocoloco, Norisuke Higashikata/Benjamin Bunny; el Director puede ajustar la lista y añadir más).
  2. Los 10 Stands más importantes de la saga SBR como habilidades/mecánicas, con identidad propia. Propuesta inicial (el Director decide la lista final): Tusk (Acts 1-4), Ball Breaker, D4C, Scary Monsters, Mandom, Hey Ya!, Cream Starter, Oh! Lonesome Me, Catch the Rainbow, 20th Century Boy.
  3. Cada personaje y Stand debe ser identificable de un vistazo, pero SIN buscar realismo: estilo low-poly estilizado/cel-shading con contorno grueso, siluetas y paleta de colores distintivas, accesorios icónicos (p. ej. sombrero y esferas de Gyro, uniforme y látigo de Diego), y poses/efectos visuales propios por Stand. Todo procedural o CC0, sin assets oficiales.
  4. Por ahora solo esto: carreras + personajes + Stands. Nada de combates complejos ni historia hasta nueva orden.
  → Hecha 2026-11-29 (Director): traducida a tareas en ROADMAP, roster y Stands en src/data/, specs en docs/specs/. Lista final de Stands en docs/specs/stands.md.
