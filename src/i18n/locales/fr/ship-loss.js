/** @fileoverview French messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'shipLoss.rescued.title': 'Sauvetage',
  'shipLoss.died.title': 'Vous avez péri avec le vaisseau',
  'shipLoss.system':
    '{system, select, hull {La coque a cédé.} engine {Le moteur a lâché.} other {Le support vital a lâché.}}',
  'shipLoss.cause.jump':
    'Le vaisseau a été perdu pendant le saut (destination : {system}).',
  'shipLoss.cause.fleePirates':
    'Le vaisseau a été perdu en fuyant des pirates (système : {system}).',
  'shipLoss.cause.fightPirates':
    'Le vaisseau a été perdu en combattant des pirates (système : {system}).',
  'shipLoss.cause.fleeCustoms':
    'Le vaisseau a été perdu en fuyant la douane (système : {system}).',
  'shipLoss.rescued.tow':
    'Une équipe de secours a remorqué votre vaisseau jusqu’ici. Marcus Cole l’a payée et compte bien récupérer son argent.',
  'shipLoss.bill.title': 'Ce que cela a coûté',
  'shipLoss.bill.cargo': 'Cargaison perdue :',
  'shipLoss.bill.cargoItem': '{qty, number} × {good}',
  'shipLoss.bill.jobs': 'Missions échouées :',
  'shipLoss.bill.credits': 'Crédits perdus :',
  'shipLoss.bill.fine': 'Amende ajoutée à votre dette :',
  'shipLoss.bill.time': 'Temps perdu :',
  'shipLoss.bill.interest': 'Intérêts ajoutés :',
  'shipLoss.bill.tow': 'Remorquage :',
  'shipLoss.bill.stake': 'Prêtés pour repartir :',
  'shipLoss.bill.debt': 'Votre dette envers Cole :',
  'shipLoss.bill.change': '{before, number} → {after, number}',
  'shipLoss.bill.raised': 'Réparations jusqu’à {percent, number} % :',
  'shipLoss.bill.missedCheckIn': 'Vous avez manqué une échéance de Cole.',
  'shipLoss.bill.favorLapsed':
    'Cole vous avait demandé un service, et vous ne lui avez pas répondu.',
  'shipLoss.bill.favorOffered': 'Cole a un service à vous demander.',
  'shipLoss.bill.defaulted':
    'Vous n’avez pas remboursé votre prêt à temps. Prêt accordé par : {npc}.',
  'shipLoss.died.ship': 'Vaisseau :',
  'shipLoss.died.captain': 'Capitaine :',
  'shipLoss.died.system': 'Système :',
};
export default FR;
