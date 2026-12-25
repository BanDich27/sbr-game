// Audio procedural WebAudio: viento (ruido filtrado), galope (golpes sintetizados) y sonido de Stand. Sin assets.
import { opts } from './options.js';
import { Musica, intensidad, capasMusica } from './audio/musica.js';
import { SR, SRB, CASCOS } from './audio/instrumentos.js';
export { Musica, intensidad, capasMusica };
export class Sfx {
  constructor() { this.ctx = null; this.next = 0; this.n = 0; this.musica = new Musica(this); }
  reset() { this.n = 0; this.musica.parar(true); this.musica.tema = null; }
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
      this.master = ctx.createGain(); if (ctx.createDynamicsCompressor) { const q = ctx.createDynamicsCompressor(); q.threshold.value = -16; q.knee.value = 14; q.ratio.value = 5; q.attack.value = 0.004; q.release.value = 0.18; this.master.connect(q); q.connect(ctx.destination); } else this.master.connect(ctx.destination); this.aplicar(); this.taller();
      src.connect(f); f.connect(g); g.connect(this.master); src.start();
    } catch { this.ctx = null; }
  }
  // Muestras calculadas en segundo plano: cascos por superficie y sonidos del mundo
  taller() {
    this.mu = new Map(); const pide = []; for (const k in CASCOS) for (let v = 0; v < 3; v++) pide.push(['casco-' + k + v, 'casco', k, v]); for (const k of ['silbatoTren', 'traqueteo', 'aleteo']) pide.push([k, 'efecto', k]);
    try { if (typeof Worker === 'undefined') return; this.obrero = new Worker(new URL('./audio/taller.js', import.meta.url), { type: 'module' }); this.obrero.onmessage = ({ data: [k, d, tipo] }) => { if (!d) return; const b = this.ctx.createBuffer(1, d.length, tipo === 'nota' || tipo === 'efecto' ? SR : SRB); b.getChannelData(0).set(d); this.mu.set(k, b); }; this.obrero.onerror = () => { this.obrero = null; }; this.obrero.postMessage(pide); } catch { this.obrero = null; }
  }
  pedir(lista) { const l = lista.filter(([k]) => !this.mu?.has(k) && !this.pedidas?.has(k)); if (!l.length) return; for (const [k] of l) (this.pedidas ||= new Set()).add(k); this.obrero?.postMessage(l); }
  muestra(k, v = 0.3, tasa = 1, pan = 0, eco = false) { const b = this.mu?.get(k), c = this.ctx; if (!b || !c) return false; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = tasa; g.gain.value = v; s.connect(g); let o = g; if (pan && c.createStereoPanner) { o = c.createStereoPanner(); o.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(o); } if (eco) this._salida(o); else o.connect(this.master); s.start(); return s; }
  // Cada pisada del caballo del jugador (la dispara la animación): el ritmo del galope es el de las patas
  casco(fuerza, sup = 'tierra', pata = 0) { if (!this.ctx) return; this.conCascos = true; const t = this.ctx.currentTime; if (t - (this.tCasco || 0) < 0.03) return; this.tCasco = t; if (!this.muestra('casco-' + (CASCOS[sup] ? sup : 'tierra') + (Math.random() * 3 | 0), (0.16 + 0.26 * fuerza) * (pata % 2 ? 0.8 : 1) * (sup === 'nieve' ? 1.3 : 1), 0.92 + Math.random() * 0.16 + (pata < 2 ? 0.08 : 0), pata % 2 ? 0.12 : -0.12)) this.thump(); }
  caida(k = 0.5) { if (!this.ctx) return; this.boom(0.28 + 0.3 * k, 0.28); this.soplo(1400, 300, 0.25, 0.2 * k, 'bandpass', 0.7, 0, 0.004); }
  trueno(d = 0.6) { const c = this.ctx; if (!c) return; const t = c.currentTime + 0.15 + d * 0.9, n = c.sampleRate * 2.4 | 0, b = this._tr ||= (() => { const b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * 0.05; const k = i / n; x[i] = l * 5 * Math.pow(1 - k, 2.2) * (0.6 + 0.4 * Math.sin(k * 34 + Math.sin(k * 90))); } return b; })(), s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900 - 600 * d; g.gain.value = 0.55 - 0.3 * d; s.connect(f); f.connect(g); g.connect(this.master); s.start(t); }
  lanzador() { if (!this.ctx) return; this.soplo(260, 4200, 0.7, 0.5, 'bandpass', 0.8, 0, 0.05); this.soplo(5200, 1500, 0.9, 0.2, 'highpass', 0.7, 0.1); this.tono(180, 720, 0.55, 0.16, 'triangle'); this.boom(0.35, 0.35); }
  tren() { if (!this.ctx) return; this.muestra('silbatoTren', 0.3, 1, 0, true); this.retardo(() => this.muestra('traqueteo', 0.42), 1500); this.retardo(() => this.muestra('silbatoTren', 0.34, 1.02, 0, true), 4200); }
  bandada(ave) { if (!this.ctx) return; this.muestra('aleteo', ave ? 0.4 : 0.16); if (ave) for (let i = 0; i < 3; i++) this.retardo(() => this.tono(2100 + Math.random() * 900, 1500, 0.12, 0.05, 'triangle'), 60 + i * 130 * Math.random()); }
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
    if (tipo === 'cuenta') { this.tono(392, 392, 0.22, 0.2, 'triangle'); this.tono(784, 784, 0.16, 0.08, 'square'); this.boom(0.2, 0.18); }
    else if (tipo === 'ya') { [523, 659, 784, 1047].forEach(f => this.tono(f, f, 0.7, 0.11, 'sawtooth')); this.boom(0.5, 0.5); this.soplo(6000, 2000, 0.6, 0.18, 'highpass', 0.6, 0, 0.004); }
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
    this.musica.etapa = Math.max(0, Math.min(6, etapa - 1)); this.musica.update(speed, progreso, running);
    const t = this.ctx.currentTime, v = running ? Math.max(0, speed) : 0;
    this.windG.gain.setTargetAtTime(Math.min(0.34, Math.pow(v / 34, 1.6) * 0.24), t, 0.15);
    this.windF.frequency.setTargetAtTime(260 + v * 34, t, 0.15);
    if (v > 2 && t >= this.next && !this.conCascos) { this.thump(); this.next = t + Math.max(0.12, 0.5 - v * 0.016); }
    if (nStand !== this.n) { this.n = nStand; if (!this.conPoderes) this.stand(); }
  }
}

