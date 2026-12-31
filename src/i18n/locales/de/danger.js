/** @fileoverview German messages for the danger panels. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?}\u00a0%',
  'danger.threatLevel':
    '{level, select, weak {Schwach} moderate {Mittel} strong {Stark} dangerous {Gefährlich} other {{level}}}',
  'danger.combat.title': 'Kampf',
  'danger.combat.fleeFailedTitle':
    'FLUCHT GESCHEITERT – DU BIST NICHT ENTKOMMEN',
  'danger.combat.fleeFailedDamage':
    'Beim Fluchtversuch hat die Hülle {damage} Schaden genommen. Der Kampf geht weiter – wähl, wie du dich wehrst.',
  'danger.combat.statusHeading': 'Kampflage',
  'danger.combat.threatLabel': 'Bedrohung:',
  'danger.combat.statusDescription':
    'Du bist im Kampf. Überleg dir gut, wie du reagierst.',
  'danger.combat.conditionHeading': 'Schiffszustand',
  'danger.combat.hullLabel': 'Hülle:',
  'danger.combat.hullReduced': 'Weniger wendig',
  'danger.combat.hullNormal': 'Normaler Betrieb',
  'danger.combat.engineLabel': 'Triebwerk:',
  'danger.combat.engineReduced': 'Schlechter im Ausweichen',
  'danger.combat.engineNormal': 'Volle Leistung',
  'danger.combat.fuelLabel': 'Treibstoff:',
  'danger.combat.fuelLow': 'Kaum Spielraum für Manöver',
  'danger.combat.fuelNormal': 'Reicht für den Kampf',
  'danger.combat.lifeSupportLabel': 'Lebenserhaltung:',
  'danger.combat.lifeSupportLow': 'Notbetrieb',
  'danger.combat.lifeSupportNormal': 'Stabil',
  'danger.combat.modifiersHeading': 'Einflüsse auf den Kampf',
  'danger.combat.optionsHeading': 'Kampfoptionen',
  'danger.combat.evasiveName': 'Ausweichmanöver',
  'danger.combat.evasiveType': 'Defensiv',
  'danger.combat.evasiveDescription':
    'Nutz Wendigkeit und Schub, um dem Beschuss auszuweichen und zu entkommen.',
  'danger.combat.successLabel': 'Erfolg:',
  'danger.combat.failureLabel': 'Fehlschlag:',
  'danger.combat.evasiveSuccess':
    'Du entkommst, -{fuel} Treibstoff, -{engine}\u00a0% Triebwerk',
  'danger.combat.hullDamageOutcome': 'Hüllenschaden (-{damage}\u00a0%)',
  'danger.combat.returnFireName': 'Gegenfeuer',
  'danger.combat.returnFireType': 'Offensiv',
  'danger.combat.returnFireDescription':
    'Greif den Feind direkt mit deinen Bordwaffen an.',
  'danger.combat.returnFireSuccess':
    'Feind vertrieben, -{hull}\u00a0% Hülle, {rep} Ruf bei Gesetzlosen',
  'danger.combat.returnFireFailure':
    'Schwerer Schaden (-{hull}\u00a0% Hülle), Fracht im Frachtraum und {credits} verloren',
  'danger.combat.returnFireFailureJobs':
    'Schwerer Schaden (-{hull}\u00a0% Hülle), Fracht im Frachtraum und {credits} verloren; gescheiterte Aufträge – {jobs}',
  'danger.combat.dumpCargoName': 'Fracht abwerfen',
  'danger.combat.dumpCargoType': 'Opfer',
  'danger.combat.dumpCargoDescription':
    'Wirf Fracht ab, um den Feind abzulenken und zu entkommen.',
  'danger.combat.successRateLabel': 'Erfolgschance:',
  'danger.combat.cargoLostLabel': 'Verlust:',
  'danger.combat.cargoLostValue':
    '{percent}\u00a0% der Fracht, {fuel} Treibstoff',
  'danger.combat.guaranteedLabel': 'Garantiert:',
  'danger.combat.dumpCargoOutcome':
    'Du entkommst, verlierst {percent}\u00a0% der Fracht, kein Hüllenschaden',
  'danger.combat.jobsFailedLabel': 'Gescheiterte Aufträge:',
  'danger.combat.distressName': 'Notruf',
  'danger.combat.distressType': 'Notfall',
  'danger.combat.distressDescription':
    'Sende einen Notruf und hoffe auf Rettung.',
  'danger.combat.distressSuccess':
    'Rettung trifft ein, du entkommst, {rep} Ruf bei den Behörden',
  'danger.combat.distressFailure':
    'Keine Antwort, Hüllenschaden (-{damage}\u00a0%)',
  'danger.combat.baseRateLabel': 'Grundchance:',
  'danger.combat.finalRateLabel': 'Endgültige Chance:',
  'danger.warning.closeLabel': 'Sprungwarnung schließen',
  'danger.warning.title': 'Sprungwarnung',
  'danger.warning.shipHeading': 'Dein Schiff',
  'danger.warning.shipCritical':
    'Fällt ein System bis zur Ankunft auf 0\u00a0%, ist das Schiff verloren.',
  'danger.warning.shipFatal':
    'Dein Schiff wird diesen Sprung nicht überstehen.',
  'danger.warning.destinationHeading': 'Ziel',
  'danger.warning.securityLabel': 'Sicherheitsstufe:',
  'danger.warning.zoneName':
    '{zone, select, safe {Sicher} contested {Umkämpft} dangerous {Gefährlich} other {Unbekannt}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Kernsysteme mit starker Ordnungsmacht und kaum Piraten.} contested {Systeme mit wechselnder Kontrolle, einigen Piraten und regelmäßigen Patrouillen.} dangerous {Grenzsysteme mit vielen Piraten und wenig Ordnungsmacht.} other {Einstufung des Systems unbekannt.}}',
  'danger.warning.riskHeading': 'Risikoeinschätzung',
  'danger.warning.pirateLabel': 'Piraten',
  'danger.warning.pirateDescription':
    'Wahrscheinlichkeit, beim Sprung auf Piraten zu treffen',
  'danger.warning.inspectionLabel': 'Zollkontrollen',
  'danger.warning.inspectionDescription':
    'Wahrscheinlichkeit einer Zollkontrolle bei der Ankunft',
  'danger.warning.modifiersHeading': 'Was das Risiko beeinflusst',
  'danger.warning.cargoFactor':
    'Der Wert deiner Fracht beeinflusst das Piratenrisiko',
  'danger.warning.illegalCargoFactor':
    'Illegale Auftragsfracht lockt mehr Piraten an',
  'danger.warning.engineFactor':
    'Ein schlechtes Triebwerk erhöht das Piratenrisiko',
  'danger.warning.shipFactor': 'Dein Schiff senkt das Piratenrisiko',
  'danger.warning.authorityGoodFactor':
    'Dein guter Ruf bei den Behörden senkt das Risiko von Piraten und Kontrollen',
  'danger.warning.authorityPoorFactor':
    'Dein schlechter Ruf bei den Behörden erhöht das Risiko von Piraten und Kontrollen',
  'danger.warning.outlawGoodFactor':
    'Dein Ruf bei den Gesetzlosen kann manche Piraten abschrecken',
  'danger.warning.outlawPoorFactor':
    'Dein schlechter Ruf bei den Gesetzlosen macht Piraten aggressiver',
  'danger.warning.restrictedHeading': 'Am Ziel reguliert',
  'danger.warning.restrictedGood':
    '{good}: Der Zoll kann diese Ware bei einer Kontrolle beschlagnahmen',
  'danger.warning.recommendationsHeading': 'Empfehlungen',
  'danger.warning.dangerousRec':
    'Gefährliche Zone – mit vielen Piraten ist zu rechnen',
  'danger.warning.conditionRec':
    'Achte darauf, dass dein Schiff in gutem Zustand ist',
  'danger.warning.contestedRec': 'Umkämpfte Zone – mittleres Risiko',
  'danger.warning.cargoRec': 'Überleg dir, ob deine Fracht das Risiko wert ist',
  'danger.warning.routeRec':
    'Öffne {routes} und vergleich deine Wurmlochverbindungen, wenn du sicherer reisen willst',
  'danger.warning.acceptRisk': 'Risiko eingehen',
  'danger.warning.proceed': 'Springen',
  'danger.warning.cancel': 'Nicht springen',
  'danger.risk.destroys': 'Könnte dein Schiff zerstören',
  'danger.risk.leadsToLoss':
    'Wenn das scheitert, überlebst du den Kampf vielleicht nicht',
  'danger.distress.passengersLabel': 'Passagiere:',
  'danger.distress.lowerFare': 'Weniger Fahrgeld',
  'danger.distress.ignoreLabel': 'Notruf ignorieren',
  'danger.distress.title': 'Notruf',
  'danger.distress.signalHeading': 'Notsignal',
  'danger.distress.signalStrengthLabel': 'Signalstärke:',
  'danger.distress.severity':
    '{severity, select, routine {Routine} moderate {Mittel} urgent {Dringend} critical {Kritisch} other {Unbekannt}}',
  'danger.distress.typeLabel': 'Art des Notfalls:',
  'danger.distress.callType':
    '{type, select, civilian_distress {Allgemeiner Notfall} other {Unbekannter Notfall}}',
  'danger.distress.transmissionLabel': 'Funkspruch:',
  'danger.distress.vesselTypeLabel': 'Schiffstyp:',
  'danger.distress.vesselType': 'Ziviler Transporter',
  'danger.distress.crewLabel': 'Geschätzte Crew:',
  'danger.distress.crew': '3 bis 5 Personen',
  'danger.distress.signalAgeLabel': 'Zeit seit dem Signal:',
  'danger.distress.signalAge': '2,3 Stunden',
  'danger.distress.resourcesHeading': 'Deine Vorräte',
  'danger.distress.fuelEnough': 'Reicht für die Rettung',
  'danger.distress.fuelShort': 'Zu wenig Treibstoff',
  'danger.distress.lifeSupportEnough': 'Reicht für weitere Personen',
  'danger.distress.lifeSupportShort': 'Reicht kaum für weitere Personen',
  'danger.distress.creditsLabel': 'Credits:',
  'danger.distress.potentialReward': 'Mögliche Belohnung: {credits}',
  'danger.distress.karmaLabel': 'Aktuelles Karma:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Berühmt für Heldentaten} good {Bekannt für Hilfsbereitschaft} neutral {Moralisch unauffällig} selfish {Als selbstsüchtig verschrien} other {Als skrupellos und grausam gefürchtet}}',
  'danger.distress.reputationHeading': 'Ansehen',
  'danger.distress.civiliansLabel': 'Zivilisten:',
  'danger.distress.outlawsLabel': 'Gesetzlose:',
  'danger.distress.responseHeading': 'Deine Reaktion',
  'danger.distress.respondName': 'Zu Hilfe kommen',
  'danger.distress.respondType': 'Heldenhaft',
  'danger.distress.respondQuote':
    '„Wir haben Ihren Notruf empfangen und sind unterwegs. Halten Sie durch, Hilfe kommt.“',
  'danger.distress.resourceCostsHeading': 'Kosten:',
  'danger.distress.timeDelayLabel': 'Zeitverlust:',
  'danger.distress.daysDelay': '+{days, plural, one {# Tag} other {# Tage}}',
  'danger.distress.fuelCostLabel': 'Verbrauch:',
  'danger.distress.fuelCost': '-{fuel} Treibstoff',
  'danger.distress.lifeSupportCostLabel': 'Lebenserhaltung:',
  'danger.distress.percentCost': '-{value}\u00a0%',
  'danger.distress.rewardsHeading': 'Belohnung:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Karma:',
  'danger.distress.civilianRepLabel': 'Ruf bei Zivilisten:',
  'danger.distress.outlawRepLabel': 'Ruf bei Gesetzlosen:',
  'danger.distress.ignoreName': 'Notruf ignorieren',
  'danger.distress.ignoreType': 'Pragmatisch',
  'danger.distress.ignoreQuote':
    '„Da können wir uns nicht einmischen. Wir bleiben auf Kurs.“',
  'danger.distress.consequencesHeading': 'Folgen:',
  'danger.distress.benefitsHeading': 'Vorteile:',
  'danger.distress.resourcesLabel': 'Vorräte:',
  'danger.distress.noCost': 'Keine Kosten',
  'danger.distress.timeLabel': 'Zeit:',
  'danger.distress.noDelay': 'Kein Zeitverlust',
  'danger.distress.lootName': 'Wrack plündern',
  'danger.distress.lootType': 'Räuberisch',
  'danger.distress.lootQuote':
    '„Sieht aus, als bräuchten die ihre Fracht nicht mehr. Dann soll sich der Flug wenigstens lohnen.“',
  'danger.distress.moralCostsHeading': 'Moralischer Preis:',
  'danger.distress.materialGainsHeading': 'Beute:',
  'danger.distress.salvageLabel': 'Geborgene Fracht:',
  'danger.distress.salvageParts': '{qty} Ersatzteile',
  'danger.distress.salvageOnePart': '1 Ersatzteil',
  'danger.distress.salvageNone': 'Keine: Der Frachtraum ist voll',
  'danger.distress.lootWarning': '⚠ Der Sektor wird das nicht vergessen',
  'danger.inspection.title': 'Zollkontrolle',
  'danger.inspection.statusHeading': 'Lage',
  'danger.inspection.typeLabel': 'Art der Kontrolle:',
  'danger.inspection.severity':
    '{severity, select, routine {Routine} thorough {Gründlich} intensive {Intensiv} other {Unbekannt}}',
  'danger.inspection.description':
    'Der Zoll kontrolliert routinemäßig deine Fracht. Man erwartet, dass du kooperierst.',
  'danger.inspection.dialogue':
    '„Bitte halten Sie Ihre Frachtliste bereit. Regulierte Waren müssen angemeldet werden.“',
  'danger.inspection.manifestHeading': 'Frachtliste',
  'danger.inspection.declaredHeading': 'Angemeldete Fracht',
  'danger.inspection.restricted': 'REGULIERT',
  'danger.inspection.legal': 'Legal',
  'danger.inspection.noCargo': 'Keine angemeldete Fracht',
  'danger.inspection.hiddenLabel': 'Geheimfach:',
  'danger.inspection.concealedItems':
    '{count, plural, one {# versteckter Posten} other {# versteckte Posten}}',
  'danger.inspection.discoveryRiskLabel': 'Entdeckungsrisiko:',
  'danger.inspection.restrictedItemsLabel': 'Regulierte Einheiten:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Maximal} high {Hoch} standard {Normal} minimal {Minimal} other {Niedrig}}',
  'danger.inspection.authorityStandingLabel': 'Ansehen bei den Behörden:',
  'danger.inspection.optionsHeading': 'Deine Möglichkeiten',
  'danger.inspection.cooperateName': 'Kooperieren',
  'danger.inspection.cooperateType': 'Einlenken',
  'danger.inspection.cooperateDescription':
    'Lass dich kontrollieren und melde deine gesamte Fracht ehrlich an.',
  'danger.inspection.outcomeLabel': 'Ergebnis:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Kooperation – Strafe für regulierte Waren} hidden {Kooperation – das Geheimfach kann auffliegen} other {Garantierter Erfolg}}',
  'danger.inspection.detectedLabel': 'Regulierte Waren gefunden:',
  'danger.inspection.hiddenDiscoveryLabel': 'Geheimfach entdeckt:',
  'danger.inspection.chance': '{value}\u00a0% Chance',
  'danger.inspection.baseResultLabel': 'In jedem Fall:',
  'danger.inspection.cooperateRep':
    '{rep} Ruf bei den Behörden für Kooperation',
  'danger.inspection.restrictedGoodsLabel': 'Regulierte Waren:',
  'danger.inspection.restrictedPenalty':
    '{fine} Strafe{hasDebt, select, yes { (Schulden +{debt})} other {}}, {rep} Ruf bei den Behörden, Waren beschlagnahmt',
  'danger.inspection.hiddenFoundLabel': 'Falls das Geheimfach auffliegt:',
  'danger.inspection.hiddenPenalty':
    '{fine} Strafe{hasDebt, select, yes { (Schulden +{debt})} other {}}, {authorityRep} Ruf bei den Behörden, {outlawRep} Ruf bei Gesetzlosen, versteckte Fracht beschlagnahmt{hasJobs, select, yes {; gescheiterte Aufträge – {jobs}} other {}}',
  'danger.inspection.bribeName': 'Bestechen',
  'danger.inspection.bribeType': 'Korruption',
  'danger.inspection.bribeDescription':
    'Biete der Inspektorin Credits an, damit sie nicht so genau hinsieht.',
  'danger.inspection.successChanceLabel': 'Erfolgschance:',
  'danger.inspection.attemptCostLabel': 'Kosten des Versuchs:',
  'danger.inspection.bribeSuccess':
    'Keine Kontrolle, {cost} zahlen, {rep} Ruf bei den Behörden',
  'danger.inspection.bribeFailure':
    '{cost} zahlen, danach gründliche Kontrolle mit denselben Strafen, Beschlagnahmungen und Rufverlusten wie bei „Kooperieren“, {rep} Ruf bei den Behörden{hasDebt, select, yes { (Schulden +{debt})} other {}}',
  'danger.inspection.fleeName': 'Fliehen',
  'danger.inspection.fleeType': 'Flucht',
  'danger.inspection.fleeDescription':
    'Versuch, der Kontrolle zu entkommen, indem du abhaust.',
  'danger.inspection.immediateLabel': 'Sofort:',
  'danger.inspection.fleeRep': '{rep} Ruf bei den Behörden wegen Widerstands',
  'danger.inspection.burnLabel': 'Notschub:',
  'danger.inspection.fleeCost': '-{fuel} Treibstoff, -{hull}\u00a0% Hülle',
  'danger.inspection.fleeSuccess': 'Keine Kontrolle',
  'danger.inspection.fleeFailure':
    '{fine} zahlen, danach gründliche Kontrolle mit denselben Strafen, Beschlagnahmungen und Rufverlusten wie bei „Kooperieren“{hasDebt, select, yes { (Schulden +{debt})} other {}}',
  'danger.failure.title': 'Technische Panne',
  'danger.failure.systemHeading': 'Systemausfall',
  'danger.failure.typeLabel': 'Art der Panne:',
  'danger.failure.type':
    '{type, select, hull_breach {Hüllenbruch} engine_failure {Triebwerksausfall} life_support {Ausfall der Lebenserhaltung} other {Systemstörung}}',
  'danger.failure.severityLabel': 'Schwere:',
  'danger.failure.severity':
    '{severity, select, minor {Leicht} moderate {Mittel} serious {Schwer} critical {Kritisch} emergency {Notfall} other {Unbekannt}}',
  'danger.failure.luckyDescription':
    'Glücksschiff. Die Störung behebt sich von selbst, bevor sie Schaden anrichtet.',
  'danger.failure.description':
    '{type, select, hull_breach {Die Hülle ist aufgerissen. Ihre Stabilität ist gefährdet, und der Frachtraum ist zum All hin offen.} engine_failure {Das Haupttriebwerk ist ausgefallen. Ohne Reparatur sitzt das Schiff hier fest.} life_support {Die Lebenserhaltung fällt aus. Luftaufbereitung und Klimasteuerung versagen.} other {Im Schiff ist eine unbekannte Störung aufgetreten.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ALARM: Hüllenbruch. Notschotts aktiviert.} engine_failure {ALARM: Haupttriebwerk ausgefallen. Kein Schub.} life_support {ALARM: Lebenserhaltung kritisch. Sauerstoffreserve aktiviert.} other {ALARM: Systemstörung.}}',
  'danger.failure.shipStatusHeading': 'Schiffsstatus',
  'danger.failure.hullWeak': 'Schwachstellen entdeckt',
  'danger.failure.hullStable': 'Hülle stabil',
  'danger.failure.engineCritical': 'Triebwerk in kritischem Zustand',
  'danger.failure.engineOperational': 'Triebwerk läuft',
  'danger.failure.lifeSupportFailing': 'Lebenserhaltung versagt',
  'danger.failure.lifeSupportStable': 'Lebenserhaltung stabil',
  'danger.failure.creditsLabel': 'Verfügbare Credits:',
  'danger.failure.optionsHeading': 'Möglichkeiten zur Reparatur',
  'danger.failure.restartName': 'Notstart',
  'danger.failure.restartType': 'Schnelle Lösung',
  'danger.failure.restartDescription':
    'Versuch, das Triebwerk per Notstart wieder in Gang zu bringen. Riskant, aber schnell.',
  'danger.failure.engineWearLabel': 'Verschleiß:',
  'danger.failure.restartSuccess':
    'Triebwerk läuft wieder, -{engine}\u00a0% Triebwerk',
  'danger.failure.repairFailed':
    'Du treibst, bis das Triebwerk läuft, +{days, plural, one {# Tag} other {# Tage}}{passengers, select, yes {, weniger Fahrgeld} other {}}, -{engine}\u00a0% Triebwerk',
  'danger.failure.helpName': 'Hilfe rufen',
  'danger.failure.helpType': 'Profi-Reparatur',
  'danger.failure.helpDescription':
    'Ruf einen Pannendienst, der das Triebwerk fachgerecht repariert.',
  'danger.failure.serviceCostLabel': 'Kosten:',
  'danger.failure.helpOutcome':
    'Triebwerk voll repariert, +{days, plural, one {# Tag} other {# Tage}}, -{credits}',
  'danger.failure.juryRigName': 'Behelfsreparatur',
  'danger.failure.juryRigType': 'Reparatur vor Ort',
  'danger.failure.juryRigDescription':
    'Versuch, das Triebwerk mit dem zu flicken, was an Bord ist.',
  'danger.failure.juryRigSuccess':
    'Triebwerk läuft, +{days, plural, one {# Tag} other {# Tage}}{passengers, select, yes {, weniger Fahrgeld} other {}}, -{engine}\u00a0% Triebwerk',
  'danger.failure.breachName': 'Hüllenbruch',
  'danger.failure.breachType': 'Automatisch',
  'danger.failure.breachDescription':
    'Der Hüllenbruch hat sofort Schaden angerichtet. Was im Frachtraum war, wurde ins All gesogen.',
  'danger.failure.immediateEffectsLabel': 'Sofortige Folgen:',
  'danger.failure.breachEffects':
    '-{hull}\u00a0% Hülle, Fracht im Frachtraum ans All verloren',
  'danger.failure.recommendationLabel': 'Empfehlung:',
  'danger.failure.breachRecommendation':
    'Lass die Hülle an der nächsten Station reparieren, bevor es schlimmer wird',
  'danger.failure.lifeSupportName': 'Ausfall der Lebenserhaltung',
  'danger.failure.lifeSupportType': 'Kritisch',
  'danger.failure.lifeSupportDescription':
    'Die Lebenserhaltung fällt aus. Der Notbetrieb läuft.',
  'danger.failure.lifeSupportEffects': '-{lifeSupport}\u00a0% Lebenserhaltung',
  'danger.failure.actionRequiredLabel': 'Jetzt nötig:',
  'danger.failure.lifeSupportAction':
    'Flieg sofort zur nächsten Station und lass die Lebenserhaltung reparieren',
  'danger.failure.riskLabel': 'Risiko:',
  'danger.failure.lifeSupportRisk':
    'Ohne Reparatur sind Menschenleben in Gefahr',
  'danger.failure.continue': 'Weiter',
  'danger.failure.acknowledge': 'Verstanden',
  'danger.negotiation.cargoDemand': '{percent}\u00a0% der Fracht',
  'danger.negotiation.cargoDescription':
    'Die Piraten verlangen {percent}\u00a0% deiner Fracht als Tribut.',
  'danger.negotiation.creditsDescription':
    'Du hast zu wenig Handelsfracht, also verlangen die Piraten Credits.',
  'danger.negotiation.counterCargo':
    'Nur {percent}\u00a0% der Fracht abgeben statt {demand}\u00a0%',
  'danger.negotiation.counterCredits': 'Geringere Forderung ({credits})',
  'danger.negotiation.title': 'Verhandlung',
  'danger.negotiation.situationHeading': 'Lage',
  'danger.negotiation.demandLabel': 'Forderung der Piraten:',
  'danger.negotiation.prompt':
    '„Vielleicht finden wir eine\u00a0… vernünftigere Lösung?“',
  'danger.negotiation.positionHeading': 'Deine Position',
  'danger.negotiation.cargoValueLabel': 'Frachtwert:',
  'danger.negotiation.outlawStandingLabel': 'Ansehen bei Gesetzlosen:',
  'danger.negotiation.optionsHeading': 'Gesprächsoptionen',
  'danger.negotiation.counterName': 'Gegenangebot',
  'danger.negotiation.counterType': 'Feilschen',
  'danger.negotiation.counterQuote':
    '„Hört zu, ich verstehe ja, dass ihr von etwas leben müsst, aber der Preis ist happig. Wie wär’s mit etwas Vernünftigerem?“',
  'danger.negotiation.sympathyChanceLabel': 'Chance auf Mitgefühl:',
  'danger.negotiation.requiresLabel': 'Voraussetzung:',
  'danger.negotiation.medicineName': 'Auf Medikamente verweisen',
  'danger.negotiation.medicineType': 'Humanitär',
  'danger.negotiation.medicineQuote':
    '„Wartet! Ich habe Medikamente für Zivilisten in den äußeren Systemen an Bord. Wenn die nicht ankommen, sterben Menschen.“',
  'danger.negotiation.medicineRequirement': 'Medikamente an Bord',
  'danger.negotiation.medicineSuccess':
    'Die Piraten haben Mitgefühl und lassen dich ziehen',
  'danger.negotiation.medicineFailure':
    'Die Piraten lassen sich nicht erweichen und bleiben bei ihrer Forderung',
  'danger.negotiation.acceptName': 'Forderung annehmen',
  'danger.negotiation.acceptCargoQuote':
    '„Na schön, ihr habt mich. Ich zahle euren Tribut. Aber dann lasst mich weiterfliegen.“',
  'danger.negotiation.acceptCreditsQuote':
    '„An Bord ist nichts, was sich für euch lohnt, aber ich kann in Credits zahlen\u00a0…“',
  'danger.negotiation.varies': 'Unterschiedlich',
  'danger.negotiation.acceptOutcome':
    '{percent}\u00a0% der Fracht abgeben, freie Fahrt',
  'danger.negotiation.creditDemandLabel': 'Geforderte Credits:',
  'danger.negotiation.cantPayLabel': 'Wenn du nicht zahlen kannst:',
  'danger.negotiation.cantPayOutcome':
    'Die Piraten entführen vielleicht einen Passagier oder beschädigen das Schiff',
  'danger.outcome.closeLabel': 'Ausgang der Begegnung schließen',
  'danger.outcome.title': 'Ausgang der Begegnung',
  'danger.outcome.resultHeading': 'Ergebnis',
  'danger.outcome.encounterType':
    '{type, select, pirate {Piraten} inspection {Zollkontrolle} mechanical_failure {Technische Panne} distress_call {Notruf} other {Begegnung}}',
  'danger.outcome.success': 'Erfolg',
  'danger.outcome.failure': 'Fehlschlag',
  'danger.outcome.choiceLabel': 'Deine Wahl:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Forderung annehmen} acknowledge {Verstanden} bribe {Bestechen} call_for_help {Hilfe rufen} cooperate {Kooperieren} counter_proposal {Gegenangebot} distress_call {Notruf} dump_cargo {Fracht abwerfen} emergency_restart {Notstart} evasive {Ausweichmanöver} fight {Kämpfen} flee {Fliehen} ignore {Ignorieren} jury_rig {Behelfsreparatur} loot {Plündern} medicine_claim {Auf Medikamente verweisen} negotiate {Verhandeln} respond {Helfen} return_fire {Gegenfeuer} surrender {Kapitulieren} other {Unbekannt}}',
  'danger.outcome.resolved': 'Begegnung beendet.',
  'danger.outcome.consequencesHeading': 'Folgen',
  'danger.outcome.resourcesHeading': 'Schiff & Vorräte',
  'danger.outcome.resource':
    '{resource, select, hull {Hülle} engine {Triebwerk} fuel {Treibstoff} lifeSupport {Lebenserhaltung} credits {Credits} debt {Neue Schulden} cargo {Fracht} days {Zeitverlust} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# Tag} other {# Tage}}',
  'danger.outcome.holdEmptied': 'Frachtraum geleert',
  'danger.outcome.cargoChange': '-{percent}\u00a0% Fracht',
  'danger.outcome.fuelChange': '{change, number, ::+!} Treibstoff',
  'danger.outcome.percentChange': '{change, number, ::+!}\u00a0%',
  'danger.outcome.moralHeading': 'Moral',
  'danger.outcome.factionHeading': 'Ansehen bei Fraktionen',
  'danger.outcome.faction':
    '{faction, select, authorities {Behörden} traders {Händler} outlaws {Gesetzlose} civilians {Zivilisten} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Aktuelles Ansehen:',
  'danger.outcome.effectsHeading': 'Weitere Folgen',
  'danger.outcome.close': 'Schließen',
  'danger.pirate.title': 'Piraten',
  'danger.pirate.threatHeading': 'Bedrohung',
  'danger.pirate.hullCause': 'Sie haben deine beschädigte Hülle gesehen.',
  'danger.pirate.cargoDescription':
    'Piraten verlangen {percent}\u00a0% deiner Fracht als Tribut.',
  'danger.pirate.hullLabel': 'Hülle:',
  'danger.pirate.engineLabel': 'Triebwerk:',
  'danger.pirate.fuelLabel': 'Treibstoff:',
  'danger.pirate.modifiersHeading': 'Aktive Einflüsse',
  'danger.pirate.optionsHeading': 'Deine Möglichkeiten',
  'danger.pirate.fightName': 'Kämpfen',
  'danger.pirate.fightType': 'Kampf',
  'danger.pirate.fightDescription':
    'Stell dich den Piraten und setz deine Bordwaffen ein.',
  'danger.pirate.returnFireChanceLabel': 'Chance mit Gegenfeuer:',
  'danger.pirate.fightSuccess':
    'Erfolg: leichter Hüllenschaden (-{hull}\u00a0%), Piraten vertrieben, {rep} Ruf bei Gesetzlosen',
  'danger.pirate.fightFailure':
    'Fehlschlag: schwerer Hüllenschaden (-{hull}\u00a0%), Fracht im Frachtraum und {credits} verloren',
  'danger.pirate.fleeDescription':
    'Versuch, mit Ausweichmanövern und vollem Schub zu entkommen.',
  'danger.pirate.evasiveChanceLabel': 'Chance beim Ausweichen:',
  'danger.pirate.fleeSuccess':
    'Erfolg: Du entkommst, -{fuel} Treibstoff, -{engine}\u00a0% Triebwerk',
  'danger.pirate.fleeFailure':
    'Fehlschlag: Hüllenschaden (-{hull}\u00a0%), und der Kampf geht weiter',
  'danger.pirate.negotiateName': 'Verhandeln',
  'danger.pirate.negotiateType': 'Gespräch',
  'danger.pirate.negotiateDescription':
    'Versuch, die Sache mit Reden und Feilschen zu lösen.',
  'danger.pirate.counterChanceLabel': 'Gegenangebot:',
  'danger.pirate.medicineChanceLabel': 'Mitgefühl (Medikamente):',
  'danger.pirate.counterCargo':
    'Erfolg: Du zahlst weniger ({percent}\u00a0% der Fracht statt {demand}\u00a0%)',
  'danger.pirate.counterCredits': 'Erfolg: Geringere Forderung ({credits})',
  'danger.pirate.failureLine': 'Fehlschlag: {text}',
  'danger.pirate.doneTalking': 'Die Piraten wollen nicht mehr reden.',
  'danger.pirate.surrenderName': 'Kapitulieren',
  'danger.pirate.surrenderCargoDescription':
    'Nimm die Forderung der Piraten an und zahl ihren Tribut für freie Fahrt.',
  'danger.pirate.surrenderCreditsDescription':
    'Du hast zu wenig Handelsfracht. Die Piraten werden stattdessen Credits verlangen.',
  'danger.pirate.surrenderOutcome':
    'Garantiert: {percent}\u00a0% der Fracht abgeben, freie Fahrt',
  'danger.pirate.creditDemand': 'Geforderte Credits: {range}',
  'danger.pirate.cantPay':
    'Wenn du nicht zahlen kannst, entführen die Piraten vielleicht einen Passagier oder beschädigen das Schiff',
};
export default DE;
