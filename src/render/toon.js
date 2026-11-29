import * as THREE from 'three';
// Cel-shading: gradientMap de 3 tonos + contorno por casco invertido.
let grad;
function gradient() {
  if (!grad) {
    grad = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
    grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  }
  return grad;
}
const cache = new Map();
export function toonMat(color) {
  let m = cache.get(color);
  if (!m) { m = new THREE.MeshToonMaterial({ color, gradientMap: gradient() }); cache.set(color, m); }
  return m;
}
const outMat = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide });
export function addOutline(mesh, grosor = 0.06) {
  const o = new THREE.Mesh(mesh.geometry, outMat);
  o.scale.setScalar(1 + grosor); o.userData.outline = true;
  mesh.add(o); return mesh;
}
export function toonMesh(geo, color, outline = true) {
  const m = new THREE.Mesh(geo, toonMat(color));
  return outline ? addOutline(m) : m;
}
