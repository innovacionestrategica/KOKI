// Todos los textos visibles del juego, en español de Costa Rica con tuteo (como en los mockups).
// Los marcados con TODO CFIA deben reemplazarse por textos oficiales de la campaña.
export const T = {
  gameName: 'KOKI: Juguemos Limpio',
  badgeTop: 'JUGUEMOS',
  badgeBottom: 'LIMPIO',
  loading: 'Cargando…',

  homeTitle: '¡Juguemos limpio con KOKI!',
  homeSub: 'Tres misiones para cuidar tu barrio.', // TODO CFIA: validar
  play: 'Jugar',
  credits: 'Créditos',
  sound: 'Sonido',
  music: 'Música',
  soundOn: 'Sonido activado',
  soundOff: 'Sonido desactivado',
  back: 'Volver',
  home: 'Inicio',

  mapTitle: 'Elige una misión',
  m1Name: 'Calle limpia',
  m1Desc: 'Recorre la calle, recoge los residuos y libera los desagües.',
  m2Name: 'Clasifica los residuos',
  m2Desc: 'Arrastra cada residuo al contenedor correcto.',
  m3Name: 'Trivia de KOKI',
  m3Desc: 'Responde 10 preguntas sobre cómo cuidar tu barrio.',
  mission: 'Misión',
  best: 'Mejor puntaje',
  notPlayed: 'Sin jugar',

  // Misión 1
  m1Card: 'Recolecta los residuos y libera los desagües',
  litterLabel: 'Residuos recolectados',
  drainsLabel: 'Desagües',
  pickUp: 'Recoger',
  freeDrain: 'Liberar desagüe',
  tipMove: 'Usa el joystick para mover a KOKI.',
  tipPick: 'Acércate a un residuo y toca «Recoger».',
  tipDrain: 'Mantén presionado «Liberar desagüe» para destaparlo.',
  tipCross: 'Cruza la calle solo por el paso peatonal.',
  tipBus: 'El bus se detiene: ¡cruza con cuidado!',
  tipNext: 'Sigue el pin amarillo para encontrar el siguiente objetivo.',
  tipDone: '¡Lo lograste! El agua de la lluvia corre por los desagües limpios.',
  m1Finale: 'Los desagües limpios evitan que la calle se inunde.', // TODO CFIA: validar redacción

  // Misión 2
  m2Title: '¡Clasifica los residuos!',
  m2Help: 'Arrastra cada residuo al contenedor correcto.',
  m2Cheer: '¡Tú puedes!',
  m2CheerSub: 'Recicla y ayuda a cuidar el planeta.',
  points: 'Puntos',
  progress: 'Progreso',
  hint: 'Pista',
  ask: (item) => `${item}: ¿a qué contenedor va?`,
  right: (item, bin) => `¡Muy bien! ${item} va en ${bin}.`,
  wrong: (item, bin) => `Mmm… ${item} no va en ${bin}. ¡Inténtalo otra vez!`,
  hintMsg: (item, bin) => `Pista: ${item} va en ${bin}.`,
  roundDone: (n, total) => `¡Ronda ${n} de ${total} completa!`,
  noHints: 'Ya usaste las pistas de esta ronda.',
  bins: {
    papel: 'PAPEL Y CARTÓN',
    plastico: 'PLÁSTICO',
    vidrio: 'VIDRIO',
    organico: 'ORGÁNICO',
  },

  // Misión 3
  qOf: (n, total) => `Pregunta ${n} de ${total}`,
  score: 'Puntaje:',
  qIntro: 'Lee la pregunta y toca la respuesta correcta.',
  qRight: '¡Correcto!',
  qTry: '¡Casi! Inténtalo otra vez.',
  qReveal: 'La respuesta correcta está en verde.',
  nextQ: 'Siguiente',
  seeResult: 'Ver resultado',

  // Pausa y resultados
  paused: 'Pausa',
  resume: 'Continuar',
  restart: 'Reiniciar',
  reducedMotion: 'Movimiento reducido',
  on: 'Sí',
  off: 'No',
  exitMap: 'Salir al mapa',
  resultTitle: '¡Misión cumplida!',
  resultPoints: 'Puntos',
  resultTime: 'Tiempo',
  resultAccuracy: 'Aciertos al primer intento',
  resultMsg: '¡Gracias por jugar limpio!', // TODO CFIA: mensaje central de la campaña
  again: 'Jugar otra vez',
  next: 'Siguiente misión',
  map: 'Misiones',
  newRecord: '¡Nuevo récord!',

  // Créditos y avisos
  creditsTitle: 'Créditos',
  creditsLine: 'Un juego del Colegio Federado de Ingenieros y de Arquitectos de Costa Rica (CFIA) para la campaña Juguemos Limpio.',
  creditsMembers: 'Colegios miembros',
  creditsProto: 'Versión de prueba. Los textos de la campaña, los logos en alta calidad y el modelo 3D oficial de KOKI están pendientes.',
  rotate: 'Gira tu teléfono para jugar',
  noGL: 'Tu dispositivo no puede mostrar la misión 1 en 3D. Puedes jugar la misión 2.',
  goM2: 'Ir a la misión 2',
};

export const fmtTime = (s) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
};
