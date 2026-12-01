import * as THREE from 'three';
// Recuperación: detecta fuera de pista prolongado o sentido contrario y recoloca al jugador (tecla R).
const tan = new THREE.Vector3(), pt = new THREE.Vector3();
export class Recovery {
  constructor() { this.atasc = 0; this.contra = 0; }
  // Devuelve un mensaje o null.
  update(dt, r, track, acel = 1) {
    // Sentido contrario respecto a la dirección hacia la meta (mundo abierto).
    const mx = track.meta.x - r.x, mz = track.meta.z - r.z, l = Math.hypot(mx, mz) || 1;
    const cos = (Math.sin(r.heading) * mx + Math.cos(r.heading) * mz) / l;
    this.contra = cos < -0.3 && Math.abs(r.speed) > 2 ? this.contra + dt : 0;
    this.atasc = acel > 0 && Math.abs(r.speed) < 1 ? this.atasc + dt : 0;
    if (this.contra > 1.5) return '¡Sentido contrario! Pulsa R';
    if (this.atasc > 3) return 'Atascado. Pulsa R';
    return null;
  }
  reset() { this.atasc = this.contra = 0; }
}
// JS10: ¿hay que recolocar a `r` solo? Atascado: > 2.5 s a < 2 u/s pidiendo avanzar (acel > 0) en carrera. Puro; guarda su temporizador en r._atasco.
export function debeRecolocar(r, acel, dt) {
  if (r.finished || r.fx?.stun || acel <= 0 || r.speed >= 2) { r._atasco = 0; return false; }
  r._atasco = (r._atasco || 0) + dt; if (r._atasco > 2.5) { r._atasco = 0; return true; }
  return false;
}
// Recoloca en el punto de pista más cercano mirando a la tangente, parado.
export function recolocar(r, track, seguro) {
  r._vuelo = null; r.y = 0; r.vy = 0; // QA-191: nada de aterrizar en el tajo tras recolocar en pleno salto
  const A = r.ai, hb = A?.bandaFija, hh = A?.huecoFijo;
  if (track.sinCamino && hb && hh) { // N4: atascado cerca de una banda → vuelve frente al hueco elegido, alineado y mirando a la banda
    const rx = r.x - hb.cx, rz = r.z - hb.cz, v = rx * hb.nx + rz * hb.nz, esp = (hb.fondo || hb.ancho || 20) / 2;
    if (v > -esp - 60 && v < esp + 4) { const vv = -esp - 16, ux = hb.cx + hb.dx * hh.u + hb.nx * vv, uz = hb.cz + hb.dz * hh.u + hb.nz * vv; if (!track.relieve?.muro(ux, uz)) { r.x = ux; r.z = uz; r.heading = Math.atan2(hb.nx, hb.nz); r.speed = 6; if (A) A.pasillo = 0; return; } }
  }
  if (track.sinCamino && seguro) { // N1c: vuelve a la última posición segura mirando a la bajada del campo (mejor de 8 direcciones a 10 u, sin muros)
    let mh = 0, mc = Infinity; const C = track.campo, R = track.relieve;
    if (C) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, px = seguro.x + Math.sin(a) * 10, pz = seguro.z + Math.cos(a) * 10; if (R?.muro(px, pz)) continue; const c = C.restante(px, pz); if (c < mc) { mc = c; mh = a; } }
    r.x = seguro.x; r.z = seguro.z; r.heading = mh; r.speed = 6; /* algo de velocidad para poder girar */ if (r.ai) r.ai.pasillo = (Math.random() - 0.5) * 300; return; } // N1c: sin camino vuelve a la última posición segura y prueba otro pasillo
  const p = track.pts[r.hint], q = track.pts[Math.min(track.pts.length - 1, r.hint + 1)];
  r.x = p.x; r.z = p.z; r.heading = Math.atan2(q.x - p.x, q.z - p.z); r.speed = 0;
}
