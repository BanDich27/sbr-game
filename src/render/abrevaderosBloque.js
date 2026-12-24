// N4b: artesas de bloques (madera + agua) en los abrevaderos de los rodeos. 1 malla horneada por etapa.
import * as THREE from 'three';
import { hornear } from './escenarioBloque.js';
import { crearAbrevaderos } from '../race/abrevaderos.js';
const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export function buildAbrevaderos(stage, track, alt = () => 0) {
  track.abrevaderos ||= crearAbrevaderos(track); if (!track.abrevaderos.length) return null;
  const p = [];
  for (const w of track.abrevaderos) {
    const y = alt(w.x, w.z), rot = Math.atan2(-w.banda.dz, w.banda.dx), M = 0x7a5230;
    p.push([4.4, 0.9, 1.4, M, w.x, y + 0.45, w.z, rot], [3.8, 0.12, 0.9, 0x2a9fe0, w.x, y + 0.84, w.z, rot]);
    for (const s of [-1.9, 1.9]) p.push([0.4, 1.3, 1.6, 0x5a3a1c, w.x + Math.cos(rot) * s, y + 0.65, w.z - Math.sin(rot) * s, rot]);
  }
  const m = new THREE.Mesh(hornear(p), MAT); m.userData.solidos = track.abrevaderos.flatMap(w => [-1.3, 0, 1.3].map(s => { const rot = Math.atan2(-w.banda.dz, w.banda.dx); return [w.x + Math.cos(rot) * s, w.z - Math.sin(rot) * s, 0.8]; })); m.name = 'abrevaderos'; return m;
}
