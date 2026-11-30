# Fase 12 · Pulido visible (V9-V10) y rendimiento (V11)

## V9 Polvo, nieve y salpicaduras en cubitos (visto en captura: cuadrados blancos enormes delante de la cámara)
**Problema:** `src/render/dust.js` usa `THREE.Points` con `size` fijo (1.4 u) y opacidad constante; las partículas nacen 1,5 u detrás del caballo, justo entre el caballo y la cámara, y se ven como cuadrados planos gigantes (sobre todo en nieve y con el rebufo `viento`).
**Qué:** partículas como cubitos pequeños (0,15-0,35 u) que giran, suben, se encogen y se desvanecen en su vida, en el color del suelo de la etapa (polvo, arena, nieve, gotas). A juego con el estilo bloque.
**Cómo:** misma interfaz pública (`new Dust(scene, color, n, subida)`, `emit`, `update`, `pts`) pero con un `InstancedMesh` de `BoxGeometry(1,1,1)` con `MeshBasicMaterial` transparente y escala por instancia (vida → escala); sin crear objetos por frame. No emitir partículas a < 3 u de la cámara (pasar la posición de la cámara a `update` o descartar en `emit`). El rebufo (`viento`) pasa a rayas finas (cajas 0,04 × 0,04 × 1,2 orientadas a la velocidad). Calidad baja: la mitad de instancias (ya existe la regla del 50 %).
**Aceptación:** captura de la salida en la etapa 1 y 6 sin cuadrados grandes; draw calls iguales o menores (1 por sistema); `tests/render.mjs` comprueba que `update` no crea objetos y que la vida reduce la escala.

## V10 Botones de habilidad legibles
**Problema (captura):** las subetiquetas de los botones Q/F/G salen cortadas o encima del borde («Dobl», «Rotació», «Otro vo», «Restaur»).
**Cómo:** en `src/ui/hud.js`, subetiqueta debajo del círculo (no dentro), máx. 9 caracteres con «.» usando la misma función de abreviado de S12/T1, `font-size` 11 px con contorno; en táctil, ocultar la subetiqueta si el botón mide < 56 px. Test de la función de abreviado con nombres largos reales de `stands.js`.

## V11 Rendimiento: impostores instanciados
**Qué:** hoy cada rival lejano dibuja su propio impostor (1 malla fusionada por corredor). Dibujar todos los impostores en UN `InstancedMesh` con color por instancia (camisa) + otro para gorros, manteniendo la silueta que defina Opus en O20.
**Cómo:** `impostor(d)` sigue existiendo para la galería; en `game.js` un gestor `ImpostoresInstanciados` que recibe `[{x, y, z, heading, colores}]` cada frame. Medir con `?debug` draw calls y FPS antes/después en las etapas 1, 4 y 7 y anotarlo en `docs/QA.md`.
**Aceptación:** sin salto visual al pasar de modelo a impostor (comparar captura cerca/lejos), draw calls de rivales lejanos = 2 en total.
