// Capturas de una etapa desde posiciones del trazado (revisión visual del mapa abierto, M1g/M1e2/M3).
// Uso: ETAPA=3 node scripts/captura-pos.mjs meta:0.97:0:0 acant:0.5:-1:40:90 ...  (nombre:t:lado:off[:giro en grados])
// El jugador se coloca a `off` u del camino en el punto t (lado ±1) mirando hacia delante (+giro). Salida: capturas/pos-<nombre>.png
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
mkdirSync('capturas', { recursive: true });
const server = await createServer({ server: { port: 5183, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const exe = ['/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await page.addInitScript(e => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', e[1]); sessionStorage.setItem('sbrEtapa', e[0]); }, [process.env.ETAPA || '3', process.env.MODO || 'rapida']);
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  await page.goto(base + '?debug&sinpres');
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
  for (const arg of process.argv.slice(2)) {
    const [nombre, t, lado, off, giro = 0] = arg.split(':');
    if (t === 'pack') { // nombre:pack:segundos:distancia → espera y se pone detrás del grupo de rivales (MODO=eliminatoria)
      await page.waitForTimeout(+lado * 1000);
      await page.evaluate(([d]) => { const s = window.__sbr, p = s.player, rs = s.race().racers.filter(r => r !== p).sort((a, b) => a.t - b.t), r = rs[rs.length >> 1];
        p.x = r.x - Math.sin(r.heading) * d; p.z = r.z - Math.cos(r.heading) * d; p.heading = r.heading; p.speed = r.speed; }, [+off]);
      await page.waitForTimeout(400); await page.screenshot({ path: `capturas/pos-${nombre}.png` }); console.log('captura:', nombre);
      if (process.env.DIAG) console.log(await page.evaluate(() => { // desglose de mallas visibles por hijo de la escena (R1b)
        const sc = window.__sbr.scene, out = []; for (const c of sc.children) { let n = 0; c.traverse(o => { if (o.isMesh && o.visible) { let v = true; for (let q = o.parent; q; q = q.parent) if (!q.visible) v = false; if (v) n++; } }); out.push(n + ' ' + (c.type) + ' ' + (c.name || (c.children[0]?.type) || '') + ' h=' + c.children.length); }
        const g = sc.children.find(c => c.type === 'Group' && c.children.length === 4 && (() => { let n = 0; c.traverse(o => o.isMesh && n++); return n > 30; })()); const det = []; if (g) { const rec = (o, d) => { let n = 0; o.traverse(q => q.isMesh && n++); det.push(' '.repeat(d) + (o.name || o.type) + ' meshes=' + n + (o.isSkinnedMesh ? ' skinned' : '')); if (d < 4) o.children.forEach(ch => rec(ch, d + 1)); }; rec(g, 0); }
        return out.sort((a, b) => parseInt(b) - parseInt(a)).slice(0, 3).join('\n') + '\n' + det.join('\n'); }));
      continue;
    }
    if (t === 'zona') { // R5: nombre:zona:i:distancia → a `distancia` u de la zona de evento i, mirándola (y alzado: ALTO)
      await page.evaluate(([i, d]) => { const s = window.__sbr, p = s.player, z = s.race().zonas.lista[i], a = s.track.pts.reduce((m, q) => (Math.hypot(q.x - z.x, q.z - z.z) < Math.hypot(m.x - z.x, m.z - z.z) ? q : m));
        const dx = (a.x - z.x) || 1, dz = a.z - z.z, l = Math.hypot(dx, dz); p.x = z.x + dx / l * d; p.z = z.z + dz / l * d; p.speed = 0; p.heading = Math.atan2(z.x - p.x, z.z - p.z); }, [+lado, +off]);
      await page.waitForTimeout(+process.env.ESPERA || 1500); await page.screenshot({ path: `capturas/pos-${nombre}.png` }); console.log('captura:', nombre);
      if (process.env.DIAG) console.log(await page.evaluate(([i]) => { const s = window.__sbr, p = s.player, z = s.race().zonas.lista[i]; return `zona ${z.tipo} (${z.x.toFixed(0)}, ${z.z.toFixed(0)}) estado ${z.estado} · jugador (${p.x.toFixed(0)}, ${p.z.toFixed(0)}) · cámara (${s.camera?.position.x.toFixed(0)}, ${s.camera?.position.z.toFixed(0)})`; }, [+lado]));
      continue;
    }
    await page.evaluate(([t, lado, off, giro]) => { const s = window.__sbr, tr = s.track, p = s.player, a = tr.pointAt(t), b = tr.pointAt(Math.min(1, t + 0.003)), l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      p.x = a.x - (b.z - a.z) / l * lado * off; p.z = a.z + (b.x - a.x) / l * lado * off; p.speed = 0; p.heading = Math.atan2(b.x - a.x, b.z - a.z) + giro * Math.PI / 180; }, [+t, +lado, +off, +giro]);
    await page.waitForTimeout(+process.env.ESPERA || 1500);
    await page.screenshot({ path: `capturas/pos-${nombre}.png` }); console.log('captura:', nombre);
  }
} finally { console.log(errs.join('\n') || 'sin errores'); await browser.close(); await server.close(); }
