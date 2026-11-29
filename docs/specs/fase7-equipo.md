# P5 Equipamiento del establo
Amplía la progresión (spec `progresion.md`). Datos en `src/data/equipo.js`, lógica pura en `src/perfil.js`.

## Objetos (precio · efecto)
| id | Nombre | Precio | Efecto en `Racer.mods` / sistemas |
|---|---|---|---|
| espuelas | Espuelas | 600 | aceleración ×1.10 (nuevo `mods.acel`, usado donde `Racer` acelera) |
| cantimplora | Cantimplora | 500 | recuperación de resistencia ×1.15 (`mods.recup`) |
| herraduras | Herraduras de acero | 800 | tropiezo por obstáculo dura −35 % (`mods.tropiezo`) |
| silla | Silla ligera | 900 | coste de salto −40 % (`mods.costeSalto`) |
| amuleto | Amuleto de rotación | 1200 | Spin ganado ×1.2 (`mods.spin`, aplicado en `ganarSpin`) |
| catalejo | Catalejo | 400 | la mira muestra rivales hasta +30 % de distancia y la brújula marca la parte del Cadáver más cercana |

## Reglas
- Perfil: `equipo: { comprados: [], puestos: [] }` (máx. 2 puestos). Migración: perfiles viejos sin `equipo` reciben el vacío (no romper `leerPerfil`).
- `comprarEquipo(perfil, id)`, `equipar(perfil, id)` / `quitar`, `modsDePerfil` combina mejoras + equipo (valores por defecto 1 si no hay equipo).
- Solo el jugador usa equipo; la IA no.
- UI: en el panel del establo, pestaña «Equipo» con 6 tarjetas (nombre, efecto en una línea, precio o «Equipar/Quitar»), las 2 ranuras arriba. Estilo de botones llamativo como H5.

## Tests (`tests/perfil.mjs`)
- Comprar sin dinero falla; comprar descuenta; no se puede equipar un tercero; `modsDePerfil` aplica cada efecto; perfil viejo se migra.
