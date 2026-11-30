// T3: plantillas de contratos diarios. `valor(r)` = lo que suma una carrera al progreso.
// r = resumen { puesto, finished, velMax (km/h), aciertos, mejorCombo, partes, jefes, usosE, modo, dificultad }
export const CONTRATOS = [
  { id: 'partes3', texto: 'Recoge 3 partes del Cadáver', objetivo: 3, premio: 300, xp: 40, valor: r => r.partes || 0 },
  { id: 'aciertos10', texto: 'Acierta 10 habilidades de Stand', objetivo: 10, premio: 300, xp: 40, valor: r => r.aciertos || 0 },
  { id: 'victorias2', texto: 'Gana 2 etapas', objetivo: 2, premio: 450, xp: 60, valor: r => (r.finished && r.puesto === 1 ? 1 : 0) },
  { id: 'podios3', texto: 'Termina 3 etapas en el podio', objetivo: 3, premio: 400, xp: 50, valor: r => (r.finished && r.puesto <= 3 ? 1 : 0) },
  { id: 'podioDificil', texto: 'Termina en el podio en Difícil', objetivo: 1, premio: 600, xp: 80, valor: r => (r.finished && r.puesto <= 3 && r.dificultad === 'dificil' ? 1 : 0) },
  { id: 'sinStand', texto: 'Termina una etapa sin usar el Stand', objetivo: 1, premio: 350, xp: 50, valor: r => (r.finished && (r.usosE || 0) === 0 ? 1 : 0) },
  { id: 'combo3', texto: 'Encadena un combo x3', objetivo: 1, premio: 300, xp: 40, valor: r => ((r.mejorCombo || 0) >= 3 ? 1 : 0) },
  { id: 'vel80', texto: 'Supera los 80 km/h', objetivo: 1, premio: 250, xp: 30, valor: r => ((r.velMax || 0) >= 80 ? 1 : 0) },
  { id: 'jefe1', texto: 'Derrota a un jefe', objetivo: 1, premio: 500, xp: 70, valor: r => r.jefes || 0 },
  { id: 'carreras3', texto: 'Termina 3 carreras', objetivo: 3, premio: 250, xp: 30, valor: r => (r.finished ? 1 : 0) },
  { id: 'partes1', texto: 'Roba o recoge 1 parte del Cadáver', objetivo: 1, premio: 150, xp: 20, valor: r => ((r.partes || 0) >= 1 ? 1 : 0) },
  { id: 'aciertos4', texto: 'Acierta 4 habilidades de Stand', objetivo: 4, premio: 150, xp: 20, valor: r => r.aciertos || 0 },
];
export const COFRE = { dolares: 500, xp: 100 };
