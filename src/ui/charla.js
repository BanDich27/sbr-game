// S1: control de bocadillos. Puro (sin DOM ni THREE): máx. 2 visibles, prioridad Stand (2) > adelantamiento (1),
// enfriamiento global entre bocadillos nuevos. `ahora` en segundos de carrera.
export class Charla {
  constructor(max = 2, enfriamiento = 1.2, duracion = 2) { this.max = max; this.enf = enfriamiento; this.dur = duracion; this.vis = []; this.ultimo = -99; }
  reset() { this.vis = []; this.ultimo = -99; }
  // Devuelve true si el bocadillo puede mostrarse (y lo registra).
  pedir(id, prioridad, ahora) {
    this.vis = this.vis.filter(b => ahora - b.t < this.dur && ahora >= b.t);
    if (ahora < this.ultimo) this.ultimo = -99;
    if (ahora - this.ultimo < this.enf) return false;
    if (this.vis.length >= this.max) {
      let k = 0; for (let i = 1; i < this.vis.length; i++) if (this.vis[i].p < this.vis[k].p || (this.vis[i].p === this.vis[k].p && this.vis[i].t < this.vis[k].t)) k = i;
      if (this.vis[k].p >= prioridad) return false;
      this.vis.splice(k, 1);
    }
    this.vis.push({ id, p: prioridad, t: ahora }); this.ultimo = ahora; return true;
  }
}
