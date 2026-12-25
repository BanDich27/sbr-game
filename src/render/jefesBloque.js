// O17: jefes de Stand en estilo bloque (sobre jineteBloque, a pie). Origen en el suelo, mira a +Z.
// userData: vida (3 segmentos de la barra), anim(t) (respiración y gesto del Stand), liberar() (solo lo propio).
import * as THREE from 'three';
import { jineteBloque, PIERNA, B, C, piv, tex } from './bloque.js';
import { getRacer } from '../data/racers.js';
import { FIGURAS, fantasma } from './standFiguras.js';
import { STANDS } from '../data/stands.js';
import { JEFES } from '../race/jefes.js';
import { buildRacer, animateRacer, impostor } from './characters.js';

const DEFS = {
  blackmore: { id: 'blackmore', dorsal: '', look: { piel: 0xe8d0c0, ropa: 0x2a2a5a, acento: 0xd8b048, pelo: 0xd8c8a0, sombrero: 'ala_blackmore', accesorios: ['gabardina'] } },
  ringo: { id: 'ringo', dorsal: '', look: { piel: 0xe8b98c, ropa: 0xe8e8f0, acento: 0xe8c040, pelo: 0xb0b0b8, sombrero: 'ringo', accesorios: [] } },
};
// Jefe a caballo (Sandman corre a pie) para la persecución: el mismo modelo que un corredor, algo más grande, con su Stand detrás y un cerco de luz en el suelo.
export function jefeMontado(id) {
  const d = id === 'd4c' ? { ...getRacer('valentine'), id: 'valentine', caballo: { nombre: '', color: 0x2a3050, crin: 0x8aa8ff, crinEstilo: 'larga' } } : id === 'sandman' ? getRacer('sandman') : { ...DEFS[id], stats: { velocidad: 0.8, resistencia: 0.8, manejo: 0.8 }, caballo: id === 'ringo' ? { nombre: '', color: 0x4a2a34, crin: 0xe0609a, lucero: true } : { nombre: '', color: 0x5a6a8a, crin: 0xd8e8ff, crinEstilo: 'larga', calcetines: true } };
  const g = new THREE.Group(), m = buildRacer(d, { detalle: 'alto' }), col = JEFES[id].color, propios = []; m.scale.setScalar(1.45); g.add(m); m.traverse(o => { if (o.isMesh && o.material?.type !== 'MeshBasicMaterial') o.castShadow = true; });
  const v = STANDS[{ d4c: 'd4c', ringo: 'mandom', blackmore: 'catch_the_rainbow' }[id]]?.visual, F = FIGURAS[{ d4c: 'd4c', ringo: 'mandom', blackmore: 'catch_the_rainbow' }[id]]; let f = null; if (v && F) { f = fantasma(F(v), v.aura ?? v.color); f.position.set(-1.7, 2.2, -0.6); f.scale.multiplyScalar(1.05); g.add(f); f.traverse(o => o.material?.userData?.propio && propios.push(o.material)); }
  const cm = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), cerco = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.5, 28).rotateX(-Math.PI / 2), cm); cerco.position.y = 0.16; cerco.renderOrder = 3; g.add(cerco); propios.push(cm);
  const fm = new THREE.MeshBasicMaterial({ color: col, fog: false }), flecha = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4).rotateX(Math.PI), fm); propios.push(fm); g.add(flecha); let ph = 0;
  g.userData.mover = (t, dt, j) => { ph += dt * (6 + j.speed * 0.5); animateRacer(m, ph, j.speed, dt, 0, 22, { aire: j.y > 0.3, stun: j.fx?.stun, agotado: j.cansado?.() }); m.rotation.x = j.y > 0.3 ? -0.12 : 0; cerco.position.y = 0.16 - (g.position.y - (j.sueloVis ?? g.position.y)); cerco.scale.setScalar(1 + 0.12 * Math.sin(t * 6)); cm.opacity = j.y > 1 ? 0.25 : 0.75; flecha.position.y = 7.2 + Math.sin(t * 5) * 0.3; flecha.rotation.y = t * 3; const br = j.inv > 0.6 && Math.floor(t * 20) % 2 === 0; m.visible = !br; if (f) f.position.y = 2.2 + Math.sin(t * 2.2) * 0.25; fm.color.setHex(j.cansado?.() ? 0x7dff6a : col); cm.color.setHex(j.cansado?.() ? 0x7dff6a : col); };
  g.userData.liberar = () => { propios.forEach(x => x.dispose()); g.traverse(o => { if (o.isMesh && !o.geometry.userData.compartida) o.geometry.dispose(); }); };
  return g;
}
// Copias de D4C: Valentine entero, azul y translúcido.
export function copiaD4c() { const g = impostor(getRacer('valentine')), mt = new THREE.MeshBasicMaterial({ color: 0x6a8cff, transparent: true, opacity: 0.55, depthWrite: false }); g.traverse(o => { if (o.isMesh) { o.material = mt; o.castShadow = false; } }); g.scale.setScalar(1.3); return g; }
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
