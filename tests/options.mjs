import { leerOpciones, guardarOpciones, DEFECTO } from '../src/options.js';
const fail = m => { console.error('FALLO options:', m); process.exit(1); };
const mem = o => ({ getItem: () => o, setItem(k, v) { o = v; this.v = v; }, get v2() { return o; } });
if (JSON.stringify(leerOpciones(undefined)) !== JSON.stringify(DEFECTO)) fail('sin storage');
if (JSON.stringify(leerOpciones(mem('{corrupto'))) !== JSON.stringify(DEFECTO)) fail('corrupto');
if (JSON.stringify(leerOpciones(mem(null))) !== JSON.stringify(DEFECTO)) fail('null');
const s = mem(null); guardarOpciones({ ...DEFECTO, volumen: 0.2, calidad: 'baja', hudGrande: true }, s);
const o = leerOpciones({ getItem: () => s.v }); if (o.volumen !== 0.2 || o.calidad !== 'baja' || !o.hudGrande) fail('ida y vuelta');
if (leerOpciones(mem('{"volumen":9}')).volumen !== 1) fail('clamp');
if (DEFECTO.calidad !== 'auto') fail('defecto de calidad no es auto');
if (leerOpciones(mem('{"calidad":"raro"}')).calidad !== 'auto') fail('valor de calidad desconocido');
if (leerOpciones(mem('{"calidad":"alta"}')).calidad !== 'alta') fail('alta guardada se pierde');
console.log('OK: opciones');
{ // S9: opciones de accesibilidad
  const o = leerOpciones({ getItem: () => JSON.stringify({ daltonico: 1, hudEscala: 9 }) }); if (o.daltonico !== true || o.hudEscala !== 1.4) fail('accesibilidad clamp');
  const d = leerOpciones({ getItem: () => JSON.stringify({}) }); if (d.daltonico !== false || d.hudEscala !== 1) fail('accesibilidad defecto');
}
console.log('OK: opciones de accesibilidad');
