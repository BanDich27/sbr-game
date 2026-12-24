// Fotos de los poderes, fotograma a fotograma y sin depender de la velocidad del equipo (reloj manual).
// Uso: JUGS='gyro diego' SLOTS=0,1,3 TS=2,8,16,30 E=4 VW=1280 VH=720 OUT=capturas node scripts/foto-poderes.mjs → <jugador>-s<slot>-f<fotograma>.png
import { createServer } from 'vite'; import { chromium } from 'playwright'; import { mkdirSync } from 'node:fs';
const { OUT = 'capturas', E = '4', MODO = 'eliminatoria' } = process.env, JUGS = (process.env.JUGS || 'gyro').split(' '), SLOTS = (process.env.SLOTS || '0,1,3').split(',').map(Number), TS = (process.env.TS || '2,8,16,30').split(',').map(Number); mkdirSync(OUT, { recursive: true });
const server = await createServer({ server: { port: 5194, strictPort: false }, logLevel: 'error' }); await server.listen();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = new Set();
try {
  for (const j of JUGS) {
    const cx = await b.newContext({ viewport: { width: +process.env.VW || 1280, height: +process.env.VH || 720 }, hasTouch: !!process.env.MOVIL, isMobile: !!process.env.MOVIL }), p = await cx.newPage();
    p.on('pageerror', e => errs.add(j + ' ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.add(j + ' ' + m.text().slice(0, 300)));
    await p.addInitScript(([j, E, MODO, CAL]) => { addEventListener('blur', x => x.stopImmediatePropagation(), true); for (const st of [localStorage, sessionStorage]) for (const [k, v] of [['sbrPlayer', j], ['sbrModo', MODO], ['sbrEtapa', String(E - 1)], ['sbrDif', 'normal']]) st.setItem(k, v); localStorage.setItem('sbrOpts', JSON.stringify({ calidad: CAL, consejos: false })); localStorage.setItem('sbrPerfil', JSON.stringify({ tutorialHecho: true })); }, [j, E, MODO, process.env.CAL || 'alta']);
    await p.goto(server.resolvedUrls.local[0] + '?debug&sinpres&sintope'); await p.waitForFunction(() => window.__sbr?.frame, null, { timeout: 90000 });
    await p.evaluate(() => { const s = window.__sbr; s.renderer.setAnimationLoop(null); s.piloto(true); s.clock.getDelta = () => 1 / 30; const r = s.renderer.render.bind(s.renderer), rc = s.pintar;
      window.pasa = n => { for (let i = 0; i < n; i++) { const ult = i === n - 1; if (!ult) s.renderer.render = () => {}; s.frame(); s.renderer.render = r; } };
      while (!(s.race().state === 'carrera' && s.race().time > 9)) { s.renderer.render = () => {}; s.frame(); } s.renderer.render = r; void rc; });
    for (const slot of SLOTS) {
      await p.evaluate(slot => { const s = window.__sbr, R = s.race(), q = s.player, S = R.stands; q.spin = 1; q.st.cd = 0; q.st.cds = [0, 0, 0]; q.stamina = 1; q.st.efectos = []; S.proyectiles.length = 0;
        const riv = R.racers.filter(o => o !== q && !o.eliminado); const poner = (o, d, l) => { o.x = q.x + Math.sin(q.heading) * d + Math.cos(q.heading) * l; o.z = q.z + Math.cos(q.heading) * d - Math.sin(q.heading) * l; o.heading = q.heading; o.speed = q.speed; o.st.efectos = []; o.st.cd = 9; o.st.cds = [9, 9, 9]; };
        const cuerpo = ['melee'].includes(q.st.def.rol); poner(riv[0], cuerpo ? 6 : 18, 1.5); poner(riv[1], cuerpo ? 10 : 24, -5); if (riv[2]) poner(riv[2], cuerpo ? 14 : 34, 6); q.t = Math.min(q.t, riv[0].t); q.aim = undefined; window.pasa(1);
        const kd = k => dispatchEvent(new KeyboardEvent('keydown', { code: k })); s.piloto(false); s.keys.KeyW = true; kd(['KeyE', 'KeyQ', '', 'KeyF'][slot]); }, slot);
      let f = 0; for (const t of TS) { await p.evaluate(n => window.pasa(n), t - f); f = t; if (process.env.ESPERA) await p.waitForTimeout(+process.env.ESPERA); await p.screenshot({ path: `${OUT}/${j}-s${slot}-f${t}.png` }); }
      await p.evaluate(() => { window.__sbr.piloto(true); window.pasa(70); });
    }
    console.log(j, await p.evaluate(() => JSON.stringify(window.__perf))); await cx.close();
  }
} finally { console.log(errs.size ? 'ERRORES: ' + [...errs].slice(0, 6).join(' | ') : 'sin errores'); await b.close(); await server.close(); }
