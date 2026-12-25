// R5 (directiva 2026-11-30): caballo estilo juego hecho de bloques, a juego con los jinetes de bloque.js.
// Formas simples (tronco, grupa, pecho, cuello, cabeza con hocico), crin y cola en bloques, patas de 2 tramos.
// Animación procedural: paso / galope de 4 tiempos, salto, aturdido y agotado. Mira a +Z, suelo en y=0, lomo a ~1.45.
// O11: pelajes por capa (bayo, tordo, negro, alazán, moteado) con texturas de canvas pixeladas.
import * as THREE from 'three';
import { B, piv, tex, matTex, mesh, caja, fusionar } from './bloque.js';

const hexs = c => '#' + new THREE.Color(c).getHexString();
const mezcla = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();

// Capas de la cuadra (T5): se aplican encima de `d.caballo` del corredor.
export const PELAJES = {
  alazan: { color: 0xa4502a, crin: 0x6a2a10, lucero: true },
  tordo: { color: 0x9a9aa2, crin: 0x45454c, patron: 'tordo', calcetines: false },
  bayo: { color: 0xd0a45c, crin: 0x1a1410, patasNegras: true },
  negro: { color: 0x1e1c1e, crin: 0x0a0a0a, calcetines: true },
  moteado: { color: 0xf0e8dc, crin: 0x3a2a20, patron: 'leopardo' },
};
export function conPelaje(cb, capa) { return PELAJES[capa] ? { ...cb, patron: undefined, lucero: false, calcetines: false, patasNegras: false, crinEstilo: cb.crinEstilo, ...PELAJES[capa] } : cb; }

// Texturas del pelaje (32x32, nearest): manchas con semilla fija para que todos los clientes vean lo mismo.
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function texPelaje(cb, zona) {
  const base = hexs(cb.color), p = cb.patron;
  if (!p || (p === 'appaloosa' && zona !== 'grupa')) return null;
  return tex(`pel|${cb.color}|${p}|${zona}`, 32, 32, (g, w, h) => {
    const r = rnd(cb.color + zona.length * 977);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (p === 'appaloosa') { // manta blanca con lunares sobre la grupa (Slow Dancer)
      g.fillStyle = '#f4ece0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a2414'; for (let i = 0; i < 14; i++) g.fillRect(Math.floor(r() * 30), Math.floor(r() * 30), 3, 3);
    } else if (p === 'leopardo') {
      g.fillStyle = '#3a2a20'; for (let i = 0; i < 22; i++) { const s = 2 + Math.floor(r() * 2); g.fillRect(Math.floor(r() * 31), Math.floor(r() * 31), s, s); }
    } else if (p === 'pio') { // manchas grandes blancas (paint)
      g.fillStyle = '#f4f0e8'; for (let i = 0; i < 3; i++) { const x = r() * 26, y = r() * 22, ww = 8 + r() * 10, hh = 8 + r() * 10; g.fillRect(x, y, ww, hh); g.fillRect(x + 3, y - 3, ww - 6, hh + 6); }
    } else if (p === 'tordo') { // tordo rodado: anillos claros
      g.fillStyle = hexs(mezcla(cb.color, 0xffffff, 0.45)); for (let i = 0; i < 10; i++) { const x = Math.floor(r() * 28), y = Math.floor(r() * 28); g.fillRect(x, y, 4, 4); }
      g.fillStyle = base; for (let i = 0; i < 6; i++) g.fillRect(Math.floor(r() * 30), Math.floor(r() * 30), 2, 2);
    }
  });
}
// Caja de pelaje: textura si el patrón la pide, si no color liso (se fusiona).
function bloquePelaje(p, cb, zona, w, h, d, x, y, z, rx = 0) {
  const t = texPelaje(cb, zona);
  return t ? mesh(caja(w, h, d), matTex(`pel|${cb.color}|${cb.patron}|${zona}`, t), p, x, y, z, rx) : B(p, w, h, d, cb.color, x, y, z, rx);
}

// Medidas
const HOMBRO = 0.86, MUSLO = 0.42, CANA = 0.44;

export function caballoBloque(cb) {
  const h = new THREE.Group(), cuerpo = piv(h, 0, 0, 0), fino = cb.fino ? 0.9 : 1;
  const c = cb.color, oscuro = mezcla(c, 0x000000, 0.35), crin = cb.crin;
  // Tronco, pecho y grupa
  bloquePelaje(cuerpo, cb, 'tronco', 0.7 * fino, 0.6, 1.3, 0, 1.13, 0);
  bloquePelaje(cuerpo, cb, 'pecho', 0.74 * fino, 0.7, 0.5, 0, 1.12, 0.72);
  bloquePelaje(cuerpo, cb, 'grupa', 0.78 * fino, 0.66, 0.62, 0, 1.14, -0.66);
  bloquePelaje(cuerpo, cb, 'grupa', 0.74 * fino, 0.36, 0.36, 0, 1.33, -0.94, 0.75); // P4: grupa redondeada (sin canto cuadrado arriba-atrás)
  B(cuerpo, 0.5 * fino, 0.12, 0.9, oscuro, 0, 0.8, 0); // vientre
  // Silla, manta y estribos
  B(cuerpo, 0.84 * fino, 0.05, 0.74, 0xb02a2a, 0, 1.45, -0.08);
  B(cuerpo, 0.86 * fino, 0.04, 0.7, 0xe8d8b0, 0, 1.425, -0.08);
  B(cuerpo, 0.56, 0.12, 0.6, 0x5a3418, 0, 1.52, -0.1);
  B(cuerpo, 0.5, 0.18, 0.1, 0x5a3418, 0, 1.6, 0.18); // perilla
  B(cuerpo, 0.5, 0.14, 0.08, 0x5a3418, 0, 1.58, -0.38); // borrén
  [-1, 1].forEach(s => { B(cuerpo, 0.03, 0.5, 0.06, 0x3a2412, s * 0.43 * fino, 1.2, -0.05); B(cuerpo, 0.12, 0.04, 0.14, 0xb0b0b8, s * 0.45 * fino, 0.95, -0.05); });
  B(cuerpo, 0.76 * fino, 0.06, 0.08, 0x3a2412, 0, 1.12, 0.3); // cincha
  // Cuello (pivote en la cruz) y cabeza
  const cuello = piv(cuerpo, 0, 1.3, 0.82); cuello.rotation.x = 0.6;
  bloquePelaje(cuello, cb, 'cuello', 0.36 * fino, 0.95, 0.46, 0, 0.36, 0);
  const cabeza = piv(cuello, 0, 0.82, 0.04); cabeza.rotation.x = -0.2;
  bloquePelaje(cabeza, cb, 'cabeza', 0.36 * fino, 0.38, 0.5, 0, 0.04, 0.16);
  B(cabeza, 0.32 * fino, 0.32, 0.26, cb.lucero ? 0xf4f0e8 : oscuro, 0, -0.02, 0.52); // hocico
  B(cabeza, 0.2, 0.06, 0.02, 0x1a1010, 0, 0.02, 0.655); // ollares
  if (cb.lucero) B(cabeza, 0.1, 0.3, 0.02, 0xf4f0e8, 0, 0.1, 0.415);
  [-1, 1].forEach(s => {
    B(cabeza, 0.02, 0.1, 0.1, 0x111111, s * 0.185 * fino, 0.1, 0.18); B(cabeza, 0.025, 0.04, 0.04, 0xffffff, s * 0.186 * fino, 0.13, 0.2);
    B(cabeza, 0.08, 0.2, 0.06, c, s * 0.11, 0.3, -0.02, 0, 0, s * -0.2); B(cabeza, 0.04, 0.12, 0.02, oscuro, s * 0.11, 0.29, 0.015, 0, 0, s * -0.2); // orejas
    B(cabeza, 0.03, 0.05, 0.3, 0x3a2412, s * 0.19 * fino, -0.02, 0.42); // cabezada
  });
  B(cabeza, 0.38 * fino, 0.05, 0.05, 0x3a2412, 0, 0.12, 0.33); // frontalera
  // Crin en bloques a lo largo del cuello + tupé
  const larga = cb.crinEstilo === 'larga', trenzada = cb.crinEstilo === 'trenzada';
  for (let i = 0; i < 5; i++) {
    const y = 0.02 + i * 0.19;
    if (trenzada) B(cuello, 0.13, 0.13, 0.13, crin, 0, y + 0.06, -0.27, 0.6, 0.6);
    else if (larga) B(cuello, 0.12, 0.3, 0.16, crin, 0.2, y - 0.05, -0.18, 0, 0, -0.25);
    else B(cuello, 0.14, 0.2, 0.14, crin, 0, y, -0.27, 0.3);
  }
  if (!trenzada) B(cuello, 0.12, 0.95, 0.1, crin, larga ? 0.08 : 0, 0.38, -0.25);
  B(cabeza, 0.14, 0.12, 0.16, crin, 0, 0.27, 0.12, -0.3); // tupé
  // Cola: 3 tramos encadenados
  const cola = piv(cuerpo, 0, 1.36, -1.04); let seg = cola; const colas = [];
  [[0.13, 0.3, 0.14], [0.18, 0.34, 0.2]].forEach(([g, l, a], i) => { // P4: se ensancha hacia la punta (mechón), no un palo
    B(seg, g, a, l, crin, 0, 0, -l / 2); colas.push(seg);
    seg = piv(seg, 0, 0, -l + 0.02);
  });
  // R2: la punta son 3 mechones en abanico de largos distintos (de lejos ya no es una barra rígida)
  const lp = larga ? 0.52 : 0.42, osc = mezcla(crin, 0x000000, 0.25);
  [[-0.07, 0.3, 1, crin], [0, -0.02, 0.85, osc], [0.07, -0.3, 0.7, crin]].forEach(([x, ry, k, col]) => {
    B(seg, 0.1, 0.18, lp * k, col, x, 0, -lp * k / 2 + 0.02, -0.12 * k, ry * 0.5);
  });
  colas.push(seg);
  // Patas: muslo + caña con casco (calcetines blancos o cañas negras del bayo)
  const caña = cb.calcetines ? 0xf4f0e8 : cb.patasNegras ? 0x1c1814 : c;
  const patas = [[1, 0.68, true], [-1, 0.68, true], [1, -0.66, false], [-1, -0.66, false]].map(([s, z, del]) => {
    const muslo = piv(cuerpo, s * 0.23 * fino, HOMBRO + (del ? 0 : 0.04), z);
    if (del) bloquePelaje(muslo, cb, 'muslo', 0.22 * fino, 0.5, 0.26, 0, -0.17, 0); else bloquePelaje(muslo, cb, 'grupa', 0.26 * fino, 0.52, 0.36, 0, -0.16, -0.02);
    const rodilla = piv(muslo, 0, -MUSLO - (del ? 0 : 0.04), 0);
    B(rodilla, 0.16 * fino, CANA - 0.08, 0.17, caña, 0, -(CANA - 0.08) / 2, 0);
    B(rodilla, 0.2 * fino, 0.1, 0.22, 0x2a2420, 0, -CANA + 0.05, 0.01);
    return { muslo, rodilla, del };
  });
  // Puntos de la boca para las riendas
  const bocas = [-1, 1].map(s => { const o = new THREE.Object3D(); o.position.set(s * 0.17, -0.06, 0.5); cabeza.add(o); return o; });
  fusionar(h); h.traverse(o => { if (o.isMesh) o.castShadow = true; });
  h.userData.bocas = bocas; h.userData.legs = patas.map(p => p.muslo);
  h.userData.bl = { cuerpo, cuello, cabeza, cola: colas, patas, c: 0, A: 0, K: 0, f: 1, fase: [0, 0.5, 0.25, 0.75], t: 0, aire: 0, stun: 0, baja: 0 };
  return h;
}

// Fases por pata [delD, delI, trasD, trasI] (fracción del ciclo) y amplitudes por aire.
const PASO = { fase: [0, 0.5, 0.75, 0.25], A: 0.32, K: 0.55 }, GALOPE = { fase: [0.42, 0.52, 0, 0.1], A: 0.92, K: 1.35 };
export function animarCaballoBloque(h, rel, dt, est) {
  const S = h.userData.bl, k = Math.min(1, dt * 6), TAU = Math.PI * 2;
  const quieto = rel < 0.04, gal = rel >= 0.5, G = gal ? GALOPE : PASO;
  S.A += ((quieto ? 0 : G.A) - S.A) * k; S.K += ((quieto ? 0 : G.K) - S.K) * k;
  for (let i = 0; i < 4; i++) { let d = G.fase[i] - S.fase[i]; d -= Math.round(d); S.fase[i] += d * k; }
  const f = quieto ? 0 : gal ? (1.7 + rel * 0.7) * (est?.agotado ? 0.8 : 1) : 0.8 + rel * 2.2;
  S.c = (S.c + dt * f) % 1; S.t += dt;
  S.aire += ((est?.aire ? 1 : 0) - S.aire) * Math.min(1, dt * 10);
  S.stun += ((est?.stun ? 1 : 0) - S.stun) * Math.min(1, dt * 8);
  S.baja += ((est?.agotado ? 1 : 0) - S.baja) * Math.min(1, dt * 3);
  const a = S.aire;
  S.patas.forEach((p, i) => {
    const w = TAU * (S.c + S.fase[i]), sw = Math.sin(w), flex = Math.max(0, -Math.cos(w));
    let mus = S.A * sw, rod = S.K * flex * (p.del ? 1 : -0.8);
    // En el aire: manos recogidas, pies estirados atrás
    mus = mus * (1 - a) + (p.del ? -1.0 : 0.75) * a; rod = rod * (1 - a) + (p.del ? 1.8 : -0.25) * a;
    p.muslo.rotation.x = mus; p.rodilla.rotation.x = rod;
  });
  const w = TAU * S.c, galK = gal ? 1 : 0.4;
  const cuerpo = S.cuerpo;
  if (S.enAire && !est?.aire) S.sq = 1; S.enAire = !!est?.aire; S.sq = Math.max(0, (S.sq || 0) - dt * 3.4); // al caer flexiona y rebota
  const vigor = galK * (S.A / 0.92) * (0.55 + 0.45 * Math.min(1.3, rel)), plancha = Math.sin(Math.PI * (S.sq || 0)) * 0.42;
  cuerpo.position.y = (0.5 - 0.5 * Math.cos(w * 1 + 0.9)) * 0.24 * vigor - plancha + Math.sin(S.t * 1.6) * 0.01; // un bote por zancada: el caballo sube y baja de verdad
  cuerpo.rotation.x = Math.sin(w + 0.6) * 0.115 * vigor - a * 0.16 + plancha * 0.25;
  cuerpo.rotation.z = Math.sin(S.t * 30) * 0.05 * S.stun;
  S.cuello.rotation.x = 0.6 + Math.sin(w - 0.8) * 0.24 * vigor + S.baja * 0.55 - a * 0.25 - rel * 0.12;
  S.cuello.rotation.y = Math.sin(S.t * 22) * 0.25 * S.stun;
  S.cabeza.rotation.x = -0.2 + S.baja * 0.3 + Math.sin(S.t * 0.7) * 0.04 * (quieto ? 1 : 0);
  // Cola: cae en reposo, se levanta con la velocidad y ondea con inercia
  const levanta = Math.min(1, rel * 1.4);
  S.cola.forEach((sg, i) => {
    // R2: curva creciente hacia la punta (látigo) con onda desfasada por tramo; nunca tres tramos alineados
    sg.rotation.x = i === 0 ? -1.15 + levanta * 0.8 + Math.sin(w) * 0.22 * levanta : -0.22 * i - 0.08 + Math.sin(w - i * 1.1) * 0.4 * levanta;
    sg.rotation.y = Math.sin(S.t * (quieto ? 1.3 : 5) - i * 0.9) * (quieto ? 0.18 : 0.16) * (1 + i * 0.4);
  });
}
