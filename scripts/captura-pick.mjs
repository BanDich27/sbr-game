// Identifica qué objeto hay bajo un punto de pantalla (revisión visual). Uso: ETAPA=3 node scripts/captura-pick.mjs t lado off px py
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
const server = await createServer({ server: { port: 5184, strictPort: false }, logLevel: 'error' });
await server.listen(); const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath: ['/usr/bin/google-chrome'].find(existsSync), args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(e => { sessionStorage.setItem('sbrPlayer', 'johnny'); sessionStorage.setItem('sbrModo', 'rapida'); sessionStorage.setItem('sbrEtapa', e); }, process.env.ETAPA || '3');
  await page.addInitScript(() => addEventListener('blur', e => e.stopImmediatePropagation(), true));
  await page.goto(base + '?debug&sinpres');
  await page.waitForFunction(() => document.querySelector('#h-cnt')?.textContent.includes('YA'), null, { timeout: 120000 });
  const [t, lado, off, px, py, giro = 0] = process.argv.slice(2).map(Number);
  await page.evaluate(([t, lado, off, giro]) => { const s = window.__sbr, tr = s.track, p = s.player, a = tr.pointAt(t), b = tr.pointAt(Math.min(1, t + 0.003)), l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    p.x = a.x - (b.z - a.z) / l * lado * off; p.z = a.z + (b.x - a.x) / l * lado * off; p.speed = 0; p.heading = Math.atan2(b.x - a.x, b.z - a.z) + giro * Math.PI / 180; }, [t, lado, off, giro]);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'capturas/pick.png' });
  const r = await page.evaluate(([px, py]) => { const { scene, camera } = window.__sbr; const out = [];
    const v = new camera.position.constructor(px / 640 - 1, 1 - py / 360, 0.5).unproject(camera).sub(camera.position).normalize();
    const M = camera.matrixWorld.clone();
    scene.traverse(o => { if (!o.geometry) return; let vis = true; for (let q = o; q; q = q.parent) vis &&= q.visible; if (!vis) return; o.geometry.computeBoundingSphere(); const n0 = o.isInstancedMesh ? o.count : 1;
      for (let i = 0; i < n0; i++) { const bs = o.geometry.boundingSphere.clone(); if (o.isInstancedMesh) { o.getMatrixAt(i, M); bs.applyMatrix4(M); } bs.applyMatrix4(o.matrixWorld);
      const w = bs.center.clone().sub(camera.position), tt = w.dot(v); if (tt < 0) continue; const d2 = w.lengthSq() - tt * tt; if (d2 < bs.radius * bs.radius && bs.radius > 0.5) {
        let n = [], q = o; while (q) { n.push((q.name || q.type) + (q.userData?.tipo ? ':' + q.userData.tipo : '')); q = q.parent; }
        out.push(`${n.join('<')} geo=${o.geometry.type} r=${bs.radius.toFixed(1)} c=${bs.center.toArray().map(x => x.toFixed(0))} col=${o.material?.color?.getHexString?.()} inst=${o.isInstancedMesh ? i : ''} y=${o.position.y}`); } } });
    return out; }, [px, py]);
  console.log(r.join('\n'));
} finally { await browser.close(); await server.close(); }
