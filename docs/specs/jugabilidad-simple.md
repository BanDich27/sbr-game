# Spec: jugabilidad más simple y divertida (directiva 2026-12-01) — Fase 20 «JS»

Objetivo: entender el juego en 10 s y divertirse desde el primer minuto. **Ante la duda, lo más simple.**

## Diagnóstico: hoy hay 15 teclas en carrera
W, A/D, Shift (esprintar + minijuego de ritmo que penaliza), Espacio, E (pulsar o **mantener para apuntar con carga**), Q, F, G, V/clic (golpe), C (bloquear), X (dash), H (Poder Santo), R (recolocar), Tab (mapa), P/Esc, M. En táctil, 14 botones. Muchos sistemas solapados (golpe genérico + melee de Stand, bloqueo + Stand defensivo, dash + Stands de movilidad).

## Esquema nuevo (carrera, todos los modos salvo Arena)
| Tecla | Acción | Notas |
|---|---|---|
| W / ↑ (o galope automático) | Galopar | igual |
| A D / ← → | Girar | igual |
| Shift (mantener) | Esprintar | gasta resistencia; **sin minijuego de ritmo** |
| Espacio | Saltar | igual |
| E | Habilidad 1 del Stand | **pulsar** (sin mantener/cargar); apuntado automático |
| Q | Habilidad 2 del Stand | la elegida por Stand (tabla) |
| F | Definitiva | solo con la barra de Spin llena; brilla cuando está lista |
| Tab / P·Esc / M | Mapa / Pausa / Silencio | sin cambios (no cuentan como «de juego») |

Total de juego: **7 teclas** (antes 13). Táctil: ◀ ▶ | » ⤒ E Q ★ 🗺 = 8 botones (antes 14).

## Qué se quita o fusiona (ordenado por valor)
1. **Q/F/G → Q + F(definitiva)**. Cada Stand pasa a 2 habilidades + definitiva (lo que pedía la directiva de roles). El movimiento descartado queda en datos (no se borra; tests de movesets siguen), pero el jugador y la IA no lo usan.
2. **Minijuego de ritmo del galope** (Shift al compás): fuera. Era invisible para quien no lo conocía y castigaba («Fuera de ritmo» + resistencia). El Spin que daba se compensa con Spin por adelantar (+0.05) y por golpe de Stand acertado (ya existe: revisar cifras para que la definitiva se llene ≈ 1 vez por carrera de 2-3 min).
3. **Apuntar manteniendo E + carga**: fuera. E dispara al instante al rival más cercano en un cono de ±35° delante a ≤ 90 u (si no hay, recto). Los proyectiles teledirigidos siguen igual.
4. **Golpe (V/clic), bloqueo (C) y dash (X)** en carrera: fuera. El melee lo hacen los Stands de melee; la defensa, los defensivos; la movilidad, Q/definitiva. **En la Arena se mantienen** (es el modo de combate; su ayuda los muestra solo allí).
5. **Poder Santo (H)**: automático al juntar la 3.ª parte (aviso grande + sonido + aura), sin tecla.
6. **Recolocar (R)**: automático si estás atascado (> 2.5 s a < 2 u/s queriendo avanzar, o fuera de límites/agua profunda) → `recolocar` a `r.seguro` con «¡De vuelta!». R se queda como tecla oculta (no aparece en ayuda ni HUD).
7. **HUD mínimo**: en carrera solo posición, distancia a meta + brújula, resistencia, Spin y los 3 botones E/Q/F con su icono de rol. Objetivos, contratos, némesis, rachas y retos pasan a avisos breves (≤ 2 s, máx. 1 a la vez, cola); opción «HUD completo» en Opciones para quien lo quiera.
Se mantienen: resistencia (es la gestión del caballo), salto (obstáculos), Spin/definitiva, rutas.

## Habilidad Q por Stand (la que mejor complementa a E y se nota)
| Stand | E | Q (nuevo) | se deja de usar |
|---|---|---|---|
| Tusk | Uñas giratorias | Agujero giratorio (acelerón) | Ráfaga (igual que E) |
| Ball Breaker | Esfera de acero | Rotación curativa | Doble esfera |
| Scary Monsters | Zarpazo | Forma raptor | Mordisco (el zarpazo en forma raptor ya muerde) |
| Oh! Lonesome Me | Desmontar | Lazo | Trocearse |
| 20th Century Boy | Armadura (refleja) | Contragolpe | Armadura móvil |
| Cream Starter | Curar (ahora también `limpiar`) | Nube de carne (trampa) | Sellar heridas (fusionado en Curar) |
| Hey Ya! | ¡Tú puedes! | Mira esa piedra | Ánimo |
| D4C | Entre mundos | Pasar a otro mundo | Otro yo |
| Wrecking Ball | Wrecking Ball | Rebote | Bola doble |
| Sandman | Cuchilla de arena | Zancada | — |
| Norisuke | Rebufo largo (E pasa a activa) | Respiro | pasivo |
Datos: campo `q` en cada entrada de `STANDS` = índice del movimiento (1 o 2) que va a Q. Función pura `movimientosJugables(standId)` → `[E, Q, definitiva]`.

## Feedback por acción (cada pulsación se ve, se oye y se lee)
Tabla `FEEDBACK` en `src/ui/feedback.js`: `{ accion: { sonido, particula, texto } }` para E, Q, F, salto, esprint (inicio), impacto dado, impacto recibido, adelantar, Santo, recolocar, habilidad no lista (sonido sordo + «Recargando»). Texto ≤ 2 palabras, en español. Habilidad en recarga: el botón se oscurece con anillo de cuenta atrás.

## Ritmo y dificultad
- Arranque: cuenta atrás de 3 s con banda de 4 iconos «W galopa · Shift esprinta · Espacio salta · E Stand»; presentación de etapa y resultados se saltan con cualquier tecla/toque; «Siguiente» con Enter/Espacio.
- Dificultad progresiva en campeonato: ritmo de rivales 0.88 en E1 → 1.0 en E7 (lineal) sobre la dificultad elegida; rebufo suave si el jugador va > 150 m detrás del 3.º (máx. +6 % velocidad, nunca por delante del 1.º).

## Restricciones
- Los tests actuales siguen verdes: si un test comprueba un sistema quitado del jugador (ritmo, golpe en carrera), se adapta para comprobar la nueva regla, nunca se borra sin sustituto. Modo campeonato, eliminatoria y Arena siguen funcionando (e2e).
- Opciones guardadas con teclas antiguas: `leerOpciones` migra (`mov3` se ignora; `ult: 'KeyG'` → `'KeyF'`; si F choca con otra tecla, vuelve a los valores por defecto).
- Cada tarea JS = 1 sesión de Sonnet; un commit por tarea.

## Tareas (ROADMAP Fase 20), orden por valor
JS1 teclas E/Q/F + datos `q` → JS2 sin ritmo → JS3 apuntado automático → JS4 táctil reducido → JS5 IA con el moveset reducido + equilibrio → JS6 sin golpe/bloqueo/dash en carrera → JS7 HUD mínimo → JS8 arranque en 10 s → JS9 Santo automático → JS10 recolocar automático → JS11 feedback por acción → JS12 dificultad progresiva.
