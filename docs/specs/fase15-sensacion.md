# Fase 15 · Sensación en carrera (X1-X4)
Origen: revisión R2 (Director, 2026-12-01) con `scripts/captura-stands.mjs` (Stand activo con un rival pegado delante; `capturas/r2/*.png`).

## X1 Letreros sin pisarse
**Problema:** hay tres capas de texto grande en el mismo sitio (top ~22 %): el grito del Stand (`hud.shout`, «¡Zarpazo!», hud.js l. ~151), `aviso()` de game.js (racha «¡IMPARABLE! +5% Spin», «¡SPRINT…!», Cadáver Santo, retos) y la cuenta atrás «¡YA!». Se superponen y no se lee ninguno (captura: «¡Lazo!» bajo «¡IMPARABLE!», «¡Zarpazo!» sobre «¡YA!»).
**Cómo:**
- Módulo puro `src/ui/letreros.js`: `colaLetreros()` con `pedir(texto, {prio, dur, capa})` y `paso(dt)` → `{principal, secundario}`. Capas: `principal` (Stand y cuenta atrás) y `secundario` (avisos). Si llega un aviso mientras hay principal visible, se muestra como secundario (fuente 60 %, 70 px más abajo). Dos avisos seguidos se encadenan (el segundo espera ≥ 0,5 s o lo reemplaza si su prio es mayor). Durante «¡YA!» (primeros 1,2 s) el grito del Stand espera.
- `aviso()` de game.js y el grito del HUD pasan por la cola; el DOM sigue igual (dos elementos).
**Aceptación:** `tests/letreros.mjs` (prioridad, encadenado, nunca dos textos en la misma capa); captura `JUGS=mountain_tim` sin solapes.

## X2 El Stand propio no tapa la vista
**Problema:** con 20th Century Boy (Armadura/Muralla) la figura y los escudos se ponen entre cámara y jinete: media pantalla es un bloque gris (`capturas/r2/magent-e.png`). D4C también tapa el cielo y la parte alta.
**Cómo:** en `standFx.js`, para las figuras/efectos del JUGADOR: (1) colocarlas detrás-al-lado del jinete (no entre cámara y jinete): offset lateral +1,2 u y nunca más cerca de la cámara que el jinete; (2) si la caja de la figura cubre el punto del jinete en pantalla (proyectar centro del jinete y comprobar distancia cámara), opacidad 0,35 (materiales clonados una vez, `transparent`, `depthWrite:false`); (3) escudos de armadura del jugador con opacidad 0,3 y sin cara frontal (solo borde/cilindro abierto).
**Aceptación:** capturas de Magent, Valentine, Diego con E/Q/F: el jinete y el camino delante siempre visibles; sin coste de FPS (sin materiales nuevos por frame).

## X3 HUD y cámara de la Arena de Stands
**Problema:** en Arena (`capturas/r2/gyro-e.png`) siguen «Meta: 46 m», «¡SPRINT!», «1º / 2», la clasificación y el minimapa de recorrido; el rival a veces queda fuera de cuadro.
**Cómo:** con `modo === 'arena'`: ocultar meta/brújula, sprints (no generarlos), posición y lista; minimapa = círculo de la pista con los 2 puntos (ya lo es) más pequeño; mostrar «Rival a N m» con flecha al rival. Cámara de duelo: si el rival está a < 40 u, el objetivo de la cámara se desplaza hacia el punto medio (máx. 30 % hacia el rival) y aleja 10 % para que ambos entren en cuadro.
**Aceptación:** test puro de `hudVisible(modo)` (o similar) y captura de Arena sin textos de carrera.

## X4 Golpe cuerpo a cuerpo que se siente
**Ya hay:** `hitStop` (0,06 s melee) y punch de FOV en game.js l. ~397.
**Falta:** (1) chispas de cubos en el punto de impacto (reutilizar `dust.js` con color del aura del Stand, 12 cubitos, 0,35 s); (2) número/letrero pequeño flotante sobre el rival («-12 %» de resistencia o «¡ATURDIDO!») con `etiquetas.js`; (3) el rival se desplaza visiblemente (giro de 15° del caballo y retroceso 1,5 u en 0,2 s, ya existe el empuje en lógica: aquí solo que se vea); (4) sonido de golpe grave distinto por rol (melee: dos osciladores 90+140 Hz con caída rápida; contragolpe de 20th Century Boy: metálico).
**Aceptación:** captura de Diego con «¡Zarpazo!» mostrando chispas y número; `tests/audio.mjs` comprueba que existe `sfx.golpeMelee`.
