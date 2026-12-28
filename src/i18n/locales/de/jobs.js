/** @fileoverview German messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'jobs.board.close': 'Auftragsbrett schließen',
  'jobs.board.title': 'Auftragsbrett',
  'jobs.board.accepted': 'Angenommen – {title}',
  'jobs.board.priority': 'DRINGEND',
  'jobs.board.passengerType':
    '{type, select, refugee {Auf der Flucht} business {Geschäftsreise} wealthy {Wohlhabend} scientist {Forschung} family {Familie} other {{type}}}',
  'jobs.board.passengerLine': '„{line}“',
  'jobs.board.spaceRequired':
    'Platzbedarf: {count, plural, one {# Einheit} other {# Einheiten}}',
  'jobs.board.cargo': 'Fracht: {quantity} {good}',
  'jobs.board.deliver': 'Liefern: {quantity} {good}',
  'jobs.board.discreet': 'Diskrete Lieferung',
  'jobs.board.deadline': 'Frist: {count, plural, one {# Tag} other {# Tage}}',
  'jobs.board.pays': 'Lohn: {credits}',
  'jobs.board.saturatedTitle': 'Viele Frachter auf dieser Route – weniger Lohn',
  'jobs.board.saturatedLabel':
    'Weniger Lohn: Auf dieser Route sind viele Frachter unterwegs',
  'jobs.board.onTimeBonus': '+{percent}\u00a0% bei pünktlicher Ankunft',
  'jobs.board.failureCost':
    'Bei Verspätung oder Abbruch: {fee} Vertragsstrafe, {days, plural, one {# Tag} other {# Tage}} lang keine Arbeit hier.',
  'jobs.board.accept': 'Annehmen',
  'jobs.board.banned':
    'Die Stationsleitung hat nicht vergessen, dass du deinen Vertrag nicht erfüllt hast. Hier gibt es noch {days, plural, one {# Tag} other {# Tage}} lang keine Arbeit für dich.',
  'jobs.board.empty': 'Keine Aufträge verfügbar. Schau morgen wieder vorbei.',
  'jobs.board.back': 'Zurück zur Station',
  'jobs.route.direct': '1 Sprung – Direktverbindung',
  'jobs.route.multi':
    '{hops, plural, one {# Sprung} other {# Sprünge}} – ca. {days, plural, one {# Tag} other {# Tage}} unterwegs',
  'jobs.feasibility.impossible': 'Frist wohl nicht zu schaffen',
  'jobs.feasibility.tight': 'Knappe Frist',
  'jobs.complete.title': 'Auftrag erledigt!',
  'jobs.complete.disembarks': '{name} geht von Bord.',
  'jobs.complete.satisfaction': 'Zufriedenheit: {value}\u00a0% ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'Sehr zufrieden',
  'jobs.complete.satisfaction.satisfied': 'Zufrieden',
  'jobs.complete.satisfaction.neutral': 'Neutral',
  'jobs.complete.satisfaction.dissatisfied': 'Unzufrieden',
  'jobs.complete.satisfaction.veryDissatisfied': 'Sehr unzufrieden',
  'jobs.complete.payment': 'Bezahlung:',
  'jobs.complete.unpaid': 'Unbezahlt. Ruf bei Cole +{rep}',
  'jobs.complete.fareCut': 'Weniger Fahrgeld wegen Unzufriedenheit',
  'jobs.complete.onTimeBonus': 'Mit Bonus für Pünktlichkeit',
  'jobs.complete.coleCut':
    'Coles Anteil: -{amount} (senkt deine Schulden nicht)',
  'jobs.complete.youReceive': 'Du erhältst: {amount}',
  'jobs.complete.collect': 'Lohn kassieren',
};
export default DE;
