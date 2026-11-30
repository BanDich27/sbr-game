# Spec: Mapa abierto con relieve y meta grande (directiva 2026-11-30) — M0

Base existente (Fase 3, `mundo-abierto.md`): progreso por distancia restante al camino (`Track.restante`), terreno por zonas
(`terrain.js`: camino/agua/campo), límites `track.limites` (bbox + 250 u), suelo plano de 3000 × 3000, ríos con puente en el camino.
Lo que falta: **relieve** (colinas, acantilados, barrancos), **rutas** que se elijan por el terreno y no por el camino,
**progreso por distancia real a meta** (no al camino), **embudo final** y **meta de lado a lado**.

Activación gradual: `stage.abierto = true` (solo la etapa de prueba al principio). Sin la bandera todo sigue como hoy.
**Etapa de prueba: etapa 4 «Grandes Llanuras»** (la más ancha, relieve suave, un río) → luego el resto (M3, Director).

## 1. Relieve puro — `src/race/relieve.js` (sin Three, testeable)
`crearRelieve(stage, track)` → objeto con `altura(x, z)`, `pendiente(x, z, ang)` y `muro(x, z)` (true si no se puede pasar).
- Base: ruido de valor 2D con semilla `stage.id` (2 octavas, celda 120 u y 40 u). Amplitud por decor:
  playa 2 (dunas), desierto 6 (+ mesetas: `max(base, escalón)`), montana 22, llanura 5, pantano 0.6, invierno 14, ciudad 0.
- Formas colocadas a mano en `stage.relieve` (coordenadas en el marco del camino: `t`, `lado` ±1, `off` u desde el camino):
  - `colinas: [{ t, lado, off, r, h }]` → gaussiana (`h·exp(-d²/r²)`).
  - `acantilados: [{ t0, t1, lado, off, alto }]` → escalón de `alto` u en una banda de 6 u: pendiente > 1 → `muro`.
  - `barrancos: [{ t, lado, off, largo, ancho, hondo }]` → zanja; el fondo es transitable pero lento (barro).
- Aplanado: a < `ancho/2 + 4` del camino la altura se suaviza (mezcla con la media local) para que la cinta del camino no
  quede tapada (arregla también QA-87); salida (radio 40 u) y meta (radio 50 u) a altura 0; ríos: lecho a −1.5.
- Embudo: `stage.embudo = { desde: 0.88, ancho: 70 }` → a partir de `t ≥ desde`, todo lo que quede a > ancho/2 del camino
  sube como pared (cañón/valle/edificios) y es `muro`. Así los rivales se juntan al final.
- Coste: `altura` < 2 µs; se cachea en una rejilla de 4 u (Float32Array) al crear la etapa.

## 2. Física sobre relieve — `racer.js`
- `r.y = relieve.altura(r.x, r.z)` (suavizado 0.15 s); el modelo y la cámara usan `r.y`.
- Pendiente en la dirección de marcha `p = Δh/Δd`: cuesta arriba `vel ×= max(0.55, 1 − 0.9·p)`, `resist ×= 1 + 1.5·p`;
  cuesta abajo `vel ×= min(1.12, 1 − 0.4·p)`.
- `muro(x, z)` en la posición siguiente → no se avanza, `speed ×= 0.5`, empuje a lo largo de la pared (como el límite del mundo).
- Puentes: `stage.puentes: [{ rio, t, ancho: 6 }]` además del puente del camino; sobre el puente el terreno es `camino`.
  Fuera del puente el río sigue siendo vado lento (no muro), así se puede cruzar perdiendo tiempo.

## 3. Progreso por distancia real a meta — campo de distancias
`campoMeta(stage, track, relieve)` (puro, en `src/race/campoMeta.js`): rejilla de 8 u sobre `track.limites`;
Dijkstra/«fast marching» simple desde la línea de meta con coste por celda = `1 / velTerreno` (camino 1, campo 1/0.85,
agua 1/0.55, cuesta según pendiente, muro = ∞). `restante(x, z)` = interpolación bilineal × 8.
- `r.restante` y `r.t = 1 − restante / restanteSalida` salen del campo (sustituye `Track.restante` cuando `stage.abierto`).
- `Race.position` no cambia (usa `r.t`).
- Coste: ~ (1100/8)·(1300/8) ≈ 22 k celdas → < 30 ms al cargar.

## 4. Meta de lado a lado
- Con `stage.abierto`, `buildMeta` recibe `ancho = stage.embudo.ancho` y la línea de meta es una franja a cuadros en el
  suelo de lado a lado del embudo.
- Llegada: cruzar el plano de meta (`(p − meta)·tangente ≥ 0`) dentro del ancho del embudo (sustituye el radio de llegada).
- Baliza (columna de luz) ya existe; se mantiene.

## 5. IA por el campo de flujo (M2)
- Dirección deseada = −gradiente del campo (8 vecinos) + preferencia personal: `ai.ruta` (`camino`: suma atracción al camino;
  `atajo`: sin atracción; `explorador`: ruido lateral de baja frecuencia). Así salen rutas distintas sin trazarlas a mano.
- Mira 20-40 u por delante; si el siguiente punto es `muro`, prueba ±30°/±60°.
- Atascado > 2 s → toma el gradiente puro. Test: la IA termina la etapa abierta en todas las dificultades y no se queda
  más de 3 s contra un muro.

## 6. Render — terreno por trozos (`src/render/terrenoBloque.js`)
- Trozos de 200 × 200 u, `PlaneGeometry` 40 × 40 segmentos desplazada con `altura`, color por vértice (hierba/arena/nieve
  según decor, roca si la pendiente > 0.7, tierra en barrancos), estilo bloque: colores escalonados en 4 tonos (sin degradado).
  Los trozos a > 600 u usan 10 × 10 segmentos. Sustituye al plano de 3000 × 3000 solo si `stage.abierto`.
- Cinta del camino, ríos, decorado, obstáculos, pozos, partes del cadáver y rampas se colocan a `altura(x, z)`.
- Acantilados con caras de roca de bloques (cajas horneadas a lo largo del borde); el embudo con paredes de cañón
  (desierto/montaña), arboledas densas (llanura/pantano) o fachadas (ciudad).
- Niebla: `far` = 520 u en etapas abiertas; presupuesto ≤ 70 k triángulos de terreno visibles.

## 7. Diseño de la etapa de prueba (etapa 4, Grandes Llanuras)
- Camino actual = ruta segura y larga. Tres rutas con riesgo/premio:
  1. **Colinas** (atajo por el interior de la gran curva): ~15 % más corta, cuestas que cansan.
  2. **Puente estrecho** sobre el río (`puentes`): corta la S del río, ancho 6 u, sin margen de error (caer = vado lento).
  3. **Rodeo llano** por fuera: más largo que el atajo, sin cuestas, con pozo de agua.
- Un acantilado largo (t 0.45-0.6) que obliga a decidir antes; un barranco con una parte del Cadáver en el fondo.
- Embudo desde t = 0.88: valle entre colinas de 70 u de ancho hasta la meta de lado a lado.

## Tareas [dev]
M1a relieve puro + datos de etapa 4 + `tests/relieve.mjs` · M1b física sobre relieve (`r.y`, pendiente, muros) + test ·
M1c campo de distancias a meta (posición y `r.t`) + test · M1d render del terreno por trozos y objetos a la altura del suelo ·
M1e embudo y meta de lado a lado + test de llegada · M2 IA por campo de flujo + test · M3 [opus] resto de etapas.
