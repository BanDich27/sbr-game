# Personajes fieles al manga (directiva 2026-11-29, tareas G1-G5)

Objetivo: que cada corredor se reconozca al instante como el del manga (portadas a color), sin copiar imágenes ni modelos: todo modelado por código en `src/render/characters.js`. Se mantiene el contorno toon, pero se abandona el "muñeco genérico".

## G1 Cuerpo base estilo Araki + cara + niveles de detalle
- `buildRacer(d, { detalle = 'bajo' })`. `'alto'` para el jugador, la galería y el podio; `'bajo'` para rivales.
- Proporciones: ~8 cabezas de alto (cabeza radio ~0.30 en vez de 0.38; ajusta `SOMBREROS` escalando su grupo ×0.8), cuello visible, hombros anchos y cintura estrecha (torso = 2 troncos de cono: pecho que se estrecha hasta la cintura), piernas largas (muslo + espinilla, unos 0.15 más largas), manos como esfera pequeña. Mantén el anclaje de piernas, estribos y riendas (E3).
- Cara: un `PlaneGeometry` 0.5×0.5 pegado a la parte delantera de la cabeza (sin contorno), con `CanvasTexture` 128×128 dibujada por `caraTex(d.look.cara)`. Cachea la textura por id. `look.cara` (en data/racers.js) = `{ ojos: 'fino'|'redondo'|'frio'|'cerrado', cejas: 'recta'|'arqueada'|'fruncida', labios: color|null, marcas: [...] }`. Marcas: `'lunar_estrella'` (Johnny/Gyro no; reservado), `'dientes_go'` (Gyro: franja dorada con "GO!GO!" en la boca), `'pintura_labios'` (Diego y Valentine: labios oscuros), `'bigote'`, `'barba'`, `'cicatriz'`. Ojos estilo Araki: almendrados con pestañas marcadas y línea doble bajo el ojo.
- En `'bajo'`: sin cara (o un plano de 64×64), sin piezas finas (tachuelas, letras, trenzas segmentadas → 1 malla).
- Límite de mallas: `'bajo'` ≤ 48 por corredor (test actual); `'alto'` ≤ 90. Añade el caso a `tests/render.mjs`.

## G1b LOD de rivales
- En `game.js`, cada rival tiene dos modelos (`'bajo'` y un "impostor" aún más simple a > 60 u: caballo + jinete fusionados en 1-3 mallas, sin animar las patas) o usa `THREE.LOD` con distancias 0/60. El jugador siempre usa `'alto'`.
- Criterio: draw calls totales en etapa 1 con 11 corredores ≤ las actuales (mide con `renderer.info.render.calls`, anótalo en DECISIONS.md).

## G2-G4 Rasgos por personaje (todas las piezas nuevas en `SOMBREROS`/`PIEZAS`, con nombre en `look`)
- **Johnny**: gorro de punto azul con orejeras/borde y POMPÓN + 3-5 estrellas amarillas en el gorro y LAZO/cinta en la frente; pelo rubio asomando por debajo (mechones cónicos a los lados); chaqueta azul con estrellas pequeñas (CanvasTexture o 3-4 `star()` en pecho y hombros); camiseta interior clara; labios con forma; pistolera no. Silueta: gorro redondo con pompón.
- **Gyro**: sombrero de copa baja verde con ala ancha y REJILLA (cruz de barras finas en la copa) y letras "GO!GO!" (CanvasTexture en la banda del sombrero); pelo rubio largo con COLETA TRENZADA (4-6 esferas encadenadas en la nuca hasta media espalda); dientes de oro con "GO!GO!ZE-ZE" (marca `dientes_go`, solo visible en `'alto'`); cinturón con 2 ESFERAS de acero en soportes; chaqueta verde con cuello alto y chaleco; capa corta opcional.
- **Diego**: casco de jockey rojo/blanco con la letra "D" grande en la frente (CanvasTexture); pelo rubio liso por debajo del casco; mirada fría (ojos `frio`, cejas `fruncida`, labios oscuros); camisa blanca de jockey con cuello alto y rayas rojas; pantalón blanco ajustado, botas altas negras, fusta.
- **Valentine**: rizos rubios largos y voluminosos (12-16 esferas en dos coronas, más volumen a los lados, sin sombrero); CHORRERA blanca de volantes; abrigo azul con HOMBRERAS grandes con borlas doradas y ribete rojo; banderín/capa con la bandera de EE. UU. a la espalda; labios oscuros.
- **Mountain Tim**: sombrero vaquero marrón grande, bigote, chaleco con flecos, lazo enrollado al hombro, pañuelo al cuello.
- **Sandman**: pelo negro largo con cinta en la frente y plumas, torso con chaleco/peto, collar, pantalón ancho, pies descalzos o mocasines; sin caballo (corre).
- **Hot Pants**: casco/capucha blanco con penacho rosa, traje rosa ceñido con cruces, spray en la mano/cadera.
- **Wekapipo**: bombín con ala, bigote, chaqueta militar de cuello alto con galones, esferas de acero (wrecking balls) en el cinturón.
- **Magent Magent**: gafas de sol cian anchas, pelo en cresta, traje morado, cara alargada.
- **Pocoloco**: sombrero vaquero muy ancho, gran sonrisa blanca, chaleco naranja, camisa abierta.
- **Norisuke**: kasa cónica, barba y pelo blancos, kimono/haori azul con faja, aspecto de anciano.
- Colores: revisa `look` contra las portadas a color (sin copiar): Johnny azul/amarillo, Gyro verde/dorado/rosa del sombrero, Diego blanco/rojo, Valentine azul marino/rojo/blanco.

## G5 Caballos fieles
- Datos: `caballo: { nombre, color, crin, patron, calcetines, lucero, crinEstilo }` en racers.js.
  - Slow Dancer: appaloosa (pelaje marrón claro con grupa blanca moteada de manchas oscuras), crin clara. `patron: 'appaloosa'`.
  - Valkyrie: castaño oscuro casi negro, crin y cola negras, `lucero` blanco pequeño. `crinEstilo: 'larga'`.
  - Silver Bullet: tordo plateado/blanco con crin gris, calcetines blancos, aspecto de purasangre (cuello más fino, patas más largas ×1.05).
  - El resto: un rasgo distinto cada uno (pío, calcetines, lucero, crin trenzada para el de Hot Pants, caballo blanco de crin dorada para Valentine).
- Implementación: `patron` como CanvasTexture sobre el tronco (cacheada por patrón+color) o colores de vértice; calcetines = cilindro corto blanco en la caña; lucero = plano blanco en la frente. Las piezas se comparten por caballo (`horseGeo()`), sin subir más de +4 mallas.

## Criterios de aceptación
- `?galeria` muestra los 11 en `'alto'`, de cerca y rotando; añade `?galeria&id=gyro` para ver uno solo a pantalla completa con cámara orbitable (útil para QA).
- Un jugador del manga reconoce a Johnny, Gyro, Diego y Valentine sin leer el nombre (QA lo comprueba en la galería).
- Tests de mallas en verde; FPS en carrera no baja más de un 10 % (anotar medición en DECISIONS.md).
