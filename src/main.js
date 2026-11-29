import * as THREE from 'three';
import { STAGES } from './data/stages.js';
import { getRacer } from './data/racers.js';
import { Track } from './race/track.js';
import { Racer } from './race/racer.js';
import { Race } from './race/race.js';
import { Hud } from './ui/hud.js';

const stage = STAGES[0];
const scene = new THREE.Scene();
scene.background = new THREE.Color(stage.cielo);
scene.fog = new THREE.Fog(stage.cielo, 60, 260);
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(30, 50, 10); scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshLambertMaterial({ color: stage.suelo }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
const track = new Track(stage);
scene.add(track.buildMesh());

// Mar al oeste (plano azul)
const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 2200), new THREE.MeshLambertMaterial({ color: 0x2f8fd0 }));
sea.rotation.x = -Math.PI / 2; sea.position.set(-340, 0.02, 700); scene.add(sea);

// Decoración: palmeras y rocas instanciadas (<=300)
(function decorate() {
  const trunkG = new THREE.CylinderGeometry(0.3, 0.45, 5, 6), leafG = new THREE.ConeGeometry(2.6, 0.7, 6), rockG = new THREE.DodecahedronGeometry(1.2);
  const NP = 90, NR = 70;
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshLambertMaterial({ color: 0x7a5230 }), NP);
  const leaves = new THREE.InstancedMesh(leafG, new THREE.MeshLambertMaterial({ color: 0x2e9a4a }), NP);
  const rocks = new THREE.InstancedMesh(rockG, new THREE.MeshLambertMaterial({ color: 0x8a8070 }), NR);
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), tan = new THREE.Vector3();
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const place = (mesh, i, t, extraY, sc) => {
    track.pointAt(t, p); track.tangentAt(t, tan);
    const side = rnd() < 0.5 ? 1 : -1, off = track.ancho / 2 + 4 + rnd() * 30;
    m.makeScale(sc, sc, sc); m.setPosition(p.x - tan.z * off * side, extraY * sc, p.z + tan.x * off * side);
    mesh.setMatrixAt(i, m); return [m.elements[12], m.elements[14]];
  };
  for (let i = 0; i < NP; i++) { const sc = 0.8 + rnd() * 0.6, t = rnd(); const st = seed; place(trunks, i, t, 2.5, sc);
    seed = st; rnd(); rnd(); seed = st; place(leaves, i, t, 5.2, sc); }
  for (let i = 0; i < NR; i++) place(rocks, i, rnd(), 0.5, 0.5 + rnd());
  scene.add(trunks, leaves, rocks);
})();

// Corredor jugador (placeholder hasta la factoría toon)
const def = getRacer('johnny');
const player = new Racer(def);
const rider = new THREE.Group();
const horse = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 2.4), new THREE.MeshLambertMaterial({ color: def.caballo.color }));
horse.position.y = 1;
const jockey = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), new THREE.MeshLambertMaterial({ color: def.look.ropa }));
jockey.position.y = 2.1;
rider.add(horse, jockey); scene.add(rider);

const keys = {};
addEventListener('keydown', e => (keys[e.code] = true));
addEventListener('keyup', e => (keys[e.code] = false));
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
const input = { acel: 0, giro: 0, sprint: false };

let race, hud;
function start() {
  race = new Race(track, [player]);
  if (!hud) hud = new Hud(stage.nombre, start);
  hud.shown = false; hud.res.style.display = 'none';
}
start();

const clock = new THREE.Clock();
const back = new THREE.Vector3(), target = new THREE.Vector3(), inputs = [input];
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  input.acel = keys.KeyW || keys.ArrowUp ? 1 : keys.KeyS || keys.ArrowDown ? -1 : 0;
  input.giro = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  input.sprint = !!(keys.ShiftLeft || keys.ShiftRight);
  race.update(dt, race.state === 'resultados' ? [{ acel: 0, giro: 0, sprint: false }] : inputs);
  rider.position.set(player.x, 0, player.z); rider.rotation.y = player.heading;
  back.set(-Math.sin(player.heading) * 9, 5, -Math.cos(player.heading) * 9);
  camera.position.lerp(target.copy(rider.position).add(back), 0.1);
  camera.lookAt(player.x, 2.5, player.z);
  sea.position.y = 0.02 + Math.sin(clock.elapsedTime * 1.5) * 0.05;
  hud.update(race, player);
  renderer.render(scene, camera);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
renderer.setAnimationLoop(frame);
