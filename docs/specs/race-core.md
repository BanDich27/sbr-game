# Spec: núcleo de carrera + Etapa 1 (San Diego)

## Qué
Una carrera completa jugable: cuenta atrás, recorrido con meta, tiempo, posición, resistencia del caballo y pantalla de resultados.

## Cómo
- `race/track.js`: recorrido como `THREE.CatmullRomCurve3` de ~12 puntos de control (Etapa 1: playa, longitud ~1500 u, curvas suaves). Malla de pista = cinta (ancho 14) de color arena húmeda sobre suelo arena; postes/vallas bajas en los bordes cada 20 u (InstancedMesh). Fuera de pista: velocidad máx x0.6.
- Progreso de un corredor = parámetro `t` (0..1) del punto más cercano de la curva (pre-muestrear 400 puntos y buscar localmente alrededor del índice anterior, no en toda la curva). Posición en carrera = ordenar por `vuelta/t`.
- Salida: arco/línea con banderas a rayas en t=0, meta en t=1 (pancarta "STEEL BALL RUN"). Los 11 corredores en parrilla de 2 columnas (6 filas).
- Cuenta atrás 3-2-1-¡YA! (entrada bloqueada hasta el ¡YA!).
- Resistencia (0..1): sprint (Shift) da +35% vel. máx. y gasta 0.25/s; galope normal gasta 0.03/s; al soltar acelerador recupera 0.15/s. Con resistencia < 0.15 la vel. máx. cae al 60% hasta recuperar 0.3. Multiplicar gasto por (1.5 - stats.resistencia).
- Decoración procedural Etapa 1: rocas (dodecaedros), palmeras (tronco cilindro + hojas conos aplanados), mar al oeste (plano azul animado con vértices), InstancedMesh para todo lo repetido. Máx ~300 instancias.
- HUD (`ui/hud.js`, DOM): tiempo mm:ss.d, posición "3º / 11", velocidad km/h ficticia, barra de resistencia, nombre de etapa.
- Resultados: tabla con posición, nombre, tiempo; botones "Repetir" y "Menú".

## Criterios de aceptación
- Se puede completar la Etapa 1 de salida a meta en 1:30–3:00 con el teclado.
- La posición del HUD es correcta al adelantar.
- El sprint se agota y se recupera de forma visible.
- `npm run build && npm test` en verde; 60 fps sin caídas evidentes (sin crear geometrías por frame: nada de `new THREE.Vector3()` dentro de `update`, reutilizar temporales).
