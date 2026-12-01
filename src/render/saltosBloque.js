// N4a/R8: rampas de tierra del salto del barranco (2 por salto, una en cada orilla) con vigas de madera a los lados. Todo en 1 malla horneada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const col = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
export function buildSaltos(track, alt = () => 0) {
  const gs = [];
  for (const b of track.bandas || []) if (b.tipo === 'barranco') for (const s of b.saltos || []) for (const lado of [-1, 1]) {
    const esp = b.ancho / 2, v = lado * (esp + 8), cx = b.cx + b.dx * s.u + b.nx * v, cz = b.cz + b.dz * s.u + b.nz * v, y = alt(cx, cz);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(cx, y + 0.5, cz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.13, Math.atan2(-lado * b.nx, -lado * b.nz) + Math.PI, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));
    gs.push(col(new THREE.BoxGeometry(10, 1, 14).applyMatrix4(m), 0x8a6a40));
    for (const sx of [-1, 1]) gs.push(col(new THREE.BoxGeometry(0.6, 1.4, 14).translate(sx * 5.3, 0.3, 0).applyMatrix4(m), 0x5a3a20));
    // R8: que se lea como salto de lejos: franja amarilla/negra en el borde (local −z = lado del tajo), 2 flechas «^» hacia el tajo y postes con banderín rojo
    for (let i = 0; i < 5; i++) gs.push(col(new THREE.BoxGeometry(2, 0.08, 1.4).translate(-4 + i * 2, 0.52, -6.2).applyMatrix4(m), i % 2 ? 0x222222 : 0xffc820));
    for (const z0 of [-3.5, 0.5]) for (const sx of [-1, 1]) gs.push(col(new THREE.BoxGeometry(0.55, 0.08, 2.7).rotateY(sx * 0.73).translate(sx * 0.9, 0.52, z0 + 1).applyMatrix4(m), 0xffc820));
    for (const sx of [-1, 1]) { gs.push(col(new THREE.BoxGeometry(0.35, 5, 0.35).translate(sx * 5.6, 2.5, -6.8).applyMatrix4(m), 0xe8e0d0)); gs.push(col(new THREE.BoxGeometry(0.08, 0.9, 1.4).translate(sx * 5.6, 4.5, -6.05).applyMatrix4(m), 0xe03030)); }
  }
  if (!gs.length) return null;
  const mesh = new THREE.Mesh(mergeGeometries(gs), new THREE.MeshLambertMaterial({ vertexColors: true })); mesh.name = 'saltos'; return mesh;
}
