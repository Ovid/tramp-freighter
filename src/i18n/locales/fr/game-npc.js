/**
 * @fileoverview French messages for missions, quests, NPCs, debt, and
 * negotiation.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'game.mission.maxActiveWithTanaka':
    'Vous avez atteint le nombre maximal de missions actives (les recherches de Yuki Tanaka comptent pour une).',
  'game.mission.maxActive':
    'Vous avez atteint le nombre maximal de missions actives.',
  'game.mission.alreadyActive': 'Cette mission est déjà en cours.',
  'game.mission.notOnBoard':
    'Cette mission n’est plus au tableau des missions.',
  'game.mission.noRoomForPassenger':
    'Pas assez de place en soute pour embarquer cette personne : {need} requis, {available} disponible(s).',
  'game.mission.noRoomForCargo':
    'Pas assez de place en soute pour la cargaison de la mission : {need} requis, {available} disponible(s).',
  'game.mission.notAtPassengerDestination':
    'Vous n’êtes pas à la destination de la personne qui voyage à votre bord.',
  'game.mission.unknownType': 'Type de mission inconnu.',
  'game.mission.notAtDestination':
    'Vous n’êtes pas à la destination de la mission.',
  'game.mission.cargoMissing':
    'La cargaison de la mission n’est plus dans votre soute.',
  'game.mission.notEnoughCargo':
    'Pas assez {good, select, grain {de céréales} ore {de minerai} tritium {de tritium} parts {de pièces détachées} medicine {de médicaments} electronics {d’électronique} other {de {good}}} en soute.',
  'game.mission.notFound': 'Mission introuvable parmi les missions actives.',
  'game.mission.notAbandonable': 'Cette mission ne peut pas être abandonnée.',
  'game.mission.cole.cole_courier.offer':
    '{register, select, tu {« Un petit colis. Il va où je dis, il arrive scellé, et tu ne te demandes jamais ce qu’il contient. »} other {« Un petit colis{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Il va où je dis, il arrive scellé, et vous ne vous demandez jamais ce qu’il contient. »}}',
  'game.mission.cole.cole_passenger.offer':
    '« Un ami à moi a besoin d’un transport{register, select, tu {} other {{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}}}. Il aime le calme. Moi aussi. »',
  'game.mission.cole.cole_intimidation.offer':
    '{register, select, tu {« Rien à transporter. Accoste où je te dis. Ils sauront qui t’envoie. »} other {« Rien à transporter. Accostez où je vous dis{captainForm, select, masculine {, monsieur} feminine {, madame} other {}}. Ils sauront qui vous envoie. »}}',
  'game.mission.cole.accept': 'Accepter le boulot.',
  'game.mission.cole.decline': 'Pas cette fois.',
  'game.mission.cole.declineCost':
    '+{heat} d’attention · réputation auprès de Cole −{rep}',
  'game.mission.cole.destination':
    'Destination : {system}. {days, plural, one {# jour} other {# jours}}.',
  'game.mission.cole.mandatory': '« Ce n’est pas une demande. »',
  'game.quest.notFound': 'Quête introuvable',
  'game.quest.alreadyComplete': 'Quête déjà terminée',
  'game.quest.cannotAdvance':
    '{quest} ne peut pas encore dépasser l’étape {stage}',
  'game.quest.invalidStage': 'Étape invalide',
  'game.quest.rewardsClaimed': 'Récompenses déjà réclamées',
  'game.quest.objectivesIncomplete': 'Objectifs non remplis',
  'game.quest.notEligible': 'Conditions non remplies',
  'game.quest.tanaka.title': 'Tanaka : {stage}',
  'game.quest.tanaka.pavonisRun': 'Saut vers Pavonis',
  'game.quest.tanaka.stageUnknown': 'Inconnue',
  'game.quest.tanaka.talkTo': 'Parler à Tanaka ({system})',
  'game.quest.tanaka.returnTo': 'Retourner voir Tanaka ({system})',
  'game.quest.tanaka.jumps': '{done}/{needed} sauts',
  'game.quest.tanaka.samples': '{done}/{needed} échantillons',
  'game.quest.tanaka.deliverTo': 'Livrer au système {system}',
  'game.quest.tanaka.repairEngine': 'Réparer le moteur à {value, number} %',
  'game.quest.tanaka.repairHull': 'Réparer la coque à {value, number} %',
  'game.quest.tanaka.payDebt': 'Rembourser votre dette envers Cole',
  'game.quest.tanaka.earn': 'Gagner {amount}',
  'game.quest.tanaka.raiseTrust': 'Porter la confiance de Tanaka à {value}',
  'game.debt.aboveMaxDraw': 'Montant supérieur au retrait maximal',
  'game.debt.belowMinDraw': 'Montant inférieur au retrait minimal',
  'game.debt.invalidDraw': 'Montant de retrait invalide',
  'game.debt.noDebt': 'Aucune dette en cours',
  'game.debt.invalidPayment': 'Montant de versement invalide',
  'game.debt.insufficientCredits': 'Crédits insuffisants',
  'game.debt.cannotAffordFee':
    'Pas assez de crédits pour ce versement et ses frais',
  'game.debt.noFavorPending': 'Aucun service en attente.',
  'game.debt.favorAtDestination':
    'La mission de Cole ne peut pas commencer à sa propre destination.',
  'game.broker.systemNotFound': 'Système introuvable',
  'game.broker.pricesCurrent': 'Les prix de ce système sont déjà à jour',
  'game.broker.cannotAffordRumor': 'Crédits insuffisants pour la rumeur',
  'game.broker.cannotAffordIntelligence':
    'Crédits insuffisants pour les renseignements',
  'game.broker.rumor.tanaka':
    'Il y a une ingénieure dans le système {system} — Tanaka. Elle travaille sur une propulsion qui pourrait emmener les vaisseaux au-delà des routes connues. Mais elle ne parle pas à n’importe qui.',
  'game.broker.rumor.event':
    'Il paraît que le système {system} {event, select, mining_strike {connaît des troubles sociaux} medical_emergency {traverse une crise sanitaire} festival {est en pleine fête} other {connaît des conditions de marché inhabituelles}}. Ça vaut peut-être le détour.',
  'game.broker.rumor.price':
    'Le bruit court que les prix {good, select, grain {des céréales} ore {du minerai} tritium {du tritium} parts {des pièces détachées} medicine {des médicaments} electronics {de l’électronique} other {de {good}}} sont plutôt intéressants dans le système {system} en ce moment.',
  'game.broker.rumor.generic':
    'Les marchés bougent sans arrêt. Gardez l’œil ouvert, les occasions ne manquent pas.',
  'game.npc.tier.hostile': 'Hostile',
  'game.npc.tier.cold': 'Froid',
  'game.npc.tier.neutral': 'Neutre',
  'game.npc.tier.warm': 'Cordial',
  'game.npc.tier.friendly': 'Amical',
  'game.npc.tier.trusted': 'De confiance',
  'game.npc.tier.family': 'Famille',
  'game.npc.requiresWarm': 'Relation cordiale requise (actuellement : {tier})',
  'game.npc.requiresFriendly':
    'Relation amicale requise (actuellement : {tier})',
  'game.npc.requiresTrusted':
    'Relation de confiance requise (actuellement : {tier})',
  'game.npc.noTips': 'Ce personnage n’a aucun tuyau à donner',
  'game.npc.tipCooldown':
    'Pas de nouveau tuyau pour l’instant (encore {days, plural, one {# jour} other {# jours}})',
  'game.npc.notHere': '{name} n’est pas là',
  'game.npc.notMet': 'Personnage pas encore rencontré',
  'game.npc.storageFull': 'Stockage plein',
  'game.npc.unknownFavor': 'Type de service inconnu : {favor}',
  'game.npc.favorCooldown':
    'Service déjà rendu récemment (attendez {days, plural, one {# jour} other {# jours}})',
  'game.npc.loanOutstanding': 'Le prêt en cours doit d’abord être remboursé',
  'game.npc.loanReceived': 'Prêt d’urgence de {amount} reçu',
  'game.npc.noLoan': 'Aucun prêt en cours',
  'game.npc.insufficientCredits': 'Crédits insuffisants',
  'game.npc.loanRepaid': 'Prêt de {amount} remboursé',
  'game.npc.nothingSelected': 'Aucune sélection',
  'game.npc.invalidStack': 'Lot de cargaison invalide',
  'game.npc.stackTwice': 'Lot de cargaison sélectionné deux fois',
  'game.npc.badQuantity': 'La quantité doit être un nombre entier positif',
  'game.npc.jobCargo': 'La cargaison d’une mission ne peut pas être entreposée',
  'game.npc.notEnoughInStack': 'Quantité insuffisante dans le lot',
  'game.npc.storageLeft':
    'Il ne reste que {count, plural, one {# unité} other {# unités}} de stockage',
  'game.npc.stored':
    '{count, plural, one {# unité mise en dépôt} other {# unités mises en dépôt}} ({name})',
  'game.npc.noCargoSpace': 'Pas assez de place en soute',
  'game.npc.retrieved':
    '{count, plural, one {# unité récupérée} other {# unités récupérées}} ({name})',
  'game.negotiation.counterCargo':
    'Vous avez obtenu des pirates un paiement réduit.',
  'game.negotiation.counterCredits':
    'Vous avez fait descendre les pirates à {amount}.',
  'game.negotiation.counterFailed':
    'Les pirates n’apprécient pas du tout votre offre.',
  'game.negotiation.medicineLie':
    'Les pirates ont découvert que vous n’aviez pas de médicaments. Ils ont percé le mensonge à jour.',
  'game.negotiation.medicineSympathy':
    'Touchés par votre mission médicale, les pirates vous laissent passer.',
  'game.negotiation.medicineThenDemand':
    'Les pirates ont bien vu vos médicaments, mais ont tout de même exigé un paiement. {demand}',
  'game.negotiation.medicineDemand':
    'Les pirates ont bien vu vos médicaments, mais ont tout de même exigé un paiement.',
  'game.negotiation.tributePaid':
    'Vous avez payé aux pirates le tribut exigé et poursuivi votre route sans encombre.',
  'game.negotiation.creditDemand':
    'Votre cargaison n’intéresse pas les pirates. Ils ont exigé {amount} à la place.',
  'game.negotiation.passengerSeized':
    'Faute de paiement, les pirates ont enlevé {name}, qui voyageait à votre bord.',
  'game.negotiation.shipDamaged':
    'Faute de paiement, les pirates ont endommagé {system, select, hull {votre coque} engine {votre moteur} lifeSupport {votre support vital} other {{system}}} avant de partir.',
};
export default FR;
