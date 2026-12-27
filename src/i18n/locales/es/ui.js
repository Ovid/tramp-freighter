/** @fileoverview Spanish messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const ES = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'Una nave vieja, una deuda enorme y un cielo por cruzar',
  'view.shipNaming': 'Ponle nombre a tu nave',
  'view.orbit': 'Mapa estelar',
  'view.station': 'Estación',
  'view.encounter': 'Encuentro',
  'view.pavonisRun': 'Salto a Pavonis',
  'view.epilogue': 'Epílogo',
  'title.continueGame': 'Continuar partida',
  'title.newGame': 'Nueva partida',
  'title.version': 'v{version}',
  'title.loadError':
    'No se pudo cargar tu partida guardada. Si empiezas una partida nueva, la reemplazarás.',
  'title.loadError.corrupted':
    'El archivo de la partida está dañado y no se puede leer.',
  'title.loadError.incompatible':
    'Se guardó con una versión del juego que esta no puede leer.',
  'title.loadError.invalid':
    'Contiene datos que esta versión del juego no acepta.',
  'title.loadError.unreadable': 'Algo salió mal al cargarla.',
  'title.loadError.copyKept':
    'Se conservó una copia de la partida que no se pudo cargar. ',
  'title.loadError.download': 'Descargar la partida guardada',
  'title.rejectedSave.discard': 'Descartar la copia',
  'title.rejectedSave.confirmDiscard':
    'La copia se borrará para siempre. Descárgala antes si crees que puedes necesitarla.',
  'title.rejectedSave.discardConfirm': 'Descartar',
  'title.loadRepair.heading':
    'Tu partida guardada tenía datos dañados, que se repararon al cargarla.',
  'title.loadRepair.credits':
    'No se pudieron leer tus créditos y se pusieron a cero.',
  'title.loadRepair.stats':
    'No se pudieron leer algunas estadísticas globales y se pusieron a cero.',
  'title.loadRepair.quirks':
    'Se quitó una peculiaridad de la nave que esta versión del juego no conoce.',
  'title.loadRepair.upgrades':
    'Se quitó una mejora que esta versión del juego no conoce.',
  'title.confirmNewGame.title': 'Empezar una partida nueva',
  'title.confirmNewGame.message':
    'Si empiezas una partida nueva, se sobrescribirá la que tienes guardada. ¿Continuar?',
  'title.shipNaming.suggestion.serendipity': 'Serendipia',
  'title.shipNaming.suggestion.lucky_break': 'Golpe de Suerte',
  'title.shipNaming.suggestion.second_chance': 'Segunda Oportunidad',
  'title.shipNaming.suggestion.wanderer': 'Trotamundos',
  'title.shipNaming.suggestion.free_spirit': 'Espíritu Libre',
  'title.shipNaming.suggestion.horizons_edge': 'Borde del Horizonte',
  'title.shipNaming.suggestion.stardust_runner': 'Polvo de Estrellas',
  'title.shipNaming.suggestion.cosmic_drifter': 'Deriva Cósmica',
  'title.shipNaming.title': 'Ponle nombre a tu nave',
  'title.shipNaming.story':
    'Llevas años transportando carga, {captainForm, select, masculine {y estás cansado} feminine {y estás cansada} other {y el cansancio pesa}}. Solo quieres créditos suficientes para retirarte a un lugar tranquilo. Pero tu nave es vieja y le debes {debt} a Marcus Cole. Los intereses corren.',
  'title.shipNaming.description': '¿Cómo se llamará tu nave?',
  'title.shipNaming.placeholder': 'Escribe un nombre…',
  'title.shipNaming.inputLabel': 'Nombre de la nave',
  'title.shipNaming.blank':
    'Tu nave necesita un nombre. Escribe uno o elige una sugerencia.',
  'title.shipNaming.suggestions': 'Sugerencias:',
  'title.shipNaming.confirm': 'Confirmar',
  'common.ok': 'Aceptar',
  'common.cancel': 'Cancelar',
  'common.captain':
    '{captainForm, select, masculine {Capitán} feminine {Capitana} other {Comandante}}',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0al',
  'nav.lightYears': 'años luz',
  'nav.lightYearsAbbr': 'al',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0al • {fuel} de combustible • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} años luz, {fuel} de combustible, {days}',
  'common.percent': '{value, number} %',
  'common.credits': '₡{amount, number}',
  'common.creditRange': 'de ₡{min, number} a ₡{max, number}',
  'common.days': '{count, plural, one {# día} other {# días}}',
  'cargo.salvaged': 'Recuperado',
  'cargo.unknownOrigin': 'Desconocido',
  'danger.distress.description':
    'Una nave civil está emitiendo una señal de socorro. Le fallaron los motores y necesita ayuda.',
  'danger.combat.fleeFailed':
    'Las maniobras evasivas fallaron. Los piratas alcanzaron tu casco.',
};
export default ES;
