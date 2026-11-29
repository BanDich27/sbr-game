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
console.log('OK: audio sin WebAudio');
