/** @fileoverview German messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'cargo.units': '{count, plural, one {# Einheit} other {# Einheiten}}',
  'cargo.perUnit': '{price}/Einheit',
  'cargo.capacity': 'Kapazität:',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} Einheiten',
  'cargo.empty': 'Keine Fracht',
  'cargo.age': '{days, plural, =0 {heute} one {vor # Tag} other {vor # Tagen}}',
  'cargo.stack.qty': 'Menge: {qty}',
  'cargo.stack.qtyAndPrice': 'Menge: {qty} | Kaufpreis: {price}/Einheit',
  'cargo.manifest.close': 'Frachtliste schließen',
  'cargo.manifest.title': 'FRACHTLISTE – {ship}',
  'cargo.manifest.capacitySplit':
    '(Fracht: {cargo} + Passagiere: {passengers})',
  'cargo.manifest.passengers': 'Passagiere',
  'cargo.manifest.type': 'Typ:',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Auf der Flucht} business {Geschäftsreise} wealthy {Wohlhabend} scientist {Forschung} family {Familie} other {Unbekannt}}',
  'cargo.manifest.cargoSpace': 'Platzbedarf:',
  'cargo.manifest.destination': 'Ziel:',
  'cargo.manifest.satisfaction': 'Zufriedenheit:',
  'cargo.manifest.cargo': 'Fracht',
  'cargo.manifest.hiddenCompartment': 'Geheimfach',
  'cargo.manifest.totalValue': 'Gesamtwert:',
  'cargo.manifest.illegal':
    'Illegal: wird in jedem System vom Zoll beschlagnahmt',
  'cargo.manifest.restricted':
    'Hier reguliert: kann vom Zoll beschlagnahmt werden',
  'cargo.manifest.quantity': 'Menge:',
  'cargo.manifest.purchasedAt': 'Gekauft bei:',
  'cargo.manifest.purchasePrice': 'Kaufpreis:',
  'cargo.manifest.purchased': 'Gekauft:',
  'cargo.manifest.currentValue': 'Aktueller Wert:',
  'cargo.jettison.button': 'Abwerfen',
  'cargo.jettison.label': '{good} abwerfen',
  'cargo.jettison.labelHidden': '{good} aus dem Geheimfach abwerfen',
  'cargo.jettison.units': 'Einheiten zum Abwerfen',
  'cargo.jettison.confirm': 'Abwerfen bestätigen',
  'cargo.storage.emptyStore': 'Keine Fracht zum Einlagern',
  'cargo.storage.emptyRetrieve': 'Kein Platz im Frachtraum',
  'cargo.storage.oneLess':
    '{good}, gekauft für {price, number} Credits: eine Einheit weniger {mode, select, store {einlagern} other {abholen}}',
  'cargo.storage.oneMore':
    '{good}, gekauft für {price, number} Credits: eine Einheit mehr {mode, select, store {einlagern} other {abholen}}',
  'cargo.storage.asManyAsFit':
    '{good}, gekauft für {price, number} Credits: so viel wie möglich {mode, select, store {einlagern} other {abholen}}',
  'cargo.storage.max': 'Max.',
  'cargo.storage.jobCargo': 'Auftragsfracht (nicht einlagerbar)',
  'cargo.storage.selectedStore':
    'Ausgewählt: {selected} / {limit} ({stored} bereits eingelagert)',
  'cargo.storage.selectedRetrieve':
    'Ausgewählt: {selected} / {limit} (Platz im Frachtraum)',
  'cargo.storage.favorWarning':
    'Einlagern kostet einen Gefallen bei {npc}: {days, plural, one {# Tag} other {# Tage}} lang kein weiteres Einlagern und kein Kredit.',
  'cargo.storage.confirm':
    '{count, plural, one {# Einheit} other {# Einheiten}} {mode, select, store {einlagern} other {abholen}}',
};
export default DE;
