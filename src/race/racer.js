// Estado físico de un corredor. Entrada = {acel, giro, sprint}.
export class Racer {
  constructor(def) {
    this.def = def;
    this.x = 0; this.z = 0; this.heading = 0; this.speed = 0;
    this.stamina = 1; this.exhausted = false;
    this.hint = 0; this.t = 0; this.offTrack = false;
    this.finished = false; this.time = 0; this.sprinting = false;
  }
  maxSpeed(sprinting) {
    const base = 14 + 8 * this.def.stats.velocidad;
    let m = base;
    if (sprinting) m *= 1.35;
    if (this.exhausted) m *= 0.6;
    if (this.offTrack) m *= 0.6;
    return m;
  }
  update(dt, input, track) {
    const sprint = input.sprint && this.stamina > 0.02 && !this.exhausted && input.acel > 0;
    this.speed += input.acel * 22 * dt;
    this.speed *= 1 - 0.6 * dt;
    const max = this.maxSpeed(sprint);
    if (this.speed > max) this.speed += (max - this.speed) * Math.min(1, 4 * dt);
    this.speed = Math.max(-5, this.speed);
    const manejo = 1.4 + 0.8 * this.def.stats.manejo;
    this.heading += input.giro * manejo * dt * Math.min(1, Math.abs(this.speed) / 8);
    this.x += Math.sin(this.heading) * this.speed * dt;
    this.z += Math.cos(this.heading) * this.speed * dt;

    // Resistencia
    const k = 1.5 - this.def.stats.resistencia;
    if (input.acel <= 0) this.stamina += 0.15 * dt;
    else this.stamina -= (sprint ? 0.25 : 0.03) * k * dt;
    this.stamina = Math.min(1, Math.max(0, this.stamina));
    if (this.stamina < 0.15) this.exhausted = true;
    else if (this.stamina >= 0.3) this.exhausted = false;
    if (this.exhausted && input.acel > 0) this.stamina += 0.05 * dt; // recuperación mínima al galopar cansado
    this.sprinting = sprint;

    const n = track.nearest(this.x, this.z, this.hint);
    this.hint = n.i; this.t = n.t;
    this.offTrack = n.dist > track.ancho / 2;
  }
}
