# Modelos 3D (CC0)

Solo modelos `.glb` con licencia **CC0** (Quaternius, Kenney, Poly Pizza filtrando CC0...).
Cada archivo se anota en `CREDITS.md`: archivo, autor, pack, URL de origen y licencia.

- `public/models/<categoria>/<nombre>.glb` (p. ej. `caballos/`, `jinetes/`, `stands/`, `accesorios/`).
- Cargar con `GLTFLoader` (`three/examples/jsm/loaders/GLTFLoader.js`); clonar con `SkeletonUtils.clone`.
- Pesos razonables: < 1-2 MB por modelo. Reducir o comprimir si pasa.
- Siempre con respaldo procedural si falla la carga. Los tests (Node) no cargan estos archivos.
- Los gestiona el Director (Opus). Ver `DIRECTIVES.md` y `TEAM.md`.
