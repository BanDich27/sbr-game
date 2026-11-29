# Fase 7 · Juice (P1, P2, P6)
Todo respeta `opts.reducirDestellos` (sin cámara lenta, sin sacudidas, partículas al 50 %). Pools fijos: nada de objetos nuevos por frame.

## P1 Cascos: polvo por terreno y salpicaduras
Ya existen `Dust` (src/render/dust.js, color = `stage.suelo`) y el aviso «¡ESQUIVA!» (evento `esquiva` de standSystem → `game.js`).
- Color del polvo según `r.terreno.tipo`: `camino` = color actual, `campo` = 15 % más oscuro, `agua` = no emite polvo.
- Segundo pool `Dust(scene, 0xcfe8ff, 60)` para salpicaduras: en `agua` y `speed > 4`, 2 partículas por emisión a ambos lados (`lado = ±0.8`), `size 0.9`, suben el doble de rápido (añadir parámetro opcional `subida` a `Dust` con defecto 1.2).
- Emisión ligada a la pisada: usa la fase del galope (`m.userData.ph`/`anim`) o, si es más simple, el `dustAcc` actual con intervalo `0.05 * 18 / max(speed, 8)`.
- Criterio: en la etapa 1 cruzando un río se ven salpicaduras blancas y no polvo; build y tests verdes.

## P2 Estela de proyectiles y sonido de fallo
- En `StandFx` (src/render/standFx.js): por proyectil vivo, una cinta de 6 puntos (`Line` con `LineBasicMaterial` del color del Stand, `transparent`, opacidad 0.6) en un pool de 12; los puntos son las últimas posiciones (anillo circular, sin `shift`).
- En `StandSystem.update`, cuando un proyectil se elimina por `recorrido >= alcance` sin acertar, empuja `{ tipo: 'fallo', racer: p.owner }`. `game.js`: si `racer === player`, `sfx.evento('fallo')` (nuevo: barrido descendente 300→120 Hz, 0.18 s, volumen bajo).
- Test en `tests/stands.mjs`: un proyectil disparado al vacío genera exactamente un evento `fallo`.

## P6 Salida y llegada de película
- Salida: estado nuevo `race.state = 'presentacion'` antes de la cuenta atrás (2.5 s). La cámara recorre la parrilla de atrás a delante (lerp de posición a 6 u de altura y 8 u lateral) y el HUD muestra «NOMBRE · DORSAL» del corredor más cercano a la cámara. Cualquier tecla/toque la salta. En Contrarreloj y Exploración no hay presentación.
- Llegada: si el jugador cruza la meta y el rival más cercano está a < 1 s (por `restante / speed`), escala de tiempo 0.3 durante 0.6 s reales (multiplica `dt` en `frame`), cámara lateral a la línea. Con `reducirDestellos`, nada.
- Tests: `Race` arranca en `presentacion` solo si se pide (`new Race(..., { presentacion: true })`) y pasa a `cuenta` al terminar; los tests existentes siguen sin presentación.
