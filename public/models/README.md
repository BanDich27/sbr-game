# Modelos 3D (CC0)

Solo modelos `.glb` con licencia **CC0** (Quaternius, Kenney, Poly Pizza filtrando CC0...).
Cada archivo se anota en `CREDITS.md`: archivo, autor, pack, URL de origen y licencia.

- `public/models/<categoria>/<nombre>.glb` (p. ej. `caballos/`, `jinetes/`, `stands/`, `accesorios/`).
- Cargar con `GLTFLoader` (`three/examples/jsm/loaders/GLTFLoader.js`); clonar con `SkeletonUtils.clone`.
- Pesos razonables: < 1-2 MB por modelo. Reducir o comprimir si pasa.
- Siempre con respaldo procedural si falla la carga. Los tests (Node) no cargan estos archivos.
- Los gestiona el Director (Opus). Ver `DIRECTIVES.md` y `TEAM.md`.

## Inventario y uso (O1)
- `caballos/caballo.glb`: Quaternius Horse. Huesos `Body, Neck1..3, Head, FrontUpperLegL...`, clips `AnimalArmature|Gallop` etc. Mira a +Z, 5.7 u → escala 0.5.
- `jinetes/hombre.glb` (Suit) y `jinetes/mujer.glb` (Adventurer): esqueleto `Hips, Chest, Head, UpperArmL...` (GLTFLoader quita los puntos de los nombres). 1.86 u de alto, sin clips.
- Código: `src/render/modelos.js` (carga, recoloreado, pose, mezcla de animaciones) y `buildRacerGLB` en `src/render/characters.js`.
- Revisión: `npm run captura [id]` o `?galeria&id=gyro&rot=1.57&vel=0`. Respaldo procedural: `?procedural`.
- `stands/caballero.glb` (Quaternius Knight, ~6 u de alto, clip `Idle`): base de Ball Breaker y 20th Century Boy. D4C y Tusk Act 4 usan `jinetes/hombre.glb` de un solo color; Scary Monsters (figura) usa `stands/raptor.glb`. Código: `figuraGLB`/`estaticoGLB` en `modelos.js`, `GLB` en `standFiguras.js`. Revisión: `?galeria&stands&id=d4c` (también `tusk4`).
- `caballos/bisonte.glb` (Quaternius Bull) y `decorado/carro.glb` (Medieval Village Cart): móviles de F6b. `geoMovil('bisonte'|'carruaje')` (modelos.js) los hornea en pose de galope a UNA geometría estática con color por vértice para `InstancedMesh` con `MATERIAL_MOVIL` (null si no cargaron → respaldo procedural). Revisión: `?galeria&moviles`.
- `obstaculos/{cactus,roca,pino,tronco,valla}.glb` (Quaternius Ultimate Nature / Medieval Village) y `decorado/carro.glb`: obstáculos de B2. `geoObstaculo(tipo)` (modelos.js) los hornea a una geometría con color por vértice, base en y=0, normalizada a la medida de la primitiva de respaldo (roca aplastada en Y, pino reducido). `obstaclesFx.js` los usa con `MATERIAL_MOVIL`. Revisión: `?galeria&obstaculos`.

## Retirados (2026-11-30, directiva estilo bloque)
- `caballo.glb`, `hombre.glb`, `mujer.glb`, `caballero.glb`, `carro.glb`: sustituidos por modelos de bloques por código (`src/render/bloque.js`, `caballoBloque.js`, `ciudadBloque.js`). El código `caballoGLB`/`jineteGLB`/`figuraGLB` queda como respaldo inactivo (pendiente de limpieza).
