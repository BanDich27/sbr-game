import { siguienteConsejo, textoConsejo } from '../src/tutorial.js';
const fail = m => { console.error('FALLO tutorial:', m); process.exit(1); };
const base = { tiempo: 0, obstaculoBajo: false, rivalEnCono: false, standListo: false, usoE: false, rivalCerca: false, pozoCerca: false, stamina: 1 };
if (siguienteConsejo(base, []) !== null) fail('consejo sin causa');
if (siguienteConsejo({ ...base, tiempo: 2 }, []) !== 'sprint') fail('sprint');
if (siguienteConsejo({ ...base, tiempo: 2 }, ['sprint']) !== null) fail('repite sprint');
if (siguienteConsejo({ ...base, obstaculoBajo: true }, []) !== 'salto') fail('salto');
if (siguienteConsejo({ ...base, rivalEnCono: true, standListo: true }, []) !== 'stand') fail('stand');
if (siguienteConsejo({ ...base, rivalEnCono: true }, []) !== null) fail('stand sin listo');
if (siguienteConsejo({ ...base, pozoCerca: true, stamina: 0.2 }, []) !== 'pozo') fail('pozo');
if (siguienteConsejo({ ...base, pozoCerca: true, stamina: 0.9 }, []) !== null) fail('pozo con resistencia');
for (const rol of ['melee', 'defensivo', 'apoyo', 'control']) if (/disparar|apuntar/.test(textoConsejo('stand', rol, false))) fail('consejo de E con disparo para rol ' + rol); // R2
if (!/Pulsa.*dispar/.test(textoConsejo('stand', 'distancia', true))) fail('consejo de E de distancia');
if (/disparar/.test(textoConsejo('stand', 'control', true))) fail('consejo de E de D4C con disparo'); // R3
console.log('OK: tutorial');
{ // JS8: textoArranque con teclas por defecto y remapeadas
  const { textoArranque } = await import('../src/tutorial.js'); const a = textoArranque({}), b = textoArranque({ sprint: 'KeyZ', salto: 'KeyX', stand: 'KeyC' });
  if (a.length !== 5 || a[1] !== 'Shift esprinta' || a[2] !== 'Espacio salta' || a[3] !== 'Girar + Espacio derrapa' || a[4] !== 'E Stand') fail('textoArranque por defecto: ' + a.join('|'));
  if (b[1] !== 'Z esprinta' || b[2] !== 'X salta' || b[3] !== 'Girar + X derrapa' || b[4] !== 'C Stand') fail('textoArranque remapeado: ' + b.join('|'));
  console.log('OK: textoArranque');
}
