# Fase 9 · T3 Contratos diarios (misiones a lo Roblox)
**Qué.** Cada día hay 3 contratos con premio en dólares y XP («Adelanta a 8 rivales», «Recoge 2 partes del Cadáver», «Acierta 3 habilidades de Stand», «Gana una etapa sin usar el Stand», «Termina en el podio en Difícil», «Mantén el galope rítmico 10 veces», «Esquiva 3 obstáculos rozando»). Dan un motivo para volver cada día, sin servidor.

**Cómo.**
- `src/data/contratos.js`: lista de ~12 plantillas `{ id, texto, metrica, objetivo, premio, xp }`. `metrica` es un nombre de contador de la carrera (`adelantamientos`, `partes`, `aciertos`, `podioDificil`, `ritmo`, `rozadas`, `sinStand`...). Usa SOLO contadores que ya existen en el resumen de resultados (`hud.js`, bloque de recompensa) o añádelos en `Race` si faltan (contadores simples).
- `src/contratos.js` (puro): `contratosDelDia(fecha)` elige 3 plantillas distintas con la misma semilla por fecha que `desafio.js` (reutiliza su generador). `progresar(estado, resumenCarrera)` suma contadores y devuelve `{ estado, completados: [ids] }`. Estado en el perfil: `perfil.contratos = { fecha: 'AAAA-MM-DD', progreso: { id: n }, cobrados: [ids] }`; si la fecha cambia, se reinicia. Validar en `leerPerfil` (como `logros`).
- Se progresa en Campeonato, Exploración y Desafío; NO en Contrarreloj (coherente con QA-3).
- UI: panel «Contratos de hoy» en el menú (junto a logros) con barra de progreso por contrato y su premio; en resultados, letrero «¡CONTRATO!» y suma de premio (reutiliza la animación de $/XP de P4).
- Bonus: completar los 3 da un cofre de $ 500 (una vez al día).

**Criterios.** `tests/contratos.mjs`: misma fecha → mismos 3 contratos; fechas distintas → normalmente distintos; progreso acumulado entre carreras; no cobra dos veces; cambio de fecha reinicia; perfil corrupto se limpia; Contrarreloj no progresa. Añadir el test a `npm test`. UI en español.
