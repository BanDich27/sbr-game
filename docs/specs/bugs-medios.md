# Lote de bugs de prioridad media (Stands e IA)
Cuatro arreglos pequeños, cada uno con su test. Un commit por bug.

1. **Hey Ya! sin Spin** (`src/stands/standSystem.js`, `activar`, caso `speedMult` de Pocoloco): el bonus elegido de `opciones` debe pasar por `potV(v, pot)` en las dos ramas (aleatoria y pulso). Test en `tests/stands.mjs`: con `r.spin = 1` y `Math.random` forzado a la opción 1.3, el efecto resultante es `potV(1.3, pot)` (> 1.3).
2. **Tusk Act 4 del líder** (`standSystem.js`, caso projectile): si ningún rival tiene `t` mayor que `r.t`, devolver `ok = false` antes de crear el proyectil, sin gastar cooldown ni resistencia. Test: líder con Tusk acto 4 pulsa E → `cds[0]` sigue en 0 y no hay proyectil.
3. **Error de salto de la IA** (`src/race/ai.js`, bloque «Salto»): una sola tirada por obstáculo (`a.saltoOk` decidido al entrar en la ventana; reset al salir) y quitar la tirada por frame `Math.random() < 0.05 * (1 - D.error)`. Test en `tests/ai.mjs` con `Math.random` forzado a 0.99 en fácil: la IA **no** salta ese obstáculo.
4. **Obstáculos «bajos» sin salto real** (`src/race/obstacles.js`, `race.js colisionObstaculos`): el salto ya existe (Espacio, `r.y`); comprobar que `r.y` se asigna en el salto y que los obstáculos con `bajo: true` se ignoran si `r.y > 0.5`; corregir el comentario «siempre saltables». Test: un corredor con `y = 1` atraviesa un obstáculo `bajo` sin tropiezo; con `y = 0`, tropieza.

Criterio común: `npm run build && npm test` en verde; marcar cada línea de Bugs (QA) del ROADMAP correspondiente.
