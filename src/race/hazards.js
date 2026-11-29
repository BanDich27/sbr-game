import * as THREE from 'three';
// Peligros de antagonistas (spec stands.md §Peligros): Catch the Rainbow (gotas) y Mandom (rebobinar 6 s, una vez).
const P = new THREE.Vector3(), T = new THREE.Vector3();
export class Hazards {
  constructor(race) {
    this.race = race; const st = race.track.stage; this.tipo = st.peligro; this.zona = st.zona; this.drops = []; this.hist = []; this.hecho = false; this.flash = 0; this.acc = 0;
    if (this.tipo === 'catch_the_rainbow' || this.tipo === 'desprendimientos') { // F6: gotas (montaña) o rocas caídas (desierto)
      let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0, n = this.tipo === 'desprendimientos' ? 24 : 40; i < n; i++) {
        const t = this.zona[0] + rnd() * (this.zona[1] - this.zona[0]), off = (rnd() - 0.5) * race.track.ancho;
        race.track.pointAt(t, P); race.track.tangentAt(t, T);
        this.drops.push({ x: P.x - T.z * off, z: P.z + T.x * off, cd: 0 });
      }
    }
    if (this.tipo === 'mandom') { race.track.pointAt((this.zona[0] + this.zona[1]) / 2, P); this.clock = { x: P.x, z: P.z }; }
  }
  update(dt) {
    const R = this.race.racers;
    for (const d of this.drops) {
      d.cd = Math.max(0, d.cd - dt);
      if (d.cd > 0) continue;
      for (const r of R) if (Math.hypot(r.x - d.x, r.z - d.z) < 2.2 && !r.fx.invuln) {
        this.race.stands.add(r, { tipo: 'speedMult', restante: this.tipo === 'desprendimientos' ? 1.5 : 1, v: this.tipo === 'desprendimientos' ? 0.4 : 0.5 }); d.cd = 2; break;
      }
    }
    if (this.tipo === 'mandom') {
      this.acc += dt;
      if (this.acc >= 0.1) {
        this.acc = 0; this.hist.push(R.map(r => ({ x: r.x, z: r.z, heading: r.heading, t: r.t, hint: r.hint, stamina: r.stamina })));
        if (this.hist.length > 61) this.hist.shift();
      }
      if (!this.hecho && Math.max(...R.map(r => r.t)) >= this.zona[0] && this.hist.length > 0) {
        this.hecho = true; const snap = this.hist[0];
        R.forEach((r, i) => Object.assign(r, snap[i]));
        this.flash = 1; this.race.stands.events.push({ tipo: 'mandom' });
      }
    }
    this.flash = Math.max(0, this.flash - dt / 1.2);
  }
}
