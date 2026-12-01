# Fase 15 · Menú, resultados y HUD móvil (X5-X7)
Origen: revisión R2 (capturas `capturas/r2/menu.png`, `menu-movil.png`, `resultados.png`, `capturas/r2m/*.png` a 844×390 táctil; `VW=844 VH=390 node scripts/captura-stands.mjs`).

## X5 Resultados limpios y con podio
**Problema:** en resultados siguen visibles la barra de habilidades, el SPIN, los controles táctiles y la cuenta de km/h; en móvil la tabla de 11 filas se sale por abajo sin scroll y los botones táctiles la tapan. Es una lista plana de texto.
**Cómo:**
- Al entrar en `resultados`: ocultar barra de habilidades, barras de resistencia/Spin, controles táctiles (`touch.js`: `setVisible(false)`), velocímetro y minimapa.
- Panel con dos zonas: arriba un **podio** de los 3 primeros (reutilizar el render de `champion.js` en un canvas de 360×200 con los jinetes de bloques en escalones 2-1-3); debajo la tabla (máx. 60 vh con `overflow:auto`), la fila del jugador resaltada.
- Premios en tarjetas que aparecen una a una (0,25 s) con contador de dólares que sube; letreros de logro con su color.
- Botones grandes al final: «Siguiente etapa» (campeonato) / «Repetir» / «Menú», y «Repetición» junto a ellos (no en la esquina).
**Aceptación:** capturas de escritorio y 844×390 / 390×844: nada tapado, se lee todo, el podio muestra a los 3 primeros; e2e sigue pasando (`#h-res` visible con `table tr`).

## X6 Menú principal que quepa
**Problema (1280×720):** hueco vacío a la izquierda de la rejilla de corredores, la píldora «Racha de 1 día» pisa el título, y los botones de modo se cortan por abajo (Arena de Stands no se ve sin scroll).
**Cómo:** maqueta en 3 columnas a ≥ 1000 px: corredores (2 col) | vista 3D + ficha | modos (lista vertical de botones con icono y subtítulo de 1 línea) con «¡A CORRER!» grande debajo de los modos. Píldoras (racha, dinero/rango) en una fila propia bajo el título. En móvil vertical: título, píldoras, vista 3D pequeña, rejilla de corredores, modos en 2 columnas y botón «¡A CORRER!» fijo abajo (`position:sticky; bottom:0`).
**Aceptación:** captura 1280×720 y 390×844 sin scroll para ver el botón de correr y todos los modos visibles en 720p.

## X7 HUD táctil horizontal sin solapes
**Problema (844×390):** la barra de habilidades (E/Q/F/G con etiquetas) y la barra de resistencia se dibujan encima del minimapa; el botón «+» de rol queda sobre el minimapa; texto del consejo y botones táctiles se rozan.
**Cómo:** con `hud-escala` < 1 o alto < 500 px: minimapa a 96 px y arriba-izquierda; barra de habilidades bajo el minimapa (o abajo-centro entre los dos bloques táctiles); consejo arriba-centro bajo «Meta». Función pura `cajasHud(ancho, alto, tactil)` → rectángulos de cada bloque, usada por hud.js.
**Aceptación:** `tests/hud-cajas.mjs`: a 844×390, 390×844, 1280×720 y 1920×1080 ningún par de cajas se cruza y todas caben en pantalla; captura táctil horizontal limpia.
