/** @fileoverview French messages for the station menu and arrival notices. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'station.menu.undock': 'Quitter la station',
  'station.menu.services': 'Services',
  'station.menu.backToStation': 'Retour à la station',
  'station.menu.title': 'Station {system}',
  'station.menu.system': 'Système : ',
  'station.menu.distanceFromSol': 'Distance de Sol : ',
  'station.menu.jobBoard': 'Tableau des missions',
  'station.menu.finance': 'Finances',
  'station.menu.trade': 'Commerce',
  'station.menu.refuel': 'Ravitaillement',
  'station.menu.repairs': 'Réparations',
  'station.menu.infoBroker': 'Courtier en informations',
  'station.menu.upgrades': 'Améliorations',
  'station.menu.cargoManifest': 'Manifeste de cargaison',
  'station.menu.shipStatus': 'État du vaisseau',
  'station.jobFailed.title': 'Mission échouée',
  'station.jobFailed.cargoLost': '{title} — sa cargaison a été perdue.',
  'station.jobFailed.kidnapped':
    '{title} — les pirates ont enlevé la personne qui voyageait à votre bord.',
  'station.jobFailed.late':
    '{title} — la livraison au système {destination} n’a pas été effectuée à temps.',
  'station.jobFailed.fee':
    'Vous avez payé une pénalité de rupture de contrat de {fee}.',
  'station.jobFailed.ban':
    'La station {station} ne vous proposera plus de travail pendant {days, plural, one {# jour} other {# jours}}.',
  'station.people.title': 'PERSONNES',
  'station.arrival.fee': 'Frais d’amarrage : {fee}.',
  'station.arrival.feeDiscount':
    'Frais d’amarrage : {fee} (remise de {discount, number} % — {npc}).',
  'station.arrival.debt': '{amount} ajoutés à votre dette.',
  'station.arrival.gift':
    'Le père Okonkwo vous donne {qty, plural, one {# unité} other {# unités}} de médicaments : « {line} »',
  'station.arrival.giftNoRoom': 'Le père Okonkwo : « {line} »',
};
export default FR;
