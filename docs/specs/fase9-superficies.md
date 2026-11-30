# Fase 9 · T2 Superficies: barro, hielo y vados (completa S4)
**Qué.** Las etapas 5 (Río Misisipi, decor `pantano`) y 6 (Lago Michigan, decor `invierno`) tienen hoy el mismo campo que el resto. Se añaden superficies que cambian cómo se conduce, para que elegir ruta importe.

**Cómo (puro, `src/race/terrain.js` + `racer.js`).**
- `stage.superficies = [{ tipo: 'barro'|'hielo', t, lado, off, r }]` en `src/data/stages.js`: manchas circulares deterministas a los lados del camino (3-5 por etapa, r 18-30 u). Función `construirSuperficies(stage, track)` como `construirPozos` (devuelve `{tipo, x, z, r}`); `Track` la guarda en `track.superficies`.
- `terrenoEn(...)` devuelve, por este orden: camino, agua, superficie, campo. Valores: `BARRO = { tipo: 'barro', vel: 0.8, resist: 1.3 }`, `HIELO = { tipo: 'hielo', vel: 1.05, resist: 0.9, agarre: 0.35 }`. El resto de terrenos lleva `agarre: 1` implícito.
- Hielo en `Racer` (`racer.js` ~l. 47-49): con `agarre < 1`, `dirMov` sigue a `heading` con una tasa `agarre * 4` rad/s en vez de copiarse al instante (el caballo patina en la dirección anterior). El derrape se activa con giro > 0.5 en vez de 0.8.
- Vado en el Misisipi: el camino cruza un río en un tramo de 12 u con `vel 0.75` (agua poco profunda): `stage.vados = [t]`; dentro de `rio.ancho` y `dist <= ancho/2` del camino devuelve `{ tipo: 'vado', vel: 0.75, resist: 1.2 }`.
- Render (solo `src/render/decor.js`, sin modelos): discos planos de color (barro 0x5a4128, hielo 0xd8f0ff semitransparente) a y = 0.03, 1 InstancedMesh por tipo. Partículas: salpicadura marrón en barro reutilizando `dust.js` con otro color.
- IA (`ai.js`): penaliza el barro igual que el campo lento al elegir atajo; en hielo reduce el giro máximo un 30 %.
- HUD: el indicador de terreno (si existe) muestra «Barro» / «Hielo» / «Vado».

**Criterios.** `tests/terrain.mjs`: punto dentro de una mancha devuelve su tipo; en hielo, tras girar 90° a toda velocidad, `dirMov` tarda > 0.3 s en alinearse; en barro la velocidad máxima baja ×0.8. `tests/ai.mjs`: la IA termina las etapas 5 y 6 sin atascarse. `npm run build && npm test` en verde. Decisión en `DECISIONS.md`.
