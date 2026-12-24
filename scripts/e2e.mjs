// S13/AA1: prueba de humo en navegador (fuera de `npm test`). Abre la carrera, salta la presentación, acelera 5 s,
// (E2E_MODO=jefes|semanal|eliminatoria… prueba otros modos) pulsa E/Q y falla si hay errores de consola o FPS = 0. Uso: npm run e2e  (requiere Chromium de Playwright).
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { RACERS } from '../src/data/racers.js';

const server = await createServer({ server: { port: 5179, strictPort: false }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const sistema = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p));
let exe; try { exe = existsSync(chromium.executablePath()) ? undefined : sistema; } catch { exe = sistema; }
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errores = []; let fps = 0; const modos = (process.env.E2E_MODO || 'campeonato').split(','); const resumenes = [];
const nuevaPagina = async (modo, init) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('response', r => { if (r.status() === 404) errores.push(`[${modo}] 404 ` + r.url()); });
  page.on('console', m => { if (m.text().startsWith('carga:')) console.log('[' + modo + '] ' + m.text());  if (m.type() === 'error' && !m.text().includes('404')) errores.push(`[${modo}] ` + m.text()); });
  page.on('pageerror', e => errores.push(`[${modo}] pageerror: ` + e.message));
  if (init) await page.addInitScript(init.fn, init.arg);
  await page.addInitScript(() => { if (!localStorage.getItem('sbrOpts')) localStorage.setItem('sbrOpts', JSON.stringify({ calidad: 'baja', cine: false })); }); // sin GPU, el acabado va a cámara lenta y las esperas no llegan
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true)); // en headless la ventana pierde el foco y el juego se pausaría
  return page;
};
// AA1: el menú principal: abre y cierra cada panel sin errores de página
async function probarMenu() {
  const page = await nuevaPagina('menu', { fn: () => { sessionStorage.removeItem('sbrPlayer'); }, arg: null });
  await page.goto(base); await page.waitForSelector('#menu', { timeout: 60000 });
  const n = await page.evaluate(() => document.querySelectorAll('#menu button').length);
  for (let i = 0; i < n; i++) {
    const info = await page.evaluate(i => { const b = [...document.querySelectorAll('#menu button')][i]; return b ? { id: b.id, txt: b.textContent, lista: !!b.closest('.lista') } : null; }, i);
    if (!info || info.id === 'go' || info.lista) continue;
    await page.evaluate(i => [...document.querySelectorAll('#menu button')][i]?.click(), i); await page.waitForTimeout(250);
    await page.evaluate(() => { document.querySelectorAll('#menu .cerrar, #menu [data-cerrar]').forEach(b => b.click()); });
  }
  resumenes.push(`menú: ${n} botones probados`); await page.close();
}
async function probarCarrera(modo) {
  console.log('e2e: probando', modo);
  let resumen = '';
  const final = modo === 'final', modoJuego = final ? 'campeonato' : modo === 'reto' ? 'rapida' : modo;
  const init = { fn: ([j, m, f, r]) => { sessionStorage.setItem('sbrPlayer', j); sessionStorage.setItem('sbrModo', m); if (r) sessionStorage.setItem('sbrReto', '1'); if (f) sessionStorage.setItem('sbrCamp', JSON.stringify({ dificultad: 'normal', etapaActual: 6, puntos: {}, tiempo: {}, semilla: 1 })); }, arg: [RACERS[0].id, modoJuego, final, modo === 'reto'] };
  const page = await nuevaPagina(modo, init);
  await page.goto(base + '?debug&sinpres');
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 90000 }); // carga + cuenta atrás (lenta con WebGL por software)
  await page.keyboard.down('KeyW');
  await page.keyboard.press('KeyE'); await page.keyboard.press('KeyQ');
  await page.waitForFunction(() => window.__sbr?.race?.().time > 3, null, { timeout: 120000 }).catch(e => { errores.push('carrera no arranca: ' + String(e.message).split('\n')[0]); }); // R6: por tiempo de carrera, no de reloj (con WebGL por software va a ~4 FPS y 5 s reales eran < 1 s de carrera: la repetición no tenía muestras)
  await page.keyboard.press('Tab');
  const abierto = await page.waitForFunction(() => [...document.querySelectorAll('canvas')].some(c => c.style.zIndex === '12'), null, { timeout: 8000 }).then(() => true, () => false); // QA-86: espera por condición
  if (!abierto) errores.push('el mapa (Tab) no se abre');
  await page.keyboard.press('Tab'); await page.waitForTimeout(300);
  fps = await page.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else res(n); }; requestAnimationFrame(f); }));
  await page.keyboard.up('KeyW');
  // Final de carrera: teletransporta al jugador a la meta, espera resultados (recompensas, némesis, contratos…) y prueba la repetición
  await page.evaluate(() => { const s = window.__sbr, m = s.track.meta, pl = s.player; if (s.race().arena) { pl.finished = true; pl.time = s.race().time; return; } /* arena: no hay meta, termina por asaltos */ pl.x = m.x; pl.z = m.z; pl.t = 0.999; });
  await page.waitForFunction(() => window.__sbr.race().state === 'resultados' && getComputedStyle(document.querySelector('#h-res')).display !== 'none', null, { timeout: 90000 }); // tras la celebración de la llegada (unos 3 s)
  await page.waitForTimeout(1500);
  // En resultados se muestran las tablas, la recompensa y el perfil se guarda (dólares/XP, contratos, pase) en localStorage
  const res = await page.evaluate(() => { let p = null; try { p = JSON.parse(localStorage.getItem('sbrPerfil')); } catch {} const h = document.querySelector('#h-res'), pr = document.querySelector('#h-prem'); return { visible: !!h && getComputedStyle(h).display !== 'none', filas: document.querySelectorAll('#h-res table tr').length, prem: pr?.textContent || '', perfil: p && { dolares: p.dolares, xp: p.xp, contratos: p.contratos, pase: p.pase } }; });
  if (!res.visible || !res.filas) errores.push(`[${modo}] los resultados no se muestran`);
  resumen = `recompensa «${res.prem.replace(/<[^>]*>/g, ' ').trim().slice(0, 60)}» perfil: ${res.perfil ? '$' + res.perfil.dolares + ' ' + res.perfil.xp + ' XP, contratos y pase guardados' : 'ninguno'}`;
  if (!res.prem.includes('+$')) errores.push(`[${modo}] sin recompensa en resultados: «${res.prem}»`);
  if (!res.perfil) errores.push(`[${modo}] sbrPerfil no se guarda en localStorage`);
  else {
    if (modo !== "rapida" && modo !== "reto" && !res.perfil.contratos) /* QA-199: la rápida no progresa contratos */  errores.push(`[${modo}] contratos no se guardan`);
    if (!res.perfil.pase) errores.push(`[${modo}] pase no se guarda`);
    if (['campeonato', 'eliminatoria', 'semanal'].includes(modo) && !(res.perfil.dolares > 0 && res.perfil.xp > 0)) errores.push(`[${modo}] dólares/XP no se guardan (${res.perfil.dolares}/${res.perfil.xp})`);
  }
  if (final) { // AA1: la última etapa lleva a la pantalla de campeón
    await page.evaluate(() => document.querySelector('#h-next')?.click());
    if (!(await page.waitForFunction(() => document.body.textContent.includes('CAMPEÓN'), null, { timeout: 30000 }).then(() => true, () => false))) errores.push('[final] no aparece la pantalla de campeón');
    await page.waitForTimeout(800); await page.evaluate(() => document.querySelector('.m')?.click()); await page.close(); return;
  }
  await page.evaluate(() => window.__sbr.iniciarRepeticion());
  if (!(await page.waitForFunction(() => !!window.__sbr.replay(), null, { timeout: 8000 }).then(() => true, () => false))) errores.push('la repetición no se inicia'); // QA-86
  await page.waitForTimeout(1500);
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  if (await page.evaluate(() => !!window.__sbr.replay())) errores.push('Esc no cierra la repetición');
  resumenes.push(`${modo}: ${resumen}`); await page.close();
}
try { for (const m of modos) { if (m === 'menu') await probarMenu(); else await probarCarrera(m); } } finally { await browser.close(); await server.close(); }
if (errores.length) { console.error('FALLO e2e: errores de consola:\n' + errores.join('\n')); process.exit(1); }
if (modos.some(m => m !== 'menu' && m !== 'final') && !(fps > 0)) { console.error('FALLO e2e: FPS = 0'); process.exit(1); }
console.log(`OK e2e [${modos.join(',')}]: sin errores de consola, ${fps} FPS; ${resumenes.join(' | ')}`);
