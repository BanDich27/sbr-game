// RASGOS: lo que hace distinto a cada corredor TODO el rato, sin gastar tecla. Solo los lleva el jugador (`r.rasgo`, lo pone game.js).
// Los efectos viven donde ocurre cada cosa (race/flujo.js, race/racer.js, race/race.js, race/bordes.js, race/piezas.js) y miran `r.rasgo`.
export const RASGOS = {
  johnny: ['Uñas vivas', 'Cada derrape con turbo recarga tus poderes.'],
  gyro: ['Mano de acero', 'Los derrapes cargan mucho antes.'],
  diego: ['Depredador', 'Corres más cuando tienes una presa delante.'],
  mountain_tim: ['Vaquero de rodeo', 'Vallas y rampas te dan un turbo mayor.'],
  sandman: ['A pie', 'Ni el agua, ni el barro, ni la arena te frenan.'],
  hot_pants: ['Carne nueva', 'Recuperas la resistencia el doble de rápido.'],
  wekapipo: ['Golpe satélite', 'Empujas a los rivales sin necesitar turbo.'],
  magent: ['Remachado', 'Chocar apenas te frena y no pierdes herraduras.'],
  pocoloco: ['Suertudo', 'Algunas herraduras valen por cuatro.'],
  norisuke: ['Zorro viejo', 'El rebufo se carga en la mitad de tiempo.'],
  valentine: ['Bandera al viento', 'Planeas al saltar y giras en el aire.'],
};
