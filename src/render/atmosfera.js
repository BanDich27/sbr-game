// ATMÓSFERA: cielo con degradado, sol y nubes; luz por etapa y sombras que siguen al jugador. Una sola cúpula (1 draw call, sin texturas).
import * as THREE from 'three';
// alto = cenit, sol = color del disco y de la luz, dir = de dónde viene, suelo = rebote, nubes = 0..1
export const AMBIENTES = {
  playa: { alto: 0x3f9fe6, sol: 0xfff0c8, dir: [-0.62, 0.6, 0.5], suelo: 0xe0b888, fuerza: 2.7, hemi: 1.75, nubes: 0.35 },
  desierto: { alto: 0x3d86cf, sol: 0xffe2b0, dir: [0.6, 0.62, 0.5], suelo: 0xc86a3a, fuerza: 3.0, hemi: 1.55, nubes: 0.18 },
  montana: { alto: 0x2c78c8, sol: 0xfff6e0, dir: [-0.5, 0.75, 0.42], suelo: 0x6a8a5a, fuerza: 2.7, hemi: 1.75, nubes: 0.5 },
  llanura: { alto: 0x3a92ea, sol: 0xfff4d0, dir: [0.55, 0.7, 0.45], suelo: 0x9ab860, fuerza: 2.7, hemi: 1.8, nubes: 0.6 },
  pantano: { alto: 0x5f9c94, sol: 0xf0ffd8, dir: [-0.45, 0.7, 0.55], suelo: 0x5a7040, fuerza: 1.9, hemi: 2.1, nubes: 0.75 },
  invierno: { alto: 0x6aa6de, sol: 0xffeedd, dir: [0.68, 0.42, 0.6], suelo: 0xbcd0e8, fuerza: 2.3, hemi: 1.75, nubes: 0.45 },
  ciudad: { alto: 0x5a5fae, sol: 0xffc890, dir: [-0.7, 0.42, 0.58], suelo: 0x8a7a80, fuerza: 2.7, hemi: 1.7, nubes: 0.5 },
};
const VS = 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }';
const FS = `varying vec3 vD; uniform vec3 uBajo, uAlto, uSol, uDir; uniform float uT, uNubes, uGris;
float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
// Banco de cúmulos de dibujo: cada celda lleva una nube hecha de siete bolas con la base plana, luz por arriba y panza azulada.
vec4 banco(vec2 q, float ancho, float base, float alto, float sem, float prob){
  float c = floor(q.x / ancho), r0 = h(vec2(c, sem)); if (r0 > prob) return vec4(0.0); vec2 p = vec2(q.x - (c + 0.5) * ancho, q.y - base - 0.35 * alto * h(vec2(c, sem + 3.0))) / alto; float s = 0.75 + 0.5 * h(vec2(c, sem + 7.0)); p /= s; if (abs(p.x) > 2.1 || p.y < -0.3 || p.y > 1.7) return vec4(0.0);
  float d = 9.0, luz = 0.0; for (int i = 0; i < 7; i++) { float f = float(i), u = (f - 3.0) / 3.0, k = h(vec2(c * 7.0 + f, sem + 11.0)); float R = 0.34 + 0.3 * k * (1.0 - u * u) + 0.16 * (1.0 - abs(u)); vec2 o = vec2(u * 1.3 + (k - 0.5) * 0.2, 0.12 + (1.0 - u * u) * 0.42 * k); vec2 e = p - o; float q2 = length(e) - R; if (q2 < d) { d = q2; luz = dot(e / R, normalize(vec2(uDir.x > 0.0 ? 0.45 : -0.45, 0.9))); } }
  d = max(d, -p.y * 0.9 - 0.02); float a = smoothstep(0.035, 0.0, d); return vec4(vec3(smoothstep(-0.25, 0.05, luz) * 0.55 + smoothstep(0.35, 0.5, luz) * 0.45, clamp(p.y, 0.0, 1.0), 0.0), a); }
void main(){ vec3 d = normalize(vD); float y = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(uBajo, uAlto, pow(smoothstep(0.0, 0.62, y), 0.72));
  float s = max(dot(d, normalize(uDir)), 0.0), an = atan(d.x, d.z), el = asin(clamp(d.y, -1.0, 1.0)); vec2 sp = normalize(vec2(uDir.x, uDir.z)); c += uSol * (pow(s, 5.0) * 0.12 + pow(s, 40.0) * 0.25); c = mix(c, vec3(1.0, 0.98, 0.9) * 1.6, smoothstep(0.9972, 0.9978, s));
  if (uGris < 0.5 && d.y > 0.0) { vec3 cla = mix(vec3(1.0), uSol, 0.25) * 1.02, som = mix(uBajo, uAlto, 0.45) * 0.88;
    float v = smoothstep(0.52, 0.8, n(vec2(an * 5.0 + uT * 0.004, el * 26.0)) * 0.7 + n(vec2(an * 13.0, el * 60.0)) * 0.3) * smoothstep(0.35, 0.6, el) * 0.35 * uNubes; c = mix(c, cla, v); // velos altos
    for (int i = 0; i < 3; i++) { float f = float(i); vec4 b = banco(vec2(an + uT * (0.0009 + 0.0007 * f) + f * 1.7, el), 0.42 + 0.26 * f, 0.055 + 0.13 * f, 0.075 + 0.045 * f, 5.0 + f * 9.0, uNubes * (1.25 - 0.22 * f)); vec3 q = mix(som, cla, b.x); q = mix(q, uBajo, (0.55 - 0.2 * f) * (1.0 - b.y * 0.5)); c = mix(c, q, b.a * (0.96 - 0.05 * f)); } }
  else if (d.y > 0.02) { vec2 p = d.xz / (d.y + 0.16) * 1.5 + vec2(uT * 0.006, uT * 0.003); float q = n(p) * 0.55 + n(p * 2.3) * 0.3 + n(p * 5.1) * 0.15, b = 1.0 - uNubes * 0.62; float m = smoothstep(b, b + 0.16, q) * smoothstep(0.02, 0.16, d.y), l = smoothstep(b, b + 0.28, q); c = mix(c, mix(vec3(0.92), mix(uBajo, uAlto, 0.35) * 0.95, l * 0.55), m * 0.42); }
  gl_FragColor = vec4(c, 1.0); 
  #include <colorspace_fragment>
}`;
export class Atmosfera {
  constructor(scene, stage, { lluvia = false } = {}) {
    const A = this.A = AMBIENTES[stage.decor] || AMBIENTES.llanura; this.scene = scene;
    this.u = { uBajo: { value: new THREE.Color(stage.cielo) }, uAlto: { value: new THREE.Color(A.alto) }, uSol: { value: new THREE.Color(A.sol) }, uDir: { value: new THREE.Vector3(...A.dir).normalize() }, uT: { value: 0 }, uNubes: { value: lluvia ? 0.95 : A.nubes }, uGris: { value: lluvia ? 1 : 0 } };
    if (lluvia) this.u.uAlto.value.lerp(new THREE.Color(0x7a8890), 0.6);
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.u, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false }));
    this.cielo.frustumCulled = false; this.cielo.renderOrder = -10; scene.add(this.cielo);
    const k = lluvia ? 0.72 : 1; this.hemi = new THREE.HemisphereLight(new THREE.Color(A.alto).lerp(new THREE.Color(0xffffff), 0.62), A.suelo, A.hemi * (lluvia ? 1.08 : 1)); scene.add(this.hemi);
    this.sol = new THREE.DirectionalLight(A.sol, A.fuerza * k); this.dir = this.u.uDir.value; scene.add(this.sol, this.sol.target);
    this.radio = 62; this._v = new THREE.Vector3();
  }
  sombras(renderer, nivel) { // 0 = sin sombras, 1 = 1024, 2 = 2048
    const on = nivel > 0, tam = nivel > 1 ? 2048 : 1024, s = this.sol.shadow; renderer.shadowMap.enabled = on; renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.sol.castShadow = on; this.on = on;
    if (!on) return; if (s.mapSize.x !== tam) { s.mapSize.set(tam, tam); s.map?.dispose(); s.map = null; }
    const c = s.camera, R = this.radio; c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 320; c.updateProjectionMatrix(); s.bias = -0.0006; s.normalBias = 0.6;
  }
  // foco = jugador: la luz lo sigue a saltos de un téxel (las sombras no tiemblan) y se adelanta hacia donde mira
  update(t, camara, x, y, z, rumbo = 0) {
    this.cielo.position.copy(camara.position); this.u.uT.value = t; if (this.scene.fog) this.u.uBajo.value.copy(this.scene.fog.color);
    const paso = this.radio * 2 / (this.sol.shadow.mapSize.x || 1024) * 4, fx = Math.round((x + Math.sin(rumbo) * 34) / paso) * paso, fz = Math.round((z + Math.cos(rumbo) * 34) / paso) * paso;
    this.sol.target.position.set(fx, y, fz); this.sol.position.set(fx + this.dir.x * 160, y + this.dir.y * 160, fz + this.dir.z * 160); this.sol.target.updateMatrixWorld();
  }
}
// Sombra redonda barata bajo cada corredor (siempre): sin ella parecen flotar. Un InstancedMesh para todos.
export class SombrasRedondas {
  constructor(scene, n) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; void main(){ float d = length(vU); gl_FragColor = vec4(0.02, 0.03, 0.08, 0.42 * smoothstep(1.0, 0.25, d)); }' });
    this.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, n); this.im.frustumCulled = false; this.im.renderOrder = 1; scene.add(this.im); this.o = new THREE.Object3D();
  }
  poner(i, x, y, z, rumbo, aire, visible, normal) { const o = this.o, k = visible ? 1 / (1 + aire * 0.12) : 0; o.position.set(x, y + 0.09, z); o.rotation.set(0, 0, 0); if (normal) o.quaternion.setFromUnitVectors(o.up, normal); o.rotateY(rumbo); o.scale.set(2.1 * k, 1, 4.3 * k); o.updateMatrix(); this.im.setMatrixAt(i, o.matrix); }
  listo() { this.im.instanceMatrix.needsUpdate = true; }
}
