// MC3: tipos de obstáculo/decorado permitidos por bioma (regla 6 de docs/specs/mapas-coherentes.md). Fuente única para el validador.
export const BIOMAS_DECOR = {
  playa: ['roca', 'tronco', 'roca_grande', 'arbol'], // 'arbol' = palmera (arbolDecorGeo por bioma)
  desierto: ['cactus', 'roca', 'roca_grande', 'arbol'], // 'arbol' = cactus/arbusto del bosque de banda
  montana: ['roca_grande', 'arbol', 'tronco', 'roca'],
  llanura: ['valla', 'arbol', 'roca'],
  pantano: ['tronco', 'arbol', 'roca'],
  invierno: ['roca', 'tronco', 'valla', 'arbol'],
  ciudad: ['carro', 'valla', 'arbol'],
};
