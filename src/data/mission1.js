// Datos de la misión 1: posiciones en metros. Eje Z negativo = calle adelante; X positivo = acera derecha.
// Acera derecha: x de 3.2 a 7.8. Acera izquierda: x de -7.8 a -3.2. Calzada: |x| < 3.
export const STREET = {
  zStart: 9,
  zEnd: -122,
  crosswalks: [-40, -96],
  crosswalkHalf: 2.2,
  roadHalf: 3,
  sidewalkOuter: 8,
  curb: 3.05,
};

// Tipos: bottle (botella plástica), can (lata), paper (papel arrugado), bag (bolsa de basura).
export const LITTER = [
  { x: 5.2, z: -7, type: 'bottle' },
  { x: 6.9, z: -13, type: 'paper' },
  { x: 4.4, z: -25, type: 'can' },
  { x: 6.4, z: -31, type: 'bag' },
  { x: 5.0, z: -48, type: 'paper' },
  { x: 6.8, z: -61, type: 'bottle' },
  { x: 4.3, z: -73, type: 'can' },
  { x: 5.9, z: -87, type: 'paper' },
  { x: -5.6, z: -33, type: 'can' },
  { x: -4.4, z: -51, type: 'bottle' },
  { x: -6.8, z: -66, type: 'bag' },
  { x: -5.0, z: -78, type: 'paper' },
  { x: -6.4, z: -89, type: 'bottle' },
  { x: -4.8, z: -106, type: 'can' },
  { x: -6.2, z: -113, type: 'paper' },
];

// Desagües en el borde de la acera, junto al cordón.
export const DRAINS = [
  { x: 3.75, z: -19 },
  { x: -3.75, z: -58 },
  { x: 3.75, z: -104 },
];

// Paleta de fachadas (barrio costarricense de los mockups).
export const FACADES = ['#f2e3c6', '#d9715a', '#5fae7b', '#f2c14e', '#8fc1e3', '#e99a9a', '#f6f1e7', '#b6d98f'];
