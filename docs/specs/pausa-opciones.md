# Spec: Pausa, opciones y accesibilidad

## Qué
No hay forma de pausar ni de ajustar sonido/gráficos. El destello de Mandom puede molestar a personas fotosensibles.

## Cómo
1. Pausa: `Esc` o `P` (y botón "II" táctil arriba a la derecha) durante la carrera → overlay `#pausa` con "Continuar", "Reiniciar etapa", "Opciones", "Menú". En pausa: `race.update` no se llama, el reloj (`clock.getDelta()`) se consume para no acumular dt, el audio hace `ctx.suspend()`. También pausa automática en `blur`/`visibilitychange` (ya se limpian teclas allí).
2. Opciones (`src/options.js`, localStorage `sbrOpts`, try/catch, valores por defecto si falta):
   - `volumen` 0–1 (slider; ganancia maestra en `audio.js`), `silencio` (tecla M).
   - `calidad`: 'alta' | 'baja'. Baja: `renderer.setPixelRatio(1)`, sin antialias al recargar, polvo a la mitad, niebla más cercana (decor menos visible). Alta: `min(devicePixelRatio, 2)`.
   - `reducirDestellos`: Mandom usa opacidad máx 0.3 y fundido lento; el grito de Stand sin animación de escala.
   - `hudGrande`: escala 1.3 los textos del HUD (clase en `#hud`).
   - `invertirCamara`? NO (fuera de alcance).
3. Opciones accesibles también desde el menú principal (botón "Opciones").
4. Las opciones se aplican en caliente salvo antialias (anotar "requiere recargar").

## Aceptación
- Test Node de `options.js`: lee por defecto con localStorage ausente/corrupto; `set` + `get` ida y vuelta.
- En pausa el tiempo de carrera no avanza (test con `Race`: no llamar update ⇒ `race.time` constante; y el `dt` tras reanudar está limitado a 0.05 como ya hace `frame`).
- Navegable con teclado (Tab/Enter) y foco visible en botones.
