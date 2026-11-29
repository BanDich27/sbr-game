# Spec: estilo toon + factoría de personajes

## Qué
Los 11 corredores identificables de un vistazo (silueta + paleta + accesorio icónico), low-poly con cel-shading y contorno grueso. Nada realista, nada oficial.

## Cómo
- `render/toon.js`:
  - `toonMat(color)`: `MeshToonMaterial` con `gradientMap` de 3 tonos (DataTexture 3x1, `NearestFilter`). Cachear por color.
  - `addOutline(mesh, grosor=0.04)`: clon de la geometría con `MeshBasicMaterial({color:0x111111, side:BackSide})` escalado 1+grosor (inverted hull). Aplicar a cuerpo, cabeza, caballo y accesorios grandes.
- `render/characters.js` → `buildRacer(def)` devuelve `Group` con `userData.parts` (jinete, caballo, cabeza) para animar.
  - Proporciones estilizadas: cabeza grande (esfera icosaedro detalle 1), torso trapecio, piernas/brazos cilindros de 6 lados. Caballo: torso caja biselada, cuello inclinado, cabeza alargada, 4 patas cilindro, crin con color `caballo.crin`.
  - Galope: oscilación seno de patas (pares opuestos) y cabeceo del cuerpo proporcional a la velocidad.
  - Sombreros/accesorios por `look.sombrero`/`look.accesorios` (una función por pieza, en un mapa `PIEZAS`):
    - Johnny `gorro_estrellas`: gorro ajustado con 3 estrellas amarillas (ExtrudeGeometry de estrella).
    - Gyro `gyro`: sombrero de copa baja y ala ancha verde con borde dorado; 2 esferas de acero en el cinturón; dientes dorados (pequeña caja dorada en la cara).
    - Diego `casco_jockey`: casco redondo + uniforme blanco/rojo, látigo en la mano, botas altas negras.
    - Mountain Tim `vaquero`: sombrero vaquero clásico + lazo enrollado al hombro (TorusGeometry).
    - Sandman `pluma`: SIN caballo (corre a pie; animación de carrera humana), pelo largo, pluma en la cabeza.
    - Hot Pants `casco_plumas`: casco con penacho de plumas rosa.
    - Wekapipo `bombin` + bigote + esferas de acero.
    - Magent `cresta` (pelo en punta) + gafas de sol cian.
    - Pocoloco `vaquero_ancho` + sonrisa enorme (media luna blanca).
    - Norisuke `kasa` (sombrero cónico japonés) + barba blanca.
    - Valentine `rizos_valentine`: SIN sombrero; melena rubia rizada a la altura de la barbilla (corona de 8-10 esferas pequeñas alrededor de la cabeza, más volumen a los lados). `chorrera`: pañuelo/jabot blanco de volantes en el cuello (3 conos aplastados). `hombreras`: traje azul marino con hombreras anchas y ribete rojo (`acento`). `bandera_capa`: pequeña capa/banderín de barras rojas y blancas con cuadro azul con estrellas a la espalda (CanvasTexture, sin texto). Caballo blanco de crin dorada. Silueta clave: pelo ancho rizado + hombros anchos.
  - Dorsal: plano con el texto `dorsal` dibujado en CanvasTexture en la espalda.
- Sustituir el jinete placeholder de `main.js` por `buildRacer(getRacer('johnny'))`.
- Página de prueba opcional: `?galeria` en la URL muestra los 11 en fila girando (útil para QA).

## Criterios de aceptación
- En la galería, cada personaje se distingue por silueta y color sin leer el nombre.
- Contorno negro visible en todos los modelos; sombreado en bandas (no degradado suave).
- < 60 draw calls por personaje (fusionar con `BufferGeometryUtils.mergeGeometries` si se pasa).
