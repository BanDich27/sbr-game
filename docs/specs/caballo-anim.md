# Spec: Caballo low-poly, marcha y animaciones (directiva 2026-11-29, punto 1)

Archivo principal: `src/render/characters.js` (+ `src/render/anim.js` nuevo). Se mantienen estilo toon, contornos y colores de `toon-characters.md`.

## E1 · Modelo del caballo
- Partes (geometría **compartida a nivel de módulo**, creada una vez; solo el material/color cambia por corredor, con `toonMat` cacheado):
  - Cuerpo: pecho (ico/caja biselada) + barril + grupa más alta; cuello curvado (2 segmentos inclinados), cabeza con hocico (caja estrecha) y 2 orejas (conos).
  - Crin: 4 segmentos (planos/conos) a lo largo del cuello, cada uno en su pivote. Cola: 3 segmentos encadenados (pivote en el anterior).
  - Patas ×4 con 2 segmentos: `muslo` (pivote en cadera/hombro) → `caña` (pivote en rodilla/corvejón) → `casco` (cilindro oscuro).
- Jerarquía con pivotes nombrados para animar: `horse.userData.rig = { cuerpo, cuello, cabeza, crin:[...], cola:[...], patas:[{muslo, cana}] ×4 }`.
- Lo estático (barril, grupa, pecho) puede seguir fusionado con `mergeStatic`; las partes animadas no. Objetivo de rendimiento: ≤ 12 draw calls por caballo (medir con `?debug` y anotar en DECISIONS.md antes/después).
- Galería `?galeria` muestra el caballo nuevo.

## E2 · Ciclo de marcha
- Función pura en `src/render/anim.js` (testeable en Node): `marcha(speedRel)` → `'paso' | 'trote' | 'galope'` con umbrales 0.25 / 0.6 de `speed / vmaxBase`; `fasePatas(marcha, fase)` → 4 ángulos de muslo y caña.
  - Paso: 4 tiempos, desfases [0, 0.5, 0.25, 0.75] (MI, MD, PI, PD).
  - Trote: diagonales a la vez [0, 0.5, 0.5, 0] .
  - Galope: 4 tiempos asimétricos [0, 0.1, 0.55, 0.65] con fase de suspensión.
  - La caña se dobla en la fase de recogida (ángulo extra cuando el muslo va hacia delante).
- `fase += dt * frecuencia(marcha) * (0.6 + speedRel)` por corredor (`r.anim.fase`). Transición suave entre marchas (mezcla lineal 0.2 s).
- Cuerpo: bob vertical `sin(2π·fase)` (amplitud según marcha: 0.03/0.08/0.15) y cabeceo; cuello/cabeza cabecean en contrafase.
- Crin y cola con inercia: cada segmento sigue al anterior con muelle amortiguado (`ang += (objetivo - ang) * k*dt`), objetivo = −(aceleración del cuerpo, giro). Al girar la cola se abre hacia fuera.
- Jinete acompaña el bob (sube con retraso de 1/8 de fase).
- Test (`tests/anim.mjs`): umbrales de marcha, desfases correctos, ángulos acotados.

## E3 · Jinete
- Piernas flexionadas con pies en estribos (cubos pequeños colgando de la silla). Brazos hacia delante; riendas = `LineSegments` compartida (2 líneas) de las manos a la boca, actualizada por frame (o fija al rig de cabeza).
- Torso: inclinación hacia delante 0.35 rad en sprint, lateral `−giro * 0.25`, con suavizado.

## E4 · Animaciones de estado (`r.anim.estado`)
- `arranque` (primer segundo: el caballo se encabrita ligeramente), `freno` (patas delanteras adelantadas, cuerpo hacia atrás), `salto` (patas recogidas, ver B3), `tropiezo/stun` (cabeza abajo, tambaleo lateral 0.6 s), `agotado` (cabeza baja, marcha forzada a trote), `stand` (pose propia 0.8 s por personaje: brazo extendido Johnny, esfera en mano Gyro, inclinación felina Diego, etc. tabla en `data/racers.js` `look.pose`).

## E5 · Sandman a pie
- Sin caballo: piernas con muslo/espinilla y zancada larga (desfase 0.5, amplitud 0.9 rad), brazos en contrafase, torso inclinado 0.3 rad, bob mayor. Reutiliza `anim.js`.

## Criterios
- Rendimiento: draw calls totales con 11 corredores no empeoran más de un 20 % respecto a la medida actual.
- Siluetas y colores siguen siendo identificables. Build y tests en verde.
