import { cara } from './retratos.js';
import { nombreCorto } from './etiquetas.js';
import { opts } from '../options.js';
// Minimapa del trazado + tabla de posiciones en vivo + barra de progreso. Spec: docs/specs/hud-minimapa.md.
export function proyector(pts, w, h, margen, estirar = false) { // estirar: escala x y z por separado (mapas muy alargados como las etapas sin camino)
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  const sx0 = (w - 2 * margen) / ((x1 - x0) || 1), sz0 = (h - 2 * margen) / ((z1 - z0) || 1), s = Math.min(sx0, sz0), sx = estirar ? sx0 : s, sz = estirar ? sz0 : s;
  const ox = (w - (x1 - x0) * sx) / 2, oz = (h - (z1 - z0) * sz) / 2;
  return p => [ox + (p.x - x0) * sx, h - (oz + (p.z - z0) * sz)];
}
// N1h: sin camino el eje recto no tiene ancho: el mapa se proyecta sobre las esquinas de los límites del mundo.
export const puntosMapa = track => (track.sinCamino ? [{ x: track.limites.xMin, z: track.limites.zMin }, { x: track.limites.xMax, z: track.limites.zMax }] : track.pts);
// N1h: dibuja las bandas de obstáculos (barranco marrón, río azul, sierra gris, bosque verde) con sus huecos en color claro. `k` = grosor base (px).
export function dibujarBandas(g, proj, track, k = 1) {
  const W = (track.stage.anchoMapa || 440) / 2 + 10, P = (b, u, v = 0) => proj({ x: b.cx + b.dx * u + b.nx * v, z: b.cz + b.dz * u + b.nz * v });
  const linea = (b, u0, u1, col, lw) => { const a = P(b, u0), c = P(b, u1); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); };
  for (const b of track.bandas || []) {
    if (b.tipo === 'bosque') { const c = proj({ x: b.cx, z: b.cz }), e = proj({ x: b.cx + b.r, z: b.cz }); g.fillStyle = '#2f7a3a99'; g.beginPath(); g.arc(c[0], c[1], Math.abs(e[0] - c[0]), 0, 7); g.fill(); continue; }
    const col = { barranco: '#5a3a20', rio: '#4aa8ff', sierra: '#8a8a94', manzanas: '#9a4a32' }[b.tipo] || '#fff', lw = b.tipo === 'sierra' || b.tipo === 'manzanas' ? Math.max(3 * k, Math.abs(P(b, 0, b.fondo / 2)[1] - P(b, 0, -b.fondo / 2)[1])) : (b.tipo === 'barranco' ? 4 : 3) * k;
    const hs = [...b.huecos].sort((p, q) => p.u - q.u); let u = -W;
    for (const h of hs) { linea(b, u, h.u - h.ancho / 2, col, lw); linea(b, h.u - h.ancho / 2, h.u + h.ancho / 2, h.tipo === 'vado' ? '#a8d8ff' : '#f0e4b8', Math.max(lw * 0.8, 2 * k)); u = h.u + h.ancho / 2; }
    linea(b, u, W, col, lw);
  }
}
export function proyectar(pts, w, h, margen) { const f = proyector(pts, w, h, margen); return pts.map(f); }
export class Minimap {
  constructor(track, parent) {
    this.track = track; const S = innerHeight < 500 ? 84 : innerWidth < 600 ? 120 : 160; this.S = S; this.frame = 0;
    this.cv = Object.assign(document.createElement('canvas'), { width: S * 2, height: S * 2 }); this.cv.style.width = this.cv.style.height = S + 'px';
    this.cv.className = 'h-mini'; this.cv.style.cssText = `width:${S}px;height:${S}px;` + 'position:absolute;top:40px;left:12px;pointer-events:none;opacity:.9';
    parent.appendChild(this.cv); this.ctx = this.cv.getContext('2d'); this.ctx.scale?.(2, 2);
    const proj = proyector(puntosMapa(track), S, S, 10, track.sinCamino); this.proj = p => { const q = proj(p); return [Math.max(3, Math.min(S - 3, q[0])), Math.max(3, Math.min(S - 3, q[1]))]; }; const pr = track.pts.map(proj);
    const idx = Array.from({ length: 41 }, (_, i) => Math.round(i * (pr.length - 1) / 40));
    this.pr = pr; this.bg = document.createElement('canvas'); this.bg.width = this.bg.height = S * 2;
    const g = this.bg.getContext('2d'); g.scale?.(2, 2); g.lineJoin = g.lineCap = 'round';
    const trazar = () => { g.beginPath(); idx.forEach((k, i) => (i ? g.lineTo(pr[k][0], pr[k][1]) : g.moveTo(pr[k][0], pr[k][1]))); };
    g.fillStyle = '#1d1526cc'; g.fillRect(0, 0, S, S);
    for (const ru of track.piezas?.rutas || []) { g.strokeStyle = { rojo: '#ff6a50', ambar: '#ffc04a', verde: '#6fdc78' }[ru.riesgo] + 'b0'; g.lineWidth = 1.4; g.beginPath(); ru.pts.forEach((q, i) => { if (i % 4 && i !== ru.pts.length - 1) return; const a = proj(q); i ? g.lineTo(a[0], a[1]) : g.moveTo(a[0], a[1]); }); g.stroke(); } // rutas con su riesgo
    if (!track.sinCamino) { trazar(); g.strokeStyle = '#000'; g.lineWidth = 6; g.stroke();
    trazar(); g.strokeStyle = '#e8d8b0'; g.lineWidth = 3; g.stroke(); } else { dibujarBandas(g, proj, track, 1); g.strokeStyle = '#3c3'; g.lineWidth = 2; const a0 = proj({ x: track.limites.xMin, z: 0 }), a1 = proj({ x: track.limites.xMax, z: 0 }); g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke(); } // N1h
    // ríos (azul) y meta (bandera)
    g.strokeStyle = '#4aa8ff'; g.lineWidth = 2;
    for (const r of track.rios || []) { const a = proj({ x: r.ax, z: r.az }), b = proj({ x: r.bx, z: r.bz }); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
    g.save(); g.setLineDash([3, 3]); g.strokeStyle = '#ffb040'; g.lineWidth = 2; for (const at of track.atajos || []) { const a = proj(at.a), b = proj(at.b); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } g.restore(); // V5: atajos (discontinua)
    g.fillStyle = '#8ad8ff'; for (const w of track.abrevaderos || []) { const a = proj(w); g.fillRect(a[0] - 2.5, a[1] - 2.5, 5, 5); } // N4b
    g.fillStyle = '#4aa8ff'; for (const w of track.pozos || []) { const a = proj(w); g.beginPath(); g.arc(a[0], a[1], 3, 0, 7); g.fill(); }
    const mt = proj(track.meta); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(mt[0], mt[1]); g.lineTo(mt[0], mt[1] - 9); g.stroke(); g.fillStyle = '#e02030'; g.fillRect(mt[0], mt[1] - 9, 6, 4);
    g.fillStyle = '#3c3'; g.fillRect(pr[0][0] - 3, pr[0][1] - 3, 6, 6);
    g.fillStyle = '#fff'; g.fillRect(pr[pr.length - 1][0] - 3, pr[pr.length - 1][1] - 3, 6, 6);
    // tabla y progreso
    this.tabla = Object.assign(document.createElement('div'), { id: 'h-tabla' });
    this.tabla.style.cssText = 'position:absolute;top:84px;right:12px;font:bold 14px sans-serif;text-align:right;text-shadow:0 0 3px #000;color:#fff;pointer-events:none';
    this.prog = Object.assign(document.createElement('div'), { id: 'h-prog' });
    this.prog.style.cssText = 'position:absolute;top:0;left:0;right:0;height:5px;background:#0006;pointer-events:none';
    parent.append(this.tabla, this.prog); this.tt = 0;
  }
  show(v) { this.cv.style.display = this.tabla.style.display = this.prog.style.display = v ? 'block' : 'none'; }
  update(race, player, dt) {
    const tr = this.track;
    if ((this.frame++ & 1) === 0) {
      const c = this.ctx; c.clearRect(0, 0, this.S, this.S); c.drawImage(this.bg, 0, 0, this.S, this.S);
      for (const r of race.racers) { if (r.eliminado) continue;
        if (r === player) continue;
        const p = this.proj(r); c.fillStyle = '#' + (r.def.look.ropa).toString(16).padStart(6, '0');
        c.beginPath(); c.arc(p[0], p[1], 3, 0, 7); c.fill();
      }
      c.fillStyle = '#ffd34a'; for (const pa of race.partes || []) if (!pa.dueño) { const q = this.proj(pa); c.save(); c.translate(q[0], q[1]); c.rotate(Math.PI / 4); c.fillRect(-2.5, -2.5, 5, 5); c.restore(); } // X8b: partes libres del Cadáver (rombo dorado)
      for (const z of race.zonas?.lista || []) { const q = this.proj(z); c.fillStyle = z.estado === 'aviso' ? '#ff3030' : { desprendimiento: '#b09070', bandidos: '#e08040', rayos: '#9ad0ff', estampida: '#a06030', tormentaArena: '#e0c080', ventisca: '#e0f0ff', carruaje: '#c0c0c0' }[z.tipo] || '#ffffff'; c.beginPath(); c.moveTo(q[0], q[1] - 3.5); c.lineTo(q[0] + 3.5, q[1] + 3); c.lineTo(q[0] - 3.5, q[1] + 3); c.closePath(); c.fill(); } // Y3b: zonas de evento (triángulos)
      const p = this.proj(player); c.fillStyle = '#ffd800'; c.strokeStyle = '#fff'; c.lineWidth = 2;
      c.beginPath(); c.arc(p[0], p[1], 5, 0, 7); c.fill(); c.stroke();
      if (opts.daltonico) { c.font = 'bold 15px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('★', p[0], p[1] + 5); } // DD9: el jugador siempre es una estrella con colores accesibles
    }
    this.tt += dt;
    if (this.tt >= 0.25) {
      this.tt = 0;
      const orden = race.racers.filter(r => !r.eliminado || r === player).sort((a, b) => b.t - a.t), i = orden.indexOf(player);
      const filas = [i - 2, i - 1, i, i + 1, i + 2].filter(k => k >= 0 && k < orden.length); while (filas.length > 4) filas.splice(i > 1 ? filas.length - 1 : 0, 1); // los de delante y el que te pisa los talones
      const html = filas.map(k => { const o = orden[k], d = Math.round((o.t - player.t) * tr.length); return `<div class="f${o === player ? ' yo' : ''}"><span>${o === player ? nombreCorto(o.def) : (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) + ' m'}</span>${cara(o.def.id, 28)}<b>${k + 1}</b></div>`; }).join('');
      if (html !== this._h) { this._h = html; this.tabla.innerHTML = html; }
      this.prog.innerHTML = `<div style="height:100%;width:${Math.min(100, player.t * 100)}%;background:#ffd800"></div>`;
    }
  }
}
