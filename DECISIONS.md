# Registro de decisiones (la IA añade entradas aquí)

- 2026-11-29: Stack Three.js + Vite, despliegue en GitHub Pages. Motivo: ligero, sin servidor, ideal para ejecuciones autónomas en la nube.
- 2026-11-29: Aventura por etapas en 3D low-poly con assets procedurales para evitar problemas de copyright.
- 2026-11-29 (Director): Lista final de 10 Stands = la propuesta del jefe. 7 son habilidades de corredores; D4C, Mandom y Catch the Rainbow son peligros de etapa porque Valentine, Ringo y Blackmore no corren. Motivo: respetar el roster pedido sin combates.
- 2026-11-29 (Director): Sandman, Wekapipo y Norisuke no tienen Stand del Top 10 → técnicas propias (Carrera a pie, Wrecking Ball, Rebufo). Valentine no se añade como corredor.
- 2026-11-29 (Director): Jugador y rivales comparten la clase `Racer`; la entrada viene de teclado o de la IA. Datos en `src/data/` sin Three.js para poder testearlos en Node.
- 2026-11-29 (Director): Rivales del ROADMAP antiguo (Johnny, Gyro, Diego, Valentine) sustituidos por el roster de 10 de la directiva.
- (2026-11-29) Etapa 1: escala x1.5 del trazado (~2200 u) y velocidad base 14+8*vel para que la carrera dure ~2 min. Jugador provisional = Johnny hasta el menú.
- (2026-11-29) Fin de carrera: termina cuando llega el primero (race.some(finished)).
- 2026-11-29 (Director): Directiva "Valentine corre": Funny Valentine es el 11º corredor (dorsal P-1, stats equilibradas 0.75) jugable y rival IA en todas las etapas. D4C pasa de peligro de etapa a habilidad activa (tecla E/IA) con primitiva nueva `swap`: intercambia posición con el rival de delante a ≤30 u, invuln 1 s, stun rival 0.5 s, cooldown 16 s. Motivo: identidad de D4C (saltar entre mundos paralelos) sin combate. Se elimina el peligro D4C de la etapa final; quedan 2 peligros (Mandom, Catch the Rainbow). Sustituye a la decisión anterior "Valentine no se añade como corredor".
- 2026-11-29 (Director): Etapas: 5 etapas en `src/data/stages.js` con `terreno` y `decor`; GC por puntos 10-8-6-5-4-3-2-1 (9º-11º: 0), desempate por tiempo total. Spec `docs/specs/stages.md`.

## 2026-11-29 · Pulido y guardado (Dev)
- Pulido visual: solo polvo (Points). Cielo dinámico y sombras en tiempo real descartados: coste en móvil sin aportar jugabilidad.
- '¡A CORRER!' sobrescribe el campeonato guardado sin aviso (opción más simple). El Director puede pedir confirmación.
- Parrilla: el jugador sale en la fila trasera (z=0, rivales por delante) para que la salida esté dentro de la pista.

## 2026-11-29 · Director: Fase 2 (pulido de carreras)
- ROADMAP repuesto con 12 tareas [dev] dentro de la directiva vigente (carreras + personajes + Stands). Orden por valor: justicia del resultado/GC > dificultad > legibilidad (minimapa/tabla) > identidad de Stands > recompensa (campeón) > calidad de vida (pausa/opciones, recuperación) > sensación (cámara, audio) > rendimiento.
- Fin de carrera: se mantiene "termina al llegar el jugador" (no hacer esperar), pero los rivales sin llegar reciben tiempo estimado por distancia restante y velocidad, en vez de `ganador + 30` fijo, que igualaba a todos en la GC y hacía inútil el desempate por tiempo.
- Dificultad: 3 niveles en datos (`src/data/dificultad.js`) con rampa por etapa; Normal reproduce el comportamiento actual para no romper tests. Se guarda en el campeonato.
- "¡A CORRER!" con guardado existente: se pedirá confirmación con diálogo propio (sustituye la decisión del Dev de sobrescribir sin aviso).
- Accesibilidad: opción "reducir destellos" (Mandom, sacudida de cámara) y HUD grande. Sin `confirm()`/`alert()` nativos.
- Specs nuevos: `dificultad.md`, `hud-minimapa.md`, `stand-fx-v2.md`, `campeon.md`, `pausa-opciones.md`.
- Revisión de código: sin bugs críticos abiertos. Observado que "Repetir" permite repetir etapa sin límite antes de registrar (aceptado: juego casual).

## 2026-11-29 · Rendimiento (Dev)
- `setPixelRatio(min(dpr, 2))` y contador `?debug` (FPS, draw calls, triángulos) añadidos. Los contornos de los corredores ya van fusionados por material (`mergeStatic`), por lo que ocultarlos a distancia no es posible sin deshacer la fusión; descartado (el coste ya es ~3-5 draw calls por corredor).
