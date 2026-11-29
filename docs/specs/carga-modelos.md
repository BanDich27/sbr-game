# Pantalla de carga y ciclo de vida de los modelos GLB (tareas [dev] que acompañan a O1)
Los .glb y su preparación son del Director (`src/render/modelos.js`, no tocar materiales ni poses). Esto es solo la lógica alrededor.

## D1 Pantalla de carga con progreso
- `main.js` ya muestra «Cargando caballos y jinetes…» mientras `precargarModelos()` resuelve. Añadir barra de progreso: `precargarModelos(timeout, onProgreso)` llama `onProgreso(cargados, total)` cuando termina cada archivo (añadir el parámetro en modelos.js es lo único permitido en ese archivo). Estilo de la carga: fondo oscuro, título «STEEL BALL RUN» y barra dorada; texto en español.
- Si se agota el tiempo (10 s) o falla algún modelo: aviso discreto «Modelos simplificados» 3 s en el menú.
## D2 No liberar geometría compartida
- `disposeModel` (`src/ui/menu.js`) llama `geometry.dispose()` en todo el árbol; las mallas clonadas con `SkeletonUtils.clone` comparten geometría con el original cargado. Saltar las mallas con `o.isSkinnedMesh` o con `o.geometry.userData.compartida` (marcarla en modelos.js al cargar). Liberar solo texturas de canvas (dorsal, cara).
## D3 Draw calls con GLB
- Con `?debug`, medir `renderer.info.render.calls` en la salida de la etapa 1 con 11 corredores y anotarlo en `docs/QA.md`. Si supera 450, el impostor (LOD) debe entrar a 45 u en lugar de 60 u (`game.js`, `lejos`).
## Criterios
- Build y tests en verde (los tests no cargan .glb). Cambiar de corredor 20 veces en el menú no hace crecer `renderer.info.memory.geometries` más de 5.
