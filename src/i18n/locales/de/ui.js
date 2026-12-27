/** @fileoverview German messages for screens and controls. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'title.gameName': 'Tramp Freighter Blues',
  'title.subtitle':
    'Ein altes Schiff, hohe Schulden und ein ganzer Himmel vor dir',
  'view.shipNaming': 'Schiffsname',
  'view.orbit': 'Sternenkarte',
  'view.station': 'Station',
  'view.encounter': 'Begegnung',
  'view.pavonisRun': 'Pavonis-Flug',
  'view.epilogue': 'Epilog',
  'title.continueGame': 'Spiel fortsetzen',
  'title.newGame': 'Neues Spiel',
  'title.version': 'v{version}',
  'title.loadError':
    'Dein Spielstand konnte nicht geladen werden. Ein neues Spiel ersetzt ihn.',
  'title.loadError.corrupted': 'Die Datei ist beschädigt und nicht lesbar.',
  'title.loadError.incompatible':
    'Er stammt aus einer Version, die dieses Spiel nicht lesen kann.',
  'title.loadError.invalid':
    'Er enthält Daten, die diese Version des Spiels nicht akzeptiert.',
  'title.loadError.unreadable': 'Beim Laden ist etwas schiefgegangen.',
  'title.loadError.copyKept':
    'Eine Kopie des nicht ladbaren Spielstands wurde aufbewahrt. ',
  'title.loadError.download': 'Spielstand herunterladen',
  'title.rejectedSave.discard': 'Kopie löschen',
  'title.rejectedSave.confirmDiscard':
    'Die Kopie wird endgültig gelöscht. Lade sie vorher herunter, falls du sie noch brauchst.',
  'title.rejectedSave.discardConfirm': 'Löschen',
  'title.loadRepair.heading':
    'Dein Spielstand enthielt beschädigte Daten. Sie wurden beim Laden repariert.',
  'title.loadRepair.credits':
    'Deine Credits waren nicht lesbar und wurden auf null gesetzt.',
  'title.loadRepair.stats':
    'Einige Statistiken waren nicht lesbar und wurden auf null gesetzt.',
  'title.loadRepair.quirks':
    'Eine Macke, die diese Version des Spiels nicht kennt, wurde entfernt.',
  'title.loadRepair.upgrades':
    'Ein Upgrade, das diese Version des Spiels nicht kennt, wurde entfernt.',
  'title.confirmNewGame.title': 'Neues Spiel starten',
  'title.confirmNewGame.message':
    'Ein neues Spiel überschreibt deinen Spielstand. Fortfahren?',
  'title.shipNaming.suggestion.serendipity': 'Fügung',
  'title.shipNaming.suggestion.lucky_break': 'Glückstreffer',
  'title.shipNaming.suggestion.second_chance': 'Zweite Chance',
  'title.shipNaming.suggestion.wanderer': 'Sternenstreuner',
  'title.shipNaming.suggestion.free_spirit': 'Freigeist',
  'title.shipNaming.suggestion.horizons_edge': 'Horizont',
  'title.shipNaming.suggestion.stardust_runner': 'Sternenstaub',
  'title.shipNaming.suggestion.cosmic_drifter': 'Treibgut',
  'title.shipNaming.title': 'Gib deinem Schiff einen Namen',
  'title.shipNaming.story':
    'Seit Jahren fliegst du Fracht, und du hast genug davon. Du willst nur noch genügend Credits, um dich irgendwo zur Ruhe zu setzen. Aber dein Schiff ist alt, und du schuldest Marcus Cole {debt}. Die Zinsen laufen.',
  'title.shipNaming.description': 'Wie soll es heißen?',
  'title.shipNaming.placeholder': 'Schiffsname\u00a0…',
  'title.shipNaming.inputLabel': 'Schiffsname',
  'title.shipNaming.blank':
    'Dein Schiff braucht einen Namen. Gib einen ein oder nimm einen Vorschlag.',
  'title.shipNaming.suggestions': 'Vorschläge:',
  'title.shipNaming.confirm': 'Bestätigen',
  'common.ok': 'OK',
  'common.cancel': 'Abbrechen',
  'common.captain': 'Captain',
  'nav.distance': '{distance, number, ::.0}\u00a0{unit}',
  'nav.distanceLy': '{distance, number, ::.0}\u00a0Lj',
  'nav.lightYears': 'Lichtjahre',
  'nav.lightYearsAbbr': 'Lj',
  'nav.connection.summary':
    '{distance, number, ::.0}\u00a0Lj • {fuel} Treibstoff • {days}',
  'nav.connection.details':
    '{distance, number, ::.0} Lichtjahre, {fuel} Treibstoff, {days}',
  'common.percent': '{value, number}\u00a0%',
  'common.credits': '{amount, number}\u00a0₡',
  'common.creditRange': '{min, number}–{max, number}\u00a0₡',
  'common.days': '{count, plural, one {# Tag} other {# Tage}}',
  'cargo.salvaged': 'Geborgen',
  'cargo.unknownOrigin': 'Unbekannt',
  'danger.distress.description':
    'Ein ziviles Schiff sendet einen Notruf. Die Triebwerke sind ausgefallen, die Crew braucht Hilfe.',
  'danger.combat.fleeFailed':
    'Ausweichmanöver gescheitert. Die Piraten haben deine Hülle getroffen.',
};
export default DE;
