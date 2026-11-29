import { STANDS, TECNICAS } from '../data/stands.js';
// Sistema de Stands/técnicas (sin Three.js). Spec: docs/specs/stands.md.
// Cada corredor: r.st = {id, def, cd, efectos:[{tipo, restante, ...}]}; r.fx = multiplicadores derivados.
const VEL_PROYECTIL = 60;

export function abilityOf(def) { return def.stand ? STANDS[def.stand] : (def.tecnica && TECNICAS[def.tecnica]) || null; }
export function freshFx() { return { speedMult: 1, stun: false, invuln: false, noStamina: false, turnMult: 1, rebufo: 1 }; }

export class StandSystem {
  constructor(race) { this.race = race; this.proyectiles = []; this.events = []; this.nPlayer = 0; this.shout = null; race.racers.forEach(r => this.init(r)); }
  init(r) {
    const ab = abilityOf(r.def);
    r.st = { id: r.def.stand || r.def.tecnica, def: ab, cd: 0, efectos: [], act: 1 };
    r.fx = freshFx();
  }
  hasActive(r) { return !!(r.st && r.st.def && r.st.def.tipo === 'activo'); }
  ready(r) { return this.hasActive(r) && r.st.cd <= 0 && !r.fx.stun; }
  rivalAhead(r, alcance) {
    const L = this.race.track.length; let best = null;
    for (const o of this.race.racers) {
      if (o === r || o.t <= r.t) continue;
      const d = (o.t - r.t) * L;
      if (d <= alcance && (!best || o.t < best.t)) best = o;
    }
    return best;
  }
  add(r, e) { if (e.tipo === 'stun' && (r.fx.invuln || r.st.efectos.some(x => x.tipo === 'invuln'))) return false; r.st.efectos.push(e); return true; }
  activar(r) {
    if (!this.ready(r)) return false;
    const ab = r.st.def, ef = ab.efecto, race = this.race, p = race.racers.length ? r.t : 0;
    const cd = ab.cooldown; this.lastV = undefined;
    let ok = true;
    switch (ef.tipo) {
      case 'projectile': {
        r.st.act = Math.min(4, 1 + Math.floor(p * 4));
        const stun = ef.porAct ? ef.porAct[r.st.act - 1] : ef.stun;
        const alcance = ef.porAct && r.st.act === 4 ? 1e9 : 80;
        const act4 = ef.porAct && r.st.act === 4;
        const target = act4 ? this.race.racers.filter(o => o !== r && o.t > r.t).sort((a, b) => b.t - a.t)[0] : this.rivalAhead(r, alcance);
        if (!target) { ok = false; break; }
        this.proyectiles.push({ owner: r, target, pt: r.t, ini: r.t, stun, manejoMult: ef.manejoMult, dur: ef.duracion, max: alcance });
        if (ef.speedMult) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult });
        break;
      }
      case 'speedMult': {
        const v = ef.opciones ? this.pick(ef.opciones, ef.pesos) : ef.speedMult; this.lastV = v;
        this.add(r, { tipo: 'speedMult', restante: ef.duracion, v, noStamina: !!ef.sinGastoResistencia });
        break;
      }
      case 'staminaRestore': r.stamina = Math.min(1, r.stamina + ef.cantidad); break;
      case 'invuln': this.add(r, { tipo: 'invuln', restante: ef.duracion }); if (ef.speedMult) this.add(r, { tipo: 'speedMult', restante: ef.duracion, v: ef.speedMult }); break;
      case 'pull': {
        const target = this.rivalAhead(r, ef.alcance);
        if (!target) { ok = false; break; }
        this.add(r, { tipo: 'pull', restante: ef.duracion, target });
        break;
      }
      case 'swap': {
        const o = this.rivalAhead(r, ef.alcance);
        if (!o) { ok = false; break; }
        for (const k of ['x', 'z', 'heading', 't', 'hint']) { const tmp = r[k]; r[k] = o[k]; o[k] = tmp; }
        this.add(r, { tipo: 'invuln', restante: ef.invuln });
        this.add(o, { tipo: 'stun', restante: ef.stunRival });
        break;
      }
      default: ok = false;
    }
    if (!ok) return false;
    r.st.cd = cd;
    this.events.push({ tipo: 'activar', racer: r, nombre: ab.nombre, valor: this.lastV });
    if (r === this.race.racers[0]) this.nPlayer++;
    if (r === this.race.racers[0]) this.shout = { texto: `¡${ab.nombre}!`, t: 1 };
    return true;
  }
  pick(ops, pesos) { let x = Math.random(), i = 0; for (; i < ops.length - 1; i++) { x -= pesos[i]; if (x < 0) break; } return ops[i]; }
  update(dt) {
    const L = this.race.track.length;
    for (const r of this.race.racers) {
      r.st.cd = Math.max(0, r.st.cd - dt);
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
      p.pt += VEL_PROYECTIL / L * dt;
      const t = p.target;
      if (Math.abs(p.pt - t.t) * L < 2 || p.pt > t.t) {
        if (!t.fx.invuln) {
          if (p.stun) this.add(t, { tipo: 'stun', restante: p.stun });
          if (p.manejoMult) this.add(t, { tipo: 'turn', restante: p.dur, v: p.manejoMult });
        }
        this.events.push({ tipo: 'impacto', racer: t });
        return false;
      }
      return (p.pt - p.ini) * L < p.max;
    });
    if (this.shout) { this.shout.t -= dt; if (this.shout.t <= 0) this.shout = null; }
  }
  // ¿Debe la IA activar ahora? Condiciones de docs/specs/stands.md §IA.
  aiWants(r) {
    if (!this.ready(r)) return false;
    const ef = r.st.def.efecto, race = this.race;
    switch (ef.tipo) {
      case 'projectile': case 'pull': return !!this.rivalAhead(r, 40);
      case 'speedMult': return r.stamina > 0.3 && Math.abs(r.heading) < 2;
      case 'staminaRestore': return r.stamina < 0.3;
      case 'swap': { const o = this.rivalAhead(r, ef.alcance); return !!o && (r.t > 0.6 || race.racers.every(x => x.t <= o.t)); }
      case 'invuln': return r.st.efectos.length === 0 && this.proyectiles.some(p => p.target === r);
      default: return false;
    }
  }
}
