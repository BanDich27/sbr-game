// Foto de busto para los retratos (solo la usa scripts/retratos.mjs).
import * as THREE from 'three';
export function foto(m, animar, lado = 288) {
  const S = lado * 3, cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, alpha: true }); r.setSize(S, S, false); r.setClearColor(0, 0);
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(13.6, 1, 0.1, 60); s.add(new THREE.HemisphereLight(0xffffff, 0x8a7a9a, 1.5)); const k = new THREE.DirectionalLight(0xfff2d8, 1.9), b = new THREE.DirectionalLight(0xbfe0ff, 2.6); k.position.set(3, 5, 7); b.position.set(-6, 4, -5); s.add(k, b); s.add(m);
  for (let i = 0; i < 4; i++) animar(m, 0, 0, 1 / 60); m.traverse(o => { if (o.userData?.bl || o.name === 'caballo') o.visible = false; }); if (m.userData.parts?.horse) m.userData.parts.horse.visible = false; m.traverse(o => { if (o.isLine || o.isLineSegments) o.visible = false; }); m.updateMatrixWorld(true);
  const bb = new THREE.Box3(), t = new THREE.Box3(), q = m.userData.parts.rider; q.traverse(o => { if (o.isMesh && o.visible) { let v = true; for (let a = o; a; a = a.parent) if (!a.visible) v = false; if (v) { t.setFromObject(o); bb.union(t); } } }); const alto = bb.max.y, cx = q.getWorldPosition(new THREE.Vector3());
  const y = alto - 0.66; c.position.set(cx.x + 2.3, y + 0.25, cx.z + 5.0); c.lookAt(cx.x, y, cx.z); r.render(s, c);
  const o = document.createElement('canvas'); o.width = o.height = lado; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, lado, lado); const u = o.toDataURL('image/webp', 0.86); r.dispose(); r.forceContextLoss?.(); return u;
}
