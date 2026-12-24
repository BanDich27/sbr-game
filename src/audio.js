// Audio procedural WebAudio: viento (ruido filtrado), galope (golpes sintetizados) y sonido de Stand. Sin assets.
import { opts } from './options.js';
export class Sfx {
  constructor() { this.ctx = null; this.next = 0; this.n = 0; this.musica = new Musica(this); }
  reset() { this.n = 0; }
  aplicar() { if (this.master) this.master.gain.value = opts.silencio ? 0 : opts.volumen; this.musica?.aplicar(); }
  retardo(fn, ms) { if (this.susp) return; this.timers = this.timers || new Set(); const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms); this.timers.add(id); }
  suspender(v) { this.susp = !!v; if (v) this.musica?.parar(); if (v && this.timers) { this.timers.forEach(clearTimeout); this.timers.clear(); } try { v ? this.ctx?.suspend() : this.ctx?.resume(); } catch {} }
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const ctx = this.ctx = new C(), len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = this.windF = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.6;
      const g = this.windG = ctx.createGain(); g.gain.value = 0;
      this.master = ctx.createGain(); this.master.connect(ctx.destination); this.aplicar();
      src.connect(f); f.connect(g); g.connect(this.master); src.start();
    } catch { this.ctx = null; }
  }
  thump() {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.1);
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.13);
  }
  beep(freq, dur = 0.15, vol = 0.2, tipo = 'square') {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  // X4: golpe cuerpo a cuerpo: dos osciladores graves (90 + 140 Hz) con caída rápida
  golpeMelee() { if (!this.ctx) return; this.beep(90, 0.16, 0.4, 'sawtooth'); this.beep(140, 0.1, 0.3, 'square'); }
  // Turbo: soplido de ruido que sube + acorde; más largo cuanto mayor el nivel
  turbo(n = 1) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime, d = 0.25 + 0.18 * n; this._ruido ||= (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; return b; })();
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this._ruido; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1400 + 700 * n, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + d);
    [1, 1.25, 1.5, 2].slice(0, n + 1).forEach((m, i) => this.retardo(() => this.beep(330 * m, 0.14, 0.09, 'triangle'), i * 45));
  }
  // ---- Poderes: cada tipo suena distinto, con una cola de reverberación corta (impulso generado) ----
  _eco() { const c = this.ctx; if (this.eco !== undefined) return this.eco; if (!c.createConvolver || !c.createBuffer) return (this.eco = null); const n = Math.floor(c.sampleRate * 1.3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); const v = c.createConvolver(), g = c.createGain(); v.buffer = b; g.gain.value = 0.28; v.connect(g); g.connect(this.master); return (this.eco = v); }
  _salida(g) { g.connect(this.master); const e = this._eco(); if (e) g.connect(e); }
  // tono que se desliza de f0 a f1
  tono(f0, f1, d, v, tipo = 'sine', cuando = 0, vib = 0) { const c = this.ctx, t = c.currentTime + cuando, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + Math.min(0.02, d * 0.2)); g.gain.exponentialRampToValueAtTime(0.0008, t + d); if (vib) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = vib; m.gain.value = f0 * 0.05; l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + d); } o.connect(g); this._salida(g); o.start(t); o.stop(t + d + 0.03); }
  // soplido de ruido filtrado que barre de f0 a f1
  soplo(f0, f1, d, v, tipo = 'bandpass', q = 1, cuando = 0, ataque = 0.02) { const c = this.ctx; if (!c.createBufferSource || !c.createBiquadFilter) return; const t = c.currentTime + cuando; this._ruido ||= (() => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; })(); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this._ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + ataque); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); this._salida(g); s.start(t, Math.random() * 0.4); s.stop(t + d + 0.03); }
  boom(v = 0.6, d = 0.7, cuando = 0) { this.tono(120, 32, d, v, 'sine', cuando); this.soplo(900, 90, d * 0.8, v * 0.6, 'lowpass', 0.7, cuando, 0.006); }
  poder(tipo, k = 1, n = 1) {
    if (!this.ctx || !tipo) return; const T = (...a) => this.tono(...a), S = (...a) => this.soplo(...a);
    if (tipo === 'projectile') { S(600, 4200, 0.22, 0.34 * k, 'bandpass', 1.4); T(1500, 620, 0.34, 0.12 * k, 'triangle'); T(2250, 930, 0.3, 0.05 * k, 'sine'); T(150, 60, 0.12, 0.35 * k); }
    else if (tipo === 'melee') { for (let i = 0; i < 3; i++) S(1800 + i * 500, 7000, 0.11, 0.26 * k, 'highpass', 0.8, i * 0.045, 0.004); T(170, 55, 0.16, 0.4 * k, 'triangle', 0.04); }
    else if (tipo === 'speedMult') { S(260, 2600, 0.5, 0.32 * k, 'bandpass', 0.9, 0, 0.12); [196, 294, 392].forEach((f, i) => T(f, f * 1.5, 0.42, 0.07 * k, 'sawtooth', i * 0.03)); }
    else if (tipo === 'staminaRestore') [523, 659, 784, 1047, 1319].forEach((f, i) => T(f, f, 0.32, 0.09 * k, 'triangle', i * 0.055));
    else if (tipo === 'invuln') { T(320, 640, 0.3, 0.14 * k, 'square'); T(960, 1280, 0.7, 0.08 * k, 'triangle', 0.05, 9); T(1440, 1920, 0.7, 0.05 * k, 'sine', 0.05, 11); S(3000, 6500, 0.3, 0.1 * k, 'highpass', 1); }
    else if (tipo === 'pull') { S(400, 3400, 0.26, 0.3 * k, 'bandpass', 2.5, 0, 0.1); S(2600, 7000, 0.05, 0.5 * k, 'highpass', 0.7, 0.25, 0.003); T(240, 720, 0.3, 0.1 * k, 'triangle'); }
    else if (tipo === 'swap' || tipo === 'cambio') { S(3600, 300, 0.32, 0.3 * k, 'bandpass', 1.6, 0, 0.2); T(1240, 310, 0.4, 0.1 * k, 'sine'); T(1240, 1240, 0.7, 0.1 * k, 'sine', 0.3); T(1860, 1860, 0.5, 0.05 * k, 'sine', 0.3); }
    else if (tipo === 'fantasma' || tipo === 'senuelo') { T(740, 370, 0.7, 0.12 * k, 'sine', 0, 6); T(554, 277, 0.7, 0.08 * k, 'triangle', 0.05, 7); S(900, 200, 0.6, 0.12 * k, 'bandpass', 3); }
    else if (tipo === 'trampa') { S(700, 140, 0.3, 0.4 * k, 'lowpass', 1.2); T(220, 70, 0.24, 0.24 * k, 'triangle'); T(330, 90, 0.18, 0.14 * k, 'triangle', 0.09); }
    else if (tipo === 'revelar' || tipo === 'limpiar') { T(880, 880, 0.3, 0.1 * k, 'triangle'); T(1320, 1320, 0.5, 0.1 * k, 'triangle', 0.1); }
    else if (tipo === 'definitivo') { S(180, 5200, 0.8, 0.34 * k, 'bandpass', 0.9, 0, 0.6); T(70, 420, 0.8, 0.16 * k, 'sawtooth'); this.boom(0.75 * k, 1.1, 0.78); [130.8, 196, 261.6, 392].forEach(f => T(f, f, 0.9, 0.09 * k, 'sawtooth', 0.78)); S(9000, 2500, 0.9, 0.16 * k, 'highpass', 0.6, 0.78, 0.004); }
    else if (tipo === 'derribo') { this.boom(0.42 * k, 0.32); S(2400, 500, 0.16, 0.4 * k, 'bandpass', 0.8, 0, 0.003); const f = 440 * Math.pow(2, [0, 0, 4, 7, 12][Math.min(4, n)] / 12); [1, 1.25, 1.5].forEach((m, i) => T(f * m, f * m, 0.26, 0.09 * k, 'square', 0.05 + i * 0.045)); }
    else if (tipo === 'onda') { this.boom(0.55 * k, 0.8); S(1600, 160, 0.7, 0.26 * k, 'bandpass', 0.7); }
    else if (tipo === 'ruleta') { for (let i = 0; i < 9; i++) T(700 + (i % 3) * 160, 700 + (i % 3) * 160, 0.05, 0.1 * k, 'square', i * 0.045); [784, 988, 1175, 1568].forEach((f, i) => T(f, f, 0.34, 0.12 * k, 'triangle', 0.45 + i * 0.07)); }
    else if (tipo === 'atrapa') { T(1900, 2500, 0.16, 0.14 * k, 'triangle'); T(2850, 2850, 0.3, 0.07 * k, 'sine', 0.04); T(180, 90, 0.08, 0.3 * k); }
    else if (tipo === 'rebote') { T(1500, 1900, 0.12, 0.1 * k, 'triangle'); T(260, 120, 0.08, 0.2 * k); }
    else if (tipo === 'cohete') { S(500, 2600, 0.7, 0.08 * k, 'bandpass', 4, 0, 0.5); this.boom(0.2 * k, 0.6, 0.7); S(5000, 1800, 0.7, 0.1 * k, 'highpass', 0.8, 0.72, 0.004); }
  }
  // Griterío del público: ruido con dos formantes que se hincha solo; v = 0..1 según lo cerca que estén las gradas
  publico(v) {
    const c = this.ctx; if (!c || !c.createBiquadFilter || !c.createBufferSource) return; const q = v * v * 0.5; if (!this.pub) { if (q < 0.01) return; const s = c.createBufferSource(), g = c.createGain(), n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let a = 0; for (let i = 0; i < n; i++) { a = a * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = a * (0.65 + 0.35 * Math.sin(i / n * 6.283 * 5) * Math.sin(i / n * 6.283 * 3)); } s.buffer = b; s.loop = true; g.gain.value = 0; for (const [f, Q, k] of [[620, 1.6, 1], [1150, 2.4, 0.8], [2500, 2, 0.35]]) { const fl = c.createBiquadFilter(), gg = c.createGain(); fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = Q; gg.gain.value = k; s.connect(fl); fl.connect(gg); gg.connect(g); } g.connect(this.master); s.start(); this.pub = g; }
    if (Math.abs(q - (this.pubV ?? -1)) > 0.004) { this.pubV = q; this.pub.gain.setTargetAtTime(q, c.currentTime, 0.35); } if (v > 0.45 && c.currentTime > (this.silb || 0)) { this.silb = c.currentTime + 0.8 + Math.random() * 2.2; const f = 1800 + Math.random() * 900; this.tono(f, f * 1.35, 0.3, 0.03 * v, 'sine'); }
  }
  // Eventos de carrera: 'cuenta' (graves), 'ya' (agudo), 'meta' (fanfarria corta), 'cansancio' (grave).
  evento(tipo) {
    if (!this.ctx) return;
    if (tipo === 'cuenta') this.beep(300, 0.2);
    else if (tipo === 'ya') this.beep(900, 0.5);
    else if (tipo === 'meta') [523, 659, 784, 1047].forEach((f, i) => this.retardo(() => this.beep(f, 0.25, 0.2, 'triangle'), i * 120));
    else if (tipo === 'alerta') { this.beep(660, 0.08, 0.15, 'square'); this.retardo(() => this.beep(880, 0.08, 0.15, 'square'), 90); }
    else if (tipo === 'golpe') { this.beep(70, 0.1, 0.35, 'sawtooth'); }
    else if (tipo === 'bloqueado') { this.beep(1800, 0.06, 0.2, 'square'); this.beep(900, 0.1, 0.15, 'triangle'); }
    else if (tipo === 'dash') { this.beep(400, 0.18, 0.1, 'sine'); }
    else if (tipo === 'zona_rocas') { this.beep(70, 0.35, 0.4, 'sawtooth'); this.retardo(() => this.beep(55, 0.3, 0.35, 'square'), 120); this.retardo(() => this.beep(90, 0.2, 0.3, 'sawtooth'), 260); } // Z4: derrumbe (graves en cascada)
    else if (tipo === 'zona_lazo') { this.beep(300, 0.12, 0.2, 'triangle'); this.retardo(() => this.beep(520, 0.18, 0.2, 'triangle'), 90); this.retardo(() => this.beep(180, 0.15, 0.25, 'sawtooth'), 200); } // Z4: lazo (silbido y tirón)
    else if (tipo === 'zona_rayo') { this.beep(2400, 0.06, 0.3, 'square'); this.retardo(() => this.beep(60, 0.5, 0.5, 'sawtooth'), 70); } // Z4: chasquido y trueno
    else if (tipo === 'zona_aviso') { this.beep(880, 0.08, 0.15, 'square'); this.retardo(() => this.beep(660, 0.08, 0.15, 'square'), 110); }
    else if (tipo === 'impacto') { if (this.conPoderes) { this.boom(0.34, 0.22); this.soplo(3000, 700, 0.12, 0.3, 'bandpass', 0.8, 0, 0.003); } else { this.beep(90, 0.18, 0.35, 'sawtooth'); this.beep(180, 0.08, 0.2, 'square'); } }
    else if (tipo === 'fallo') { const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.18); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.2); }
    else if (tipo === 'bloqueo') { this.beep(1200, 0.1, 0.18, 'triangle'); this.retardo(() => this.beep(1500, 0.12, 0.15, 'triangle'), 70); }
    else if (tipo === 'cansancio') this.beep(110, 0.35, 0.3, 'sawtooth');
  }
  stand() {
    const c = this.ctx, t = c.currentTime;
    [220, 330, 440].forEach((fr, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fr * 2, t + 0.4);
      g.gain.setValueAtTime(0.12, t + i * 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.55);
    });
  }
  // speed en u/s; running: la carrera está en marcha; nStand: contador de activaciones del jugador
  update(speed, running, nStand, progreso = 0, etapa = 1) {
    if (!this.ctx) return;
    this.musica.etapa = Math.max(0, Math.min(PATRONES.length - 1, etapa - 1)); this.musica.update(speed, progreso, running);
    const t = this.ctx.currentTime, v = running ? Math.max(0, speed) : 0;
    this.windG.gain.setTargetAtTime(Math.min(0.25, v / 100), t, 0.1);
    this.windF.frequency.setTargetAtTime(300 + v * 25, t, 0.1);
    if (v > 2 && t >= this.next) { this.thump(); this.next = t + Math.max(0.12, 0.5 - v * 0.016); }
    if (nStand !== this.n) { this.n = nStand; if (!this.conPoderes) this.stand(); }
  }
}

// P7: música procedural por etapa (bombo, caja, bajo y arpegio final). Secuenciador con setInterval y notas programadas 100 ms por delante.
const ESCALAS = [
  { raiz: 82.41, i: [0, 2, 3, 5, 7, 8, 10] }, // 1 Mi menor
  { raiz: 73.42, i: [0, 1, 3, 5, 7, 8, 10] }, // 2 Re frigio
  { raiz: 55, i: [0, 2, 3, 5, 7, 8, 10] }, // 3 La menor
  { raiz: 98, i: [0, 2, 4, 5, 7, 9, 11] }, // 4 Sol mayor
  { raiz: 61.74, i: [0, 3, 5, 6, 7, 10, 12] }, // 5 Misisipi: blues (Si, escala de blues: 3ª menor, 4ª, b5, 5ª)
  { raiz: 92.5, i: [0, 2, 4, 6, 7, 9, 11] }, // 6 Michigan: Fa# lidio, frío y abierto
  { raiz: 110, i: [0, 2, 3, 5, 7, 9, 10] }, // 7 Nueva York: La dórico, marcha
];
// X9: cada etapa (0-6; 7 patrones) usa un patrón de grados distinto; las etapas 5-7 tienen el suyo propio
const PATRONES = [[0, 0, 4, 0, 3, 0, 5, 4], [0, 2, 4, 0, 3, 1, 5, 4], [0, 0, 3, 0, 5, 0, 3, 2], [0, 4, 2, 4, 0, 4, 5, 3], [0, 0, 3, 0, 2, 0, 4, 3], [0, 2, 0, 3, 0, 4, 3, 0], [0, 4, 2, 4, 5, 4, 2, 4]];
// Progresión de acordes (grados) y melodía silbada (4 compases × 4 tiempos; null = silencio) de cada etapa
const PROGRESION = [[0, 5, 3, 4], [0, 1, 0, 6], [0, 5, 2, 6], [0, 3, 4, 0], [0, 3, 0, 4], [0, 1, 5, 4], [0, 3, 6, 4]];
const _ = null, MELODIA = [[0, _, 2, 4, 5, 4, 2, _, 3, _, 5, 4, 4, _, 1, _], [0, 1, 4, _, 5, 4, 1, _, 0, 1, 3, 4, 1, _, 0, _], [4, _, 4, 2, 5, _, 4, _, 2, 4, 6, _, 4, _, 2, _], [0, 2, 4, 4, 5, 4, 3, _, 4, 4, 2, 1, 0, _, _, 2], [0, _, 3, 0, 4, 3, 2, _, 0, _, 3, 4, 5, 3, 0, _], [4, _, 6, _, 7, 6, 4, _, 5, _, 4, 2, 1, _, _, _], [0, 4, 4, 5, 3, _, 2, 3, 6, _, 5, 3, 4, _, 4, 4]];
// Tensión del tramo final: 0 hasta el 85 % de la etapa y sube a 1 en la meta.
export const intensidad = progreso => Math.max(0, Math.min(1, ((progreso || 0) - 0.85) / 0.15));
// DD8: capas de la música según el estado (puro). estado: { progreso 0..1, rapida, aviso (aviso grande en pantalla) } → { arpegio, ducking (factor de volumen) }.
export function capasMusica(estado = {}) {
  const umbral = estado.rapida ? 0.75 : 0.8; // en la rápida el arpegio final entra antes (25 % finales)
  return { arpegio: (estado.progreso || 0) > umbral, ducking: estado.aviso ? 0.5 : 1 }; // ducking −6 dB durante los avisos grandes
}
export class Musica {
  constructor(sfx) { this.sfx = sfx; this.bus = null; this.id = null; this.paso = 0; this.sig = 0; this.bpm = 120; this.vel = 0; this.progreso = 0; this.etapa = 0; this.activa = false; this.intenso = false; }
  aplicar() { if (this.bus) this.bus.gain.value = opts.silencio ? 0 : (opts.musica ?? 0.5) * (this.duck ?? 1); }
  // DD8: contexto de la carrera cada frame: ducking suave (0.6 s) y arpegio según la fase
  contexto(estado) { this.capas = capasMusica(estado); const d = this.capas.ducking; if (this.bus && d !== this.duck) { this.duck = d; const c = this.sfx.ctx; if (c) this.bus.gain.setTargetAtTime(opts.silencio ? 0 : (opts.musica ?? 0.5) * d, c.currentTime, 0.2); } }
  // DD8: acorde breve al ponerse 1.º y golpe de platillo al usar la definitiva
  evento(tipo) {
    const c = this.sfx.ctx; if (!c || !this.bus) return; const t = c.currentTime, E = ESCALAS[this.etapa];
    if (tipo === 'primero') for (const m of [1, 1.25, 1.5]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = E.raiz * 2 * m; g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.7); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.75); }
    if (tipo === 'definitivo') { const len = Math.floor(c.sampleRate * 0.9), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); src.buffer = buf; f.type = 'highpass'; f.frequency.setValueAtTime(6000, t); f.frequency.exponentialRampToValueAtTime(900, t + 1); g.gain.value = 0.35; src.connect(f); f.connect(g); g.connect(this.bus); src.start(t); }
  }
  // etapa: id 1..7 de la etapa; llamar tras sfx.start()
  iniciar(etapa) {
    const c = this.sfx.ctx; this.etapa = Math.max(0, Math.min(PATRONES.length - 1, (etapa || 1) - 1)); if (!c || this.id) return;
    this.bus ||= (() => { const g = c.createGain(); g.connect(this.sfx.master); return g; })(); this.aplicar();
    this.sig = c.currentTime + 0.1; this.paso = 0; this.activa = true;
    this.id = setInterval(() => this.tick(), 25);
  }
  parar() { if (this.id) clearInterval(this.id); this.id = null; this.activa = false; }
  // velocidad del jugador y progreso 0..1 de la etapa; ajusta el tempo (110-150 BPM) con suavizado
  update(speed, progreso, running) { this.vel = Math.max(0, speed || 0); this.progreso = progreso || 0; if (!running && this.activa) this.parar(); else if (running && !this.activa && this.sfx.ctx) this.iniciar(this.etapa + 1); }
  tick() {
    const c = this.sfx.ctx; if (!c || !this.activa) return;
    if (this.sig < c.currentTime) this.sig = c.currentTime; // tras un retraso largo (pestaña en segundo plano) no se programa una ráfaga
    while (this.sig < c.currentTime + 0.1) {
      this.bpm += (110 + 40 * Math.min(1, this.vel / 30) + (this.intenso ? 20 : 0) + 10 * intensidad(this.progreso) - this.bpm) * 0.05;
      this.nota(this.paso, this.sig); this.sig += 60 / this.bpm / 2; this.paso = (this.paso + 1) % 8; if (this.paso === 0) this.compas = ((this.compas || 0) + 1) % 16;
    }
  }
  nota(p, t) {
    const c = this.sfx.ctx, E = ESCALAS[this.etapa], grado = n => E.raiz * Math.pow(2, (E.i[n % 7] + 12 * Math.floor(n / 7)) / 12);
    const osc = (tipo, f, v, d, filtro) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + d + 0.02); return o; };
    // Banda del Oeste: bombo, caja y charles de ruido, bajo que sigue la progresión, guitarra punteada, palmas de rasgueo y silbido
    const k = this.compas || 0, prog = PROGRESION[this.etapa % PROGRESION.length][k % 4], ruido = (v, d, frec, tipo = 'highpass', filtroQ = 0.7) => { if (!c.createBufferSource || !c.createBiquadFilter) return; const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); this._r ||= (() => { const q = c.createBuffer(1, c.sampleRate, c.sampleRate), x = q.getChannelData(0); for (let n = 0; n < x.length; n++) x[n] = Math.random() * 2 - 1; return q; })(); src.buffer = this._r; f.type = tipo; f.frequency.value = frec; f.Q.value = filtroQ; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); src.connect(f); f.connect(g); g.connect(this.bus); src.start(t, Math.random() * 0.5); src.stop(t + d + 0.02); };
    const cuerda = (f, v, d = 0.5, desfase = 0) => { if (!c.createBiquadFilter) return; const tt = t + desfase, o = c.createOscillator(), o2 = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2.003; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 9, tt); fl.frequency.exponentialRampToValueAtTime(f * 1.6, tt + d * 0.7); g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(v, tt + 0.006); g.gain.exponentialRampToValueAtTime(0.001, tt + d); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(this.bus); o.start(tt); o2.start(tt); o.stop(tt + d + 0.02); o2.stop(tt + d + 0.02); };
    if (p === 0 || p === 4 || (p === 5 && k % 2)) { const o = osc('sine', 110, 0.55, 0.17); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
    if (p === 2 || p === 6) { ruido(0.2, 0.13, 1700, 'bandpass'); osc('triangle', 185, 0.16, 0.08); }
    ruido(p % 2 ? 0.035 : 0.06, 0.035, 7500); if (p % 2 === 0) ruido(0.03, 0.02, 2600, 'bandpass', 6); // charles y cascos
    osc('triangle', grado(prog + (p === 6 ? 4 : p === 3 ? 2 : 0)), p % 2 ? 0.16 : 0.32, 0.2);
    if (p === 2 || p === 6 || (p === 7 && k % 4 === 3)) [0, 2, 4].forEach((n, q) => cuerda(grado(prog + n + 7), 0.05, 0.22, q * 0.012)); // rasgueo a contratiempo
    cuerda(grado(prog + 14 + PATRONES[this.etapa][p % 8] % 7), p % 2 ? 0.035 : 0.055, 0.35); // punteo
    if (k >= 4 && k % 8 >= 4) { const n = MELODIA[this.etapa % MELODIA.length][(k % 4) * 4 + (p >> 1)]; if (p % 2 === 0 && n !== null && n !== undefined) { const f = grado(n + 14) * 2, o = osc('sine', f * 0.97, 0.075, 0.5); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.008; l.connect(lg); if (o.frequency.setValueAtTime) lg.connect(o.frequency); l.start(t); l.stop(t + 0.52); } } // silbido
    if (this.intenso) osc('sawtooth', grado(5 + (p % 3)) * 2, 0.06, 0.1); // T6: capa extra en el duelo final
    if (intensidad(this.progreso) > 0) { if (p % 2 === 0) { const o = osc('sine', 55, 0.35 * intensidad(this.progreso) + 0.1, 0.12); o.frequency.exponentialRampToValueAtTime(38, t + 0.12); } if (p === 0) osc('sawtooth', E.raiz, 0.08, 0.5); } // X9: tensión final: bombo en negras y nota pedal grave
    if (this.capas ? this.capas.arpegio : this.progreso > 0.8) osc('square', grado(7 + ((p * 2) % 5)) * 2, 0.05, 0.12);
  }
}
