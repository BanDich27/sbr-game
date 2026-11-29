// Audio procedural WebAudio: viento (ruido filtrado), galope (golpes sintetizados) y sonido de Stand. Sin assets.
import { opts } from './options.js';
export class Sfx {
  constructor() { this.ctx = null; this.next = 0; this.n = 0; }
  reset() { this.n = 0; }
  aplicar() { if (this.master) this.master.gain.value = opts.silencio ? 0 : opts.volumen;  }
  retardo(fn, ms) { this.timers = this.timers || new Set(); const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms); this.timers.add(id); }
  suspender(v) { if (v && this.timers) { this.timers.forEach(clearTimeout); this.timers.clear(); } try { v ? this.ctx?.suspend() : this.ctx?.resume(); } catch {} }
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
    else if (tipo === 'impacto') { this.beep(90, 0.18, 0.35, 'sawtooth'); this.beep(180, 0.08, 0.2, 'square'); }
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
  update(speed, running, nStand) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, v = running ? Math.max(0, speed) : 0;
    this.windG.gain.setTargetAtTime(Math.min(0.25, v / 100), t, 0.1);
    this.windF.frequency.setTargetAtTime(300 + v * 25, t, 0.1);
    if (v > 2 && t >= this.next) { this.thump(); this.next = t + Math.max(0.12, 0.5 - v * 0.016); }
    if (nStand !== this.n) { this.n = nStand; this.stand(); }
  }
}
