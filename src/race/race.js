// Orquesta la carrera: cuenta atrás, tiempos, posiciones y fin.
export class Race {
  constructor(track, racers) {
    this.track = track; this.racers = racers;
    this.state = 'cuenta'; this.count = 3.99; this.time = 0;
    racers.forEach((r, i) => {
      r.x = (i % 2 ? 3 : -3) + track.pts[0].x; r.z = -4 * Math.floor(i / 2); r.heading = 0;
      r.speed = 0; r.hint = 0; r.t = 0; r.finished = false; r.stamina = 1; r.exhausted = false;
    });
  }
  get label() { return this.state === 'cuenta' ? String(Math.ceil(this.count)) : this.time < 1 ? '¡YA!' : ''; }
  position(r) { return 1 + this.racers.filter(o => o !== r && (o.finished ? (!r.finished || o.time < r.time) : !r.finished && o.t > r.t)).length; }
  update(dt, inputs) {
    if (this.state === 'cuenta') {
      this.count -= dt;
      if (this.count <= 0) { this.state = 'carrera'; this.time = 0; }
      this.racers.forEach(r => r.update(dt, { acel: 0, giro: 0, sprint: false }, this.track));
      return;
    }
    if (this.state === 'carrera') this.time += dt;
    this.racers.forEach((r, i) => {
      if (r.finished) { r.update(dt, { acel: 0, giro: 0, sprint: false }, this.track); return; }
      r.update(dt, inputs[i], this.track);
      if (r.t >= 0.995) { r.finished = true; r.time = this.time; }
    });
    if (this.racers.every(r => r.finished) || this.racers[0].finished) { if (this.state === 'carrera') this.state = 'resultados'; }
  }
  results() {
    return [...this.racers].sort((a, b) => (b.finished - a.finished) || (a.finished ? a.time - b.time : b.t - a.t));
  }
}
export function fmt(t) { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; }
