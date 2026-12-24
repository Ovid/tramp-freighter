/**
 * @fileoverview French messages for trading, ship, repair and navigation
 * results. Keys are permanent.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'game.trade.invalidQuantity':
    'La quantité doit être un nombre entier positif',
  'game.trade.noMarketPrice': 'Cette marchandise n’a pas de prix sur ce marché',
  'game.trade.insufficientCredits': 'Crédits insuffisants',
  'game.trade.noCargoSpace': 'Pas assez de place en soute',
  'game.trade.invalidStack': 'Lot de cargaison invalide',
  'game.trade.jobCargo': 'La cargaison d’une mission ne peut pas être vendue',
  'game.trade.notEnoughInStack': 'Quantité insuffisante dans ce lot',
  'game.trade.noFence': 'Aucun receleur d’ici n’en veut',
  'game.ship.refuel.notPositive': 'La quantité de carburant doit être positive',
  'game.ship.refuel.beyondCapacity':
    'Impossible de dépasser la capacité du réservoir ({max, number})',
  'game.ship.refuel.insufficientCredits': 'Crédits insuffisants pour le plein',
  'game.ship.repair.invalidSystem': 'Type de système invalide',
  'game.ship.repair.notPositive': 'La réparation doit être positive',
  'game.ship.repair.atMax': 'Système déjà en parfait état',
  'game.ship.repair.insufficientCredits':
    'Crédits insuffisants pour la réparation',
  'game.ship.repair.exceedsMax': 'La réparation dépasserait l’état maximal',
  'game.ship.repair.allAtMax': 'Tous les systèmes sont déjà en parfait état',
  'game.ship.repair.insufficientCreditsAll':
    'Crédits insuffisants pour une réparation complète',
  'game.ship.repair.notCritical':
    '{system, select, hull {La coque n’est pas gravement endommagée} engine {Le moteur n’est pas gravement endommagé} other {Le support vital n’est pas gravement endommagé}}',
  'game.ship.repair.canAffordStandard':
    'Vous pouvez payer une réparation standard',
  'game.ship.repair.donateOnce': 'Chaque système ne peut donner qu’une fois',
  'game.ship.repair.invalidDonor': 'Type de système donneur invalide',
  'game.ship.repair.donateToItself':
    '{system, select, hull {La coque ne peut pas se donner à elle-même} engine {Le moteur ne peut pas se donner à lui-même} other {Le support vital ne peut pas se donner à lui-même}}',
  'game.ship.repair.donationNotPositive': 'Le don doit être positif',
  'game.ship.repair.donorCritical':
    '{system, select, hull {La coque est gravement endommagée et ne peut rien donner} engine {Le moteur est gravement endommagé et ne peut rien donner} other {Le support vital est gravement endommagé et ne peut rien donner}}',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {La coque passerait sous le seuil de sécurité} engine {Le moteur passerait sous le seuil de sécurité} other {Le support vital passerait sous le seuil de sécurité}}',
  'game.ship.repair.donationShort':
    'Total donné insuffisant ({donated, number}) — il faut au moins {required, number}',
  'game.ship.repair.requiresTrusted':
    'Relation de confiance requise (actuellement : {tier})',
  'game.ship.repair.freeUsed':
    'Réparation gratuite déjà utilisée pour cette visite',
  'game.ship.repair.invalidHullPercent':
    'Pourcentage de dégâts de coque invalide',
  'game.ship.repair.noHullDamage': 'Aucun dégât de coque à réparer',
  'game.ship.repair.freeRepaired':
    '{percent, number} % de dégâts de coque réparés',
  'game.ship.quirk.unknown': 'Particularité inconnue',
  'game.ship.quirk.alreadyInstalled': 'Particularité déjà présente',
  'game.ship.quirk.notInstalled': 'Particularité absente',
  'game.ship.upgrade.unknown': 'Amélioration inconnue',
  'game.ship.upgrade.alreadyInstalled': 'Amélioration déjà installée',
  'game.ship.upgrade.notInstalled': 'Amélioration non installée',
  'game.ship.upgrade.installed': 'Déjà installée',
  'game.ship.warning.hull': 'Risque de perte de cargaison pendant les sauts',
  'game.ship.warning.engine':
    'Risque d’échec de saut — réparations immédiates recommandées',
  'game.ship.warning.lifeSupport':
    'État critique — réparations urgentes requises',
  'game.ship.cargo.notEnoughInCargo': 'Quantité insuffisante en soute',
  'game.ship.cargo.noHiddenSpace': 'Pas assez de place dans la soute cachée',
  'game.ship.cargo.notEnoughInHidden':
    'Quantité insuffisante dans la soute cachée',
  'game.ship.cargo.noRegularSpace': 'Pas assez de place dans la soute normale',
  'game.ship.cargo.abandonMission': 'Abandonnez plutôt la mission',
  'game.ship.cargo.notEnoughGood': 'Quantité insuffisante : {good}.',
  'game.nav.alreadyJumping': 'Saut déjà en cours',
  'game.unexpectedError':
    'Une erreur est survenue. Si le jeu se comporte bizarrement, rechargez la page.',
  'game.nav.encounterBeforeJump': 'Terminez la rencontre avant de sauter',
  'game.nav.encounterBeforeDock': 'Terminez la rencontre avant d’accoster',
  'game.nav.notDocked': 'Accostez d’abord à une station',
  'game.nav.noStation': 'Il n’y a pas de station ici',
  'game.nav.noConnection':
    'Aucun trou de ver ne mène à ce système. Sautez d’abord vers un système connecté.',
  'game.nav.invalidSystem': 'Identifiant de système invalide',
  'game.nav.insufficientFuel':
    'Carburant insuffisant pour ce saut. Faites le plein dans une station.',
  'game.nav.criticalSystem':
    '{system, select, hull {Coque} engine {Moteur} other {Support vital}} ({value, number} %)',
  'game.nav.criticalDamage':
    'Dommages critiques : {systems}. Réparations requises avant le départ.',
  'game.nav.starKind':
    '{kind, select, mainSequence {étoile de la séquence principale} redDwarf {naine rouge} whiteDwarf {naine blanche} brownDwarf {naine brune} other {étoile}}',
  'game.ship.failure.notAChoice':
    '« {choice} » n’est pas un choix possible ici',
  'game.ship.failure.luckDidNotUndo': 'La chance n’a pas annulé cette panne',
  'game.ship.failure.callForHelpCredits':
    'Pas assez de crédits pour appeler à l’aide',
  'game.ship.failure.hullBreach':
    'Brèche dans la coque ! Les cloisons d’urgence ont tenu, mais la soute s’est vidée dans l’espace.',
  'game.ship.failure.restartSuccess':
    'Redémarrage d’urgence réussi ! Le moteur tourne à nouveau, mais son état s’est dégradé.',
  'game.ship.failure.restartFailed':
    'Échec du redémarrage d’urgence. L’état du moteur s’est aggravé et vous restez en panne.',
  'game.ship.failure.callForHelp':
    'Le remorqueur de secours est arrivé et a réparé votre moteur. Frais de service facturés, temps perdu.',
  'game.ship.failure.juryRigSuccess':
    'Réparation de fortune réussie ! Le bricolage a remis le moteur en marche.',
  'game.ship.failure.juryRigFailed':
    'Échec de la réparation de fortune. L’état du moteur s’est aggravé et vous restez en panne.',
  'game.ship.failure.lifeSupport':
    'Urgence du support vital ! Les systèmes de secours ont pris le relais, mais l’état général s’est dégradé.',
  'game.ship.effect.fuelConsumption':
    'Consommation de carburant : {value, number, ::sign-except-zero} %',
  'game.ship.effect.hullDegradation':
    'Usure de la coque : {value, number, ::sign-except-zero} %',
  'game.ship.effect.lifeSupportDrain':
    'Consommation du support vital : {value, number, ::sign-except-zero} %',
  'game.ship.effect.npcRepGain':
    'Gains de réputation : {value, number, ::sign-except-zero} %',
  'game.ship.effect.fuelCapacity':
    'Capacité de carburant : {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Capacité de la soute : {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Capacité de la soute cachée : {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Voir les événements économiques des systèmes connectés',
  'game.ship.effect.evasiveChance':
    'Chance de semer les pirates ou la douane : {value, number, ::sign-except-zero} %',
  'game.ship.effect.distressChance':
    'Chance d’appel de détresse : {value, number, ::sign-except-zero} %',
  'game.ship.effect.combatHullDamage':
    'Dégâts de combat à la coque : {value, number, ::sign-except-zero} %',
  'game.ship.effect.luckyNegate':
    'Chance d’annuler un jet de combat raté ou une panne : {value, number, ::sign-except-zero} %, modulée par le karma',
  'game.ship.effect.pirateEncounterChance':
    'Chance de croiser des pirates : {value, number, ::sign-except-zero} %',
  'game.ship.effect.salvageChance':
    'Chance de trouver des épaves : {value, number, ::sign-except-zero} %',
  'game.ship.effect.hiddenCargoDiscovery':
    'Chance que la soute cachée soit découverte : {value, number, ::sign-except-zero} %',
  'game.ship.effect.dumpCargoFuel':
    'Coût en carburant du largage : {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} de réputation auprès {faction, select, authorities {des autorités} traders {des marchands} outlaws {des hors-la-loi} civilians {des civils} other {de {faction}}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} de réputation auprès de Cole',
  'game.ship.failedJob.heat':
    '{change, number, ::sign-except-zero} d’attention de Cole',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Dernier jour} one {# jour restant} other {# jours restants}}',
  'game.ship.date': '{day}/{month}/{year}',
};

export default FR;
