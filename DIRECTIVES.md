# DIRECTIVAS DEL JEFE (prioridad máxima)

El dueño del proyecto escribe aquí órdenes en cualquier momento (añadir, quitar, cambiar cosas).
La IA las lee ANTES que el ROADMAP, las ejecuta primero, las traduce a tareas en ROADMAP.md si son grandes,
y las mueve a la sección "Hechas" con fecha. Si una orden choca con el ROADMAP, gana la orden.

## Pendientes
- (2026-11-30) JUGABILIDAD: QUE LOS PODERES TENGAN SENTIDO. **PRIORIDAD PRINCIPAL** junto con la de parecido. Hoy casi todos los Stands lanzan proyectiles o atacan igual; no tiene sentido. Cada Stand debe jugarse según lo que hace en la serie, con un **rol claro**:
  - **Distancia** (proyectiles): Tusk (uñas giratorias; sube de Act con la carrera), Ball Breaker / esferas de Gyro.
  - **Cuerpo a cuerpo** (melee, corto alcance, hay que pegarse al rival): Scary Monsters (zarpazos, mordisco, transformarse en raptor = más velocidad y agilidad), Oh! Lonesome Me (desmontar/trocear al que está al lado, lazo para enganchar).
  - **Defensivo** (proteger, aguantar, recuperarse): 20th Century Boy (inmune pero inmóvil, bloquea golpes y los devuelve), Cream Starter (curar resistencia, sellar heridas, tapar la vista del rival como trampa).
  - **Apoyo / suerte**: Hey Ya! (no ataca nunca: ánimos, ver atajos y trampas, bonificaciones con suerte).
  - **Control / engaño**: D4C (cambiar de sitio con un rival, mandar un doble, esquivar pasando a otro mundo), Mandom (rebobinar 6 s), Catch the Rainbow (gotas quietas en el aire que cortan el paso).
  **Reglas:** ningún Stand de apoyo o defensa dispara; el melee necesita estar cerca y se nota (golpe, empuje, sonido, cámara); cada Stand tiene 2 habilidades + definitiva coherentes con su rol; la IA de los rivales usa cada Stand según su rol (el defensivo se protege cuando le atacan, el melee busca pegarse, el de distancia apunta de lejos); el HUD muestra el icono del rol. Spec en `docs/specs/roles-stands.md` (Director) y tests puros de los movesets. Equilibrar para que ningún rol sea siempre el mejor.
  → Traducida 2026-11-30 (Director): spec `docs/specs/roles-stands.md` (J0) y tareas J1-J6 de la Fase 14 del ROADMAP. Sigue pendiente hasta cerrar J1-J6.
- (2026-11-30) MAPA ABIERTO, NADA DE CAMINO FIJO, META GRANDE. **PRIORIDAD PRINCIPAL** junto con las anteriores. No quiero un camino por el que ir: el mapa es grande y **se va por donde se quiera**.
  - **Terreno libre** de salida a meta: el ancho jugable es amplio (cientos de metros), con **colinas, acantilados, barrancos, ríos con puentes, rocas, bosques** y zonas que dan ventaja o desventaja (cuesta arriba cansa más, el puente es más corto pero estrecho, el rodeo es llano). Elegir ruta debe importar: varias rutas válidas con su riesgo y su premio.
  - **Meta enorme** que ocupa todo el ancho al final (arco/pancarta muy grande, línea de meta de lado a lado), visible de lejos para orientarse. Hacia el final el terreno **puede estrecharse** (embudo: cañón, valle, entrada a ciudad) para que los rivales se junten y haya pique.
  - Orientación sin camino: la meta visible al fondo, flecha/brújula en el HUD, distancia a meta. La posición en carrera se calcula por distancia a la meta, no por avance en un camino.
  - Rivales IA que eligen rutas distintas (no todos en fila), rodean acantilados y usan puentes. Los obstáculos, atajos, objetos y eventos repartidos por todo el terreno, no en línea.
  - Que aguante el rendimiento (terreno por trozos, decorado instanciado, niebla bien puesta) y que se vea bien de lejos (directiva de revisión visual). El Director diseña esto en `docs/specs/mapa-abierto.md`, empieza por una etapa de prueba y luego lo pasa al resto.
  → Traducida 2026-11-30 (Director): spec `docs/specs/mapa-abierto.md` (M0), etapa de prueba = etapa 4; tareas M1a-M1e, M2 y M3 [opus]. Sigue pendiente hasta cerrar M3.
  _Avance (Director, 2026-12-01): meta de lado a lado con arco gigante y franja a cuadros (M1e2), caras de roca en acantilados/embudos (M1g); las 7 etapas ya son mapa abierto con relieve propio y embudo final (M3); Nueva York es una cuadrícula de manzanas con calles como rutas (M3c). Quedan las tareas [dev] de `docs/specs/mapa-abierto-2.md` (decorado por todo el mapa, puentes/ríos, rendimiento, embudos por decor)._
- (2026-11-30) LOS PERSONAJES Y LOS STANDS SIGUEN SIN PARECERSE. **PRIORIDAD PRINCIPAL**, por delante de todo. La directiva del estilo bloque se dio por hecha demasiado pronto: el estilo está bien, pero el parecido no. Los Stands sobre todo son figuras genéricas (robot gris, muñecos rosas) que no se reconocen.
  **Causa:** se están modelando de memoria, sin mirar referencias. A partir de ahora **se trabaja SIEMPRE con referencias delante**.
  **1. Referencias (AUTOMÁTICO, sin pedir nada al jefe).** Opus ejecuta `npm run referencias` (o `npm run referencias -- d4c tusk` para algunos): descarga de JoJo Wiki las imágenes de cada corredor, Stand y jefe a `referencias/<id>_N.png`. La carpeta está en `.gitignore`: NUNCA se sube ni se publica; solo sirve para mirarla. Solo se bajan las ilustraciones de ficha (Infobox) del manga de SBR; se descartan otras partes (JoJolion), viñetas sueltas, portadas e iconos. **Opus comprueba cada imagen antes de usarla**: si no es la versión de SBR o no muestra al personaje/Stand correcto, la borra y corrige `scripts/referencias.mjs`. Ojo: los colores del manga cambian entre ilustraciones; se elige una paleta y se anota en la ficha. Opus abre las imágenes (Read) antes de tocar cada modelo. Si falta alguna, ajusta el título en `TITULO` de `scripts/referencias.mjs` o busca en la web; nunca se para a preguntar.
  **2. Ficha por personaje y Stand** en `docs/specs/fichas-visuales.md`: lista concreta de rasgos que lo hacen reconocible (silueta, forma de cabeza, peinado, gorro, ropa pieza a pieza, colores en hex, accesorios, marcas, proporciones propias: un Stand pequeño es pequeño, uno gigante es gigante). La ficha se hace mirando la referencia, no de memoria.
  **3. Rehacer uno a uno, a fondo.** Una tarea `[opus]` por personaje y otra por Stand (Tusk Acts 1-4, Ball Breaker, D4C, Scary Monsters, 20th Century Boy, Oh! Lonesome Me, Hey Ya!, Cream Starter, Catch the Rainbow, Mandom y el resto que salgan). Se puede cambiar todo lo necesario: forma de la cabeza, cuerpo propio para un Stand, piezas nuevas, texturas dibujadas con patrones (cruces de D4C, estrellas de Tusk…). Sin límite de piezas en el jugador y la galería; el LOD de rivales lejanos mantiene silueta y colores (directiva de abajo).
  **4. Comprobación de parecido antes de cada commit:** captura cercana del modelo en `?galeria&id=…&cerca` / galería de Stands, puesta al lado de la referencia y repasando la ficha punto por punto. Si alguien que conozca la serie no lo reconocería al instante, NO está hecho y no se marca `[x]`.
  **Orden:** Stands (lo peor ahora mismo) y los 4 principales (Johnny, Gyro, Diego, Valentine), luego el resto. Esta directiva no se mueve a "Hechas" hasta que el jefe dé el visto bueno.
  _Avance (Director, 2026-11-30): P1 Stands, P2 los 4 principales y P3 resto + jefes rehechos con referencia y captura; P4 (segunda pasada de caras/detalles: Johnny, Wekapipo, Pocoloco, Tusk Act 3, pose de D4C) y P5 (grupa/cola del caballo) hechos. Pendiente del visto bueno del jefe._
- (2026-11-30) REVISIÓN VISUAL CONSTANTE DE TODO + FUERA EL ASPECTO "LOW POLY" DE LEJOS. Objetivo permanente: no se da por hecha nunca, se aplica en cada tanda.
  **1. Revisar y mejorar los visuales siempre.** En cada tanda el Director (Opus) saca capturas (`npm run captura`: galería, Stands y carrera, varias etapas y momentos) y busca lo que se ve mal o pobre: personajes, caballos, Stands, terreno, decorado, cielo, iluminación, efectos, HUD y menús. Corrige lo peor primero y crea tareas `[opus]` para lo que no le dé tiempo. Siempre en el estilo de juego tipo Roblox de la directiva anterior (formas simples, que se parezcan de verdad).
  **2. Nada de modelos "cutres" a distancia.** Cuando los corredores, caballos y objetos están lejos se ven deformados, con mallas reducidas o cajas de impostor que quedan feas. Hay que quitar ese aspecto: que de lejos se vean igual de bien que de cerca (mismas formas y colores, sin deformaciones ni saltos bruscos al cambiar de nivel de detalle). Si hace falta ahorrar rendimiento, que sea sin que se note: instancias, fusionar geometrías, menos animación lejos, sombras solo cerca o niveles de detalle que mantengan la silueta, el sombrero y los colores.
  **Criterio:** comparar capturas de cerca y de lejos antes de cada commit visual; los FPS no deben empeorar de forma notable. Decisiones en `DECISIONS.md`.

## Hechas
- (2026-11-30) ESTILO DE LOS MODELOS: FUERA PROPORCIONES REALISTAS, ESTILO JUEGO TIPO ROBLOX Y QUE SE PAREZCAN DE VERDAD. **PRIORIDAD PRINCIPAL AHORA**, por delante de todo (incluida la directiva de modelos CC0 de abajo, que se ajusta a esta).
  **Problema:** el estilo actual de los modelos es feísimo y los personajes no se parecen en nada a los originales. Las proporciones realistas no gustan nada.
  **Qué se quiere:**
  - Estilo de videojuego con **formas simples y proporciones de juego** (bloques/cápsulas limpias, cabeza algo más grande, extremidades sencillas), tipo **Roblox** o similar. Nada de anatomía realista ni del estilo "alto y estilizado Araki" de la directiva de fidelidad (queda anulado en lo que choque).
  - **Que se parezcan DE VERDAD** a cada personaje. El parecido sale de lo que más se reconoce: **gorros/sombreros, pelo, ropa y accesorios**. Eso es lo más importante y donde hay que poner el detalle y los colores fieles (gorro con estrellas de Johnny, sombrero GO!GO! y coleta de Gyro, casco con "D" de Diego, rizos y chorrera de Valentine, sombrero de vaquero de Mountain Tim, etc.).
  - El cuerpo base puede ser simple y común a todos; la identidad va en la cabeza (peinado + gorro), la ropa (colores, piezas, estampados) y los accesorios.
  - Si un modelo CC0 base tiene proporciones realistas, se cambia por uno estilo bloque/juego o se usa un cuerpo base simple por código; lo que importa es el resultado.
  **Cómo:** lo lleva el Director (Opus), tareas `[opus]`. Primero un cuerpo base estilo juego, luego personaje a personaje empezando por Johnny, Gyro, Diego y Valentine, después el resto y los caballos. Revisión visual obligatoria en `?galeria` comparando con la referencia antes de cada commit. Decisiones en `DECISIONS.md`.
  → Hecha 2026-11-30 (Director): Fase 10 R1-R5 — jinetes de bloques con identidad en gorros/pelo/ropa/accesorios (`bloque.js`), caballos de bloques con animación procedural y pelajes (`caballoBloque.js`), figuras humanoides de Stand e impostor en bloques, Nueva York por código (`ciudadBloque.js`); GLB realistas retirados. Remates en O13-O16. **Sigue vigente como objetivo de calidad**: todo modelo nuevo, en estilo bloque y reconocible por gorro, pelo, ropa y accesorios.
- (2026-11-29) MODELOS 3D CC0 EN VEZ DE GEOMETRÍA A MANO, Y LOS ASSETS LOS HACE OPUS. Prioridad MÁXIMA, por delante de todo lo demás. Los personajes, caballos y Stands hechos con primitivas por código se ven mal. Esta orden anula la regla "todo modelado por código" de la directiva de fidelidad visual.
  **1. Assets CC0 reales.** Se sustituyen los modelos procedurales de `src/render/characters.js` (jinetes, caballos) y de `render/standFx.js` (figuras de Stand) por modelos low-poly `.glb` con licencia CC0: por ejemplo Quaternius (personajes animados, animales, caballo), Kenney o Poly Pizza (filtrar solo CC0). Se cargan con `GLTFLoader` de `three/examples/jsm` (ya viene con three, no es dependencia nueva). Se guardan en `public/models/` y cada archivo se anota en `CREDITS.md` (autor, pack, URL, licencia).
  - Se aprovechan los esqueletos y animaciones que traigan (correr, galopar, idle) con `AnimationMixer`.
  - La identidad de cada personaje se consigue sobre la base común: recolorear materiales con su paleta y añadir accesorios propios (sombrero de Gyro, gorro de Johnny, casco de Diego, rizos de Valentine…) como piezas sencillas o modelos CC0 extra unidos al hueso de la cabeza/cintura.
  - Rendimiento: compartir geometrías y texturas entre corredores (clonar con `SkeletonUtils.clone`), comprimir o reducir modelos pesados, y mantener el LOD para rivales lejanos. Precargar todo en la pantalla de carga.
  - Si un modelo no carga, mantener un respaldo simple (cápsula) para que el juego nunca se rompa. Los tests no deben depender de descargar nada de internet.
  **2. Opus es el dueño de los assets.** Todo el trabajo de assets lo hace el Director (Opus), no el Desarrollador (Sonnet): buscar y elegir los modelos CC0, descargarlos, revisarlos, prepararlos (escala, orientación, recoloreado, accesorios, ajuste de animaciones), integrarlos en `src/render/` y registrarlos en `CREDITS.md`. El Director crea estas tareas con la etiqueta `[opus]` y las resuelve él mismo. Sonnet no toca los modelos ni sus materiales; solo programa la lógica de juego que los usa.
  **3. Revisión visual.** Antes de dar por buena una tarea de assets, Opus saca una captura de la galería `?galeria` y de una carrera (navegador headless) y comprueba que se ve bien. Si no, lo corrige antes del commit.
  **Prioridad:** caballo y jinete base primero (es lo que más se ve), luego los rasgos de cada personaje, luego las figuras de Stand. Decisiones en `DECISIONS.md`.
  → Hecha 2026-11-29 (Director): Fase 6 del ROADMAP. O1 caballo + jinete base Quaternius CC0 integrados (`src/render/modelos.js`, `public/models/`, CREDITS.md) y O3a raptor de Diego, revisados con capturas headless; pendientes como tareas [opus] O2 (rasgos por personaje), O4 (figuras de Stand), O5 (animación del jinete), O6 (bisontes/carruajes) y [dev] D1-D3 (carga, memoria, rendimiento). **La propiedad de los assets por Opus sigue vigente.**
- (2026-11-29) INSPIRACIÓN EN LOS JUEGOS DE ROBLOX DE STEEL BALL RUN: QUE SEA UNA BOMBA. Objetivo de calidad permanente para el Director al diseñar cada fase.
  **Qué tomar:** la sensación y las mecánicas que hacen adictivos los juegos de JoJo/SBR de Roblox. No se copian código, modelos, texturas, sonidos, UI ni nombres de esos juegos. Todo se hace nuevo, por código y con identidad propia. Las mecánicas y el género sí se pueden tomar como referencia.
  **Mecánicas de referencia a valorar e integrar:**
  - **Stands con varios movimientos asignados a teclas** (E, R, T, F…), cada uno con su cooldown visible en la barra de habilidades, en vez de una sola habilidad. Combos y un movimiento definitivo que se carga.
  - **Rotación de acero (Spin)** como recurso que se entrena y mejora: barra de "Spin" que sube con buenas acciones (galope rítmico, esquivas, aciertos) y potencia las habilidades. Los niveles de maestría se desbloquean (estilo Golden Spin).
  - **Progresión entre partidas:** dinero o puntos de la carrera para comprar o mejorar caballos (velocidad, resistencia, salto) y equipamiento. Desbloqueo de personajes y Stands. Rangos o niveles del jugador. Se guarda en localStorage.
  - **Partes del Cadáver Santo** como objetivo central del mundo abierto: aparecen en sitios del mapa, dan poderes y se pueden robar a los rivales al golpearlos.
  - **Combate rápido entre jinetes durante la carrera:** golpear, bloquear y esquivar con un "dash" a caballo. Es ligero y no es un juego de lucha. Amplía la orden de "nada de combates complejos": se permite combate ligero integrado en la carrera.
  - **Jefes o encuentros de Stand en el mundo:** Blackmore, Ringo y Sandman como enemigos con patrones, a lo Roblox.
  - **Sensación muy "juicy":** grandes letreros de Stand al activarlo, números de daño o impacto, efectos exagerados, ondas de choque, cámara dinámica, sonidos contundentes, menús llamativos con colores fuertes y animaciones al pasar el ratón.
  - **Modos extra:** contrarreloj, carrera libre por el mapa sin rivales (exploración), y en el futuro opcionalmente desafíos diarios generados por fecha (con semilla, sin servidor).
  **Prioridad:** el Director lo convierte en tareas por valor y diversión, empezando por lo que más cambia la sensación de juego (varios movimientos por Stand, barra de Spin, progresión y mejoras de caballo). Anota las decisiones en `DECISIONS.md`.
  → Hecha 2026-11-29 (Director): traducida a la Fase 5 del ROADMAP (H1-H14: movimientos E/Q/F + definitivo G, barra de Spin y maestría, perfil con dólares/XP/rangos, establo de mejoras, desbloqueos, juice de Stand, combate ligero golpe/bloqueo/dash, robo y poderes de partes, jefes Sandman/Blackmore/Ringo, modos Contrarreloj/Exploración, desafío diario). Specs: moveset.md, spin.md, progresion.md, combate.md, jefes.md. **Sigue vigente como objetivo de calidad permanente**: el Director la aplica al diseñar cada fase nueva.
- (2026-11-29) FIDELIDAD VISUAL: PERSONAJES Y STANDS PARECIDOS A LOS ORIGINALES + META GIGANTE. Prioridad alta, por delante de los bugs de baja prioridad.
  **1. Personajes muy parecidos a los del manga.** El estilo toon low-poly actual es demasiado genérico. Hay que subir mucho el parecido con el diseño original de cada uno: proporciones (altos y estilizados, estilo Araki), peinado y silueta exactos, ropa con sus piezas reales y colores fieles a las portadas a color, y rasgos de la cara (ojos, cejas, labios, marcas). Ejemplos de lo que debe reconocerse al instante:
  - Johnny: gorro de punto con estrellas y lazo, pelo rubio, ropa con estrellas.
  - Gyro: sombrero con rejilla y letras GO!GO!, coleta trenzada, dientes de oro con "GO!GO!ZE-ZE", esferas de acero en el cinturón.
  - Diego: casco de jockey con la "D", pelo rubio, mirada fría.
  - Valentine: rizos rubios largos, chorrera, abrigo azul con hombreras, banderín de EE. UU.
  - El resto también, cada uno con sus rasgos y accesorios clave.
  - Los caballos también deben ser fieles: Slow Dancer, Valkyrie, Silver Bullet, etc., con pelaje, manchas y crin correctos.
  - Se mantiene la regla del proyecto: todo modelado por código, sin copiar imágenes ni modelos oficiales. La galería `?galeria` sirve para comparar y revisar. Si hace falta, se sube el detalle (más polígonos y piezas) solo en el jugador y la galería, y se usa nivel de detalle (LOD) para los rivales lejanos, para no hundir el rendimiento.
  **2. Stands visibles como figuras parecidas a las originales.** Al activar la habilidad, el Stand debe aparecer como figura fantasmal (semitransparente, con brillo o aura de su color) junto al usuario, con una pose y animación propias, y muy parecido a su diseño original. Ejemplos:
  - Tusk: cada Act con su forma, de la pequeña criatura del Act 1 al humanoide del Act 4.
  - Scary Monsters: Diego se transforma en dinosaurio.
  - D4C: humanoide con orejas de conejo y patrón de cruces.
  - 20th Century Boy: armadura completa.
  - Hey Ya!: el pequeño animador.
  - Cream Starter, Oh! Lonesome Me y Ball Breaker con su aspecto reconocible.
  - Sustituye o mejora las figuras actuales de `render/standFx.js`. Las técnicas sin Stand (Wekapipo, Sandman, Norisuke) tienen su propio efecto visual.
  **3. Meta gigante.** La meta de cada etapa debe ser un monumento enorme, visible desde cualquier punto del mundo abierto, con silueta temática por etapa (gran arco con banderas de Steel Ball Run, torre, puerta de la ciudad en Nueva York…), una baliza de luz y una celebración (confeti, fuegos, público) al cruzarla. Se integra con la baliza y la brújula que ya existen.
  → Hecha 2026-11-29 (Director): partida en 16 tareas (Fase 4 del ROADMAP, G1-G14: cuerpo Araki + cara + detalle/LOD, rasgos por personaje, caballos fieles, Stands fantasmales con figuras por Stand y técnicas sin Stand, meta gigante por etapa y celebración), por delante del resto de la Fase 3 y de los bugs de baja prioridad. Specs: personajes-fieles.md, stands-figuras.md, meta-gigante.md. Decisiones en DECISIONS.md.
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
