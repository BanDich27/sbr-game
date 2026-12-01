# Fase 21: que se entienda, que se sienta y que vaya fluido (Director 2026-12-01, tras R8)

Capturas de R8 en `capturas/r8/` (390×844, roles defensivo y apoyo) y `capturas/salto-e1-*.png` (`ETAPA=1 node scripts/captura-salto.mjs`).
Regla común: ninguna tarea añade teclas ni sistemas nuevos (directiva de simplicidad); cada AC incluye `npm run build && npm test` en verde.

## BB1 Cola de avisos centrales (bug visto en R8)
Hoy se pisan textos grandes del centro: «¡YA!» con «SPRINT a 300 m» (E2/E7 en rápida), «¡Nube de carne!» con «¡DOBLE! +5% Spin», «¡Armadura!» con el consejo.
- Función pura `colaAvisos(estado, nuevo, t)` en `src/ui/avisos.js`: dos carriles, **grande** (cuenta atrás, nombre de habilidad, ¡YA!, evento) y **pequeño** (sprint a 300 m, racha, +Spin); un aviso por carril a la vez; duración mínima 0.6 s antes de reemplazarlo; prioridad (cuenta atrás > evento > habilidad > racha > sprint); lo que no cabe espera ≤ 1.5 s y si no, se descarta.
- Carril pequeño 1 línea por debajo del grande (nunca la misma `top`); en vertical, el consejo (`consejoEl`) se oculta mientras haya aviso grande.
- AC: test puro (¡YA! + sprint → sprint sale después; dos habilidades seguidas → la 2.ª reemplaza tras 0.6 s; descarte a 1.5 s); capturas 1280×720 y 390×844 con `captura-salto.mjs` y `captura-stands.mjs` sin textos montados.

## BB2 Táctil sin botones duplicados
En 390×844 se ven a la vez los círculos E/Q/F del HUD (izquierda) y los botones táctiles Q/E (derecha); las etiquetas «Contragol.» y «Muralla» se juntan encima de los círculos.
- En táctil: los botones táctiles E/Q/F (F solo con el Spin lleno, latiendo) llevan el anillo de recarga (`conic-gradient` con la fracción de `ready`) y el nombre corto debajo (≤ 7 caracteres); los círculos del HUD se ocultan (`body.tactil`). En escritorio no cambia nada.
- Revierte la causa de QA-194 (los círculos se mantenían porque el táctil no tenía anillo).
- AC: captura 390×844 con un solo juego de botones; e2e táctil sin errores; test de la fracción de recarga.

## BB3 Menú con 3 modos a la vista
El menú lista 9 modos en fila; en móvil quedan debajo del pliegue y abruman.
- A la vista: **Campeonato**, **Contrarreloj** (con el selector de etapa) y **Desafío del día**. El resto tras un botón «Más modos ▸» que despliega los demás (recordado en `localStorage`).
- Móvil: «¡A CORRER!» fijo abajo (`position:sticky; bottom:0`) y el selector de modo justo encima, visibles sin desplazar en 390×844.
- AC: captura `menu-movil.png` (de `captura-stands.mjs`) con los 3 modos y el botón visibles; e2e `menu` verde.

## BB4 Rendimiento medido en móvil (cierra AA6, Y5, X10b y V11)
- Contador fiable: con `?debug`, `renderer.info.autoReset = false` y `info.reset()` una vez por frame, para sumar TODAS las `render()` del frame (sombras, escena, minimapa). Hoy la cifra salta de 75 a 212 entre capturas parecidas.
- `scripts/perf-movil.mjs`: Chromium headless, viewport 390×844 con `hasTouch`, `Emulation.setCPUThrottlingRate` = 4 por CDP, 20 s de carrera con W pulsada en E1, E4 y E7 (eliminatoria, 11 corredores): FPS medio, ms del frame p95, draw calls y triángulos medios. Tabla en `docs/QA.md`.
- Solo si E1 pasa de 320 draw calls: ampliar `fusionar()` de `render/bloque.js` para unir también las piezas con la MISMA `material.map` bajo el mismo pivote (conservando `uv`). Excepción a la propiedad de assets anotada en DECISIONS: se toca la utilidad, no las piezas ni sus colores; captura `?galeria&id=johnny&cerca` antes/después idéntica.
- AC: tabla en QA.md; AA6/Y5/X10b/V11 marcadas con referencia a BB4.

## BB5 El salto del barranco se siente
El salto de N4a apenas se nota y nadie sabe que existe.
- Consejo una sola vez (tutorial, cualquier etapa): a ≤ 60 u de una rampa y mirando hacia ella → «Rampa: llega a tope (Shift) y vuela el barranco». Entra en `siguienteConsejo` como `rampa`.
- Al despegar: FOV +8 durante el vuelo (suavizado), texto pequeño «¡SALTO!» (carril pequeño de BB1) y sonido de viento; al aterrizar al otro lado «+N m» = metros ahorrados frente al puente/paso más cercano (función pura `metrosAhorrados(track, banda, u)`); si cae, «¡Al barranco!» y golpe sordo.
- AC: tests puros de `metrosAhorrados` (> 0 en E2/E4/E6) y del consejo; captura `captura-salto.mjs` en vuelo.

## BB6 Primera partida amable y dificultad que se sugiere
- Perfil nuevo (0 carreras terminadas): dificultad por defecto «Fácil» en el menú; tras el primer podio en Fácil, el menú muestra una vez «¿Listo para Normal?» sobre el selector (un clic la cambia). Tras 3 carreras seguidas fuera del podio en Normal, sugiere Fácil (sin forzar).
- Función pura `sugerirDificultad(perfil, dif)` → `null | 'facil' | 'normal' | 'dificil'`.
- AC: test puro (nuevo → facil; podio en fácil → normal; 3 fuera de podio → facil; sin repetir la sugerencia ya mostrada).

## BB7 Ambiente sonoro por bioma (WebAudio, sin archivos)
- `src/audio/ambiente.js`: un bucle por etapa con ruido filtrado: olas (E1, paso bajo modulado a 0.12 Hz), viento (E2 desierto y E3/E6 montaña/invierno, paso banda que sube con la velocidad), ranas/grillos (E5, chirridos cortos aleatorios), llanura (E4, viento suave + pájaros ocasionales) y ciudad (E7, campana lejana y cascos cada pocos segundos). Volumen ≤ 0.15 del maestro, fundido de 1 s al empezar/acabar; respeta el volumen de efectos y la pausa.
- Función pura `ambientePorEtapa(stage)` → `{ capas: [...] }`.
- AC: test puro (cada etapa tiene 1-3 capas válidas); e2e sin errores (en headless sin AudioContext no debe romper).

## BB8 Tiempo hasta «¡YA!»
- Con `?debug`, `performance.mark` por fase de `new Race`/escena (pista, relieve, terreno, decorado, zonas, modelos, compilación de shaders) y un resumen en consola: `carga: total X ms (terreno A, decor B, …)`.
- Recortar la fase más cara: p. ej. `renderer.compileAsync(scene, camera)` durante la cuenta atrás, terreno lejano diferido 1 frame, o la malla de `buscaSitio` (QA-163). Sin cambio visual.
- AC: `e2e.mjs` imprime el desglose; total −25 % o razón en DECISIONS; QA-163 cerrada o enlazada.

## MC2b (reformulada) Meandro suave común a juego y render
El meandro libre del spec original rompe la suposición de banda recta en ~10 archivos (`b.cx + b.dx*u + b.nx*v` a mano). Versión segura:
- Solo bandas `tipo === 'rio'` con `meandro: { amp, lambda, fase }` (amp ≤ 12 u, lambda 240-320 u). `offBanda(b, u) = amp·sin(2πu/lambda + fase)·w(u)`, con `w(u)` que baja a 0 (smoothstep) a ≤ 25 u de cada puente, vado o asentamiento de la banda: los cruces siguen rectos.
- `coordBanda` devuelve `v - offBanda(b, u)` y una nueva `puntoBanda(b, u, v)` (inversa) sustituye TODAS las fórmulas a mano (`grep -rn "b.cx + b.dx"`). Plano de agua del río como tira (1 segmento cada 8 u) en vez de rectángulo.
- AC: tests de `bandas`, `coherencia`, `ia-abierta`, `puentes-salida` verdes; reglas 3-4 a 0; cenital E4/E5 con la curva visible.
- Fuera de alcance: nacimiento/desembocadura (MC2c).

## MC2c Desembocadura en E1 (render)
En la cenital de E1 el río acaba en la franja de playa sin tocar el mar. Prolongar el plano de agua y el cauce (sin colisión nueva: la playa es borde del mundo) hasta la línea de costa con una pequeña ría de 1.5× ancho. AC: cenital E1 con el río llegando al mar.
