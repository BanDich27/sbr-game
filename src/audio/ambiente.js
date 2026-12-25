// BB7: ambiente sonoro por bioma (WebAudio, sin archivos). Parte pura: `ambientePorEtapa`. Parte con audio: `Ambiente` (cuelga del Sfx: usa su ctx y su master).
export const CAPAS = {
  olas: { tipo: 'ruido', filtro: 'lowpass', f: 420, vol: 0.1, lfo: 0.12 }, // paso bajo modulado a 0.12 Hz
  viento: { tipo: 'ruido', filtro: 'bandpass', f: 500, vol: 0.07, porVel: true }, // sube con la velocidad
  lluvia: { tipo: 'ruido', filtro: 'highpass', f: 1500, vol: 0.15, porLluvia: true }, // baja cuando escampa
  ranas: { tipo: 'chirridos', f: [2200, 3200], cada: [0.3, 1.6], vol: 0.05, dur: 0.06 },
  pajaros: { tipo: 'chirridos', f: [2600, 4200], cada: [3, 8], vol: 0.04, dur: 0.12, barrido: true },
  campana: { tipo: 'campana', f: 330, cada: [8, 14], vol: 0.06 },
  cascos: { tipo: 'cascos', cada: [4, 9], vol: 0.05 },
};
const POR_DECOR = { playa: ['olas', 'viento'], desierto: ['viento'], montana: ['viento'], invierno: ['viento'], pantano: ['ranas', 'viento'], llanura: ['viento', 'pajaros'], ciudad: ['campana', 'cascos'] };
// → { capas: [nombre...] } con 1-3 capas válidas; la etapa del mar (E1) añade olas, el resto según su bioma.
export function ambientePorEtapa(stage) {
  const capas = (POR_DECOR[stage?.decor] || POR_DECOR.llanura).filter(n => CAPAS[n]);
  return { capas: capas.slice(0, 3) };
}
const az = (r, [a, b]) => a + r() * (b - a);
export class Ambiente {
  constructor(sfx, stage, lluvia = false) { this.sfx = sfx; this.capas = ambientePorEtapa(stage).capas; if (lluvia) this.capas = [...this.capas, 'lluvia']; this.lluvia = 1; this.nodos = null; this.espera = {}; this.vol = 0; }
  _crear() {
    const c = this.sfx.ctx; if (!c || this.nodos) return;
    this.nodos = { bus: c.createGain(), ruido: [] }; this.nodos.bus.gain.value = 0; this.nodos.bus.connect(this.sfx.master);
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    for (const n of this.capas) { const L = CAPAS[n]; if (L.tipo !== 'ruido') continue;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true; const f = c.createBiquadFilter(); f.type = L.filtro; f.frequency.value = L.f; f.Q.value = 0.5; const g = c.createGain(); g.gain.value = L.vol;
      src.connect(f); f.connect(g); g.connect(this.nodos.bus); src.start();
      let lfo = null; if (L.lfo) { lfo = c.createOscillator(); lfo.frequency.value = L.lfo; const lg = c.createGain(); lg.gain.value = L.vol * 0.7; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
      this.nodos.ruido.push({ L, f, g, src, lfo }); }
  }
  _pio(L, t) { const c = this.sfx.ctx, o = c.createOscillator(), g = c.createGain(), f = az(Math.random, L.f); o.type = 'sine'; o.frequency.setValueAtTime(f, t); if (L.barrido) o.frequency.exponentialRampToValueAtTime(f * 1.5, t + L.dur); g.gain.setValueAtTime(L.vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + L.dur); o.connect(g); g.connect(this.nodos.bus); o.start(t); o.stop(t + L.dur + 0.02); }
  _campana(L, t) { const c = this.sfx.ctx; for (const [m, v] of [[1, 1], [2.76, 0.4]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = L.f * m; g.gain.setValueAtTime(L.vol * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2.2); o.connect(g); g.connect(this.nodos.bus); o.start(t); o.stop(t + 2.3); } }
  _cascos(L, t) { const c = this.sfx.ctx; for (let i = 0; i < 4; i++) { const o = c.createOscillator(), g = c.createGain(), tt = t + i * 0.2; o.type = 'triangle'; o.frequency.setValueAtTime(180, tt); o.frequency.exponentialRampToValueAtTime(70, tt + 0.07); g.gain.setValueAtTime(L.vol, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.09); o.connect(g); g.connect(this.nodos.bus); o.start(tt); o.stop(tt + 0.1); } }
  // dt en s; velocidad en u/s; activo: carrera en marcha y sin pausa. Fundido de ~1 s al entrar/salir.
  update(dt, velocidad, activo) {
    const c = this.sfx.ctx; if (!c) return; if (!this.nodos && (activo || this.vol > 0)) this._crear(); if (!this.nodos) return; // QA-198: sin nodos hasta que haya carrera
    const t = c.currentTime, objetivo = activo ? 1 : 0; this.vol += Math.sign(objetivo - this.vol) * Math.min(Math.abs(objetivo - this.vol), dt); // 1 s
    this.nodos.bus.gain.setTargetAtTime(Math.min(0.15, this.vol * 0.15), t, 0.05);
    for (const r of this.nodos.ruido) if (r.L.porLluvia) r.g.gain.setTargetAtTime(r.L.vol * this.lluvia, t, 0.3); else if (r.L.porVel) r.f.frequency.setTargetAtTime(r.L.f + Math.max(0, velocidad) * 14, t, 0.2);
    if (!activo) return;
    for (const n of this.capas) { const L = CAPAS[n]; if (!L.cada) continue; this.espera[n] = (this.espera[n] ?? az(Math.random, L.cada)) - dt; if (this.espera[n] > 0) continue; this.espera[n] = az(Math.random, L.cada);
      if (L.tipo === 'chirridos') this._pio(L, t); else if (L.tipo === 'campana') this._campana(L, t); else if (L.tipo === 'cascos') this._cascos(L, t); }
  }
  parar() { if (!this.nodos) return; try { this.nodos.ruido.forEach(r => { r.src.stop(); r.lfo?.stop(); }); this.nodos.bus.disconnect(); } catch {} this.nodos = null; }
}
