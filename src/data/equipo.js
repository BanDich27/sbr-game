// P5: equipamiento del establo (solo el jugador). `mod` se multiplica en Racer.mods; `catalejo` es un indicador para la mira.
export const EQUIPO = {
  espuelas: { nombre: 'Espuelas', precio: 600, efecto: 'Aceleración +10 %', mod: { acel: 1.10 } },
  cantimplora: { nombre: 'Cantimplora', precio: 500, efecto: 'Recuperas resistencia +15 %', mod: { recup: 1.15 } },
  herraduras: { nombre: 'Herraduras de acero', precio: 800, efecto: 'Tropiezos −35 %', mod: { tropiezo: 0.65 } },
  silla: { nombre: 'Silla ligera', precio: 900, efecto: 'Saltar cuesta −40 %', mod: { costeSalto: 0.6 } },
  amuleto: { nombre: 'Amuleto de rotación', precio: 1200, efecto: 'Spin ganado +20 %', mod: { spin: 1.2 } },
  catalejo: { nombre: 'Catalejo', precio: 400, efecto: 'La mira alcanza +30 %', mod: { catalejo: 1.3 } },
};
export const MAX_PUESTOS = 2;
