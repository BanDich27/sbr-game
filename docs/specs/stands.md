# Spec: sistema de Stands y técnicas

## Lista final (Director, 2026-11-29)
Corredores (habilidad activa, tecla **E**): Tusk (Johnny), Ball Breaker (Gyro), Scary Monsters (Diego), Oh! Lonesome Me (Mountain Tim), Cream Starter (Hot Pants), Hey Ya! (Pocoloco), 20th Century Boy (Magent), **D4C (Funny Valentine)** — directiva 2026-11-29: Valentine corre.
Peligros de etapa (antagonistas que no corren): Mandom (Ringo, Etapa 4), Catch the Rainbow (Blackmore, Etapa 3).
Sin Stand del Top 10 → técnicas: Sandman (Carrera a pie, pasiva), Wekapipo (Wrecking Ball, activa), Norisuke (Rebufo del veterano, pasiva).
Datos en `src/data/stands.js` (no duplicar números en el código).

## Núcleo (`stands/standSystem.js`)
- Por corredor: `{id, cooldownRestante, efectosActivos:[{tipo, restante, params}]}`.
- `activar(racer, race)`: si cooldown 0 → aplica efecto, pone cooldown. Grito en pantalla con el nombre del Stand (texto grande estilo cómic, 1 s).
- Primitivas: `speedMult` (multiplica vmax), `staminaRestore`, `stun` (vel.→0 y sin control N s), `invuln` (ignora stun/pull/zonas), `projectile` (esfera que viaja por la pista hacia el rival inmediatamente delante, 60 u/s, impacta si a < 2 u; si no hay rival en 80 u se pierde), `pull` (interpola al jugador hacia el rival de delante si está a < alcance), `swap` (ver D4C), `rewind` (ver Mandom), `zone`.
- Lógica sin Three.js → test en Node: activar, cooldown, expiración.
- HUD: icono circular con color del Stand y barrido de cooldown.

## Detalle por Stand
- **Tusk**: Act = 1 + floor(progreso*4) (máx 4). Proyectil "uña" rosa; stun = porAct[act-1]. Act 4: el proyectil persigue al líder sin límite de distancia. HUD muestra "ACT n".
- **Ball Breaker**: lanza esfera de acero giratoria (estela dorada en espiral) + a sí mismo speedMult 1.3 durante 2 s.
- **Scary Monsters**: Diego y caballo se tiñen de verde, aparecen escamas/cola (cono) y crece 15%; speedMult 1.35, sin gasto de resistencia, 5 s.
- **Oh! Lonesome Me**: cuerda troceada (segmentos separados) hasta el rival de delante; pull.
- **Cream Starter**: nube de partículas crema; +50% resistencia.
- **Hey Ya!**: figura pequeña animando junto a la cabeza; speedMult aleatorio ponderado (1.15/1.3/1.6) 3 s. Muestra "¡Puedes ganar!".
- **20th Century Boy**: armadura gris sobre el jinete; invuln 3 s con speedMult 0.4. Útil ante peligros.
- **D4C** (Valentine): "salto entre mundos". Si hay un rival delante a ≤ 30 u (distancia por pista, `Δt * track.length`), intercambia `x, z, heading, t, hint` con él (cada uno conserva su `speed` y resistencia). Valentine: invuln 1 s; rival: stun 0.5 s. Sin rival en alcance → no se gasta el cooldown (cooldown 16 s). Visual: destello azul/blanco en ambos puntos, figura del Stand (conejo humanoide azul con orejas largas y patrón de rombos) 1 s; banderita de barras y estrellas estilizada (sin texto) ondeando al activarse. Grito: "¡D4C!". Un proyectil o stun sobre Valentine durante la invuln no tiene efecto.
- **Wrecking Ball** (técnica): esfera de acero; el impactado gira con manejo x0.3 durante 2.5 s.
- **Carrera a pie** (Sandman): pasiva, gasto de resistencia x0.6 y sin penalización fuera de pista.
- **Rebufo del veterano** (Norisuke): pasiva, +15% vmax si va < 8 u detrás de otro corredor.

## Peligros de etapa (tarea posterior)
- **Catch the Rainbow**: zona de lluvia (partículas) con gotas suspendidas brillantes en la pista; tocar una = speedMult 0.5 durante 1 s. Etapa 3.
- **Mandom**: en una zona marcada aparece un reloj gigante; al pasar el líder por ella, TODOS vuelven a su posición de hace 6 s (guardar historial de posiciones/resistencia a 10 Hz). Flash sepia en pantalla. Una vez por carrera. Etapa 4.

## Visual común (`render/standFx.js`)
- Al activar: el Stand aparece 1 s detrás del usuario como figura semitransparente (`opacity 0.6`, emisivo = `visual.color`) + anillo de aura (`visual.aura`) que se expande. Formas simples según `visual.forma`.
- Pool de proyectiles/partículas reutilizables (sin crear mallas por frame).

## IA (cuándo usa cada uno)
Proyectiles/pull: rival delante a < 40 u. D4C: rival delante a ≤ 30 u y (último 40% de la carrera o ese rival es el líder). Velocidad: en recta y resistencia > 0.3. Cream Starter: resistencia < 0.3. 20th Century Boy: al entrar en zona de peligro o con proyectil acercándose.

## Criterios de aceptación
- Cada Stand activo funciona para jugador e IA, respeta cooldown y se reconoce por su efecto visual.
- Tests Node de standSystem (cooldown, expiración, Tusk Act por progreso).
