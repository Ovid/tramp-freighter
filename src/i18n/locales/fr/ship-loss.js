/** @fileoverview French messages for the screen shown when the ship is lost. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'shipLoss.rescued.title': 'Secours',
  'shipLoss.died.title': 'Perte du vaisseau et de son équipage',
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
    'Une équipe de secours vous a remorqué jusqu’ici. Marcus Cole a payé la note et compte bien la récupérer.',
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
  'shipLoss.bill.raised': 'Réparé jusqu’à {percent, number} % :',
  'shipLoss.bill.missedCheckIn': 'Vous avez manqué une échéance de Cole.',
  'shipLoss.bill.favorLapsed':
    'Vous n’avez pas répondu au service que Cole vous demandait.',
  'shipLoss.bill.favorOffered': 'Cole a un service à vous demander.',
  'shipLoss.bill.defaulted':
    'Vous n’avez pas remboursé votre prêt à temps. Prêt accordé par : {npc}.',
  'shipLoss.died.ship': 'Vaisseau :',
  'shipLoss.died.captain': 'Capitaine :',
  'shipLoss.died.system': 'Système :',
};
export default FR;
