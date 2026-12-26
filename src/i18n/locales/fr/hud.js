/** @fileoverview French messages for the HUD. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'hud.activeMissions.heading': 'Missions en cours',
  'hud.activeMissions.destination': '→ {destination}',
  'hud.activeMissions.quest': 'Quête',
  'hud.activeMissions.ongoing': 'En cours',
  'hud.activeMissions.rumors': 'Les rumeurs circulent',
  'hud.activeMissions.cargoProgress': '{held}/{needed} {good}',
  'hud.activeMissions.daysRemaining':
    '{days, plural, one {# j restant} other {# j restants}}',
  'hud.activeMissions.dueToday': 'Échéance aujourd’hui',
  'hud.activeMissions.expired': 'EXPIRÉE',
  'hud.activeMissions.abandon.title': 'Abandonner la mission ?',
  'hud.activeMissions.abandon.confirm': 'Abandonner',
  'hud.activeMissions.abandon.keep': 'Garder la mission',
  'hud.activeMissions.abandon.question': 'Abandonner « {title} » ?',
  'hud.activeMissions.abandon.message': '{question} {terms}.',
  'hud.activeMissions.abandon.nextTerm': '{first}, {second}',
  'hud.activeMissions.abandon.lastTerm': '{first} et {second}',
  'hud.activeMissions.abandon.fee':
    'vous paierez {fee} de pénalité de rupture de contrat',
  'hud.activeMissions.abandon.ban':
    'la station {giver} ne vous proposera plus de travail pendant {days, plural, one {# jour} other {# jours}}',
  'hud.activeMissions.abandon.faction':
    'votre réputation auprès {faction, select, authorities {des autorités} traders {des marchands} outlaws {des hors-la-loi} civilians {des civils} other {de {faction}}} {direction, select, drops {baisse} other {monte}} de {amount}',
  'hud.activeMissions.abandon.npc':
    'l’opinion de {name} à votre égard {direction, select, drops {baisse} other {monte}} de {amount}',
  'hud.activeMissions.abandon.karma':
    'votre karma {direction, select, drops {baisse} other {monte}} de {amount}',
  'hud.date.label': 'Date :',
  'hud.location.system': 'Système :',
  'hud.location.distanceFromSol': 'Distance de Sol :',
  'hud.resources.credits': 'Crédits :',
  'hud.resources.debt': 'Dette :',
  'hud.rumorAlert.message': 'La rumeur de votre cargaison illicite se répand…',
  'hud.quickAccess.label': 'Accès rapide :',
  'hud.quickAccess.dock': 'Accoster',
  'hud.quickAccess.systemInfo': 'Itinéraires',
  'hud.shipStatus.fuel': 'Carburant :',
  'hud.shipStatus.fuelMeter': 'Carburant',
  'hud.shipStatus.fuelValueText': '{fuel} sur {capacity} de carburant',
  'hud.shipStatus.fuelAmount': '{fuel} / {capacity}',
  'hud.shipStatus.hull': 'Coque :',
  'hud.shipStatus.hullMeter': 'Coque',
  'hud.shipStatus.engine': 'Moteur :',
  'hud.shipStatus.engineMeter': 'Moteur',
  'hud.shipStatus.lifeSupport': 'Survie :',
  'hud.shipStatus.lifeSupportMeter': 'Support vital',
  'hud.shipStatus.cargo': 'Soute :',
  'hud.shipStatus.cargoAmount': '{used}/{capacity}',
  'hud.mobile.fuel': 'Carburant {value}',
  'hud.mobile.hull': 'Coque {value, number} %',
  'hud.mobile.engine': 'Moteur {value, number} %',
  'hud.mobile.lifeSupport': 'Survie {value, number} %',
  'hud.mobile.collapse': 'Replier l’interface',
  'hud.mobile.expand': 'Déplier l’interface',
  'hud.mobile.details': 'Détails de l’état du vaisseau',
};
export default FR;
