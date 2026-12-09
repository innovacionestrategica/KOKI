// Residuos de la misión 2 y su contenedor. El CFIA puede editar esta lista sin tocar la lógica.
// TODO CFIA: validar cada residuo y su contenedor con el código oficial de separación.
// El primer residuo de papel (periódico) se usa en el tutorial de la primera ronda.
export const CATEGORIES = ['papel', 'plastico', 'vidrio', 'organico'];

export const BIN_SENTENCE = {
  papel: 'el contenedor de papel y cartón',
  plastico: 'el contenedor de plástico',
  vidrio: 'el contenedor de vidrio',
  organico: 'el contenedor de orgánico',
};

export const WASTES = [
  { id: 'periodico', name: 'El periódico', cat: 'papel' },
  { id: 'caja', name: 'La caja de cartón', cat: 'papel' },
  { id: 'arrugado', name: 'El papel arrugado', cat: 'papel' },
  { id: 'revista', name: 'La revista', cat: 'papel' },
  { id: 'tubo', name: 'El tubo de cartón', cat: 'papel' },
  { id: 'bolsaPapel', name: 'La bolsa de papel', cat: 'papel' },

  { id: 'botella', name: 'La botella de agua', cat: 'plastico' },
  { id: 'refresco', name: 'La botella de refresco', cat: 'plastico' },
  { id: 'champu', name: 'El envase de champú', cat: 'plastico' },
  { id: 'detergente', name: 'El envase de detergente', cat: 'plastico' },
  { id: 'recipiente', name: 'El recipiente plástico', cat: 'plastico' },
  { id: 'yogur', name: 'El vaso de yogur', cat: 'plastico' },

  { id: 'frasco', name: 'El frasco de vidrio', cat: 'vidrio' },
  { id: 'vidrioVerde', name: 'La botella de vidrio verde', cat: 'vidrio' },
  { id: 'vidrioCafe', name: 'La botella de vidrio café', cat: 'vidrio' },
  { id: 'mermelada', name: 'El frasco de mermelada', cat: 'vidrio' },
  { id: 'salsa', name: 'La botella de salsa', cat: 'vidrio' },
  { id: 'frascoCafe', name: 'El frasco de café', cat: 'vidrio' },

  { id: 'banano', name: 'La cáscara de banano', cat: 'organico' },
  { id: 'manzana', name: 'El corazón de manzana', cat: 'organico' },
  { id: 'huevo', name: 'La cáscara de huevo', cat: 'organico' },
  { id: 'hojas', name: 'La hoja seca', cat: 'organico' },
  { id: 'naranja', name: 'La cáscara de naranja', cat: 'organico' },
  { id: 'borraCafe', name: 'La borra de café', cat: 'organico' },
];
