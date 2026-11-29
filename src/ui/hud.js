import { fmt } from '../race/race.js';
const css = `#hud{position:fixed;inset:0;pointer-events:none;color:#fff;font:bold 18px sans-serif;text-shadow:0 0 4px #000}
#hud>div{position:absolute}#h-st{top:10px;left:12px}#h-t{top:10px;right:12px;font-size:26px}
#h-pos{top:44px;right:12px;font-size:30px}#h-vel{bottom:44px;right:14px;font-size:28px}
#h-bar{bottom:16px;left:12px;width:240px;height:16px;border:2px solid #fff;background:#0006}
#h-bar i{display:block;height:100%;background:#3c3;transition:background .2s}
#h-cnt{top:35%;left:0;right:0;text-align:center;font-size:90px}
#h-res{inset:0;display:none;background:#000b;pointer-events:auto;text-align:center;padding-top:60px}
#h-res table{margin:16px auto;font-size:20px}#h-res td{padding:3px 18px}#h-res button{font:inherit;margin:8px;padding:8px 18px;cursor:pointer}`;
export class Hud {
  constructor(stageName, onRepeat) {
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    const old = document.getElementById('hud'); if (old) old.remove();
    this.el = document.createElement('div'); this.el.id = 'hud';
    this.el.innerHTML = `<div id="h-st">${stageName}</div><div id="h-t"></div><div id="h-pos"></div>
<div id="h-vel"></div><div id="h-bar"><i></i></div><div id="h-cnt"></div>
<div id="h-res"><h1>Resultados</h1><table></table><button id="h-rep">Repetir</button><button id="h-menu">Menú</button></div>`;
    document.body.appendChild(this.el);
    const q = id => this.el.querySelector(id);
    this.t = q('#h-t'); this.pos = q('#h-pos'); this.vel = q('#h-vel'); this.bar = q('#h-bar i');
    this.cnt = q('#h-cnt'); this.res = q('#h-res'); this.table = q('table'); this.shown = false;
    q('#h-rep').onclick = onRepeat; q('#h-menu').onclick = () => { sessionStorage.removeItem('sbrPlayer'); location.reload(); };
  }
  update(race, player) {
    this.t.textContent = fmt(race.time);
    this.pos.textContent = `${race.position(player)}º / ${race.racers.length}`;
    this.vel.textContent = `${Math.round(Math.max(0, player.speed) * 3.6)} km/h`;
    this.bar.style.width = `${player.stamina * 100}%`;
    this.bar.style.background = player.exhausted ? '#c33' : player.sprinting ? '#fc3' : '#3c3';
    this.cnt.textContent = race.label;
    if (race.state === 'resultados' && !this.shown) {
      this.shown = true; this.res.style.display = 'block';
      this.table.innerHTML = race.results().map((r, i) =>
        `<tr><td>${i + 1}º</td><td>${r.def.nombre}</td><td>${r.finished ? fmt(r.time) : '—'}</td></tr>`).join('');
    }
  }
}
