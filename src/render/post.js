// ACABADO: resplandor, luz del sol entre las nubes, oclusión en los rincones, etalonado por etapa, viñeta y ondas de choque sobre la imagen.
// Un solo archivo y sin EffectComposer: escena → (oclusión a media) → brillos a 1/4 y 1/8 → mezcla final. Si algo falla o la calidad baja, se dibuja directo.
import * as THREE from 'three';
// Etalonado: sombras y luces (tinte), saturación, contraste, resplandor
export const LOOK = {
  playa: { som: [0.98, 1.0, 1.05], luz: [1.04, 1.01, 0.95], sat: 1.02, con: 1.05, res: 0.42 }, desierto: { som: [1.02, 0.97, 1.05], luz: [1.07, 1.0, 0.9], sat: 1.02, con: 1.09, res: 0.55 },
  montana: { som: [0.95, 1.0, 1.06], luz: [1.02, 1.01, 0.98], sat: 1.02, con: 1.07, res: 0.45 }, llanura: { som: [0.98, 0.99, 1.05], luz: [1.07, 1.0, 0.95], sat: 0.94, con: 1.07, res: 0.45 },
  pantano: { som: [0.92, 1.03, 1.0], luz: [1.03, 1.04, 0.9], sat: 1.0, con: 1.09, res: 0.6 }, invierno: { som: [0.94, 0.99, 1.08], luz: [1.03, 1.0, 1.0], sat: 1.06, con: 1.06, res: 0.55 }, ciudad: { som: [0.98, 0.95, 1.1], luz: [1.09, 1.0, 0.9], sat: 1.05, con: 1.09, res: 0.65 },
};
const VS = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const F_BRILLO = `varying vec2 vU; uniform sampler2D tA; uniform vec2 uP; void main(){ vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, mod(float(i), 2.0) < 0.5 ? -1.0 : 1.0) * uP; c += min(texture2D(tA, vU + o).rgb, vec3(4.0)); } c *= 0.25; float l = max(c.r, max(c.g, c.b)), k = max(0.0, l - 0.92); gl_FragColor = vec4(c * k / max(l, 0.001) * 1.4, 1.0); }`;
const F_BLUR = `varying vec2 vU; uniform sampler2D tA; uniform vec2 uP; void main(){ vec3 c = texture2D(tA, vU).rgb * 0.227; c += (texture2D(tA, vU + uP * 1.385).rgb + texture2D(tA, vU - uP * 1.385).rgb) * 0.316; c += (texture2D(tA, vU + uP * 3.231).rgb + texture2D(tA, vU - uP * 3.231).rgb) * 0.0703; gl_FragColor = vec4(c, 1.0); }`;
const F_AO = `varying vec2 vU; uniform sampler2D tZ; uniform vec2 uP; uniform float uN, uF, uTan, uAsp;
float z(vec2 u){ float d = texture2D(tZ, u).r; return uN * uF / (uF - d * (uF - uN)); }
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ float zc = z(vU); if (zc > 130.0) { gl_FragColor = vec4(1.0); return; } vec3 pc = vec3((vU * 2.0 - 1.0) * vec2(uTan * uAsp, uTan) * zc, zc); vec3 dx = dFdx(pc), dy = dFdy(pc); vec3 n = normalize(cross(dx, dy)); if (n.z > 0.0) n = -n;
  float R = 1.1, r = clamp(R / (zc * uTan) * 0.5, 0.004, 0.09), a0 = h(gl_FragCoord.xy) * 6.283, o = 0.0; for (int i = 0; i < 10; i++) { float a = a0 + float(i) * 2.4, d = (float(i) + 0.5) / 10.0; vec2 u = vU + vec2(cos(a) / uAsp, sin(a)) * r * d; float zs = z(u); vec3 q = vec3((u * 2.0 - 1.0) * vec2(uTan * uAsp, uTan) * zs, zs) - pc; float l = length(q); o += max(0.0, dot(q / max(l, 0.001), n) - 0.12) * smoothstep(R * 2.2, R * 0.4, l); }
  float ao = clamp(1.0 - o / 10.0 * 2.1, 0.0, 1.0); gl_FragColor = vec4(vec3(mix(ao, 1.0, smoothstep(60.0, 130.0, zc))), 1.0); }`;
const F_FIN = `varying vec2 vU; uniform sampler2D tA, tB, tC, tO; uniform vec3 uSom, uLuz, uSolC, uTin; uniform vec2 uSol, uPO; uniform float uSat, uCon, uRes, uAO, uRayo, uVin, uVel, uAsp, uImp, uTinK, uT; uniform vec4 uOnda[3];
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec2 u = vU; float ca = 0.0; for (int i = 0; i < 3; i++) { vec4 w = uOnda[i]; if (w.w > 0.0) { vec2 d = (vU - w.xy) * vec2(uAsp, 1.0); float r = length(d), k = 1.0 - w.w, R = w.z * (1.0 - w.w * w.w), b = smoothstep(0.13, 0.0, abs(r - R)) * w.w; u -= d / max(r, 0.001) / vec2(uAsp, 1.0) * b * 0.035; ca += b * 0.004; } }
  vec2 dc = vU - 0.5; float rr = dot(dc, dc); vec3 c;
  if (uVel > 0.01) { c = vec3(0.0); float t = 0.0; for (int i = 0; i < 6; i++) { float s = float(i) / 6.0 * uVel * 0.11 * smoothstep(0.05, 0.4, rr); float w = 1.0 - float(i) * 0.12; c += texture2D(tA, u - dc * s).rgb * w; t += w; } c /= t; } else c = texture2D(tA, u).rgb;
  ca += uVel * 0.0016 * rr * 4.0; if (ca > 0.0002) { vec2 q = normalize(dc + 0.0001) * ca; c.r = mix(c.r, texture2D(tA, u + q).r, 0.85); c.b = mix(c.b, texture2D(tA, u - q).b, 0.85); }
  if (uAO > 0.0) { float o = (texture2D(tO, u + uPO).r + texture2D(tO, u - uPO).r + texture2D(tO, u + vec2(uPO.x, -uPO.y)).r + texture2D(tO, u + vec2(-uPO.x, uPO.y)).r) * 0.25; c *= mix(vec3(1.0), mix(vec3(0.34, 0.32, 0.48), vec3(1.0), o), uAO); }
  vec3 br = texture2D(tB, u).rgb * 0.55 + texture2D(tC, u).rgb * 0.8;
  if (uRayo > 0.0) { vec3 g = vec3(0.0); vec2 p = vU, s = (uSol - vU) / 10.0 * 0.85; float w = 1.0; for (int i = 0; i < 10; i++) { p += s; g += texture2D(tC, p).rgb * w; w *= 0.88; } br += g * 0.1 * uRayo * uSolC; }
  c += br * uRes; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, uSat); c *= mix(uSom, uLuz, smoothstep(0.05, 0.75, l));
  c = c / (1.0 + max(vec3(0.0), c - 0.82) * 0.75); c = max(c, 0.0); c = pow(c, vec3(1.0 / 2.2)); c = mix(vec3(0.5), c, uCon) + 0.006; c *= 1.0 - uVin * smoothstep(0.14, 0.62, rr);
  if (uTinK > 0.0) c = mix(c, mix(c, uTin, smoothstep(0.1, 0.55, rr)), uTinK);
  if (uImp > 0.0) { float m = dot(c, vec3(0.3, 0.59, 0.11)); vec3 q = m > 0.7 ? vec3(1.0) : m > 0.42 ? mix(uTin, vec3(1.0), 0.15) : m > 0.24 ? uTin * 0.45 : vec3(0.05, 0.02, 0.09); c = mix(c, q, uImp * 0.85); }
  c += (h(vU * 731.0 + uT) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }`;
export class Acabado {
  constructor(renderer, decor, solDir, solColor) {
    this.r = renderer; this.on = true; this.L = LOOK[decor] || LOOK.llanura; this.dir = solDir; this.t = 0; this.nivel = 0; this.ondas = [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)); this.vel = 0; this.imp = 0; this.tinK = 0; this.v = new THREE.Vector3(); this.f = new THREE.Vector3(); this.oi = 0;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.esc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q);
    const m = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }), V2 = () => ({ value: new THREE.Vector2() }), L = this.L, v3 = a => ({ value: new THREE.Vector3(...a) });
    this.mb = m(F_BRILLO, { tA: { value: null }, uP: V2() }); this.ml = m(F_BLUR, { tA: { value: null }, uP: V2() }); this.mo = m(F_AO, { tZ: { value: null }, uP: V2(), uN: { value: 0.1 }, uF: { value: 1000 }, uTan: { value: 1 }, uAsp: { value: 1 } });
    this.mf = m(F_FIN, { tA: { value: null }, tB: { value: null }, tC: { value: null }, tO: { value: null }, uSom: v3(L.som), uLuz: v3(L.luz), uSolC: { value: new THREE.Color(solColor) }, uTin: v3([1, 0.8, 0.2]), uSol: V2(), uPO: V2(), uSat: { value: L.sat }, uCon: { value: L.con }, uRes: { value: L.res }, uAO: { value: 0 }, uRayo: { value: 0 }, uVin: { value: 0.3 }, uVel: { value: 0 }, uAsp: { value: 1 }, uImp: { value: 0 }, uTinK: { value: 0 }, uT: { value: 0 }, uOnda: { value: this.ondas } });
  }
  // nivel 0 = apagado, 1 = móvil (resplandor y etalonado), 2 = completo (oclusión y rayos de sol)
  calidad(nivel) { if (nivel === this.nivel) return; this.nivel = nivel; this.soltar(); }
  soltar() { for (const k of ['ra', 'r4', 'r4b', 'r8', 'r8b', 'ro']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } this.w = 0; }
  medir(w, h) {
    if (this.w === w && this.h === h) return; this.soltar(); this.w = w; this.h = h; const o = { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }, R = (d, x = {}) => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d)), { ...o, ...x });
    const ex = this.r.extensions; if (ex?.has && !ex.has('EXT_color_buffer_float') && !ex.has('EXT_color_buffer_half_float')) o.type = THREE.UnsignedByteType; this.probado = false;
    this.ra = R(1, { depthBuffer: true, samples: 4 }); if (this.nivel > 1) { this.ra.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); this.ro = R(2, { type: THREE.UnsignedByteType }); } this.r4 = R(4); this.r4b = R(4); this.r8 = R(8); this.r8b = R(8);
  }
  // Onda de choque en pantalla desde un punto del mundo
  onda(x, y, z, camara, radio = 0.6) { const p = this.v.set(x, y, z).project(camara); if (p.z > 1) return; this.ondas[this.oi++ % 3].set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, radio, 1); }
  impacto(color, k = 1) { if (this.t < (this.tImp || 0)) return; this.tImp = this.t + 4; this.imp = k; // como mucho una viñeta de impacto cada 4 s
    this.mf.uniforms.uTin.value.set(...new THREE.Color(color).convertLinearToSRGB().toArray()); }
  tinte(color, k) { this.tinObj = k; if (k > 0) this.mf.uniforms.uTin.value.set(...new THREE.Color(color).convertLinearToSRGB().toArray()); }
  pasa(mat, destino) { this.q.material = mat; this.r.setRenderTarget(destino); this.r.render(this.esc, this.cam); }
  update(dt, vel) { this.t += dt; this.vel += (vel - this.vel) * Math.min(1, dt * 6); for (const w of this.ondas) if (w.w > 0) w.w = Math.max(0, w.w - dt * 2.1); this.imp = this.imp > 0.02 ? Math.max(0, this.imp - dt * 9) : 0; this.tinK += ((this.tinObj || 0) - this.tinK) * Math.min(1, dt * 5); }
  render(scene, camara) {
    const r = this.r; if (!this.nivel || this.roto) { r.render(scene, camara); return; }
    try {
      const s = r.getDrawingBufferSize(this.tam ||= new THREE.Vector2()); this.medir(s.x, s.y); const U = this.mf.uniforms, a = camara.aspect;
      r.setRenderTarget(this.ra); if (!this.probado) { this.probado = true; const gl = r.getContext(); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('este dispositivo no admite el acabado'); } // en móviles raros: mejor sin acabado que en negro
      r.render(scene, camara); const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
      if (this.ro) { const o = this.mo.uniforms; o.tZ.value = this.ra.depthTexture; o.uN.value = camara.near; o.uF.value = camara.far; o.uTan.value = Math.tan(camara.fov * Math.PI / 360); o.uAsp.value = a; this.pasa(this.mo, this.ro); U.tO.value = this.ro.texture; U.uPO.value.set(1 / this.ro.width, 1 / this.ro.height); }
      U.uAO.value = this.ro ? 0.62 : 0;
      this.mb.uniforms.tA.value = this.ra.texture; this.mb.uniforms.uP.value.set(1 / s.x, 1 / s.y); this.pasa(this.mb, this.r4); this.borron(this.r4, this.r4b); this.ml.uniforms.tA.value = this.r4.texture; this.ml.uniforms.uP.value.set(1 / this.r4.width, 0); this.pasa(this.ml, this.r8); this.borron(this.r8, this.r8b); this.borron(this.r8, this.r8b, 1.8);
      camara.getWorldDirection(this.f); const cara = this.dir ? this.f.dot(this.dir) : 0; U.uRayo.value = this.nivel > 1 && cara > 0.15 ? Math.min(1, (cara - 0.15) * 1.8) : 0; if (U.uRayo.value) { this.v.copy(this.dir).multiplyScalar(500).add(camara.position).project(camara); U.uSol.value.set(this.v.x * 0.5 + 0.5, this.v.y * 0.5 + 0.5); }
      U.tA.value = this.ra.texture; U.tB.value = this.r4.texture; U.tC.value = this.r8.texture; U.uVel.value = this.vel; U.uAsp.value = a; U.uImp.value = this.imp > 0.3 ? 1 : this.imp * 2; U.uTinK.value = this.tinK; U.uT.value = this.t % 7; this.pasa(this.mf, null); r.shadowMap.autoUpdate = sm;
    } catch (e) { this.roto = true; r.setRenderTarget(null); console.warn('Acabado desactivado:', e?.message); r.render(scene, camara); }
  }
  borron(a, b, k = 1) { const u = this.ml.uniforms; u.tA.value = a.texture; u.uP.value.set(k / a.width, 0); this.pasa(this.ml, b); u.tA.value = b.texture; u.uP.value.set(0, k / a.height); this.pasa(this.ml, a); }
}
