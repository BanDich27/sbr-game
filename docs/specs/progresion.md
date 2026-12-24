# Spec: progresión entre partidas (H4), establo de mejoras (H5) y desbloqueos (H6)

Dinero y experiencia de cada carrera se guardan en localStorage y se gastan en mejorar el caballo. Rangos de jugador. Todo puro y testeable en Node.

## H4 · `src/perfil.js` (módulo nuevo, sin Three.js)
```js
export const PERFIL_VACIO = { v: 1, dolares: 0, xp: 0, spinXp: 0, mejoras: { velocidad: 0, resistencia: 0, salto: 0, manejo: 0 }, desbloqueados: [] };
export const RANGOS = [ [0, 'Novato'], [300, 'Jinete'], [800, 'Veterano'], [1600, 'As del galope'], [3000, 'Campeón'], [5000, 'Leyenda'] ];
export function leerPerfil()          // localStorage 'sbrPerfil', fusiona con PERFIL_VACIO (copia profunda de mejoras); try/catch → copia de PERFIL_VACIO
export function guardarPerfil(p)      // try/catch
export function rangoDe(xp)           // → { nivel: índice, nombre, siguiente: umbral o null, progreso: 0..1 }
export function recompensaEtapa({ puesto, partes = 0, medalla = null, jefes = 0 })
  // dolares = (puesto === 1 ? 500 : puesto === 2 ? 350 : puesto === 3 ? 250 : Math.max(50, 200 - 15 * (puesto - 4)))
  //           + 150 * partes + 300 * jefes;   xp = Math.round(dolares / 5) + (medalla === 'oro' ? 50 : 0)
export function aplicarRecompensa(perfil, rec, spinGanado = 0) // pura → { perfil: nuevo, subeRango: bool, rango }
```
- Integración en `src/ui/hud.js`, bloque de resultados (`if (race.state === 'resultados' && !this.shown)`): calcular el puesto del jugador igual que `next.onclick` (puesto compartido), `partes = player.partes`, medalla con `medallaDePuesto`; si el jugador terminó, `aplicarRecompensa` y `guardarPerfil` **una vez por carrera** (bandera `this.premiado`, se resetea donde se resetea `shown`). Si no terminó, no hay recompensa. Pintar bajo la tabla: `+$X · +Y XP` grande en dorado; si `subeRango`: «¡NUEVO RANGO: Veterano!».
- Repetir etapa vuelve a pagar (es un juego para un jugador; anotado en DECISIONS.md).
- Tests `tests/perfil.mjs` (añadir al script `test` de package.json igual que los demás): tabla de `recompensaEtapa`, `rangoDe` en los umbrales, `aplicarRecompensa` no muta la entrada, `leerPerfil` sin localStorage devuelve el perfil vacío.

## H5 · Establo: mejoras de caballo
- En `src/perfil.js`:
  - `MEJORAS = { velocidad: 'Velocidad', resistencia: 'Resistencia', salto: 'Salto', manejo: 'Manejo' }`, `MAX_MEJORA = 5`.
  - `costeMejora(nivel)` = `Math.round(300 * Math.pow(nivel + 1, 1.5) / 50) * 50` (300, 850, 1550, 2400, 3350).
  - `comprarMejora(perfil, stat)` pura → `{ ok, perfil }` (falla si nivel máximo o sin dinero).
  - `modsDePerfil(perfil)` → `{ vel: 1 + 0.02 * n.velocidad, resist: 1 - 0.06 * n.resistencia, salto: 7 + 0.5 * n.salto, manejo: 1 + 0.04 * n.manejo }`.
- `src/race/racer.js`: constructor `this.mods = { vel: 1, resist: 1, salto: 7, manejo: 1 };`. `maxSpeed`: `base = (14 + 8 * velocidad) * this.mods.vel`. Resistencia: multiplicar `k` por `this.mods.resist`. Salto: `this.vy = this.mods.salto`. Manejo: `manejo *= this.mods.manejo`. Con mods por defecto el comportamiento es idéntico (los tests de física no cambian).
- `src/game.js`: tras `const player = new Racer(def)`: `const perfil = leerPerfil(); player.mods = modsDePerfil(perfil);`. Los rivales no reciben mejoras.
- `src/ui/menu.js`: cabecera bajo el `<h1>`: «$1 250 · Jinete · barra XP» (`rangoDe`). Botón «Establo» junto a «Opciones» que abre un panel modal (mismo patrón que `openOptions`): 4 filas con nombre, puntos ●●○○○, coste y botón «Mejorar $X» (deshabilitado si no alcanza o está al máximo); al comprar, `guardarPerfil` y repintar cabecera y panel; botón «Cerrar».
- Estilo llamativo (vale para todo el menú): botones con `transition: transform .15s, box-shadow .15s` y `:hover { transform: scale(1.06); box-shadow: 0 0 12px #ffd34a }`; títulos con sombra fuerte; dinero en dorado `#ffd34a`.
- Tests: `costeMejora` (tabla), `comprarMejora` (sin dinero falla, al máximo falla, descuenta), `modsDePerfil`, y en `tests/fisica.mjs` un Racer con `mods.vel = 1.1` tiene `maxSpeed` ×1.1.

## H6 · Desbloqueos de personajes
- **ANULADO (2026-12-24, orden del jefe):** todos los corredores están libres desde el principio; `BLOQUEO` queda vacío.
- `src/perfil.js`: `BLOQUEO = { diego: { rango: 1, precio: 1500 }, valentine: { rango: 3, precio: 4000 } }`; `desbloqueado(perfil, id)` = sin entrada en BLOQUEO, o `rangoDe(xp).nivel >= rango`, o `perfil.desbloqueados.includes(id)`; `comprarPersonaje(perfil, id)` pura.
- `src/ui/menu.js`: botón de corredor bloqueado con «🔒» y texto «Rango Jinete o $1500»; al elegirlo se ve el modelo pero «¡A CORRER!» queda deshabilitado y aparece «Desbloquear $1500». `?todos` en la URL desbloquea todo (pruebas).
- Partida guardada con un corredor ahora bloqueado: se respeta (no se bloquea al continuar).
- Los bloqueados siguen corriendo como rivales IA.

## Criterios de aceptación
- Ganar una etapa da +$500 (+150 por parte) y XP; se ve en resultados y en el menú tras recargar.
- Comprar Velocidad 1 en el establo hace al jugador un 2 % más rápido (test) y persiste.
- Sin localStorage (modo privado) el juego funciona con perfil vacío.
- `npm run build && npm test` en verde.
