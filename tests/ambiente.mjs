// BB7: ambiente sonoro por etapa (puro) y robustez sin AudioContext
import { ambientePorEtapa, CAPAS, Ambiente } from '../src/audio/ambiente.js'; import { STAGES } from '../src/data/stages.js';
const fail = m => { console.error('FALLO ambiente:', m); process.exit(1); };
for (const st of STAGES) { const { capas } = ambientePorEtapa(st); if (capas.length < 1 || capas.length > 3 || capas.some(n => !CAPAS[n])) fail('capas de la etapa ' + st.id + ': ' + capas); }
if (!ambientePorEtapa(STAGES[0]).capas.includes('olas')) fail('E1 con olas'); if (!ambientePorEtapa(STAGES.find(s => s.decor === 'pantano')).capas.includes('ranas')) fail('pantano con ranas'); if (!ambientePorEtapa(STAGES.find(s => s.decor === 'ciudad')).capas.includes('campana')) fail('ciudad con campana');
for (const n in CAPAS) if (!(CAPAS[n].vol <= 0.15)) fail('volumen de ' + n);
const a = new Ambiente({ ctx: null }, STAGES[0]); a.update(0.016, 10, true); a.parar(); // sin AudioContext no rompe
console.log('OK: ambiente sonoro por bioma');
