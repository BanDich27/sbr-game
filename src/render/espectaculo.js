// ESPECTÁCULO: junta todo lo que se ve y se siente en carrera y no es lógica: cielo, luz y sombras, hierba, agua, piezas del mapa,
// chispas, estela, líneas de velocidad y sonidos del flujo. game.js solo llama a iniciar / update / calidad.
import * as THREE from 'three';
import { Atmosfera, SombrasRedondas } from './atmosfera.js';
import { moverAgua } from './agua.js';
import { Pradera } from './pradera.js';
import { Mundo } from './mundoBloque.js';
import { MomentosFx } from './momentosBloque.js';
import { dentroTunel } from '../race/piezas.js';
import { PiezasFx } from './piezasBloque.js';
import { Chispas, Estela, Lineas, COLOR_NIVEL } from './velocidadFx.js';
const POLVO = { playa: 0xf0dcb0, desierto: 0xe09a60, montana: 0xb8a888, llanura: 0xc8b480, pantano: 0x8a7a58, invierno: 0xffffff, ciudad: 0xb8b0a8 };
export class Espectaculo {
  constructor({ scene, camera, renderer, stage, track, alt, lluvia, tactil, sfx, reducir }) {
    Object.assign(this, { scene, camera, renderer, stage, track, alt, sfx, tactil, reducir }); this.t = 0; this.trauma = 0; this.fov = 0; this.pitido = 0;
    this.atm = new Atmosfera(scene, stage, { lluvia }); this.piezas = track.piezas?.herraduras.length ? new PiezasFx(scene, stage, track, alt) : null;
    this.pradera = track.relieve && !stage.arena ? new Pradera(scene, stage, track, tactil ? { lado: 34, paso: 2.9 } : { lado: 50, paso: 2.7 }) : null;
    if (tactil && this.pradera) this.pradera.grupo.traverse(m => { m.userData.superficie = true; }); // en móvil la hierba no da sombra
    this.mundo = track.mundo && !stage.arena ? new Mundo(scene, stage, track, alt, { ligero: tactil }) : null; this.dentro = 0; this.mom = track.sinCamino && track.relieve && !stage.arena ? new MomentosFx(scene, stage, track, alt, { ligero: tactil }) : null;
    this.chispas = new Chispas(scene, 140); this.estela = new Estela(scene, 26, 0.8, 0.5); this.nucleo = new Estela(scene, 18, 0.26, 0.75); this.lineas = new Lineas(camera, scene); this.redondas = new SombrasRedondas(scene, 12); this.polvo = POLVO[stage.decor] || 0xd8c8a0; this.terron = new THREE.Color(this.polvo).multiplyScalar(0.55).getHex(); this.nv = new THREE.Vector3();
    for (const o of scene.children) o.traverse(m => { if (m.isInstancedMesh && !m.userData.superficie && m !== this.piezas?.her) m.castShadow = true; if (m.isMesh && m.material?.isMeshLambertMaterial) m.receiveShadow = true; });
  }
  jinete(g) { g.traverse(m => { if (m.isMesh && m.material?.type !== 'MeshBasicMaterial') m.castShadow = true; }); }
  calidad(baja, ligera, media) { this.atm.sombras(this.renderer, baja || media ? 0 : ligera ? 1 : 2); this.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; }); if (this.pradera) this.pradera.grupo.visible = !baja; }
  iniciar() { this.piezas?.reiniciar(); this.mundo?.reiniciar(); this.mom?.reiniciar(); this.trauma = 0; this.nHerr = 0; this.tHerr = 0; }
  sacudir(v) { if (!this.reducir()) this.trauma = Math.min(1, this.trauma + v); }
  // Eventos del jugador (race/flujo.js): sonido, chispas y sacudida. Devuelve los que tiene que pintar el HUD.
  eventos(jug) {
    const l = jug.flujo.splice(0), s = this.sfx, out = [];
    for (const e of l) {
      if (e.que === 'herradura') { this.nHerr = this.t - this.tHerr < 1.1 ? this.nHerr + 1 : 0; this.tHerr = this.t; const f = 784 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, this.nHerr)] / 12); s.beep(f, 0.09, 0.1, 'triangle'); s.retardo(() => s.beep(f * 1.5, 0.12, 0.08, 'triangle'), 45); }
      else if (e.que === 'chispa') { s.beep([0, 520, 700, 940][e.nivel], 0.12, 0.13, 'square'); this.rafaga(jug, COLOR_NIVEL[e.nivel], 10); }
      else if (e.que === 'turbo') { s.turbo?.(e.nivel); this.sacudir(0.12 + 0.1 * e.nivel); this.fov = Math.max(this.fov, 5 + 4 * e.nivel); this.rafaga(jug, e.origen === 'derrape' ? COLOR_NIVEL[e.nivel] : 0xffb43a, 14); }
      else if (e.que === 'lanza') { s.lanzador?.(); this.sacudir(0.55); this.fov = Math.max(this.fov, 14); this.rafaga(jug, 0xbff0ff, 26); }
      else if (e.que === 'cae') { s.caida?.(e.k); this.sacudir(0.18 + 0.4 * e.k); this.polvareda(jug, 8 + 14 * e.k, 1 + e.k); if (e.k > 0.3 && !this.reducir()) this.vfx?.marca('onda', jug.x, jug.z, 3 + 5 * e.k, 0.45, 0xfff2d8); }
      else if (e.que === 'rompe') { s.golpeMelee(); s.beep(160, 0.18, 0.25, 'sawtooth'); this.sacudir(0.5); }
      else if (e.que === 'roza') { if (!(this.tRoza > this.t)) { this.tRoza = this.t + 0.25; s.beep(e.fuerte ? 120 : 190, e.fuerte ? 0.16 : 0.1, e.fuerte ? 0.22 : 0.12, 'sawtooth'); this.sacudir(e.fuerte ? 0.3 : 0.1); this.rafaga(jug, 0xe8c890, e.fuerte ? 12 : 6); } }
      else if (e.que === 'choca') { s.golpeMelee(); this.sacudir(0.2 + 0.35 * e.k); this.rafaga(jug, 0xd8c8a0, 12); }
      else if (e.que === 'empuja') { s.golpeMelee(); this.sacudir(0.25); }
      else if (e.que === 'pierde') s.beep(240, 0.16, 0.14, 'triangle');
      if (e.que === 'estilo') s.beep(660 + 60 * e.n, 0.08, 0.1, 'triangle');
      out.push(e);
    }
    return out;
  }
  // Nube de polvo a ras de suelo alrededor de un corredor
  polvareda(r, n, tam = 1) { const V = this.vfx; if (!V) return; if (this.reducir() || this.tactil) n *= 0.5; const y = (r.suelo || 0) + 0.25; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 3 + Math.random() * 6 * tam; V.soltar(r.x + Math.sin(a) * 0.8, y, r.z + Math.cos(a) * 0.8, Math.sin(a) * v, 0.8 + Math.random() * 1.6, Math.cos(a) * v, { forma: 'humo', color: this.polvo, tam: 0.8 * tam, tam2: 2.6 * tam, vida: 0.5 + Math.random() * 0.35, freno: 3.2, suma: false, alfa: 0.85 }); } }
  // Una pisada: polvo (o agua) que sale hacia atrás desde el casco i; el sonido, solo del jugador
  pisada(r, i, propio) {
    const V = this.vfx, v = r.speed / 26, y0 = (r.suelo || 0) + 0.15, h = r.heading + (r.derVis || 0), s = Math.sin(h), c = Math.cos(h), lado = i % 2 ? 0.42 : -0.42, del = i < 2 ? 0.7 : -1.1, x = r.x + s * del + c * lado, z = r.z + c * del - s * lado, agua = r.terreno?.tipo === 'agua', T = r.terreno?.tipo;
    if (propio) this.sfx.casco?.(Math.min(1.2, v), agua ? 'agua' : T === 'puente' ? 'madera' : this.stage.decor === 'ciudad' ? 'piedra' : this.stage.decor === 'invierno' ? 'nieve' : 'tierra', i);
    if (!V || r.speed < 7 || T === 'puente') return; const turbo = r.turbo ? 1.35 : 1;
    if (agua) { for (let k = 0; k < (this.tactil ? 2 : 4); k++) V.soltar(x, y0 + 0.2, z, -s * 3 + (Math.random() - 0.5) * 6, 4 + Math.random() * 4, -c * 3 + (Math.random() - 0.5) * 6, { forma: 'humo', color: 0xe8f8ff, tam: 0.36, tam2: 0.12, vida: 0.5, g: 16, suma: false, alfa: 0.95 }); return; }
    V.soltar(x, y0, z, -s * (2 + 4 * v) + (Math.random() - 0.5) * 1.6, 0.9 + Math.random() * 1.3, -c * (2 + 4 * v) + (Math.random() - 0.5) * 1.6, { forma: 'humo', color: this.polvo, tam: 0.45 * turbo, tam2: (1.2 + 1.1 * v) * turbo, vida: 0.4 + Math.random() * 0.3, freno: 2.2, suma: false, alfa: 0.62 });
    if (propio && Math.random() < 0.5 * v) V.soltar(x, y0, z, -s * 7 + (Math.random() - 0.5) * 4, 3 + Math.random() * 3.5, -c * 7 + (Math.random() - 0.5) * 4, { forma: 'esquirla', color: this.terron, tam: 0.24, tam2: 0.16, vida: 0.55, g: 18, giro: 5, suma: false, alfa: 1 });
  }
  // Ciclo de patas del modelo (caballo) o zancadas (a pie) → pisadas
  cascos(modelo, r, propio, ph) {
    if (r.y > 0.1 || r.finished && r.speed < 3) return; const U = modelo.userData, B = U.parts?.horse?.userData.bl;
    if (B) { const p0 = U.cP ?? B.c; for (let i = 0; i < 4; i++) { const a = (p0 + B.fase[i] + 10.72) % 1, b = (B.c + B.fase[i] + 10.72) % 1; if (b < a && a - b > 0.5) this.pisada(r, i, propio); } U.cP = B.c; }
    else { const k = Math.floor(ph / Math.PI); if (k !== U.cP) { U.cP = k; if (r.speed > 2) this.pisada(r, k & 1, propio); } }
  }
  rafaga(r, col, n) { if (this.reducir()) n >>= 1; const y = (r.suelo || 0) + (r.y || 0) + 0.4; for (let i = 0; i < n; i++) { const a = r.heading + Math.PI + (Math.random() - 0.5) * 1.8, v = 5 + Math.random() * 9; this.chispas.emitir(r.x + (Math.random() - 0.5), y, r.z + (Math.random() - 0.5), Math.sin(a) * v, 3 + Math.random() * 6, Math.cos(a) * v, col, 0.26, 0.5); } }
  // Fogonazo del turbo: dos llamas a los lados de la grupa, del color del nivel, que se apagan con él.
  fuego(j, suelo) {
    const T = j.turbo; if (!T || !this.vfx || this.reducir()) return; const k = Math.min(1, T.t / 0.35) * (0.7 + 0.25 * T.nivel), h = j.heading + (j.derVis || 0), sn = Math.sin(h), cs = Math.cos(h), c = COLOR_NIVEL[T.nivel], y = suelo + (j.y || 0) + 0.75;
    for (const l of [-0.55, 0.55]) { const x = j.x - sn * 1.75 + cs * l, z = j.z - cs * 1.75 - sn * l, v = j.speed * 0.82; this.vfx.soltar(x, y, z, sn * v, 0.4 + Math.random(), cs * v, { forma: 'brillo', color: c, tam: 1.9 * k, tam2: 0.3, vida: 0.2, alfa: 0.9 }); if (!this.tactil || Math.random() < 0.5) this.vfx.soltar(x, y, z, sn * v * 0.96, 0.3, cs * v * 0.96, { forma: 'brillo', color: 0xffffff, tam: 0.95 * k, tam2: 0.2, vida: 0.12, alfa: 0.95 }); }
  }
  update(dt, race, jug, rivales, rumboCam, vfx) {
    this.t += dt; this.vfx = vfx; { const q = dentroTunel(this.track.piezas, jug.x, jug.z); this.dentro += (q - this.dentro) * Math.min(1, dt * 7); this.mundo?.update(dt, race, jug, rivales, this.camera, { vfx, sfx: this.sfx, sacudir: v => this.sacudir(v), dentro: this.dentro, alto: this.renderer.domElement.height * 0.72 }); this.mom?.update(dt, race, jug, { vfx, sfx: this.sfx, sacudir: v => this.sacudir(v) }); } const suelo = jug.suelo || 0; moverAgua(this.t); this.atm.update(this.t, this.camera, jug.x, suelo, jug.z, rumboCam);
    this.pradera?.update(this.t, jug.x + Math.sin(rumboCam) * 34, suelo, jug.z + Math.cos(rumboCam) * 34, jug); if (race.piezas) this.piezas?.update(dt, this.t, race.piezas, jug);
    // chispas continuas: derrape del jugador y turbo de cualquiera que esté cerca
    this.pitido -= dt; const der = jug.der, y0 = suelo + 0.35;
    if (der && !(jug.y > 0) && this.vfx && Math.random() < (this.tactil ? 0.4 : 0.8)) { const h = jug.heading, s = der.dir; this.vfx.soltar(jug.x - Math.sin(h) * 1.6, suelo + 0.2, jug.z - Math.cos(h) * 1.6, -Math.sin(h) * 3 - Math.cos(h) * s * (3 + Math.random() * 4), 1 + Math.random() * 1.5, -Math.cos(h) * 3 + Math.sin(h) * s * (3 + Math.random() * 4), { forma: 'humo', color: this.polvo, tam: 0.7, tam2: 2.4, vida: 0.6, freno: 2, suma: false, alfa: 0.7 }); }
    if (der && !(jug.y > 0)) { const c = COLOR_NIVEL[der.nivel], h = jug.heading, s = der.dir; for (let i = 0; i < (this.tactil ? 1 : 2); i++) { const lado = -s * (0.5 + Math.random() * 0.4), px = jug.x - Math.sin(h) * 1.4 + Math.cos(h) * lado, pz = jug.z - Math.cos(h) * 1.4 - Math.sin(h) * lado; this.chispas.emitir(px, y0, pz, -Math.sin(h) * 6 + Math.cos(h) * -s * 5 * Math.random(), 2 + Math.random() * 4, -Math.cos(h) * 6 + Math.sin(h) * s * 5 * Math.random(), der.nivel ? c : this.polvo, der.nivel ? 0.24 : 0.3, 0.4); } }
    for (const r of [jug, ...rivales]) if (r.turbo && Math.abs(r.z - jug.z) < 70 && Math.random() < 0.6) { const h = r.heading; this.chispas.emitir(r.x - Math.sin(h) * 1.6 + (Math.random() - 0.5), (r.suelo || 0) + (r.y || 0) + 0.3, r.z - Math.cos(h) * 1.6 + (Math.random() - 0.5), -Math.sin(h) * 4, 2 + Math.random() * 3, -Math.cos(h) * 4, Math.random() < 0.5 ? 0xffd24a : 0xff7a2a, 0.26, 0.4); }
    this.chispas.update(dt); this.estela.update(dt, jug, jug.x - Math.sin(jug.heading) * 1.5, suelo + (jug.y || 0), jug.z - Math.cos(jug.heading) * 1.5, !!jug.turbo && !this.reducir(), jug.turbo ? COLOR_NIVEL[jug.turbo.nivel] === 0x4ac8ff ? 0x4ac8ff : COLOR_NIVEL[jug.turbo.nivel] : 0xffa040); this.nucleo.update(dt, jug, jug.x - Math.sin(jug.heading) * 1.5, suelo + (jug.y || 0) + 0.06, jug.z - Math.cos(jug.heading) * 1.5, !!jug.turbo && !this.reducir(), 0xffffff); this.fuego(jug, suelo);
    const v = jug.speed / 24; this.lineas.update(dt, this.reducir() || race.state !== 'carrera' ? 0 : jug.turbo ? 1 : jug.sprinting ? 0.42 : Math.max(0, (v - 1.05) * 0.8), this.camera.aspect);
    // sombras redondas
    const R = this.track.relieve, n = this.nv; [jug, ...rivales].forEach((r, i) => { if (i >= 12) return; const vis = !r.eliminado && !r.fx?.fantasma && Math.hypot(r.x - this.camera.position.x, r.z - this.camera.position.z) < 150; if (R && vis) { const e = 1.6; n.set(-(R.altura(r.x + e, r.z) - R.altura(r.x - e, r.z)) / (2 * e), 1, -(R.altura(r.x, r.z + e) - R.altura(r.x, r.z - e)) / (2 * e)).normalize(); } else n.set(0, 1, 0); this.redondas.poner(i, r.x, r.suelo || 0, r.z, r.heading, r.y || 0, vis, n); }); this.redondas.listo();
    this.trauma = Math.max(0, this.trauma - dt * 1.7); this.fov = Math.max(0, this.fov - dt * 16);
  }
}
