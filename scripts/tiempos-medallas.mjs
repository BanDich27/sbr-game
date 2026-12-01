// CC7: calcula los tiempos de medalla por etapa = tiempo medio de la IA (11 corredores, Normal, 3 semillas) × 1.10 / 1.0 / 0.93. Uso: node scripts/tiempos-medallas.mjs > src/data/medallasTiempo.js
import { STAGES } from '../src/data/stages.js'; import { RACERS } from '../src/data/racers.js'; import { Track } from '../src/race/track.js'; import { Racer } from '../src/race/racer.js'; import { Race } from '../src/race/race.js'; import { initAi, aiInput } from '../src/race/ai.js';
const NO = { acel: 0, giro: 0, sprint: false }, out = {};
for (const st0 of STAGES) { const tt = []; for (const sem of [11, 22, 33]) { let seed = sem * 977; Math.random = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const st = { ...st0, relieveFisico: true }, tr = new Track(st), rs = RACERS.map(d => new Racer(d)); rs.forEach(r => initAi(r, { dificultad: 'normal', etapa: st.id - 1 })); const race = new Race(tr, rs);
    for (let i = 0; i < 60 * 400 && rs.some(r => !r.finished); i++) { race.update(1 / 60, rs.map(r => race.state === 'cuenta' ? NO : aiInput(r, race, rs[0]))); if (race.state === 'resultados') race.state = 'carrera'; }
    const f = rs.filter(r => r.finished).map(r => r.time); tt.push(f.reduce((a, b) => a + b, 0) / f.length); }
  const m = tt.reduce((a, b) => a + b, 0) / tt.length; out[st0.id] = { bronce: Math.round(m * 1.1), plata: Math.round(m), oro: Math.round(m * 0.93) }; }
console.log('// CC7: tiempos de medalla por etapa (s) = media de la IA en Normal × 1.10 / 1.0 / 0.93. Generado por scripts/tiempos-medallas.mjs.\nexport const MEDALLAS_TIEMPO = ' + JSON.stringify(out, null, 1).replace(/\n\s+/g, ' ').replace(/ }/g, ' }') + ';\n' + `// → 'oro' | 'plata' | 'bronce' | null. \`factor\` escala los tiempos (Carrera rápida: largo del tramo / largo de la etapa).
export function medallaDeTiempo(etapa, t, factor = 1) { const m = MEDALLAS_TIEMPO[etapa]; if (!m || !(t > 0)) return null; return t <= m.oro * factor ? 'oro' : t <= m.plata * factor ? 'plata' : t <= m.bronce * factor ? 'bronce' : null; }
export const ESTRELLAS = { oro: '★★★', plata: '★★☆', bronce: '★☆☆' };
`);
