// Fotos rápidas de carrera: avanza la simulación sin dibujar (piloto automático) y solo dibuja los fotogramas pedidos.
// Uso: E=1,4 T=0,8,30 MODO=contrarreloj VW=1280 VH=720 OUT=capturas/x QUIEN=gyro node scripts/fotos.mjs  (T = segundos de carrera)
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const { OUT = 'capturas', MODO = 'exploracion', QUIEN = 'gyro', CAL = 'alta' } = process.env, W = +process.env.VW || 1280, H = +process.env.VH || 720;
const ES = (process.env.E || '1,2,3,4,5,6,7').split(',').map(Number), TS = (process.env.T || '0,6,25,50').split(',').map(Number); mkdirSync(OUT, { recursive: true });
const server = await createServer({ server: { port: 5190, strictPort: false }, logLevel: 'error' }); await server.listen();
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = new Set();
try {
  for (const e of ES) {
    const cx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: !!process.env.MOVIL, isMobile: !!process.env.MOVIL, deviceScaleFactor: 1 }), page = await cx.newPage();
    page.on('pageerror', x => errs.add('E' + e + ' ' + x.message)); page.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.add('E' + e + ' ' + m.text().slice(0, 300)));
    await page.addInitScript(([e, MODO, QUIEN, CAL]) => { addEventListener('blur', x => x.stopImmediatePropagation(), true); for (const st of [localStorage, sessionStorage]) for (const [k, v] of [['sbrPlayer', QUIEN], ['sbrModo', MODO], ['sbrEtapa', String(e - 1)], ['sbrDif', 'normal']]) st.setItem(k, v); if (!localStorage.getItem('sbrOpts')) localStorage.setItem('sbrOpts', JSON.stringify({ calidad: CAL, consejos: false })); localStorage.setItem('sbrPerfil', JSON.stringify({ tutorialHecho: true })); }, [e, MODO, QUIEN, CAL]);
    await page.goto(server.resolvedUrls.local[0] + '?debug&sinpres&sintope'); await page.waitForFunction(() => window.__sbr?.frame, null, { timeout: 90000 });
    const r = await page.evaluate(() => { const s = window.__sbr; s.renderer.setAnimationLoop(null); s.piloto(true); s._r = s.renderer.render.bind(s.renderer); s.clock.getDelta = () => 1 / 30; s.avanza = t => { s.renderer.render = () => {}; let n = 0; const fin = () => { const r = s.race(); return t <= 0 ? r.state === 'cuenta' && r.count <= 2.5 : r.state !== 'cuenta' && r.time >= t; }; while (!fin() && s.race().state !== 'resultados' && n++ < 9000) s.frame(); s.renderer.render = s._r; s.frame(); return [s.player.x | 0, s.player.z | 0, +s.race().time.toFixed(1), s.race().position(s.player), JSON.stringify(window.__perf || 0)].join(' '); }; return window.__carga?.total; });
    for (const t of TS) { const i = await page.evaluate(t => window.__sbr.avanza(t), t); await page.screenshot({ path: `${OUT}/e${e}-t${t}.png` }); console.log('E' + e, 't' + t, i); }
    await cx.close();
  }
} finally { console.log(errs.size ? 'ERRORES: ' + [...errs].slice(0, 6).join(' | ') : 'sin errores'); await b.close(); await server.close(); }
