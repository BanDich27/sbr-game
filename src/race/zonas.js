// Y3: zonas de evento fuera del camino (mapa abierto). Lógica pura (sin Three): cada zona espera, avisa 1 s al entrar alguien y golpea una vez; luego se recarga.
// tipos: 'desprendimiento' (rocas: stun 0,8 s), 'bandidos' (lazo: -40 % de velocidad 1,5 s), 'rayos' (rayo en la cima: stun 1 s). Se esquivan saltando (y > 0.5), con invulnerabilidad o bloqueando.
export const ZONAS = { desprendimiento: { r: 14, aviso: 1.2, cd: 10, stun: 0.8 }, bandidos: { r: 12, aviso: 0.8, cd: 9, mult: 0.6, dur: 1.5 }, rayos: { r: 16, aviso: 1.0, cd: 12, stun: 1.0 } };
export class Zonas {
  constructor(race) {
    this.race = race; const tr = race.track; this.lista = [];
    for (const z of tr.stage.zonas || []) {
      const i = Math.round(z.t * (tr.pts.length - 2)), p = tr.pts[i], q = tr.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1, cfg = ZONAS[z.tipo];
      if (cfg) this.lista.push({ tipo: z.tipo, x: p.x - (q.z - p.z) / l * z.off * z.lado, z: p.z + (q.x - p.x) / l * z.off * z.lado, r: z.r || cfg.r, cfg, estado: 'idle', t: 0, golpes: 0 });
    }
  }
  // ¿se libra `r` del golpe? (salto, invulnerable o bloqueando)
  static esquiva(r) { return (r.y || 0) > 0.5 || !!r.fx?.invuln || !!r.cb?.bloqueo; }
  update(dt) {
    const R = this.race.racers;
    for (const z of this.lista) {
      if (z.estado === 'idle') {
        if (R.some(r => !r.finished && !r.eliminado && Math.hypot(r.x - z.x, r.z - z.z) < z.r + 6)) { z.estado = 'aviso'; z.t = z.cfg.aviso; this.race.stands.events.push({ tipo: 'zona', zona: z, fase: 'aviso' }); }
      } else if (z.estado === 'aviso') {
        if ((z.t -= dt) <= 0) {
          z.estado = 'cd'; z.t = z.cfg.cd; z.golpes++; this.race.stands.events.push({ tipo: 'zona', zona: z, fase: 'golpe' });
          for (const r of R) {
            if (r.finished || r.eliminado || Math.hypot(r.x - z.x, r.z - z.z) > z.r || Zonas.esquiva(r)) continue;
            if (z.cfg.stun) this.race.stands.add(r, { tipo: 'stun', restante: z.cfg.stun }); else this.race.stands.add(r, { tipo: 'speedMult', restante: z.cfg.dur, v: z.cfg.mult });
            r.speed *= 0.5;
          }
        }
      } else if ((z.t -= dt) <= 0) z.estado = 'idle';
    }
  }
}
