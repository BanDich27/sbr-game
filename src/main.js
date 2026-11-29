import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2c98a);
scene.fog = new THREE.Fog(0xf2c98a, 40, 220);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x886644, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(30, 50, 10);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1000, 1000),
  new THREE.MeshLambertMaterial({ color: 0xe0b878 })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// Jinete + caballo (placeholder)
const rider = new THREE.Group();
const horse = new THREE.Mesh(new THREE.BoxGeometry(1, 1.2, 2.4), new THREE.MeshLambertMaterial({ color: 0x5a3a20 }));
horse.position.y = 1;
const jockey = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), new THREE.MeshLambertMaterial({ color: 0x2a6fdb }));
jockey.position.y = 2.1;
rider.add(horse, jockey);
scene.add(rider);

const keys = {};
addEventListener('keydown', e => (keys[e.code] = true));
addEventListener('keyup', e => (keys[e.code] = false));

let speed = 0, heading = 0;
const clock = new THREE.Clock();

function update(dt) {
  const accel = keys.KeyW || keys.ArrowUp ? 1 : keys.KeyS || keys.ArrowDown ? -1 : 0;
  speed += accel * 20 * dt;
  speed *= 1 - 0.8 * dt;
  speed = Math.max(-5, Math.min(35, speed));
  const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
  heading += turn * 1.8 * dt * Math.min(1, Math.abs(speed) / 8);
  rider.rotation.y = heading;
  rider.position.x += Math.sin(heading) * speed * dt;
  rider.position.z += Math.cos(heading) * speed * dt;

  const back = new THREE.Vector3(-Math.sin(heading) * 9, 5, -Math.cos(heading) * 9);
  camera.position.lerp(rider.position.clone().add(back), 0.1);
  camera.lookAt(rider.position.x, rider.position.y + 1.5, rider.position.z);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

renderer.setAnimationLoop(() => {
  update(Math.min(clock.getDelta(), 0.05));
  renderer.render(scene, camera);
});
