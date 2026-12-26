/**
 * @fileoverview French messages for the app shell, hooks, narrative, and
 * dialogue chrome.
 */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': 'Chargement de la partie…',
  'app.skipToMain': 'Aller au contenu principal',
  'app.hudLabel': 'Interface de jeu',
  'app.devAdminLabel': 'Panneau d’administration développeur',
  'app.otherTab.title': 'Partie ouverte dans un autre onglet',
  'app.otherTab.reload': 'Recharger',
  'app.boot.title': 'Échec du chargement du jeu',
  'app.boot.message':
    'Le jeu a rencontré une erreur au démarrage. Réessayer peut suffire ; si le problème persiste, merci de signaler l’erreur ci-dessous.',
  'app.boot.errorLabel': 'Erreur : ',
  'app.boot.retry': 'Réessayer',
  'app.scanner.collected':
    'Scanner : matière exotique détectée. Échantillon prélevé. [{count, number}/{total, number}]',
  'app.scanner.alreadyScanned': 'Scanner : station déjà analysée.',
  'app.scanner.notFound': 'Scanner : aucune matière exotique ici.',
  'app.passengerMood.delay': 'Vos passagers sont mécontents du retard.',
  'app.passengerMood.combat': 'Le combat a effrayé vos passagers.',
  'app.passengerMood.lowLifeSupport':
    'Vos passagers sont mal à l’aise. Le support vital est faible.',
  'app.passengerMood.happier': 'Vos passagers sont plus satisfaits.',
  'app.passengerMood.lessHappy': 'Vos passagers sont moins satisfaits.',
  'app.narrative.label': 'Événement narratif',
  'app.narrative.fuelCost': '{fuel, number} de carburant',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed':
    'Un problème est survenu dans cette conversation, elle a donc été fermée.',
  'app.dialogue.pickerFailed': 'Un problème est survenu. Veuillez réessayer.',
  'app.dialogue.close': 'Fermer le dialogue',
  'app.dialogue.trust': 'Confiance : {rep, number} / {max, number}',
  'app.dialogue.questStage':
    '{state, select, ready { (C’est le moment !)} tier { ({tier})} other { (Prochaine étape : {stage} à {threshold, number})}}',
  'app.dialogue.questProgress': 'Progression de la quête',
  'app.dialogue.yourResponse': 'Votre réponse :',
  'app.dialogue.storeCargo': 'Mise en dépôt de cargaison — {npc}',
  'app.dialogue.retrieveCargo': 'Retrait de cargaison — {npc}',
  'app.encounterOrchestration.failed':
    'Un problème est survenu pendant cette rencontre, elle a donc été abandonnée.',
  'app.encounterOutcome.noChangeInOdds': 'combat, sans changement des chances',
  'app.encounterOutcome.crewEscalates':
    'l’équipage passe au niveau {tier, select, weak {Faible} moderate {Modéré} strong {Fort} other {Dangereux}} (−{percent, number} % de chances au combat)',
  'app.encounterOutcome.restrictedConfiscated':
    'Marchandises réglementées confisquées par la douane',
  'app.encounterOutcome.hiddenConfiscated':
    'Cargaison cachée découverte et confisquée',
  'app.encounterOutcome.jobFailed':
    'Mission échouée, sa cargaison perdue : {job}',
  'app.encounterOutcome.jobKidnapped':
    'Mission échouée, son passager enlevé : {job}',
};

export default FR;
