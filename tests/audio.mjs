// Audio sin WebAudio (Node): start() y update() deben ser no-op sin lanzar.
const { Sfx } = await import('../src/audio.js');
const fail = m => { console.error('FALLO audio:', m); process.exit(1); };
const s = new Sfx();
s.start();
if (s.ctx !== null) fail('sin window no debería haber AudioContext');
s.update(30, true, 1);
s.update(0, false, 0);
if (s.n !== 0) fail('el contador de Stand no debería cambiar sin contexto');
for (const ev of ['cuenta', 'ya', 'meta', 'alerta', 'zona_rocas', 'zona_lazo', 'zona_rayo', 'zona_aviso', 'impacto', 'bloqueo', 'cansancio', 'desconocido']) s.evento(ev);
s.beep(440); if (typeof s.golpeMelee !== 'function') fail('falta golpeMelee'); s.golpeMelee(); // X4
// Retardos: se disparan si no hay pausa, y suspender(true) cancela los pendientes.
const sleep = ms => new Promise(r => setTimeout(r, ms));
let disparos = 0;
s.retardo(() => disparos++, 5);
await sleep(30);
if (disparos !== 1) fail(`retardo debería dispararse una vez (${disparos})`);
s.retardo(() => disparos++, 20);
s.suspender(true);
await sleep(50);
if (disparos !== 1) fail(`suspender(true) debería cancelar el retardo pendiente (${disparos})`);
s.suspender(false);
console.log('OK: audio sin WebAudio y retardos cancelables');
// P7 música: con un AudioContext falso, un solo intervalo, parar() corta las notas nuevas y suspender(true) la para.
{
  let t0 = Date.now(), osciladores = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const nodo = () => ({ connect() {}, gain: param(), frequency: param(), type: '', start() {}, stop() {} });
  const ctx = { get currentTime() { return (Date.now() - t0) / 1000; }, createGain: nodo, createOscillator: () => { osciladores++; return nodo(); }, suspend() {}, resume() {} };
  const s3 = new Sfx(); s3.ctx = ctx; s3.master = nodo();
  const m = s3.musica;
  m.iniciar(3);
  const id = m.id;
  if (!id || !m.activa) fail('iniciar debería activar la música con contexto');
  m.iniciar(3);
  if (m.id !== id) fail('iniciar dos veces no debe crear otro intervalo');
  await sleep(120);
  if (osciladores === 0) fail('la música debería programar notas');
  m.update(20, 0.5, false);
  if (m.activa || m.id !== null) fail('update(running=false) debe parar la música');
  const tras = osciladores;
  await sleep(120);
  if (osciladores !== tras) fail(`tras parar no deben crearse osciladores (${osciladores - tras} nuevos)`);
  m.update(20, 0.5, true);
  if (!m.activa) fail('running=true debe reanudar la música');
  s3.suspender(true);
  if (m.activa || m.id !== null) fail('suspender(true) debe parar la música');
  m.parar();
}
console.log('OK: música con AudioContext falso (un intervalo, parar corta notas)');
// B1: con el audio suspendido, retardo() se ignora hasta reanudar.
{ const t = new Sfx(); let n = 0; t.suspender(true); t.retardo(() => n++, 5); await sleep(30); if (n !== 0) fail('retardo debe ignorarse suspendido'); t.suspender(false); t.retardo(() => n++, 5); await sleep(30); if (n !== 1) fail('retardo debe funcionar al reanudar'); console.log('OK: retardo ignorado en suspensión'); }
// X9: 7 patrones/escalas distintos y tensión en el último 15 %
{
  const { Musica, intensidad } = await import('../src/audio.js');
  if (!(intensidad(0.5) === 0 && intensidad(0.9) > 0 && intensidad(1) === 1 && intensidad(0.95) > intensidad(0.9))) fail('intensidad(progreso)');
  const m = new Musica({ ctx: null }); for (const e of [1, 2, 3, 4, 5, 6, 7]) { m.etapa = -1; m.iniciar(e); } // sin ctx: no-op
  console.log('OK: música de 7 etapas e intensidad final');
}
// DD8: capas de la música por estado (puro)
{ const { capasMusica } = await import('../src/audio.js'); const f = m => { console.error('FALLO audio DD8:', m); process.exit(1); };
  if (capasMusica({ progreso: 0.5 }).arpegio || !capasMusica({ progreso: 0.85 }).arpegio || capasMusica({ progreso: 0.77 }).arpegio) f('arpegio al 80 % (normal)'); if (!capasMusica({ progreso: 0.77, rapida: true }).arpegio || capasMusica({ progreso: 0.7, rapida: true }).arpegio) f('arpegio al 75 % (rápida)');
  if (capasMusica({}).ducking !== 1 || capasMusica({ aviso: true }).ducking !== 0.5) f('ducking −6 dB'); console.log('OK: capas de la música'); }
