import * as THREE from 'three';
import { geoMovil, MATERIAL_MOVIL } from './modelos.js';
// Malla de los peligros de etapa: gotas suspendidas (Catch the Rainbow) y reloj gigante (Mandom).
export function buildHazards(h) {
  const g = new THREE.Group();
  if (h.ev) { // F6b: móviles con InstancedMesh (1 draw call por tipo); respaldo procedural si el .glb no cargó
    const tipo = h.ev.tipo === 'carruajes' ? 'carruaje' : 'bisonte', MAX = 16;
    const geo = geoMovil(tipo) || (tipo === 'bisonte' ? new THREE.BoxGeometry(1.4, 1.4, 3, 1, 1, 1).translate(0, 1, 0) : new THREE.BoxGeometry(2.4, 2.4, 5).translate(0, 1.4, 0));
    const im = new THREE.InstancedMesh(geo, geoMovil(tipo) ? MATERIAL_MOVIL : new THREE.MeshLambertMaterial({ color: tipo === 'bisonte' ? 0x4a2e1a : 0x1e1a1a }), MAX);
    im.frustumCulled = false; im.count = 0; g.add(im);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    g.userData.update = tt => {
      im.count = Math.min(MAX, h.moviles.length);
      for (let i = 0; i < im.count; i++) { const o = h.moviles[i]; e.set(0, Math.atan2(o.vx, o.vz), Math.sin(tt * 6 + i) * 0.04); q.setFromEuler(e); p.set(o.x, 0, o.z); m.compose(p, q, sc); im.setMatrixAt(i, m); }
      im.instanceMatrix.needsUpdate = true;
    };
    return g;
  }
  if (h.drops.length) {
    const im = new THREE.InstancedMesh(h.tipo === 'desprendimientos' ? new THREE.DodecahedronGeometry(1.1, 0) : new THREE.SphereGeometry(0.8, 8, 6), h.tipo === 'desprendimientos' ? new THREE.MeshLambertMaterial({ color: 0x8a6a4a }) : new THREE.MeshBasicMaterial({ color: 0x80c8ff, transparent: true, opacity: 0.75 }), h.drops.length);
    const m = new THREE.Matrix4();
    h.drops.forEach((d, i) => { m.makeTranslation(d.x, h.tipo === 'desprendimientos' ? 0.8 : 1.6, d.z); im.setMatrixAt(i, m); });
    g.add(im); return g;
  }
  if (h.clock) {
    const mat = new THREE.MeshLambertMaterial({ color: 0xdadada });
    const face = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 1, 20), mat); face.rotation.x = Math.PI / 2; face.position.set(h.clock.x, 12, h.clock.z);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.6, 5, 0.4), new THREE.MeshLambertMaterial({ color: 0x222222 })); hand.position.set(h.clock.x, 14, h.clock.z - 0.8);
    g.add(face, hand); return g;
  }
  return null;
}
