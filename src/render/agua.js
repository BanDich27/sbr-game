// AGUA: superficie de dibujo animado (bandas claras que se mueven, destellos y orilla), con niebla. Compartida por ríos, mar y pozos.
import * as THREE from 'three';
const mats = [];
export function materialAgua(color = 0x2a8fd8, { claro = 0x7fd6f0, escala = 1, flujo = 1, hielo = false } = {}) {
  const m = new THREE.ShaderMaterial({ fog: true, side: THREE.DoubleSide, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uA: { value: new THREE.Color(color) }, uB: { value: new THREE.Color(claro) }, uE: { value: escala }, uF: { value: flujo }, uH: { value: hielo ? 1 : 0 } }]),
    vertexShader: `varying vec3 vW; 
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying vec3 vW; uniform float uT, uE, uF, uH; uniform vec3 uA, uB;
      #include <fog_pars_fragment>
      vec2 g(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float vor(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 8.0, e = 8.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 b = vec2(float(x), float(y)), o = g(i + b); o = 0.5 + 0.42 * sin(uT * 0.9 * (1.0 - uH) + 6.283 * o); float q = length(b + o - f); if (q < d) { e = d; d = q; } else if (q < e) e = q; } return e - d; }
      void main(){ vec2 p = vW.xz * 0.16 * uE + vec2(uT * 0.10 * uF, uT * 0.05 * uF) * (1.0 - uH);
        float v = vor(p * 1.5), v2 = vor(p * 3.7 + 7.0), lin = max(1.0 - smoothstep(0.015, 0.075, v), 0.45 * (1.0 - smoothstep(0.01, 0.09, v2))), gr = 0.5 + 0.5 * sin(vW.x * 0.05 + vW.z * 0.037 + uT * 0.3);
        vec3 c = mix(uA, uB, 0.16 + 0.2 * gr); c = mix(c, mix(uB, vec3(1.0), 0.55), lin * mix(0.62, 0.35, uH)); 
        float br = step(0.985, g(floor(vW.xz * 1.3) + floor(uT * 2.0 * (1.0 - uH))).x); c += br * 0.35;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  mats.push(m); return m;
}
export function moverAgua(t) { for (const m of mats) m.uniforms.uT.value = t; }
