# ROADMAP
Cada tarea lleva etiqueta de rol: `[dev]` Sonnet, `[opus]` Director, `[qa]` Haiku. Ver TEAM.md.
Las tareas hechas de las fases 1-7 están archivadas en `docs/historial-roadmap.md`. Specs en `docs/specs/` (lee `arquitectura.md` primero).
Objetivos de calidad permanentes: directivas «Que sea una bomba» (Roblox), fidelidad visual y modelos CC0 (los assets 3D son siempre `[opus]`).

## Fase 8: Clímax, variedad y legibilidad (Director 2026-11-29, ordenado por valor)
Specs: `fase8-legibilidad.md` (S1/S2/S12), `fase8-jefe-d4c.md` (S3), `fase8-etapas-eventos.md` (S4/S5), `fase8-logros-modos.md` (S6/S7), `fase8-accesibilidad.md` (S9).
- [x] [dev] S1 Bocadillos y avisos sin saturación: módulo puro `src/ui/charla.js` (máx. 2 bocadillos, prioridad Stand > adelantamiento, silencio los 5 primeros s, enfriamiento 1.2 s), ocultar a < 6 u de cámara, escala acotada y cola de avisos centrales + `tests/charla.mjs` → `fase8-legibilidad.md` §S1
- [x] [dev] S2 Presentación de parrilla legible: 4 tarjetas (3 rivales destacados + jugador) de 0.8 s con cámara interpolada, tarjeta DOM con nombre/dorsal/Stand/caballo, sin mira ni bocadillos; `elegirPresentados` puro con test → §S2
- [x] [dev] S3 Jefe final D4C en Nueva York: clones (solo el verdadero recibe daño), intercambio en cono con aviso, carga con bandera bloqueable; vida por dificultad, premio y «¡DOJYAAAN!» + tests → `fase8-jefe-d4c.md`
- [x] [dev] S4 Dos etapas nuevas antes de Nueva York (Río Misisipi con barro y vados; Lago Michigan con hielo resbaladizo y nieve), campaña de 7 etapas y migración de récords de la etapa 5 a la 7 → `fase8-etapas-eventos.md` §S4
- [ ] [dev] S5 Eventos nuevos: tren de vapor en las Llanuras (aviso, silbato, huecos entre vagones), tormenta de arena con viento lateral en Arizona y abrevaderos que recuperan resistencia en todas las etapas + tests → §S5
- [x] [dev] S6 Logros: 15 logros con premio en dólares, guardados en el perfil, letrero «¡LOGRO!» en resultados y panel en el menú + `tests/logros.mjs` → `fase8-logros-modos.md` §S6
- [ ] [dev] S7 Modo «Carrera de jefes» (4 encuentros seguidos, cronometrado) y récords por `modo|dificultad|etapa` con fantasma del corredor que lo marcó (absorbe el bug de récords de Contrarreloj mezclados con la campaña) → §S7
- [x] [dev] S8 Balance de Normal: hoy el bot «jugador medio» gana 0/6 en Normal (P11, `docs/QA.md`). Objetivo con `tests/balance.mjs`: Fácil ≥ 4/6, Normal 1-3/6, Difícil 0-1/6, ajustando la goma elástica y `dificultad.js`; resultados en `docs/QA.md`
- [~] [dev] S9 (parcial: escala HUD y daltónico hechos; faltan remapeo, minimapa con formas y subtítulos) Accesibilidad: remapeo de teclas, modo daltónico (barras, mira y minimapa con formas), escala del HUD 80-140 % y subtítulos de sonidos clave → `fase8-accesibilidad.md`
- [ ] [dev] S10 Mapa de la etapa a pantalla completa (tecla Tab, pausa la carrera fuera de campaña; en campaña solo se superpone): ruta, camino, ríos, partes pendientes, jefe, abrevaderos y posición de rivales; reutiliza `src/ui/minimap.js`
- [ ] [dev] S11 Rendimiento en calidad baja (pendiente de P8 en DECISIONS): impostores a 40 u ya existen; faltan decorado al 60 %, polvo/estelas al 50 %, sin sombras de decorado y tope de 3 bocadillos/etiquetas; medir draw calls con `?debug` antes/después en `docs/QA.md`
- [x] [dev] S12 Pulido del HUD: nombre del movimiento en el botón E, mira oculta en la cuenta atrás y etiquetas de nombre solo de los 4 rivales más cercanos con fundido de 30 a 50 u → `fase8-legibilidad.md` §S12
- [ ] [dev] S13 Prueba de humo en navegador: `npm run e2e` (Playwright, fuera de `npm test`) que abre la carrera, salta la presentación, acelera 5 s, pulsa E/Q y falla si hay errores de consola o FPS = 0; usar el mismo arranque que `scripts/captura.mjs`
- [ ] [dev] B1 Lote de bugs bajos de QA (uno por commit si hace falta):
  - `tests/hazards.mjs`: aviso de carruajes (`hazards.aviso` vacío al inicio, `'carruajes'` al cruzar `zona[0] - 0.05`, `nAvisos` = 1).
  - `src/audio.js`: `retardo` ignorado mientras esté suspendido (flag), con test en `tests/audio.mjs`.
  - `src/audio.js` `Musica.tick`: `if (this.sig < c.currentTime) this.sig = c.currentTime;` antes del while (sustituye el umbral de 0.3 s).
  - `src/ui/menu.js`: `openOptions` desde el establo pasa `() => sfx.aplicar()` como `onChange`.
  - `StandFx._anillo`: guarda si `this.aura` está vacío + test en `tests/render.mjs`.
  - `tests/stands.mjs`: homing apunta al rival más adelantado (3 corredores); `tests/options.mjs`/`tests/tutorial.mjs`: opción `consejos` y `vistos` inválidos.
- [x] [opus] O8 Figuras de Stand más fieles: Tusk Act 2-3 con piezas propias y Hey Ya! a 1.5× (casi invisible en la galería de Stands); revisar con `npm run captura`. Hecho: Act 2 (pera con cola en espiral, cuerno-gorro, brazos que disparan uñas) y Act 3 (sin piernas, cresta barrida, uña en el dedo que apunta, agujero de gusano detrás); Hey Ya! 0.9 con sonrisa; galería `?galeria&stands&id=tusk2|tusk3`
- [x] [opus] O9 LOD intermedio del GLB (25-60 u): con GLB la salida dibuja ~133 000 triángulos (frente a 54 000 en procedural); versión reducida de caballo/jinete para rivales medios. Hecho: `conLOD` (modelos.js), malla reducida desde 14 u; salida 133k -> 109k tris (85k si todos reducidos); `?galeria&id=X&reducido`

## Ideas para fases siguientes (Director)
- [opus] Más clips CC0 del jinete (montar/cabalgar) si aparecen packs compatibles.
- Rival némesis: el rival que más veces te adelanta en la campaña recibe icono y diálogos propios; ganarle da bonus.
- Desafíos semanales con reglas especiales (sin Stand, solo campo a través) generados por fecha.

## Aparcado (historia: nada de historia hasta nueva orden)
- Eventos entre etapas (diálogos, decisiones)

## Bugs (QA)
- [x] [dev] QA-1 (baja) `src/game.js` `start()`: reiniciar `avisoP = 0; avisoT0 = -1e9` junto a `avisoEl.style.opacity = 0`; hoy un reintento puede suprimir un aviso de prioridad menor durante hasta 600 ms.
- [ ] [dev] QA-2 (baja) `aviso()` no encola: S1 promete «cola de avisos centrales», pero un aviso de menor prioridad dentro de 600 ms se descarta sin mostrarse después. Elegir: encolarlo o dejar el descarte y anotarlo en `DECISIONS.md`.
- [x] [dev] QA-3 (media) `src/ui/hud.js` bloque de recompensa (~l. 159-163): en contrarreloj `rec` se pone a 0, pero `comprobarLogros(...)` se sigue llamando y los logros pagan `premio` en dólares. Contrarreloj debe ser sin premio: no llamar a `comprobarLogros` en ese modo (o no sumar `premio`) y anotarlo en `DECISIONS.md`. Añadir a `tests/logros.mjs` la comprobación que corresponda.
- [x] [dev] QA-4 (baja) `src/perfil.js` `leerPerfil()`: el filtro de `logros` acepta valores `""` (`typeof v === 'string'`). Como `!logros[id]` es entonces `true`, un perfil corrupto vuelve a cobrar el premio de ese logro. Filtrar también valores vacíos (`typeof v === 'string' && v.length > 0`) y añadir caso a `tests/logros.mjs` o `tests/perfil.mjs`.
- [x] [dev] QA-5 (media) `src/race/jefes.js` `updateD4c()`: `if (c < 5) this.colocar(...)` deja al jefe sin recolocar durante la carga de bandera (c 5-7) y la recuperación (c 7-9). Medido con `node` (jugador lejos): el jefe queda a 11.6 u del centro de pista con mitad de ancho 7 durante ~2.5 s y vuelve de golpe al llegar a c=0. Arreglo: recolocar también tras la carga (p. ej. volver a `colocar` en c 7-9 con interpolación) y añadir a `tests/jefes.mjs` la comprobación de distancia al centro ≤ ancho/2 en c 7-9.
- [x] [dev] QA-6 (baja-media) `src/game.js` `crearJefeMesh()` y `frame()`: la barra de vida tiene 3 segmentos y se muestra con `i < j.vida`. D4C tiene 4/6/8 PV, así que con 6 u 8 PV la barra no baja hasta quedar en 2 PV o menos y los primeros golpes no se ven. Arreglo: crear tantos segmentos como `vidaMax` (o escalar la barra) y añadir caso en `tests/jefes.mjs`.
- [ ] [dev] QA-7 (baja) `src/race/jefes.js` `updateD4c()`: al tocar un clon emite `jefeGolpe`, y el HUD muestra «¡GOLPE!» aunque el comentario dice «sin daño». Arreglo: usar un tipo de evento propio (p. ej. `destello`) o no mostrar texto de golpe.
- [x] [dev] QA-8 (baja, sin verificar en navegador) `src/game.js` `frame()`: el pool `cloneMeshes` solo se actualiza si `j?.clones`. Si la carrera termina con un clon visible (jefe 'activo' y sin updates), el último frame puede quedar congelado en pantalla. Arreglo: ocultar el pool cuando `race.state !== 'carrera'` o no haya jefe.
- [x] [dev] QA-9 (media) S4 no migra la campaña guardada: `storage.js` (`sbrSave`) y `sbrCamp` guardan `camp.etapaActual` sin versión. Una campaña a mitad guardada en la etapa índice 4 (antigua «Nueva York», hoy índice 6) reanuda en «Río Misisipi» y el jugador juega dos etapas nuevas antes de Nueva York. Arreglo: si el guardado no lleva `versionEtapas`, sumar 2 a `etapaActual` cuando sea >= 4 y marcar la versión (en `save.get()` y al leer `sbrCamp`); añadir caso a `tests/records.mjs` o un test nuevo de guardado.
