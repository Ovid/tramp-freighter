/** @fileoverview French messages for the cargo manifest and cargo storage. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'cargo.units': '{count, plural, one {# unité} other {# unités}}',
  'cargo.perUnit': '{price}/unité',
  'cargo.capacity': 'Capacité :',
  'cargo.usedOfCapacity': '{used} / {capacity}',
  'cargo.usedOfCapacityUnits': '{used} / {capacity} unités',
  'cargo.empty': 'Aucune cargaison',
  'cargo.age':
    '{days, plural, =0 {aujourd’hui} one {il y a # jour} other {il y a # jours}}',
  'cargo.stack.qty': 'Qté : {qty}',
  'cargo.stack.qtyAndPrice': 'Qté : {qty} | Prix d’achat : {price}/unité',
  'cargo.manifest.close': 'Fermer le manifeste de cargaison',
  'cargo.manifest.title': 'MANIFESTE DE CARGAISON — {ship}',
  'cargo.manifest.capacitySplit':
    '(cargaison : {cargo} + passagers : {passengers})',
  'cargo.manifest.passengers': 'Passagers',
  'cargo.manifest.type': 'Type :',
  'cargo.manifest.passengerType':
    '{type, select, refugee {Personne réfugiée} business {Affaires} wealthy {Personne fortunée} scientist {Scientifique} family {Famille} other {Inconnu}}',
  'cargo.manifest.cargoSpace': 'Espace occupé :',
  'cargo.manifest.destination': 'Destination :',
  'cargo.manifest.satisfaction': 'Satisfaction :',
  'cargo.manifest.cargo': 'Cargaison',
  'cargo.manifest.hiddenCompartment': 'Compartiment caché',
  'cargo.manifest.totalValue': 'Valeur totale :',
  'cargo.manifest.illegal':
    'Illégal : saisie par les douanes dans tous les systèmes',
  'cargo.manifest.restricted':
    'Réglementé ici : risque de saisie par les douanes',
  'cargo.manifest.quantity': 'Quantité :',
  'cargo.manifest.purchasedAt': 'Lieu d’achat :',
  'cargo.manifest.purchasePrice': 'Prix d’achat :',
  'cargo.manifest.purchased': 'Date d’achat :',
  'cargo.manifest.currentValue': 'Valeur actuelle :',
  'cargo.jettison.button': 'Larguer',
  'cargo.jettison.label': 'Larguer {good}',
  'cargo.jettison.labelHidden': 'Larguer {good} du compartiment caché',
  'cargo.jettison.units': 'Unités à larguer',
  'cargo.jettison.confirm': 'Confirmer le largage',
  'cargo.storage.emptyStore': 'Aucune cargaison à mettre en dépôt',
  'cargo.storage.emptyRetrieve': 'Plus de place dans votre soute',
  'cargo.storage.oneLess':
    '{mode, select, store {Stocker} other {Récupérer}} une unité de moins : {good}, achat à {price, number} crédits',
  'cargo.storage.oneMore':
    '{mode, select, store {Stocker} other {Récupérer}} une unité de plus : {good}, achat à {price, number} crédits',
  'cargo.storage.asManyAsFit':
    '{mode, select, store {Stocker} other {Récupérer}} le maximum possible : {good}, achat à {price, number} crédits',
  'cargo.storage.max': 'Max.',
  'cargo.storage.jobCargo': 'Cargaison de mission (dépôt impossible)',
  'cargo.storage.selectedStore':
    'Sélection : {selected} / {limit} ({stored} déjà en dépôt)',
  'cargo.storage.selectedRetrieve':
    'Sélection : {selected} / {limit} (place en soute)',
  'cargo.storage.favorWarning':
    'Ce dépôt compte comme un service rendu ({npc}) : plus de dépôt ni de prêt de sa part pendant {days, plural, one {# jour} other {# jours}}.',
  'cargo.storage.confirm':
    '{mode, select, store {Stocker} other {Récupérer}} {count, plural, one {# unité} other {# unités}}',
};
export default FR;
