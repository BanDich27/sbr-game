import * as THREE from 'three';
// Recuperación: detecta fuera de pista prolongado o sentido contrario y recoloca al jugador (tecla R).
const tan = new THREE.Vector3(), pt = new THREE.Vector3();
export class Recovery {
  constructor() { this.fuera = 0; this.contra = 0; }
  // Devuelve un mensaje o null.
  update(dt, r, track) {
    track.tangentAt(r.t, tan); track.pointAt(r.t, pt);
    const d = Math.hypot(r.x - pt.x, r.z - pt.z) - track.ancho / 2;
    this.fuera = d > 6 ? this.fuera + dt : 0;
    const cos = Math.sin(r.heading) * tan.x + Math.cos(r.heading) * tan.z;
    this.contra = cos < -0.3 && Math.abs(r.speed) > 2 ? this.contra + dt : 0;
    if (this.contra > 1.5) return '¡Sentido contrario! Pulsa R';
    if (this.fuera > 3) return 'Fuera de pista. Pulsa R';
    return null;
  }
  reset() { this.fuera = this.contra = 0; }
}
// Recoloca en el punto de pista más cercano mirando a la tangente, parado.
export function recolocar(r, track) {
  track.pointAt(r.t, pt); track.tangentAt(r.t, tan);
  r.x = pt.x; r.z = pt.z; r.heading = Math.atan2(tan.x, tan.z); r.speed = 0;
}
