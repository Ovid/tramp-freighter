/** @fileoverview French messages for the repair panel. Keys are permanent. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'repair.system.hull': 'Coque',
  'repair.system.engine': 'Moteur',
  'repair.system.lifeSupport': 'Support vital',
  'repair.panel.close': 'Fermer le panneau des réparations',
  'repair.panel.title': 'Réparations – {system}',
  'repair.panel.errorTitle': 'Réparations – Erreur',
  'repair.panel.loadError':
    'Erreur de données système : impossible de charger le panneau des réparations. Veuillez relancer le jeu.',
  'repair.panel.back': 'Retour à la station',
  'repair.panel.repairFailed': 'Échec de la réparation : {reason}',
  'repair.panel.freeRepairCompleted':
    'Réparation gratuite effectuée : {message}',
  'repair.panel.freeRepairFailed': 'Échec de la réparation gratuite : {reason}',
  'repair.panel.patchApplied':
    'Rafistolage d’urgence effectué ({system}). +{days, plural, one {# jour} other {# jours}}.',
  'repair.panel.patchFailed': 'Échec du rafistolage d’urgence : {reason}',
  'repair.panel.cannibalized':
    'Systèmes cannibalisés pour rafistoler : {system}.',
  'repair.panel.cannibalizeFailed': 'Échec de la cannibalisation : {reason}',
  'repair.panel.shipCondition': 'État du vaisseau',
  'repair.panel.hullIntegrity': 'Intégrité de la coque',
  'repair.panel.conditionLabel': '{label} :',
  'repair.panel.fullyRepaired': 'État optimal',
  'repair.panel.repairFull': 'Complète ({cost})',
  'repair.panel.repairAmount': '+{amount} % ({cost})',
  'repair.panel.repairOptions': 'Options de réparation',
  'repair.panel.repairAll': 'Tout réparer ({cost})',
  'repair.panel.emergencyPatch': 'Rafistolage d’urgence',
  'repair.panel.emergencyWarning':
    'Réparations de fortune jusqu’à l’état de vol minimal. Comptez {days, plural, one {# jour} other {# jours}} par système.{passengers, select, yes { Le retard va mécontenter vos passagers (tarif réduit).} other {}}',
  'repair.panel.patchButton':
    'Rafistoler : {system} (+{days, plural, one {# jour} other {# jours}})',
  'repair.panel.cannibalizeHeading': 'Cannibaliser des systèmes',
  'repair.panel.cannibalizeWarning':
    'Prélevez des pièces sur d’autres systèmes. 50 % de perte (coût ×1,5).',
  'repair.panel.cannibalizeTarget':
    'Réparer : {system} ({current} % → {target} %)',
  'repair.panel.cannibalizeNeed': 'À prélever sur les donneurs : {required} %',
  'repair.panel.donor': '{system} ({condition} %, max {max} %)',
  'repair.panel.donorLabel': 'Cannibaliser : {system}',
  'repair.panel.cannibalizeButton': 'Cannibaliser ({allocated}/{required} %)',
  'repair.panel.npcDiscountHeading': 'Remise PNJ appliquée',
  'repair.panel.npcDiscount':
    '{npc} vous accorde une remise de {percent} sur les réparations.',
  'repair.panel.discountIncluded':
    'Tous les prix de réparation ci-dessus incluent cette remise.',
  'repair.panel.freeRepair': 'Réparation gratuite',
  'repair.panel.tier.family': 'Niveau Famille :',
  'repair.panel.tier.trusted': 'Niveau « De confiance » :',
  'repair.panel.tierLimit': 'Jusqu’à {percent} % de dégâts de coque réparés',
  'repair.panel.tierLimitPerVisit':
    'Jusqu’à {percent} % de dégâts de coque réparés (une fois par visite)',
  'repair.panel.oncePerVisit': 'Une fois par visite',
  'repair.panel.willRepair': 'Réparation prévue : {percent} de dégâts de coque',
  'repair.panel.noDamage': 'Aucun dégât de coque à réparer',
  'repair.panel.getFreeRepair': 'Obtenir la réparation gratuite',
  'repair.panel.requirementsHeading': 'Conditions de réparation gratuite',
  'repair.panel.requirementsNotMet': 'Conditions non remplies',
  'repair.panel.tierRequirements': 'Conditions par niveau :',
  'repair.panel.noNpcs':
    'Aucun PNJ de cette station ne propose de réparation gratuite.',
};

export default FR;
