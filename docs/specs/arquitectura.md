# Arquitectura (Director, 2026-11-29)

Objetivo: que cada tarea toque pocos archivos y nadie reescriba `main.js` entero.

```
src/
  main.js              arranque, bucle, máquina de estados: 'menu' -> 'carrera' -> 'resultados'
  data/racers.js       roster (11 corredores, Valentine incluido) + antagonistas [HECHO]
  data/stands.js       10 Stands (8 de corredor, 2 peligros) + 3 técnicas [HECHO]
  data/stages.js       5 etapas: trazado, terreno, decoración, peligros, puntos [HECHO]
  race/stageRun.js     Campeonato: puntos y clasificación general
  render/toon.js       material toon + contorno (inverted hull)
  render/characters.js buildRacer(racerDef) -> THREE.Group (jinete + caballo)
  render/standFx.js    aparición del Stand, auras, proyectiles
  race/track.js        trazado (curva CatmullRom), límites, checkpoints, meta
  race/racer.js        clase Racer: estado físico (pos, vel, resistencia, efectos)
  race/ai.js           control de rivales
  race/race.js         orquesta: cuenta atrás, tiempos, posiciones, fin
  stands/standSystem.js activación, cooldowns, efectos (primitivas de stands.js)
  ui/hud.js, ui/menu.js DOM overlay (español)
```

Reglas:
- Jugador y rivales son el MISMO `Racer`; sólo cambia quién da la entrada (teclado o `ai.js`). Entrada = `{acel, giro, sprint, stand}`.
- Los datos (`data/*.js`) no importan Three.js: así los tests de Node pueden importarlos.
- Lógica pura (posiciones, efectos, cooldowns) sin Three.js cuando se pueda -> testeable.
- Una sola `requestAnimationFrame` (setAnimationLoop); `dt` limitado a 0.05.
