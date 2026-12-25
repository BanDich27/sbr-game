// HUD del FLUJO (race/flujo.js): herraduras, carga del derrape, combo de estilo, destello del turbo y ayuda de la salida.
import { UMBRAL_DERRAPE, COMBO_T, MAX_HERRADURAS } from '../race/flujo.js';
const COL = ['#4ac8ff', '#ff9a2a', '#d05aff'], ICO = '<svg viewBox="0 0 32 32"><path d="M8 28V15a8 8 0 0 1 16 0v13h-5V15a3 3 0 0 0-6 0v13z" fill="#ffc93c" stroke="#5a3500" stroke-width="2.4" stroke-linejoin="round"/><g fill="#5a3500"><circle cx="10.4" cy="20" r="1.1"/><circle cx="21.6" cy="20" r="1.1"/><circle cx="16" cy="9.6" r="1.1"/></g></svg>';
export class HudFlujo {
  constructor() {
    this.el = document.createElement('div'); this.el.id = 'hf'; this.el.innerHTML = `<div id="hf-turbo"></div><div id="hf-herr">${ICO}<b>0</b></div><div id="hf-der">${'<i><b></b></i>'.repeat(3)}</div><div id="hf-comb"><div class="n"></div><div class="x"></div><div class="t"><i></i></div></div><div id="hf-salida"></div><div id="hf-ras"></div>`; document.body.appendChild(this.el);
    const q = s => this.el.querySelector(s); Object.assign(this, { tu: q('#hf-turbo'), he: q('#hf-herr'), heN: q('#hf-herr b'), de: q('#hf-der'), co: q('#hf-comb'), coN: q('#hf-comb .n'), coX: q('#hf-comb .x'), coT: q('#hf-comb .t i'), sa: q('#hf-salida'), ra: q('#hf-ras') }); this.seg = [...this.de.querySelectorAll('i b')]; this.seg.forEach((b, i) => { b.style.background = COL[i]; }); this.c = {}; this.tSal = 0;
  }
  set(k, v, f) { if (this.c[k] !== v) { this.c[k] = v; f(v); } }
  clase(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
  reiniciar() { this.c = {}; this.tSal = 0; this.co.classList.remove('on'); }
  update(dt, race, p, eventos, { fin, tactil }) {
    this.set('fin', fin, v => this.el.classList.toggle('fin', v)); if (fin) return;
    this.set('herr', p.herr, v => { this.heN.textContent = v; this.he.classList.toggle('max', v >= MAX_HERRADURAS); });
    for (const e of eventos) {
      if (e.que === 'herradura') this.clase(this.he, 'pop'), clearTimeout(this.tp), this.tp = setTimeout(() => this.he.classList.remove('pop'), 90);
      else if (e.que === 'rasgo') { this.ra.textContent = '★ ' + e.texto; this.clase(this.ra, 'on'); }
      else if (e.que === 'pierde') this.clase(this.he, 'menos');
      else if (e.que === 'estilo') { this.coN.innerHTML = e.n > 1 ? '<small>×</small>' + e.n : ''; this.coX.textContent = e.texto; this.co.classList.add('on'); this.clase(this.co, 'golpe'); this.tCo = e.n > 1 ? COMBO_T : 1.6; if (e.id === 'salida') this.salida('<b>¡SALIDA PERFECTA!</b>', 1.2); }
      else if (e.que === 'turbo' && e.origen === 'salida' && e.nivel === 1) this.salida('¡Buena salida!', 0.9);
    }
    if (this.tCo > 0) { this.tCo -= dt; if (this.tCo <= 0 || !p.combo2?.n) { this.tCo = 0; this.co.classList.remove('on'); } else this.coT.style.width = Math.round(100 * (p.combo2.t / COMBO_T)) + '%'; }
    const d = p.der; this.set('der', !!d, v => this.de.classList.toggle('on', v)); if (d) for (let i = 0; i < 3; i++) { const a = i ? UMBRAL_DERRAPE[i - 1] : 0, f = Math.max(0, Math.min(1, (d.t - a) / (UMBRAL_DERRAPE[i] - a))); this.seg[i].style.width = f * 100 + '%'; }
    this.set('tu', p.turbo ? p.turbo.nivel : 0, v => { this.tu.style.opacity = v ? 0.16 + v * 0.07 : 0; if (v) this.tu.style.setProperty('--c', v === 1 ? '#ffb43a' : v === 2 ? '#ff7a2a' : '#d05aff'); });
    this.set('are', !!race.arena, v => { this.he.style.display = v ? 'none' : ''; }); if (race.state === 'cuenta' && race.count < 3 && !race.arena) this.set('ay', 1, () => { this.sa.innerHTML = tactil ? 'Pulsa <b>saltar</b> justo antes del ¡YA!' : 'Pulsa <b>Espacio</b> justo antes del ¡YA!'; this.sa.style.opacity = 1; this.tSal = 9; });
    else if (race.state === 'carrera' && this.c.ay === 1) { this.c.ay = 2; if (this.tSal > 5) this.tSal = 0.05; }
    if (this.tSal > 0 && (this.tSal -= dt) <= 0) this.sa.style.opacity = 0;
  }
  salida(html, t) { this.sa.innerHTML = html; this.sa.style.opacity = 1; this.tSal = t; }
}
