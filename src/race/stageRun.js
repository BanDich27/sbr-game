import { puntosPorPuesto, STAGES } from '../data/stages.js';
import { PREMIO_OBJETIVO } from './objetivos.js';
// Campeonato: puntos y tiempo total acumulados entre etapas (lógica pura, serializable).
export const ULTIMA_ETAPA_CAMPEONATO = 4; // el campeonato dura 5 etapas (índices 0-4)
export class Campeonato {
  constructor(ids, estado) {
    this.ids = ids; this.dificultad = 'normal'; this.etapaActual = 0; this.puntos = {}; this.tiempo = {};
    ids.forEach(i => { this.puntos[i] = 0; this.tiempo[i] = 0; });
    if (estado) Object.assign(this, estado);
    if (!this.puntos || typeof this.puntos !== 'object') this.puntos = {}; if (!this.tiempo || typeof this.tiempo !== 'object') this.tiempo = {}; // QA-170: estados guardados antiguos o corruptos
    ids.forEach(i => { if (!Number.isFinite(this.puntos[i])) this.puntos[i] = 0; if (!Number.isFinite(this.tiempo[i])) this.tiempo[i] = 0; }); if (!Number.isInteger(this.etapaActual) || this.etapaActual < 0) this.etapaActual = 0;
    this.semilla ??= Math.floor(Math.random() * 1e9); // Z5: semilla del campeonato (objetivos de etapa)
  }
  get terminado() { return this.etapaActual >= STAGES.length; }
  // resultados: [{id, finished, time}] ordenados por puesto. No muta: devuelve {puntos, tiempo}.
  calcular(resultados) {
    const puntos = { ...this.puntos }, tiempo = { ...this.tiempo }, ganador = resultados[0].time;
    const final = this.etapaActual === ULTIMA_ETAPA_CAMPEONATO; // Z5: gran final, los puntos de puesto valen ×1,5
    resultados.forEach((r, i) => { puntos[r.id] += Math.round(puntosPorPuesto(i + 1) * (final ? 1.5 : 1)) + 2 * (r.partes || 0) + (r.sprintPts || 0) + (r.objetivo ? PREMIO_OBJETIVO.puntos : 0); tiempo[r.id] += r.finished ? r.time : ganador + 30; });
    return { puntos, tiempo };
  }
  registrar(resultados) { Object.assign(this, this.calcular(resultados)); this.etapaActual++; }
  general(estado = this) {
    return this.ids.map(id => ({ id, puntos: estado.puntos[id], tiempoTotal: estado.tiempo[id] }))
      .sort((a, b) => b.puntos - a.puntos || a.tiempoTotal - b.tiempoTotal);
  }
  vistaPrevia(resultados) { return this.general(this.calcular(resultados)); }
  toJSON() { return { semilla: this.semilla, dificultad: this.dificultad, etapaActual: this.etapaActual, puntos: this.puntos, tiempo: this.tiempo, nemesis: this.nemesis }; }
}
