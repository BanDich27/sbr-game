// Une la carrera en red con la pantalla: aviso de espera, lista de quién falta, botones de resultados y paso a la siguiente etapa.
import { leerSesion, abrirSala, prepararCarrera, guardarSesion, olvidarSesion } from '../red/sesion.js';
import { RedCarrera } from '../red/carrera.js';
import { participantes } from '../red/sala.js';
import { elegirRivales } from '../race/rapida.js';
import { ULTIMA_ETAPA_CAMPEONATO } from '../race/stageRun.js';
export function crearCarreraRed() {
  const s = leerSesion(); if (!s?.E || s.E.fase !== 'carrera' || !s.E.jugadores.some(j => j.id === s.id)) return null;
  let red, yendo = false, fiesta = false, caido = false, btn = null, hud = null; const el = document.createElement('div'); el.id = 'red-aviso'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:calc(var(--pie, 50px) + 116px);transform:translateX(-50%);z-index:8;max-width:min(92vw,520px);width:max-content;box-sizing:border-box;padding:9px 18px;border-radius:12px;background:#1d1526e0;color:#fff6e2;font:800 18px/1.3 Barlow,sans-serif;text-align:center;pointer-events:none;display:none'; document.body.appendChild(el);
  const sala = abrirSala(s, m => red?.recibe(m), e => { caido = e === 'caido'; }); sala.yo ||= { ...s.E.jugadores.find(j => j.id === s.id) }; red = new RedCarrera({ sala });
  const recarga = () => { if (yendo) return; yendo = true; guardarSesion({ codigo: s.codigo, id: s.id, ficha: sala.yo, E: sala.E }); if (sala.E.fase === 'carrera' && sala.dentro()) prepararCarrera(sala.E, s.id); else { sessionStorage.removeItem('sbrPlayer'); sessionStorage.removeItem('sbrCamp'); } setTimeout(() => location.reload(), 500); };
  const pinta = () => { if (btn) red.pintaSiguiente(btn); };
  sala.alCambiar(E => { if (!E || fiesta) return; if (E.partida !== red.n || (E.fase === 'sala' && red.finAplicado) || !sala.dentro()) recarga(); else pinta(); });
  sala.canal.abrir(); sala.canal.insiste = true; const tic = setInterval(() => { red.latido(); pinta(); }, 1000);
  addEventListener('pagehide', () => { clearInterval(tic); });
  const ultima = () => s.E.cfg.modo === 'campeonato' && s.E.camp.etapaActual >= ULTIMA_ETAPA_CAMPEONATO, esCamp = s.E.cfg.modo === 'campeonato';
  Object.assign(red, {
    cfg: s.E.cfg, orden: participantes(s.E, elegirRivales), apodos: Object.fromEntries(s.E.jugadores.map(j => [j.corredor, j.nombre])), trajes: Object.fromEntries(s.E.jugadores.map(j => [j.corredor, j.traje])),
    unir(h, camp, ceremonia) { hud = h; h.red = red; red.camp = camp; red.ceremonia = ceremonia; },
    pintaSiguiente(b) { btn = b; const m = sala.mando(); if (ultima()) { b.textContent = 'Ver la ceremonia'; b.disabled = false; } else { b.disabled = !m; const quien = sala.E.jugadores.find(j => j.id === sala.anfitrion())?.nombre; b.textContent = m ? (esCamp ? 'Siguiente etapa' : 'Volver a la sala') : 'Esperando a ' + (quien || 'la sala') + '…'; } b.style.opacity = b.disabled ? 0.6 : 1; },
    siguiente(res) {
      if (ultima()) { fiesta = true; red.fuera = true; red.camp.registrar(res); red.ceremonia(red.camp, red.apodos, () => { fiesta = false; if (sala.mando() && sala.E.fase === 'carrera') sala.aSala(); if (sala.E.fase === 'sala' || sala.E.partida !== red.n) recarga(); else { sala.E = { ...sala.E, fase: 'sala' }; recarga(); } }, () => red.salir()); return; }
      if (!sala.mando()) return; if (esCamp) { red.camp.registrar(res); sala.siguiente(red.camp.toJSON()); } else sala.aSala();
    },
    salir() { yendo = true; sala.salir(); olvidarSesion(); setTimeout(() => location.reload(), 350); },
    // Texto de estado, una vez por fotograma
    aviso(race, vuelo) {
      let t = ''; const f = red.faltan().map(j => j.nombre);
      if (caido) t = 'Se ha cortado la conexión. Reconectando…'; else if (race.state === 'cuenta' && red.T === null && !(vuelo > 0)) t = f.length ? 'Esperando a ' + f.join(', ') + '…' : 'Preparando la salida…';
      else if (race.state !== 'cuenta' && !red.finAplicado) { const q = red.quedan(), l = red.enPista().filter(r => r !== race.racers[0]).map(r => r.apodo); if (race.racers[0].finished) t = l.length ? 'En carrera: ' + l.join(', ') + (q !== null ? ' · cierra en ' + Math.ceil(q) + ' s' : '') : 'Contando tiempos…'; else if (q !== null && q < 30) t = 'La carrera se cierra en ' + Math.ceil(q) + ' s'; }
      if (el._t !== t) { el._t = t; el.textContent = t; el.style.display = t ? 'block' : 'none'; }
    },
  }); return red;
}
