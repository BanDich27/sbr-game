# Fase 8 · S3 Jefe final: D4C en Nueva York (Director 2026-11-29)

La etapa 5 (Nueva York) es la única sin jefe. Clímax de la campaña: encuentro con «Valentine de otra dimensión» usando `src/race/jefes.js` (mismo marco que Sandman/Blackmore/Ringo, ver `jefes.md`).

- Datos: en `stages.js` etapa NY `jefe: 'd4c', jefeT: 0.75`. Si el jugador es Valentine, el jefe se llama «Valentine (otra dimensión)» igualmente: es otro Valentine, encaja con D4C.
- Patrones (ciclo de 9 s, se acelera un 20 % por debajo del 50 % de vida):
  1. **Clones** (3 s): aparecen 3 copias del jefe (mismo modelo, opacidad 0.6) en abanico delante del jugador; cada una lanza un proyectil lento. Solo la verdadera recibe daño (golpe/Stand); las falsas desaparecen al tocarlas con un destello.
  2. **Intercambio** (aviso 1 s con banderín y cruces en el suelo): si el jugador está en el cono de 25 u, intercambia su posición con la del jefe (como el Stand D4C). Esquivable con dash o saliendo del cono.
  3. **Bandera** (2 s): carga en línea recta; bloquear (C) a tiempo lo aturde 1.5 s y abre una ventana de daño ×2.
- Vida: 6 aciertos en Normal (4 Fácil, 8 Difícil). Derrota: +$150, parte del Cadáver garantizada y letrero «¡DOJYAAAN!». Si el jugador cruza la meta sin derrotarlo, el encuentro termina sin penalización.
- Visual: reutiliza la figura del Stand D4C (`standFx`) junto al jefe; los clones son clones del modelo base (sin geometría nueva). Assets nuevos, si hicieran falta, los hace Opus.
- Música: el encuentro sube intensidad como los otros jefes (P7).
- Test `tests/jefes.mjs`: ciclo de patrones, solo el clon verdadero recibe daño, intercambio solo en el cono, vida por dificultad.
