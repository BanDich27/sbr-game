// DD1: Reto del día (puro)
import { retoDelDia, actualizarReto, PREMIO_RETO } from '../src/desafio.js';
const fail = m => { console.error('FALLO reto:', m); process.exit(1); };
const ids = ['johnny', 'gyro', 'diego', 'hot_pants', 'valentine', 'mountain_tim', 'sandman', 'wekapipo', 'magent', 'pocoloco', 'norisuke'];
const a = retoDelDia(20261201, ids), b = retoDelDia(20261201, ids), c = retoDelDia(20261202, ids), d = retoDelDia(20270105, ids);
if (JSON.stringify(a) !== JSON.stringify(b)) fail('misma fecha = mismo reto'); if (a.etapa === c.etapa && a.semilla === c.semilla) fail('fechas distintas cambian'); if (new Set([a.etapa, c.etapa, d.etapa]).size < 2) fail('variedad de etapas');
if (a.rivales.length !== 5 || new Set(a.rivales).size !== 5) fail('5 rivales'); const j = retoDelDia(20261201, ids, a.rivales[0]); if (j.rivales.includes(a.rivales[0]) || j.rivales.length !== 5) fail('sin el jugador');
let r = actualizarReto(null, 20261201, 90, 'plata'); if (r.premio.dolares !== PREMIO_RETO.plata.dolares || !r.nuevaMedalla || r.retoDia.racha !== 1) fail('primera plata');
r = actualizarReto(r.retoDia, 20261201, 95, 'plata'); if (r.premio.dolares !== 0 || r.retoDia.mejor !== 90) fail('misma medalla no repite premio y conserva la mejor marca');
r = actualizarReto(r.retoDia, 20261201, 80, 'oro'); if (r.premio.dolares !== PREMIO_RETO.oro.dolares || r.retoDia.medalla !== 'oro') fail('mejorar a oro paga'); if (r.retoDia.racha !== 1) fail('racha no sube dos veces el mismo día');
r = actualizarReto(r.retoDia, 20261202, 100, null); if (r.retoDia.racha !== 2 || r.premio.dolares !== 0 || r.retoDia.medalla !== null) fail('día siguiente: racha 2, medalla reiniciada');
r = actualizarReto(r.retoDia, 20261205, 100, 'bronce'); if (r.retoDia.racha !== 1) fail('se rompe la racha si falta un día');
console.log('OK: reto del día');
// QA: retoDia del perfil sobrevive a leerPerfil y se sanea (corrupto → null)
{ const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
  const { leerPerfil } = await import('../src/perfil.js');
  mem.sbrPerfil = JSON.stringify({ v: 1, retoDia: { fecha: 20261201, mejor: 80, medalla: 'oro', racha: 3, ultima: 20261201 } });
  const ok = leerPerfil().retoDia; if (!ok || ok.mejor !== 80 || ok.medalla !== 'oro' || ok.racha !== 3) fail('retoDia no se lee del perfil');
  mem.sbrPerfil = JSON.stringify({ v: 1, retoDia: 'basura' }); if (leerPerfil().retoDia !== null) fail('retoDia corrupto (texto) debe ser null');
  mem.sbrPerfil = JSON.stringify({ v: 1, retoDia: { fecha: 1, mejor: 'x', medalla: 'diamante', racha: -4 } }); const c = leerPerfil().retoDia; if (c.mejor !== 0 || c.medalla !== null || c.racha !== 0) fail('retoDia saneado');
}
console.log('OK: perfil.retoDia');
