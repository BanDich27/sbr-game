// DD9: paleta accesible (pura)
import { PALETA_ROLES, contraste, aplicarPaletaRoles } from '../src/ui/accesible.js'; import { ROLES } from '../src/data/stands.js';
const fail = m => { console.error('FALLO accesible:', m); process.exit(1); };
if (Math.abs(contraste('#000000', '#ffffff') - 21) > 0.01) fail('blanco/negro = 21:1'); const cs = Object.entries(PALETA_ROLES);
for (const [k, c] of cs) if (contraste(c, '#101010') < 3) fail('contraste ' + k + ' sobre fondo oscuro < 3:1: ' + contraste(c, '#101010').toFixed(2));
for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) if (cs[i][1] === cs[j][1]) fail('colores repetidos');
const iconos = new Set(Object.values(ROLES).map(r => r.icono)); if (iconos.size !== Object.keys(ROLES).length) fail('cada rol tiene un icono distinto (forma además de color)');
const antes = ROLES.melee.color; aplicarPaletaRoles(ROLES, true); if (ROLES.melee.color !== PALETA_ROLES.melee) fail('aplica la paleta'); aplicarPaletaRoles(ROLES, false); if (ROLES.melee.color !== antes) fail('restaura los originales');
console.log('OK: paleta accesible de roles');
