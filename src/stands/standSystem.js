import { STANDS, TECNICAS } from '../data/stands.js';
import { robarParte, tienePoder, esParry, PARRY } from '../race/combate.js';
import { darTurbo } from '../race/flujo.js';
import { desplegar, onda, pasoArsenal, pasoEntes, trasImpacto, guiar, premioDerribo, rivalDelante, tieneArs, blancos } from './arsenal.js';
// Sistema de Stands/técnicas (sin Three.js). Spec: docs/specs/stands.md.
// Cada corredor: r.st = {id, def, cd, efectos:[{tipo, restante, ...}]}; r.fx = multiplicadores derivados.
const VEL_PROYECTIL = 60;

// ¿Está `o` dentro del cono de apuntado de `r` (ángulo total y alcance)? Usa r.aim ?? heading.
export function enCono(r, o, angulo, alcance) {
  const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz);
  if (d > alcance || d === 0) return d === 0;
  let a = Math.atan2(dx, dz) - (r.aim ?? r.heading); a = Math.atan2(Math.sin(a), Math.cos(a));
  return Math.abs(a) <= angulo / 2;
}
// H1: [m1 (E), m2 (Q), m3 (F), definitivo (G)]; cada mov = { nombre, cooldown, efecto }.
export function movimientosDe(ab) {
  if (!ab) return [null, null, null, null];
  return [ab.tipo === 'activo' ? { nombre: ab.nombreE || ab.nombre, cooldown: ab.cooldown, efecto: ab.efecto } : null, ab.extra?.[0] || null, ab.extra?.[1] || null, ab.definitivo || null];
}
// JS3: apuntado automático. Rumbo (rad) al rival más cercano por delante (±35° del rumbo, ≤ 90 u) o null (= disparo recto). Puro.
export function objetivoAuto(r, racers, alcance = 90, cono = 35 * Math.PI / 180) {
  let mejor = null, md = Infinity;
  for (const o of racers) {
    if (o === r || o.eliminado || o.finished) continue;
    const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz); if (d > alcance || d >= md) continue;
    let a = Math.atan2(dx, dz) - r.heading; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > cono) continue;
    mejor = Math.atan2(dx, dz); md = d;
  }
  return mejor;
}
// JS1: esquema de 3 teclas: E = movimiento 1, Q = el elegido del Stand (`q`, por defecto el 2.º extra), F = definitiva.
export const qDe = ab => ab?.q ?? 2;
export const movimientosJugables = ab => { const m = movimientosDe(ab); return [m[0], m[qDe(ab)], m[3]]; };
// H2: barra de Spin 0..1 (la maestría multiplica lo ganado)
export function ganarSpin(r, v) {
  if (!r || r.spin === undefined) return;
  const g = v * (1 + 0.15 * (r.maestria || 0)) * (v > 0 ? (r.mods?.spin ?? 1) : 1); r.spin = Math.min(1, Math.max(0, r.spin + g)); if (g > 0) r.spinGanado += g;
}
const potV = (v, pot) => (v > 1 ? 1 + (v - 1) * pot : v);
export const cdDe = (r, s) => (s === 0 ? r.st.cd : r.st.cds[s]);
export function abilityOf(def) { return def.stand ? STANDS[def.stand] : (def.tecnica && TECNICAS[def.tecnica]) || null; }
export function freshFx() { return { speedMult: 1, stun: false, invuln: false, noStamina: false, turnMult: 1, rebufo: 1, refleja: false, fantasma: false, revelar: false }; }

export class StandSystem {
  constructor(race) { this.race = race; this.proyectiles = []; this.trampas = []; this.senuelos = []; this.entes = []; this.events = []; this.nPlayer = 0; this.shout = null; race.racers.forEach(r => this.init(r)); }
  init(r) {
    const ab = abilityOf(r.def);
    r.combo = { n: 0, t: 0, ultimo: -1 }; r.mejorCombo = 0;
    r.st = { id: r.def.stand || r.def.tecnica, def: ab, cd: 0, cds: [0, 0, 0], efectos: [], ars: [], act: 1 };
    r.fx = freshFx();
  }
  hasActive(r, slot = 0) { return !!(r.st && r.st.def && movimientosDe(r.st.def)[slot]); }
  ready(r, slot = 0) { return this.hasActive(r, slot) && (slot === 3 ? (r.spin || 0) >= 1 : cdDe(r, slot) <= 0) && (!r.fx.stun || movimientosDe(r.st.def)[slot].efecto.tipo === 'limpiar'); } // J2: Sellar heridas se puede usar aturdido
  rivalAhead(r, alcance) {
    const L = this.race.track.length; let best = null;
    for (const o of this.race.racers) {
      if (o === r || o.t <= r.t) continue;
      const d = (o.t - r.t) * L;
      if (d <= alcance && (!best || o.t < best.t)) best = o;
    }
    return best;
  }
  // Rival más cercano al centro del cono (opcionalmente solo por delante).
  enConoMejor(r, angulo, alcance, soloDelante) {
    let best = null, ba = Infinity;
    for (const o of blancos(this.race, r)) {
      if (o === r || o.finished || (r.bando && o.bando === r.bando) || (soloDelante && o.t <= r.t) || !enCono(r, o, angulo, alcance)) continue;
      let a = Math.atan2(o.x - r.x, o.z - r.z) - (r.aim ?? r.heading); a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (a < ba) { ba = a; best = o; }
    }
    return best;
  }
  // En red: el daño de otra persona a los míos llega por mensaje, y el mío a los suyos se apunta para mandarlo.
  add(r, e) { const red = this.race.red; if (red && !red.permite(r)) return false; const ok = this.pon(r, e); if (ok && red) red.sumado(r, e); return ok; }
  ajena(r, slot, h) { r.aim = h; r.st.cd = 0; r.st.cds = [0, 0, 0]; r.fx.stun = false; r.st.efectos = r.st.efectos.filter(e => e.tipo !== 'stun'); if (slot === 3) r.spin = 1; this._ajena = true; try { this.activar(r, slot); } finally { this._ajena = false; r.aim = undefined; } }
  pon(r, e) { if (e.tipo === 'stun' && r.piedad) { if (r.gracia > 0) return false; e = { ...e, restante: Math.min(e.restante, 1.1) }; r.gracia = e.restante + 1.8; } // el jugador nunca queda clavado: aturdimientos cortos y un respiro entre golpes
    if (e.tipo === 'stun' && !r.fx.invuln) { const i = r.st.efectos.findIndex(x => x.tipo === 'suerte'); if (i >= 0) { r.st.efectos.splice(i, 1); this.events.push({ tipo: 'suerte', racer: r }); return false; } } // J2: el golpe de suerte anula el siguiente stun
    if (e.tipo === 'stun' && (r.fx.invuln || r.st.efectos.some(x => x.tipo === 'invuln'))) return false; r.st.efectos.push(e); if (e.tipo === 'stun') { ganarSpin(r, -0.10); if (r.combo) r.combo.n = 0; } return true; }
  // P3: combos. Acertar con un slot distinto al anterior en <= 1.5 s sube n; mismo slot o tarde, n = 1.
  comboN(r) { const c = r.combo; return c && c.n > 0 && this.race.time - c.t <= 1.5 ? c.n : 0; }
  sumaSpin(r, v) { ganarSpin(r, v); }
  // Golpe cuerpo a cuerpo sobre `o` (también al llegar una embestida). Devuelve true si aturde.
  golpeMelee(r, ef, slot, pot, o) {
    const race = this.race, bf = r.st.efectos.find(x => x.tipo === 'buff');
    if (o.fx.refleja) { const c = o.st.efectos.find(x => x.refleja && x.contra) || {}; this.add(r, { tipo: 'stun', restante: c.contra ?? 0.8 }); this.bloqueo(o); ganarSpin(o, 0.15); this.add(o, { tipo: 'speedMult', restante: 2, v: 1.1 }); return false; } // J2: el reflejo devuelve el golpe; Y1: el defensivo sale disparado (+10 % 2 s)
    if (!this.add(o, { tipo: 'stun', restante: ef.stun * pot * (bf?.stun || 1) })) return false; // Mundo jurásico: +50 % de stun
    this.acierto(r, slot, o); o.speed *= 0.6; ganarSpin(r, 0.10); robarParte(race, r, o); this.add(r, { tipo: 'speedMult', restante: 2, v: 1.08 }); this.add(o, { tipo: 'speedMult', restante: 1.5, v: 0.7 }); // Y1: el melee que acierta gana +8 % 2 s y frena al rival (-30 % 1,5 s)
    if (ef.empuje) { const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1; o.x += dx / d * ef.empuje; o.z += dz / d * ef.empuje; } // J1: empuje
    if (ef.roba) { const q = Math.min(o.stamina, ef.roba); o.stamina -= q; r.stamina = Math.min(1, r.stamina + q); }
    this.events.push({ tipo: 'impacto', racer: o, por: r, melee: true }); return true;
  }
  bloqueo(r) { this.events.push({ tipo: 'bloqueo', racer: r }); const a = tieneArs(r, 'ondaFin'); if (a) a.extra = Math.min(2, a.extra + 1); } // lo bloqueado carga la onda que suelta la armadura al abrirse
  acierto(r, slot, victima) {
    r.aciertos = (r.aciertos || 0) + 1; const c = r.combo; if (!c) return; const now = this.race.time || 0;
    c.n = slot !== c.ultimo && now - c.t <= 1.5 && c.n > 0 ? c.n + 1 : 1; c.ultimo = slot; c.t = now; r.mejorCombo = Math.max(r.mejorCombo || 0, c.n);
    if (c.n >= 3) ganarSpin(r, 0.1);
    if (c.n >= 2) this.events.push({ tipo: 'combo', racer: r, n: c.n });
    if (victima?.jefe) { if (r === this.race.racers[0]) victima.dañar(1); }
    if (victima) premioDerribo(this, r, victima, slot);
  }
  activar(r, slot = 0) { const red = this.race.red; if (!red) return this.lanza(r, slot); const ok = red.con(r, () => this.lanza(r, slot)); if (ok) red.activa(r, slot); return ok; }
  lanza(r, slot = 0) {
    if (!this.ready(r, slot) || (this.race.reglas?.id === 'sinStand' && r === this.race.racers[0])) return false; // U3: regla «Sin Stand»
    const ab = r.st.def, mv = movimientosDe(ab)[slot], ia = r.ai && !r.piedad, ef0 = ia && mv.efecto.ia ? { ...mv.efecto, ...mv.efecto.ia } : mv.efecto, race = this.race, p = race.racers.length ? r.t : 0;
    const ef00 = slot === 1 && (r.maestriaStand || 0) >= 2 && ef0.duracion ? { ...ef0, duracion: ef0.duracion * 1.2 } : ef0; // Y8b: maestría de Stand 2 = la Q dura +20 %
    const ef1 = slot === 3 && (r.maestria || 0) >= 3 && ef00.duracion ? { ...ef00, duracion: ef00.duracion * 1.5 } : ef00, ef = slot === 3 && this.comboN(r) >= 2 && ef1.duracion ? { ...ef1, duracion: ef1.duracion + 1 } : ef1; // Golden Spin: el definitivo dura +50 %
    const cd = mv.cooldown * (tienePoder(race, r, 'brazo') ? 0.85 : 1) * (race.reglas?.id === 'dobleSpin' ? 0.5 : 1), cn = this.comboN(r), pot = (1 + 0.3 * (r.spin || 0)) * (cn >= 3 ? 1.3 : cn === 2 ? 1.15 : 1); this.lastV = undefined; // pot: potencia por Spin
    if (!this._ajena && ef.tipo === 'projectile' && slot === 0 && ef.porAct && Math.min(4, 1 + Math.floor(p * 4)) === 4 && !race.racers.some(o => o !== r && o.t > r.t)) return false; // Tusk acto 4 siendo líder: sin objetivo, no se gasta nada
    if (!this._ajena && r.fx.fantasma && ['projectile', 'melee', 'pull', 'swap'].includes(ef.tipo)) return false; // J6/QA-113: en fantasma no se ataca (sin gastar resistencia)
    if (!this._ajena && r.piedad && !this.blanco(r, ef)) { this.events.push({ tipo: 'sinObjetivo', racer: r, slot }); return false; } // al jugador no se le gasta el poder en el aire: si no hay nadie a tiro, espera
    // Coste de resistencia al activar (C4): ef.coste, por defecto 0.08 salvo restauradores.
    if (ef.tipo !== 'staminaRestore') r.stamina = Math.max(0, r.stamina - (ef.coste ?? 0.08));
    let ok = true;
    switch (ef.tipo) {
      case 'projectile': {
        if (slot === 0) r.st.act = Math.min(4, 1 + Math.floor(p * 4));
        const stun = (ef.porAct ? ef.porAct[r.st.act - 1] : ef.stun) * pot;
        const act4 = (slot === 0 && ef.porAct && r.st.act === 4) || !!ef.homing, alcance = (act4 && ef.porAct ? 400 : (ef.alcance || 80)) * pot * (tienePoder(race, r, 'ojos') ? 1.3 : 1) * (1 + 0.5 * (r.carga || 0)), ang0 = r.aim ?? r.heading, n = ef.n || 1;
        // Proyectil real en el mundo: sale hacia r.aim (en abanico si n > 1); si falla, el cooldown se gasta igual.
        for (let i = 0; i < n; i++) { const ang = ang0 + (i - (n - 1) / 2) * (ef.abanico || 0); this.proyectiles.push({ slot, id: r.st.id, act: r.st.act, def: slot === 3, rebotes: ia && slot !== 3 ? 0 : ef.rebotePorAct ? ef.rebotePorAct[r.st.act - 1] : ef.rebote || 0, cadena: !!ef.cadena, bumeran: !!ef.bumeran, presa: r.piedad && !act4 ? rivalDelante(this, r, alcance, 0.62, r.x, r.z, ang) : null, suave: true, owner: r, x: r.x, z: r.z, vx: Math.sin(ang) * VEL_PROYECTIL, vz: Math.cos(ang) * VEL_PROYECTIL, recorrido: 0, alcance, radio: 1.5, stun, manejoMult: ef.manejoMult, dur: ef.duracion, homing: act4 }); }
        if (ef.speedMult) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: potV(ef.speedMult, pot) });
        break;
      }
      case 'speedMult': {
        let v = ef.opciones ? this.pick(ef.opciones, ef.pesos) : potV(ef.speedMult, pot);
        if (ef.opciones && r === race.racers[0] && race.clock !== undefined) { // Hey Ya!: timing con pulso (zona verde = mejor resultado)
          const verde = this.pulsoHeyYa(race.clock).verde, ops = ef.opciones; v = verde ? ops[ops.length - 1 - (Math.random() < 0.35 ? 1 : 0)] : ops[0];
        }
        if (ef.opciones) v = potV(v, pot);
        this.lastV = v;
        this.add(r, { tipo: 'speedMult', restante: ef.duracion, v, noStamina: !!ef.sinGastoResistencia });
        if (ef.turnMult) this.add(r, { tipo: 'turn', restante: ef.duracion, v: ef.turnMult });
        if (ef.suerte) this.add(r, { tipo: 'suerte', restante: ef.duracion });
        if (ef.alcanceMelee || ef.stunMelee) this.add(r, { tipo: 'buff', restante: ef.duracion, alcance: ef.alcanceMelee || 1, stun: ef.stunMelee || 1 }); // QA-115
        break;
      }
      case 'staminaRestore': { const baja = r.stamina < 0.4; r.stamina = Math.min(1, r.stamina + ef.cantidad); if (baja) this.add(r, { tipo: 'speedMult', restante: 3, v: 1.1 }); } // Y1: curarse con poca resistencia también da +10 % de velocidad 3 s
        if (ef.speedMult) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult }); break;
      case 'melee': { // golpe cuerpo a cuerpo en cono; sin objetivo también gasta cooldown
        const bf = r.st.efectos.find(x => x.tipo === 'buff'), cono = ef.cono * (tienePoder(race, r, 'ojos') ? 1.2 : 1), o = this.enConoMejor(r, cono, ef.alcance * (bf?.alcance || 1), false); // QA-115: Forma raptor +30 % de alcance
        if (o) this.golpeMelee(r, ef, slot, pot, o);
        else if ((r.piedad || r.ai) && ef.embestida) { const q = rivalDelante(this, r, ef.embestida * (ia ? 0.6 : 1) * (bf?.alcance || 1), 0.8); if (q) r.st.ars.push({ que: 'embestida', t: 0.5, o: q, ef, slot, pot, alcance: ef.alcance }); } // el jugador se lanza sobre el rival y golpea al llegar
        break;
      }
      case 'invuln': this.add(r, { tipo: 'invuln', restante: ef.duracion, bloqueo: true, refleja: !!ef.refleja, contra: ef.contra }); if (ef.spin) ganarSpin(r, ef.spin); if (ef.speedMult !== undefined) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult }); break;
      case 'pull': {
        const target = this.enConoMejor(r, r.piedad ? 0.9 : 0.7, ef.alcance, false); // cono 40°; sin objetivo también gasta cooldown
        if (target) this.add(r, { tipo: 'pull', restante: ef.duracion, target, golpe: ef.golpe, slot, tirachinas: ef.tirachinas });
        break;
      }
      case 'swap': {
        const o = this.enConoMejor(r, r.piedad ? 0.9 : 0.52, ef.alcance, true); // cono 30°, rival por delante
        if (!o) break;
        this.events.push({ tipo: 'cambio', racer: r, otro: o, x0: r.x, z0: r.z, x1: o.x, z1: o.z }); this.acierto(r, slot, o);
        for (const k of ['x', 'z', 'heading', 't', 'hint']) { const tmp = r[k]; r[k] = o[k]; o[k] = tmp; }
        this.add(r, { tipo: 'invuln', restante: ef.invuln });
        this.add(o, { tipo: 'stun', restante: ef.stunRival });
        break;
      }
      case 'limpiar': r.st.efectos = r.st.efectos.filter(e => e.tipo !== 'stun' && !(e.tipo === 'turn' && e.v < 1)); r.fx.stun = false; // QA-117: no quita lentitudes propias
         if (ef.invuln) this.add(r, { tipo: 'invuln', restante: ef.invuln }); break; // J2
      case 'trampa': { const L = 4, hx = Math.sin(r.heading), hz = Math.cos(r.heading); this.trampas.push({ x: r.x - hx * L, z: r.z - hz * L, r: ef.radio || 4, t: ef.t || 5, owner: r, manejoMult: ef.manejoMult, dur: ef.dur }); break; } // J2
      case 'revelar': this.add(r, { tipo: 'revelar', restante: ef.duracion }); break; // J2: tropiezos a la mitad y obstáculos resaltados
      case 'senuelo': this.senuelos.push({ x: r.x, z: r.z, t: ef.duracion, owner: r }); if (ef.invuln) this.add(r, { tipo: 'invuln', restante: ef.invuln }); break; // J6
      case 'fantasma': this.add(r, { tipo: 'fantasma', restante: ef.duracion }); break; // J6
      default: ok = false;
    }
    if (!ok) return false;
    desplegar(this, r, ef, slot);
    r.st.poseT = 0.8; // E4b: pose de Stand
    if (slot === 3) { r.spin = 0; } if (slot === 0) r.usosE = (r.usosE || 0) + 1; r.carga = 0; if (slot === 0) r.st.cd = (r.maestriaStand || 0) >= 1 ? cd * 0.9 : cd; /* Y8: maestría 1 = −10 % de recarga de E */ else if (slot < 3) r.st.cds[slot] = cd;
    this.events.push({ tipo: 'activar', racer: r, nombre: mv.nombre, valor: this.lastV, slot, definitivo: slot === 3 });
    if (r === this.race.racers[0]) this.nPlayer++;
    if (r === this.race.racers[0]) this.shout = { texto: `¡${mv.nombre}!`, t: slot === 3 ? 1.6 : 1, def: slot === 3 };
    return true;
  }
  // Rival al que alcanzaría ahora mismo un movimiento (o true si no necesita objetivo).
  blanco(r, ef) {
    const bf = r.st.efectos.find(x => x.tipo === 'buff')?.alcance || 1;
    if (ef.tipo === 'melee') return this.enConoMejor(r, ef.cono, ef.alcance * bf, false) || rivalDelante(this, r, (ef.embestida || 0) * bf, 0.8);
    if (ef.tipo === 'swap') return this.enConoMejor(r, 0.9, ef.alcance, true); if (ef.tipo === 'pull') return this.enConoMejor(r, 0.9, ef.alcance, false);
    return true;
  }
  // Pulso de Hey Ya! (ciclo 1.2 s, zona verde 0.25 s).
  pulsoHeyYa(clock) { const f = clock % 1.2; return { fase: f / 1.2, verde: f < 0.25 }; }
  pick(ops, pesos) { let x = Math.random(), i = 0; for (; i < ops.length - 1; i++) { x -= pesos[i]; if (x < 0) break; } return ops[i]; }
  update(dt) {
    const L = this.race.track.length;
    const red = this.race.red, cada = r => {
      r.st.cds ??= [0, 0, 0]; r.st.cd = Math.max(0, r.st.cd - dt); r.st.cds[1] = Math.max(0, r.st.cds[1] - dt); r.st.cds[2] = Math.max(0, r.st.cds[2] - dt); if (r.st.poseT > 0) r.st.poseT -= dt;
      const fx = r.fx; Object.assign(fx, freshFx(), { rebufo: fx.rebufo });
      r.st.efectos = r.st.efectos.filter(e => (e.restante -= dt) > 0);
      for (const e of r.st.efectos) {
        if (e.tipo === 'speedMult') { fx.speedMult = Math.min(1.35, fx.speedMult * e.v); /* QA-150: tope +35 % */ if (e.noStamina) fx.noStamina = true; }
        else if (e.tipo === 'invuln') { fx.invuln = true; if (e.refleja) fx.refleja = true; }
        else if (e.tipo === 'fantasma') fx.fantasma = true;
        else if (e.tipo === 'revelar') fx.revelar = true;
        else if (e.tipo === 'stun') fx.stun = true;
        else if (e.tipo === 'turn') fx.turnMult *= e.v;
        else if (e.tipo === 'pull') {
          const o = e.target; if (o.eliminado || o.finished) { e.restante = 0; continue; } // QA-112
        const dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, 30 * dt);
          r.x += dx / d * s; r.z += dz / d * s;
          if (e.golpe && !e.hecho && d < 6) { e.hecho = true; if (e.tirachinas) { e.restante = 0; darTurbo(r, e.tirachinas, 'poder'); } if (this.add(o, { tipo: 'stun', restante: e.golpe })) { ganarSpin(r, 0.1); this.acierto(r, e.slot ?? 1, o); this.events.push({ tipo: 'impacto', racer: o, por: r, melee: true }); } } // J1/J6: el lazo golpea al llegar
        }
      }
      if (fx.invuln) fx.stun = false;
      pasoArsenal(this, r, dt);
    };
    for (const r of blancos(this.race, this.race.racers[0])) if (red) red.con(r, () => cada(r)); else cada(r);
    pasoEntes(this, dt); this.recarga();
    const vuela = p => {
      if (!guiar(this, p, dt)) return false;
      if (p.homing) { // Tusk Act 4: gira hacia el rival más adelantado a 2.5 rad/s
        if (p.vuelve?.a.eliminado) p.vuelve = null; // QA-122
        if (p.vuelve) { const a = p.vuelve.a, sp = Math.hypot(p.vx, p.vz), cur = Math.atan2(p.vx, p.vz); let d = Math.atan2(a.x - p.x, a.z - p.z) - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = cur + Math.max(-4 * dt, Math.min(4 * dt, d)); p.vx = Math.sin(n) * sp; p.vz = Math.cos(n) * sp; if ((p.vuelve.t -= dt) <= 0) { p.vuelve = null; p.homing = p.homingOrig; } } // QA-110a: vuelve al dueño original 1 s
        else {
        const sn = this.senuelos.find(q => q.owner !== p.owner && Math.hypot(q.x - p.x, q.z - p.z) < 30); // J6: el señuelo atrae los teledirigidos
        if (sn) { const sp = Math.hypot(p.vx, p.vz), cur = Math.atan2(p.vx, p.vz); let d = Math.atan2(sn.x - p.x, sn.z - p.z) - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const n = cur + Math.max(-5 * dt, Math.min(5 * dt, d)); p.vx = Math.sin(n) * sp; p.vz = Math.cos(n) * sp; if (Math.hypot(sn.x - p.x, sn.z - p.z) < 2) { sn.t = 0; return false; } }
        else { let t = null; for (const o of blancos(this.race, p.owner)) if (o !== p.owner && !(p.owner.bando && o.bando === p.owner.bando) && o.t > p.owner.t && (!t || o.t > t.t)) t = o;
        if (t) {
          const sp = Math.hypot(p.vx, p.vz), cur = Math.atan2(p.vx, p.vz);
          let d = Math.atan2(t.x - p.x, t.z - p.z) - cur; d = Math.atan2(Math.sin(d), Math.cos(d));
          const n = cur + Math.max(-2.5 * dt, Math.min(2.5 * dt, d)); p.vx = Math.sin(n) * sp; p.vz = Math.cos(n) * sp;
        } } }
      }
      p.x += p.vx * dt; p.z += p.vz * dt; p.recorrido += Math.hypot(p.vx, p.vz) * dt;
      for (const t of blancos(this.race, p.owner)) {
        if (p.dados?.has(t) || t === p.owner || (p.owner.bando && t.bando === p.owner.bando) || Math.hypot(t.x - p.x, t.z - p.z) >= p.radio + 1) continue; // W8/QA-101: sin fuego amigo
        if (t.cb?.dashT > 0) { // dash: el proyectil atraviesa; esquiva si pasa muy cerca (una vez por proyectil)
          if (!p.esquivado && Math.hypot(t.x - p.x, t.z - p.z) < 3) { p.esquivado = true; ganarSpin(t, 0.08); this.events.push({ tipo: 'esquiva', racer: t }); }
          continue;
        }
        if (t.fx.refleja && t.fx.invuln && !p.reflejado) { const c = t.st.efectos.find(x => x.refleja && x.contra); if (c && p.owner !== t) this.add(p.owner, { tipo: 'stun', restante: c.contra }); /* QA-110b: Contragolpe */ if (p.owner !== t) p.vuelve = { a: p.owner, t: 1 }; /* QA-123 */ p.homingOrig = !!p.homing; p.vx = -p.vx; p.vz = -p.vz; p.owner = t; p.recorrido = 0; p.homing = true; p.reflejado = 1; p.presa = null; p.regresa = 0; p.bumeran = false; p.rebotes = 0; t.stamina = Math.min(1, t.stamina + 0.2); this.bloqueo(t); ganarSpin(t, 0.15); return true; } // J2: reflejo
        if (t.fx.invuln && t.st.efectos.some(e => e.bloqueo)) { t.stamina = Math.min(1, t.stamina + 0.2); ganarSpin(t, 0.15); this.add(t, { tipo: 'speedMult', restante: 2, v: 1.1 }); /* Y1: bloquear da +10 % 2 s */ this.bloqueo(t); }
        if (!t.fx.invuln && t.cb?.bloqueo && esParry(t)) { ganarSpin(t, PARRY.spin); this.events.push({ tipo: 'parry', racer: t, por: p.owner }); return false; } // U5: el proyectil se anula
        if (!t.fx.invuln) {
          if (p.stun) { if (this.add(t, { tipo: 'stun', restante: p.stun * (t.cb?.bloqueo ? 0.5 : 1) }) && p.owner.cb) robarParte(this.race, p.owner, t); }
          if (t.cb?.bloqueo) { this.events.push({ tipo: 'bloqueo', racer: t }); ganarSpin(t, 0.1); }
          ganarSpin(p.owner, 0.12); this.acierto(p.owner, p.slot ?? 0, t);
          if (p.manejoMult) this.add(t, { tipo: 'turn', restante: p.dur, v: p.manejoMult });
        }
        this.events.push({ tipo: 'impacto', racer: t, por: p.owner, def: p.def });
        if (p.piedra) onda(this, p.owner, p.piedra, 0.5, { x: t.x, z: t.z, slot: p.slot ?? 0 });
        return trasImpacto(this, p, t);
      }
      if (p.recorrido >= p.alcance && !p.regresa) { if (!p.dados && !p.piedra) { this.events.push({ tipo: 'fallo', racer: p.owner }); if (p.owner.combo) p.owner.combo.n = 0; } if (p.bumeran) { p.regresa = 3; p.presa = null; return true; } return false; }
      return true;
    };
    { const L0 = this.proyectiles, n0 = L0.length, quedan = L0.filter(p => (red ? red.con(p.owner, () => vuela(p)) : vuela(p))); this.proyectiles = L0.length > n0 ? [...quedan, ...L0.slice(n0)] : quedan; }
    const nube = tr => { // J2: nube de carne
      if ((tr.t -= dt) <= 0) return false;
      for (const o of blancos(this.race, tr.owner)) if (o !== tr.owner && !(tr.owner.bando && o.bando === tr.owner.bando) && !o.fx.fantasma && Math.hypot(o.x - tr.x, o.z - tr.z) < tr.r) { this.add(o, { tipo: 'turn', restante: tr.dur, v: tr.manejoMult }); o.tapado = tr.dur * 0.6; this.events.push({ tipo: 'impacto', racer: o, por: tr.owner }); return false; }
      return true;
    };
    this.trampas = this.trampas.filter(tr => (red ? red.con(tr.owner, () => nube(tr)) : nube(tr)));
    this.senuelos = this.senuelos.filter(q => (q.t -= dt) > 0);
    if (this.shout) { this.shout.t -= dt; if (this.shout.t <= 0) this.shout = null; }
  }
  // QA-111: fin de carrera: limpia efectos (fantasma, invuln…) que ya no se actualizan.
  // Correr bien recarga los poderes del jugador: cada herradura −0,25 s y cada derrape con turbo −1,2 s.
  recarga() {
    const r = this.race.racers[0]; if (!r?.piedad) return; const h = r.herrTotal || 0, d = r.nDerrapes || 0, a = (this._rec ||= { h, d }), q = 0.25 * Math.max(0, h - a.h) + 1.2 * Math.max(0, d - a.d); a.h = h; a.d = d;
    if (q) { r.st.cd = Math.max(0, r.st.cd - q); r.st.cds[1] = Math.max(0, r.st.cds[1] - q); r.st.cds[2] = Math.max(0, r.st.cds[2] - q); }
  }
  limpiarFinal() { for (const r of this.race.racers) { r.st.efectos = []; r.st.ars = []; r.iman = 0; Object.assign(r.fx, freshFx(), { rebufo: 1 }); } this.proyectiles = []; this.trampas = []; this.senuelos = []; this.entes = []; }
  // ¿Debe la IA activar ahora? Condiciones de docs/specs/stands.md §IA.
  aiWants(r, slot = 0) {
    if (!this.ready(r, slot)) return false;
    const ef = movimientosDe(r.st.def)[slot].efecto, race = this.race;
    switch (ef.tipo) {
      case 'melee': return !!this.enConoMejor(r, ef.cono, ef.alcance, false) || !!rivalDelante(this, r, (ef.embestida || 0) * 0.55, 0.7);
      case 'projectile': return !!this.rivalAhead(r, 40);
      case 'pull': return !!this.enConoMejor(r, 0.7, ef.alcance || 40, false); // QA-116: con cono
      case 'speedMult': return r.stamina > 0.3 && Math.abs(r.heading) < 2;
      case 'staminaRestore': return r.stamina < (ef.speedMult ? 0.5 : 0.3); // si además da velocidad, la IA lo usa antes
      case 'swap': { const o = this.enConoMejor(r, 0.52, ef.alcance, true); return !!o && (r.t > 0.6 || race.racers.every(x => x.t <= o.t)); }
      case 'limpiar': return r.fx.stun || r.st.efectos.some(e => e.tipo === 'turn' && e.v < 1);
      case 'trampa': return race.racers.some(o => o !== r && !(r.bando && o.bando === r.bando) && o.t < r.t && (r.t - o.t) * race.track.length < 15);
      case 'revelar': return !r.st.efectos.some(e => e.tipo === 'revelar') && !!race.rejilla?.cerca(r.x, r.z, 40).length;
      case 'senuelo': return this.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < 25);
      case 'fantasma': return !!race.rejilla?.cerca(r.x, r.z, 10).length;
      case 'invuln': { // QA-114 / Z1: amenaza = proyectil enemigo llegando en < 0,6 s o rival melee a < 8 u con el golpe listo (80 % de las veces por amenaza)
        if (r.st.efectos.length !== 0) return false;
        const proy = this.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < Math.max(15, 0.6 * Math.hypot(p.vx || 0, p.vz || 0)));
        const melee = this.race.racers.some(o => o !== r && !o.finished && !o.eliminado && !(r.bando && o.bando === r.bando) && o.st?.def?.rol === 'melee' && (o.st.cd || 0) <= 0 && Math.hypot(o.x - r.x, o.z - r.z) < 8);
        if (!proy && !melee) return false;
        return Math.random() < 0.8; }
      default: return false;
    }
  }
}
