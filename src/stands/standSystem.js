import { STANDS, TECNICAS } from '../data/stands.js';
import { robarParte, tienePoder, esParry, PARRY } from '../race/combate.js';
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
  return [ab.tipo === 'activo' ? { nombre: ab.nombre, cooldown: ab.cooldown, efecto: ab.efecto } : null, ab.extra?.[0] || null, ab.extra?.[1] || null, ab.definitivo || null];
}
// H2: barra de Spin 0..1 (la maestría multiplica lo ganado)
export function ganarSpin(r, v) {
  if (!r || r.spin === undefined) return;
  const g = v * (1 + 0.15 * (r.maestria || 0)) * (v > 0 ? (r.mods?.spin ?? 1) : 1); r.spin = Math.min(1, Math.max(0, r.spin + g)); if (g > 0) r.spinGanado += g;
}
const potV = (v, pot) => (v > 1 ? 1 + (v - 1) * pot : v);
export const cdDe = (r, s) => (s === 0 ? r.st.cd : r.st.cds[s]);
export function abilityOf(def) { return def.stand ? STANDS[def.stand] : (def.tecnica && TECNICAS[def.tecnica]) || null; }
export function freshFx() { return { speedMult: 1, stun: false, invuln: false, noStamina: false, turnMult: 1, rebufo: 1 }; }

export class StandSystem {
  constructor(race) { this.race = race; this.proyectiles = []; this.events = []; this.nPlayer = 0; this.shout = null; race.racers.forEach(r => this.init(r)); }
  init(r) {
    const ab = abilityOf(r.def);
    r.combo = { n: 0, t: 0, ultimo: -1 }; r.mejorCombo = 0;
    r.st = { id: r.def.stand || r.def.tecnica, def: ab, cd: 0, cds: [0, 0, 0], efectos: [], act: 1 };
    r.fx = freshFx();
  }
  hasActive(r, slot = 0) { return !!(r.st && r.st.def && movimientosDe(r.st.def)[slot]); }
  ready(r, slot = 0) { return this.hasActive(r, slot) && (slot === 3 ? (r.spin || 0) >= 1 : cdDe(r, slot) <= 0) && !r.fx.stun; }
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
    for (const o of this.race.racers) {
      if (o === r || o.finished || (r.bando && o.bando === r.bando) || (soloDelante && o.t <= r.t) || !enCono(r, o, angulo, alcance)) continue;
      let a = Math.atan2(o.x - r.x, o.z - r.z) - (r.aim ?? r.heading); a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
      if (a < ba) { ba = a; best = o; }
    }
    return best;
  }
  add(r, e) { if (e.tipo === 'stun' && (r.fx.invuln || r.st.efectos.some(x => x.tipo === 'invuln'))) return false; r.st.efectos.push(e); if (e.tipo === 'stun') { ganarSpin(r, -0.10); if (r.combo) r.combo.n = 0; } return true; }
  // P3: combos. Acertar con un slot distinto al anterior en <= 1.5 s sube n; mismo slot o tarde, n = 1.
  comboN(r) { const c = r.combo; return c && c.n > 0 && this.race.time - c.t <= 1.5 ? c.n : 0; }
  acierto(r, slot) {
    r.aciertos = (r.aciertos || 0) + 1; const c = r.combo; if (!c) return; const now = this.race.time || 0;
    c.n = slot !== c.ultimo && now - c.t <= 1.5 && c.n > 0 ? c.n + 1 : 1; c.ultimo = slot; c.t = now; r.mejorCombo = Math.max(r.mejorCombo || 0, c.n);
    if (c.n >= 3) ganarSpin(r, 0.1);
    if (c.n >= 2) this.events.push({ tipo: 'combo', racer: r, n: c.n });
  }
  activar(r, slot = 0) {
    if (!this.ready(r, slot) || (this.race.reglas?.id === 'sinStand' && r === this.race.racers[0])) return false; // U3: regla «Sin Stand»
    const ab = r.st.def, mv = movimientosDe(ab)[slot], ef0 = mv.efecto, race = this.race, p = race.racers.length ? r.t : 0;
    const ef1 = slot === 3 && (r.maestria || 0) >= 3 && ef0.duracion ? { ...ef0, duracion: ef0.duracion * 1.5 } : ef0, ef = slot === 3 && this.comboN(r) >= 2 && ef1.duracion ? { ...ef1, duracion: ef1.duracion + 1 } : ef1; // Golden Spin: el definitivo dura +50 %
    const cd = mv.cooldown * (tienePoder(race, r, 'brazo') ? 0.85 : 1) * (race.reglas?.id === 'dobleSpin' ? 0.5 : 1), cn = this.comboN(r), pot = (1 + 0.3 * (r.spin || 0)) * (cn >= 3 ? 1.3 : cn === 2 ? 1.15 : 1); this.lastV = undefined; // pot: potencia por Spin
    if (ef.tipo === 'projectile' && slot === 0 && ef.porAct && Math.min(4, 1 + Math.floor(p * 4)) === 4 && !race.racers.some(o => o !== r && o.t > r.t)) return false; // Tusk acto 4 siendo líder: sin objetivo, no se gasta nada
    // Coste de resistencia al activar (C4): ef.coste, por defecto 0.08 salvo restauradores.
    if (ef.tipo !== 'staminaRestore') r.stamina = Math.max(0, r.stamina - (ef.coste ?? 0.08));
    let ok = true;
    switch (ef.tipo) {
      case 'projectile': {
        if (slot === 0) r.st.act = Math.min(4, 1 + Math.floor(p * 4));
        const stun = (ef.porAct ? ef.porAct[r.st.act - 1] : ef.stun) * pot;
        const act4 = (slot === 0 && ef.porAct && r.st.act === 4) || !!ef.homing, alcance = (act4 && ef.porAct ? 400 : (ef.alcance || 80)) * pot * (tienePoder(race, r, 'ojos') ? 1.3 : 1) * (1 + 0.5 * (r.carga || 0)), ang0 = r.aim ?? r.heading, n = ef.n || 1;
        // Proyectil real en el mundo: sale hacia r.aim (en abanico si n > 1); si falla, el cooldown se gasta igual.
        for (let i = 0; i < n; i++) { const ang = ang0 + (i - (n - 1) / 2) * (ef.abanico || 0); this.proyectiles.push({ slot, owner: r, x: r.x, z: r.z, vx: Math.sin(ang) * VEL_PROYECTIL, vz: Math.cos(ang) * VEL_PROYECTIL, recorrido: 0, alcance, radio: 1.5, stun, manejoMult: ef.manejoMult, dur: ef.duracion, homing: act4 }); }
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
        break;
      }
      case 'staminaRestore': r.stamina = Math.min(1, r.stamina + ef.cantidad); if (ef.speedMult) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult }); break;
      case 'melee': { // golpe cuerpo a cuerpo en cono; sin objetivo también gasta cooldown
        const o = this.enConoMejor(r, ef.cono * (tienePoder(race, r, 'ojos') ? 1.2 : 1), ef.alcance, false);
        if (o && this.add(o, { tipo: 'stun', restante: ef.stun * pot })) { this.acierto(r, slot); o.speed *= 0.6; ganarSpin(r, 0.10); robarParte(race, r, o); this.events.push({ tipo: 'impacto', racer: o, por: r }); }
        break;
      }
      case 'invuln': this.add(r, { tipo: 'invuln', restante: ef.duracion, bloqueo: true }); if (ef.speedMult !== undefined) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult }); break;
      case 'pull': {
        const target = this.enConoMejor(r, 0.7, ef.alcance, false); // cono 40°; sin objetivo también gasta cooldown
        if (target) this.add(r, { tipo: 'pull', restante: ef.duracion, target });
        break;
      }
      case 'swap': {
        const o = this.enConoMejor(r, 0.52, ef.alcance, true); // cono 30°, rival por delante
        if (!o) break;
        this.acierto(r, slot);
        for (const k of ['x', 'z', 'heading', 't', 'hint']) { const tmp = r[k]; r[k] = o[k]; o[k] = tmp; }
        this.add(r, { tipo: 'invuln', restante: ef.invuln });
        this.add(o, { tipo: 'stun', restante: ef.stunRival });
        break;
      }
      default: ok = false;
    }
    if (!ok) return false;
    r.st.poseT = 0.8; // E4b: pose de Stand
    if (slot === 3) { r.spin = 0; } if (slot === 0) r.usosE = (r.usosE || 0) + 1; r.carga = 0; if (slot === 0) r.st.cd = cd; else if (slot < 3) r.st.cds[slot] = cd;
    this.events.push({ tipo: 'activar', racer: r, nombre: mv.nombre, valor: this.lastV, slot, definitivo: slot === 3 });
    if (r === this.race.racers[0]) this.nPlayer++;
    if (r === this.race.racers[0]) this.shout = { texto: `¡${mv.nombre}!`, t: slot === 3 ? 1.6 : 1, def: slot === 3 };
    return true;
  }
  // Pulso de Hey Ya! (ciclo 1.2 s, zona verde 0.25 s).
  pulsoHeyYa(clock) { const f = clock % 1.2; return { fase: f / 1.2, verde: f < 0.25 }; }
  pick(ops, pesos) { let x = Math.random(), i = 0; for (; i < ops.length - 1; i++) { x -= pesos[i]; if (x < 0) break; } return ops[i]; }
  update(dt) {
    const L = this.race.track.length;
    for (const r of this.race.racers) {
      r.st.cds ??= [0, 0, 0]; r.st.cd = Math.max(0, r.st.cd - dt); r.st.cds[1] = Math.max(0, r.st.cds[1] - dt); r.st.cds[2] = Math.max(0, r.st.cds[2] - dt); if (r.st.poseT > 0) r.st.poseT -= dt;
      const fx = r.fx; Object.assign(fx, freshFx(), { rebufo: fx.rebufo });
      r.st.efectos = r.st.efectos.filter(e => (e.restante -= dt) > 0);
      for (const e of r.st.efectos) {
        if (e.tipo === 'speedMult') { fx.speedMult *= e.v; if (e.noStamina) fx.noStamina = true; }
        else if (e.tipo === 'invuln') fx.invuln = true;
        else if (e.tipo === 'stun') fx.stun = true;
        else if (e.tipo === 'turn') fx.turnMult *= e.v;
        else if (e.tipo === 'pull') {
          const o = e.target, dx = o.x - r.x, dz = o.z - r.z, d = Math.hypot(dx, dz) || 1, s = Math.min(d, 30 * dt);
          r.x += dx / d * s; r.z += dz / d * s;
        }
      }
      if (fx.invuln) fx.stun = false;
    }
    this.proyectiles = this.proyectiles.filter(p => {
      if (p.homing) { // Tusk Act 4: gira hacia el rival más adelantado a 2.5 rad/s
        let t = null; for (const o of this.race.racers) if (o !== p.owner && !(p.owner.bando && o.bando === p.owner.bando) && o.t > p.owner.t && (!t || o.t > t.t)) t = o;
        if (t) {
          const sp = Math.hypot(p.vx, p.vz), cur = Math.atan2(p.vx, p.vz);
          let d = Math.atan2(t.x - p.x, t.z - p.z) - cur; d = Math.atan2(Math.sin(d), Math.cos(d));
          const n = cur + Math.max(-2.5 * dt, Math.min(2.5 * dt, d)); p.vx = Math.sin(n) * sp; p.vz = Math.cos(n) * sp;
        }
      }
      p.x += p.vx * dt; p.z += p.vz * dt; p.recorrido += Math.hypot(p.vx, p.vz) * dt;
      for (const t of this.race.racers) {
        if (t === p.owner || (p.owner.bando && t.bando === p.owner.bando) || Math.hypot(t.x - p.x, t.z - p.z) >= p.radio + 1) continue; // W8/QA-101: sin fuego amigo
        if (t.cb?.dashT > 0) { // dash: el proyectil atraviesa; esquiva si pasa muy cerca (una vez por proyectil)
          if (!p.esquivado && Math.hypot(t.x - p.x, t.z - p.z) < 3) { p.esquivado = true; ganarSpin(t, 0.08); this.events.push({ tipo: 'esquiva', racer: t }); }
          continue;
        }
        if (t.fx.invuln && t.st.efectos.some(e => e.bloqueo)) { t.stamina = Math.min(1, t.stamina + 0.2); ganarSpin(t, 0.15); this.events.push({ tipo: 'bloqueo', racer: t }); }
        if (!t.fx.invuln && t.cb?.bloqueo && esParry(t)) { ganarSpin(t, PARRY.spin); this.events.push({ tipo: 'parry', racer: t, por: p.owner }); return false; } // U5: el proyectil se anula
        if (!t.fx.invuln) {
          if (p.stun) { if (this.add(t, { tipo: 'stun', restante: p.stun * (t.cb?.bloqueo ? 0.5 : 1) }) && p.owner.cb) robarParte(this.race, p.owner, t); }
          if (t.cb?.bloqueo) { this.events.push({ tipo: 'bloqueo', racer: t }); ganarSpin(t, 0.1); }
          ganarSpin(p.owner, 0.12); this.acierto(p.owner, p.slot ?? 0);
          if (p.manejoMult) this.add(t, { tipo: 'turn', restante: p.dur, v: p.manejoMult });
        }
        this.events.push({ tipo: 'impacto', racer: t, por: p.owner });
        return false;
      }
      if (p.recorrido >= p.alcance) { this.events.push({ tipo: 'fallo', racer: p.owner }); if (p.owner.combo) p.owner.combo.n = 0; return false; }
      return true;
    });
    if (this.shout) { this.shout.t -= dt; if (this.shout.t <= 0) this.shout = null; }
  }
  // ¿Debe la IA activar ahora? Condiciones de docs/specs/stands.md §IA.
  aiWants(r, slot = 0) {
    if (!this.ready(r, slot)) return false;
    const ef = movimientosDe(r.st.def)[slot].efecto, race = this.race;
    switch (ef.tipo) {
      case 'melee': return !!this.enConoMejor(r, ef.cono, ef.alcance, false);
      case 'projectile': return !!this.rivalAhead(r, 40);
      case 'pull': return !!this.rivalAhead(r, 40);
      case 'speedMult': return r.stamina > 0.3 && Math.abs(r.heading) < 2;
      case 'staminaRestore': return r.stamina < 0.3;
      case 'swap': { const o = this.enConoMejor(r, 0.52, ef.alcance, true); return !!o && (r.t > 0.6 || race.racers.every(x => x.t <= o.t)); }
      case 'invuln': return r.st.efectos.length === 0 && (slot === 0 ? this.proyectiles.some(p => p.target === r) : this.proyectiles.some(p => p.owner !== r && Math.hypot(p.x - r.x, p.z - r.z) < 15));
      default: return false;
    }
  }
}
