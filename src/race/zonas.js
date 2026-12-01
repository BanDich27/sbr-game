import { terrenoEn } from './terrain.js';
// Y3: zonas de evento fuera del camino (mapa abierto). Lógica pura (sin Three): cada zona espera, avisa 1 s al entrar alguien y golpea una vez; luego se recarga.
// tipos: 'desprendimiento' (rocas: stun 0,8 s), 'bandidos' (lazo: -40 % de velocidad 1,5 s), 'rayos' (rayo en la cima: stun 1 s). Se esquivan saltando (y > 0.5), con invulnerabilidad o bloqueando.
export const ZONAS = { desprendimiento: { r: 14, aviso: 1.2, cd: 10, stun: 0.8 }, bandidos: { r: 12, aviso: 0.8, cd: 9, mult: 0.6, dur: 1.5 }, rayos: { r: 16, aviso: 1.0, cd: 12, stun: 1.0 },
  estampida: { r: 14, aviso: 1.5, cd: 14, stun: 0.6, empuje: 3 }, // Z3: manada que cruza: stun 0,6 s y empuje lateral
  tormentaArena: { r: 30, aviso: 1.5, cd: 16, mult: 0.85, dur: 4 }, ventisca: { r: 30, aviso: 1.5, cd: 16, mult: 0.85, dur: 4 }, // Z3: −15 % de velocidad (más manejo perdido) sin aturdir
  carruaje: { r: 10, aviso: 1.0, cd: 10, stun: 0.8 } }; // Z3: carruaje desbocado
export class Zonas {
  constructor(race) {
    this.race = race; const tr = race.track; this.lista = [];
    for (const z of tr.stage.zonas || []) {
      const i = Math.round(z.t * (tr.pts.length - 2)), p = tr.pts[i], q = tr.pts[i + 1], l = Math.hypot(q.x - p.x, q.z - p.z) || 1, cfg = ZONAS[z.tipo];
      if (!cfg) continue;
      const cx = p.x - (q.z - p.z) / l * z.off * z.lado, cz = p.z + (q.x - p.x) / l * z.off * z.lado, r = z.r || cfg.r, sitio = this.buscaSitio(z.tipo, cx, cz, r);
      this.lista.push({ tipo: z.tipo, x: sitio.x, z: sitio.z, r, cfg, estado: 'idle', t: 0, golpes: 0 });
    }
  }
  // Z2: sitio con sentido en espiral desde el punto pedido (solo con relieve): sin muros ni agua, alcanzable, a > 10 u del camino; rayos = el más alto, desprendimiento = el de más pendiente (pie de ladera).
  buscaSitio(tipo, cx, cz, r) {
    const tr = this.race.track, R = tr.relieve, C = tr.campo; if (!R) return { x: cx, z: cz };
    const ok = (x, z) => {
      for (const [dx, dz] of [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r])]) { const px = x + dx, pz = z + dz; if (R.muro(px, pz) || terrenoEn(tr.stage, tr.rios || [], px, pz, 999).tipo === 'agua') return false; }
      return (!C || C.restante(x, z) < 1e4) && tr.restante(x, z, 0, true).dist > 10;
    };
    let mejor = null, mv = -Infinity;
    for (let rad = 0; rad <= 60; rad += 4) for (let k = 0, n = rad === 0 ? 1 : Math.max(8, Math.round(rad / 2)); k < n; k++) {
      const a = k / n * Math.PI * 2, x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad; if (!ok(x, z)) continue;
      const v = tipo === 'rayos' ? R.altura(x, z) : tipo === 'desprendimiento' ? Math.abs(R.altura(x + 20, z) - R.altura(x - 20, z)) + Math.abs(R.altura(x, z + 20) - R.altura(x, z - 20)) : -rad; // bandidos: el más cercano al punto pedido
      if (v > mv) { mv = v; mejor = { x, z }; }
    }
    return mejor || { x: cx, z: cz };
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
            if (z.cfg.empuje) { const d = Math.hypot(r.x - z.x, r.z - z.z) || 1; r.x += (r.x - z.x) / d * z.cfg.empuje; r.z += (r.z - z.z) / d * z.cfg.empuje; }
            r.speed *= z.cfg.stun ? 0.5 : 0.9; r.zonaGolpes = (r.zonaGolpes || 0) + 1; // Z5: cuenta para el objetivo «sin zonas»
          }
        }
      } else if ((z.t -= dt) <= 0) z.estado = 'idle';
    }
  }
}
