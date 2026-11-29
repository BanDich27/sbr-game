# P8 Calidad automática
- `opts.calidad`: `'auto'` (nuevo defecto) | `'alta'` | `'baja'`. `leerOpciones` acepta los tres; perfiles con `'alta'` guardado se respetan.
- En `game.js` con `'auto'`: media móvil de FPS (ya se calcula para `?debug`; calcúlala siempre, es barato). Si < 30 durante 5 s seguidos tras la cuenta atrás → aplica nivel bajo una sola vez por carrera y muestra el aviso «Calidad reducida para ir más fluido» 2 s.
- Nivel bajo = lo que hoy hace `'baja'` (pixelRatio 1, niebla 40/180) + impostor a 40 u (constante `DIST_LOD` en vez del 60 fijo) + `decor` al 60 % de instancias (`mesh.count`), + polvo al 50 %.
- No se vuelve a subir sola dentro de la carrera (evita oscilar). La siguiente carrera arranca en alta otra vez salvo que se haya bajado en las 2 últimas, entonces arranca en baja (guardar contador en `sessionStorage`).
- Test puro: función `decidirCalidad(muestras, estado)` en `src/options.js` o nuevo `src/calidad.js` con casos (FPS 25 durante 5 s → baja; picos sueltos no).
