// Estrellas de las etapas (motivo para volver): tope por dificultad, nunca bajan, corona en Difícil e hitos que se cobran una sola vez.
import { registrarEstrellas, estrellasDe, totalEstrellas, totalCoronas, limpiaEstrellas, HITOS } from '../src/estrellas.js';
const falla = (c, m) => { if (!c) { console.error('FALLO estrellas:', m); process.exit(1); } };
falla(estrellasDe(1, 'facil') === 2 && estrellasDe(1, 'normal') === 3 && estrellasDe(3, 'normal') === 2 && estrellasDe(9, 'dificil') === 1, 'estrellasDe');
let e = null, $ = 0; for (let i = 1; i <= 7; i++) { const r = registrarEstrellas(e, i, 1, 'normal'); e = r.estado; $ += r.dolares; falla(r.antes === 0 && r.ahora === 3 && !r.corona, 'etapa ' + i); }
falla(totalEstrellas(e) === 21 && $ === HITOS.reduce((a, h) => a + h.dolares, 0), 'hitos'); const p = registrarEstrellas(e, 2, 8, 'facil'); falla(p.ahora === 3 && p.dolares === 0, 'no bajan ni se cobran dos veces');
const c = registrarEstrellas(e, 2, 1, 'dificil'); falla(c.corona && c.dolares === 500 && totalCoronas(c.estado) === 1 && !registrarEstrellas(c.estado, 2, 1, 'dificil').corona, 'corona'); falla(totalEstrellas(limpiaEstrellas({ e: { 1: 99, x: 3, 2: -1 }, h: 'no' })) === 3, 'perfil corrupto');
console.log('OK: estrellas, coronas e hitos');
