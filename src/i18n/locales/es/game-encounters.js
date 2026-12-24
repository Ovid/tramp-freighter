/**
 * @fileoverview Spanish messages for encounter results, failed saves, and Father
 * Okonkwo's gifts.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'game.combat.nothingToJettison': 'No hay nada en la bodega que soltar',
  'game.combat.modifier.poorEngine': 'Motor en mal estado',
  'game.combat.modifier.goodKarma': 'Buen karma',
  'game.combat.modifier.badKarma': 'Mal karma',
  'game.combat.modifier.crew':
    '{tier, select, weak {Tripulación débil} moderate {Tripulación moderada} strong {Tripulación fuerte} other {Tripulación peligrosa}}',
  'game.combat.modifier.source':
    '{name} ({kind, select, quirk {peculiaridad} other {mejora}})',
  'game.combat.evasive.success':
    'Eludiste a los piratas con maniobras evasivas.',
  'game.combat.evasive.lucky':
    'Los sistemas de una nave con suerte ayudaron a eludir a los piratas en el último momento.',
  'game.combat.evasive.failure':
    'Las maniobras evasivas fallaron. Los piratas alcanzaron tu casco.',
  'game.combat.returnFire.success':
    'Ahuyentaste a los piratas, pero no sin recibir algunos impactos. Tu casco luce marcas nuevas.',
  'game.combat.returnFire.lucky':
    'Los sistemas de una nave con suerte inclinaron la batalla a tu favor.',
  'game.combat.returnFire.failure':
    'El contraataque falló. Los piratas abordaron la nave y vaciaron la bodega.',
  'game.combat.dumpCargo':
    'Soltaste carga para distraer a los piratas y escapaste sin percances.',
  'game.combat.distressCall.success':
    'Una patrulla respondió a la llamada de socorro y ahuyentó a los piratas.',
  'game.combat.distressCall.lucky':
    'Los sistemas de una nave con suerte reforzaron la señal de socorro en el último momento.',
  'game.combat.distressCall.failure':
    'Ninguna patrulla respondió. Los piratas atacaron mientras esperabas.',
  'game.danger.noEncounter': 'No hay ningún encuentro abierto',
  'game.danger.notAChoice': '“{choice}” no es una opción aquí',
  'game.danger.doneTalking': 'Ya no quieren hablar más.',
  'game.inspection.bribeUnaffordable':
    'No hay créditos suficientes para el soborno',
  'game.inspection.cooperate':
    '{finding, select, hidden {Encontraron el compartimento oculto. Esto va a salir caro.} restricted {El gesto de la inspectora se endurece. Mercancía restringida. Habrá una multa.} other {Inspección completada. Todo está en orden. La inspectora asiente con aprobación.}}',
  'game.inspection.bribeAccepted':
    'La inspectora se guarda tus créditos y te deja pasar con un gesto. Dudas que esto quede entre ustedes.',
  'game.inspection.bribeRefused':
    'La inspectora rechaza tus créditos, te multa por el intento y ordena una inspección completa. {finding, select, hidden {Encontraron el compartimento oculto. Esto va a salir caro.} restricted {El gesto de la inspectora se endurece. Mercancía restringida. Habrá una multa.} other {No aparece nada más.}}',
  'game.inspection.flee':
    'Aceleras a fondo y te alejas. La maniobra de emergencia gasta combustible y sacude el casco.',
  'game.inspection.fleeCaught':
    'Aceleras a fondo, pero la patrullera iguala tu maniobra. Te multan por resistencia y la inspectora ordena una inspección completa. {finding, select, hidden {Encontraron el compartimento oculto. Esto va a salir caro.} restricted {El gesto de la inspectora se endurece. Mercancía restringida. Habrá una multa.} other {No aparece nada más.}}',
  'game.distress.noFuel': 'No hay combustible suficiente para responder',
  'game.distress.noLifeSupport':
    'No hay soporte vital suficiente para responder',
  'game.distress.respond':
    'Ayudaste a la nave en apuros a reparar sus motores. La tripulación, agradecida, te pagó por la ayuda.',
  'game.distress.ignore':
    'Ignoraste la llamada de socorro y seguiste tu camino. La decisión te pesa en la conciencia.',
  'game.distress.loot':
    'Desvalijaste la nave en apuros para llevarte los repuestos. Su tripulación recordará tu traición.',
  'game.outcome.holdFull': 'Tu bodega está llena: no se recuperó nada.',
  'game.outcome.partialFit':
    '{fitted, plural, one {Solo cupo #} other {Solo cupieron #}} de {total, number} {total, plural, one {unidad} other {unidades}}.',
  'game.save.suspended':
    'La partida se modificó en otra pestaña, así que esta ha dejado de guardar. Recarga para continuar aquí.',
  'game.save.failed':
    'No se pudo guardar: podrías perder el progreso de la partida',
  'game.config.okonkwo.gave.0':
    '{register, select, tu {Lo llaman acaparar. Yo lo llamo misericordia. Llévaselo a quien lo necesite, y que no lo vean los inspectores.} other {Lo llaman acaparar. Yo lo llamo misericordia. Lléveselo a quien lo necesite, y que no lo vean los inspectores.}}',
  'game.config.okonkwo.gave.1':
    '{register, select, tu {Toma esto. Los enfermos no preguntan en qué zona nacieron.} other {Tome esto. Los enfermos no preguntan en qué zona nacieron.}}',
  'game.config.okonkwo.gave.2':
    '{register, select, tu {Algunos medicamentos para el camino. Ve con Dios, y ve con cuidado.} other {Algunos medicamentos para el camino. Vaya con Dios, y vaya con cuidado.}}',
  'game.config.okonkwo.gaveExtra.0':
    'Hoy hay más que de costumbre. El Señor provee y, por lo visto, los donantes también.',
  'game.config.okonkwo.gaveExtra.1':
    '{register, select, tu {Toma lo que nos sobra. Alguien ahí fuera lo necesita más que nuestros estantes.} other {Tome lo que nos sobra. Alguien ahí fuera lo necesita más que nuestros estantes.}}',
  'game.config.okonkwo.noRoom.0':
    '{register, select, tu {Tenía medicamentos para ti, pero tu bodega está llena. La próxima vez, haz un pequeño hueco para la misericordia.} other {Tenía medicamentos para usted, pero su bodega está llena. La próxima vez, haga un pequeño hueco para la misericordia.}}',
  'game.config.okonkwo.noRoom.1':
    '¿No hay espacio? Entonces los suministros se quedan aquí, donde también harán el bien.',
};
export default ES;
