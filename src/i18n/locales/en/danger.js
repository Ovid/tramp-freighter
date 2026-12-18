export default {
  'danger.label': '{label}:',
  'danger.signedPercent': '{value, number, ::+?}%',
  'danger.threatLevel':
    '{level, select, weak {Weak} moderate {Moderate} strong {Strong} dangerous {Dangerous} other {{level}}}',
  'danger.combat.fleeLabel': 'Flee combat',
  'danger.combat.title': 'Combat Resolution',
  'danger.combat.fleeFailedTitle': 'EVASION FAILED — YOU COULD NOT FLEE',
  'danger.combat.fleeFailedDamage':
    'Hull took {damage} damage during the failed escape attempt. You are still engaged — choose how to fight back.',
  'danger.combat.statusHeading': 'Combat Status',
  'danger.combat.threatLabel': 'Threat Level:',
  'danger.combat.statusDescription':
    'You are engaged in combat. Choose your tactical response carefully.',
  'danger.combat.conditionHeading': 'Ship Condition',
  'danger.combat.hullLabel': 'Hull Integrity:',
  'danger.combat.hullReduced': 'Reduced maneuverability',
  'danger.combat.hullNormal': 'Normal operation',
  'danger.combat.engineLabel': 'Engine Status:',
  'danger.combat.engineReduced': 'Reduced evasion capability',
  'danger.combat.engineNormal': 'Full power available',
  'danger.combat.fuelLabel': 'Fuel Reserves:',
  'danger.combat.fuelLow': 'Limited maneuvering',
  'danger.combat.fuelNormal': 'Sufficient for combat',
  'danger.combat.lifeSupportLabel': 'Life Support:',
  'danger.combat.lifeSupportLow': 'Emergency protocols active',
  'danger.combat.lifeSupportNormal': 'Stable environment',
  'danger.combat.modifiersHeading': 'Combat Modifiers',
  'danger.combat.optionsHeading': 'Combat Options',
  'danger.combat.evasiveName': 'Evasive Maneuvers',
  'danger.combat.evasiveType': 'Defensive',
  'danger.combat.evasiveDescription':
    "Use your ship's agility and engine power to avoid enemy fire and escape.",
  'danger.combat.successLabel': 'Success:',
  'danger.combat.failureLabel': 'Failure:',
  'danger.combat.evasiveSuccess':
    'Escape combat, -{fuel} fuel, -{engine}% engine condition',
  'danger.combat.hullDamageOutcome': 'Take hull damage (-{damage}%)',
  'danger.combat.returnFireName': 'Return Fire',
  'danger.combat.returnFireType': 'Offensive',
  'danger.combat.returnFireDescription':
    "Engage the enemy directly with your ship's weapons systems.",
  'danger.combat.returnFireSuccess':
    'Drive off enemy, -{hull}% hull, {rep} outlaw reputation',
  'danger.combat.returnFireFailure':
    "Heavy damage (-{hull}% hull), lose the hold's cargo and {credits}",
  'danger.combat.returnFireFailureJobs':
    "Heavy damage (-{hull}% hull), lose the hold's cargo and {credits}, jobs failed: {jobs}",
  'danger.combat.dumpCargoName': 'Dump Cargo',
  'danger.combat.dumpCargoType': 'Sacrifice',
  'danger.combat.dumpCargoDescription':
    'Jettison cargo to distract the enemy and facilitate escape.',
  'danger.combat.successRateLabel': 'Success Rate:',
  'danger.combat.cargoLostLabel': 'Cargo Lost:',
  'danger.combat.cargoLostValue': '{percent}% of cargo, {fuel} fuel',
  'danger.combat.guaranteedLabel': 'Guaranteed:',
  'danger.combat.dumpCargoOutcome':
    'Escape combat, lose {percent}% of cargo, no hull damage',
  'danger.combat.jobsFailedLabel': 'Jobs failed:',
  'danger.combat.distressName': 'Distress Call',
  'danger.combat.distressType': 'Emergency',
  'danger.combat.distressDescription':
    'Broadcast an emergency signal hoping for rescue or intervention.',
  'danger.combat.distressSuccess':
    'Rescue arrives, escape combat, {rep} authority reputation',
  'danger.combat.distressFailure': 'No response, take hull damage (-{damage}%)',
  'danger.combat.execute':
    '{option, select, evasive {Execute Evasive} return_fire {Execute Return Fire} dump_cargo {Execute Dump Cargo} distress_call {Execute Distress Call} other {Execute}}',
  'danger.combat.changeOption': 'Change Option',
  'danger.combat.selectPrompt': 'Select a combat option to proceed',
  'danger.combat.baseRateLabel': 'Base Success Rate:',
  'danger.combat.finalRateLabel': 'Final Success Rate:',
  'danger.warning.closeLabel': 'Close jump warning',
  'danger.warning.title': 'Jump Warning',
  'danger.warning.destinationHeading': 'Destination',
  'danger.warning.securityLabel': 'Security Level:',
  'danger.warning.zoneName':
    '{zone, select, safe {Safe} contested {Contested} dangerous {Dangerous} other {Unknown}}',
  'danger.warning.zoneDescription':
    '{zone, select, safe {Core systems with strong law enforcement presence and minimal pirate activity.} contested {Systems with mixed control, moderate pirate activity, and regular patrols.} dangerous {Frontier systems with high pirate activity and limited law enforcement.} other {System classification unknown.}}',
  'danger.warning.riskHeading': 'Risk Assessment',
  'danger.warning.pirateLabel': 'Pirate Encounters',
  'danger.warning.pirateDescription':
    'Probability of hostile pirate encounters during jump',
  'danger.warning.inspectionLabel': 'Customs Inspections',
  'danger.warning.inspectionDescription':
    'Probability of customs inspection upon arrival',
  'danger.warning.modifiersHeading': 'Risk Modifiers',
  'danger.warning.cargoFactor': 'Cargo value affects pirate encounter chance',
  'danger.warning.illegalCargoFactor': 'Illegal job cargo draws more pirates',
  'danger.warning.engineFactor': 'Poor engine condition increases pirate risk',
  'danger.warning.shipFactor': 'Your ship reduces pirate encounter chance',
  'danger.warning.authorityGoodFactor':
    'Good authority standing reduces inspection risk',
  'danger.warning.authorityPoorFactor':
    'Poor authority standing increases inspection risk',
  'danger.warning.outlawGoodFactor': 'Outlaw reputation may deter some pirates',
  'danger.warning.outlawPoorFactor':
    'Poor outlaw standing increases pirate aggression',
  'danger.warning.restrictedHeading': 'Restricted at destination',
  'danger.warning.restrictedGood':
    '{good}: customs may seize it if you are inspected',
  'danger.warning.recommendationsHeading': 'Safety Recommendations',
  'danger.warning.dangerousRec':
    'Dangerous zone - high pirate activity expected',
  'danger.warning.conditionRec': 'Ensure ship systems are in good condition',
  'danger.warning.contestedRec': 'Contested zone - moderate risk of encounters',
  'danger.warning.cargoRec': 'Consider cargo value vs. risk tolerance',
  'danger.warning.routeRec':
    'For a safer route, open System Info and compare your wormhole connections',
  'danger.warning.acceptRisk': 'Accept Risk & Proceed',
  'danger.warning.proceed': 'Proceed',
  'danger.warning.cancel': 'Cancel Jump',
  'danger.distress.passengersLabel': 'Passengers:',
  'danger.distress.lowerFare': 'Lower fare',
  'danger.distress.ignoreLabel': 'Ignore distress call',
  'danger.distress.title': 'Distress Call',
  'danger.distress.signalHeading': 'Emergency Signal',
  'danger.distress.signalStrengthLabel': 'Signal Strength:',
  'danger.distress.severity':
    '{severity, select, routine {Routine} moderate {Moderate} urgent {Urgent} critical {Critical} other {Unknown}}',
  'danger.distress.typeLabel': 'Emergency Type:',
  'danger.distress.callType':
    '{type, select, mechanical {Mechanical Failure} medical {Medical Emergency} pirate {Pirate Attack} navigation {Navigation Failure} general {General Distress} other {Unknown Emergency}}',
  'danger.distress.transmissionLabel': 'Transmission:',
  'danger.distress.vesselTypeLabel': 'Vessel Type:',
  'danger.distress.vesselType': 'Civilian Transport',
  'danger.distress.crewLabel': 'Estimated Crew:',
  'danger.distress.crew': '3-5 persons',
  'danger.distress.signalAgeLabel': 'Time Since Signal:',
  'danger.distress.signalAge': '2.3 hours',
  'danger.distress.resourcesHeading': 'Your Resources',
  'danger.distress.fuelEnough': 'Sufficient for rescue',
  'danger.distress.fuelShort': 'Insufficient fuel reserves',
  'danger.distress.lifeSupportEnough': 'Can support additional crew',
  'danger.distress.lifeSupportShort': 'Limited life support capacity',
  'danger.distress.creditsLabel': 'Credits:',
  'danger.distress.potentialReward': 'Potential reward: {credits}',
  'danger.distress.karmaLabel': 'Current Karma:',
  'danger.distress.karmaDescription':
    '{tier, select, saint {Renowned for heroic deeds} good {Known for helping others} neutral {Morally neutral reputation} selfish {Reputation for selfishness} other {Feared as ruthless and cruel}}',
  'danger.distress.reputationHeading': 'Reputation Standing',
  'danger.distress.civiliansLabel': 'Civilians:',
  'danger.distress.outlawsLabel': 'Outlaws:',
  'danger.distress.responseHeading': 'Your Response',
  'danger.distress.respondName': 'Respond to Distress Call',
  'danger.distress.respondType': 'Heroic',
  'danger.distress.respondQuote':
    '"We hear your distress call and are moving to assist. Hold tight, help is on the way."',
  'danger.distress.resourceCostsHeading': 'Resource Costs:',
  'danger.distress.timeDelayLabel': 'Time Delay:',
  'danger.distress.daysDelay': '+{days, plural, one {# day} other {# days}}',
  'danger.distress.fuelCostLabel': 'Fuel Consumption:',
  'danger.distress.fuelCost': '-{fuel} fuel',
  'danger.distress.lifeSupportCostLabel': 'Life Support Strain:',
  'danger.distress.percentCost': '-{value}%',
  'danger.distress.rewardsHeading': 'Rewards:',
  'danger.distress.creditsGain': '+{credits}',
  'danger.distress.karmaShortLabel': 'Karma:',
  'danger.distress.civilianRepLabel': 'Civilian Reputation:',
  'danger.distress.outlawRepLabel': 'Outlaw Reputation:',
  'danger.distress.ignoreName': 'Ignore the Call',
  'danger.distress.ignoreType': 'Pragmatic',
  'danger.distress.ignoreQuote':
    '"We cannot afford to get involved. Continue on our planned course."',
  'danger.distress.consequencesHeading': 'Consequences:',
  'danger.distress.benefitsHeading': 'Benefits:',
  'danger.distress.resourcesLabel': 'Resources:',
  'danger.distress.noCost': 'No cost',
  'danger.distress.timeLabel': 'Time:',
  'danger.distress.noDelay': 'No delay',
  'danger.distress.lootName': 'Salvage the Wreck',
  'danger.distress.lootType': 'Predatory',
  'danger.distress.lootQuote':
    '"Looks like they won\'t be needing their cargo anymore. Might as well make this trip profitable."',
  'danger.distress.moralCostsHeading': 'Moral Costs:',
  'danger.distress.materialGainsHeading': 'Material Gains:',
  'danger.distress.salvageLabel': 'Salvaged Cargo:',
  'danger.distress.salvageParts': '{qty} parts',
  'danger.distress.lootWarning':
    '⚠ This action will be remembered by the sector',
  'danger.distress.confirm':
    '{choice, select, respond {Launch Rescue Operation} ignore {Continue on Course} loot {Salvage the Wreck} other {Confirm Choice}}',
  'danger.distress.reconsider': 'Reconsider',
  'danger.distress.prompt':
    'The distress signal continues to broadcast. What will you do?',
  'danger.inspection.title': 'Customs Inspection',
  'danger.inspection.statusHeading': 'Inspection Status',
  'danger.inspection.typeLabel': 'Inspection Type:',
  'danger.inspection.severity':
    '{severity, select, routine {Routine} thorough {Thorough} intensive {Intensive} other {Unknown}}',
  'danger.inspection.description':
    'Customs officials are conducting a standard cargo inspection. Cooperation is expected.',
  'danger.inspection.dialogue':
    '"Please prepare your cargo manifest for inspection. Any restricted items must be declared."',
  'danger.inspection.manifestHeading': 'Cargo Manifest',
  'danger.inspection.declaredHeading': 'Declared Cargo',
  'danger.inspection.restricted': 'RESTRICTED',
  'danger.inspection.legal': 'Legal',
  'danger.inspection.noCargo': 'No declared cargo',
  'danger.inspection.hiddenLabel': 'Hidden Compartments:',
  'danger.inspection.concealedItems':
    '{count, plural, one {# concealed item} other {# concealed items}}',
  'danger.inspection.discoveryRiskLabel': 'Discovery Risk:',
  'danger.inspection.restrictedItemsLabel': 'Restricted Items:',
  'danger.inspection.securityLevel':
    '{level, select, maximum {Maximum} high {High} standard {Standard} minimal {Minimal} other {Low}}',
  'danger.inspection.authorityStandingLabel': 'Authority Standing:',
  'danger.inspection.optionsHeading': 'Response Options',
  'danger.inspection.cooperateName': 'Cooperate',
  'danger.inspection.cooperateType': 'Compliance',
  'danger.inspection.cooperateDescription':
    'Comply fully with the inspection and declare all cargo honestly.',
  'danger.inspection.outcomeLabel': 'Outcome:',
  'danger.inspection.cooperateOutcome':
    '{outcome, select, restricted {Compliance — fines apply for restricted goods} hidden {Compliance — hidden cargo may be found} other {Guaranteed Success}}',
  'danger.inspection.detectedLabel': 'Restricted Goods Detected:',
  'danger.inspection.hiddenDiscoveryLabel': 'Hidden Cargo Discovery:',
  'danger.inspection.chance': '{value}% chance',
  'danger.inspection.baseResultLabel': 'Base Result:',
  'danger.inspection.cooperateRep':
    '{rep} authority reputation for cooperation',
  'danger.inspection.restrictedGoodsLabel': 'Restricted Goods:',
  'danger.inspection.restrictedPenalty':
    '{fine} fine, {rep} authority reputation, goods confiscated{hasDebt, select, yes { ({debt} added to debt)} other {}}',
  'danger.inspection.hiddenFoundLabel': 'If Hidden Cargo Found:',
  'danger.inspection.hiddenPenalty':
    '{fine} fine, {authorityRep} authority reputation, {outlawRep} outlaw reputation, hidden cargo confiscated{hasJobs, select, yes {, jobs failed: {jobs}} other {}}{hasDebt, select, yes { ({debt} added to debt)} other {}}',
  'danger.inspection.bribeName': 'Attempt Bribery',
  'danger.inspection.bribeType': 'Corruption',
  'danger.inspection.bribeDescription':
    'Offer credits to the inspector to avoid a thorough inspection.',
  'danger.inspection.successChanceLabel': 'Success Chance:',
  'danger.inspection.attemptCostLabel': 'Attempt Cost:',
  'danger.inspection.bribeSuccess':
    'Avoid inspection, pay {cost}, {rep} authority reputation',
  'danger.inspection.bribeFailure':
    "Pay {cost}, then a full inspection, with Cooperate's fines, confiscation and reputation losses, {rep} authority reputation{hasDebt, select, yes { ({debt} added to debt)} other {}}",
  'danger.inspection.fleeName': 'Flee',
  'danger.inspection.fleeType': 'Evasion',
  'danger.inspection.fleeDescription':
    'Attempt to escape the inspection by fleeing the area.',
  'danger.inspection.immediateLabel': 'Immediate Result:',
  'danger.inspection.fleeRep':
    '{rep} authority reputation for resisting inspection',
  'danger.inspection.burnLabel': 'Emergency Burn:',
  'danger.inspection.fleeCost': '-{fuel} fuel, -{hull}% hull',
  'danger.inspection.fleeSuccess': 'Avoid inspection',
  'danger.inspection.fleeFailure':
    "Pay {fine}, then a full inspection, with Cooperate's fines, confiscation and reputation losses{hasDebt, select, yes { ({debt} added to debt)} other {}}",
  'danger.failure.title': 'Mechanical Failure',
  'danger.failure.systemHeading': 'System Failure',
  'danger.failure.typeLabel': 'Failure Type:',
  'danger.failure.type':
    '{type, select, hull_breach {Hull Breach} engine_failure {Engine Failure} life_support {Life Support Emergency} other {System Malfunction}}',
  'danger.failure.severityLabel': 'Severity:',
  'danger.failure.severity':
    '{severity, select, minor {Minor} moderate {Moderate} serious {Serious} critical {Critical} emergency {Emergency} other {Unknown}}',
  'danger.failure.luckyDescription':
    'Lucky ship. The fault clears itself before it does any damage.',
  'danger.failure.description':
    '{type, select, hull_breach {A breach in the hull has been detected. Structural integrity is compromised and the hold is open to space.} engine_failure {The main engine has suffered a critical failure and is no longer operational. The ship is stranded until repairs are completed.} life_support {Life support systems are experiencing critical failures. Atmospheric processing and environmental controls are failing.} other {An unspecified system malfunction has occurred.}}',
  'danger.failure.alert':
    '{type, select, hull_breach {ALERT: Hull breach detected. Emergency bulkheads activated.} engine_failure {ALERT: Main engine offline. Ship propulsion systems non-functional.} life_support {ALERT: Life support critical. Emergency oxygen reserves activated.} other {ALERT: System malfunction detected.}}',
  'danger.failure.shipStatusHeading': 'Ship Status',
  'danger.failure.hullWeak': 'Structural weakness detected',
  'danger.failure.hullStable': 'Hull stable',
  'danger.failure.engineCritical': 'Critical engine condition',
  'danger.failure.engineOperational': 'Engine operational',
  'danger.failure.lifeSupportFailing': 'Life support failing',
  'danger.failure.lifeSupportStable': 'Environment stable',
  'danger.failure.creditsLabel': 'Credits Available:',
  'danger.failure.optionsHeading': 'Repair Options',
  'danger.failure.restartName': 'Emergency Restart',
  'danger.failure.restartType': 'Quick Fix',
  'danger.failure.restartDescription':
    'Attempt to restart the engine using emergency protocols. Risky but fast.',
  'danger.failure.engineWearLabel': 'Engine Wear:',
  'danger.failure.restartSuccess':
    'Engine restarted, -{engine}% engine condition',
  'danger.failure.restartFailure':
    'Engine still failed, -{engine}% engine condition',
  'danger.failure.helpName': 'Call for Help',
  'danger.failure.helpType': 'Professional Repair',
  'danger.failure.helpDescription':
    'Contact emergency services for professional repair assistance.',
  'danger.failure.serviceCostLabel': 'Service Cost:',
  'danger.failure.helpOutcome':
    'Engine fully repaired, +{days, plural, one {# day} other {# days}} delay, -{credits}',
  'danger.failure.juryRigName': 'Jury-Rig Repair',
  'danger.failure.juryRigType': 'Field Repair',
  'danger.failure.juryRigDescription':
    'Attempt a makeshift repair using available parts and tools.',
  'danger.failure.juryRigSuccess':
    'Engine operational, -{engine}% engine condition',
  'danger.failure.juryRigFailure': 'Repair failed, -{engine}% engine condition',
  'danger.failure.breachName': 'Hull Breach Damage',
  'danger.failure.breachType': 'Automatic',
  'danger.failure.breachDescription':
    'The hull breach has caused immediate damage and vented the hold to space.',
  'danger.failure.immediateEffectsLabel': 'Immediate Effects:',
  'danger.failure.breachEffects':
    "-{hull}% hull integrity, the hold's cargo lost to space",
  'danger.failure.recommendationLabel': 'Recommendation:',
  'danger.failure.breachRecommendation':
    'Seek repairs at the nearest station to prevent further deterioration',
  'danger.failure.lifeSupportName': 'Life Support Emergency',
  'danger.failure.lifeSupportType': 'Critical',
  'danger.failure.lifeSupportDescription':
    'Life support systems are failing. Emergency protocols activated.',
  'danger.failure.actionRequiredLabel': 'Immediate Action Required:',
  'danger.failure.lifeSupportAction':
    'Proceed to nearest station immediately for life support repairs',
  'danger.failure.riskLabel': 'Risk:',
  'danger.failure.lifeSupportRisk':
    'Continued operation without repair may result in crew casualties',
  'danger.failure.continue': 'Continue',
  'danger.failure.confirm':
    '{option, select, emergency_restart {Attempt Emergency Restart} call_for_help {Call for Professional Help} jury_rig {Attempt Jury-Rig Repair} other {Proceed}}',
  'danger.failure.prompt':
    'Choose a repair option to address the engine failure',
  'danger.failure.acknowledge': 'Acknowledge',
  'danger.negotiation.cargoDemand': '{percent}% of cargo',
  'danger.negotiation.cargoDescription':
    'The pirates are demanding {percent}% of your cargo as tribute.',
  'danger.negotiation.creditsDescription':
    'You have too little trade cargo, so the pirates are demanding credits.',
  'danger.negotiation.counterCargo':
    'Pay only {percent}% of cargo instead of {demand}%',
  'danger.negotiation.counterCredits': 'Reduced credit demand ({credits})',
  'danger.negotiation.fleeLabel': 'Flee negotiation',
  'danger.negotiation.title': 'Negotiation',
  'danger.negotiation.situationHeading': 'Situation',
  'danger.negotiation.demandLabel': 'Pirate Demand:',
  'danger.negotiation.prompt':
    '"Perhaps we can come to a more... reasonable arrangement?"',
  'danger.negotiation.positionHeading': 'Your Position',
  'danger.negotiation.cargoValueLabel': 'Cargo value:',
  'danger.negotiation.outlawStandingLabel': 'Outlaw Standing:',
  'danger.negotiation.intelLabel': 'Available Intel:',
  'danger.negotiation.intelYes': 'Yes',
  'danger.negotiation.intelNone': 'None',
  'danger.negotiation.optionsHeading': 'Dialogue Options',
  'danger.negotiation.counterName': 'Counter-Proposal',
  'danger.negotiation.counterType': 'Bargaining',
  'danger.negotiation.counterQuote':
    '"Look, I understand you need to make a living, but that\'s a steep price. How about we settle for something more reasonable?"',
  'danger.negotiation.sympathyChanceLabel': 'Sympathy Chance:',
  'danger.negotiation.requiresLabel': 'Requires:',
  'danger.negotiation.medicineName': 'Medicine Claim',
  'danger.negotiation.medicineType': 'Humanitarian',
  'danger.negotiation.medicineQuote':
    '"Wait! I\'m carrying medical supplies for civilians in the outer systems. People will die if these don\'t get through."',
  'danger.negotiation.medicineRequirement': 'Medicine in cargo',
  'danger.negotiation.medicineSuccess':
    'Pirates show sympathy, allow free passage',
  'danger.negotiation.medicineFailure':
    "Pirates don't believe you, demand original tribute",
  'danger.negotiation.intelName': 'Intelligence Offer',
  'danger.negotiation.intelType': 'Information',
  'danger.negotiation.intelQuote':
    '"I might have information about other ships in the area... valuable cargo routes, if you\'re interested in a trade."',
  'danger.negotiation.acceptanceChanceLabel': 'Acceptance Chance:',
  'danger.negotiation.intelRequirement': 'Market intelligence data',
  'danger.negotiation.intelSuccess':
    'Pirates accept intel, allow passage, {rep} outlaw reputation',
  'danger.negotiation.intelFailure':
    'Pirates suspicious of intel quality, +{threat}% threat',
  'danger.negotiation.intelRisk':
    'If discovered later: {rep} reputation with authorities',
  'danger.negotiation.acceptName': 'Accept Demand',
  'danger.negotiation.acceptCargoQuote':
    '"Alright, you\'ve got me. I\'ll pay your tribute. Just let me get on with my business."',
  'danger.negotiation.acceptCreditsQuote':
    '"Nothing aboard worth your while, but I can pay in credits..."',
  'danger.negotiation.varies': 'Varies',
  'danger.negotiation.acceptOutcome': 'Pay {percent}% of cargo, safe passage',
  'danger.negotiation.creditDemandLabel': 'Credit demand:',
  'danger.negotiation.cantPayLabel': "If can't pay:",
  'danger.negotiation.cantPayOutcome':
    'Pirates may kidnap a passenger or damage the ship',
  'danger.negotiation.say':
    'Say: "{option, select, counter_proposal {How about something more reasonable?} medicine_claim {I\'m carrying medical supplies...} intel_offer {I have information you might want...} accept_demand {Alright, you\'ve got me.} other {Continue negotiation}}"',
  'danger.negotiation.selectPrompt':
    'Choose your words carefully - your life may depend on it',
  'danger.outcome.closeLabel': 'Close encounter outcome',
  'danger.outcome.title': 'Encounter Outcome',
  'danger.outcome.resultHeading': 'Result',
  'danger.outcome.encounterType':
    '{type, select, pirate {Pirate Encounter} inspection {Customs Inspection} mechanical_failure {Mechanical Failure} distress_call {Distress Call} other {Encounter}}',
  'danger.outcome.success': 'Success',
  'danger.outcome.failure': 'Failure',
  'danger.outcome.choiceLabel': 'Your Choice:',
  'danger.outcome.choice':
    '{choice, select, accept_demand {Accept Demand} acknowledge {Acknowledge} bribe {Bribe} call_for_help {Call For Help} cooperate {Cooperate} counter_proposal {Counter Proposal} distress_call {Distress Call} dump_cargo {Dump Cargo} emergency_restart {Emergency Restart} evasive {Evasive} fight {Fight} flee {Flee} ignore {Ignore} intel_offer {Intel Offer} jury_rig {Jury Rig} loot {Loot} medicine_claim {Medicine Claim} negotiate {Negotiate} respond {Respond} return_fire {Return Fire} surrender {Surrender} other {Unknown}}',
  'danger.outcome.resolved': 'Encounter resolved.',
  'danger.outcome.consequencesHeading': 'Consequences',
  'danger.outcome.resourcesHeading': 'Ship & Resources',
  'danger.outcome.resource':
    '{resource, select, hull {Hull Integrity} engine {Engine Condition} fuel {Fuel} lifeSupport {Life Support} credits {Credits} debt {Added to Debt} cargo {Cargo} days {Time Delay} other {{resource}}}',
  'danger.outcome.daysChange':
    '{sign, select, plus {+} other {}}{days, plural, one {# day} other {# days}}',
  'danger.outcome.holdEmptied': 'Hold emptied',
  'danger.outcome.cargoChange': '-{percent}% cargo',
  'danger.outcome.fuelChange': '{change, number, ::+!} fuel',
  'danger.outcome.percentChange': '{change, number, ::+!}%',
  'danger.outcome.moralHeading': 'Moral Standing',
  'danger.outcome.factionHeading': 'Faction Standing',
  'danger.outcome.faction':
    '{faction, select, authorities {Authorities} traders {Traders} outlaws {Outlaws} civilians {Civilians} other {{faction}}}',
  'danger.outcome.currentStandingLabel': 'Current Standing:',
  'danger.outcome.effectsHeading': 'Additional Effects',
  'danger.outcome.close': 'Close',
  'danger.pirate.fleeLabel': 'Flee encounter',
  'danger.pirate.title': 'Pirate Encounter',
  'danger.pirate.threatHeading': 'Threat Assessment',
  'danger.pirate.hullCause': "They've seen your damaged hull.",
  'danger.pirate.cargoDescription':
    'Pirates are demanding {percent}% of your cargo as tribute.',
  'danger.pirate.hullLabel': 'Hull:',
  'danger.pirate.engineLabel': 'Engine:',
  'danger.pirate.fuelLabel': 'Fuel:',
  'danger.pirate.modifiersHeading': 'Active Modifiers',
  'danger.pirate.optionsHeading': 'Tactical Options',
  'danger.pirate.fightName': 'Fight',
  'danger.pirate.fightType': 'Combat',
  'danger.pirate.fightDescription':
    "Engage the pirates in direct combat using your ship's weapons.",
  'danger.pirate.returnFireChanceLabel': 'Return Fire Success:',
  'danger.pirate.fightSuccess':
    'Success: Minor hull damage (-{hull}%), drive off pirates, {rep} outlaw reputation',
  'danger.pirate.fightFailure':
    "Failure: Heavy hull damage (-{hull}%), lose the hold's cargo and {credits}",
  'danger.pirate.fleeDescription':
    'Attempt to escape using evasive maneuvers and engine power.',
  'danger.pirate.evasiveChanceLabel': 'Evasive Success:',
  'danger.pirate.fleeSuccess':
    'Success: Escape safely, -{fuel} fuel, -{engine}% engine condition',
  'danger.pirate.fleeFailure':
    'Failure: Hull damage (-{hull}%), and you are still engaged',
  'danger.pirate.negotiateName': 'Negotiate',
  'danger.pirate.negotiateType': 'Dialogue',
  'danger.pirate.negotiateDescription':
    'Attempt to resolve the situation through conversation and bargaining.',
  'danger.pirate.counterChanceLabel': 'Counter-Proposal:',
  'danger.pirate.medicineChanceLabel': 'Medicine Sympathy:',
  'danger.pirate.counterCargo':
    'Success: Reduced payment ({percent}% cargo instead of {demand}%)',
  'danger.pirate.counterCredits': 'Success: Reduced credit demand ({credits})',
  'danger.pirate.failureLine': 'Failure: {text}',
  'danger.pirate.doneTalking': "They're done talking.",
  'danger.pirate.surrenderName': 'Surrender',
  'danger.pirate.surrenderCargoDescription':
    "Accept the pirates' demands and pay their tribute for safe passage.",
  'danger.pirate.surrenderCreditsDescription':
    'You have too little trade cargo. Pirates will demand credits instead.',
  'danger.pirate.surrenderOutcome':
    'Guaranteed: Pay {percent}% of cargo, safe passage',
  'danger.pirate.creditDemand': 'Credit demand: {range}',
  'danger.pirate.cantPay':
    "If you can't pay: pirates may kidnap a passenger or damage the ship",
  'danger.pirate.confirm':
    '{option, select, fight {Confirm Fight} flee {Confirm Flee} negotiate {Confirm Negotiate} surrender {Confirm Surrender} other {Confirm}}',
  'danger.pirate.selectPrompt': 'Select a tactical option to proceed',
};
