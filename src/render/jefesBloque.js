// O17: jefes de Stand en estilo bloque (sobre jineteBloque, a pie). Origen en el suelo, mira a +Z.
// userData: vida (3 segmentos de la barra), anim(t) (respiración y gesto del Stand), liberar() (solo lo propio).
import * as THREE from 'three';
import { jineteBloque, PIERNA, B, C, piv, tex } from './bloque.js';
import { getRacer } from '../data/racers.js';
import { FIGURAS, fantasma } from './standFiguras.js';
import { STANDS } from '../data/stands.js';

const DEFS = {
  blackmore: { id: 'blackmore', dorsal: '', look: { piel: 0xe8d0c0, ropa: 0x34465e, acento: 0x80c0ff, pelo: 0x1a1a22, sombrero: 'ala_blackmore', accesorios: ['gabardina'] } },
  ringo: { id: 'ringo', dorsal: '', look: { piel: 0xe8b98c, ropa: 0xe8e0d0, acento: 0xd4af37, pelo: 0x3a2414, sombrero: 'ringo', accesorios: ['chaleco_reloj'] } },
};
const ESCALA = 1.5, ALTO = 2.45 * ESCALA;

export function jefeBloque(id) {
  const d = id === 'd4c' ? getRacer('valentine') : id === 'sandman' ? getRacer('sandman') : DEFS[id] || DEFS.blackmore;
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo); cuerpo.scale.setScalar(ESCALA);
  const J = jineteBloque(d, false, true), m = J.modelo; m.position.y = PIERNA; cuerpo.add(m);
  const brazoD = J.rig.UpperArmR.hueso, brazoI = J.rig.UpperArmL.hueso, codoD = J.rig.LowerArmR.hueso, codoI = J.rig.LowerArmL.hueso, pecho = J.rig.Chest.hueso;
  const propios = [];
  if (id === 'blackmore') { // paraguas en alto (Catch the Rainbow: la lluvia)
    brazoD.rotation.set(-2.5, 0, 0.15); codoD.rotation.x = -0.2;
    const u = piv(pecho, -0.5, 0.2, 0.42); C(u, 0.03, 0.03, 1.9, 0x2a2a30, 0, 0.95, 0, 0, 0, 0, 6);
    C(u, 0.04, 0.9, 0.45, 0x3a4a6a, 0, 2.05, 0, 0, 0, 0, 8); C(u, 0.9, 0.9, 0.06, 0x2a3650, 0, 1.82, 0, 0, 0, 0, 8);
    C(u, 0.03, 0.03, 0.2, 0x2a2a30, 0, 2.35, 0, 0, 0, 0, 6);
  } else if (id === 'ringo') { // reloj en la mano izquierda + esfera de Mandom flotando a su espalda; revólver en la derecha
    brazoI.rotation.set(-1.3, 0, -0.1); codoI.rotation.x = -0.3; brazoD.rotation.set(-0.3, 0, 0.1);
    C(J.manos[1], 0.11, 0.11, 0.05, 0xd4af37, 0, -0.02, 0.05, Math.PI / 2, 0, 0, 12);
    B(J.manos[0], 0.08, 0.14, 0.34, 0x2a2a30, 0, -0.05, 0.12); B(J.manos[0], 0.08, 0.16, 0.08, 0x5a3418, 0, -0.06, -0.02);
    if (typeof document !== 'undefined') {
      const mat = new THREE.MeshBasicMaterial({ map: tex('esferaMandom', 128, 128, (c, w) => { c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#d4af37'; c.stroke(); c.fillStyle = '#1a1a1a'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(64 + Math.sin(a) * 48 - 3, 64 - Math.cos(a) * 48 - (i % 3 ? 3 : 7), 6, i % 3 ? 6 : 14); } }), transparent: true, side: THREE.DoubleSide });
      propios.push(mat);
      const reloj = new THREE.Mesh(new THREE.CircleGeometry(1.2, 24), mat); reloj.position.set(0, ALTO + 0.9, -0.9); g.add(reloj);
      const ag = new THREE.MeshBasicMaterial({ color: 0x1a1a1a }); propios.push(ag);
      const aguja = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.02).translate(0, 0.4, 0), ag); aguja.position.z = 0.02; reloj.add(aguja); g.userData.aguja = aguja;
      const dorso = new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), new THREE.MeshBasicMaterial({ color: 0xd4af37, side: THREE.DoubleSide })); propios.push(dorso.material); dorso.position.z = -0.01; reloj.add(dorso);
    }
  } else if (id === 'sandman') { // en guardia, a punto de correr
    brazoD.rotation.set(-0.6, 0, 0.3); brazoI.rotation.set(0.5, 0, -0.3); codoD.rotation.x = -1.2; codoI.rotation.x = -1.2;
    J.piernas[0].hueso.rotation.x = -0.4; J.piernas[1].hueso.rotation.x = 0.3; pecho.rotation.x = 0.2;
  } else if (id === 'd4c') { // Valentine con el brazo extendido y D4C fantasmal a su espalda
    brazoD.rotation.set(-1.4, 0, 0); codoD.rotation.x = -0.1;
    const v = STANDS.d4c?.visual;
    if (v && FIGURAS.d4c) { const f = fantasma(FIGURAS.d4c(v), v.aura ?? v.color); f.position.set(-0.9, 0.6, -1.4); f.scale.multiplyScalar(0.9); g.add(f); f.traverse(o => o.material?.userData?.propio && propios.push(o.material)); g.userData.stand = f; }
  }
  // Barra de vida de 3 segmentos sobre la cabeza (con marco oscuro)
  const barra = new THREE.Group(); barra.position.y = ALTO + (id === 'ringo' ? 2.4 : id === 'blackmore' ? 2.0 : 1.0); g.add(barra);
  const mRojo = new THREE.MeshBasicMaterial({ color: 0xff3030 }), mMarco = new THREE.MeshBasicMaterial({ color: 0x1a1a1a }); propios.push(mRojo, mMarco);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 0.12), mMarco); barra.add(marco);
  g.userData.vida = [0, 1, 2].map(i => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.2), mRojo); b.position.x = (i - 1) * 1.07; barra.add(b); return b; });
  m.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const base = { pecho: pecho.rotation.x, bd: brazoD.rotation.x, bi: brazoI.rotation.x };
  g.userData.anim = t => {
    pecho.rotation.x = base.pecho + Math.sin(t * 2) * 0.04; cuerpo.position.y = Math.abs(Math.sin(t * 2)) * 0.04;
    if (id === 'blackmore') brazoI.rotation.x = base.bi + Math.sin(t * 1.3) * 0.15;
    else if (id === 'ringo') { brazoD.rotation.x = base.bd + Math.sin(t * 1.5) * 0.1; if (g.userData.aguja) g.userData.aguja.rotation.z = -t * 1.2; }
    else if (id === 'sandman') { cuerpo.position.y = Math.abs(Math.sin(t * 4)) * 0.08; }
    else if (g.userData.stand) g.userData.stand.position.y = 0.6 + Math.sin(t * 1.6) * 0.15;
  };
  g.userData.liberar = () => { propios.forEach(x => x.dispose()); g.traverse(o => { if (o.isMesh && !o.geometry.userData.compartida) o.geometry.dispose(); }); };
  return g;
}
