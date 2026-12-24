import { puntosPorPuesto, STAGES } from '../data/stages.js';
import { PREMIO_OBJETIVO } from './objetivos.js';
// Campeonato: puntos y tiempo total acumulados entre etapas (lógica pura, serializable).
export const ULTIMA_ETAPA_CAMPEONATO = STAGES.length - 1; // el campeonato recorre TODAS las etapas y acaba en Nueva York (antes se cortaba en la 5.ª)
export const RACHA_MAESTRO = 3;
export class Campeonato {
  constructor(ids, estado) {
    this.ids = ids; this.dificultad = 'normal'; this.etapaActual = 0; this.puntos = {}; this.tiempo = {};
    ids.forEach(i => { this.puntos[i] = 0; this.tiempo[i] = 0; });
    if (estado) Object.assign(this, estado);
    if (!this.puntos || typeof this.puntos !== 'object') this.puntos = {}; if (!this.tiempo || typeof this.tiempo !== 'object') this.tiempo = {}; // QA-170: estados guardados antiguos o corruptos
    ids.forEach(i => { if (!Number.isFinite(this.puntos[i])) this.puntos[i] = 0; if (!Number.isFinite(this.tiempo[i])) this.tiempo[i] = 0; }); if (!Number.isInteger(this.etapaActual) || this.etapaActual < 0) this.etapaActual = 0;
    if (!Array.isArray(this.historial)) this.historial = [];
    if (!this.rachas || typeof this.rachas !== 'object') this.rachas = {}; ids.forEach(i => { if (!Number.isInteger(this.rachas[i]) || this.rachas[i] < 0) this.rachas[i] = 0; });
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
  // AA7: racha de victorias de etapa por corredor; con 3 seguidas lleva el aura de maestro hasta que alguien le gane.
  registrar(resultados, jugadorId = null) {
    const ip = jugadorId ? resultados.findIndex(r => r.id === jugadorId) : -1; if (ip >= 0 && resultados[ip].finished) (this.historial ||= []).push({ p: ip + 1, v: ip === 0 && resultados[1]?.finished ? Math.round((resultados[1].time - resultados[0].time) * 10) / 10 : 0 }); // CC9
    Object.assign(this, this.calcular(resultados)); this.etapaActual++;
    const r = this.rachas ||= {}, g = resultados[0]?.id; for (const id of this.ids) r[id] = id === g ? (r[id] || 0) + 1 : 0;
  }
  get maestros() { return this.ids.filter(id => (this.rachas?.[id] || 0) >= RACHA_MAESTRO); }
  general(estado = this) {
    return this.ids.map(id => ({ id, puntos: estado.puntos[id], tiempoTotal: estado.tiempo[id] }))
      .sort((a, b) => b.puntos - a.puntos || a.tiempoTotal - b.tiempoTotal);
  }
  vistaPrevia(resultados) { return this.general(this.calcular(resultados)); }
  toJSON() { return { semilla: this.semilla, dificultad: this.dificultad, etapaActual: this.etapaActual, puntos: this.puntos, tiempo: this.tiempo, nemesis: this.nemesis, rachas: this.rachas || {}, historial: this.historial || [] }; }
}
