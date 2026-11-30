// T5: cuadra. mods multiplicativos en términos de «mejor = mayor»: vel, acel, resist (aguante), salto, giro.
export const CABALLOS = {
  propio: { id: 'propio', nombre: 'Caballo propio', precio: 0, rango: 0, pelaje: 'propio', mods: {} },
  mustang: { id: 'mustang', nombre: 'Mustang salvaje', precio: 800, rango: 0, pelaje: 'alazan', mods: { acel: 1.12, vel: 0.97, giro: 1.1 } },
  percheron: { id: 'percheron', nombre: 'Percherón', precio: 1200, rango: 0, pelaje: 'tordo', mods: { resist: 1.2, vel: 0.95, salto: 0.9 } },
  arabe: { id: 'arabe', nombre: 'Pura sangre árabe', precio: 2500, rango: 2, pelaje: 'bayo', mods: { vel: 1.05, resist: 0.92 } },
  appaloosa: { id: 'appaloosa', nombre: 'Appaloosa moteado', precio: 2000, rango: 0, pelaje: 'moteado', mods: { salto: 1.2, giro: 1.05, acel: 0.97 } },
};
export const TOPE_MOD = 1.35;
