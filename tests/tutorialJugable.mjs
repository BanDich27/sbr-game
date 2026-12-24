// CC5: tutorial jugable (puro)
import { estadoTutorial, pasoTutorial, textoTutorial, debeHaberTutorial, LIMITE_PASO } from '../src/tutorialJugable.js';
const fail = m => { console.error('FALLO tutorialJugable:', m); process.exit(1); };
let e = estadoTutorial(); if (textoTutorial(e) !== 'Mantén W / ▶ para galopar') fail('primer paso');
for (let i = 0; i < 20; i++) e = pasoTutorial(e, { acel: 1 }, 0.05); if (e.paso !== 1) fail('galopar 1 s avanza: ' + e.paso);
for (let i = 0; i < 20; i++) e = pasoTutorial(e, { acel: 1, sprint: true }, 0.05); if (e.paso !== 2) fail('esprintar avanza');
for (let i = 0; i < 20; i++) e = pasoTutorial(e, { acel: 1, derrape: true }, 0.05); if (e.paso !== 3) fail('derrapar avanza: ' + e.paso);
e = pasoTutorial(e, { stand: true }, 0.016); if (!e.fin || textoTutorial(e) !== '') fail('E termina');
let s = estadoTutorial(); for (let i = 0; i < 5 * (LIMITE_PASO * 20 + 1); i++) s = pasoTutorial(s, {}, 0.05); if (!s.fin) fail('salto por tiempo (5 s por paso)');
let h = estadoTutorial(); for (let i = 0; i < 10; i++) { h = pasoTutorial(h, { acel: 1 }, 0.05); h = pasoTutorial(h, {}, 0.2); } if (h.paso !== 0 && h.t < LIMITE_PASO) fail('hay que mantenerlo seguido');
if (!debeHaberTutorial({ partidas: { n: 0 }, tutorialHecho: false }, 'campeonato') || debeHaberTutorial({ partidas: { n: 3 } }, 'campeonato') || debeHaberTutorial({ partidas: { n: 0 }, tutorialHecho: true }, 'campeonato') || debeHaberTutorial({ partidas: { n: 0 } }, 'arena')) fail('quién ve el tutorial');
console.log('OK: tutorial jugable');
