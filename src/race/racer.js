import { crearAbrevaderos, ABREVADERO } from './abrevaderos.js';
import { TECNICAS } from '../data/stands.js';
import { LLUVIA } from '../data/clima.js';
import { zonaSalto, caerBarranco, VY_SALTO } from './bandas.js';
import { terrenoEn, construirRios, construirPozos, construirSuperficies } from './terrain.js';
// Giro efectivo: a más velocidad, peor giro (B1).
import { crearCb } from './combate.js';
import { pasoBordes } from './bordes.js';
import { vmaxDe, multTurbo, multHerraduras, pasoDerrape, pasoFlujo, reiniciarFlujo } from './flujo.js';
export function giroEfectivo(manejo, speed, vmaxBase) {
  const f = Math.min(1.4, Math.max(0, speed / vmaxBase));
  return manejo * (1 - 0.45 * f * f);
}
// Estado físico de un corredor. Entrada = {acel, giro, sprint}.
export class Racer {
  constructor(def) {
    this.def = def;
    this.x = 0; this.z = 0; this.heading = 0; this.speed = 0;
    this.stamina = 1; this.exhausted = false; this.spin = 0; this.spinGanado = 0; this.maestria = 0; this.mods = { vel: 1, resist: 1, salto: 7, manejo: 1, acel: 1, recup: 1, tropiezo: 1, costeSalto: 1, spin: 1, catalejo: 1 }; this.cb = crearCb(); // mejoras del establo (H5)
    this.hint = 0; this.t = 0; this.restante = 0; this.derrape = false; this.y = 0; this.suelo = 0; this.pend = 0; this.vy = 0; this.fatiga = 0; this.tropiezo = 0; this.dirMov = 0; this.offTrack = false;
    this.finished = false; this.time = 0; this.sprinting = false;
    this.terreno = { tipo: 'camino', vel: 1, resist: 1 }; reiniciarFlujo(this);
  }
  maxSpeed(sprinting) {
    const base = vmaxDe(this.def) * this.mods.vel;
    let m = base;
    if (sprinting) m *= 1.35;
    if (this.exhausted) m *= 0.8; // cansado se nota, pero nunca te deja fuera de la carrera
    m *= multTurbo(this) * multHerraduras(this);
    if (this.pend) m *= this.pend > 0 ? Math.max(0.55, 1 - 0.9 * this.pend) : Math.min(1.12, 1 - 0.4 * this.pend); // M1b: cuestas
    if (this.presa) m *= 1.055; // rasgo de Diego
    if (this.rasgo === 'sandman') m *= Math.max(1, this.terreno.vel); else if (!(this.terreno.tipo === 'campo' && this.def.tecnica?.startsWith('carrera'))) m *= this.turbo ? Math.max(this.terreno.vel, 0.5 + 0.5 * this.terreno.vel) : this.terreno.vel; // con turbo el barro y el agua frenan la mitad (atajos)
    if (this.fx) m *= this.fx.speedMult * this.fx.rebufo;
    if (this.ayuda) m *= this.ayuda; // JS12: ayuda al jugador muy atrasado
    if (this.cb.bloqueo) m *= 0.85;
    return m;
  }
  update(dt, input, track) {
    const fx = this.fx;
    if (this.parado > 0) { this.parado -= dt; input = { acel: 0, giro: 0, sprint: false }; this.speed *= Math.max(0, 1 - 8 * dt); } // N4a: parón tras caer al barranco
    if (this._vuelo && this.y <= 0) { const f = this._vuelo; this._vuelo = null; if (track.relieve?.muro(this.x, this.z)) caerBarranco(this, f); } // N4a: aterriza dentro del tajo = cae
    else if (!this._vuelo && !this.finished) { const z = zonaSalto(track, this); if (z && this.y <= 0) { this._vuelo = z; this.saltosBarranco = (this.saltosBarranco || 0) + 1; this.y = 0.001; this.vy = VY_SALTO; const vm = vmaxDe(this.def); z.limpio = this.speed >= 0.8 * vm; this.speed = Math.max(this.speed, 0.92 * vm); } } // la rampa siempre te lleva al otro lado; llegar lanzado da el turbo // N4a: rampa a ≥ 50 % de la velocidad máxima: salta; a ≥ 80 % cruza
    if (fx?.stun) { input = { acel: 0, giro: 0, sprint: false }; this.speed *= Math.max(0, 1 - 8 * dt); }
    // Salto (B3): por flanco, en suelo y con resistencia; en el aire casi no hay control.
    const aire = this.y > 0;
    if (input.salto && !aire && this.stamina > 0.08) { this.vy = this.mods.salto; this.y = 0.001; this.stamina -= 0.04 * (this.mods.costeSalto ?? 1); }
    if (this.y > 0) { this.vy -= (this._vuelo ? 12 : this.rasgo === 'valentine' && this.vy < 2 ? 9 : 20) * dt; this.y += this.vy * dt; if (this.y <= 0) { if (this.vy < -6.5) (this.flujo ||= []).push({ que: 'cae', k: Math.min(1, (-this.vy - 5) / 13) }); this.y = 0; this.vy = 0; } }
    const enAire = this.y > 0;
    if (enAire) input = { ...input, acel: 0, giro: input.giro * (this.rasgo === 'valentine' ? 0.9 : this.vy > 6 || this.y > 3 ? 0.5 : 0.3) };
    const sprint = input.sprint && !this.cb.bloqueo && this.stamina > 0.02 && !this.exhausted && input.acel > 0;
    this.speed += input.acel * 22 * (this.mods.acel ?? 1) * dt;
    if (!this._vuelo) this.speed *= 1 - (enAire ? 0.08 : 0.6) * dt; // en el aire se conserva la velocidad: saltar nunca frena
    const max = this.maxSpeed(sprint);
    if (this.turbo && !this.turbo.suave && input.acel > 0 && !enAire) this.speed += 26 * dt; // el turbo empuja
    if (this.speed > max) this.speed += (max - this.speed) * Math.min(1, (enAire ? 0.6 : 4) * dt); // en el aire se conserva el impulso
    this.speed = Math.max(-5, this.speed);
    const manejo = (1.4 + 0.8 * this.def.stats.manejo) * (fx ? fx.turnMult : 1) * this.mods.manejo;
    const vmaxBase = vmaxDe(this.def);
    pasoFlujo(this, dt); const gd = pasoDerrape(this, input, dt, manejo); // derrape con carga: sustituye al giro normal mientras se mantiene Espacio
    if (gd !== null) this.heading += gd * (enAire ? 0.3 : 1) * dt;
    else this.heading += input.giro * giroEfectivo(manejo, this.speed, vmaxBase) * dt * Math.min(1, Math.abs(this.speed) / 8);
    const agarre = this.terreno.agarre ?? 1;
    this.derrape = !this.der && Math.abs(input.giro) > (agarre < 1 ? 0.5 : 0.8) && this.speed > 0.85 * vmaxBase;
    if (this.derrape) this.speed *= 1 - 0.35 * dt;
    if (this.speed < 6 || !this.derrape && !this.der && Math.abs(Math.atan2(Math.sin(this.heading - this.dirMov), Math.cos(this.heading - this.dirMov))) < 0.01) this.dirMov = this.heading;
    else {
      let dd = Math.atan2(Math.sin(this.heading - this.dirMov), Math.cos(this.heading - this.dirMov));
      this.dirMov += dd * Math.min(1, (agarre < 1 ? agarre * 4 : 6) * dt);
    }
    const ox = this.x, oz = this.z;
    this.x += Math.sin(this.dirMov) * this.speed * dt;
    this.z += Math.cos(this.dirMov) * this.speed * dt;
    const R = track.relieve; // M1b: relieve del mapa abierto (solo si la etapa lo tiene)
    if (R) {
      pasoBordes(this, track, ox, oz, dt); // barandillas y paredes: frenan y te deslizan, no se atraviesan
      this.pend = this._vuelo ? 0 : R.pendiente(this.x, this.z, this.dirMov); if (!this._vuelo) this.suelo += (R.altura(this.x, this.z) - this.suelo) * Math.min(1, dt / 0.15);
    } else { this.pend = 0; this.suelo = 0; }
    if (this.cb.dashT > 0) { // dash lateral (H7)
      const dx0 = this.x, dz0 = this.z; // QA-128: el dash tampoco atraviesa paredes
      this.cb.dashT -= dt;
      if (this.cb.dashDir) { this.x += -Math.cos(this.heading) * 18 * dt * this.cb.dashDir; this.z += Math.sin(this.heading) * 18 * dt * this.cb.dashDir; }
      if (R && !this._vuelo && R.muro(this.x, this.z)) { this.x = dx0; this.z = dz0; }
    }

    const L = track.limites;
    if (L) { // límites del mundo: se frena al tocar el borde
      const cx = Math.min(L.xMax, Math.max(L.xMin, this.x)), cz = Math.min(L.zMax, Math.max(L.zMin, this.z));
      if (cx !== this.x || cz !== this.z) { this.x = cx; this.z = cz; this.speed *= 0.5; }
    }
    // Pozos/oasis: parar o pasar despacio recupera resistencia
    track.pozos ||= construirPozos(track.stage, track);
    this.enPozo = this.y === 0 && this.speed < 8 && track.pozos.some(w => Math.hypot(this.x - w.x, this.z - w.z) < w.r);
    if (track.abrevaderos === undefined) track.abrevaderos = track.sinCamino ? crearAbrevaderos(track) : []; // N4b
    for (const w of track.abrevaderos) if (!w.usados.has(this) && !this.finished && Math.hypot(this.x - w.x, this.z - w.z) < ABREVADERO.r) { w.usados.add(this); this.stamina = Math.min(1, this.stamina + ABREVADERO.bonus); this.abrevadero = (this.abrevadero || 0) + 1; }
    // Resistencia
    const k = this.terreno.resist * (track.stage.terreno?.resistencia ?? 1) * (1.5 - this.def.stats.resistencia) * this.mods.resist * (fx?.noStamina ? 0.01 : 1) * (this.def.tecnica === 'carrera_a_pie' ? TECNICAS.carrera_a_pie.efecto.resistenciaMult : 1);
    // Resistencia: SOLO la gasta el sprint (y las cuestas arriba). Galopar normal la recupera: nunca hay que soltar el acelerador para descansar.
    this.fatiga = Math.min(1, Math.max(0, this.fatiga + (sprint ? 0.05 : -0.08) * dt)); // B4: encadenar sprints muy largos cuesta un poco más
    const rec = (this.mods.recup ?? 1) * (this.rasgo === 'hot_pants' ? 2 : 1) * (1 - 0.35 * this.fatiga) / Math.max(0.6, k);
    if (sprint && this.turbo) { /* el turbo no gasta: encadenar turbos es la forma de correr sin cansarse */ }
    else if (sprint) this.stamina -= 0.17 * (1 + 0.6 * this.fatiga) * k * (1 + 1.2 * Math.max(0, this.pend || 0)) * dt;
    else if (input.acel <= 0) this.stamina += 0.16 * rec * dt;
    else this.stamina += Math.max(-0.02, 0.085 * rec * (1 - 1.6 * Math.max(0, this.pend || 0))) * dt;
    this.stamina = Math.min(1, Math.max(0, this.stamina));
    if (this.stamina < 0.03) this.exhausted = true;
    else if (this.stamina >= 0.25) this.exhausted = false;
    if (this.enPozo) this.stamina = Math.min(1, this.stamina + 0.3 * dt);
    this.sprinting = sprint;

    const n = track.restante(this.x, this.z, this.hint, (this._f = (this._f || 0) + 1) % 10 === 0);
    this.hint = n.i; this.restante = n.restante;
    this.t = Math.min(1, Math.max(0, 1 - n.restante / track.acum[track.acum.length - 1]));
    if (track.campo) { const cr = track.campo.restante(this.x, this.z); if (cr < 5e4 && (cr < track.campo.salida * 1.2 || this.t === 0)) { this.restante = cr; this.t = Math.min(1, Math.max(0, 1 - this.restante / track.campo.salida)); } } // Y4: dentro de un muro/manzana el campo vale «infinito»: se conserva el último progreso válido (t no salta a 0) // M1c: progreso por distancia real a meta (mapa abierto)
    track.rios ||= construirRios(track.stage, track);
    track.superficies ||= construirSuperficies(track.stage, track);
    this.terreno = terrenoEn(track.stage, track.rios, this.x, this.z, n.dist, track.superficies);
    if (track.clima?.lluvia && track.sinCamino && this.terreno.tipo === 'campo') this.terreno = { ...this.terreno, vel: this.terreno.vel * LLUVIA.velCamino }; // N1b: la lluvia embarra todo el campo
    if (track.clima?.lluvia && this.terreno.tipo === 'camino') this.terreno = { ...this.terreno, vel: LLUVIA.velCamino }; // V6: el camino se embarra
    if (track.reglas?.id === 'campoTraves' && !track.sinCamino && this.terreno.tipo === 'camino') this.terreno = { tipo: 'barro', vel: 0.8, resist: 1.3 }; // U3
    this.offTrack = !track.sinCamino && this.terreno.tipo !== 'camino'; // N1b: sin camino no hay pista de la que salirse
  }
}
