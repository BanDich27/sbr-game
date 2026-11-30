# Modelos 3D (CC0)

Solo modelos `.glb` con licencia **CC0** (Quaternius, Kenney, Poly Pizza filtrando CC0...).
Cada archivo se anota en `CREDITS.md`: archivo, autor, pack, URL de origen y licencia.

- `public/models/<categoria>/<nombre>.glb` (p. ej. `caballos/`, `jinetes/`, `stands/`, `accesorios/`).
- Cargar con `GLTFLoader` (`three/examples/jsm/loaders/GLTFLoader.js`); clonar con `SkeletonUtils.clone`.
- Pesos razonables: < 1-2 MB por modelo. Reducir o comprimir si pasa.
- Siempre con respaldo procedural si falla la carga. Los tests (Node) no cargan estos archivos.
- Los gestiona el Director (Opus). Ver `DIRECTIVES.md` y `TEAM.md`.

## Inventario y uso (vigente)
- Ninguno. Todo el arte es de bloques por código.

## Retirados (2026-11-30, directiva estilo bloque)
- `obstaculos/{cactus,roca,pino,tronco,valla}.glb` (O19): sustituidos por bloques horneados (`obstaculoGeo` en `src/render/escenarioBloque.js`). Revisión: `?galeria&obstaculos` y `?galeria&escenario=N`.
- `caballo.glb`, `hombre.glb`, `mujer.glb`, `caballero.glb`, `carro.glb` (O12), `raptor.glb` (O13) y `bisonte.glb` (O14): sustituidos por modelos de bloques por código (`bloque.js`, `caballoBloque.js`, `ciudadBloque.js`, `criaturasBloque.js`). El código de carga GLB de jinetes, caballos y figuras se borró en O16.
- Revisión de los sustitutos: `?galeria&id=diego&dino` (raptor montado), `?galeria&stands` (figuras), `?galeria&moviles` (bisonte y carruaje).
