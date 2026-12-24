// Tira de fotogramas seguidos (para ver movimiento, cámara y animación) o una foto suelta con código propio.
// Uso: E=1 T=10 N=8 PASO=0.12 MODO=campeonato QUIEN=gyro VW=960 VH=540 OUT=/tmp/x/nombre node scripts/peli.mjs
//      JS='código que se ejecuta al llegar a T (s = window.__sbr)'  TECLAS='KeyW,KeyA' (piloto apagado y teclas pulsadas)  DIF=facil|normal|dificil
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
const e = process.env, W = +e.VW || 960, H = +e.VH || 540, OUT = e.OUT || 'capturas/peli', N = +e.N || 1, PASO = +e.PASO || 0.12, Ts = String(e.T || '10').split(',').map(Number); mkdirSync(dirname(OUT), { recursive: true });
const server = await createServer({ server: { port: 5290, strictPort: false }, logLevel: 'error' }); await server.listen();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const errs = new Set();
try {
  const cx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: !!e.MOVIL, isMobile: !!e.MOVIL, deviceScaleFactor: 1 }), p = await cx.newPage();
  p.on('pageerror', x => errs.add(x.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.add(m.text().slice(0, 300)));
  await p.addInitScript(([et, modo, quien, cal, dif, extra]) => { addEventListener('blur', x => x.stopImmediatePropagation(), true); for (const st of [localStorage, sessionStorage]) for (const [k, v] of [['sbrPlayer', quien], ['sbrModo', modo], ['sbrEtapa', String(et - 1)], ['sbrDif', dif], ['sbrCamp', JSON.stringify({ etapaActual: et - 1, dificultad: dif })]]) st.setItem(k, v); localStorage.setItem('sbrOpts', JSON.stringify({ calidad: cal, consejos: false })); localStorage.setItem('sbrPerfil', JSON.stringify({ tutorialHecho: true })); if (extra) (0, eval)(extra); }, [+(e.E || 1), e.MODO || 'campeonato', e.QUIEN || 'gyro', e.CAL || 'alta', e.DIF || 'normal', e.ANTES || '']);
  await p.goto(server.resolvedUrls.local[0] + '?debug&sinpres&sintope'); await p.waitForFunction(() => window.__sbr?.frame, null, { timeout: 90000 });
  await p.evaluate(teclas => { const s = window.__sbr; s.renderer.setAnimationLoop(null); s.piloto(!teclas); s.clock.getDelta = () => 1 / 30; s._r = s.renderer.render.bind(s.renderer); window.__dbgOff?.();
    window.ve = (n, dibuja = 1) => { s.renderer.render = () => {}; for (let i = 0; i < n - 1; i++) s.frame(); if (dibuja) s.renderer.render = s._r; s.frame(); };
    window.hasta = t => { const q = s.race(); let n = 0; s.renderer.render = () => {}; while (n++ < 9000 && s.race().state !== 'resultados' && !(t <= 0 ? q.count <= 2.5 : q.state !== 'cuenta' && q.time >= t)) { if (teclas && q.state !== 'cuenta') for (const k of teclas.split(',')) s.keys[k] = true; s.frame(); } s.renderer.render = s._r; s.frame(); };
    window.info = () => { const q = s.player, R = s.race(); return 't' + R.time.toFixed(1) + ' x' + (q.x | 0) + ' z' + (q.z | 0) + ' v' + q.speed.toFixed(1) + ' P' + R.position(q) + ' cerca:' + R.racers.filter(o => o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 60).length + ' delante:' + R.racers.filter(o => o !== q && o.t > q.t && (o.t - q.t) * R.track.length < 60).length; };
    const st = document.createElement('style'); st.textContent = 'body>div[style*="monospace"]{display:none!important}'; document.head.appendChild(st);
  }, e.TECLAS || '');
  const lim = () => p.evaluate(() => new Promise(r => setTimeout(() => { for (const a of document.getAnimations()) try { if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish(); } catch {} requestAnimationFrame(() => r()); }, 60)));
  for (const T of Ts) {
    await p.evaluate(t => window.hasta(t), T); if (e.JS) { const r = await p.evaluate(js => { const s = window.__sbr; return (0, eval)('(async s=>{' + js + '})')(s); }, e.JS); if (r !== undefined) console.log(JSON.stringify(r)); }
    for (let i = 0; i < N; i++) { if (i) await p.evaluate(n => window.ve(n), Math.max(1, Math.round(PASO * 30))); if (e.LIMPIO !== '0') await lim(); await p.screenshot({ path: `${OUT}${Ts.length > 1 ? '-t' + T : ''}${N > 1 ? '-' + String(i).padStart(2, '0') : ''}.${e.FMT || 'png'}` }); if (i === 0 || i === N - 1) console.log('E' + (e.E || 1), 'T' + T, await p.evaluate(() => window.info())); }
  }
} finally { console.log(errs.size ? 'ERRORES: ' + [...errs].slice(0, 6).join(' | ') : 'sin errores'); await b.close(); await server.close(); }
