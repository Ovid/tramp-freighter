/** @fileoverview French messages for the job board and job completion. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'jobs.board.close': 'Fermer le tableau des missions',
  'jobs.board.title': 'Tableau des missions',
  'jobs.board.accepted': 'Mission acceptée : {title}',
  'jobs.board.priority': 'PRIORITAIRE',
  'jobs.board.passengerType':
    '{type, select, refugee {Personne réfugiée} business {Affaires} wealthy {Personne fortunée} scientist {Scientifique} family {Famille} other {{type}}}',
  'jobs.board.passengerLine': '« {line} »',
  'jobs.board.spaceRequired':
    'Place requise : {count, plural, one {# unité} other {# unités}}',
  'jobs.board.cargo': 'Cargaison : {quantity} × {good}',
  'jobs.board.deliver': 'Livrer : {quantity} × {good}',
  'jobs.board.discreet': 'Livraison discrète',
  'jobs.board.deadline':
    'Délai : {count, plural, one {# jour} other {# jours}}',
  'jobs.board.pays': 'Rémunération : {credits}',
  'jobs.board.saturatedTitle':
    'Les transporteurs abondent sur cette route — paie réduite',
  'jobs.board.saturatedLabel':
    'Paie réduite : les transporteurs abondent sur cette route',
  'jobs.board.onTimeBonus': '+{percent} % en cas d’arrivée à l’heure',
  'jobs.board.failureCost':
    'Délai dépassé ou abandon : pénalité de {fee}, et plus de travail ici pendant {days, plural, one {# jour} other {# jours}}.',
  'jobs.board.accept': 'Accepter',
  'jobs.board.banned':
    'Le chef de station n’a pas oublié le contrat que vous n’avez pas honoré. Pas de travail pour vous ici avant {days, plural, one {# jour} other {# jours}}.',
  'jobs.board.empty': 'Aucun contrat disponible. Revenez demain.',
  'jobs.board.back': 'Retour à la station',
  'jobs.route.direct': '1 étape — saut direct',
  'jobs.route.multi':
    '{hops, plural, one {# étape} other {# étapes}} — ~{days} jours de voyage',
  'jobs.feasibility.impossible': 'Délai sans doute intenable',
  'jobs.feasibility.tight': 'Délai serré',
  'jobs.complete.title': 'Mission accomplie !',
  'jobs.complete.disembarks': '{name} débarque.',
  'jobs.complete.satisfaction': 'Satisfaction : {value} % ({label})',
  'jobs.complete.satisfaction.verySatisfied': 'excellente',
  'jobs.complete.satisfaction.satisfied': 'bonne',
  'jobs.complete.satisfaction.neutral': 'moyenne',
  'jobs.complete.satisfaction.dissatisfied': 'mauvaise',
  'jobs.complete.satisfaction.veryDissatisfied': 'très mauvaise',
  'jobs.complete.payment': 'Paiement :',
  'jobs.complete.unpaid': 'Non rémunéré. Réputation auprès de Cole +{rep}',
  'jobs.complete.fareCut': 'Tarif réduit pour cause d’insatisfaction',
  'jobs.complete.onTimeBonus': 'Prime de ponctualité incluse',
  'jobs.complete.coleCut':
    'Part de Cole : -{amount} (ne réduit pas votre dette)',
  'jobs.complete.youReceive': 'Vous recevez : {amount}',
  'jobs.complete.collect': 'Encaisser',
};

export default FR;
