import * as THREE from 'three';
// Efectos visuales de Stands: figura semitransparente, aura expansiva y pool de proyectiles. Sin mallas nuevas por frame.
const P = new THREE.Vector3(), T = new THREE.Vector3();
function figura(forma, color) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 });
  const g = new THREE.Group(), M = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  M(new THREE.CylinderGeometry(0.5, 0.35, 1.6, 6), 0, 2.2, 0); M(new THREE.IcosahedronGeometry(0.45, 0), 0, 3.3, 0);
  M(new THREE.BoxGeometry(1.8, 0.3, 0.4), 0, 2.8, 0);
  if (forma === 'conejo_humanoide') { M(new THREE.ConeGeometry(0.12, 1.1, 4), -0.2, 4.2, 0); M(new THREE.ConeGeometry(0.12, 1.1, 4), 0.2, 4.2, 0); }
  else if (forma === 'dinosaurio') { M(new THREE.ConeGeometry(0.4, 2.2, 5), 0, 1.6, -1.2).rotation.x = -1.9; M(new THREE.BoxGeometry(0.5, 0.5, 0.9), 0, 3.3, 0.6); }
  else if (forma === 'armadura') { M(new THREE.BoxGeometry(1.4, 1.8, 0.9), 0, 2.4, 0); }
  else if (forma === 'criatura_pequena' || forma === 'animador_pequeno') g.scale.setScalar(0.6);
  return g;
}
export class StandFx {
  constructor(scene, race, modelOf) {
    this.scene = scene; this.race = race; this.modelOf = modelOf; this.fig = []; this.aura = []; this.proj = [];
    const sph = new THREE.SphereGeometry(0.5, 8, 6);
    for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(sph, new THREE.MeshBasicMaterial({ color: 0xffffff })); m.visible = false; scene.add(m); this.proj.push(m); }
    const ring = new THREE.RingGeometry(0.8, 1, 24);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.visible = false; m.userData.t = 0; scene.add(m); this.aura.push(m); }
    this.figs = {}; // por forma+color
  }
  dispose() {
    const all = [...this.proj, ...this.aura, ...Object.values(this.figs).map(x => x[0])];
    all.forEach(o => { this.scene.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); }); });
  }
  getFig(v) { const k = v.forma + v.color; if (!this.figs[k]) { const f = figura(v.forma, v.color); f.visible = false; f.userData.t = 0; this.scene.add(f); this.figs[k] = [f]; } return this.figs[k][0]; }
  update(dt) {
    const S = this.race.stands, ev = S.events.splice(0);
    for (const e of ev) {
      if (e.tipo !== 'activar') continue;
      const v = e.racer.st.def.visual; if (!v) continue;
      const r = e.racer, f = this.getFig(v); f.userData.t = 1; f.userData.racer = r;
      const a = this.aura.find(x => !x.visible) || this.aura[0]; a.visible = true; a.userData.t = 0; a.userData.racer = r; a.material.color.setHex(v.aura);
    }
    for (const f of Object.values(this.figs).map(x => x[0])) {
      if (f.userData.t <= 0) { f.visible = false; continue; }
      f.userData.t -= dt; const r = f.userData.racer;
      f.visible = true; f.position.set(r.x - Math.sin(r.heading) * 2.5, 0, r.z - Math.cos(r.heading) * 2.5); f.rotation.y = r.heading;
      f.children.forEach(c => (c.material.opacity = 0.6 * Math.max(0, f.userData.t)));
    }
    for (const a of this.aura) {
      if (!a.visible) continue;
      a.userData.t += dt; const k = a.userData.t / 0.8, r = a.userData.racer;
      if (k >= 1) { a.visible = false; continue; }
      a.position.set(r.x, 0.3, r.z); a.scale.setScalar(2 + k * 6); a.material.opacity = 1 - k;
    }
    this.proj.forEach((m, i) => {
      const p = S.proyectiles[i];
      if (!p) { m.visible = false; return; }
      m.visible = true; this.race.track.pointAt(p.pt, P); this.race.track.tangentAt(p.pt, T);
      m.position.set(P.x, 1.8 + Math.sin(performance.now() / 60) * 0.2, P.z);
      m.material.color.setHex(p.owner.st.def.visual?.color ?? 0xffffff);
    });
  }
}
