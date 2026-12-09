// Constantes ajustables del juego. Todo valor que el CFIA quiera cambiar vive aquí o en src/data/.

// Paleta oficial (libro de marca CFIA) y colores de la campaña (tomados de los mockups).
// TODO CFIA: confirmar HEX vs RGB del amarillo, el rojo y el Cool Gray 7C (el libro de marca no coincide).
export const COLORS = {
  cfiaAmarillo: '#FCB429',
  cfiaRojo: '#B21F24',
  cfiaNegro: '#231F20',
  cfiaBlanco: '#FFFFFF',
  cfiaGris9c: '#76777B',
  cfiaGris7c: '#808285',
  jlVerde: '#009244',
  jlVerdeOscuro: '#066A32',
  jlVerdeClaro: '#E1EBD9',
  // TODO CFIA: confirmar el código oficial de colores de contenedores.
  binPapel: '#0162A9',
  binPlastico: '#16992B',
  binVidrio: '#EFBA02',
  binOrganico: '#724420',
  // Colores propios del personaje KOKI (según los mockups).
  kokiAzul: '#1C4F9C',
};

// Puente con la app nativa. TODO CFIA: nombre real del manejador JavaScript en iOS y Android.
export const BRIDGE_NAME = 'cfiaBridge';

export const MISSION1 = {
  totalLitter: 15,
  totalDrains: 3,
  pickupRange: 1.7, // metros
  drainRange: 2.0,
  drainHoldSeconds: 1.5,
  walkSpeed: 4.4, // m/s
  pointsLitter: 10,
  pointsDrain: 50,
  // Bonificación: 1 punto por cada segundo por debajo de este tiempo.
  bonusBaseSeconds: 300,
  // Estrellas: 1 al completar, 2 bajo starTwo, 3 bajo starThree (segundos). TODO CFIA: validar tiempos.
  starTwo: 240,
  starThree: 180,
};

export const MISSION2 = {
  rounds: 4,
  itemsPerRound: 6,
  hintsPerRound: 3,
  pointsCorrect: 20,
  streakEvery: 3,
  pointsStreak: 10,
};

export const MISSION3 = {
  pointsFirst: 100, // acierto al primer intento
  pointsSecond: 50, // acierto al segundo intento
  // Estrellas según aciertos al primer intento (de 10). TODO CFIA: validar.
  starThree: 9,
  starTwo: 7,
  starOne: 5,
};

export const STORAGE_KEY = 'koki-juguemos-limpio-v1';
