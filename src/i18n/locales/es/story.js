/** @fileoverview Spanish messages for achievements, quests, and the epilogue. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'achievement.exploration_1.name': 'Primeros pasos',
  'achievement.exploration_1.description':
    'Visita {target, number} sistemas estelares',
  'achievement.exploration_2.name': 'Abriendo camino',
  'achievement.exploration_2.description':
    'Visita {target, number} sistemas estelares',
  'achievement.exploration_3.name':
    '{captainForm, select, masculine {Cartógrafo estelar} feminine {Cartógrafa estelar} other {Cartografía estelar}}',
  'achievement.exploration_3.description':
    'Visita {target, number} sistemas estelares',
  'achievement.exploration_4.name': 'Alma errante de la galaxia',
  'achievement.exploration_4.description':
    'Visita todos los sistemas estelares alcanzables',
  'achievement.trading_1.name': 'Caja chica',
  'achievement.trading_1.description':
    'Gana {target, number} créditos comerciando',
  'achievement.trading_2.name': 'Comerciante',
  'achievement.trading_2.description':
    'Gana {target, number} créditos comerciando',
  'achievement.trading_3.name':
    '{captainForm, select, masculine {Barón del comercio} feminine {Baronesa del comercio} other {Imperio comercial}}',
  'achievement.trading_3.description':
    'Gana {target, plural, one {# crédito} many {# de créditos} other {# créditos}} comerciando',
  'achievement.trading_4.name': 'Magnate',
  'achievement.trading_4.description':
    'Gana {target, plural, one {# crédito} many {# de créditos} other {# créditos}} comerciando',
  'achievement.social_1.name': 'Primera amistad',
  'achievement.social_1.description':
    'Alcanza el nivel De confianza con {target, number} PNJ',
  'achievement.social_2.name': 'Círculo íntimo',
  'achievement.social_2.description':
    'Alcanza el nivel De confianza con {target, number} PNJ',
  'achievement.social_3.name': 'Red de contactos',
  'achievement.social_3.description':
    'Alcanza el nivel De confianza con {target, number} PNJ',
  'achievement.social_4.name':
    '{captainForm, select, masculine {Querido por todos} feminine {Querida por todos} other {El cariño de todos}}',
  'achievement.social_4.description':
    'Alcanza el nivel De confianza con {target, number} PNJ',
  'achievement.survival_1.name': 'Piloto principiante',
  'achievement.survival_1.description': 'Completa {target, number} saltos',
  'achievement.survival_2.name':
    '{captainForm, select, masculine {Capitán experimentado} feminine {Capitana experimentada} other {Comandante con experiencia}}',
  'achievement.survival_2.description': 'Completa {target, number} saltos',
  'achievement.survival_3.name':
    '{captainForm, select, masculine {Veterano de los agujeros de gusano} feminine {Veterana de los agujeros de gusano} other {Veteranía en agujeros de gusano}}',
  'achievement.survival_3.description': 'Completa {target, number} saltos',
  'achievement.survival_4.name': 'Caminante del vacío',
  'achievement.survival_4.description': 'Completa {target, number} saltos',
  'achievement.danger_1.name': 'Superviviente',
  'achievement.danger_1.description':
    'Resuelve {target, number} encuentros peligrosos',
  'achievement.danger_2.name': 'Cicatrices de guerra',
  'achievement.danger_2.description':
    'Resuelve {target, number} encuentros peligrosos',
  'achievement.danger_3.name': 'Piel curtida',
  'achievement.danger_3.description':
    'Resuelve {target, number} encuentros peligrosos',
  'achievement.danger_4.name': 'Imposible de matar',
  'achievement.danger_4.description':
    'Resuelve {target, number} encuentros peligrosos',
  'achievement.moral_1.name': 'Tomar partido',
  'achievement.moral_1.description':
    'Alcanza {target, number} de karma, positivo o negativo',
  'achievement.moral_2.name': 'Compromiso',
  'achievement.moral_2.description':
    'Alcanza {target, number} de karma, positivo o negativo',
  'achievement.moral_3.name': 'Convicción absoluta',
  'achievement.moral_3.description':
    'Alcanza {target, number} de karma, positivo o negativo',
  'achievement.moral_4.name': 'Leyenda',
  'achievement.moral_4.description':
    'Alcanza {target, number} de karma, positivo o negativo',
  'quest.tanaka.stage.1': 'Prueba de campo',
  'quest.tanaka.stage.2': 'Materiales raros',
  'quest.tanaka.stage.3': 'El prototipo',
  'quest.tanaka.stage.4': 'Petición personal',
  'quest.tanaka.stage.5': 'Preparativos finales',
  'epilogue.arrival':
    'Delta Pavonis llena tu ventanal: un sol naranja, más cálido que Sol, de algún modo acogedor a pesar de la distancia imposible. El extensor de alcance chisporrotea y muere, cumplido su único propósito. A veinte años luz de todo lo que conocías.',
  'epilogue.tanaka.family':
    'La voz de Tanaka llega por el comunicador, firme como siempre. “Lo logramos”. Una pausa, la más larga que le has oído. “Gracias{captainNamed, select, yes {, {captainName}} other {}}. Por todo”. Se oye la sonrisa que nunca dejaría ver.',
  'epilogue.tanaka.trusted':
    '“Salto exitoso confirmado”, informa Tanaka desde la sala de máquinas. Profesional como siempre. Pero cuando te giras, está mirando por el ventanal con lágrimas en los ojos. “Mi hermana está ahí abajo. En algún lugar”.',
  'epilogue.reputation.remembered':
    'Las noticias vuelan, incluso a 20 años luz de Sol. En la red {captainNamed, select, yes {recuerdan el nombre de {captainName}} other {te recuerdan}}: {captainForm, select, masculine {el comerciante que cumplía su palabra, el} feminine {la comerciante que cumplía su palabra, la} other {alguien del oficio que cumplía su palabra,}} que ayudó cuando importaba. No caerás en el olvido.',
  'epilogue.reputation.free':
    'Lo lograste. Eso es lo que importa. La red sigue adelante sin ti. Las naves atracan y desatracan. Los comerciantes van y vienen. Tu nombre se desvanece. Pero estás aquí. Eres libre. Con eso basta.',
  'epilogue.reputation.default':
    'La red continúa sin ti. Algunos recordarán tu nombre, otros no. Pero cruzaste el vacío. Hiciste el viaje imposible. Y eso no te lo puede quitar nadie.',
  'epilogue.reflection.good':
    'Elegiste el camino difícil más veces que el fácil. Ayudaste cuando podías haber mirado a otro lado. Diste cuando podías haber tomado. Delta Pavonis se siente como algo ganado, no solo alcanzado.',
  'epilogue.reflection.bad':
    'Sobreviviste. En el vacío entre las estrellas, sobrevivir es una moral en sí misma. Cada decisión que tomaste te mantuvo en vuelo. Y ahora has volado más lejos de lo que nadie creía posible.',
  'epilogue.reflection.neutral':
    '{captainForm, select, masculine {Ni santo ni villano: solo un capitán de carguero} feminine {Ni santa ni villana: solo una capitana de carguero} other {Ni la santidad ni la infamia: solo alguien al mando de un carguero}} que hizo lo que había que hacer. Las estrellas no te recuerdan. Quizá sí la gente que vive entre ellas. Y ahora hay una estrella nueva en tu cielo.',
};
export default ES;
