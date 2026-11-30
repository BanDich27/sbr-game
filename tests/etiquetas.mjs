const { colocarEtiquetas, abrev, nombreCorto, topeVisibles } = await import('../src/ui/etiquetas.js');
const fail = m => { console.error('FALLO etiquetas:', m); process.exit(1); };
const r = colocarEtiquetas([{ x: 100, y: 100, w: 90, h: 18, dist: 20 }, { x: 110, y: 100, w: 90, h: 18, dist: 10 }, { x: 105, y: 100, w: 90, h: 18, dist: 30 }, { x: 108, y: 100, w: 90, h: 18, dist: 40 }]);
if (r[1].dy !== 0 || r[0].dy !== 18 || r[2].dy !== 36) fail(JSON.stringify(r));
if (!r[3].oculta) fail('la cuarta debe ocultarse (máx. 2 pasos)');
if (colocarEtiquetas([{ x: 0, y: 0, w: 90, h: 18, dist: 1 }, { x: 500, y: 0, w: 90, h: 18, dist: 2 }]).some(p => p.dy || p.oculta)) fail('sin solape no se mueven');
if (abrev('Ball Breaker') !== 'Ball' || abrev('Cortito') !== 'Cortito' || abrev('Superlargonombre') !== 'Superla.') fail('abrev ' + abrev('Ball Breaker'));
if (nombreCorto({ nombre: 'Norisuke Higashikata' }) !== 'Norisuke') fail('nombreCorto');
console.log('OK: etiquetas sin solape y textos abreviados');
{ const { STANDS } = await import('../src/data/stands.js'); const { movimientosDe } = await import('../src/data/stands.js').catch(() => ({}));
  const nombres = Object.values(STANDS).flatMap(s => [s.nombre, ...(s.extra || []).map(m => m.nombre), s.definitivo?.nombre].filter(Boolean));
  for (const n of nombres) { const a = abrev(n, 9); if (a.length > 10) { console.error('FALLO etiquetas: abreviado largo', n, a); process.exit(1); } }
  console.log('OK: abreviados de movimientos reales (' + nombres.length + ')'); }
{ const t = topeVisibles([{ dist: 30 }, { dist: 5 }, { dist: 20 }, { dist: 10 }, { dist: 40 }], 3);
  if (t.visibles.map(x => x.dist).join() !== '5,10,20' || t.ocultos.length !== 2) { console.error('FALLO etiquetas: topeVisibles'); process.exit(1); }
  console.log('OK: topeVisibles las más cercanas'); }
