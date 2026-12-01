import * as THREE from 'three';
import { geoMovil, MATERIAL_MOVIL } from './modelos.js';
// Malla de los peligros de etapa: gotas suspendidas (Catch the Rainbow) y reloj gigante (Mandom).
export function buildHazards(h, alt = () => 0) { // M1d: `alt(x, z)` = altura del suelo (mapa abierto)
  const g = new THREE.Group();
  if (h.ev) { // F6b: móviles con InstancedMesh (1 draw call por tipo); respaldo procedural si el .glb no cargó
    const tipo = h.ev.tipo === 'carruajes' ? 'carruaje' : 'bisonte', MAX = 32;
    const geo = geoMovil(tipo) || (tipo === 'bisonte' ? new THREE.BoxGeometry(1.4, 1.4, 3, 1, 1, 1).translate(0, 1, 0) : new THREE.BoxGeometry(2.4, 2.4, 5).translate(0, 1.4, 0));
    const im = new THREE.InstancedMesh(geo, geoMovil(tipo) ? MATERIAL_MOVIL : new THREE.MeshLambertMaterial({ color: tipo === 'bisonte' ? 0x4a2e1a : 0x1e1a1a }), MAX);
    im.frustumCulled = false; im.count = 0; g.add(im);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    const vagones = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 5, 6).translate(0, 3, 0), new THREE.MeshLambertMaterial({ color: 0x2a2a30 }), 8); vagones.frustumCulled = false; vagones.count = 0; g.add(vagones); // S5: tren
    g.userData.update = tt => {
      const vg = h.moviles.filter(o => o.tipo === 'vagon'); vagones.count = Math.min(8, vg.length);
      for (let i = 0; i < vagones.count; i++) { e.set(0, Math.atan2(vg[i].vx, vg[i].vz), 0); q.setFromEuler(e); p.set(vg[i].x, alt(vg[i].x, vg[i].z), vg[i].z); m.compose(p, q, sc); vagones.setMatrixAt(i, m); }
      vagones.instanceMatrix.needsUpdate = true;
      const propios = h.moviles.filter(o => o.tipo !== 'vagon'); im.count = Math.min(MAX, propios.length);
      for (let i = 0; i < im.count; i++) { const o = propios[i]; e.set(0, Math.atan2(o.vx, o.vz), Math.sin(tt * 6 + i) * 0.04); q.setFromEuler(e); p.set(o.x, alt(o.x, o.z), o.z); m.compose(p, q, sc); im.setMatrixAt(i, m); }
      im.instanceMatrix.needsUpdate = true;
    };
  }
  if (h.drops.length) {
    const im = new THREE.InstancedMesh(h.tipo === 'desprendimientos' ? new THREE.DodecahedronGeometry(1.1, 0) : new THREE.SphereGeometry(0.8, 8, 6), h.tipo === 'desprendimientos' ? new THREE.MeshLambertMaterial({ color: 0x8a6a4a }) : new THREE.MeshBasicMaterial({ color: 0x80c8ff, transparent: true, opacity: 0.75 }), h.drops.length);
    const m = new THREE.Matrix4();
    h.drops.forEach((d, i) => { m.makeTranslation(d.x, (h.tipo === 'desprendimientos' ? 0.8 : 1.6) + alt(d.x, d.z), d.z); im.setMatrixAt(i, m); });
    g.add(im); return g;
  }
  if (h.clock) { // R1: torre del reloj de Mandom junto al camino (antes un disco gris flotando sobre la pista), esfera mirando a los que llegan
    const c = h.clock, tx = c.tx ?? 0, tz = c.tz ?? 1, off = (c.ancho ?? 14) / 2 + 9, x = c.x - tz * off, z = c.z + tx * off;
    const torre = new THREE.Group(), H = 16, L = (col) => new THREE.MeshLambertMaterial({ color: col });
    const parte = (geo, col, px, py, pz) => { const m = new THREE.Mesh(geo, L(col)); m.position.set(px, py, pz); torre.add(m); return m; };
    parte(new THREE.BoxGeometry(6, 2, 6), 0x6e6356, 0, 1, 0); parte(new THREE.BoxGeometry(4.4, H, 4.4), 0x9a8a74, 0, H / 2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parte(new THREE.BoxGeometry(0.5, H, 0.5), 0x6a4a2a, sx * 2.3, H / 2, sz * 2.3); // esquinas de madera
    parte(new THREE.BoxGeometry(9, 9, 3.2), 0x6a4a2a, 0, H + 4.5, 0);
    parte(new THREE.ConeGeometry(7, 5, 4).rotateY(Math.PI / 4), 0x8a2a2a, 0, H + 11.5, 0);
    const esfera = relojTex(), manos = [];
    for (const lado of [1, -1]) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), new THREE.MeshLambertMaterial({ map: esfera })); f.position.set(0, H + 4.5, lado * 1.62); if (lado < 0) f.rotation.y = Math.PI; torre.add(f);
      const aro = parte(new THREE.TorusGeometry(3.75, 0.3, 6, 24), 0xc9a43a, 0, H + 4.5, lado * 1.65); aro.rotation.y = lado < 0 ? Math.PI : 0;
      for (const [lg, an, v] of [[3, 0.32, 1], [2, 0.45, 1 / 12]]) { const piv = new THREE.Group(); piv.position.set(0, H + 4.5, lado * 1.75); piv.rotation.y = lado < 0 ? Math.PI : 0;
        const m = new THREE.Mesh(new THREE.BoxGeometry(an, lg, 0.12).translate(0, lg / 2 - 0.3, 0), L(0x1a1a1a)); piv.add(m); torre.add(piv); manos.push([m, v]); }
    }
    torre.position.set(x, alt(x, z), z); torre.rotation.y = Math.atan2(tx, tz) + Math.PI; g.add(torre);
    g.userData.update = t => manos.forEach(([m, v]) => { m.rotation.z = t * v * 1.2; }); // agujas hacia atrás (rebobinar)
    return g;
  }
  return h.ev ? g : null;
}

let _relojTex; // esfera de reloj dibujada (marcas de minutos, números de horas y «6» rojo: Mandom rebobina 6 s)
function relojTex() {
  if (_relojTex) return _relojTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 256, 256); g.translate(128, 128);
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 112 : 100; g.strokeStyle = '#2a2420'; g.lineWidth = i % 5 ? 3 : 7; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * 122, -Math.cos(a) * 122); g.stroke(); }
  g.font = 'bold 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6; g.fillStyle = h === 6 ? '#c0182a' : '#2a2420'; g.fillText(String(h), Math.sin(a) * 78, -Math.cos(a) * 78); }
  g.fillStyle = '#c9a43a'; g.beginPath(); g.arc(0, 0, 10, 0, Math.PI * 2); g.fill();
  _relojTex = new THREE.CanvasTexture(cv); _relojTex.colorSpace = THREE.SRGBColorSpace; return _relojTex;
}

// Y3: zonas de evento fuera del camino. Aro en el suelo (rojo parpadeante en el aviso) y un marcador por tipo: rocas sueltas (desprendimiento),
// 3 bandidos de bloques (lazo) y columna de luz que solo aparece en el golpe (rayos). Pocas mallas fijas, sin crear nada en el bucle.
export function buildZonas(zonas, alt = () => 0) {
  const g = new THREE.Group(); if (!zonas?.length) return null;
  const col = { desprendimiento: 0x8a7a68, bandidos: 0x5a3a20, rayos: 0xffffff };
  const items = zonas.map(z => {
    const y = alt(z.x, z.z), grupo = new THREE.Group(); grupo.position.set(z.x, y, z.z);
    const aro = new THREE.Mesh(new THREE.RingGeometry(z.r - 0.6, z.r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); aro.position.y = 0.25; grupo.add(aro);
    let col3 = null;
    if (z.tipo === 'desprendimiento') for (let i = 0; i < 5; i++) { const a = i * 1.3, r = 3 + (i % 3) * 3; const c = new THREE.Mesh(new THREE.BoxGeometry(1.6 + (i % 2), 1.3, 1.6), new THREE.MeshLambertMaterial({ color: col.desprendimiento })); c.position.set(Math.cos(a) * r, 0.6, Math.sin(a) * r); c.rotation.y = i; grupo.add(c); }
    else if (z.tipo === 'bandidos') for (let i = 0; i < 3; i++) { const b = new THREE.Group(), t = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.6), new THREE.MeshLambertMaterial({ color: [0x3a2a20, 0x6a2020, 0x2a3a5a][i] })), h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshLambertMaterial({ color: 0xd8a878 })), s = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 8), new THREE.MeshLambertMaterial({ color: 0x2a1a10 })); t.position.y = 1.6; h.position.y = 2.7; s.position.y = 3.1; b.add(t, h, s); b.position.set(-2 + i * 2, 0, (i % 2) * 1.5); grupo.add(b); }
    else { col3 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 80, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); col3.position.y = 40; col3.visible = false; grupo.add(col3); }
    g.add(grupo); return { z, aro, col3 };
  });
  g.userData.update = tt => { for (const { z, aro, col3 } of items) {
    aro.material.color.setHex(z.estado === 'aviso' ? 0xff3030 : 0xffd34a); aro.material.opacity = z.estado === 'aviso' ? 0.5 + 0.4 * Math.sin(tt * 18) : z.estado === 'cd' ? 0.12 : 0.3;
    if (col3) col3.visible = z.estado === 'cd' && z.t > z.cfg.cd - 0.25;
  } };
  return g;
}
