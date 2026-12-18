/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const FR = {
  'danger.label': '{label} :',
  'danger.signedPercent': '{value, number, ::+?} %',
  'danger.threatLevel':
    '{level, select, weak {Faible} moderate {Modéré} strong {Fort} dangerous {Dangereux} other {{level}}}',
  'danger.combat.fleeLabel': 'Fuir le combat',
  'danger.combat.title': 'Résolution du combat',
  'danger.combat.fleeFailedTitle': 'ÉVITEMENT RATÉ — IMPOSSIBLE DE FUIR',
  'danger.combat.fleeFailedDamage':
    'La coque a subi {damage} de dégâts pendant la tentative de fuite. Le combat continue — choisissez comment riposter.',
  'danger.combat.statusHeading': 'État du combat',
  'danger.combat.threatLabel': 'Niveau de menace :',
  'danger.combat.statusDescription':
    'Le combat est engagé. Choisissez votre réponse tactique avec soin.',
  'danger.combat.conditionHeading': 'État du vaisseau',
  'danger.combat.hullLabel': 'Intégrité de la coque :',
  'danger.combat.hullReduced': 'Manœuvrabilité réduite',
  'danger.combat.hullNormal': 'Fonctionnement normal',
  'danger.combat.engineLabel': 'État du moteur :',
  'danger.combat.engineReduced': 'Capacité d’évitement réduite',
  'danger.combat.engineNormal': 'Pleine puissance disponible',
  'danger.combat.fuelLabel': 'Réserves de carburant :',
  'danger.combat.fuelLow': 'Manœuvres limitées',
  'danger.combat.fuelNormal': 'Suffisant pour le combat',
  'danger.combat.lifeSupportLabel': 'Support vital :',
  'danger.combat.lifeSupportLow': 'Protocoles d’urgence actifs',
  'danger.combat.lifeSupportNormal': 'Environnement stable',
  'danger.combat.modifiersHeading': 'Modificateurs de combat',
  'danger.combat.optionsHeading': 'Options de combat',
  'danger.combat.evasiveName': 'Manœuvres d’évitement',
  'danger.combat.evasiveType': 'Défensive',
  'danger.combat.evasiveDescription':
    'Miser sur l’agilité et la puissance du moteur pour esquiver les tirs ennemis et fuir.',
  'danger.combat.successLabel': 'Succès :',
  'danger.combat.failureLabel': 'Échec :',
  'danger.combat.evasiveSuccess':
    'Fuite réussie, -{fuel} carburant, -{engine} % d’état du moteur',
  'danger.combat.hullDamageOutcome': 'Dégâts à la coque (-{damage} %)',
  'danger.combat.returnFireName': 'Riposter',
  'danger.combat.returnFireType': 'Offensive',
  'danger.combat.returnFireDescription':
    'Engager directement l’ennemi avec les systèmes d’armes du vaisseau.',
  'danger.combat.returnFireSuccess':
    'Ennemi repoussé, -{hull} % de coque, {rep} de réputation auprès des hors-la-loi',
  'danger.combat.returnFireFailure':
    'Lourds dégâts (-{hull} % de coque), perte de la cargaison de la soute et de {credits}',
  'danger.combat.returnFireFailureJobs':
    'Lourds dégâts (-{hull} % de coque), perte de la cargaison de la soute et de {credits}, missions échouées : {jobs}',
  'danger.combat.dumpCargoName': 'Larguer la cargaison',
  'danger.combat.dumpCargoType': 'Sacrifice',
  'danger.combat.dumpCargoDescription':
    'Larguer de la cargaison pour distraire l’ennemi et faciliter la fuite.',
  'danger.combat.successRateLabel': 'Taux de réussite :',
  'danger.combat.cargoLostLabel': 'Cargaison perdue :',
  'danger.combat.cargoLostValue':
    '{percent} % de la cargaison, {fuel} carburant',
  'danger.combat.guaranteedLabel': 'Garanti :',
  'danger.combat.dumpCargoOutcome':
    'Fuite réussie, perte de {percent} % de la cargaison, aucun dégât à la coque',
  'danger.combat.jobsFailedLabel': 'Missions échouées :',
  'danger.combat.distressName': 'Appel de détresse',
  'danger.combat.distressType': 'Urgence',
  'danger.combat.distressDescription':
    'Émettre un signal d’urgence en espérant des secours ou une intervention.',
  'danger.combat.distressSuccess':
    'Les secours arrivent, fuite réussie, {rep} de réputation auprès des autorités',
  'danger.combat.distressFailure':
    'Aucune réponse, dégâts à la coque (-{damage} %)',
  'danger.combat.execute':
    '{option, select, evasive {Lancer l’évitement} return_fire {Riposter} dump_cargo {Larguer la cargaison} distress_call {Lancer l’appel de détresse} other {Exécuter}}',
  'danger.combat.changeOption': 'Changer d’option',
  'danger.combat.selectPrompt':
    'Choisissez une option de combat pour continuer',
  'danger.combat.baseRateLabel': 'Taux de réussite de base :',
  'danger.combat.finalRateLabel': 'Taux de réussite final :',
  'danger.warning.closeLabel': 'Fermer l’alerte de saut',
  'danger.warning.title': 'Alerte de saut',
  'danger.warning.destinationHeading': 'Destination',
  'danger.warning.securityLabel': 'Niveau de sécurité :',
  'danger.warning.zoneName':
    '{zone, select, safe {Sûr} contested {Contesté} dangerous {Dangereux} other {Inconnu}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Systèmes centraux, fortement surveillés par les forces de l’ordre, où les pirates se font rares.} contested {Systèmes au contrôle partagé, activité pirate modérée et patrouilles régulières.} dangerous {Systèmes frontaliers à forte activité pirate, où les forces de l’ordre sont rares.} other {Classification du système inconnue.}}',
  'danger.warning.riskHeading': 'Évaluation des risques',
  'danger.warning.pirateLabel': 'Rencontres pirates',
  'danger.warning.pirateDescription':
    'Probabilité d’une rencontre hostile avec des pirates pendant le saut',
  'danger.warning.inspectionLabel': 'Contrôles douaniers',
  'danger.warning.inspectionDescription':
    'Probabilité d’un contrôle douanier à l’arrivée',
  'danger.warning.modifiersHeading': 'Facteurs de risque',
  'danger.warning.cargoFactor':
    'La valeur de la cargaison influe sur le risque de rencontre pirate',
  'danger.warning.illegalCargoFactor':
    'Une cargaison illégale de contrat attire davantage les pirates',
  'danger.warning.engineFactor':
    'Un moteur en mauvais état augmente le risque pirate',
  'danger.warning.shipFactor':
    'Votre vaisseau réduit le risque de rencontre pirate',
  'danger.warning.authorityGoodFactor':
    'Une bonne réputation auprès des autorités réduit le risque de contrôle',
  'danger.warning.authorityPoorFactor':
    'Une mauvaise réputation auprès des autorités augmente le risque de contrôle',
  'danger.warning.outlawGoodFactor':
    'Votre réputation auprès des hors-la-loi peut dissuader certains pirates',
  'danger.warning.outlawPoorFactor':
    'Une mauvaise réputation auprès des hors-la-loi rend les pirates plus agressifs',
  'danger.warning.restrictedHeading': 'Réglementé à destination',
  'danger.warning.restrictedGood':
    '{good} : saisie possible par la douane en cas de contrôle',
  'danger.warning.recommendationsHeading': 'Conseils de sécurité',
  'danger.warning.dangerousRec':
    'Zone dangereuse — forte activité pirate attendue',
  'danger.warning.conditionRec':
    'Vérifiez que les systèmes du vaisseau sont en bon état',
  'danger.warning.contestedRec': 'Zone contestée — risque modéré de rencontres',
  'danger.warning.cargoRec':
    'Mettez en balance la valeur de la cargaison et le risque',
  'danger.warning.routeRec':
    'Pour un itinéraire plus sûr, ouvrez « Infos système » et comparez vos liaisons par trou de ver',
  'danger.warning.acceptRisk': 'Accepter le risque et partir',
  'danger.warning.proceed': 'Partir',
  'danger.warning.cancel': 'Annuler le saut',
  'danger.distress.passengersLabel': 'Passagers :',
  'danger.distress.lowerFare': 'Tarif réduit',
  'danger.distress.ignoreLabel': 'Ignorer l’appel de détresse',
  'danger.distress.title': 'Appel de détresse',
  'danger.distress.signalHeading': 'Signal d’urgence',
  'danger.distress.signalStrengthLabel': 'Puissance du signal :',
  'danger.distress.severity':
    '{severity, select, routine {Routine} moderate {Moyenne} urgent {Urgente} critical {Critique} other {Inconnue}}',
  'danger.distress.typeLabel': 'Type d’urgence :',
  'danger.distress.callType':
    '{type, select, mechanical {Panne mécanique} medical {Urgence médicale} pirate {Attaque pirate} navigation {Panne de navigation} general {Détresse générale} other {Urgence inconnue}}',
  'danger.distress.transmissionLabel': 'Transmission :',
  'danger.distress.vesselTypeLabel': 'Type de vaisseau :',
  'danger.distress.vesselType': 'Transport civil',
  'danger.distress.crewLabel': 'Équipage estimé :',
  'danger.distress.crew': '3 à 5 personnes',
  'danger.distress.signalAgeLabel': 'Émis depuis :',
  'danger.distress.signalAge': '2,3 heures',
  'danger.distress.resourcesHeading': 'Vos ressources',
  'danger.distress.fuelEnough': 'Suffisant pour le sauvetage',
  'danger.distress.fuelShort': 'Réserves de carburant insuffisantes',
  'danger.distress.lifeSupportEnough':
    'Peut accueillir un équipage supplémentaire',
  'danger.distress.lifeSupportShort': 'Capacité du support vital limitée',
  'danger.distress.creditsLabel': 'Crédits :',
  'danger.distress.potentialReward': 'Récompense possible : {credits}',
  'danger.distress.karmaLabel': 'Karma actuel :',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Célèbre pour vos actes héroïques} good {Réputation d’entraide} neutral {Réputation moralement neutre} selfish {Réputation d’égoïsme} other {Réputation de cruauté impitoyable}}',
  'danger.distress.reputationHeading': 'Réputation',
  'danger.distress.civiliansLabel': 'Civils :',
  'danger.distress.outlawsLabel': 'Hors-la-loi :',
  'danger.distress.responseHeading': 'Votre réponse',
  'danger.distress.respondName': 'Répondre à l’appel de détresse',
  'danger.distress.respondType': 'Héroïque',
  'danger.distress.respondQuote':
    '« Nous avons reçu votre appel de détresse et venons à votre aide. Tenez bon, les secours arrivent. »',
  'danger.distress.resourceCostsHeading': 'Coût en ressources :',
  'danger.distress.timeDelayLabel': 'Retard :',
  'danger.distress.daysDelay': '+{days, plural, one {# jour} other {# jours}}',
  'danger.distress.fuelCostLabel': 'Consommation de carburant :',
  'danger.distress.fuelCost': '-{fuel} carburant',
  'danger.distress.lifeSupportCostLabel': 'Usure du support vital :',
  'danger.distress.percentCost': '-{value} %',
  'danger.distress.rewardsHeading': 'Récompenses :',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Karma :',
  'danger.distress.civilianRepLabel': 'Réputation auprès des civils :',
  'danger.distress.outlawRepLabel': 'Réputation auprès des hors-la-loi :',
  'danger.distress.ignoreName': 'Ignorer l’appel',
  'danger.distress.ignoreType': 'Pragmatique',
  'danger.distress.ignoreQuote':
    '« On ne peut pas se permettre de s’en mêler. On garde le cap. »',
  'danger.distress.consequencesHeading': 'Conséquences :',
  'danger.distress.benefitsHeading': 'Avantages :',
  'danger.distress.resourcesLabel': 'Ressources :',
  'danger.distress.noCost': 'Aucun coût',
  'danger.distress.timeLabel': 'Temps :',
  'danger.distress.noDelay': 'Aucun retard',
  'danger.distress.lootName': 'Piller l’épave',
  'danger.distress.lootType': 'Prédateur',
  'danger.distress.lootQuote':
    '« On dirait qu’ils n’auront plus besoin de leur cargaison. Autant rentabiliser le voyage. »',
  'danger.distress.moralCostsHeading': 'Coût moral :',
  'danger.distress.materialGainsHeading': 'Gains matériels :',
  'danger.distress.salvageLabel': 'Cargaison récupérée :',
  'danger.distress.salvageParts': '{qty} pièces',
  'danger.distress.lootWarning': '⚠ Le secteur se souviendra de cet acte',
  'danger.distress.confirm':
    '{choice, select, respond {Lancer le sauvetage} ignore {Garder le cap} loot {Piller l’épave} other {Confirmer le choix}}',
  'danger.distress.reconsider': 'Réfléchir encore',
  'danger.distress.prompt':
    'Le signal de détresse continue d’émettre. Que faites-vous ?',
  'danger.inspection.title': 'Contrôle douanier',
  'danger.inspection.statusHeading': 'État du contrôle',
  'danger.inspection.typeLabel': 'Type de contrôle :',
  'danger.inspection.severity':
    '{severity, select, routine {De routine} thorough {Approfondi} intensive {Intensif} other {Inconnu}}',
  'danger.inspection.description':
    'Les douaniers procèdent à un contrôle standard de la cargaison. Votre coopération est attendue.',
  'danger.inspection.dialogue':
    '« Veuillez préparer votre manifeste de cargaison pour le contrôle. Toute marchandise réglementée doit être déclarée. »',
  'danger.inspection.manifestHeading': 'Manifeste de cargaison',
  'danger.inspection.declaredHeading': 'Cargaison déclarée',
  'danger.inspection.restricted': 'RÉGLEMENTÉ',
  'danger.inspection.legal': 'Légal',
  'danger.inspection.noCargo': 'Aucune cargaison déclarée',
  'danger.inspection.hiddenLabel': 'Compartiments cachés :',
  'danger.inspection.concealedItems':
    '{count, plural, one {# article dissimulé} other {# articles dissimulés}}',
  'danger.inspection.discoveryRiskLabel': 'Risque de découverte :',
  'danger.inspection.restrictedItemsLabel': 'Articles réglementés :',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Maximal} high {Élevé} standard {Standard} minimal {Minimal} other {Faible}}',
  'danger.inspection.authorityStandingLabel':
    'Réputation auprès des autorités :',
  'danger.inspection.optionsHeading': 'Options de réponse',
  'danger.inspection.cooperateName': 'Coopérer',
  'danger.inspection.cooperateType': 'Conformité',
  'danger.inspection.cooperateDescription':
    'Se soumettre pleinement au contrôle et déclarer honnêtement toute la cargaison.',
  'danger.inspection.outcomeLabel': 'Résultat :',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Conformité — amendes pour les marchandises réglementées} hidden {Conformité — la cargaison cachée risque d’être découverte} other {Réussite garantie}}',
  'danger.inspection.detectedLabel': 'Marchandises réglementées détectées :',
  'danger.inspection.hiddenDiscoveryLabel':
    'Découverte de la cargaison cachée :',
  'danger.inspection.chance': '{value} % de risque',
  'danger.inspection.baseResultLabel': 'Résultat de base :',
  'danger.inspection.cooperateRep':
    '{rep} de réputation auprès des autorités pour votre coopération',
  'danger.inspection.restrictedGoodsLabel': 'Marchandises réglementées :',
  'danger.inspection.restrictedPenalty':
    'Amende de {fine}, {rep} de réputation auprès des autorités, marchandises confisquées{hasDebt, select, yes { ({debt} ajoutés à la dette)} other {}}',
  'danger.inspection.hiddenFoundLabel':
    'Si la cargaison cachée est découverte :',
  'danger.inspection.hiddenPenalty':
    'Amende de {fine}, {authorityRep} de réputation auprès des autorités, {outlawRep} de réputation auprès des hors-la-loi, cargaison cachée confisquée{hasJobs, select, yes {, missions échouées : {jobs}} other {}}{hasDebt, select, yes { ({debt} ajoutés à la dette)} other {}}',
  'danger.inspection.bribeName': 'Tenter la corruption',
  'danger.inspection.bribeType': 'Corruption',
  'danger.inspection.bribeDescription':
    'Offrir des crédits à l’inspecteur pour éviter un contrôle approfondi.',
  'danger.inspection.successChanceLabel': 'Chances de réussite :',
  'danger.inspection.attemptCostLabel': 'Coût de la tentative :',
  'danger.inspection.bribeSuccess':
    'Contrôle évité, {cost} versés, {rep} de réputation auprès des autorités',
  'danger.inspection.bribeFailure':
    '{cost} versés, puis un contrôle complet, avec les amendes, confiscations et pertes de réputation de « Coopérer », {rep} de réputation auprès des autorités{hasDebt, select, yes { ({debt} ajoutés à la dette)} other {}}',
  'danger.inspection.fleeName': 'Fuir',
  'danger.inspection.fleeType': 'Esquive',
  'danger.inspection.fleeDescription':
    'Tenter d’échapper au contrôle en quittant la zone.',
  'danger.inspection.immediateLabel': 'Résultat immédiat :',
  'danger.inspection.fleeRep':
    '{rep} de réputation auprès des autorités pour refus de contrôle',
  'danger.inspection.burnLabel': 'Poussée d’urgence :',
  'danger.inspection.fleeCost': '-{fuel} carburant, -{hull} % de coque',
  'danger.inspection.fleeSuccess': 'Contrôle évité',
  'danger.inspection.fleeFailure':
    '{fine} versés, puis un contrôle complet, avec les amendes, confiscations et pertes de réputation de « Coopérer »{hasDebt, select, yes { ({debt} ajoutés à la dette)} other {}}',
  'danger.failure.title': 'Panne mécanique',
  'danger.failure.systemHeading': 'Défaillance système',
  'danger.failure.typeLabel': 'Type de panne :',
  'danger.failure.type':
    '{type, select, hull_breach {Brèche dans la coque} engine_failure {Panne moteur} life_support {Urgence du support vital} other {Dysfonctionnement système}}',
  'danger.failure.severityLabel': 'Gravité :',
  'danger.failure.severity':
    '{severity, select, minor {Mineure} moderate {Modérée} serious {Sérieuse} critical {Critique} emergency {Urgence} other {Inconnue}}',
  'danger.failure.luckyDescription':
    'Vaisseau chanceux. La panne se résorbe d’elle-même avant de causer le moindre dégât.',
  'danger.failure.description':
    '{type, select, hull_breach {Une brèche a été détectée dans la coque. L’intégrité structurelle est compromise et la soute est ouverte sur l’espace.} engine_failure {Le moteur principal a subi une panne critique et ne fonctionne plus. Le vaisseau est immobilisé jusqu’à la fin des réparations.} life_support {Le support vital connaît des défaillances critiques. Le traitement de l’atmosphère et les contrôles environnementaux lâchent.} other {Un dysfonctionnement système non identifié s’est produit.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ALERTE : brèche dans la coque. Cloisons d’urgence activées.} engine_failure {ALERTE : moteur principal hors ligne. Propulsion hors service.} life_support {ALERTE : support vital critique. Réserves d’oxygène de secours activées.} other {ALERTE : dysfonctionnement système détecté.}}',
  'danger.failure.shipStatusHeading': 'État du vaisseau',
  'danger.failure.hullWeak': 'Faiblesse structurelle détectée',
  'danger.failure.hullStable': 'Coque stable',
  'danger.failure.engineCritical': 'État du moteur critique',
  'danger.failure.engineOperational': 'Moteur opérationnel',
  'danger.failure.lifeSupportFailing': 'Support vital défaillant',
  'danger.failure.lifeSupportStable': 'Environnement stable',
  'danger.failure.creditsLabel': 'Crédits disponibles :',
  'danger.failure.optionsHeading': 'Options de réparation',
  'danger.failure.restartName': 'Redémarrage d’urgence',
  'danger.failure.restartType': 'Solution rapide',
  'danger.failure.restartDescription':
    'Tenter de redémarrer le moteur avec les protocoles d’urgence. Risqué mais rapide.',
  'danger.failure.engineWearLabel': 'Usure du moteur :',
  'danger.failure.restartSuccess':
    'Moteur redémarré, -{engine} % d’état du moteur',
  'danger.failure.restartFailure':
    'Moteur toujours en panne, -{engine} % d’état du moteur',
  'danger.failure.helpName': 'Appeler à l’aide',
  'danger.failure.helpType': 'Réparation professionnelle',
  'danger.failure.helpDescription':
    'Contacter les services d’urgence pour une réparation par des professionnels.',
  'danger.failure.serviceCostLabel': 'Coût du service :',
  'danger.failure.helpOutcome':
    'Moteur entièrement réparé, +{days, plural, one {# jour} other {# jours}} de retard, -{credits}',
  'danger.failure.juryRigName': 'Réparation de fortune',
  'danger.failure.juryRigType': 'Réparation sur place',
  'danger.failure.juryRigDescription':
    'Tenter une réparation de fortune avec les pièces et outils disponibles.',
  'danger.failure.juryRigSuccess':
    'Moteur opérationnel, -{engine} % d’état du moteur',
  'danger.failure.juryRigFailure':
    'Réparation ratée, -{engine} % d’état du moteur',
  'danger.failure.breachName': 'Dégâts de la brèche',
  'danger.failure.breachType': 'Automatique',
  'danger.failure.breachDescription':
    'La brèche a causé des dégâts immédiats et vidé la soute dans l’espace.',
  'danger.failure.immediateEffectsLabel': 'Effets immédiats :',
  'danger.failure.breachEffects':
    '-{hull} % d’intégrité de la coque, cargaison de la soute perdue dans l’espace',
  'danger.failure.recommendationLabel': 'Recommandation :',
  'danger.failure.breachRecommendation':
    'Faites réparer à la station la plus proche pour éviter que l’état ne s’aggrave',
  'danger.failure.lifeSupportName': 'Urgence du support vital',
  'danger.failure.lifeSupportType': 'Critique',
  'danger.failure.lifeSupportDescription':
    'Le support vital est défaillant. Protocoles d’urgence activés.',
  'danger.failure.actionRequiredLabel': 'Action immédiate requise :',
  'danger.failure.lifeSupportAction':
    'Rejoignez immédiatement la station la plus proche pour réparer le support vital',
  'danger.failure.riskLabel': 'Risque :',
  'danger.failure.lifeSupportRisk':
    'Continuer sans réparer peut coûter des vies à l’équipage',
  'danger.failure.continue': 'Continuer',
  'danger.failure.confirm':
    '{option, select, emergency_restart {Tenter un redémarrage d’urgence} call_for_help {Appeler un réparateur} jury_rig {Tenter une réparation de fortune} other {Continuer}}',
  'danger.failure.prompt':
    'Choisissez une option de réparation pour la panne moteur',
  'danger.failure.acknowledge': 'Compris',
  'danger.negotiation.cargoDemand': '{percent} % de la cargaison',
  'danger.negotiation.cargoDescription':
    'Les pirates exigent {percent} % de votre cargaison en tribut.',
  'danger.negotiation.creditsDescription':
    'Votre cargaison commerciale est trop maigre : les pirates exigent des crédits.',
  'danger.negotiation.counterCargo':
    'Ne céder que {percent} % de la cargaison au lieu de {demand} %',
  'danger.negotiation.counterCredits':
    'Exigence en crédits réduite ({credits})',
  'danger.negotiation.fleeLabel': 'Fuir la négociation',
  'danger.negotiation.title': 'Négociation',
  'danger.negotiation.situationHeading': 'Situation',
  'danger.negotiation.demandLabel': 'Exigence des pirates :',
  'danger.negotiation.prompt':
    '« Peut-être pourrions-nous trouver un arrangement plus… raisonnable ? »',
  'danger.negotiation.positionHeading': 'Votre position',
  'danger.negotiation.cargoValueLabel': 'Valeur de la cargaison :',
  'danger.negotiation.outlawStandingLabel':
    'Réputation auprès des hors-la-loi :',
  'danger.negotiation.intelLabel': 'Renseignements disponibles :',
  'danger.negotiation.intelYes': 'Oui',
  'danger.negotiation.intelNone': 'Aucun',
  'danger.negotiation.optionsHeading': 'Options de dialogue',
  'danger.negotiation.counterName': 'Contre-proposition',
  'danger.negotiation.counterType': 'Marchandage',
  'danger.negotiation.counterQuote':
    '« Écoutez, je comprends qu’il faut bien gagner sa vie, mais c’est cher payé. Et si on s’entendait sur quelque chose de plus raisonnable ? »',
  'danger.negotiation.sympathyChanceLabel': 'Chances de compassion :',
  'danger.negotiation.requiresLabel': 'Nécessite :',
  'danger.negotiation.medicineName': 'Invoquer les médicaments',
  'danger.negotiation.medicineType': 'Humanitaire',
  'danger.negotiation.medicineQuote':
    '« Attendez ! Je transporte des fournitures médicales pour les civils des systèmes extérieurs. Des gens mourront si elles n’arrivent pas. »',
  'danger.negotiation.medicineRequirement': 'Médicaments dans la cargaison',
  'danger.negotiation.medicineSuccess':
    'Les pirates compatissent et vous laissent passer',
  'danger.negotiation.medicineFailure':
    'Les pirates ne vous croient pas et exigent le tribut initial',
  'danger.negotiation.intelName': 'Offrir des renseignements',
  'danger.negotiation.intelType': 'Information',
  'danger.negotiation.intelQuote':
    '« J’ai peut-être des informations sur d’autres vaisseaux du coin… des routes de cargaisons juteuses, si un échange vous intéresse. »',
  'danger.negotiation.acceptanceChanceLabel': 'Chances d’acceptation :',
  'danger.negotiation.intelRequirement': 'Renseignements sur les marchés',
  'danger.negotiation.intelSuccess':
    'Les pirates acceptent les renseignements et vous laissent passer, {rep} de réputation auprès des hors-la-loi',
  'danger.negotiation.intelFailure':
    'Les pirates doutent des renseignements, +{threat} % de menace',
  'danger.negotiation.intelRisk':
    'Si cela se découvre : {rep} de réputation auprès des autorités',
  'danger.negotiation.acceptName': 'Accepter l’exigence',
  'danger.negotiation.acceptCargoQuote':
    '« D’accord, vous avez gagné. Je paierai votre tribut. Laissez-moi juste continuer ma route. »',
  'danger.negotiation.acceptCreditsQuote':
    '« Rien à bord qui vaille le coup, mais je peux payer en crédits… »',
  'danger.negotiation.varies': 'Variable',
  'danger.negotiation.acceptOutcome':
    'Céder {percent} % de la cargaison, passage sans encombre',
  'danger.negotiation.creditDemandLabel': 'Exigence en crédits :',
  'danger.negotiation.cantPayLabel': 'En cas de non-paiement :',
  'danger.negotiation.cantPayOutcome':
    'Les pirates peuvent enlever un passager ou endommager le vaisseau',
  'danger.negotiation.say':
    'Dire : « {option, select, counter_proposal {Et quelque chose de plus raisonnable ?} medicine_claim {Je transporte des fournitures médicales…} intel_offer {J’ai des informations qui pourraient vous intéresser…} accept_demand {D’accord, vous avez gagné.} other {Poursuivre la négociation}} »',
  'danger.negotiation.selectPrompt':
    'Choisissez bien vos mots — votre vie pourrait en dépendre',
  'danger.outcome.closeLabel': 'Fermer le résultat de la rencontre',
  'danger.outcome.title': 'Issue de la rencontre',
  'danger.outcome.resultHeading': 'Résultat',
  'danger.outcome.encounterType':
    '{type, select, pirate {Rencontre pirate} inspection {Contrôle douanier} mechanical_failure {Panne mécanique} distress_call {Appel de détresse} other {Rencontre}}',
  'danger.outcome.success': 'Réussite',
  'danger.outcome.failure': 'Échec',
  'danger.outcome.choiceLabel': 'Votre choix :',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Accepter l’exigence} acknowledge {Compris} bribe {Corruption} call_for_help {Appel à l’aide} cooperate {Coopérer} counter_proposal {Contre-proposition} distress_call {Appel de détresse} dump_cargo {Larguer la cargaison} emergency_restart {Redémarrage d’urgence} evasive {Évitement} fight {Combattre} flee {Fuir} ignore {Ignorer} intel_offer {Offre de renseignements} jury_rig {Réparation de fortune} loot {Pillage} medicine_claim {Invoquer les médicaments} negotiate {Négocier} respond {Répondre} return_fire {Riposter} surrender {Se rendre} other {Inconnu}}',
  'danger.outcome.resolved': 'Rencontre terminée.',
  'danger.outcome.consequencesHeading': 'Conséquences',
  'danger.outcome.resourcesHeading': 'Vaisseau et ressources',
  'danger.outcome.resource':
    '{resource, select, hull {Intégrité de la coque} engine {État du moteur} fuel {Carburant} lifeSupport {Support vital} credits {Crédits} debt {Ajouté à la dette} cargo {Cargaison} days {Retard} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# jour} other {# jours}}',
  'danger.outcome.holdEmptied': 'Soute vidée',
  'danger.outcome.cargoChange': '-{percent} % de cargaison',
  'danger.outcome.fuelChange': '{change, number, ::+!} carburant',
  'danger.outcome.percentChange': '{change, number, ::+!} %',
  'danger.outcome.moralHeading': 'Moralité',
  'danger.outcome.factionHeading': 'Réputation auprès des factions',
  'danger.outcome.faction':
    '{faction, select, authorities {Autorités} traders {Marchands} outlaws {Hors-la-loi} civilians {Civils} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Réputation actuelle :',
  'danger.outcome.effectsHeading': 'Autres effets',
  'danger.outcome.close': 'Fermer',
  'danger.pirate.fleeLabel': 'Fuir la rencontre',
  'danger.pirate.title': 'Rencontre pirate',
  'danger.pirate.threatHeading': 'Évaluation de la menace',
  'danger.pirate.hullCause': 'Ils ont repéré votre coque endommagée.',
  'danger.pirate.cargoDescription':
    'Les pirates exigent {percent} % de votre cargaison en tribut.',
  'danger.pirate.hullLabel': 'Coque :',
  'danger.pirate.engineLabel': 'Moteur :',
  'danger.pirate.fuelLabel': 'Carburant :',
  'danger.pirate.modifiersHeading': 'Modificateurs actifs',
  'danger.pirate.optionsHeading': 'Options tactiques',
  'danger.pirate.fightName': 'Combattre',
  'danger.pirate.fightType': 'Combat',
  'danger.pirate.fightDescription':
    'Affronter directement les pirates avec les armes du vaisseau.',
  'danger.pirate.returnFireChanceLabel': 'Réussite de la riposte :',
  'danger.pirate.fightSuccess':
    'Succès : dégâts légers à la coque (-{hull} %), pirates repoussés, {rep} de réputation auprès des hors-la-loi',
  'danger.pirate.fightFailure':
    'Échec : lourds dégâts à la coque (-{hull} %), perte de la cargaison de la soute et de {credits}',
  'danger.pirate.fleeDescription':
    'Tenter de fuir grâce aux manœuvres d’évitement et à la puissance du moteur.',
  'danger.pirate.evasiveChanceLabel': 'Réussite de l’évitement :',
  'danger.pirate.fleeSuccess':
    'Succès : fuite sans encombre, -{fuel} carburant, -{engine} % d’état du moteur',
  'danger.pirate.fleeFailure':
    'Échec : dégâts à la coque (-{hull} %), et le combat continue',
  'danger.pirate.negotiateName': 'Négocier',
  'danger.pirate.negotiateType': 'Dialogue',
  'danger.pirate.negotiateDescription':
    'Tenter de régler la situation par la discussion et le marchandage.',
  'danger.pirate.counterChanceLabel': 'Contre-proposition :',
  'danger.pirate.medicineChanceLabel': 'Compassion (médicaments) :',
  'danger.pirate.counterCargo':
    'Succès : paiement réduit ({percent} % de la cargaison au lieu de {demand} %)',
  'danger.pirate.counterCredits':
    'Succès : exigence en crédits réduite ({credits})',
  'danger.pirate.failureLine': 'Échec : {text}',
  'danger.pirate.doneTalking': 'Ils n’ont plus envie de discuter.',
  'danger.pirate.surrenderName': 'Se rendre',
  'danger.pirate.surrenderCargoDescription':
    'Accepter les exigences des pirates et payer leur tribut pour passer sans encombre.',
  'danger.pirate.surrenderCreditsDescription':
    'Votre cargaison commerciale est trop maigre. Les pirates exigeront des crédits à la place.',
  'danger.pirate.surrenderOutcome':
    'Garanti : céder {percent} % de la cargaison, passage sans encombre',
  'danger.pirate.creditDemand': 'Exigence en crédits : {range}',
  'danger.pirate.cantPay':
    'Si vous ne pouvez pas payer : les pirates peuvent enlever un passager ou endommager le vaisseau',
  'danger.pirate.confirm':
    '{option, select, fight {Combattre} flee {Fuir} negotiate {Négocier} surrender {Se rendre} other {Confirmer}}',
  'danger.pirate.selectPrompt': 'Choisissez une option tactique pour continuer',
};

export default FR;
