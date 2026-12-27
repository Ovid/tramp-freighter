/**
 * @fileoverview English messages for screens and controls. Keys are permanent.
 */

export default {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle': 'An old ship, a deep debt, and a sky to cross',
  'view.shipNaming': 'Name Your Ship',
  'view.orbit': 'Starmap',
  'view.station': 'Station',
  'view.encounter': 'Encounter',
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
  'title.shipNaming.suggestion.serendipity': 'Serendipity',
  'title.shipNaming.suggestion.lucky_break': 'Lucky Break',
  'title.shipNaming.suggestion.second_chance': 'Second Chance',
  'title.shipNaming.suggestion.wanderer': 'Wanderer',
  'title.shipNaming.suggestion.free_spirit': 'Free Spirit',
  'title.shipNaming.suggestion.horizons_edge': "Horizon's Edge",
  'title.shipNaming.suggestion.stardust_runner': 'Stardust Runner',
  'title.shipNaming.suggestion.cosmic_drifter': 'Cosmic Drifter',
  'title.shipNaming.title': 'Name Your Ship',
  'title.shipNaming.story':
    "You've hauled cargo for years, and you're tired. All you want is enough credits to retire somewhere quiet. But your ship is old, and you owe Marcus Cole {debt}, with interest ticking.",
  'title.shipNaming.description': 'What will you call her?',
  'title.shipNaming.placeholder': 'Enter ship name...',
  'title.shipNaming.inputLabel': 'Ship name',
  'title.shipNaming.blank':
    'Your ship needs a name. Type one, or pick a suggestion.',
  'title.shipNaming.suggestions': 'Suggestions:',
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
