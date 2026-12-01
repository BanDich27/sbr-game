# Fase 23: «Una más» todos los días (Director 2026-12-01, tras R10)

Capturas de R10: `capturas/r10/` (`rap-390-*`, `rap-1280-*` = perfil nuevo → Carrera rápida → tutorial → arco de meta → resultados, con `node scripts/captura-rapida.mjs`; `diego-*.png`, `resultados.png` = campeonato 390×844; `menu-*.png`).
Lo que se ve tras la Fase 22: la Carrera rápida funciona y es lo mejor para móvil, pero (1) no hay motivo para volver mañana, (2) en 1 000 m pasa poco (sin evento seguro, sin atajo que tentar), (3) los resultados piden desplazar en 1280×720 y 390×844 para ver «Te faltan…», (4) cuando un rival usa su Stand contra ti no sabes quién ni qué fue, (5) el indicador «↗◆ 149 m» junto a la meta no se entiende.
Regla común: ninguna tarea añade teclas; lo nuevo entra por el menú, el HUD existente o los avisos (carril pequeño salvo que se diga). AC de todas: `npm run build && npm test` en verde y, si tocan `src/ui/` o `game.js`, `npm run e2e`; capturas con `scripts/captura-rapida.mjs` (390×844 y 1280×720) cuando sea visual.

## DD1 Reto del día = Carrera rápida con semilla del día (sustituye al Desafío diario)
- `retoDelDia(fecha)` puro en `desafio.js`: etapa, semilla del tramo (`tramoRapido`) y 5 rivales derivados de la fecha (iguales para todos los jugadores ese día, también si cambias de corredor).
- Menú: el botón «Desafío diario» pasa a «Reto del día (90 s)» con la mejor marca de hoy y la medalla (`medallaDeTiempo`) en el propio botón («Reto del día · 1:12 ★★☆»). Intentos ilimitados; premio solo la 1.ª vez que se mejora cada medalla.
- Racha de días con reto completado (reutilizar la racha diaria del menú si encaja; si no, campo `perfil.retos = { fecha, mejor, medalla, racha }`).
- El modo `desafio` antiguo deja de estar en el menú (código intacto, sin borrar tests).
- AC: test puro (misma fecha = mismo reto; fechas distintas cambian etapa o semilla; premio solo al mejorar medalla; racha se rompe si falta un día).

## DD2 Fantasma de tu mejor marca (Carrera rápida y Reto del día)
- Grabar la posición/rumbo del jugador a 10 Hz (`Float32Array`, ≤ 1 200 muestras) y guardar la mejor por clave `etapa+semilla` (solo las 10 últimas claves en `localStorage`).
- En la siguiente carrera con la misma clave: jinete fantasma translúcido (mismo modelo `detalle: 'bajo'`, opacidad 0.35, sin colisión, sin sombra/contorno) y en la tabla «Fantasma +2.3 s».
- Puro: `grabador(dt, r)` y `muestraFantasma(datos, t)` (interpolada). AC: tests puros (interpolación, recorte a 1 200, clave); captura con el fantasma visible delante.

## DD3 Algo pasa siempre en la Carrera rápida
- En el tramo de ~1 000 m la etapa queda comprimida y a veces no hay ningún evento. `tramoRapido` garantiza **1 evento** de la etapa (estampida, tormenta, carruaje, desprendimiento… lo que ya exista en su bioma) entre t 0.35 y 0.65, anunciado 3 s antes en el carril pequeño, y **1 atajo con riesgo** señalizado (rampa del barranco, vado o paso estrecho) a menos de 120 u de la ruta recta.
- AC: test puro sobre las 7 etapas × 20 semillas (siempre 1 evento en rango y ≥ 1 atajo); duración media con IA sigue ≤ 100 s (`tests/ia-semillas`).

## DD4 Resultados en una sola pantalla
- 390×844 y 1280×720 sin desplazar hasta ver: podio, tabla, total $/XP, ≤ 3 tarjetas (el resto se agrupa en «+N premios ▸» que despliega), barra de rango y «Te faltan…». La línea de estadísticas (Vel. máx, Aciertos…) pasa a un «Detalles ▸» plegado.
- Tarjeta grande «¡Nuevo: Diego Brando!» con la imagen de `podioImagen([id])` (un solo jinete) cuando algo se desbloquea (lo que faltó de CC4).
- AC: e2e o script que comprueba `scrollHeight <= innerHeight` de `#h-res` en ambos tamaños con un perfil que gana 6 premios; captura.

## DD5 ¿Quién me ha dado? Stands rivales legibles
- Cuando un rival usa E/Q/F a < 60 u del jugador: etiqueta flotante sobre él 1.5 s con icono de rol + nombre del Stand («🦖 Scary Monsters»), del color del rol; si te alcanza, el aviso pequeño dice quién y qué («Diego: Mordisco −1 s»).
- Máximo 2 etiquetas a la vez (las más cercanas); en táctil, letra ≥ 13 px.
- Puro: `etiquetasStand(eventos, jugador, ahora)` → lista recortada. AC: test puro (alcance, máximo 2, caducidad); captura con `captura-stands.mjs` y un rival activando.

## DD6 Brújula y avisos de la carrera claros
- «↗◆ 149 m» junto a la meta no se entiende: sustituir por una píldora pequeña bajo la meta «🦴 Parte del Santo ↗ 149 m» solo cuando la parte está a < 150 u y nunca a la vez que la píldora de objetivo en vertical (alternan cada 3 s).
- El paso del tutorial (CC5) en vertical tapa el caballo (top 56 %): moverlo justo encima de la barra de resistencia.
- AC: R7b (`cajasHudTexto`) incluye la píldora de la parte y la caja del tutorial sin intersecciones en los 4 tamaños; capturas.

## DD7 Ahorro de batería en móvil
- Opción «Ahorro de batería» (por defecto activada en táctil): tope de 30 FPS en carrera (saltar frames con `setAnimationLoop` y acumulador), 20 FPS en menú y resultados, y render parado con la pestaña oculta o la pausa abierta (hoy el menú 3D sigue girando a 60).
- Puro: `debeDibujar(acum, dt, fpsTope)`. AC: test puro; `scripts/perf-movil.mjs` anota en `docs/QA.md` frames dibujados por segundo en menú/carrera con y sin la opción.

## DD8 Música que acompaña la carrera
- La música procedural (`audio.js`, `Musica`) sube de capa en momentos clave: último 20 % (arpegio ya existe: adelantarlo a 25 % en la rápida), al ponerse 1.º (acorde breve), al usar la definitiva (golpe de platillo + filtro 1 s) y baja de volumen (ducking −6 dB, 0.6 s) durante los avisos grandes.
- AC: test puro de la tabla de capas por estado (`capasMusica(estado)`); sin errores de AudioContext en e2e.

## DD9 Accesibilidad: daltonismo y movimiento
- Opción «Colores accesibles»: roles, medallas y marcadores del minimapa con forma además de color (●▲■◆★) y paleta segura (azul/naranja/amarillo); el jugador siempre ★ en el minimapa.
- «Reducir movimiento» (o reutilizar `reducirDestellos`): sin sacudidas de cámara ni cambios de FOV del salto/sprint.
- AC: test puro de la paleta (contraste ≥ 3:1 entre pares de rol con la fórmula de luminancia WCAG); captura de minimapa con la opción.

## DD10 Bugs y deudas
- R7b (test `cajasHudTexto`) y MC2b siguen en la Fase 20/21: van aquí en este orden si no se han hecho.
- Investigar (R10, no reproducido en una segunda pasada): en `captura-rapida.mjs` a 390×844 con otros 2 navegadores en paralelo, tras «¡YA!» la página se quedó en negro y volvió a salir la cuenta atrás «4». Revisar si algún camino de `start()`/recarga (calidad automática CC6, pérdida de contexto WebGL) reinicia la carrera; si es la calidad automática, que no recargue nunca durante la carrera.

## Notas del Director
- Orden por valor: DD1, DD2, DD3, DD4, DD5, DD6, DD7, DD8, DD9, DD10.
- R10 dejó hechos: arco de salida ancho en mapas sin camino (la parrilla atravesaba el público), pancarta sin estirar, podio de tres cuartos, «Te faltan…» antes de las estadísticas, aviso de racha diaria que pisaba el título en móvil, ayuda del menú con E/Q/F reales (salía «G»).
- Assets [opus]: R11 (revisión visual tras DD2-DD5: fantasma, etiquetas de Stand, resultados) y seguimiento de la directiva de parecido.
