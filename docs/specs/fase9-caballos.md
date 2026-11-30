# Fase 9 · T5 Cuadra de caballos con carácter
**Qué.** Además de las mejoras (+velocidad, +resistencia...), el jugador elige caballo en el Establo entre 5 con perfiles distintos. Comprar caballos es un objetivo de progresión clásico de los juegos de Roblox y añade decisiones (aceleración vs. punta vs. resistencia).

**Cómo.**
- `src/data/caballos.js`: `{ id, nombre, precio, rango, pelaje, mods: { vel, acel, resist, salto, giro } }`. Propuesta (mods multiplicativos, suma neutra):
  - `propio`: «Caballo propio» (el de cada corredor), gratis, todo 1.
  - `mustang`: «Mustang salvaje», $ 800: acel 1.12, vel 0.97, giro 1.1.
  - `percheron`: «Percherón», $ 1200: resist 1.2, vel 0.95, salto 0.9.
  - `arabe`: «Pura sangre árabe», $ 2500 (rango 2): vel 1.05, resist 0.92.
  - `appaloosa`: «Appaloosa moteado», $ 2000: salto 1.2, giro 1.05, acel 0.97.
  `pelaje` es un nombre de capa (`'bayo'`, `'tordo'`, `'negro'`, `'alazan'`, `'moteado'`): el color lo pinta Opus (tarea O11). Mientras tanto, se usa el pelaje del corredor.
- Perfil: `perfil.cuadra = { comprados: ['propio'], puesto: 'propio' }`, validado en `leerPerfil`; `comprarCaballo`/`elegirCaballo` puros como `comprarEquipo`.
- `modsDePerfil` combina los mods del caballo con las mejoras (multiplicando) y con el equipo; acotar el total para no pasar de ×1.35 en ninguna stat.
- La IA no cambia de caballo (sigue con el suyo).
- Establo: pestaña «Cuadra» con tarjeta por caballo (barras de las 5 stats, precio, botón Comprar/Elegir). Contrarreloj usa el caballo elegido (los récords guardan el id del caballo junto al del corredor).
- Balance: `tests/balance.mjs` con cada caballo no puede ganar en Normal más de 1 etapa que con el propio.

**Criterios.** `tests/perfil.mjs` amplía: compra sin dinero falla, no se compra dos veces, elegir uno no comprado falla, perfil corrupto vuelve a `propio`, el tope ×1.35 se respeta. `npm test` en verde. Decisiones de balance en `DECISIONS.md`.
