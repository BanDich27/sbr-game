# Modelos 3D (CC0)

Solo modelos `.glb` con licencia **CC0** (Quaternius, Kenney, Poly Pizza filtrando CC0...).
Cada archivo se anota en `CREDITS.md`: archivo, autor, pack, URL de origen y licencia.

- `public/models/<categoria>/<nombre>.glb` (p. ej. `caballos/`, `jinetes/`, `stands/`, `accesorios/`).
- Cargar con `GLTFLoader` (`three/examples/jsm/loaders/GLTFLoader.js`); clonar con `SkeletonUtils.clone`.
- Pesos razonables: < 1-2 MB por modelo. Reducir o comprimir si pasa.
- Siempre con respaldo procedural si falla la carga. Los tests (Node) no cargan estos archivos.
- Los gestiona el Director (Opus). Ver `DIRECTIVES.md` y `TEAM.md`.

## Inventario y uso (vigente)
- `obstaculos/{cactus,roca,pino,tronco,valla}.glb` (Quaternius Ultimate Nature / Medieval Village): obstáculos de B2/O10. `geoObstaculo(tipo)` (`src/render/modelos.js`) los hornea a una geometría con color por vértice, base en y=0, normalizada a la medida de la primitiva de respaldo (roca aplastada en Y, pino reducido). `obstaclesFx.js` los usa con `MATERIAL_MOVIL`. Revisión: `?galeria&obstaculos`.

## Retirados (2026-11-30, directiva estilo bloque)
- `caballo.glb`, `hombre.glb`, `mujer.glb`, `caballero.glb`, `carro.glb` (O12), `raptor.glb` (O13) y `bisonte.glb` (O14): sustituidos por modelos de bloques por código (`bloque.js`, `caballoBloque.js`, `ciudadBloque.js`, `criaturasBloque.js`). El código de carga GLB de jinetes, caballos y figuras se borró en O16.
- Revisión de los sustitutos: `?galeria&id=diego&dino` (raptor montado), `?galeria&stands` (figuras), `?galeria&moviles` (bisonte y carruaje).
