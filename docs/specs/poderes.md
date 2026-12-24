# Spec: poderes, gradas y acabado (2026-12-24, encargo directo del jefe: «mejora los gráficos, las gradas, tono profesional y poderes divertidos y guapos»)

**Idea:** usar un poder siempre da algo. Acertar es un **derribo** (turbo, 2 herraduras, −20 % de recarga) y se encadena (¡DOBLE!, ¡TRIPLE!…). Mismas tres teclas: E, Q y F.

| Regla | Dónde |
|---|---|
| Lo propio de cada poder son **campos de datos** (`rebote`, `bumeran`, `embestida`, `orbita`, `arrolla`, `pisoton`, `onda`, `coloso`, `tornado`, `iman`, `estela`, `tirachinas`, `ruleta`, `turbo`) | `src/data/stands.js` |
| Su lógica, pura y con tests | `src/stands/arsenal.js` · `tests/arsenal.mjs` |
| Al jugador no se le gasta un poder de contacto si no hay nadie a tiro; una marca en el suelo señala a quién daría | `StandSystem.blanco`, `blancoSuelo` en `game.js` |
| Correr bien recarga: herradura −0,25 s, derrape con turbo −1,2 s | `StandSystem.recarga` |
| Los rivales usan la versión rebajada (`ia: {…}`) | `src/data/stands.js` |
| Texto corto de cada poder (menú) | `EXPLICA` en `src/data/stands.js` |

**Efectos.** `render/vfx.js` es el motor (partículas, sellos, columnas, escudos y cintas por GPU, pools fijos, una paleta por poder en `PALETA`); `render/poderesFx.js`, las recetas; `ui/cine.js`, la franja del definitivo, los derribos, la llegada y la tarjeta de etapa; `ui/hudPoderes.js`, las fichas con dibujo (en el móvil son los botones).

**Gradas.** `render/gradas.js`: tribunas de 7 filas con tejadillo por bioma, público animado en el shader (`uEmo` = entusiasmo; `uFoco` = salta más quien tiene cerca al jugador), torre de jueces, banderas, globos, corrillos en los sprints y el coso de la Arena. Lo que está a > 480 u no se dibuja. `despejar()` quita el decorado que caiga encima.

**Acabado.** `render/post.js`: resplandor, oclusión, rayos de sol, color por etapa (`LOOK`), viñeta, estela de velocidad y ondas de choque. Niveles 2 (PC) / 1 (móvil) / 0; en automático baja solo un escalón si va a < 45 FPS durante 2,5 s, antes de tocar resolución o sombras. Opción «Efectos de cine».

**Comprobar.** `npm run equilibrio` (puestos con y sin poderes), `scripts/foto-poderes.mjs`, `scripts/foto-vista.mjs` (cámara libre), `scripts/foto-llegada.mjs`.

**No tocado:** modelos de personajes y de Stands.
