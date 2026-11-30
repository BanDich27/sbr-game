// Capturas de los efectos de rol (J7: nube de carne, señuelo, fantasma, revelar, pantalla tapada) o de una rampa (PASO=rampa).
// PASO=url URLS='?galeria&stands&id=d4c ?galeria&id=gyro&cerca' captura cada URL en u0.png, u1.png…
// Uso: node scripts/captura-rol.mjs  [OUT=dir PASO=rol|rampa JUG=id ETAPA=n]  -> capturas/rol.png, tapado.png, tras.png
import { createServer } from 'vite';
import { chromium } from 'playwright';
const OUT = process.env.OUT || 'capturas', PASO = process.env.PASO || 'rol';
const server = await createServer({ server: { port: 5181, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.addInitScript(([j, e]) => { sessionStorage.setItem('sbrPlayer', j); sessionStorage.setItem('sbrModo', e ? 'rapida' : 'campeonato'); if (e) sessionStorage.setItem('sbrEtapa', e); }, [process.env.JUG || 'johnny', process.env.ETAPA || '']);
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  if (PASO === 'url') { for (const [i, u] of (process.env.URLS || '').split(' ').filter(Boolean).entries()) { await page.goto(base + u); await page.waitForTimeout(+process.env.ESPERA || 3500); await page.screenshot({ path: OUT + '/u' + i + '.png' }); } throw 0; }
  await page.goto(base + '?debug&sinpres' + (process.env.Q || ''));
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 90000 });
  await page.keyboard.down('KeyW'); await page.waitForTimeout(2500);
  if (PASO === 'rol') {
    await page.evaluate(() => { const R = window.__sbr.race(), p = window.__sbr.player, o = R.obstaculos.find(o => o.z > p.z + 60) || R.obstaculos[3]; p.x = o.x + 2; p.z = o.z - 30; });
    await page.waitForTimeout(600);
    const a0 = await page.evaluate(() => [window.__sbr.player.x, window.__sbr.player.z]); await page.waitForTimeout(800);
    console.log(await page.evaluate(([x0, z0]) => { const s = window.__sbr, R = s.race(), p = s.player, S = R.stands, L = Math.hypot(p.x - x0, p.z - z0) || 1, hx = (p.x - x0) / L, hz = (p.z - z0) / L;
      const riv = R.racers.find(r => r !== p);
      S.trampas.push({ x: p.x + hx * 22 + hz * 3, z: p.z + hz * 22 - hx * 3, r: 4, t: 20, owner: riv, manejoMult: 0.5, dur: 2.5 });
      S.senuelos.push({ x: p.x + hx * 12 - hz * 4, z: p.z + hz * 12 + hx * 4, t: 20, owner: riv });
      riv.x = p.x + hx * 14 + hz * 5; riv.z = p.z + hz * 14 - hx * 5; S.add(riv, { tipo: 'fantasma', restante: 20 });
      S.add(p, { tipo: 'revelar', restante: 20 }); return 'obst ' + R.rejilla.cerca(p.x, p.z, 45).length + ' h ' + p.heading + ' ' + hx + ',' + hz; }, a0));
    await page.keyboard.up('KeyW'); await page.waitForTimeout(1200);
    await page.screenshot({ path: OUT + '/rol.png' });
    await page.evaluate(() => { window.__sbr.player.tapado = 2; }); await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + '/tapado.png' }); await page.waitForTimeout(2500); await page.screenshot({ path: OUT + '/tras.png' });
  } else {
    await page.evaluate(() => { const s = window.__sbr, R = s.race(), p = s.player, q = R.rampas?.[0]; if (q) { p.x = q.x - Math.sin(q.heading) * 22; p.z = q.z - Math.cos(q.heading) * 22; p.heading = q.heading; } });
    await page.waitForTimeout(700); await page.screenshot({ path: OUT + '/rampa.png' }); await page.waitForTimeout(900); await page.screenshot({ path: OUT + '/rampa2.png' });
    await page.waitForTimeout(3000); await page.screenshot({ path: OUT + '/carrera2.png' });
  }
} catch (e) { if (e !== 0) throw e; } finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
