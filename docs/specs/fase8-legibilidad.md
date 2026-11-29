# Fase 8 · S1/S2/S12 Legibilidad (Director 2026-11-29, revisión Q1)

Capturas headless de Q1: al dar la salida aparecen a la vez 6-8 bocadillos («¡Adiós!», «¡Te alcanzaré!»…), «¡ADELANTAMIENTO!», «¡D4C!», «¡PUM!» y «¡YA!» uno encima de otro; un bocadillo de un rival pegado a la cámara («¡Nyo-ho-ho!») tapa medio HUD. La presentación de parrilla enseña 11 corredores en 2.5 s (0.23 s cada uno: ilegible) y la cuenta atrás mostraba «4» durante la presentación (arreglado por el Director).

## S1 Bocadillos y avisos sin saturación
- Módulo puro nuevo `src/ui/charla.js` (testable en Node): `class Charla { pedir(rv, prioridad, ahora) -> bool }`.
  - Máx. 2 bocadillos visibles a la vez; prioridad: frase de Stand (2) > adelantamiento (1). Si está lleno y la nueva tiene más prioridad, sustituye al de menor prioridad y más antiguo.
  - Sin bocadillos de adelantamiento en los primeros 5 s de carrera (`race.time < 5`) ni aviso «¡ADELANTAMIENTO!» (en la salida todos se adelantan).
  - Enfriamiento global de 1.2 s entre bocadillos nuevos.
- En `game.js`: ocultar el bocadillo si el rival está a < 6 u de la cámara; tamaño del sprite constante en pantalla acotado (escala = clamp(dist·0.05, 0.6, 2)).
- Avisos centrales (`aviso()`): cola con prioridad (¡YA!/meta/jefe > Stand/combo > adelantamiento/récord). Si llega uno mientras otro lleva < 0.6 s visible, se encola (máx. 2 en cola, se tiran los de menor prioridad).
- Test `tests/charla.mjs`: límite de 2, prioridad, silencio de 5 s, enfriamiento.
- Aceptación: captura de la salida con 11 corredores: ≤ 2 bocadillos y 1 aviso central legibles.

## S2 Presentación de parrilla legible
- Mostrar solo 4 tarjetas: los 3 rivales con mejor puesto en la clasificación general (o los 3 más cercanos en la etapa 1) y el jugador al final. 0.8 s cada una (3.2 s total), cualquier tecla salta.
- Cámara: interpolar (lerp 0.15) hacia la posición de cada corredor en vez de saltar.
- Tarjeta inferior (DOM, no `aviso`): nombre, dorsal, Stand y caballo, con el color del Stand en el borde.
- Durante la presentación: ocultar la mira, el contador de cuenta atrás y los bocadillos.
- Lógica de selección en función pura `elegirPresentados(racers, jugador, clasif)` con test.

## S12 Pulido del HUD
- El botón E (`#h-st2`) muestra el nombre del movimiento principal como Q/F/G (hoy solo pone «E»).
- La mira (`#h-mira`, círculo rojo) no se dibuja en la cuenta atrás.
- Etiquetas de nombre de rivales: solo las 4 más cercanas a la cámara, con opacidad que baja de 30 u a 50 u (hoy se solapan «Mountain Tim», «Hot Pants», «Magent» en la parrilla).
