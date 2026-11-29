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
