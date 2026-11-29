# Stands como figuras fantasmales (directiva 2026-11-29, tareas G6-G11)

Sustituye `FIGURAS` de `src/render/standFx.js` por un módulo `src/render/standFiguras.js` (mismas claves) con figuras más fieles y animadas. `standFx.js` solo las instancia, coloca y anima.

## G6 Base común
- Material fantasmal compartido por color: `MeshToonMaterial({ color, transparent: true, opacity: 0.6, emissive: aura, emissiveIntensity: 0.6, depthWrite: false })` + una "cáscara" de aura: el mismo grupo escalado ×1.08 con `MeshBasicMaterial` aditivo `side: BackSide`, opacidad 0.25 (solo en calidad alta; respeta `opts.calidad`).
- Cada figura exporta `{ build(v, nivel) → Group, anim(g, t, fase) }`. `fase` ∈ `'entra' | 'activo' | 'sale'`.
- Aparición: 0.25 s de fade + escala 0.3→1 + leve subida; salida: 0.3 s fade. Durante `activo`, idle flotante (±0.15 u) y la animación propia.
- Posición: junto al usuario, detrás y a la derecha del jinete (offset local (1.2, 0.8, -0.6)), girando con su `heading`; algunas figuras se colocan en otro sitio (ver abajo). Sigue al corredor cada frame.
- Duración visible: la del efecto o 1.2 s mínimo. Reutiliza la figura (pool por id) como ahora.
- `reducirDestellos`: sin cáscara aditiva y opacidad fija.

## G7 Tusk (Acts 1-4) según `nivel` (acto actual del Stand; si no existe, usa el acto de `standSystem`)
- Act 1: criatura pequeña rosada (~0.6 u) con cuerpo de gota, ojos grandes, antenas cortas y patrón de estrellas; se posa en el hombro.
- Act 2: algo mayor, más redondeado, con orificios/estrella en la frente.
- Act 3: humanoide pequeño (~1 u) con cabeza de casco puntiagudo y espirales.
- Act 4: humanoide alto (~2.4 u) musculado, rosado con estrellas, casco con remates en punta, puño alzado. Animación: rotación del dedo al disparar (disco de uña girando).

## G8 Scary Monsters (transformación)
- Al activar, el JINETE Diego se sustituye por un humanoide-raptor: cabeza alargada con hocico y dientes, cola rígida hacia atrás, piel verde con escamas (CanvasTexture), garras; mantiene casco con la "D" encogido. No hay figura aparte: oculta las piezas del jinete (`userData.jinete`) y muestra el modelo dino (construido una vez, mismo anclaje). Transición 0.3 s con aura verde. Los raptores pequeños que acompañan (opcional): 2 mini-dinos corriendo al lado.

## G9 D4C y 20th Century Boy
- D4C: humanoide esbelto azul claro con OREJAS DE CONEJO largas (2 conos aplastados con quiebro), cuerpo con patrón de cruces/rombos (CanvasTexture), ojos sin pupila, pose erguida con brazos cruzados; aparece "entre dos objetos" (destello en franjas verticales). Para el intercambio: la figura aparece junto al objetivo.
- 20th Century Boy: armadura completa que ENVUELVE a Magent (no figura aparte): placas en pecho, brazos, piernas y casco con visor, color gris azulado con brillo cian; Magent queda agachado. Mientras dure el bloqueo, el caballo y el jinete quedan dentro.

## G10 Hey Ya!, Cream Starter, Oh! Lonesome Me, Ball Breaker
- Hey Ya!: personaje pequeño (~0.5 u) verde con cabeza grande, en el hombro de Pocoloco, agitando brazos (animador); bocadillo "¡Hey Ya!" ya existente.
- Cream Starter: el spray en la mano de Hot Pants + nube rosada de carne en el chorro; figura pequeña opcional (lata con brazo). El efecto principal es la nube de partículas de carne rosa (pool) hacia `r.aim`.
- Oh! Lonesome Me: Mountain Tim y la víctima se "trocean" en segmentos unidos por la cuerda: aparición de 5-7 discos de cuerpo separados unidos por una línea; figura humanoide marrón con sombrero de vaquero hecho de cuerda.
- Ball Breaker: figura grande (~3 u) dorada, cuadrada, con casco de caballero y gran esfera en el pecho, saliendo de la esfera giratoria de Gyro; la esfera del proyectil con anillos de rotación dorados (ya existen).

## G11 Técnicas sin Stand
- Wekapipo (wrecking_ball): esfera de acero con 3 satélites + ondas de distorsión (anillos verdes) donde impacta; al rival afectado le "desaparece" el lado izquierdo (escala x del grupo en 0.5 durante el efecto, simbólico).
- Sandman (carrera_a_pie): estela de arena en remolinos y huellas que se desvanecen; al activar, frase de sonido con letras "ZZZ" flotantes.
- Norisuke (veterano/rebufo): estela de viento con líneas blancas y aura tenue azul; "ojo del veterano" (brillo en la kasa).

## Criterios de aceptación
- `?galeria&stands` muestra todas las figuras (Tusk con sus 4 Acts en fila, D4C, Scary Monsters dino, etc.) en fase `activo`.
- En carrera, la figura aparece semitransparente con aura de su color junto a su usuario, con entrada/salida y animación propias, para jugador y rivales.
- Sin mallas nuevas por frame (pool). Draw calls por figura ≤ 25 (fusiona lo estático).
- El bug "Color de proyectil perdido" y `visual.proyectil` se resuelven aquí si se tocan.
