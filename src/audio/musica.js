// MÚSICA: una canción original por etapa (más menú y resultados), escrita en grados de la escala y tocada por instrumentos.js.
// Estructura: entrada → A → A' (segunda voz) → B → puente → A… Cada etapa tiene su estilo, su banda y su ritmo. En la recta final sube de tono y de tempo.
import { MELODICOS, PERCUSION, SR, SRB, notaHz } from './instrumentos.js';
import { opts } from '../options.js';
const MAYOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 10], ESPANOL = [0, 1, 4, 5, 7, 8, 10], BLUES = [0, 2, 3, 5, 7, 9, 10];
// Acordes: semitono respecto a la tónica + m (menor), x (séptima) o nada (mayor). Melodía: 8 corcheas por compás; número = grado, - = se mantiene, . = silencio.
export const CANCIONES = {
  1: { nombre: 'Marea alta', bpm: 150, raiz: 52, escala: MENOR, estilo: 'surf', solo: ['surf', 'silbido', 'trompeta'], arp: 'surf', oct: 12,
    A: ['0m 0m 8 10 0m 0m 8 7x', '5 . 5 6 5 . 3 .|4 . 3 . 1 - - .|6 . 6 7 6 . 5 .|4 - - - 2 - - .|5 . 5 6 5 . 8 .|7 . 5 . 3 - - .|6 . 5 . 4 . 3 .|2 - - - 5 - - .'],
    B: ['3 10 5m 0m 8 3 5m 7x', '7 - - 5 3 . 5 .|9 - - 7 4 . 7 .|8 - - 6 4 . 6 .|5 - - - . . . .|8 - 8 9 10 - 8 .|7 - 5 - 7 - - .|6 - 8 - 6 - 4 .|5 - - - 2 - 5 .'] },
  2: { nombre: 'Sol de Arizona', bpm: 138, raiz: 50, escala: ESPANOL, estilo: 'mariachi', solo: ['trompeta', 'silbido', 'trompeta'], arp: 'guitarra', oct: 12,
    A: ['0 0 1 0 0 1 10m 0', '1 . 1 2 3 - - .|5 - 4 3 2 - 3 .|4 . 4 3 2 - 4 .|3 - - - - . . .|1 . 1 2 3 - 5 .|6 - 5 4 6 - - .|7 . 6 5 4 . 2 .|1 - - - - . . .'],
    B: ['5m 5m 0 0 1 1 0 0', '8 - - 6 4 - 6 .|8 - 9 - 8 - 6 .|5 - - - 3 - 5 .|8 - - - - . . .|9 - 8 6 4 - 6 .|9 - - 8 6 - 4 .|5 4 3 - 2 3 2 -|1 - - - - . . .'] },
  3: { nombre: 'Paso de montaña', bpm: 146, raiz: 57, escala: MENOR, estilo: 'galope', solo: ['violin', 'silbido', 'trompeta'], arp: 'guitarra', oct: 0,
    A: ['0m 8 3 10 0m 8 10 0m', '1 . 3 . 5 - - 4|3 - - - 1 - 3 .|5 . 5 . 7 - - 6|4 - - - 2 - 4 .|8 - 7 . 5 - 3 .|6 - 5 . 3 - 1 .|2 . 4 . 7 - 4 .|5 - - - 1 - - .'],
    B: ['8 10 7m 0m 8 10 3 7x', '8 - - - 10 - 8 .|9 - - - 7 - 9 .|7 - 5 - 7 - 9 .|8 - - - 5 - - .|8 - 8 . 10 - 8 .|9 - 11 - 9 - 7 .|10 - - - 7 - 5 .|9 - - - 5 - 2 .'] },
  4: { nombre: 'Fiesta en el granero', bpm: 158, raiz: 55, escala: MAYOR, estilo: 'polca', solo: ['violin', 'banjo', 'violin'], arp: 'banjo', oct: 0,
    A: ['0 0 5 0 0 0 7x 0', '1 2 3 5 6 5 3 2|1 . 3 . 5 - - .|6 . 8 . 6 5 4 .|5 - 3 - 1 - - .|1 2 3 5 6 5 3 2|1 . 3 . 5 - 8 .|7 . 6 5 4 . 2 .|1 - - . 1 . 1 .'],
    B: ['5 0 5 7 5 0 7x 0', '8 - 8 6 4 - 6 .|8 - 5 - 3 - 5 .|6 - 6 8 6 - 4 .|5 - - - 2 - 5 .|8 - 8 9 8 - 6 .|10 - 8 - 5 - 3 .|4 . 3 . 2 . 4 .|1 - - . 1 . 1 .'] },
  5: { nombre: 'Barro del Misisipi', bpm: 128, raiz: 52, escala: BLUES, estilo: 'blues', solo: ['armonica', 'surf', 'armonica'], arp: 'guitarra', oct: 12, swing: 0.2,
    A: ['0x 5x 0x 0x 5x 0x 7x 0x', '. 1 . 3 4 . 5 .|8 - 7 5 4 - 3 .|. 1 . 3 4 . 5 .|4 3 1 - - . . .|. 4 . 5 6 . 8 .|7 - 5 . 4 . 3 .|5 - 4 - 3 - 1 .|1 - - - . . 5 .'],
    B: ['0x 0x 5x 0x 0x 5x 7x 0x', '8 - - 7 5 - . .|8 . 7 . 5 . 4 .|5 - - 4 3 - . .|1 . 3 . 1 - - .|8 - - 7 5 . 7 .|5 . 4 . 3 . 1 .|2 . 3 . 4 . 5 .|1 - - - - . . .'] },
  6: { nombre: 'Trineos de cristal', bpm: 150, raiz: 50, escala: MAYOR, estilo: 'nieve', solo: ['celesta', 'silbido', 'violin'], arp: 'celesta', oct: 12,
    A: ['0 9m 5 7 0 9m 2m 7x', '3 . 5 . 8 - 7 .|6 - - 5 3 - - .|4 . 6 . 8 - 6 .|5 - - - 2 - 5 .|3 . 5 . 8 - 9 .|10 - - 8 6 - - .|4 . 6 . 4 . 2 .|5 - - - 4 - 2 .'],
    B: ['5 7 4m 9m 5 7 0 0', '8 - - 6 8 . 9 .|9 - - 7 5 . 7 .|7 - 5 - 3 - 5 .|6 - - - 8 - - .|8 - 8 . 9 . 8 .|9 - 9 . 10 . 9 .|8 - - - 5 - 3 .|1 - - - - . . .'] },
  7: { nombre: 'Gran Manzana', bpm: 160, raiz: 53, escala: MAYOR, estilo: 'rag', solo: ['piano', 'trompeta', 'trompeta'], arp: 'piano', oct: 0,
    A: ['0 9x 2x 7x 0 0x 5 7x', '5 . 8 5 - 3 5 .|6 . 5 3 - 5 6 .|9 . 8 6 - 2 6 .|5 . 7 9 - - 7 .|8 . 8 5 - 3 5 .|8 . 10 8 - 5 3 .|6 . 8 6 - 4 6 .|5 . 7 . 9 - - .'],
    B: ['5 5 0 0 2x 2x 7x 7x', '8 - 6 - 4 . 6 .|8 - 9 8 6 - - .|5 - 3 - 8 . 5 .|3 - - - - . . .|6 - 6 . 9 - 8 .|6 - - - 2 . 6 .|5 . 7 . 9 . 11 .|9 - 7 - 5 - - .'] },
  menu: { nombre: 'De costa a costa', bpm: 104, raiz: 57, escala: MENOR, estilo: 'hoguera', solo: ['silbido', 'silbido', 'violin'], arp: 'guitarra', oct: 0,
    A: ['0m 8 3 10 0m 8 10 0m', '5 - - 3 5 - - .|6 - 5 - 3 - - .|7 - - 5 7 - 8 .|9 - - - 7 - - .|8 - 7 - 5 - 3 .|6 - 5 - 3 - 1 .|2 - 4 - 7 - 4 .|1 - - - - . . .'],
    B: ['8 10 0m 0m 8 10 3 7x', '10 - - 8 6 - 8 .|9 - - 7 4 - 7 .|8 - - - 5 - - .|5 - - - - . . .|10 - - 8 6 - 8 .|11 - 9 - 7 - 9 .|10 - - - 7 - 5 .|5 - - - - . . .'] },
  fin: { nombre: 'Al podio', bpm: 132, raiz: 55, escala: MAYOR, estilo: 'polca', solo: ['trompeta', 'violin', 'trompeta'], arp: 'banjo', oct: 0,
    A: ['0 5 0 7 0 5 7x 0', '5 . 5 5 8 - - .|6 . 6 8 6 - 4 .|5 - 3 - 5 - 8 .|9 - - - 7 - 5 .|10 . 10 8 5 - - .|8 . 6 8 4 - 6 .|7 . 9 . 7 . 5 .|8 - - . 8 . 8 .'],
    B: ['5 0 5 7 5 0 7x 0', '8 - 6 - 4 - 6 .|8 - 5 - 3 - - .|6 - 6 8 6 - 4 .|5 - - - - . . .|8 - 6 - 8 - 9 .|10 - 8 - 5 - - .|9 . 8 . 7 . 9 .|8 - - . 8 . 8 .'] },
};
// Batería por estilo: 16 semicorcheas. Letras de `T`: b bombo, c caja, h charles, a abierto, m maraca, p palmas, w madera, t timbal, e escobilla, s cascabel
const T = { b: 'bombo', c: 'caja', h: 'charles', a: 'abierto', m: 'maraca', p: 'palmas', w: 'madera', t: 'timbal', e: 'escobilla', s: 'cascabel' }, V = { b: 0.46, c: 0.36, h: 0.24, a: 0.24, m: 0.26, p: 0.3, w: 0.16, t: 0.36, e: 0.24, s: 0.3 };
const RITMO = {
  surf: { b: 'x..x..x.x..x..x.', c: '....x..x.x..x...', h: 'x.x.x.x.x.x.x.x.', t: '...............x' }, mariachi: { b: 'x.....x.x.....x.', p: '....x.......x...', m: 'x.xxx.xxx.xxx.xx', w: '..x...x...x.x...' }, galope: { b: 'x...x...x...x...', e: 'x.xxx.xxx.xxx.xx', c: '....x.......x...', w: 'x.xx..x.x.xx..x.' },
  polca: { b: 'x...x...x...x...', c: '..x...x...x...x.', h: 'xxxxxxxxxxxxxxxx', p: '....x.......x...' }, blues: { b: 'x.....x.x..x....', c: '....x.......x...', h: 'x..xx..xx..xx..x', w: '............x..x' }, nieve: { b: 'x.......x.x.....', c: '....x.......x...', s: 'x.x.x.x.x.x.x.x.', h: '..x...x...x...x.' },
  rag: { b: 'x...x...x...x...', c: '..x...x...x..xx.', h: 'x.xxx.xxx.xxx.xx', w: '......x.......x.' }, hoguera: { m: 'x...x...x...x...', t: 'x.........x.....' },
};
// Bajo: semitonos del acorde en 16 pasos (r raíz, q quinta, o octava, t tercera, s sexta, . nada)
const BAJO = { surf: 'r.r.r.r.r.r.o.q.', mariachi: 'r.....q.o.....q.', galope: 'r.rrr.rrq.qqr.rr', polca: 'r...q...r...q...', blues: 'r...t...q...s...', nieve: 'r.....r.q.....q.', rag: 'r...q...o...q...', hoguera: 'r.......q.......' };
const RASGUEO = { surf: '....x.......x...', mariachi: 'x..x..x.x..x..x.', galope: '....x..x....x..x', polca: '..x...x...x...x.', blues: '......x.......x.', nieve: '....x.......x...', rag: '..x...x...x...x.', hoguera: '' };
const ARP = { surf: null, mariachi: [0, 2, 3, 2, 4, 3, 2, 3], galope: [0, 2, 3, 2, 4, 2, 3, 2], polca: [0, 3, 2, 4, 3, 2, 4, 3], blues: null, nieve: [0, 2, 3, 4, 5, 4, 3, 2], rag: null, hoguera: [0, 2, 3, 4, 5, 4, 3, 2] };
const acorde = s => { const x = /^(\d+)(m|x)?$/.exec(s), r = +x[1]; return { r, n: x[2] === 'm' ? [0, 3, 7, 12, 15, 19] : x[2] === 'x' ? [0, 4, 7, 10, 16, 19] : [0, 4, 7, 12, 16, 19], m: x[2] === 'm' }; };
const lee = (c, k) => { const [ac, me] = c[k]; return { ac: ac.split(' ').map(acorde), me: me.split('|').map(b => b.trim().split(/\s+/)) }; };
export const ESTRUCTURA = ['A', 'A2', 'B', 'P', 'A', 'B', 'A2', 'P']; // P = puente de 4 compases: banda sin solista
export const grado = (c, g) => c.escala[(g - 1) % 7] + 12 * Math.floor((g - 1) / 7);

export const intensidad = progreso => Math.max(0, Math.min(1, ((progreso || 0) - 0.85) / 0.15)); // tensión del tramo final: 0 hasta el 85 % y 1 en la meta
export function capasMusica(estado = {}) { const umbral = estado.rapida ? 0.75 : 0.8; return { arpegio: (estado.progreso || 0) > umbral, ducking: estado.aviso ? 0.5 : 1 }; } // recta final y bajada de volumen durante los avisos grandes

export class Musica {
  constructor(sfx) { this.sfx = sfx; this.bus = null; this.id = null; this.vel = 0; this.progreso = 0; this.etapa = 0; this.tema = null; this.activa = false; this.intenso = false; this.bufs = new Map(); this.duck = 1; }
  volumen() { return opts.silencio ? 0 : (opts.musica ?? 0.5) * this.duck * 1.15; }
  aplicar() { if (this.bus) this.bus.gain.value = this.volumen(); }
  contexto(estado) { this.capas = capasMusica(estado); const d = this.capas.ducking; if (d !== this.duck) { this.duck = d; const c = this.sfx.ctx; if (this.bus && c) this.bus.gain.setTargetAtTime(this.volumen(), c.currentTime, 0.2); } }
  // Muestra más cercana de un instrumento (se calcula la primera vez que hace falta)
  // Con obrero se piden y mientras llegan esa nota no suena; sin él se calculan aquí.
  busca(k, tipo, a, b, f, sr) { let q = this.sfx.mu?.get(k) || this.bufs.get(k); if (q) return q; if (this.sfx.obrero) { this.sfx.pedir([[k, tipo, a, b]]); return null; } const d = f(), c = this.sfx.ctx; q = c.createBuffer(1, d.length, sr); q.getChannelData(0).set(d); this.bufs.set(k, q); return q; }
  muestra(inst, midi) { const [f, paso] = MELODICOS[inst], m = Math.round(midi / paso) * paso; return [this.busca('n-' + inst + m, 'nota', inst, m, () => f(m), SR), Math.pow(2, (midi - m) / 12)]; }
  golpe(n) { return this.busca('p-' + n, 'golpe', n, 0, PERCUSION[n], SRB); }
  toca(buf, t, v, tasa = 1, pan = 0, dur = 0, eco = 0) { if (!buf) return; const c = this.sfx.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = tasa; g.gain.setValueAtTime(v, t); if (dur) { g.gain.setValueAtTime(v, t + dur); g.gain.exponentialRampToValueAtTime(0.0008, t + dur + 0.09); } s.connect(g); let o = g; if (pan && c.createStereoPanner) { o = c.createStereoPanner(); o.pan.value = pan; g.connect(o); } o.connect(this.bus); if (eco && this.eco) { const e = c.createGain(); e.gain.value = eco; o.connect(e); e.connect(this.eco); } s.start(t); if (dur) s.stop(t + dur + 0.12); }
  nota(inst, midi, t, v, dur = 0, pan = 0, eco = 0) { const [b, r] = this.muestra(inst, midi); this.toca(b, t, v, r, pan, dur, eco); }
  evento(tipo) { const c = this.sfx.ctx; if (!c?.createBufferSource || !this.bus || !this.c) return; const t = c.currentTime + 0.01, R = this.c.raiz + (this.sube || 0) + 12; if (tipo === 'primero') { [0, 4, 7, 12].forEach((n, i) => this.nota('trompeta', R + n, t + i * 0.07, 0.16, i === 3 ? 0.5 : 0.1, 0, 0.3)); this.toca(this.golpe('plato'), t + 0.21, 0.2); } if (tipo === 'definitivo') { this.toca(this.golpe('plato'), t, 0.45); this.toca(this.golpe('timbal'), t, 0.7); } }
  iniciar(etapa) {
    const c = this.sfx.ctx, tema = CANCIONES[etapa] ? etapa : 1; if (typeof etapa === 'number') this.etapa = Math.max(0, etapa - 1); if (!c || (this.id && this.tema === tema)) return; if (this.id) clearInterval(this.id); this.tema = tema;
    if (!this.bus) { this.bus = c.createGain(); this.bus.connect(this.sfx.master); if (c.createConvolver && c.createBuffer) { const n = Math.floor(c.sampleRate * 1.7), b = c.createBuffer(2, n, c.sampleRate); for (const ch of [0, 1]) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6) * (i < 400 ? i / 400 : 1); } this.eco = c.createConvolver(); this.eco.buffer = b; const g = c.createGain(); g.gain.value = 0.5; this.eco.connect(g); g.connect(this.bus); } } this.aplicar();
    if (this.sigue === tema && this.c === CANCIONES[tema]) { this.sigue = null; this.sig = c.currentTime + 0.08; this.activa = true; this.id = setInterval(() => this.tick(), 25); return; } // tras una pausa sigue por donde iba
    this.c = CANCIONES[tema]; this.sec = { A: lee(this.c, 'A'), B: lee(this.c, 'B') }; this.bpm = this.c.bpm; this.paso = 0; this.compas = 0; this.parte = -1; this.nPartes = 0; this.sube = 0; this.sig = c.currentTime + 0.12; this.activa = true; this.id = setInterval(() => this.tick(), 25); this.ensaya();
  }
  // Ensayo: toca la canción entera en silencio (sin sonar) para saber qué notas hacen falta y pedirlas de golpe
  ensaya() { if (!this.sfx.obrero) return; const vistas = new Map(), { muestra, golpe, toca, compas, parte, sube, final } = this; this.muestra = (i, m) => { const p = MELODICOS[i][1], q = Math.round(m / p) * p; vistas.set('n-' + i + q, ['n-' + i + q, 'nota', i, q]); return [null, 1]; }; this.golpe = n => { vistas.set('p-' + n, ['p-' + n, 'golpe', n, 0]); return null; }; this.toca = () => {}; try { for (const s of [0, 2]) { this.final = !!s; for (this.parte = -1; this.parte < 5; ) { this.sube = s; const p0 = this.parte; for (let k = 0; k < 16; k++) this.pinta(k, 0, 0.1); this.compas++; if (this.parte < p0) break; } } } finally { delete this.muestra; delete this.golpe; delete this.toca; Object.assign(this, { compas, parte, sube, final }); } void muestra; void golpe; void toca; this.sfx.pedir([...vistas.values()].sort((a, b) => (a[1] === 'golpe' ? 0 : 1) - (b[1] === 'golpe' ? 0 : 1))); }
  parar(olvida = false) { if (this.id) clearInterval(this.id); this.sigue = olvida ? null : this.activa ? this.tema : this.sigue; this.id = null; this.activa = false; }
  update(speed, progreso, running) { this.vel = Math.max(0, speed || 0); this.progreso = progreso || 0; const suelta = typeof this.tema === 'string'; /* menú y podio suenan sin carrera */ if (!running && this.activa && !suelta) this.parar(); else if (running && (!this.activa || suelta) && this.sfx.ctx) this.iniciar(this.etapa + 1); }
  tick() {
    const c = this.sfx.ctx; if (!c || !this.activa) return; if (this.sig < c.currentTime) this.sig = c.currentTime + 0.02;
    while (this.sig < c.currentTime + 0.13) { const fin = typeof this.tema === 'number' && (this.capas?.arpegio || this.intenso), obj = this.c.bpm * (fin ? 1.09 : 1); this.bpm += (obj - this.bpm) * 0.08; this.final = fin; const d = 15 / this.bpm, sw = this.c.swing && this.paso % 4 === 2 ? d * this.c.swing * 2 : 0; this.pinta(this.paso, this.sig + sw, d); this.sig += d; if (++this.paso === 16) { this.paso = 0; this.compas++; } }
  }
  // Programa lo que suena en una semicorchea
  pinta(p, t, d) {
    const c = this.sfx.ctx, C = this.c; if (p === 0) { const n = this.parte < 0 ? 2 : ESTRUCTURA[this.parte % 8] === 'P' ? 4 : 8; if (this.compas >= n) { this.compas = 0; this.parte++; if (typeof this.tema === 'number' && this.final && !this.sube) { this.sube = 2; if (c.createBufferSource) this.toca(this.golpe('plato'), t, 0.3); } } }
    if (!c.createBufferSource || !c.createBuffer) { if (p % 4 === 0) { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.1); } return; } // contexto de mentira de los tests
    const q = this.parte < 0 ? 'I' : ESTRUCTURA[this.parte % 8], S = q === 'B' ? this.sec.B : this.sec.A, k = this.compas % 8, ac = S.ac[k], R = C.raiz + this.sube, E = C.estilo, bajoR = R + (ac.r > 7 ? ac.r - 12 : ac.r), menu = E === 'hoguera', llen = p >= 12 && ((this.compas + 1) % 4 === 0) && !menu;
    // batería
    for (const l in RITMO[E]) if (RITMO[E][l][p] === 'x' && !(llen && l === 'c')) this.toca(this.golpe(T[l]), t, V[l] * (p % 4 === 0 ? 1 : 0.78) * (q === 'P' && l === 'h' ? 1.3 : 1), 1 + (Math.random() - 0.5) * 0.03, { h: 0.25, m: -0.3, p: 0.12, w: -0.35, s: 0.3 }[l] || 0, 0, l === 'c' || l === 'p' ? 0.12 : 0);
    if (llen) this.toca(this.golpe(p % 2 ? 'caja' : 'timbal'), t, 0.2 + (p - 12) * 0.05, 1.25 - (p - 12) * 0.08); if (p === 0 && this.compas === 0 && !menu) this.toca(this.golpe(q === 'I' ? 'latigo' : 'plato'), t, q === 'I' ? 0.4 : 0.17, 1, 0.1, 0, 0.2);
    if (this.final) { if (p % 4 === 2) this.toca(this.golpe('abierto'), t, 0.13, 1, 0.25); if (p % 2 === 0) this.toca(this.golpe('bombo'), t, 0.2 + 0.25 * intensidad(this.progreso)); }
    // bajo
    const b = BAJO[E][p]; if (b !== '.') this.nota(E === 'surf' || E === 'galope' ? 'bajo' : 'contrabajo', bajoR - 12 + (b === 'q' ? 7 : b === 'o' ? 12 : b === 't' ? ac.n[1] : b === 's' ? 9 : 0) - (bajoR - 12 > 45 ? 12 : 0), t, p % 4 ? 0.2 : 0.29, d * (menu ? 7 : 2.6));
    // rasgueo a contratiempo y arpegio
    if (RASGUEO[E][p] === 'x') { const inst = E === 'rag' ? 'piano' : E === 'polca' ? 'banjo' : 'guitarra', v = E === 'rag' ? 0.12 : 0.13; [0, 1, 2].forEach((n, i) => this.nota(inst, R + (ac.r > 5 ? ac.r - 12 : ac.r) + 12 + ac.n[n], t + i * 0.009, v, d * 1.6, -0.3)); }
    if (ARP[E] && p % 2 === 0) this.nota(C.arp, R + (ac.r > 5 ? ac.r - 12 : ac.r) + (E === 'nieve' ? 24 : 12) + ac.n[ARP[E][p >> 1]] - (menu ? 0 : 0), t, (menu ? 0.19 : 0.15) * (p ? 0.85 : 1), menu ? 0 : d * 3, 0.34, menu ? 0.2 : 0.05);
    if ((E === 'galope' || E === 'nieve' || menu) && p === 0 && q !== 'I') [0, 1, 2].forEach(n => this.nota('cuerdas', R + (ac.r > 5 ? ac.r - 12 : ac.r) + 12 + ac.n[n], t, menu ? 0.035 : 0.045, d * 13, n * 0.25 - 0.25, 0.2));
    // solista (y segunda voz en A')
    if (q !== 'I' && q !== 'P' && p % 2 === 0) { const L = S.me[k], j = p >> 1, x = L[j]; if (x !== '.' && x !== '-') { let n = 1; while (j + n < 8 && L[j + n] === '-') n++; const inst = C.solo[q === 'A' ? 0 : q === 'A2' ? 1 : 2], dur = Math.min(0.92, d * 2 * n * 0.94), base = R + C.oct + 12, v = { silbido: 0.24, trompeta: 0.29, violin: 0.27, armonica: 0.3, surf: 0.46, banjo: 0.44, piano: 0.44, celesta: 0.4 }[inst] || 0.25; const m = base + grado(C, +x), alto = inst === 'silbido' && m < 72 ? 12 : inst !== 'silbido' && m > 86 ? -12 : 0; this.nota(inst, m + alto, t, v, dur, 0, 0.3);
      if (q === 'A2' || (this.final && q === 'B')) this.nota(C.solo[2] === 'trompeta' ? 'trompeta' : 'violin', base + grado(C, Math.max(1, +x - 2)), t, 0.13, dur, 0.28, 0.2); } }
    // puente: respuesta corta de la banda
    if (q === 'P' && (p === 6 || p === 8 || p === 11) && this.compas % 2) this.nota(C.solo[2], R + 12 + C.oct + ac.r % 12 + ac.n[p === 11 ? 2 : 1], t, 0.13, d * 1.7, 0, 0.3);
  }
}
void notaHz;
