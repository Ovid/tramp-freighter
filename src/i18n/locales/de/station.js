/** @fileoverview German messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'station.menu.undock': 'Abdocken',
  'station.menu.services': 'Dienste',
  'station.menu.backToStation': 'Zurück zur Station',
  'station.menu.title': 'Station {system}',
  'station.menu.system': 'System: ',
  'station.menu.distanceFromSol': 'Entfernung zu Sol: ',
  'station.menu.jobBoard': 'Auftragsbrett',
  'station.menu.finance': 'Finanzen',
  'station.menu.trade': 'Handel',
  'station.menu.refuel': 'Tanken',
  'station.menu.repairs': 'Reparaturen',
  'station.menu.infoBroker': 'Infobroker',
  'station.menu.upgrades': 'Upgrades',
  'station.menu.cargoManifest': 'Frachtliste',
  'station.menu.shipStatus': 'Schiffsstatus',
  'station.jobFailed.title': 'Auftrag gescheitert',
  'station.jobFailed.cargoLost': '{title} – die Fracht ist verloren.',
  'station.jobFailed.kidnapped':
    '{title} – Piraten haben deinen Passagier entführt.',
  'station.jobFailed.late':
    '{title} – die Lieferung nach {destination} kam nicht rechtzeitig.',
  'station.jobFailed.fee': 'Du hast {fee} Vertragsstrafe gezahlt.',
  'station.jobFailed.ban':
    '{station} hat {days, plural, one {# Tag} other {# Tage}} lang keine Arbeit für dich.',
  'station.people.title': 'LEUTE',
  'station.arrival.fee': 'Andockgebühr: {fee}.',
  'station.arrival.feeDiscount':
    'Andockgebühr: {fee} ({discount, number}\u00a0% Rabatt dank {npc}).',
  'station.arrival.debt': 'Deine Schulden steigen um {amount}.',
  'station.arrival.gift':
    'Pater Okonkwo gibt dir {qty, plural, one {# Einheit} other {# Einheiten}} Medikamente: „{line}“',
  'station.arrival.giftNoRoom': 'Pater Okonkwo: „{line}“',
};
export default DE;
