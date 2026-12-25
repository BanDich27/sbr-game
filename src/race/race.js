// Orquesta la carrera: cuenta atrás, tiempos, posiciones y fin.
import { ayudaAtrasado } from './dificultadProgresiva.js';
import { Hazards } from './hazards.js';
import { controlar } from './eliminatoria.js';
import { crearRelieve } from './relieve.js';
import { Zonas } from './zonas.js';
import { crearCampoMeta, cruzaMeta } from './campoMeta.js';
import { generarRampas, despega, giroAire, aterrizaje, IMPULSO } from './rampas.js';
import { crearSprints, actualizarSprints, puntosSprint } from './sprints.js';
import { Jefe } from './jefes.js';
import { actualizarCombate, golpear, iniciarDash } from './combate.js';
import { StandSystem, ganarSpin } from '../stands/standSystem.js';
import { generarObstaculos, Rejilla } from './obstacles.js';
import { construirPartes } from './terrain.js';
import { TECNICAS } from '../data/stands.js';
import { reiniciarFlujo, salir, pasoRebufo, estilo, darTurbo, perderHerraduras, romperCombo } from './flujo.js';
import { Piezas, piezasDe } from './piezas.js';
import { Momentos } from './momentos.js';
import { pasoRampas } from './bordes.js';
import { olvidar } from './conductor.js';
// Tiempo estimado de llegada de un corredor que no ha terminado (spec: Resultados justos).
export function estimarTiempo(tiempoActual, r, longitud) {
  return tiempoActual + (1 - r.t) * longitud / Math.max(r.speed, 0.6 * r.maxSpeed(false));
}
export class Race {
  constructor(track, racers) {
    this.track = track; this.racers = racers;
    this.state = 'cuenta'; this.count = 3.99; this.time = 0; this.sprints = null;
    racers.forEach((r, i) => {
      if (track.sinCamino) { const n = racers.length, k = n - 1 - i, fila = Math.floor((n - 1) / 6); r.x = i === 0 ? 0 : ((k % 6) - 2.5) * 7; r.z = i === 0 ? -6 * (fila + 1) : -6 * Math.floor(k / 6); } // el jugador sale el último y centrado: hay a quién adelantar desde el primer segundo y ningún rival se mete en la cámara
      // N1a: parrilla 6×2 de lado a lado, detrás de la línea
      else { r.x = (i % 2 ? 3 : -3) + track.pts[0].x; r.z = 4 * Math.floor(i / 2); }
      r.heading = 0;
      r.speed = 0; r.hint = 0; r.sprintPts = 0; r.sprintsOro = 0; r.estimado = false; r.t = 0; r.finished = false; r.stamina = 1; r.exhausted = false; r.fatiga = 0; r.y = 0; r.vy = 0; r.velMax = 0; r.aciertos = 0; r.mejorCombo = 0;
    });
    racers.forEach(r => { r.rampa = false; r.truco = null; r.giroVis = 0; r.partes = 0; r.usosE = 0; r.usosUtiles = 0; r.derribos = 0; r.racha = 0; r.tDerribo = -9; r.mejorDerribo = 0; r.iman = 0; r.zonaGolpes = 0; r.spin = 0; r.spinGanado = 0; r.spinPend = 0; r.gracia = 0; reiniciarFlujo(r); olvidar(r); });
    this.stands = new StandSystem(this); this.jefe = track.stage.jefe ? new Jefe(this, track.stage.jefe) : null; racers.forEach(r => { r.jefes = 0; });
    this.hazards = new Hazards(this);
    if (track.stage.abierto && track.stage.relieveFisico && !track.relieve) { track.relieve = crearRelieve(track.stage, track); track.campo = crearCampoMeta(track.stage, track, track.relieve); } // M1b/M1c (se activa con `relieveFisico` cuando el terreno 3D lo dibuje: M1d)
    this.zonas = new Zonas(this); // Y3/Z2: tras crear relieve y campo
    this.partes = construirPartes(track.stage, track); // X8 (tras el relieve y el campo)
    this.piezas = new Piezas(this); // rutas con herraduras, vallas, rampas y turbos
    this.obstaculos = generarObstaculos(track.stage, track);
    this.momentos = new Momentos(this);
    this.rampas = track.stage.rampas === false ? [] : track.sinCamino && track.rampas ? track.rampas : [...generarRampas(track.stage, track), ...this.piezas.P.rampas]; // W5 + las de las rutas
    if (!track.sinCamino) this.obstaculos = this.obstaculos.filter(o => !this.rampas.some(q => Math.hypot(o.x - q.x, o.z - q.z) < 9 + o.r)); this.obstaculos.decor = track.stage.decor; this.rejilla = new Rejilla(this.obstaculos); // QA-106: nada sobre las rampas
  }
  // W5: rampas de salto con truco. Despega a ≥ 50 km/h; en el aire el giro pulsado hace un 360° («¡GIRO DE ACERO!»): recto = +10 % Spin, a medias = tropiezo corto.
  procesarRampa(r, input, dt) {
    if (!this.rampas?.length || this.state !== 'carrera') return;
    if (r.y <= 0 && r.rampa) { const res = aterrizaje(r.truco); r.rampa = false; r.giroVis = 0; r.truco = null; if (res === 'bueno') { ganarSpin(r, 0.10 + estilo(r, 'truco')); darTurbo(r, 3, 'truco'); this.stands.events.push({ tipo: 'giro', racer: r }); } else if (!res) { darTurbo(r, 1, 'rampa'); ganarSpin(r, estilo(r, 'rampa')); } // caer recto ya premia; con giro completo, turbo máximo
      else if (res === 'torcido') { r.tropiezo = Math.max(r.tropiezo || 0, 0.28); r.speed *= 0.75; } return; }
    if (!r.rampa) { if (despega(this.rampas, r)) { r.vy = (r.mods?.salto ?? 7) * IMPULSO; r.y = 0.001; r.rampa = true; r.truco = { acum: 0, hecho: false }; r.giroVis = 0; this.stands.events.push({ tipo: 'rampa', racer: r }); } return; }
    r.truco = giroAire(r.truco, input?.giro || 0, dt); r.giroVis = r.truco.acum;
  }
  get label() { return this.state === 'cuenta' ? String(Math.min(3, Math.ceil(this.count))) : this.time < 1 ? '¡YA!' : ''; }
  position(r) { return 1 + this.racers.filter(o => o !== r && (o.finished ? (!r.finished || o.time < r.time) : !r.finished && o.t > r.t)).length; }
  update(dt, inputs) {
    if (this.state === 'cuenta') {
      this.count -= dt;
      if (this.count <= 0) { this.state = 'carrera'; this.time = 0; this.racers.forEach(r => { if (r.ai && r !== this.racers[0]) r.salida = Math.random() * 2.2 / Math.max(0.5, r.ai.dif); salir(r); }); }
      this.racers.forEach(r => r.update(dt, { acel: 0, giro: 0, sprint: false }, this.track));
      return;
    }
    this.clock = (this.clock || 0) + dt;
    if (this.state === 'carrera') {
      this.time += dt;
      const vet = TECNICAS.veterano.efecto;
      if (this.ayudaJugador) this.racers[0].ayuda = ayudaAtrasado(this.racers[0], this.racers, this.track.length); // JS12: rebufo suave al jugador muy atrasado
      this.racers.forEach(r => { r.velMax = Math.max(r.velMax || 0, r.speed);
        const vet1 = r.def.tecnica === 'veterano' && this.racers.some(o => o !== r && o.t > r.t && (o.t - r.t) * this.track.length < vet.distancia) ? vet.rebufoMult : 1;
        r.draftDe = null;
        r.draft = this.racers.some(o => { // rebufo general: pegado (< 8 u) detrás de un rival en cono de 20°
          if (o === r) return false;
          const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz);
          if (d > 13 || d < 0.5) return false;
          let a = Math.atan2(dx, dz) - r.heading; a = Math.atan2(Math.sin(a), Math.cos(a));
          if (Math.abs(a) < 0.24) { r.draftDe = o; return true; } return false;
        });
        const aliado = r.draft && r.bando && r.draftDe?.bando === r.bando; // W8/QA-104: +5 % extra si quien genera el rebufo es el compañero
        r.fx.rebufo = Math.max(vet1, r.draft && r.speed > 5 ? (aliado ? 1.13 : 1.08) : 1); pasoRebufo(r, dt);
      });
      this.stands.update(dt);
      actualizarCombate(this, dt); this.jefe?.update(dt);
      this.racers.forEach((r, i) => { r.cb.bloqueo = !!inputs[i]?.bloqueo && !r.fx.stun && !r.finished; if (inputs[i]?.golpe) golpear(this, r); if (inputs[i]?.dash !== undefined && inputs[i].dash !== null) iniciarDash(r, inputs[i].dash); });
      this.hazards.update(dt); this.zonas.update(dt); this.momentos.update(dt);
      this.racers.forEach((r, i) => { if (inputs[i]?.stand && !r.finished) this.stands.activar(r); if (inputs[i]?.mov && !r.finished) this.stands.activar(r, inputs[i].mov); });
    }
    this.racers.forEach((r, i) => {
      if (r.remoto) { this.red.mover(r, dt); return; } // lo simula otra persona (red/carrera.js)
      if (r.eliminado) { r.speed = 0; return; } // U4
      if (r.finished) { // tras la línea se frena en el ruedo de la meta, cada uno en su sitio y mirando al frente (el jugador, el que menos se aleja: la cámara lo rodea)
        const E = this.track.stage.embudo?.ancho; if (E && this.track.sinCamino && !this.arena) { r.paraEn ??= E * (r === this.racers[0] ? (E < 45 ? 0.08 : 0.2) : 0.14 + 0.26 * (((i * 7) % 11) / 11)); r.speed = Math.min(r.speed, Math.max(0, (this.track.meta.z + r.paraEn - r.z) * 2.3)); const g = Math.atan2(Math.sin(-r.heading), Math.cos(-r.heading)) * Math.min(1, 2.5 * dt); r.heading += g; r.dirMov = r.heading; } else r.speed *= Math.max(0, 1 - 0.7 * dt);
        r.update(dt, { acel: 0, giro: 0, sprint: false }, this.track); return; }
      const ox = r.x, oz = r.z; r.update(dt, inputs[i], this.track); if (!this.arena) pasoRampas(r, this, ox, oz, dt); this.procesarRampa(r, inputs[i], dt);
      if (!this.arena && (this.track.campo ? cruzaMeta(this.track, r.x, r.z) : (r.t >= 0.995 || Math.hypot(r.x - this.track.meta.x, r.z - this.track.meta.z) < this.track.radioMeta))) { r.finished = true; r.estimado = false; r.time = this.red ? this.red.tiempo() : this.state === 'carrera' ? this.time : this.time + (this.clock - this.clockFin); }
    });
    { const j = this.racers[0]; if (j?.rasgo === 'diego') { const s = Math.sin(j.heading), c = Math.cos(j.heading); const antes = j.presa; j.presa = !j.finished && this.racers.some(o => { if (o === j || o.finished || o.eliminado) return false; const dx = o.x - j.x, dz = o.z - j.z, d = Math.hypot(dx, dz); return d < 45 && dx * s + dz * c > d * 0.8; }); if (j.presa && !antes && !(j._presaT > this.time)) { j._presaT = this.time + 9; (j.flujo ||= []).push({ que: 'rasgo', texto: '¡Presa!' }); } } }
    if (this.state === 'carrera') this.piezas.update(dt);
    for (const r of this.racers) { if (r.spinPend) { ganarSpin(r, r.spinPend); r.spinPend = 0; } if (r.gracia > 0) r.gracia -= dt; if (r !== this.racers[0] && r.flujo?.length) r.flujo.length = 0; }
    this.recogerPartes(); this.collide(); this.colisionObstaculos(dt);
    if (this.state === 'carrera' && this.racers.length > 1) { this.sprints ||= crearSprints(); for (const e of actualizarSprints(this.sprints, this.racers, this.track.sinCamino ? (r => r.z / this.track.stage.largo) : undefined)) { const pt = puntosSprint(e.puesto); if (!pt) continue; e.racer.sprintPts = (e.racer.sprintPts || 0) + pt; if (e.puesto === 1) e.racer.sprintsOro = (e.racer.sprintsOro || 0) + 1; this.stands.events.push({ tipo: 'sprint', racer: e.racer, puesto: e.puesto, sprint: e.sprint }); } } // V4
    if (this.elim && this.state === 'carrera') for (const r of controlar(this.elim, this.racers)) { r.estimado = true; r.time = 1e5 + 100 - this.elim.orden.length * 10; r.x = r.z = 1e5; r.t = -1; r.restante = 1e9; /* QA-42/43: fuera de juego */ this.stands.events.push({ tipo: 'eliminado', racer: r }); } // U4
    if (this.finAlJefe && this.jefe?.estado === 'derrotado' && !this.racers[0].finished && this.state === 'carrera') { const p0 = this.racers[0]; p0.finished = true; p0.estimado = false; p0.time = this.time; } // T8: Carrera de jefes termina al derrotar al jefe
    if ((this.racers[0].finished || this.racers[0].eliminado) && this.state === 'carrera') this.cerrar();
  }
  cerrar() { this.state = 'resultados'; this.clockFin = this.clock; this.stands.limpiarFinal(); this.racers.forEach(r => { if (!r.finished && !r.eliminado) { r.estimado = true; r.time = estimarTiempo(this.time, r, this.track.length); } }); }
  // F5: el primero que pasa cerca recoge la parte: +0.3 resistencia y +2 pts de clasificación general al final.
  recogerPartes() {
    for (const p of this.partes) {
      if (p.dueño) continue;
      for (const r of this.racers) if (!r.remoto && Math.hypot(r.x - p.x, r.z - p.z) < p.r) { p.dueño = r; this.red?.parte(p, r); r.partes++; r.stamina = Math.min(1, r.stamina + 0.3); ganarSpin(r, 0.25); this.stands.events.push({ tipo: 'parte', racer: r }); break; }
    }
  }
  // Obstáculos: empuja fuera, frena según lo de frente que vayas y te hace rodearlos. Sin caídas ni aturdimientos (orden del jefe, 2026-12-24).
  colisionObstaculos(dt) {
    for (const r of this.racers) {
      r.tropiezo = Math.max(0, (r.tropiezo || 0) - dt); r.roce = Math.max(0, (r.roce || 0) - dt); r.choque = Math.max(0, (r.choque || 0) - dt);
      if (r.finished || r.fx?.fantasma) continue; // J6: fantasma atraviesa obstáculos
      for (const o of this.rejilla.cerca(r.x, r.z, 2.4)) {
        if (o.bajo && (r.y || 0) > 0.25 || o.im && o.i >= o.im.count) continue; // salto bien temporizado
        const dx = r.x - o.x, dz = r.z - o.z, d = Math.hypot(dx, dz) || 0.01, min = o.r + 0.9;
        if (d >= min) { if (d < min + 1.5 && r.speed > 8 && !(r.roce > 0)) { r.roce = 1; r.stamina = Math.min(1, r.stamina + 0.05); ganarSpin(r, 0.05); if (r.speed > 15 && d < min + 1) ganarSpin(r, estilo(r, 'roce')); } continue; } // roce sin chocar
        r.x += dx / d * (min - d); r.z += dz / d * (min - d);
        const frontal = -(dx * Math.sin(r.dirMov) + dz * Math.cos(r.dirMov)) / d; // 1 = de frente, 0 = de refilón
        { const lado = Math.sign(dx * Math.cos(r.dirMov) - dz * Math.sin(r.dirMov)) || 1, g = lado * (1.2 + 2.6 * Math.max(0, frontal)) * dt; r.heading += g; r.dirMov += g; } // lo rodea solo: nadie se queda empujando una roca
        if (r.speed > 8 && frontal < 0.5) { r.speed *= Math.max(0, 1 - 1.2 * dt); continue; } // de refilón se resbala
        if (r.speed > 8 && !(r.choque > 0)) { // de cara frena en seco, pero ni te caes ni te quedas aturdido
          const k = 0.62 * frontal * (r.rasgo === 'magent' ? 0.4 : 1) * (r.mods?.tropiezo ?? 1) * (r.fx?.revelar ? 0.5 : 1); r.speed *= 1 - k; r.choque = 0.5; r.tropiezo = 0.28; perderHerraduras(r, 2); romperCombo(r); r.der = null; if (r.turbo) r.turbo.t = Math.min(r.turbo.t, 0.2); (r.flujo ||= []).push({ que: 'choca', k }); }
      }
    }
  }
  // Colisión simple entre corredores (esferas r=1.2): separa y frena al que golpea por detrás.
  collide() {
    const R = this.racers;
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i], b = R[j], dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
      if (d2 >= 5.76 || d2 === 0 || a.fx?.fantasma || b.fx?.fantasma) continue; // J6: fantasma atraviesa rivales
      const d = Math.sqrt(d2), push = (2.4 - d) / 2, nx = dx / d, nz = dz / d;
      a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      const at = a.turbo && !b.turbo ? a : b.turbo && !a.turbo ? b : a.rasgo === 'wekapipo' && a.speed > 12 ? a : null, vi = at === a ? b : a; // quien va con turbo aparta al otro; sin turbo, el roce apenas frena
      if (at) { if (!(vi.empujado > this.time)) { vi.empujado = this.time + 1.5; vi.speed *= 0.72; const s = at === a ? 1 : -1; vi.x += nx * s * 1.6; vi.z += nz * s * 1.6; (at.flujo ||= []).push({ que: 'empuja' }); ganarSpin(at, estilo(at, 'golpe')); } }
      else (a.t < b.t ? a : b).speed *= 0.99;
    }
  }
  results() {
    const ok = r => (r.finished || r.estimado ? 1 : 0);
    return [...this.racers].sort((a, b) => (ok(b) - ok(a)) || (ok(a) ? a.time - b.time : b.t - a.t));
  }
}
export function fmt(t) { const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`; }
