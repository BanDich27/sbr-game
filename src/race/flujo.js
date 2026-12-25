// FLUJO: el bucle de juego de la carrera (puro, sin Three). Turbos, derrape con carga, salida perfecta, rebufo con impulso,
// herraduras y combo de estilo. Todo se controla con las mismas teclas de siempre: Espacio (recto = salto, girando = derrape).
// Referencias del género: derrape con chispas por niveles y monedas que suben la velocidad (karts), impulso ganado por arriesgar (arcade).
export const vmaxDe = def => 16.5 + 9.5 * def.stats.velocidad; // velocidad base de galope (u/s)

// Turbos: v = extra sobre la velocidad máxima, t = segundos. El nivel 1 sale de cosas pequeñas; el 3, de un derrape largo o la salida perfecta.
export const TURBOS = { 1: { v: 0.24, t: 0.8 }, 2: { v: 0.34, t: 1.3 }, 3: { v: 0.44, t: 2.0 } };
export const UMBRAL_DERRAPE = [0.6, 1.35, 2.4]; // carga (s) de chispas azules, naranjas y moradas
export const MAX_HERRADURAS = 10, VEL_HERRADURA = 0.008; // cada herradura: +0,8 % de velocidad (10 = +8 %)
export const COMBO_T = 5, COMBO_MAX = 9; // el combo se corta tras 5 s sin hacer nada bonito
// Puntos de Spin que da cada acción de estilo (se multiplican por el combo: 1 + 0,12 por eslabón)
export const ESTILO = {
  salida: ['¡Salida perfecta!', 0.03], derrape: ['Derrape', 0.022], valla: ['Salto limpio', 0.02], truco: ['¡Giro de acero!', 0.035], rampa: ['Vuelo', 0.015],
  roce: ['¡Por los pelos!', 0.018], rebufo: ['Rebufo', 0.018], adelanto: ['Adelantamiento', 0.012], reguero: ['Reguero completo', 0.02], barranco: ['¡Salto del barranco!', 0.05], golpe: ['Empujón', 0.015], derribo: ['¡Derribo!', 0.03],
};

export function reiniciarFlujo(r) {
  r.turbo = null; r.der = null; r.derVis = 0; r.herr = 0; r.herrTotal = 0; r.combo2 = { n: 0, t: 0, mejor: 0 }; r.draftT = 0; r.salida = null; r.nDerrapes = 0; r.nVallas = 0; r.flujo = r.flujo || []; r.flujo.length = 0;
}
const avisar = (r, que, extra) => { const f = (r.flujo ||= []); if (f.length < 64) f.push({ que, ...extra }); };

export function darTurbo(r, nivel, origen = '') {
  if (r.rasgo === 'mountain_tim' && (origen === 'valla' || origen === 'rampa' || origen === 'lanzador')) nivel = Math.min(3, nivel + 1);
  const T = TURBOS[nivel]; if (!T) return;
  const a = r.turbo; // no se acumulan: manda el mejor y se alarga hasta su duración
  r.turbo = a && a.v > T.v ? { ...a, t: Math.max(a.t, T.t) } : { v: T.v, t: Math.max(T.t, a?.t || 0), dur: T.t, nivel };
  r.speed = Math.max(r.speed, vmaxDe(r.def) * (r.mods?.vel ?? 1) * (1 + T.v * 0.55)); // el tirón se nota en el acto
  avisar(r, 'turbo', { nivel, origen });
}
export const multTurbo = r => (r.turbo ? 1 + r.turbo.v * Math.min(1, r.turbo.t / 0.35) : 1); // los últimos 0,35 s se apagan suave
export const multHerraduras = r => 1 + VEL_HERRADURA * (r.herr || 0);

// Combo de estilo: encadenar acciones distintas (o repetidas) antes de COMBO_T s. → fracción de Spin ganada.
export function estilo(r, que) {
  const E = ESTILO[que]; if (!E) return 0;
  const c = (r.combo2 ||= { n: 0, t: 0, mejor: 0 }); c.n = c.t > 0 ? Math.min(COMBO_MAX, c.n + 1) : 1; c.t = COMBO_T; c.mejor = Math.max(c.mejor, c.n);
  avisar(r, 'estilo', { texto: E[0], n: c.n, id: que });
  return E[1] * (1 + 0.12 * (c.n - 1));
}
export function romperCombo(r) { if (r.combo2) { r.combo2.n = 0; r.combo2.t = 0; } }

export const nivelDerrape = t => (t >= UMBRAL_DERRAPE[2] ? 3 : t >= UMBRAL_DERRAPE[1] ? 2 : t >= UMBRAL_DERRAPE[0] ? 1 : 0);
export const puedeDerrapar = (r, giro) => !r.der && !(r.y > 0) && !r.finished && !r.fx?.stun && !(r.tropiezo > 0.3) && Math.abs(giro) > 0.2 && r.speed > 0.5 * vmaxDe(r.def);
// Avanza el derrape. Devuelve la velocidad de giro (rad/s) que sustituye al giro normal, o null si no derrapa.
export function pasoDerrape(r, input, dt, manejo) {
  if (!r.der) { if (input.derrape && puedeDerrapar(r, input.giro)) { r.der = { dir: Math.sign(input.giro), t: 0, nivel: 0 }; avisar(r, 'derrape', {}); } else return null; }
  const d = r.der;
  if (!input.derrape || r.finished || r.fx?.stun || r.tropiezo > 0.3 || r.speed < 0.35 * vmaxDe(r.def)) { // soltar = turbo; chocar o frenarse = nada
    const n = r.fx?.stun || r.tropiezo > 0.3 || r.speed < 0.35 * vmaxDe(r.def) ? 0 : d.nivel; r.der = null;
    if (n) { r.nDerrapes = (r.nDerrapes || 0) + 1; darTurbo(r, n, 'derrape'); if (r.rasgo === 'johnny' && r.st) { const k = 1 - 0.22 * n; r.st.cd *= k; if (r.st.cds) { r.st.cds[1] *= k; r.st.cds[2] *= k; } avisar(r, 'rasgo', { texto: 'Recarga' }); } r.spinPend = (r.spinPend || 0) + estilo(r, 'derrape'); }
    return null;
  }
  const k = Math.max(-1, Math.min(1, input.giro * d.dir)); // +1 = hacia dentro, −1 = abriendo
  if (!(r.y > 0)) d.t += dt * (r.rasgo === 'gyro' ? 1.4 : 1) * (0.9 + 0.35 * Math.max(0, k) + 0.25 * Math.min(0, k));
  const n = nivelDerrape(d.t); if (n > d.nivel) { d.nivel = n; avisar(r, 'chispa', { nivel: n }); }
  return d.dir * (0.62 + (k > 0 ? 0.8 * k : 0.48 * k)) * (manejo / 1.95);
}

// Salida: pulsar justo antes del «¡YA!» (count = segundos que faltan). Sin castigo por pulsar antes: solo cuenta la última pulsación.
export const nivelSalida = c => (c === null || c === undefined ? 0 : c <= 0.35 ? 2 : c <= 0.85 ? 1 : 0); // 2 = perfecta
export const SALIDA = { 1: { v: 0.05, t: 0.5, rueda: 0.15 }, 2: { v: 0.1, t: 1, rueda: 0.27 } };
export function salir(r) {
  const n = nivelSalida(r.salida); r.salida = null; if (!n) return 0;
  // Empujoncito, no cohete: arrancas ya rodando y con un turbo corto y flojo (antes salías a tope de golpe y dejabas atrás a todos)
  const S = SALIDA[n]; r.turbo = { v: S.v, t: S.t, dur: S.t, nivel: 1, suave: true }; r.speed = Math.max(r.speed, vmaxDe(r.def) * S.rueda); avisar(r, 'turbo', { nivel: n, origen: 'salida' }); if (n === 2) r.spinPend = (r.spinPend || 0) + estilo(r, 'salida'); return n;
}

// Rebufo con impulso: 1,3 s pegado detrás de un rival = turbo.
export const REBUFO_T = 1.3;
export function pasoRebufo(r, dt) {
  if (r.draft && r.speed > 10) { r.draftT = (r.draftT || 0) + dt * (r.rasgo === 'norisuke' ? 2 : 1); if (r.draftT >= REBUFO_T) { r.draftT = r.rasgo === 'norisuke' ? -1.2 : -2.5; darTurbo(r, 1, 'rebufo'); r.spinPend = (r.spinPend || 0) + estilo(r, 'rebufo'); } }
  else r.draftT = r.draftT < 0 ? Math.min(0, r.draftT + dt) : Math.max(0, (r.draftT || 0) - 2 * dt);
}
export function pasoFlujo(r, dt) {
  if (r.turbo && (r.turbo.t -= dt) <= 0) r.turbo = null;
  const c = r.combo2; if (c && c.t > 0 && (c.t -= dt) <= 0) { c.t = 0; c.n = 0; }
  const obj = r.der ? r.der.dir * 0.66 : 0; r.derVis = (r.derVis || 0) + (obj - (r.derVis || 0)) * Math.min(1, 9 * dt);
}
export function sumarHerradura(r) { if (r.rasgo === 'pocoloco' && Math.random() < 0.16) { r.herrTotal = (r.herrTotal || 0) + 3; r.herr = Math.min(MAX_HERRADURAS, (r.herr || 0) + 3); r.spinPend = (r.spinPend || 0) + 0.02; avisar(r, 'rasgo', { texto: '¡×4!' }); } r.herrTotal = (r.herrTotal || 0) + 1; r.herr = Math.min(MAX_HERRADURAS, (r.herr || 0) + 1); r.stamina = Math.min(1, r.stamina + 0.015); r.spinPend = (r.spinPend || 0) + 0.004; avisar(r, 'herradura', { n: r.herrTotal }); }
export function perderHerraduras(r, n = 3) { if (r.rasgo === 'magent') return 0; const q = Math.min(r.herr || 0, n); if (q) { r.herr -= q; avisar(r, 'pierde', { n: q }); } return q; }
