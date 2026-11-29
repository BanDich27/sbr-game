# Spec: Dificultad y equilibrio de la IA por etapa

## Qué
Hoy la IA usa `dif` fijo 0.88–0.95 y una goma elástica ±5 % solo frente al jugador; todas las etapas son iguales y no se elige dificultad. Queremos 3 niveles y una progresión suave a lo largo del campeonato.

## Cómo
1. `src/data/dificultad.js` (datos puros, testeables en Node):
   ```js
   export const DIFICULTADES = {
     facil:   { nombre: 'Fácil',   ritmo: [0.82, 0.88], goma: 0.08, standIA: 0.5, rampaEtapa: 0.01 },
     normal:  { nombre: 'Normal',  ritmo: [0.88, 0.95], goma: 0.05, standIA: 1.0, rampaEtapa: 0.015 },
     dificil: { nombre: 'Difícil', ritmo: [0.94, 1.00], goma: 0.03, standIA: 1.0, rampaEtapa: 0.02 },
   };
   ```
   - `ritmo`: rango de `ai.dif` inicial. `rampaEtapa`: se suma a `dif` por cada etapa (`etapa * rampaEtapa`, etapa 0..4).
   - `goma`: rubber band (detrás >150 u: `*(1+goma)`; delante >150 u: `*(1-goma)`).
   - `standIA`: probabilidad por frame-decisión de que la IA use el Stand cuando `aiWants` es true (Fácil: la IA “duda”).
2. `initAi(r, opts = { dificultad: 'normal', etapa: 0 })` en `src/race/ai.js` lee esos datos. Sin `opts` → comportamiento actual (Normal, etapa 0) para no romper tests.
3. IA de resistencia más lista (todas las dificultades): no esprintar si `stamina < 0.35` salvo en el último 10 %; en Difícil esprinta también al adelantar en recta (`|giro| < 0.2`).
4. Menú: selector de 3 botones (Fácil / Normal / Difícil) bajo “¡A CORRER!”, por defecto Normal. Se guarda en el campeonato (`camp.dificultad`, persistido en `toJSON` y en `save`). “Continuar” usa la del guardado.
5. HUD de resultados muestra la dificultad junto al nombre de etapa.

## Aceptación
- Test `tests/ai.mjs`: simular Etapa 1 con un “jugador” bot de ritmo fijo 0.9: en Fácil el bot queda en el top 3 en ≥70 % de 20 semillas; en Difícil en ≤40 %. (Usar `Math.random` sustituible o semilla simple.)
- Sin `opts`, los tests existentes siguen pasando.
- La dificultad sobrevive a recargar y a “Continuar”.
