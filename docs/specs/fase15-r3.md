# Fase 15 · R3: revisión visual tras X1-X9 (Director, 2026-12-01)

Capturas: `JUGS='diego magent' node scripts/captura-stands.mjs`, `MODO=arena JUGS=johnny …`, `VW=844 VH=390 JUGS=valentine …` (táctil horizontal).

Hecho por el Director en R3:
- X2b: la «lámina gris» era la concha de invulnerabilidad de 20th Century Boy en `standFx.js` (cilindro 0x707a90), no la figura. Ahora azul acero y, si es del jugador, al 28 % sin `depthWrite`.
- Doble de D4C «Otro yo» del jugador a mitad de opacidad (nace sobre el jinete y lo tapaba).
- Consejo de E para Stands que apuntan sin disparar: D4C (control) «elegir rival / cambiarte de sitio», Oh! Lonesome Me (melee) «lazo». Test en `tests/tutorial.mjs`.
- Resultados: sin consejo ni avisos de Spin encima de la tabla.

Bien: Arena (barras de vida, cronómetro, pista circular despejada), raptor de Scary Monsters reconocible y pegado al rival, figura de 20th Century Boy translúcida detrás, menú de escritorio con modos en rejilla.

## X11 HUD táctil horizontal (844×390)
Problema: en táctil horizontal el icono de rol y la barra E/Q/F/G (`.h-mov`, `#h-st2`) montan sobre el minimapa (84 px, top 40) y el velocímetro («38 km/h») queda debajo de la barra de resistencia, solapado.
Cómo: con `max-height:500px` colocar la barra de habilidades a la derecha del minimapa (left = 12 + 84 + 8 px) o bajo él sin solape (top ≥ 132 px), y el velocímetro a la derecha de la barra de resistencia o encima de los botones de dirección izquierdos. Cerrar a la vez QA-96 (compensar left/width/height con `--hud-escala`) y QA-142 (minimapa a 84 px reales en JS).
Aceptación: `VW=844 VH=390 JUGS=valentine node scripts/captura-stands.mjs` → ningún elemento del HUD se pisa con otro (minimapa, barra, resistencia, velocidad, nombres de movimientos); también a 390×844 vertical.

## X12 Arco de salida que tapa el HUD
Problema: durante la cuenta y los 2-3 primeros segundos la cámara está bajo la pancarta «STEEL BALL RUN» y los banderines: ocupan el tercio superior y pisan el nombre de etapa, «Meta» y la posición (muy visible en móvil).
Cómo: colocar el arco de salida ≥ 12 u por delante de la parrilla (que se vea de frente al arrancar y se cruce a los ~2 s) o subir la viga/banderines a y ≥ 13; si el jugador pasa por debajo, fundir a transparente la pancarta cuando la cámara está a < 6 u.
Aceptación: captura en t = 0.8 s y 2.5 s (escritorio y 844×390): el HUD superior se lee entero.

## X13 Textos de impacto encima de los letreros
Problema: los textos flotantes 3D («¡BAM!», «¡ZAS!») y el aviso secundario («¡DOBLE! +5% Spin») se pintan encima del letrero grande del Stand / «¡YA!»; en 390 px de alto el aviso secundario (top `calc(22% + 96px)`) cae sobre el letrero.
Cómo: (1) en `pintaAvisos` usar offsets relativos al alto (`top: calc(22% + min(96px, 14vh))`) y fuente 20px si `innerHeight < 500`; (2) los textos flotantes sobre rivales (`flotar`, `textos` de `standFx.js`) se ocultan mientras haya letrero grande del jugador o se dibujan con `depthTest` y menor escala si su posición en pantalla cae en la franja del letrero (y entre 15 % y 35 %).
Aceptación: capturas de diego-f, johnny-e (arena) y valentine-q (844×390) sin textos superpuestos.

## X14 Menú: vista previa y última fila
Problema: en 1280×720 la última fila de botones (bajo Fácil/Normal/Difícil) queda cortada y el jinete de la vista previa ocupa ~20 % del recuadro (se ve diminuto).
Cómo: encuadrar la cámara de la vista previa al bounding box de jinete+caballo (como en móvil), y compactar el bloque derecho (dificultad en la misma fila que «¡A CORRER!» o reducir alto de botones de modo a 30 px).
Aceptación: `menu.png` (1280×720) sin nada cortado; el jinete ocupa ≥ 60 % del alto del recuadro.

## R4 [opus] siguiente revisión
Galería de Stands de cerca (`?galeria&stands&cerca` o captura por figura): D4C se ve de perfil y muy alto (orejas/brazo como una espiga); Catch the Rainbow y Mandom poco legibles a la escala de la galería. Concha de 20th Century Boy de los rivales: hoy un cilindro liso; darle forma de armadura (casco con antenas encajado).
