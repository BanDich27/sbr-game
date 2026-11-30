// S10: mapa de la etapa a pantalla completa (Tab). Reutiliza `proyector` del minimapa.
import * as THREE from 'three';
import { proyector } from './minimap.js';
// ctx: { track, race, player, stage } (getters en vivo). Devuelve { cerrar } y se redibuja cada frame hasta cerrarse.
export function abrirMapa(ctx, onCerrar) {
  const cv = document.createElement('canvas'); cv.dataset.modal = ''; cv.removeAttribute('data-modal');
  cv.style.cssText = 'position:fixed;inset:0;z-index:12;background:#000c;cursor:pointer';
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = '100vw'; cv.style.height = '100vh'; const g = cv.getContext('2d'); g.scale(dpr, dpr); // QA-40: nítido en pantallas HiDPI
  const { track, stage } = ctx, proj = proyector(track.pts, W, H, 70);
  let vivo = true; cv.onclick = () => cerrar(); addEventListener('resize', () => cerrar(), { once: true }); // QA-40: al redimensionar se cierra
  const cerrar = () => { if (!vivo) return; vivo = false; cv.remove(); onCerrar && onCerrar(); };
  const punto = (p, r, col) => { const q = proj(p); g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], r, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.stroke(); return q; };
  const bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr; const b = bg.getContext('2d'); b.scale(dpr, dpr); b.lineJoin = b.lineCap = 'round';
  { // fondo estático: camino, ríos, abrevaderos, meta
    const pr = track.pts.map(proj), paso = Math.max(1, Math.floor(pr.length / 200)), trazar = () => { b.beginPath(); for (let i = 0; i < pr.length; i += paso) (i ? b.lineTo(pr[i][0], pr[i][1]) : b.moveTo(pr[i][0], pr[i][1])); b.lineTo(pr[pr.length - 1][0], pr[pr.length - 1][1]); };
    trazar(); b.strokeStyle = '#000'; b.lineWidth = 12; b.stroke(); trazar(); b.strokeStyle = '#e8d8b0'; b.lineWidth = 7; b.stroke();
    b.strokeStyle = '#4aa8ff'; b.lineWidth = 5; for (const r of track.rios || []) { const a = proj({ x: r.ax, z: r.az }), c = proj({ x: r.bx, z: r.bz }); b.beginPath(); b.moveTo(a[0], a[1]); b.lineTo(c[0], c[1]); b.stroke(); }
    b.save(); b.setLineDash([10, 8]); b.strokeStyle = '#ffb040'; b.lineWidth = 4; for (const at of track.atajos || []) { const a = proj(at.a), c = proj(at.b); b.beginPath(); b.moveTo(a[0], a[1]); b.lineTo(c[0], c[1]); b.stroke(); } b.restore();
    b.fillStyle = '#4aa8ff'; for (const w of track.pozos || []) { const a = proj(w); b.beginPath(); b.arc(a[0], a[1], 7, 0, 7); b.fill(); b.fillStyle = '#fff'; b.font = '12px sans-serif'; b.fillText('💧', a[0] - 6, a[1] + 4); b.fillStyle = '#4aa8ff'; }
    const m = proj(track.meta); b.fillStyle = '#e02030'; b.fillRect(m[0] - 2, m[1] - 20, 22, 12); b.fillStyle = '#fff'; b.fillRect(m[0] - 2, m[1] - 20, 3, 28);
    b.fillStyle = '#3c3'; b.beginPath(); b.arc(pr[0][0], pr[0][1], 7, 0, 7); b.fill();
    b.fillStyle = '#ffd34a'; b.font = 'bold 28px sans-serif'; b.fillText(stage.nombre, 24, 40);
    b.fillStyle = '#fff'; b.font = '16px sans-serif'; b.fillText('Tab / clic / Esc para cerrar · ◆ partes · ☠ jefe · ● rivales', 24, 66);
  }
  document.body.appendChild(cv);
  const tmp = new THREE.Vector3();
  const dibujar = () => {
    if (!vivo) return;
    g.clearRect(0, 0, W, H); g.drawImage(bg, 0, 0, W, H);
    for (const p of ctx.race().partes || []) if (!p.dueño) { const q = proj(p); g.fillStyle = '#ffd800'; g.font = 'bold 22px sans-serif'; g.fillText('◆', q[0] - 8, q[1] + 8); }
    if (stage.jefe && ctx.race().jefe?.estado !== 'derrotado') { const t = stage.jefeT ?? 0.5; track.pointAt(t, tmp); const q = proj(tmp); g.font = 'bold 24px sans-serif'; g.fillStyle = '#ff4060'; g.fillText('☠', q[0] - 10, q[1] + 8); }
    const pl = ctx.player();
    for (const r of ctx.race().racers) if (r !== pl && !r.eliminado) punto(r, 5, '#ff9a4a');
    punto(pl, 8, '#40e0ff');
    requestAnimationFrame(dibujar);
  };
  dibujar();
  return { cerrar, get vivo() { return vivo; } };
}
