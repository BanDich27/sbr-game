import { puntosPorPuesto, STAGES } from '../data/stages.js';
// Campeonato: puntos y tiempo total acumulados entre etapas (lógica pura, serializable).
export class Campeonato {
  constructor(ids, estado) {
    this.ids = ids; this.dificultad = 'normal'; this.etapaActual = 0; this.puntos = {}; this.tiempo = {};
    ids.forEach(i => { this.puntos[i] = 0; this.tiempo[i] = 0; });
    if (estado) Object.assign(this, estado);
  }
  get terminado() { return this.etapaActual >= STAGES.length; }
  // resultados: [{id, finished, time}] ordenados por puesto. No muta: devuelve {puntos, tiempo}.
  calcular(resultados) {
    const puntos = { ...this.puntos }, tiempo = { ...this.tiempo }, ganador = resultados[0].time;
    resultados.forEach((r, i) => { puntos[r.id] += puntosPorPuesto(i + 1) + 2 * (r.partes || 0) + (r.sprintPts || 0); tiempo[r.id] += r.finished ? r.time : ganador + 30; });
    return { puntos, tiempo };
  }
  registrar(resultados) { Object.assign(this, this.calcular(resultados)); this.etapaActual++; }
  general(estado = this) {
    return this.ids.map(id => ({ id, puntos: estado.puntos[id], tiempoTotal: estado.tiempo[id] }))
      .sort((a, b) => b.puntos - a.puntos || a.tiempoTotal - b.tiempoTotal);
  }
  vistaPrevia(resultados) { return this.general(this.calcular(resultados)); }
  toJSON() { return { dificultad: this.dificultad, etapaActual: this.etapaActual, puntos: this.puntos, tiempo: this.tiempo, nemesis: this.nemesis }; }
}
