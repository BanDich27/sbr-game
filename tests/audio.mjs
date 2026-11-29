// Audio sin WebAudio (Node): start() y update() deben ser no-op sin lanzar.
const { Sfx } = await import('../src/audio.js');
const fail = m => { console.error('FALLO audio:', m); process.exit(1); };
const s = new Sfx();
s.start();
if (s.ctx !== null) fail('sin window no debería haber AudioContext');
s.update(30, true, 1);
s.update(0, false, 0);
if (s.n !== 0) fail('el contador de Stand no debería cambiar sin contexto');
for (const ev of ['cuenta', 'ya', 'meta', 'alerta', 'impacto', 'bloqueo', 'cansancio', 'desconocido']) s.evento(ev);
s.beep(440);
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
{ const { Sfx } = await import('../src/audio.js'); const s2 = new Sfx(); s2.musica.iniciar(3); s2.musica.update(20, 0.9, true); s2.musica.parar(); s2.suspender(true); s2.update(10, true, 0, 0.5, 2); }
console.log('OK: música sin AudioContext');
