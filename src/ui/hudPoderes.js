// HUD DE LOS PODERES: tres fichas con dibujo propio, recarga en anillo y el definitivo que se llena solo. En el móvil las fichas SON los botones.
import { qDe, movimientosDe } from '../stands/standSystem.js';
import { paletaDe } from '../render/vfx.js';
import { opts, nombreTecla } from '../options.js';
const S = (d, extra = '') => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
export const DIBUJOS = {
  una: S('<path d="M8 31c4-14 18-22 32-20-3 13-14 22-27 22l-5 6z" fill="currentColor" fill-opacity=".35"/><path d="M20 28c5-1 10-5 13-10"/>'),
  agujero: S('<path d="M24 24c0-4 6-4 6 1s-9 9-13 3 1-17 9-17 17 8 14 17-14 14-22 10"/>'),
  infinito: S('<path d="M24 24c-4-7-8-9-12-9s-8 4-8 9 4 9 8 9 8-2 12-9 8-9 12-9 8 4 8 9-4 9-8 9-8-2-12-9z"/><path d="M24 4v5M24 39v5"/>'),
  bola: S('<circle cx="21" cy="27" r="12" fill="currentColor" fill-opacity=".35"/><path d="M12 22c7 0 13 4 15 15"/><path d="M34 6c6 3 9 8 8 14m0 0l-6-3m6 3l4-6"/>'),
  orbita: S('<circle cx="24" cy="24" r="5" fill="currentColor"/><ellipse cx="24" cy="24" rx="19" ry="9" transform="rotate(-25 24 24)"/><circle cx="8" cy="33" r="4" fill="currentColor"/><circle cx="40" cy="15" r="4" fill="currentColor"/>'),
  coloso: S('<circle cx="26" cy="22" r="17" fill="currentColor" fill-opacity=".35"/><path d="M13 13c10 0 20 7 24 21"/><path d="M4 43h12M22 43h22"/>'),
  garra: S('<path d="M12 8c1 12-1 22-7 32M25 6c1 14-1 26-7 36M38 8c1 13-1 24-7 33" stroke-width="6"/>'),
  raptor: S('<path d="M24 43V28M24 28L10 9M24 28V6M24 28L38 9" stroke-width="6"/><circle cx="24" cy="33" r="5" fill="currentColor"/>'),
  bestia: S('<path d="M5 14l6 8 5-9 6 9 5-9 6 9 5-8 5 0M5 36l6-7 5 8 6-8 5 8 6-8 5 7 5 0" stroke-width="4.5"/>'),
  cuerda: S('<ellipse cx="26" cy="15" rx="15" ry="9"/><path d="M14 21c-3 6-8 8-7 13s8 4 10 9"/>'),
  lazo: S('<ellipse cx="33" cy="13" rx="11" ry="8"/><path d="M24 18L6 42M6 42v-9M6 42h9"/>'),
  latigo: S('<ellipse cx="36" cy="10" rx="8" ry="6"/><path d="M29 14C20 18 34 24 24 28S8 32 5 43"/><path d="M35 28h8M31 36h9"/>'),
  curar: S('<path d="M24 41S6 30 6 18c0-10 13-13 18-4 5-9 18-6 18 4 0 12-18 23-18 23z" fill="currentColor" fill-opacity=".3"/><path d="M24 17v13M17.500 23.500h13"/>'),
  nube: S('<path d="M13 35a8 8 0 0 1-1-16 11 11 0 0 1 21-3 9 9 0 0 1 3 19z" fill="currentColor" fill-opacity=".35"/><path d="M14 42h2M24 42h2M34 42h2"/>'),
  sol: S('<circle cx="24" cy="24" r="9" fill="currentColor" fill-opacity=".4"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/>'),
  animo: S('<path d="M6 19v10h7l14 9V10L13 19z" fill="currentColor" fill-opacity=".35"/><path d="M34 17c4 4 4 10 0 14M39 11c7 7 7 19 0 26"/>'),
  ojo: S('<path d="M4 24s7-13 20-13 20 13 20 13-7 13-20 13S4 24 4 24z"/><circle cx="24" cy="24" r="6" fill="currentColor"/>'),
  dado: S('<rect x="7" y="7" width="34" height="34" rx="8" fill="currentColor" fill-opacity=".25"/><circle cx="16" cy="16" r="2.500" fill="currentColor"/><circle cx="32" cy="32" r="2.500" fill="currentColor"/><circle cx="24" cy="24" r="2.500" fill="currentColor"/><circle cx="32" cy="16" r="2.500" fill="currentColor"/><circle cx="16" cy="32" r="2.500" fill="currentColor"/>'),
  escudo: S('<path d="M24 4l17 6v12c0 11-7 18-17 22C14 40 7 33 7 22V10z" fill="currentColor" fill-opacity=".35"/>'),
  contra: S('<path d="M20 6l14 5v10c0 9-6 14-14 18C12 35 6 30 6 21V11z" fill="currentColor" fill-opacity=".3"/><path d="M44 16l-7 5 7 5M37 21h7"/>'),
  muralla: S('<path d="M4 40V14h8v6h7v-6h10v6h7v-6h8v26z" fill="currentColor" fill-opacity=".35"/><path d="M4 30h40M17 30v10M31 30v10"/>'),
  cambio: S('<path d="M6 17h32M38 17l-8-8M38 17l-8 8M42 33H10M10 33l8-8M10 33l8 8" stroke-width="4.500"/>'),
  fantasma: S('<path d="M10 42V21a14 14 0 0 1 28 0v21l-7-5-7 5-7-5z" fill="currentColor" fill-opacity=".3"/><circle cx="19" cy="21" r="2" fill="currentColor"/><circle cx="29" cy="21" r="2" fill="currentColor"/>'),
  luz: S('<path d="M24 4v40M14 9v30M34 9v30M5 16v16M43 16v16" stroke-width="5"/>'),
  onda: S('<circle cx="24" cy="24" r="5" fill="currentColor"/><path d="M14 14a14 14 0 0 0 0 20M34 14a14 14 0 0 1 0 20M8 8a23 23 0 0 0 0 32M40 8a23 23 0 0 1 0 32"/>'),
  cuchilla: S('<path d="M6 34C14 14 28 8 43 8 38 24 28 36 10 40z" fill="currentColor" fill-opacity=".35"/><path d="M5 22h9M4 13h16"/>'),
  zancada: S('<path d="M28 5L10 27h12l-4 16 20-23H25z" fill="currentColor" fill-opacity=".35"/>'),
  tornado: S('<path d="M5 8h38M9 16h30M14 24h20M18 32h13M22 40h7" stroke-width="5"/>'),
  viento: S('<path d="M4 17h24c7 0 8-11 1-11-4 0-5 3-5 5M4 26h33c8 0 8 12 0 12-4 0-5-3-5-5M4 35h16"/>'),
  hojas: S('<path d="M24 42V22M24 30C12 32 6 24 7 12c12 0 18 7 17 18zM24 24c0-9 6-15 17-15 1 11-6 17-17 15z" fill="currentColor" fill-opacity=".3"/>'),
};
const CUALES = { // [E, 1.º extra, 2.º extra, definitivo]
  tusk: ['una', 'una', 'agujero', 'infinito'], ball_breaker: ['bola', 'bola', 'orbita', 'coloso'], scary_monsters: ['garra', 'garra', 'raptor', 'bestia'], oh_lonesome_me: ['cuerda', 'lazo', 'cuerda', 'latigo'], cream_starter: ['curar', 'curar', 'nube', 'sol'], hey_ya: ['animo', 'ojo', 'curar', 'dado'],
  twentieth_century_boy: ['escudo', 'escudo', 'contra', 'muralla'], d4c: ['cambio', 'fantasma', 'fantasma', 'luz'], wrecking_ball: ['bola', 'bola', 'orbita', 'onda'], carrera_a_pie: ['cuchilla', 'cuchilla', 'zancada', 'tornado'], veterano: ['viento', 'viento', 'hojas', 'sol'],
};
export const dibujoDe = (id, slot) => DIBUJOS[(CUALES[id] || ['onda', 'onda', 'onda', 'sol'])[slot]] || DIBUJOS.onda;
export const slotE = ab => (ab?.tipo === 'activo' ? 0 : 1); // las técnicas pasivas (Sandman, Norisuke) usan en la E su primer extra
const hex = c => '#' + c.toString(16).padStart(6, '0');
const css = `#hud #h-st2,#hud .h-mov,#hud .h-lab,#hud #h-rol,#hud #h-spin,#hud #h-mira{display:none!important}
#hp{position:fixed;left:20px;bottom:20px;z-index:2;display:flex;align-items:flex-end;gap:14px;pointer-events:none;font-family:var(--ui);color:#fff}#hp.fin,body.tactil #hp{display:none}
.pod{--a:360deg;position:relative;width:66px;height:66px;border-radius:50%;background:radial-gradient(circle at 50% 30%,var(--c1),var(--c2) 75%);box-shadow:0 0 0 3px #1d1526,0 0 0 6px #ffffff2e,0 6px 14px #0008;transition:transform .15s,filter .2s}.pod svg{position:absolute;inset:15%;width:70%;height:70%;color:#fff;filter:drop-shadow(0 2px 0 #0008)}
.pod::before{content:'';position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(#fff var(--a),#0000 0);-webkit-mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px))}
.pod.carga{filter:saturate(.35) brightness(.62)}.pod.lista{animation:podLista .5s ease-out}@keyframes podLista{0%{transform:scale(1);box-shadow:0 0 0 3px #1d1526,0 0 0 6px #fff,0 0 0 6px var(--c1)}40%{transform:scale(1.18)}100%{transform:none;box-shadow:0 0 0 3px #1d1526,0 0 0 6px #ffffff2e,0 0 0 26px #fff0}}
.pod .k{position:absolute;right:-9px;bottom:-9px;min-width:25px;height:25px;padding:0 5px;box-sizing:border-box;border-radius:8px;background:#fff6e2;color:#1d1526;font:800 16px/25px var(--ui);text-align:center;box-shadow:0 3px 0 #0009}
.pod.usa{animation:podUsa .35s ease-out}@keyframes podUsa{0%{transform:scale(.8)}45%{transform:scale(1.22);filter:brightness(1.9)}100%{transform:none}}
.pod.ult{width:88px;height:88px}.pod.ult::before{background:conic-gradient(var(--oro) var(--a),#0006 0);-webkit-mask:radial-gradient(closest-side,#0000 calc(100% - 6px),#000 calc(100% - 5px));mask:radial-gradient(closest-side,#0000 calc(100% - 6px),#000 calc(100% - 5px));inset:-8px}
.pod.ult.llena{filter:none;animation:podUlt 1s ease-in-out infinite}.pod.ult.llena::after{content:'';position:absolute;inset:-22px;border-radius:50%;z-index:-1;background:conic-gradient(from 0deg,var(--c1),#fff0 12%,var(--c1) 25%,#fff0 37%,var(--c1) 50%,#fff0 62%,var(--c1) 75%,#fff0 87%,var(--c1));-webkit-mask:radial-gradient(closest-side,#000 55%,#0000);mask:radial-gradient(closest-side,#000 55%,#0000);animation:podGira 3s linear infinite}@keyframes podGira{to{transform:rotate(1turn)}}@keyframes podUlt{50%{transform:scale(1.07);box-shadow:0 0 0 3px #1d1526,0 0 0 6px var(--oro),0 0 34px 6px var(--c1)}}
#hp .n{position:absolute;left:50%;bottom:calc(100% + 13px);transform:translateX(-50%);white-space:nowrap;font:italic 800 19px/1 var(--ui);text-shadow:0 2px 0 #000b,0 0 8px #0008;opacity:0}#hp .pod:first-child .n{left:-2px;transform:none}#hp .n.on{animation:podNom 1.3s ease-out}@keyframes podNom{0%{opacity:0;translate:0 12px}12%{opacity:1;translate:0 0}75%{opacity:1}100%{opacity:0}}
[data-touch].pod{border:0!important;background:radial-gradient(circle at 50% 30%,var(--c1),var(--c2) 75%)!important;box-shadow:0 0 0 2px #1d1526,0 0 0 4px #ffffff40,0 5px 10px #0007;font-size:0!important;opacity:1!important}[data-touch].pod .k{display:none}[data-touch].pod::before{inset:-4px}[data-touch].pod.ult{width:64px!important;height:64px!important;visibility:visible!important}[data-touch].pod.ult.carga{filter:saturate(.4) brightness(.6)}[data-touch].pod.pulsado{filter:brightness(1.6)}
@media (max-height:500px){#hp .pod{width:54px;height:54px}#hp .pod.ult{width:70px;height:70px}}@media (max-width:600px){#hp{left:14px;gap:12px}#hp .pod{width:54px;height:54px}#hp .pod.ult{width:68px;height:68px}}
body.fin-carrera #hp{display:none}body.vuelo [data-touch].pod.ult,body.llegada [data-touch].pod.ult{visibility:hidden!important}`;
export class HudPoderes {
  constructor(def, st, tactil) {
    if (!document.getElementById('hp-css')) { const s = document.createElement('style'); s.id = 'hp-css'; s.textContent = css; document.head.appendChild(s); }
    this.ab = st?.def; this.id = st?.id; this.tactil = tactil; if (!this.ab) return; const P = paletaDe(this.id), m = movimientosDe(this.ab), e = slotE(this.ab), q = qDe(this.ab); this.slots = [e, q === e ? 2 : q, 3]; this.mv = this.slots.map(s => m[s]);
    this.el = document.createElement('div'); this.el.id = 'hp'; document.body.appendChild(this.el); const teclas = ['stand', 'mov2', 'ult'], botones = ['tq-e', 'tq-q', 'tq-ult'];
    this.f = this.slots.map((s, i) => { const d = tactil ? document.getElementById(botones[i]) || document.createElement('div') : document.createElement('div'); d.classList.add('pod'); if (i === 2) d.classList.add('ult'); d.style.setProperty('--c1', hex(P[0])); d.style.setProperty('--c2', hex(P[2])); d.innerHTML = dibujoDe(this.id, s) + `<span class="k">${nombreTecla(opts.teclas?.[teclas[i]] || ['KeyE', 'KeyQ', 'KeyF'][i])}</span>`; const n = document.createElement('span'); n.className = 'n'; n.textContent = this.mv[i]?.nombre || ''; if (!tactil) { d.appendChild(n); this.el.appendChild(d); } if (!this.mv[i]) d.style.display = 'none'; return { d, n, v: -1, lista: true }; });
  }
  uso(slot) { const i = this.slots?.indexOf(slot); if (!(i >= 0)) return; const { d, n } = this.f[i]; for (const [el, c] of [[d, 'usa'], [n, 'on']]) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); } }
  update(p, fin) {
    if (!this.slots) return; const st = p.st; this.el.classList.toggle('fin', !!fin);
    this.slots.forEach((s, i) => { const F = this.f[i], mv = this.mv[i]; if (!mv) return; const resto = s === 3 ? 1 - Math.min(1, p.spin || 0) : Math.min(1, (s === 0 ? st.cd : st.cds[s]) / (mv.cooldown || 1)), v = Math.round((1 - resto) * 72) * 5; if (v !== F.v) { F.v = v; F.d.style.setProperty('--a', v + 'deg'); } const lista = resto <= 0; if (lista !== F.lista) { F.lista = lista; F.d.classList.toggle('carga', !lista); if (s === 3) F.d.classList.toggle('llena', lista); else if (lista) { F.d.classList.remove('lista', 'usa'); void F.d.offsetWidth; F.d.classList.add('lista'); } } });
  }
}
