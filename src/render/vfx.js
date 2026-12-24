// VFX: motor de efectos de los poderes y los golpes. Todo por GPU con pools fijos: partículas (2 dibujos: suma y mezcla), marcas en el suelo,
// columnas de luz, escudos y cintas de energía. Nada se crea por fotograma y las formas se dibujan en el shader (sin texturas).
import * as THREE from 'three';
// [principal, claro, oscuro] de cada poder: todo lo suyo (partículas, cintas, sello, HUD) sale de aquí.
export const PALETA = {
  tusk: [0xff4fc0, 0xffd0f2, 0x8a2bd0], ball_breaker: [0xffb52a, 0xfff0a8, 0x2fd08a], scary_monsters: [0x25d6c6, 0xc4fff4, 0x0b6a78], oh_lonesome_me: [0xff9a30, 0xffe2a8, 0x9a4a14],
  cream_starter: [0xff7fa6, 0xffe0ea, 0xc23a66], hey_ya: [0xa8f532, 0xfff07a, 0xff5a3a], twentieth_century_boy: [0x3f86ff, 0xb8e4ff, 0x2a2fa8], d4c: [0x7fd2ff, 0xffffff, 0xff7ad0],
  wrecking_ball: [0x4fee92, 0xd4ffe4, 0x1f7a5a], carrera_a_pie: [0xf0a840, 0xffe4a8, 0xa05a20], veterano: [0x8ccaff, 0xffffff, 0x3a6ad0], mandom: [0xe0609a, 0xffd0e0, 0x6a2a7a], catch_the_rainbow: [0x5ab2ff, 0xe0f4ff, 0x8a6aff],
};
export const paletaDe = id => PALETA[id] || [0xffd24a, 0xfff6d0, 0xff7a2a];
export const FORMA = { brillo: 0, estrella: 1, chispa: 2, humo: 3, aro: 4, esquirla: 5, espiral: 6 };
const VS_P = `attribute vec4 aP, aV, aC, aS, aO; uniform float uT; varying vec2 vU; varying vec4 vC; varying float vK, vF, vR;
void main(){ float t = uT - aP.w, k = t / aV.w; if (t < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float d = max(aO.y, 0.001); vec3 p = aP.xyz + aV.xyz * (1.0 - exp(-d * t)) / d; p.y -= 0.5 * aO.x * t * t; p.y = max(p.y, aO.w);
  float s = mix(aS.x, aS.y, 1.0 - pow(1.0 - k, 2.0)); vec4 mv = modelViewMatrix * vec4(p, 1.0); vec2 q = position.xy; vU = q * 2.0; float a = aS.z + aS.w * t;
  if (aO.z > 1.5 && aO.z < 2.5) { vec3 vv = (modelViewMatrix * vec4(aV.xyz * exp(-d * t) - vec3(0.0, aO.x * t, 0.0), 0.0)).xyz; float l = length(vv.xy) + 0.001; vec2 e = vv.xy / l; float largo = s * (1.0 + min(l * 0.09, 4.0)); mv.xy += e * q.x * largo + vec2(-e.y, e.x) * q.y * s * 0.34; }
  else mv.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * q * s;
  vC = aC; vK = k; vF = aO.z; vR = aS.z; gl_Position = projectionMatrix * mv; }`;
const FS_P = `varying vec2 vU; varying vec4 vC; varying float vK, vF, vR; uniform float uSuma;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ float r = length(vU), a = 0.0, b = 0.0; int f = int(vF + 0.5); float fin = 1.0 - smoothstep(0.55, 1.0, vK);
  if (f == 0) { a = exp(-r * r * 4.0) * smoothstep(1.0, 0.7, r); b = exp(-r * r * 22.0); }
  else if (f == 1) { vec2 q = abs(vU); float e = max(0.0, 1.0 - r), c = 0.06 / (q.x * q.y * 9.0 + 0.03) * e * e; a = smoothstep(0.25, 1.0, c); b = smoothstep(0.55, 0.0, r); }
  else if (f == 2) { float e = 1.0 - abs(vU.y), l = smoothstep(-1.0, 0.7, vU.x) * smoothstep(1.0, 0.82, vU.x); a = l * smoothstep(0.0, 0.55, e); b = l * smoothstep(0.55, 1.0, e); }
  else if (f == 3) { float n = 0.0; for (int i = 0; i < 5; i++) { float g = vR + float(i) * 1.257; n = max(n, 0.62 - length(vU - 0.4 * vec2(cos(g), sin(g))) ); } n = max(n, 0.6 - r); a = smoothstep(0.0, 0.05, n - vK * 0.34); b = smoothstep(0.16, 0.24, n - vK * 0.2 + (vU.y - vU.x) * 0.16); fin = 1.0; }
  else if (f == 4) { float w = 0.22 * (1.0 - vK) + 0.02; a = smoothstep(w, 0.0, abs(r - 0.8)); b = smoothstep(w * 0.4, 0.0, abs(r - 0.8)); }
  else if (f == 5) { float q = abs(vU.x) * 1.7 + abs(vU.y); a = step(q, 0.95); b = step(q, 0.95) * step(vU.x, 0.0); }
  else { float an = atan(vU.y, vU.x), e = sin(an * 2.0 - r * 9.0); a = smoothstep(0.1, 0.5, e) * smoothstep(1.0, 0.6, r); b = a * smoothstep(0.7, 0.2, r); }
  a *= fin * vC.a; if (a < 0.01) discard; vec3 c = mix(vC.rgb, vec3(1.0), b * (f == 3 ? 0.32 : f == 5 ? 0.45 : 0.85)); gl_FragColor = vec4(c * (uSuma > 0.5 ? 1.08 : 1.0), a);
  #include <colorspace_fragment>
}`;
class Nube { // un InstancedBufferGeometry de n partículas; emitir() escribe en un anillo y la GPU hace el resto
  constructor(scene, n, suma) {
    this.n = n; this.i = 0; this.sucio = [n, -1]; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    this.a = ['aP', 'aV', 'aC', 'aS', 'aO'].map(k => { const b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return b; }); for (let i = 0; i < n; i++) this.a[0].array[i * 4 + 3] = -99; 
    this.u = { uT: { value: 0 }, uSuma: { value: suma ? 1 : 0 } }; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS_P, fragmentShader: FS_P, uniforms: this.u, transparent: true, depthWrite: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending })); this.m.frustumCulled = false; this.m.renderOrder = suma ? 6 : 5; this.m.name = 'vfx'; scene.add(this.m); this.c = new THREE.Color();
  }
  emitir(t, x, y, z, vx, vy, vz, vida, color, alfa, s0, s1, forma, gravedad, freno, giro, suelo) {
    const i = this.i, k = i * 4, [P, V, C, S, O] = this.a; this.i = (i + 1) % this.n; this.c.set(color);
    P.array[k] = x; P.array[k + 1] = y; P.array[k + 2] = z; P.array[k + 3] = t; V.array[k] = vx; V.array[k + 1] = vy; V.array[k + 2] = vz; V.array[k + 3] = vida;
    C.array[k] = this.c.r; C.array[k + 1] = this.c.g; C.array[k + 2] = this.c.b; C.array[k + 3] = alfa; S.array[k] = s0; S.array[k + 1] = s1; S.array[k + 2] = Math.random() * 6.283; S.array[k + 3] = giro; O.array[k] = gravedad; O.array[k + 1] = freno; O.array[k + 2] = forma; O.array[k + 3] = suelo;
    if (i < this.sucio[0]) this.sucio[0] = i; if (i > this.sucio[1]) this.sucio[1] = i;
  }
  subir(t) { this.u.uT.value = t; const [a, b] = this.sucio; if (b < 0) return; for (const q of this.a) { q.clearUpdateRanges?.(); q.addUpdateRange?.(a * 4, (b - a + 1) * 4); q.needsUpdate = true; } this.sucio = [this.n, -1]; }
}
// ---- Marcas en el suelo, columnas y escudos: InstancedMesh con parámetros por instancia (tipo, inicio, duración, tamaño) ----
const PAR = `attribute vec4 aCol, aPar; uniform float uT; varying vec4 vC; varying vec2 vU; varying float vK, vTipo, vTi;`;
const VS_M = `${PAR} void main(){ float k = (uT - aPar.y) / aPar.z; vK = k; vTipo = aPar.x; vC = aCol; vU = uv * 2.0 - 1.0; vTi = uT; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const FS_M = `varying vec4 vC; varying vec2 vU; varying float vK, vTipo, vTi;
float h(float p){ return fract(sin(p * 91.345) * 47453.55); } float hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ float r = length(vU), an = atan(vU.y, vU.x), a = 0.0, b = 0.0; int f = int(vTipo + 0.5); float o = 1.0 - pow(1.0 - vK, 3.0), fin = 1.0 - smoothstep(0.5, 1.0, vK);
  if (r > 1.0) discard;
  if (f == 0) { float R = 0.12 + 0.85 * o, w = 0.26 * (1.0 - vK) + 0.015, d = R - r; float ray = 0.55 + 0.45 * step(0.45, h(floor(an * 14.0))); a = smoothstep(-0.015, 0.0, d) * smoothstep(w, 0.0, d) * ray; b = smoothstep(0.03, 0.0, abs(d - 0.02)); a = max(a, b); a *= fin; }
  else if (f == 1) { float ap = smoothstep(0.0, 0.18, vK), g = vTi * 1.4, R = 0.95 * ap; float ar = smoothstep(0.025, 0.0, abs(r - R * 0.96)) + smoothstep(0.018, 0.0, abs(r - R * 0.72)); float esp = smoothstep(0.55, 0.9, sin(an * 3.0 + g * 3.0 - r * 11.0)) * step(r, R * 0.7) * smoothstep(0.08, 0.3, r); float tic = step(0.62, sin(an * 24.0 - g * 6.0)) * step(R * 0.76, r) * step(r, R * 0.9); a = clamp(ar + esp * 0.8 + tic * 0.7, 0.0, 1.0) + 0.16 * step(r, R); b = ar * 0.7; a *= fin; }
  else if (f == 2) { float n = 9.0, s = an / 6.2832 * n, i = floor(s), q = fract(s) - 0.5 + (h(floor(r * 7.0) + i * 3.7) - 0.5) * 0.5, L = 0.45 + 0.5 * h(i + 2.0); float w = 0.16 * (1.0 - r / L) / max(r * 3.0, 0.25); a = smoothstep(w, w * 0.4, abs(q)) * step(r, L * min(1.0, vK * 9.0)); b = a * (1.0 - smoothstep(0.0, 0.45, vK)); a *= 1.0 - smoothstep(0.6, 1.0, vK); }
  else if (f == 3) { a = exp(-r * r * 3.2) * smoothstep(1.0, 0.6, r) * fin; }
  else { float R = 0.86 - 0.3 * exp(-vK * 14.0) + 0.04 * sin(vTi * 9.0), t4 = abs(fract((an + vTi * 0.9) / 1.5708) - 0.5); a = smoothstep(0.07, 0.04, abs(r - R)) * step(0.16, t4); float pu = smoothstep(0.05, 0.03, abs(r - 0.42)) * 0.5; a = max(a, pu); b = a * 0.5; }
  a *= vC.a; if (a < 0.01) discard; gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), b * 0.7), a * 0.85);
  #include <colorspace_fragment>
}`;
const FS_C = `varying vec4 vC; varying vec2 vU; varying float vK, vTipo, vTi; float h(float p){ return fract(sin(p * 91.345) * 47453.55); }
void main(){ float y = vU.y * 0.5 + 0.5, x = (vU.x * 0.5 + 0.5) * 26.0, i = floor(x), v = h(i), l = fract(y * (0.6 + v) - vTi * (1.5 + v * 2.0) + v * 7.0); float a = (0.22 + 0.78 * smoothstep(0.55, 1.0, l) * step(0.35, v)) * pow(1.0 - y, 1.4) * smoothstep(0.0, 0.12, vK) * (1.0 - smoothstep(0.55, 1.0, vK)); gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), 0.2 * (1.0 - y)), a * vC.a * 0.5);
  #include <colorspace_fragment>
}`;
const VS_E = `${PAR} varying vec3 vN, vP; varying vec3 vL; void main(){ float k = (uT - aPar.y) / aPar.z; vK = k; vTipo = aPar.x; vC = aCol; vTi = uT; if (k < 0.0 || k >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal); vP = -normalize(mv.xyz); vL = position; vU = uv; gl_Position = projectionMatrix * mv; }`;
const FS_E = `varying vec4 vC; varying vec2 vU; varying float vK, vTipo, vTi; varying vec3 vN, vP, vL;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vP))), 2.4); vec3 q = abs(vL) * 5.0; float cel = max(step(0.94, fract(vL.y * 4.0 + vTi * 0.5)), step(0.95, fract(atan(vL.z, vL.x) * 1.91))); float onda = smoothstep(0.12, 0.0, abs(fract(vL.y * 0.5 + 0.5 - vTi * 0.8) - 0.5)); float a = (f * 0.95 + cel * 0.22 + onda * 0.16) * smoothstep(0.0, 0.06, vK) * (1.0 - smoothstep(0.88, 1.0, vK)); gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), f * f * 0.6) * 1.05, a * vC.a);
  #include <colorspace_fragment>
}`;
class Sellos { // pool de instancias con duración; `sigue` = corredor al que van pegadas
  constructor(scene, geo, fs, n, vs = VS_M, extra = {}) {
    this.n = n; this.i = 0; const g = geo.clone(); this.col = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.par = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); for (let k = 0; k < n; k++) this.par.array[k * 4 + 1] = -99, this.par.array[k * 4 + 2] = 1; g.setAttribute('aCol', this.col); g.setAttribute('aPar', this.par);
    this.u = { uT: { value: 0 } }; this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, ...extra }), n); this.m.frustumCulled = false; this.m.renderOrder = 4; this.m.name = 'vfx'; scene.add(this.m); this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.v = Array.from({ length: n }, () => ({ fin: -1 })); this.m.count = n;
  }
  poner(t, d) { // { tipo, x, y, z, esc, ey, dur, color, alfa, sigue, normal, rumbo }
    const i = this.i; this.i = (i + 1) % this.n; const k = i * 4, v = this.v[i]; Object.assign(v, { sigue: null, dy: 0, normal: null, rumbo: 0, ey: 1 }, d); v.fin = t + d.dur; this.c.set(d.color ?? 0xffffff); this.col.array.set([this.c.r, this.c.g, this.c.b, d.alfa ?? 1], k); this.par.array.set([d.tipo || 0, t, d.dur, d.esc], k); this.col.needsUpdate = this.par.needsUpdate = true; this.mat(i); return v;
  }
  mat(i) { const v = this.v[i], o = this.o; if (v.sigue) { v.x = v.sigue.x; v.z = v.sigue.z; v.y = (v.sigue.suelo || 0) + (v.sigue.y || 0) + v.dy; } o.position.set(v.x, v.y, v.z); o.quaternion.identity(); if (v.normal) o.quaternion.setFromUnitVectors(o.up, v.normal); if (v.rumbo) o.rotateY(v.rumbo); o.scale.set(v.esc, v.ey || 1, v.esc); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.m.instanceMatrix.needsUpdate = true; }
  subir(t) { this.u.uT.value = t; for (let i = 0; i < this.n; i++) if (this.v[i].sigue && this.v[i].fin > t) this.mat(i); }
}
// ---- Cintas: tiras de luz orientadas a la cámara (estelas de proyectiles, bolas en órbita, cuerdas y rayos) ----
const VS_T = `attribute vec3 aQ; attribute vec4 aW, aK; varying vec4 vC; varying float vS, vL; void main(){ vec4 a = modelViewMatrix * vec4(position, 1.0), b = modelViewMatrix * vec4(aQ, 1.0); vec2 d = b.xy - a.xy; float l = length(d); d = l > 0.0001 ? d / l : vec2(1.0, 0.0); a.xy += vec2(-d.y, d.x) * aW.x * aW.y; vS = aW.x; vL = aW.z; vC = aK; gl_Position = projectionMatrix * a; }`;
const FS_T = `varying vec4 vC; varying float vS, vL; void main(){ float e = 1.0 - abs(vS), n = smoothstep(0.62, 0.95, e); gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), n * 0.8) * 1.05, vC.a * smoothstep(0.0, 0.5, e));
  #include <colorspace_fragment>
}`;
class Cintas {
  constructor(scene, n, m) {
    this.n = n; this.m = m; const v = n * m * 2, g = this.g = new THREE.BufferGeometry(), at = (k, s) => { const a = new THREE.BufferAttribute(new Float32Array(v * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = at('position', 3); this.Q = at('aQ', 3); this.W = at('aW', 4); this.K = at('aK', 4);
    const idx = []; for (let c = 0; c < n; c++) for (let i = 0; i < m - 1; i++) { const a = (c * m + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); for (let i = 0; i < v; i++) this.W.array[i * 4] = i % 2 ? 1 : -1;
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VS_T, fragmentShader: FS_T, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.malla.frustumCulled = false; this.malla.renderOrder = 5; this.malla.name = 'vfx'; scene.add(this.malla); this.libres = Array.from({ length: n }, (_, i) => i); this.c = new THREE.Color(); this.vivas = new Map();
  }
  // Estela que recuerda por dónde ha pasado algo: llamar cada fotograma con la misma clave; al dejar de llamar se desvanece sola.
  estela(clave, x, y, z, color, ancho = 0.5, alfa = 1) { let s = this.vivas.get(clave); if (!s) { if (!this.libres.length) return; s = { id: this.libres.pop(), h: [], k: 1 }; this.vivas.set(clave, s); } s.color = color; s.ancho = ancho; s.alfa = alfa; s.k = 1; s.viva = true; s.fija = false; s.h.unshift([x, y, z]); if (s.h.length > this.m) s.h.pop(); }
  // Línea dada punto a punto (cuerda, rayo): se redibuja entera cada fotograma.
  linea(clave, puntos, color, ancho = 0.3, alfa = 1) { let s = this.vivas.get(clave); if (!s) { if (!this.libres.length) return; s = { id: this.libres.pop(), h: [], k: 1 }; this.vivas.set(clave, s); } Object.assign(s, { color, ancho, alfa, k: 1, viva: true, fija: true, h: puntos }); }
  subir(dt) {
    if (!this.vivas.size && !this.pend) { this.malla.visible = false; return; } this.malla.visible = true; this.pend = false; const { P, Q, W, K, m } = this;
    for (const [clave, s] of this.vivas) {
      if (!s.viva) { s.k -= dt * (s.fija ? 6 : 3.5); if (!s.fija && s.h.length > 2) s.h.pop(); } s.viva = false; const base = s.id * m * 2, H = s.h, n = H.length, muere = s.k <= 0; this.c.set(s.color);
      for (let i = 0; i < m; i++) { const a = H[Math.min(i, n - 1)], b = H[Math.min(i + 1, n - 1)], pr = H[Math.max(0, Math.min(i, n - 1) - 1)], u = n > 1 ? Math.min(1, i / (n - 1)) : 1, w = muere || i >= n ? 0 : s.ancho * (s.fija ? 1 : Math.pow(1 - u, 0.8)), al = s.alfa * s.k * (s.fija ? 1 : (1 - u) * (1 - u) + 0.15 * (1 - u)); const fin = b === a;
        for (const q of [0, 1]) { const j = base + i * 2 + q; P.array[j * 3] = a[0]; P.array[j * 3 + 1] = a[1]; P.array[j * 3 + 2] = a[2]; Q.array[j * 3] = fin ? 2 * a[0] - pr[0] : b[0]; Q.array[j * 3 + 1] = fin ? 2 * a[1] - pr[1] : b[1]; Q.array[j * 3 + 2] = fin ? 2 * a[2] - pr[2] : b[2]; W.array[j * 4 + 1] = w; W.array[j * 4 + 2] = u; K.array[j * 4] = this.c.r; K.array[j * 4 + 1] = this.c.g; K.array[j * 4 + 2] = this.c.b; K.array[j * 4 + 3] = al; } }
      if (muere) { this.vivas.delete(clave); this.libres.push(s.id); this.pend = true; }
    }
    P.needsUpdate = Q.needsUpdate = W.needsUpdate = K.needsUpdate = true;
  }
}
export class Vfx {
  constructor(scene, { ligero = false, reducir = () => false, alt = () => 0, normal = null } = {}) {
    Object.assign(this, { scene, reducir, alt, normal }); this.t = 0; this.dens = ligero ? 0.55 : 1; this.suma = new Nube(scene, ligero ? 700 : 1300, true); this.mezcla = new Nube(scene, ligero ? 260 : 460, false);
    this.marcas = new Sellos(scene, new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), FS_M, 28, VS_M, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); this.fijas = new Sellos(scene, new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), FS_M, 2, VS_M, { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); this.columnas = new Sellos(scene, new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), FS_C, 8); this.escudos = new Sellos(scene, new THREE.IcosahedronGeometry(1, 3), FS_E, 8, VS_E, { side: THREE.FrontSide }); this.cintas = new Cintas(scene, ligero ? 18 : 30, 16);
  }
  n(x) { const q = x * this.dens * (this.reducir() ? 0.5 : 1); return Math.floor(q) + (Math.random() < q % 1 ? 1 : 0); }
  // p = { forma, color, tam, tam2, vida, alfa, g (gravedad), freno, giro, suma, suelo }
  soltar(x, y, z, vx, vy, vz, p) { (p.suma === false ? this.mezcla : this.suma).emitir(this.t, x, y, z, vx, vy, vz, p.vida ?? 0.5, p.color, p.alfa ?? 1, p.tam ?? 0.5, p.tam2 ?? 0, FORMA[p.forma] ?? 0, p.g ?? 0, p.freno ?? 0, p.giro ?? 0, p.suelo ?? -999); }
  rafaga(x, y, z, n, vel, p, { arriba = 0.4, plano = false, colores = null } = {}) { for (let i = this.n(n); i > 0; i--) { const a = Math.random() * 6.283, e = plano ? 0.08 : Math.random() * 1.3 - 0.2, v = vel * (0.45 + Math.random() * 0.75), c = Math.cos(e); this.soltar(x, y, z, Math.cos(a) * c * v, Math.sin(e) * v + arriba * vel, Math.sin(a) * c * v, colores ? { ...p, color: colores[i % colores.length] } : p); } }
  marca(tipo, x, z, esc, dur, color, extra = {}) { const y = this.alt(x, z) + 0.14; return (tipo === 'blanco' ? this.fijas : this.marcas).poner(this.t, { tipo: { onda: 0, sello: 1, grietas: 2, halo: 3, blanco: 4 }[tipo], x, y, z, esc, dur, color, dy: 0.14, normal: this.normal?.(x, z) || null, ...extra }); }
  columna(x, z, radio, alto, dur, color, extra = {}) { return this.columnas.poner(this.t, { x, y: this.alt(x, z) - 0.3, z, esc: radio, ey: alto, dur, color, ...extra }); }
  escudo(r, radio, dur, color, extra = {}) { return this.escudos.poner(this.t, { sigue: r, dy: 1.6, x: r.x, y: 0, z: r.z, esc: radio, ey: radio, dur, color, ...extra }); }
  // Impacto completo: fogonazo, chispas, esquirlas, humo de dibujo, onda y grietas. fuerza 0,6 (golpe) .. 2 (definitivo)
  impacto(x, y, z, pal, fuerza = 1) {
    const f = fuerza, s = this.alt(x, z) + 0.1, red = this.reducir();
    if (!red) this.soltar(x, y, z, 0, 0, 0, { forma: 'estrella', color: pal[1], tam: 9 * f, tam2: 2, vida: 0.18, giro: 2 }); this.soltar(x, y, z, 0, 0, 0, { forma: 'brillo', color: pal[0], tam: 6 * f, tam2: 8 * f, vida: 0.26, alfa: red ? 0.35 : 0.8 });
    this.rafaga(x, y, z, 16 * f, 19 * f, { forma: 'chispa', tam: 0.75, tam2: 0.2, vida: 0.42, freno: 2.6, g: 20, suelo: s }, { colores: [pal[0], pal[1], 0xffffff] }); this.rafaga(x, y, z, 8 * f, 11 * f, { forma: 'esquirla', tam: 0.55, tam2: 0.15, vida: 0.7, g: 26, freno: 0.6, giro: 12, suma: false, suelo: s }, { colores: [pal[0], pal[2], pal[1]] });
    this.rafaga(x, s + 0.6, z, 8 * f, 7 * f, { forma: 'humo', color: 0xffffff, tam: 1.1, tam2: 2.6 * f, vida: 0.55, freno: 4, suma: false, alfa: 0.92 }, { plano: true, arriba: 0.12, colores: [0xfffaf0, 0xe8dcc8, pal[1]] });
    this.marca('onda', x, z, 6 * f, 0.5, pal[1]); if (f >= 1) this.marca('grietas', x, z, 4.4 * f, 1.4, pal[0]);
  }
  humo(x, y, z, tam = 1, vida = 1, color = 0xffffff, sube = 3) { this.soltar(x, y, z, (Math.random() - 0.5) * 1.5, sube, (Math.random() - 0.5) * 1.5, { forma: 'humo', color, tam, tam2: tam * 3.2, vida, freno: 1, suma: false, alfa: 0.8 }); }
  // Cohete de fuegos artificiales: bola de chispas con cola y corona de estrellas
  fuego(x, y, z, c1, c2, k = 1) { const red = this.reducir(); this.soltar(x, y, z, 0, 0, 0, { forma: 'brillo', color: c1, tam: 26 * k, tam2: 10, vida: 0.35, alfa: red ? 0.25 : 0.7 }); for (let i = this.n(54 * k); i > 0; i--) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), v = 26 * k * (0.75 + Math.random() * 0.3); this.soltar(x, y, z, Math.cos(a) * s * v, u * v, Math.sin(a) * s * v, { forma: 'chispa', color: i % 3 ? c1 : c2, tam: 1.9, tam2: 0.6, vida: 1.2 + Math.random() * 0.6, freno: 1.7, g: 6 }); } for (let i = this.n(16 * k); i > 0; i--) { const a = i / 16 * 6.283; this.soltar(x, y, z, Math.cos(a) * 15, Math.sin(a) * 15, 0, { forma: 'estrella', color: c2, tam: 3, tam2: 0.6, vida: 1.3, freno: 1.5, g: 4, giro: 2 }); } }
  // Cañón de confeti
  confeti(x, y, z, n, dx = 0, dz = 0, vel = 20) { const C = [0xff5a4a, 0xffc93c, 0x4ac8ff, 0x7ddc5a, 0xff8ad0, 0xffffff]; for (let i = this.n(n); i > 0; i--) this.soltar(x, y, z, dx * vel * Math.random() + (Math.random() - 0.5) * vel * 0.7, vel * (0.5 + Math.random() * 0.7), dz * vel * Math.random() + (Math.random() - 0.5) * vel * 0.7, { forma: 'esquirla', color: C[i % 6], tam: 0.62, tam2: 0.42, vida: 2.2 + Math.random() * 1.6, freno: 1.9, g: 9, giro: 4 + Math.random() * 9, suma: false, suelo: y - 40 }); }
  subir(dt) { this.t += dt; this.suma.subir(this.t); this.mezcla.subir(this.t); this.marcas.subir(this.t); this.fijas.subir(this.t); this.columnas.subir(this.t); this.escudos.subir(this.t); this.cintas.subir(dt); }
}
