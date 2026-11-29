import * as THREE from 'three';
// Malla de los peligros de etapa: gotas suspendidas (Catch the Rainbow) y reloj gigante (Mandom).
export function buildHazards(h) {
  const g = new THREE.Group();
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
