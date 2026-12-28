/**
 * @fileoverview English messages for screens and controls. Keys are permanent.
 */

export default {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'An old ship, a deep debt, and a sky to cross',
  'view.orbit': 'Starmap',
  'view.station': 'Station',
  'view.encounter': 'Encounter',
  'view.shipLost': 'Ship Lost',
  'view.pavonisRun': 'Pavonis Run',
  'view.epilogue': 'Epilogue',
  'title.continueGame': 'Continue Game',
  'title.newGame': 'New Game',
  'title.version': 'v{version}',
  'title.loadError':
    'Your saved game could not be loaded. Starting a new game will replace it.',
  'title.loadError.corrupted': "The save file is damaged and can't be read.",
  'title.loadError.incompatible':
    "It was saved by a version of the game this one can't read.",
  'title.loadError.invalid':
    "It holds data this version of the game doesn't accept.",
  'title.loadError.unreadable': 'Something went wrong while loading it.',
  'title.loadError.copyKept':
    "A copy of the save that couldn't be loaded has been kept. ",
  'title.loadError.download': 'Download the saved game',
  'title.rejectedSave.discard': 'Discard the copy',
  'title.rejectedSave.confirmDiscard':
    'The copy will be deleted for good. Download it first if you may want it back.',
  'title.rejectedSave.discardConfirm': 'Discard',
  'title.loadRepair.heading':
    'Your saved game had damaged data, which was repaired when it loaded.',
  'title.loadRepair.credits':
    'Your credits could not be read and were reset to zero.',
  'title.loadRepair.stats':
    'Some lifetime statistics could not be read and were reset to zero.',
  'title.loadRepair.quirks':
    'A ship quirk this version of the game does not know was removed.',
  'title.loadRepair.upgrades':
    'An upgrade this version of the game does not know was removed.',
  'title.confirmNewGame.title': 'Start New Game',
  'title.confirmNewGame.message':
    'Starting a new game will overwrite your existing save. Continue?',
  'title.shipNaming.story':
    "You've hauled cargo for years, and you're tired. All you want is enough credits to retire somewhere quiet. But your ship is old, and you owe Marcus Cole {debt}, with interest ticking.",
  'title.shipNaming.inputLabel': "Your ship's name",
  'title.shipNaming.hint':
    'Optional, up to {max, number} characters. Leave blank to call it {name}.',
  'gameMode.label': 'Mode',
  'gameMode.normal': 'Normal',
  'gameMode.normal.hint':
    'If your ship is lost, you are rescued, at a heavy price.',
  'gameMode.hard': 'Hard',
  'gameMode.hard.hint': 'If your ship is lost, you die. The save is deleted.',
  'title.shipNaming.confirm': 'Confirm',
  'common.ok': 'OK',
  'common.cancel': 'Cancel',
  // What a captain with no name is called
  'common.captain': 'Captain',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0LY',
  'nav.lightYears': 'light-years',
  'nav.lightYearsAbbr': 'LY',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0LY • {fuel} fuel • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} light-years, {fuel} fuel, {days}',
  'common.percent': '{value, number}%',
  'common.credits': '₡{amount, number}',
  'common.creditRange': '₡{min, number}–₡{max, number}',
  'common.days': '{count, plural, one {# day} other {# days}}',
  'cargo.salvaged': 'Salvaged',
  'cargo.unknownOrigin': 'Unknown',
  'danger.distress.description':
    'A civilian vessel is broadcasting a distress signal. Their engines have failed and they need assistance.',
  'danger.combat.fleeFailed':
    'Evasive maneuvers failed. Pirates scored hits on your hull.',
};
