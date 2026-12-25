// SÓLIDOS: lo que se ve a la altura del jinete no se atraviesa. Recorre el escenario ya montado y apunta un círculo por cada tronco, roca, poste,
// farola, cartel… (track.solidos, que game.js suma a los obstáculos de la carrera). Lo que caiga en mitad de una ruta se quita de la vista en vez de estorbar.
// Un InstancedMesh se vuelve sólido poniendo `userData.solido = radio`; una malla horneada, con `userData.solidos = [[x, z, radio], …]`.
import * as THREE from 'three';
import { enRuta, ANCHO_RUTA } from '../race/piezas.js';
export const circulo = (x, z, r, im = null, i = 0) => ({ tipo: 'roca_grande', x, z, r, bajo: false, oculto: true, im, i });
// Una instancia que no se dibuja (calidad baja recorta el decorado) tampoco choca.
export const seDibuja = o => !o.im || o.i < (o.im.userData.nTotal ?? o.im.count); // con render/ventana.js `count` es solo lo que se ve ahora
export function registrarSolidos(scene, track) {
  const out = [], m = new THREE.Matrix4(), nada = new THREE.Matrix4().makeScale(0, 0, 0).setPosition(0, -60, 0), v = new THREE.Vector3(); scene.updateMatrixWorld(true);
  scene.traverse(o => {
    for (const [x, z, r] of o.userData.solidos || []) { v.set(x, 0, z).applyMatrix4(o.matrixWorld); out.push(circulo(v.x, v.z, r)); }
    const R = o.userData.solido; if (!o.isInstancedMesh || !R) return; let cambia = false;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); const s = Math.hypot(m.elements[0], m.elements[2]); if (s < 0.01) continue; v.setFromMatrixPosition(m).applyMatrix4(o.matrixWorld); const r = R * s;
      if (r < 3 && track.piezas && enRuta(track, v.x, v.z, (R < 0.5 ? 2.6 : ANCHO_RUTA) + r)) { o.setMatrixAt(i, nada); cambia = true; continue; }
      out.push(circulo(v.x, v.z, r, o, i)); }
    if (cambia) o.instanceMatrix.needsUpdate = true;
  });
  return (track.solidos = out);
}
// Lo que montan las zonas de evento y el reloj (mismos sitios que en hazardsFx.js).
export function solidosEventos(race) {
  const out = [], c = race.hazards?.clock;
  if (c) { const off = (c.ancho ?? 14) / 2 + 9; out.push(circulo(c.x - (c.tz ?? 1) * off, c.z + (c.tx ?? 0) * off, 3.7)); }
  for (const z of race.zonas?.lista || []) { const P = (dx, dz, r) => out.push(circulo(z.x + dx, z.z + dz, r));
    if (z.tipo === 'desprendimiento') { for (let i = 0; i < 7; i++) { const a = i * 1.3, r = 2 + (i % 3) * 3.2; P(Math.cos(a) * r, Math.sin(a) * r, (1.4 + (i % 3) * 0.6) * 0.6); } P(z.r - 1.5, 0, 0.3); }
    else if (z.tipo === 'bandidos') { P(-2.4, 0, 0.7); P(0, 1.4, 0.7); P(2.4, 0, 0.7); P(4.8, -1.5, 0.4); P(6.2, -1.5, 0.4); }
    else if (z.tipo === 'rayos') P(0, 0, 0.6); }
  return out;
}
