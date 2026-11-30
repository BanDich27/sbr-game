# Fase 11 · U2 Retos de habilidad y U3 desafío semanal

## U2 Retos de habilidad en el mapa (exploración)
**Qué:** en el modo Exploración, 3 retos por etapa marcados en el minimapa con un icono: **anillos de salto** (5 aros a cruzar en el aire, en orden, en < 25 s), **slalom** (8 banderines alternos a izquierda/derecha) y **carrera de pozos** (tocar 3 abrevaderos en < 40 s). Medalla bronce/plata/oro por tiempo, guardada en el perfil (`retos: { 'etapa|tipo': 'oro' }`), con premio de 50/100/200 $ la primera vez que se consigue cada medalla.
**Cómo:** lógica pura en `src/race/retos.js`: `crearRetos(stage, track, seed)` (posiciones deterministas, fuera del camino y lejos de obstáculos: usar los mismos criterios que las partes del cadáver) y `actualizarReto(reto, jugador, dt)` → estados `espera | activo | hecho | fallado`; se activa al cruzar el primer elemento. Render simple en `game.js` (aros = TorusGeometry, banderines = cajas; color `0xffd800` el siguiente, gris los pasados). HUD: «RETO: Anillos 2/5 · 12,4 s». Al acabar: letrero «¡ORO!».
**Aceptación:** `tests/retos.mjs`: posiciones deterministas, orden obligatorio, tiempo límite, medallas por umbral, sin premio repetido. Se puede abandonar alejándose > 80 u (fallado sin penalización).

## U3 Desafío semanal con reglas especiales
**Qué:** además del desafío diario (H13), uno semanal (semilla = número de semana ISO) con una regla de la lista: `sinStand` (E/Q/F/G desactivados), `campoTraves` (el camino es barro ×0.8), `dobleSpin` (Spin ×2, cooldowns ×0.5), `nocturna` (niebla cerrada 25/90 y baliza más alta), `rivalesFuria` (IA Difícil y agresiva). Premio 1500 $ + 300 XP una vez por semana.
**Cómo:** `src/desafio.js` → `desafioSemanal(fecha)` puro (etapa, regla, rivales) reutilizando el generador del diario; `race.reglas` consultado en los puntos concretos (StandSystem para `sinStand`, terrain para `campoTraves`, etc.). Tarjeta en el menú de modos con la regla en grande y la cuenta atrás hasta el lunes.
**Aceptación:** `tests/desafio.mjs`: misma semana → mismo desafío; semanas distintas cubren las 5 reglas en 10 semanas; `sinStand` impide `usarStand`; premio solo una vez por semana.
