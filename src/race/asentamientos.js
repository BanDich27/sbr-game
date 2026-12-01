// MC5: asentamientos (puro). Uno por banda (barranco, río, sierra, manzanas) junto a un hueco: casas y detalles sólidos en suelo llano,
// a 25-70 u del hueco, en la orilla de llegada. Los datos los consume el render (MC5o) y los obstáculos (piezas sólidas).
import { coordBanda } from './bandas.js';
import { terrenoEn } from './terrain.js';
const CASA = { playa: 'cabana_pescador', desierto: 'rancho', montana: 'cabana', llanura: 'granero', pantano: 'palafito', invierno: 'cabana', ciudad: 'casa' };
const llano = (R, x, z) => { if (R.muro(x, z)) return false; const h = R.altura(x, z); return [[8, 0], [-8, 0], [0, 8], [0, -8]].every(([dx, dz]) => !R.muro(x + dx, z + dz) && Math.abs(R.altura(x + dx, z + dz) - h) < 1.0) && h > -8; };
export function asentamientos(stage, track) {
  const R = track.relieve, out = [], p0 = track.pts[0]; if (!R) return out;
  const casa = CASA[stage.decor] || 'casa';
  for (const b of track.bandas || []) {
    if (b.tipo === 'bosque' || !b.huecos.length) continue;
    const esp = (b.fondo || b.ancho || 20) / 2, hs = [...b.huecos].sort((a, c) => Math.abs(c.u) - Math.abs(a.u)); // se prueba primero el hueco del rodeo
    let hecho = false;
    for (const h of hs) { if (hecho) break;
      for (const [dv, du] of [...[[40, 30], [40, -30], [55, 40], [55, -40], [30, 25], [30, -25], [65, 0]], ...[30, 40, 50, 60].flatMap(v => [0, 20, -20, 45, -45].map(u => [v, u])), ...[30, 40, 50, 60].flatMap(v => [0, 20, -20, 45, -45].map(u => [-v, u]))]) { // v = distancia a la banda: positivo = orilla de llegada, negativo = de salida
        const sg = dv < 0 ? -1 : 1, dd = Math.abs(dv), x = b.cx + b.dx * (h.u + du) - sg * b.nx * (esp + dd), z = b.cz + b.dz * (h.u + du) - sg * b.nz * (esp + dd);
        if (Math.hypot(x - p0.x, z - p0.z) < 60 || !llano(R, x, z) || terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua') continue;
        const ax = b.dx, az = b.dz, at = (a, s) => ({ x: x + ax * a - sg * b.nx * s, z: z + az * a - sg * b.nz * s });
        const piezas = [{ tipo: casa, ...at(0, 0), r: 5.5 }, { tipo: casa, ...at(11, 3), r: 4.5 }, { tipo: 'carro', ...at(-8, -6), r: 1.6 }, { tipo: 'barril', ...at(-9, 4), r: 0.8 }, { tipo: 'barril', ...at(-10, 5.5), r: 0.8 }, { tipo: 'corral', ...at(-3, 15), r: 5.5 }]; // MC5o: corral/huerto vallado detrás de la casa
        if (piezas.some(q => R.muro(q.x, q.z))) continue;
        out.push({ x, z, banda: b, hueco: h, distHueco: Math.hypot(x - (b.cx + b.dx * h.u - sg * b.nx * esp), z - (b.cz + b.dz * h.u - sg * b.nz * esp)), piezas }); hecho = true; break;
      }
    }
  }
  if (stage.decor === 'ciudad') { // MC11b: afueras de Nueva York: casas con corral antes de la primera fila de manzanas, mirando a la ciudad
    const b0 = (track.bandas || []).filter(b => b.tipo === 'manzanas' && b.huecos.length).sort((a, c) => a.cz - c.cz)[0];
    if (b0) for (const [x, z] of [[-120, 135], [125, 150], [-60, 170], [70, 120]]) {
      if (Math.hypot(x - p0.x, z - p0.z) < 80 || !llano(R, x, z) || terrenoEn(stage, track.rios || [], x, z, 999).tipo === 'agua') continue;
      const h = [...b0.huecos].sort((a, c) => Math.abs(a.u - x) - Math.abs(c.u - x))[0], at = (a, s) => ({ x: x + b0.dx * a - b0.nx * s, z: z + b0.dz * a - b0.nz * s });
      const piezas = [{ tipo: casa, ...at(0, 0), r: 5.5 }, { tipo: casa, ...at(11, 3), r: 4.5 }, { tipo: 'barril', ...at(-9, 4), r: 0.8 }, { tipo: 'corral', ...at(-3, 15), r: 5.5 }];
      if (piezas.some(q => R.muro(q.x, q.z)) || out.some(o => Math.hypot(o.x - x, o.z - z) < 60)) continue;
      out.push({ x, z, banda: b0, hueco: h, distHueco: 999, afueras: true, piezas });
    }
  }
  return out;
}
