# Registro de decisiones (la IA añade entradas aquí)

- 2026-11-29: Stack Three.js + Vite, despliegue en GitHub Pages. Motivo: ligero, sin servidor, ideal para ejecuciones autónomas en la nube.
- 2026-11-29: Aventura por etapas en 3D low-poly con assets procedurales para evitar problemas de copyright.
- 2026-11-29 (Director): Lista final de 10 Stands = la propuesta del jefe. 7 son habilidades de corredores; D4C, Mandom y Catch the Rainbow son peligros de etapa porque Valentine, Ringo y Blackmore no corren. Motivo: respetar el roster pedido sin combates.
- 2026-11-29 (Director): Sandman, Wekapipo y Norisuke no tienen Stand del Top 10 → técnicas propias (Carrera a pie, Wrecking Ball, Rebufo). Valentine no se añade como corredor.
- 2026-11-29 (Director): Jugador y rivales comparten la clase `Racer`; la entrada viene de teclado o de la IA. Datos en `src/data/` sin Three.js para poder testearlos en Node.
- 2026-11-29 (Director): Rivales del ROADMAP antiguo (Johnny, Gyro, Diego, Valentine) sustituidos por el roster de 10 de la directiva.
- (2026-11-29) Etapa 1: escala x1.5 del trazado (~2200 u) y velocidad base 14+8*vel para que la carrera dure ~2 min. Jugador provisional = Johnny hasta el menú.
- (2026-11-29) Fin de carrera: termina cuando llega el primero (race.some(finished)).
- 2026-11-29 (Director): Directiva "Valentine corre": Funny Valentine es el 11º corredor (dorsal P-1, stats equilibradas 0.75) jugable y rival IA en todas las etapas. D4C pasa de peligro de etapa a habilidad activa (tecla E/IA) con primitiva nueva `swap`: intercambia posición con el rival de delante a ≤30 u, invuln 1 s, stun rival 0.5 s, cooldown 16 s. Motivo: identidad de D4C (saltar entre mundos paralelos) sin combate. Se elimina el peligro D4C de la etapa final; quedan 2 peligros (Mandom, Catch the Rainbow). Sustituye a la decisión anterior "Valentine no se añade como corredor".
- 2026-11-29 (Director): Etapas: 5 etapas en `src/data/stages.js` con `terreno` y `decor`; GC por puntos 10-8-6-5-4-3-2-1 (9º-11º: 0), desempate por tiempo total. Spec `docs/specs/stages.md`.

## 2026-11-29 · Pulido y guardado (Dev)
- Pulido visual: solo polvo (Points). Cielo dinámico y sombras en tiempo real descartados: coste en móvil sin aportar jugabilidad.
- '¡A CORRER!' sobrescribe el campeonato guardado sin aviso (opción más simple). El Director puede pedir confirmación.
- Parrilla: el jugador sale en la fila trasera (z=0, rivales por delante) para que la salida esté dentro de la pista.

## 2026-11-29 · Director: Fase 2 (pulido de carreras)
- ROADMAP repuesto con 12 tareas [dev] dentro de la directiva vigente (carreras + personajes + Stands). Orden por valor: justicia del resultado/GC > dificultad > legibilidad (minimapa/tabla) > identidad de Stands > recompensa (campeón) > calidad de vida (pausa/opciones, recuperación) > sensación (cámara, audio) > rendimiento.
- Fin de carrera: se mantiene "termina al llegar el jugador" (no hacer esperar), pero los rivales sin llegar reciben tiempo estimado por distancia restante y velocidad, en vez de `ganador + 30` fijo, que igualaba a todos en la GC y hacía inútil el desempate por tiempo.
- Dificultad: 3 niveles en datos (`src/data/dificultad.js`) con rampa por etapa; Normal reproduce el comportamiento actual para no romper tests. Se guarda en el campeonato.
- "¡A CORRER!" con guardado existente: se pedirá confirmación con diálogo propio (sustituye la decisión del Dev de sobrescribir sin aviso).
- Accesibilidad: opción "reducir destellos" (Mandom, sacudida de cámara) y HUD grande. Sin `confirm()`/`alert()` nativos.
- Specs nuevos: `dificultad.md`, `hud-minimapa.md`, `stand-fx-v2.md`, `campeon.md`, `pausa-opciones.md`.
- Revisión de código: sin bugs críticos abiertos. Observado que "Repetir" permite repetir etapa sin límite antes de registrar (aceptado: juego casual).

## 2026-11-29 · Rendimiento (Dev)
- `setPixelRatio(min(dpr, 2))` y contador `?debug` (FPS, draw calls, triángulos) añadidos. Los contornos de los corredores ya van fusionados por material (`mergeStatic`), por lo que ocultarlos a distancia no es posible sin deshacer la fusión; descartado (el coste ya es ~3-5 draw calls por corredor).

## 2026-11-29 · Director: directiva "Modelos, habilidad y mundo abierto"
- Progreso = distancia restante por el camino: `restante = dist(punto más cercano del camino) + arco restante desde él`; `r.t = 1 - restante/length`. Se conserva la semántica de `r.t`/`track.length` para no romper `StandSystem`, minimapa ni tests. Atajar una curva hace avanzar el punto más cercano, así que el atajo cuenta como progreso. Meta por radio (1.5×ancho) alrededor del último punto.
- Se elimina la penalización general "fuera de pista": el camino da vel 1.0 y el campo un multiplicador por etapa (`terreno.campo`), más agua en ríos. Recuperación (R) solo por sentido contrario respecto a la meta o atascado.
- Obstáculos deterministas por semilla de etapa (tests reproducibles), con rejilla espacial.
- Apuntado: hacia la cámara mientras se mantiene clic derecho; si no, hacia donde mira el caballo (recomendación del jefe).
- Fallar cuesta: los proyectiles y los Stands de cono (Oh! Lonesome Me, D4C) gastan el cooldown completo aunque no haya objetivo; la mira avisa antes si hay rival a tiro. Solo Tusk Act 4 persigue.
- Hey Ya! pasa de azar puro a timing (pulso en el HUD). 20th Century Boy bloquea proyectiles con timing.
- Orden: núcleo (progreso, inercia) y modelo del caballo intercalados para que cada tanda de 3 entregue algo visible y jugable. Los bugs de baja prioridad de la sección QA quedan por detrás de la Fase 3.
- Rendimiento: geometrías del caballo compartidas a nivel de módulo; objetivo ≤ 12 draw calls por caballo, sin empeorar >20 % el total.

- 2026-11-29 · E1 caballo con rig: el caballo nuevo (cuello, cabeza, 4 crines, 3 segmentos de cola, patas de 2 segmentos + casco) tiene partes animables sin fusionar. Pasa de ~30 a 37 mallas por corredor con jinete (contornos incluidos) frente al objetivo ideal ≤12; el test de render sube el límite a 40. Geometría compartida a nivel de módulo; se reducirá con instancing/contornos si el rendimiento lo exige.

- 2026-11-29 · C1: los proyectiles viven en (x,z) y salen hacia `r.aim ?? r.heading`; activar un proyectil siempre gasta el cooldown aunque no haya objetivo. La IA fija `r.aim` hacia el rival más cercano por delante (sin error aún: C5).

- 2026-11-29 · Tusk Act 4 siendo líder: dispara igualmente (vuela recto, sin homing) y gasta cooldown; coherente con "fallar cuesta" (C1). No es regresión.
- 2026-11-29 · E3: jinete con piernas/estribos, brazos y riendas; el límite de mallas por corredor en tests/render.mjs sube a 48.
- 2026-11-29 · E4: implementados aire/freno/arranque/aturdido/agotado; la pose de Stand por personaje (look.pose) queda pendiente como tarea futura.
- 2026-11-29 (Director): Directiva "Fidelidad visual + meta gigante" → Fase 4 (G1-G14) por delante del resto de Fase 3 y de bugs de baja prioridad. Orden: base Araki y cara primero (todo lo demás se apoya en ella), luego los 4 protagonistas, meta gigante y Stands; LOD (G1b) antes de seguir subiendo detalle.
- 2026-11-29 (Director): Detalle por niveles: `buildRacer(d, {detalle})` con 'alto' (jugador, galería, podio; ≤90 mallas) y 'bajo' (rivales; ≤48), más impostor fusionado a > 60 u. Rasgos de cara por CanvasTexture en un plano (barato) en vez de geometría.
- 2026-11-29 (Director): Stands fantasmales en módulo nuevo `render/standFiguras.js` (build/anim por Stand) con material semitransparente emisivo + cáscara aditiva (solo calidad alta). Scary Monsters y 20th Century Boy transforman/envuelven al usuario en vez de figura aparte.
- 2026-11-29 (Director): Meta gigante en `render/meta.js`: monumento por `stage.decor` con `fog:false` y `camera.far` ≥ 1500 para verse desde todo el mapa; la baliza y la brújula existentes se mantienen (apuntan a `track.meta`).
- 2026-11-29 G1b: LOD manual en game.js: a >60 u de la cámara el rival usa un impostor de 2 mallas (caballo+jinete) y no se anima; cerca, modelo 'bajo'. Reduce draw calls (no se midió con renderer.info: sin GPU en CI). Motivo: más simple que THREE.LOD porque m.children[-1] es la etiqueta.
- 2026-11-29 F10: tests/balance.mjs simula 8 carreras IA; Diego ganaba 7/8, se bajó su velocidad 0.9→0.82 (ahora Diego 4, Pocoloco 3, Gyro 1). Pendiente ampliar a otras etapas.
- 2026-11-29 F10: Diego velocidad 0.82→0.78 (semilla fija: Diego 3, Pocoloco 3, Sandman 1, Gyro 1).
- 2026-11-29 F5: 3 partes por etapa a 30-40 u del camino; primero en pasar la recoge (+0.3 resistencia, +2 pts GC). Robarlas a rivales y poderes únicos: pendiente.
- 2026-11-29 Proyectil: el color por Stand no se aplica (bola compartida); se eliminó el bloque vacío. Pendiente en C6b.

- 2026-11-29 (Director): Directiva Roblox → Fase 5 (H1-H14) por delante de todo lo pendiente. Orden: movimientos por Stand → Spin → definitivo → perfil/establo → juice → combate → partes robables → maestría → jefes → modos.
- 2026-11-29 (Director): Teclas de movimientos E/Q/F + definitivo G (no R/T: R ya es recolocar y T queda lejos). Combate: golpe clic izq./V, bloqueo C, dash X (+A/D). Nunca Ctrl (Ctrl+W cierra la pestaña).
- 2026-11-29 (Director): El movimiento 1 (E) conserva `efecto`/`cooldown` y `r.st.cd` para no romper tests; Q/F/G van en `extra`/`definitivo` y `r.st.cds`. Las técnicas pasivas (Sandman, Norisuke) también ganan Q/F/G.
- 2026-11-29 (Director): El definitivo no tiene cooldown: gasta la barra de Spin entera. Spin potencia ×(1 + 0.3·spin) stun/alcance/bonus de velocidad.
- 2026-11-29 (Director): Mejoras del establo solo para el jugador (máx. +10 % vel, −30 % gasto de resistencia): asumimos la ventaja como recompensa de progresión; la dificultad Difícil la compensa. Repetir etapa vuelve a pagar (un jugador, sin economía que proteger).
- 2026-11-29 (Director): Desbloqueos solo de Diego y Valentine (resto libre desde el inicio) para no frustrar al nuevo jugador; los bloqueados siguen corriendo como IA.
- 2026-11-29 (Director): Jefes centrados en el jugador. Sandman es a la vez corredor y jefe (su IA entra en modo encuentro en la etapa 2; si el jugador es Sandman no hay encuentro). Ringo sustituye al rebobinado automático de Mandom: rebobina solo si te acierta 2 veces.
- 2026-11-29 (Director): F2b (pausa al acertar/«¡ESQUIVA!») queda absorbida por H9/H7 y F8b (fantasma) por H11.
- 2026-11-29 H2/H3: Spin implementado según spin.md; IA usa Q/F con prob. 0.6·standIA. Diego 4/8 en balance (sin ganador absoluto).
- 2026-11-29 H4/H5/H6: src/perfil.js + recompensa en resultados + Establo y bloqueo de Diego/Valentine en menú (?todos desbloquea). Repetir etapa vuelve a pagar. Probado en Chromium headless sin errores de consola.
- 2026-11-29 H10 (simplificado): Sandman, Blackmore y Ringo como jefes-entidad (no el rival IA Sandman); peligros pasivos de gotas/Mandom se mantienen; el rebobinado de Ringo por 2 balas no se implementó. Posición por stage.jefeT.
- 2026-11-29 H11: modo en sessionStorage 'sbrModo'/'sbrEtapa'; contrarreloj/exploración sin rivales (rivals=[]), sin premios en contrarreloj, exploración paga solo partes y jefes; fantasma en localStorage 'sbrFantasma'. Retos opcionales por etapa: pendiente.
- 2026-11-29 H13: modo 'desafio' (menú 'Desafío diario'): etapa, némesis y condición salen de la fecha (mulberry32); rivales = némesis + 3; cumplir = premio ×2, fallar = ½; perfil.desafios[fecha]. Sin límite de intentos.

- 2026-11-29 — Nueva devDependency `playwright` (solo desarrollo) + `scripts/captura.mjs` (`npm run captura [idCorredor]`): capturas headless de `?galeria`, `?galeria&stands` y una carrera en `capturas/` (ignorada por git) con errores de consola en `capturas/consola.txt`. Motivo: que los agentes vean los modelos antes de hacer commit (directiva de assets CC0). Preparación única: `npm run captura:setup`.
- 2026-11-29 (Director, directiva modelos CC0) — Red: quaternius.com, kenney.nl, poly.pizza y el CDN de Playwright están bloqueados por el proxy; GitHub (git y raw.githubusercontent.com) sí funciona. Los .glb de Quaternius (CC0) se bajan del espejo `trebeljahr/quaternius-showcase`. Capturas: `scripts/captura.mjs` usa `/usr/bin/google-chrome` (o `CHROME_PATH`) si Playwright no tiene su Chromium.
- 2026-11-29 (Director, O1) — Caballo = Quaternius Horse (esqueleto + Idle/Walk/Gallop/Gallop_Jump/HitReact/Headlow mezclados con `AnimationMixer` según velocidad y estado), escala 0.5. Jinete = Quaternius Suit (hombres) / Adventurer (mujer: Hot Pants, `look.modelo: 'mujer'`), escala 1.15, posado sentado girando huesos en espacio del modelo (sin clips: el pack no trae animaciones). Materiales sustituidos por `toonMat` compartidos según el nombre del material (Suit→ropa, Tie→acento, Hair→pelo, Main→pelaje, Hair del caballo→crin...). Sombreros y piezas de cara se cuelgan del hueso `Head` (1 u procedural = 0.36 u del modelo); piezas de cuerpo en un grupo escalado y fusionado. Sin contorno en mallas con esqueleto. `precargarModelos()` en `main.js` antes del menú/galería/juego (pantalla «Cargando…», tiempo máximo 10 s); si falta un modelo, `buildRacer` usa el procedural (también en Node/tests y con `?procedural`). GLTFLoader sanea nombres: los huesos `UpperArm.L` se llaman `UpperArmL`.
- 2026-11-29 (Director, O1) — Galería: `?rot=<rad>` fija el giro y `?vel=<v>` la velocidad de animación, para capturas comparables.
- 2026-11-29 (Director, O2) — Pelaje por color de vértice sobre la malla `Main` del caballo GLB (`colorPelaje` en modelos.js): geometría sin índices (un color por triángulo, estilo low-poly) cacheada por aspecto y un único `MeshToonMaterial` con `vertexColors`. Crin larga/trenzada = piezas en anclajes de los huesos `Neck1..3/Head`. Sombrero, cara y piezas de cuerpo se fusionan por material y se cuelgan de `Head`/`Chest` con `anclar(hueso, marco)` (grupo cuyo sistema local = el del marco en la pose actual). Versiones GLB de piezas en `PIEZAS_GLB` (melena de Sandman en la cabeza en vez de cilindro-mochila, peto frontal, dientes GO!GO! con textura, hombreras menores). Galería: `&cerca` = primer plano de la cara.
- 2026-11-29 (Director, O5) — Sin clips CC0 de montar compatibles: el espejo de Quaternius accesible no trae animaciones para Modular Men/Women (la Universal Animation Library no está en él). Animación procedural por huesos: `girar(pr, x, y, z)` aplica un giro en espacio del modelo sobre la pose de reposo de `UpperArm/LowerArm/Chest/Head`. Poses de Stand en `POSES` (modelos.js; brazo/esfera/felina/generica) mezcladas en ~0.1 s; manos y pecho siguen el galope, la cabeza mira hacia el giro; Sandman bracea en oposición a las piernas. Las riendas se recalculan cada fotograma de las manos (`Hand*`) a la boca (puntos colgados del hueso `Head` del caballo). Galería: `&pose=<pose>` fuerza la pose.
- 2026-11-29 (Director, O4) — Figuras de Stand sobre humanoides CC0: D4C y Tusk Act 4 = Suit (ya precargado) de un solo color con piezas propias (orejas de conejo quebradas, remates del casco, uña) en anclajes de `Head`/`Chest`/mano y poses por huesos (`cruzados`, `apunta`); Ball Breaker y 20th Century Boy = Quaternius Knight (nuevo, 390 KB) con postura `Idle` fija; Scary Monsters = raptor. Si el modelo falta, cada figura cae a su versión procedural. `StandFx.dispose` ya no libera geometría marcada `compartida`. Galería: `?galeria&stands&id=<id|tusk4>`.
- 2026-11-29 (Director, O6) — Bisonte = Quaternius Bull recoloreado; carruaje = carro de Medieval Village (×2.8, negro) + caballo GLB al galope. Para cumplir «≤ 2 draw calls por tipo» de la spec F6b, se hornean (skinning aplicado con `applyBoneTransform`, pose fija del clip Gallop) a una sola geometría no indexada con color por vértice: `geoMovil(tipo)` + `MATERIAL_MOVIL`. Se precargan con el resto (+750 KB).
- (2026-11-29) Tecla R conserva el Spin (el aturdimiento de recolocación no lo penaliza). Chevrones: uno por curva (se saltan 60 u tras emitir).
- (2026-11-29) «Nuevo campeonato» tras el campeón repite con el mismo corredor (sin pasar por el menú); «Menú» sí borra sbrPlayer. Motivo: es lo más simple y es lo que el botón promete.
- (2026-11-29) El penalti `ganador + 30` de `Campeonato.calcular` se conserva como salvaguarda para corredores sin tiempo ni estimación; hoy no se activa porque Hud estima el tiempo de todos.
- (2026-11-29) Dash lateral (H7) no se limita a la pista: es un movimiento corto (≈0,3 s·18 u/s) y el fuera de pista ya penaliza la velocidad después. Se acepta.
- (2026-11-29) Ríos y camino: la carretera cruza el río sin penalización (puentes implícitos); intencionado para que el camino sea la ruta segura frente a los atajos campo a través, que sí cruzan agua lenta.
- (2026-11-29) Mira vs disparo: la retícula (cono 0.35 rad) es solo una ayuda visual; el proyectil sale hacia `r.aim` sin cono, y `pull` usa cono 0.7 al activar. Se mantiene: dispara quien quiere, la mira solo informa.
