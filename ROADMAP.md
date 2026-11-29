# ROADMAP
Cada tarea lleva etiqueta de rol: `[dev]` Sonnet, `[opus]` Director, `[qa]` Haiku. Ver TEAM.md.
Las tareas hechas de las fases 1-6 están archivadas en `docs/historial-roadmap.md`. Specs en `docs/specs/` (lee `arquitectura.md` primero).
Objetivos de calidad permanentes: directivas «Que sea una bomba» (Roblox), fidelidad visual y modelos CC0 (los assets 3D son siempre `[opus]`).

## Fase 7: Pulido «que sea una bomba» (Director 2026-11-29, ordenado por valor)
Specs: `fase7-juice.md` (P1/P2/P6), `fase7-combos.md` (P3), `fase7-equipo.md` (P5), `fase7-musica.md` (P7), `fase7-calidad.md` (P8), `fase7-tutorial.md` (P10).
- [x] [opus] Ropa sobre el GLB: chalecos de Mountain Tim y Pocoloco, solapas de Magent y haori de Norisuke como paneles finos (adiós cajas); Hot Pants sin mochila (triángulos filtrados en `sinMochila`) y casco que deja ver la cara
- [x] [opus] Pose de Stand por personaje (`look.pose` + `POSES` en `modelos.js`: lazo, spray, bola, guardia, alegre, sereno, presidente, arena)
- [x] [opus] D3 Draw calls con GLB medidos con `?debug` (363 en la salida de E1 frente a 495 procedural): no hace falta bajar el impostor a 45 u. Ver `docs/QA.md`
- [x] [dev] P1 Cascos: color del polvo según terreno y salpicaduras en el agua (el polvo base y «¡ESQUIVA!» ya existen; absorbe F2b; respeta `reducirDestellos`) → `fase7-juice.md` §P1
- [x] [dev] P2 Estela en proyectiles (pool de cintas con el color del Stand) y sonido de fallo cuando un proyectil caduca sin acertar (absorbe C6b) → `fase7-juice.md` §P2
- [ ] [dev] P3 Combos de Stand: encadenar movimientos distintos (E/Q/F) en ≤ 1.5 s acertando sube el contador; x2 = +15 % de potencia, x3 = +30 % y Spin extra; letrero «¡COMBO x3!»; la IA difícil también encadena → `fase7-combos.md`
- [ ] [dev] P4 Resultados con recompensa animada: dólares y XP que cuentan hacia arriba, barra de rango que se llena, letrero «¡SUBES DE RANGO!» y resumen de la carrera (velocidad máxima, aciertos de Stand, partes, adelantamientos, mejor combo). Botón «Saltar» y respeta `reducirDestellos`
- [ ] [dev] P5 Equipamiento en el establo: 6 objetos comprables (espuelas, cantimplora, herraduras de acero, silla ligera, amuleto de rotación, catalejo), 2 ranuras, efectos en `Racer.mods`, guardado en el perfil + tests → `fase7-equipo.md`
- [ ] [dev] P6 Salida y llegada de película: barrido de cámara por la parrilla con nombre y dorsal de cada corredor (2.5 s, salta con cualquier tecla) antes de la cuenta atrás; cámara lenta 0.6 s (×0.3) cuando el jugador cruza la meta en un final ajustado (< 1 s del rival) → `fase7-juice.md` §P6
- [ ] [dev] P7 Música procedural de carrera por etapa con WebAudio (bajo + percusión al tempo del galope, escala por etapa), sube de intensidad en el último 20 % y en encuentros de jefe; volumen propio en opciones → `fase7-musica.md`
- [ ] [dev] P8 Calidad automática: si la media de FPS < 30 durante 5 s pasa a calidad baja (pixelRatio 1, niebla más cerca, impostor a 40 u, decorado al 60 %) con aviso «Calidad reducida»; opción «Automática / Alta / Baja» → `fase7-calidad.md`
- [ ] [dev] P9 Rendimiento por frame (une dos bugs de H14): H14 escrituras de estilo del HUD por frame (src/ui/hud.js, `update`): `this.movs` (borderColor, background, transform), `this.spin.style.boxShadow`/`background`, `this.ico.style` y la lectura `this.shout.textContent` se hacen cada frame sin comprobar cambio. Pasos: guardar el último valor y escribir solo si cambia. Prioridad baja. También: H14 arrays temporales por frame: src/render/standFx.js `update` (`KIND[id] || ['bola']`, `Object.keys(k)` por proyectil y `Object.entries(this.figs)`) y src/stands/standSystem.js (homing de proyectiles: `racers.filter().sort()` por proyectil y frame). Pasos: constantes precalculadas y buscar el rival objetivo con un bucle simple. Prioridad baja.
- [ ] [dev] P10 Tutorial contextual en la primera etapa del primer perfil: carteles cortos que salen cuando toca (sprint al ritmo, salto ante un obstáculo, E con rival a tiro, Q/F, golpe, R si se atasca), una vez cada uno, guardado en el perfil; se puede desactivar → `fase7-tutorial.md`
- [ ] [dev] P11 Dificultad con mundo abierto (era F9): ajustar `dificultad.js` (precisión σ, agresividad, `error` de salto) y la goma elástica medida con `tests/balance.mjs`; Fácil debe ganarse con cualquier corredor y Difícil exigir ritmo + Stand. Resultados en `docs/QA.md`
- [ ] [dev] P12 Bocadillos de Stand: al activar el definitivo o el Stand, el corredor dice su frase (p. ej. Gyro «¡Nyo-ho-ho!», Valentine «Dojyaaan»), máx. 1 cada 8 s por corredor y solo a < 40 u de la cámara (reutiliza los bocadillos de F7)
- [ ] [qa] Q1 Revisión visual y de rendimiento de las fases 4-7 (une O7 y G14): `npm run captura` de los 11 corredores, galería de Stands, carrera con `?debug` (draw calls, FPS), consola limpia y `?procedural`; anotar en `docs/QA.md`

## Ideas para fases siguientes (Director)
- [opus] Más clips CC0 del jinete (montar/cabalgar) si aparecen packs compatibles; figuras de Stand con piezas propias más fieles (Tusk Act 2-3).
- Modo «Carrera de jefes» (los 3 encuentros seguidos) y tabla de récords por modo.
- Mapa de la etapa a pantalla completa (tecla M) con la ruta recomendada y partes ya recogidas.

## Aparcado (historia: nada de historia hasta nueva orden)
- Eventos entre etapas (diálogos, decisiones)

## Bugs (QA)
- [ ] [dev] QA 2026-11-29 (af0ce21): `tests/hazards.mjs` no cubre el nuevo aviso de carruajes (`src/race/hazards.js`, `iniciaCarruajes`/`update`): ahora se activa cuando el primer corredor llega a `zona[0] - 0.05`, no al iniciar. Añadir comprobación: `hazards.aviso` vacío al inicio, `'carruajes'` al cruzar esa marca y `nAvisos` a 1 (sin repetir). Prioridad baja.
- [ ] [dev] Récords de Contrarreloj mezclados con la campaña (src/ui/hud.js + src/records.js): `mejorTiempoEtapa` es global (no separa dificultad ni corredor) y el fantasma usa el modelo del corredor actual aunque el récord lo marcó otro. Decidir si es diseño; si no, guardar la clave por dificultad/corredor.
- [ ] [dev] Retardos de audio tras pausa (src/audio.js, `retardo`/`suspender`): `suspender(true)` cancela los pitidos pendientes, pero un `evento('meta'|'alerta'|'bloqueo')` llamado con el juego ya pausado (o después de `hud.onFin`, que llama a `suspender(true)`) programa timers nuevos que sonarán al reanudar. Comprobar en `game.js` (`pausar`, `hud.fanfare`) si ocurre y, si sí, ignorar `retardo` mientras esté suspendido (flag). Prioridad baja. Verificar antes con el test de `tests/audio.mjs`.
- [ ] [dev] `StandFx._anillo` (src/render/standFx.js, commit 108dc6d): el `reduce` con valor inicial `this.aura[0]` evita el TypeError de array vacío, pero si el pool está vacío devuelve `undefined` y el llamador falla al leer `.visible`. Añadir guarda explícita (p. ej. crear un anillo de reserva o no activar el aura si `this.aura` está vacío) y un test en `tests/render.mjs`. Prioridad baja.
- [ ] [dev] QA 2026-11-29 (496e7b1): estela de proyectil (`StandFx`, src/render/standFx.js, pool `cintas`): al recibir `!p` se pone `cl.userData.n = 0` pero no `cl.userData.c = 0`. Al reutilizar la cinta, los primeros frames (n=2..5) leen `h[0..n-1]` en vez de las posiciones recién escritas, así que la estela une el proyectil nuevo con puntos viejos. Pasos: añadir `cl.userData.c = 0` junto a `cl.userData.n = 0` y un test en `tests/stands.mjs` que lance dos proyectiles seguidos desde posiciones distintas y compruebe que los 2 primeros puntos de la cinta coinciden con la posición nueva. Prioridad media (visual).
