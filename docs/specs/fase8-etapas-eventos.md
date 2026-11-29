# Fase 8 · S4/S5 Más etapas y eventos (Director 2026-11-29)

## S4 Dos etapas nuevas antes de Nueva York
Ruta real de la carrera: tras las Grandes Llanuras van el Misisipi y el lago Michigan. Campaña pasa de 5 a 7 etapas; Nueva York sigue siendo la final.
- **Etapa 5: Río Misisipi** — `decor: 'pantano'` (cipreses, juncos, embarcadero; geometría instanciada como el resto de decor), 3 ríos anchos (vadear es lento) y un **ferry/puente** opcional en el camino; terreno resistencia 1.1; evento `carruajes` no, `estampida` no; peligro nuevo: tramos de barro (zonas de `terrain.js` con ×0.8 de velocidad, color marrón oscuro).
- **Etapa 6: Lago Michigan** — orilla helada: `decor: 'invierno'` (pinos nevados, nieve), suelo blanco, hielo en el lago: si se cruza por el hielo (atajo) el giro pierde un 40 % de agarre (derrape); niebla más cercana. Jefe opcional: ninguno.
- Nueva York pasa a id 7. **Migración**: `records.js` y el perfil guardan por id de etapa: al cargar, si existe la clave `versionEtapas` < 2, mover las claves de etapa 5 a 7. Test de migración.
- `champion.js`, minimapa, metas gigantes (`meta-gigante.md`: Misisipi = faro de río; Michigan = torre de madera con banderas) y textos del menú se adaptan sin números fijos (buscar `5` y `etapas.length`).
- Aceptación: campaña completa de 7 etapas en `tests/` (simulación rápida), build+test en verde, capturas de las dos etapas.

## S5 Eventos nuevos
- **Tren de vapor (Grandes Llanuras)**: vía recta que cruza el camino en `zona` [0.25, 0.3]; aviso «¡TREN!» con silbato (WebAudio) 3 s antes; el tren (cajas instanciadas, 6 vagones) cruza a 30 u/s. Chocar = aturdimiento 2 s. Se puede pasar antes, esperar o saltar entre vagones (hueco de 4 u). La IA espera si no llega.
- **Tormenta de arena (Arizona)**: zona [0.55, 0.75]: niebla cerrada (40 u), partículas de arena y viento lateral que desvía `heading` 0.15 rad/s (contrarrestable girando). Reemplaza la sensación «vacía» del desierto central.
- **Abrevaderos (todas las etapas, 2-3 por etapa fuera del camino)**: pasar por encima a < 15 km/h recupera +35 % de resistencia (una vez por abrevadero). Decisión de ruta: desvío vs. agotamiento. Marcados en minimapa.
- Lógica en `hazards.js` / `stageRun.js` con tests en `tests/hazards.mjs` (aviso del tren, colisión, viento, abrevadero una sola vez). Respeta `reducirDestellos` (sin parpadeo de la tormenta).
