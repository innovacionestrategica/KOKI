// Preguntas de la misión 3 (trivia). El CFIA puede editarlas sin tocar la lógica.
// TODO CFIA: validar redacción, respuestas y explicaciones con el equipo de la campaña.
// Formato: q = pregunta (lo que va entre *asteriscos* se resalta en verde), options = 4 respuestas
// (ok: true en la correcta; icon = ilustración de src/mission3/art.js), why = explicación breve tras responder.
// El orden de las preguntas es fijo; el de las respuestas se mezcla en cada partida.
export const QUIZ = [
  {
    q: '¿En qué contenedor va la *botella de agua*?',
    options: [
      { t: 'Plástico', icon: 'bin:plastico', ok: true },
      { t: 'Orgánico', icon: 'bin:organico' },
      { t: 'Vidrio', icon: 'bin:vidrio' },
      { t: 'Papel y cartón', icon: 'bin:papel' },
    ],
    why: 'Las botellas plásticas limpias van al contenedor de plástico.',
  },
  {
    q: '¿En qué contenedor va la *cáscara de banano*?',
    options: [
      { t: 'Orgánico', icon: 'bin:organico', ok: true },
      { t: 'Plástico', icon: 'bin:plastico' },
      { t: 'Papel y cartón', icon: 'bin:papel' },
      { t: 'Vidrio', icon: 'bin:vidrio' },
    ],
    why: 'Los restos de comida, como la cáscara de banano, son orgánicos.',
  },
  {
    q: '¿Qué acción ayuda a prevenir *las inundaciones* en nuestra ciudad?',
    options: [
      { t: 'No tapar los desagües', icon: 'grate', ok: true },
      { t: 'Botar basura en la vía pública', icon: 'bag' },
      { t: 'Barrer las hojas hacia el desagüe', icon: 'leaves' },
      { t: 'Cortar los árboles del barrio', icon: 'stump' },
    ],
    why: 'Si los desagües están libres, el agua de lluvia corre y la calle no se inunda.',
  },
  {
    q: '¿Qué pasa cuando la basura *tapa un desagüe*?',
    options: [
      { t: 'El agua no pasa y la calle se inunda', icon: 'flood', ok: true },
      { t: 'El agua corre más rápido', icon: 'drops' },
      { t: 'La calle queda más limpia', icon: 'sparkle' },
      { t: 'No pasa nada', icon: 'neutral' },
    ],
    why: 'La basura bloquea el paso del agua de lluvia.',
  },
  {
    q: '¿En qué contenedor va el *periódico*?',
    options: [
      { t: 'Papel y cartón', icon: 'bin:papel', ok: true },
      { t: 'Vidrio', icon: 'bin:vidrio' },
      { t: 'Orgánico', icon: 'bin:organico' },
      { t: 'Plástico', icon: 'bin:plastico' },
    ],
    why: 'El papel y el cartón van juntos en su contenedor.',
  },
  {
    q: '¿Por dónde debes *cruzar la calle*?',
    options: [
      { t: 'Por el paso peatonal', icon: 'crosswalk', ok: true },
      { t: 'Entre los carros parqueados', icon: 'car' },
      { t: 'Por donde sea más corto', icon: 'shortcut' },
      { t: 'Corriendo sin mirar', icon: 'run' },
    ],
    why: 'El paso peatonal es el lugar seguro para cruzar.',
  },
  {
    q: '¿Qué haces con un papel si *no hay basurero cerca*?',
    options: [
      { t: 'Lo guardo y lo boto en un basurero', icon: 'bin:basurero', ok: true },
      { t: 'Lo tiro al suelo', icon: 'paper' },
      { t: 'Lo meto en un desagüe', icon: 'grate' },
      { t: 'Lo dejo en una banca', icon: 'bench' },
    ],
    why: 'Guardarlo un rato evita que termine en la calle o en un desagüe.',
  },
  {
    q: '¿En qué contenedor va el *frasco de vidrio*?',
    options: [
      { t: 'Vidrio', icon: 'bin:vidrio', ok: true },
      { t: 'Plástico', icon: 'bin:plastico' },
      { t: 'Papel y cartón', icon: 'bin:papel' },
      { t: 'Orgánico', icon: 'bin:organico' },
    ],
    why: 'Los frascos y botellas de vidrio van al contenedor de vidrio.',
  },
  {
    q: '¿Qué es *reciclar*?',
    options: [
      { t: 'Usar materiales usados para hacer productos nuevos', icon: 'recycle', ok: true },
      { t: 'Quemar la basura', icon: 'flame' },
      { t: 'Enterrar la basura', icon: 'shovel' },
      { t: 'Guardar la basura en la casa', icon: 'house' },
    ],
    why: 'Al reciclar, el papel, el plástico o el vidrio se convierten en productos nuevos.',
  },
  {
    q: '¿Quién debe *cuidar el barrio*?',
    options: [
      { t: 'Todas las personas que vivimos en él', icon: 'people', ok: true },
      { t: 'Solo quienes barren las calles', icon: 'broom' },
      { t: 'Solo la municipalidad', icon: 'building' },
      { t: 'Nadie', icon: 'none' },
    ],
    why: '¡Un barrio limpio es tarea de todos!',
  },
];
