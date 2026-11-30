# Fase 11 · U1 Vestuario (cosméticos de ropa)

**Qué:** cada corredor tiene 3 trajes: `clasico` (gratis), `alternativo` (600 $) y `dorado` (rango 4 «Campeón», 2500 $). Inspiración Roblox: gastar lo ganado en verse distinto. Solo estética, sin ventaja.

**Cómo**
- `src/data/vestuario.js`: `VESTUARIO = { [idCorredor]: { alternativo: { camisa, mangas, pantalon, botas }, dorado: {...} } }` con colores hex (los 11 corredores; `dorado` = camisa/mangas 0xd4af37 y pantalón oscuro; `alternativo` = paleta de una portada alternativa, elige colores que contrasten con la clásica). `PRECIOS = { alternativo: 600, dorado: 2500 }`, `RANGO_DORADO = 4`.
- Perfil (`src/perfil.js`): `vestuario: { comprados: ['johnny:alternativo', ...], puesto: { johnny: 'alternativo' } }`, validado en `leerPerfil` (solo claves `id:traje` existentes; `Object.hasOwn`). Funciones puras `comprarTraje(perfil, id, traje)` (dólares y rango) y `ponerTraje(perfil, id, traje)`.
- Render: el gancho ya existe (Opus). `buildRacer({ ...def, variante: VESTUARIO[id][traje] }, ...)`; `clasico` = sin `variante`. Aplicar en `game.js` (jugador), en la vista del menú y en el podio (`champion.js`) para el jugador. No tocar `src/render/`.
- UI: pestaña «Vestuario» en el Establo: 3 tarjetas con muestra de color (cuadros de camisa/pantalón), precio, candado de rango, botones Comprar/Poner. Revisión visual: `?galeria&id=gyro&variante=0xa02020` (solo camisa/mangas).

**Aceptación:** `tests/perfil.mjs` cubre compra sin dinero, sin rango, traje inexistente, clave heredada (`constructor`) y persistencia; el jugador ve su traje en carrera y menú; build+test verdes.
