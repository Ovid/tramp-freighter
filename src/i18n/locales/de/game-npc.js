/** @fileoverview German messages for missions, quests, NPCs, debt, and negotiation. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'game.mission.maxActiveWithTanaka':
    'Mehr aktive Aufträge gehen nicht (Yuki Tanakas Forschung zählt mit).',
  'game.mission.maxActive': 'Mehr aktive Aufträge gehen nicht.',
  'game.mission.alreadyActive': 'Diesen Auftrag hast du bereits.',
  'game.mission.notOnBoard': 'Dieser Auftrag hängt nicht mehr am Brett.',
  'game.mission.noRoomForPassenger':
    'Nicht genug Platz für diesen Passagier: {need} nötig, {available} frei.',
  'game.mission.noRoomForCargo':
    'Nicht genug Platz für die Auftragsfracht: {need} nötig, {available} frei.',
  'game.mission.notAtPassengerDestination':
    'Du bist nicht am Ziel dieses Passagiers.',
  'game.mission.unknownType': 'Unbekannte Auftragsart.',
  'game.mission.notAtDestination': 'Du bist nicht am Zielort des Auftrags.',
  'game.mission.cargoMissing':
    'Die Auftragsfracht ist nicht mehr in deinem Frachtraum.',
  'game.mission.notEnoughCargo':
    'Zu wenig an Bord: {good, select, grain {Getreide} ore {Erz} tritium {Tritium} parts {Ersatzteile} medicine {Medikamente} electronics {Elektronik} other {{good}}}.',
  'game.mission.notFound': 'Dieser Auftrag ist nicht aktiv.',
  'game.mission.notAbandonable': 'Dieser Auftrag lässt sich nicht abbrechen.',
  'game.mission.cole.cole_courier.offer':
    '„Ein kleines Paket{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Es geht, wohin ich sage, es kommt versiegelt an, und {register, select, tu {du fragst dich} other {Sie fragen sich}} nie, was darin ist.“',
  'game.mission.cole.cole_passenger.offer':
    '„Ein Freund von mir braucht eine Mitfluggelegenheit{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. Er mag es ruhig. Ich auch.“',
  'game.mission.cole.cole_intimidation.offer':
    '„Nichts zu transportieren{register, select, tu {} other {{captainForm, select, masculine {, mein Herr} feminine {, meine Dame} other {}}}}. {register, select, tu {Dock} other {Docken Sie}} einfach dort an, wo ich es {register, select, tu {dir} other {Ihnen}} sage. Man wird wissen, wer {register, select, tu {dich} other {Sie}} geschickt hat.“',
  'game.mission.cole.accept': 'Den Auftrag annehmen.',
  'game.mission.cole.decline': 'Diesmal nicht.',
  'game.mission.cole.declineCost':
    'Coles Interesse +{heat} · Ruf bei Cole −{rep}',
  'game.mission.cole.destination':
    'Ziel: {system}. {days, plural, one {# Tag} other {# Tage}}.',
  'game.mission.cole.mandatory': '„Das ist keine Bitte.“',
  'game.quest.notFound': 'Quest nicht gefunden',
  'game.quest.alreadyComplete': 'Quest bereits abgeschlossen',
  'game.quest.cannotAdvance':
    '{quest} kann von Etappe {stage} noch nicht weitergehen',
  'game.quest.invalidStage': 'Ungültige Etappe',
  'game.quest.rewardsClaimed': 'Belohnung bereits abgeholt',
  'game.quest.objectivesIncomplete': 'Ziele noch nicht erreicht',
  'game.quest.notEligible': 'Voraussetzungen nicht erfüllt',
  'game.quest.tanaka.title': 'Tanaka: {stage}',
  'game.quest.tanaka.pavonisRun': 'Pavonis-Flug',
  'game.quest.tanaka.stageUnknown': 'Unbekannt',
  'game.quest.tanaka.talkTo': 'Sprich mit Tanaka: {system}',
  'game.quest.tanaka.returnTo': 'Kehr zu Tanaka zurück: {system}',
  'game.quest.tanaka.jumps': '{done}/{needed} Sprünge',
  'game.quest.tanaka.samples': '{done}/{needed} Proben',
  'game.quest.tanaka.deliverTo': 'Liefere nach {system}',
  'game.quest.tanaka.repairEngine':
    'Reparier das Triebwerk auf {value, number}\u00a0%',
  'game.quest.tanaka.repairHull':
    'Reparier die Hülle auf {value, number}\u00a0%',
  'game.quest.tanaka.payDebt': 'Zahl deine Schulden bei Cole ab',
  'game.quest.tanaka.earn': 'Verdiene {amount}',
  'game.quest.tanaka.raiseTrust': 'Steigere Tanakas Vertrauen auf {value}',
  'game.debt.aboveMaxDraw': 'Betrag über dem Höchstkredit',
  'game.debt.belowMinDraw': 'Betrag unter dem Mindestkredit',
  'game.debt.invalidDraw': 'Ungültiger Kreditbetrag',
  'game.debt.noDebt': 'Keine offenen Schulden',
  'game.debt.invalidPayment': 'Ungültiger Zahlungsbetrag',
  'game.debt.insufficientCredits': 'Nicht genug Credits',
  'game.debt.cannotAffordFee':
    'Nicht genug Credits für diese Zahlung samt Gebühr',
  'game.debt.noFavorPending': 'Es steht kein Gefallen aus.',
  'game.debt.favorAtDestination':
    'Coles Auftrag kann nicht an seinem eigenen Ziel beginnen.',
  'game.broker.systemNotFound': 'System nicht gefunden',
  'game.broker.pricesCurrent':
    'Die Preise für dieses System sind bereits aktuell',
  'game.broker.cannotAffordRumor': 'Nicht genug Credits für das Gerücht',
  'game.broker.cannotAffordIntelligence':
    'Nicht genug Credits für den Marktbericht',
  'game.broker.rumor.tanaka':
    'Es gibt da eine Ingenieurin im System {system}. Tanaka. Sie arbeitet an einem Antrieb, der Schiffe über die bekannten Wege hinausbringen könnte. Redet aber nicht mit jedem.',
  'game.broker.rumor.event':
    'Im System {system} gibt es wohl {event, select, mining_strike {einen Arbeitskampf} medical_emergency {eine Gesundheitskrise} festival {etwas zu feiern} other {ungewöhnliche Marktbedingungen}}. Könnte einen Abstecher wert sein.',
  'game.broker.rumor.price':
    'Man erzählt sich, dass im System {system} gerade eine Ware besonders günstig zu haben ist: {good, select, grain {Getreide} ore {Erz} tritium {Tritium} parts {Ersatzteile} medicine {Medikamente} electronics {Elektronik} other {{good}}}.',
  'game.broker.rumor.generic':
    'Die Märkte sind immer in Bewegung. Augen auf, dann ergibt sich etwas.',
  'game.npc.tier.hostile': 'Feindselig',
  'game.npc.tier.cold': 'Kühl',
  'game.npc.tier.neutral': 'Neutral',
  'game.npc.tier.warm': 'Wohlgesinnt',
  'game.npc.tier.friendly': 'Freundlich',
  'game.npc.tier.trusted': 'Vertraut',
  'game.npc.tier.family': 'Familie',
  'game.npc.requiresWarm': 'Erst ab Stufe „Wohlgesinnt“ (derzeit {tier})',
  'game.npc.requiresFriendly': 'Erst ab Stufe „Freundlich“ (derzeit {tier})',
  'game.npc.requiresTrusted': 'Erst ab Stufe „Vertraut“ (derzeit {tier})',
  'game.npc.noTips': 'Dieser NPC hat keine Tipps',
  'game.npc.tipCooldown':
    'Nächster Tipp in {days, plural, one {# Tag} other {# Tagen}}',
  'game.npc.notHere': '{name} ist nicht hier',
  'game.npc.notMet': 'Diesen NPC kennst du noch nicht',
  'game.npc.storageFull': 'Lager voll',
  'game.npc.unknownFavor': 'Unbekannte Art von Gefallen: {favor}',
  'game.npc.favorCooldown':
    'Der letzte Gefallen ist noch nicht lange her (warte {days, plural, one {# Tag} other {# Tage}})',
  'game.npc.loanOutstanding': 'Zahl erst den offenen Kredit zurück',
  'game.npc.loanReceived': 'Notkredit erhalten: {amount}',
  'game.npc.noLoan': 'Kein offener Kredit',
  'game.npc.insufficientCredits': 'Nicht genug Credits',
  'game.npc.loanRepaid': 'Kredit zurückgezahlt: {amount}',
  'game.npc.nothingSelected': 'Nichts ausgewählt',
  'game.npc.invalidStack': 'Ungültiger Frachtposten',
  'game.npc.stackTwice': 'Frachtposten doppelt ausgewählt',
  'game.npc.badQuantity': 'Die Menge muss eine positive ganze Zahl sein',
  'game.npc.jobCargo': 'Auftragsfracht lässt sich nicht einlagern',
  'game.npc.notEnoughInStack': 'So viel enthält dieser Frachtposten nicht',
  'game.npc.storageLeft':
    'Im Lager ist nur noch Platz für {count, plural, one {# Einheit} other {# Einheiten}}',
  'game.npc.stored':
    '{count, plural, one {# Einheit} other {# Einheiten}} bei {name} eingelagert',
  'game.npc.noCargoSpace': 'Nicht genug Platz im Frachtraum',
  'game.npc.retrieved':
    '{count, plural, one {# Einheit} other {# Einheiten}} bei {name} abgeholt',
  'game.negotiation.counterCargo':
    'Du hast die Piraten auf einen kleineren Anteil heruntergehandelt.',
  'game.negotiation.counterCredits':
    'Du hast die Piraten auf {amount} heruntergehandelt.',
  'game.negotiation.counterFailed':
    'Dein Angebot kommt bei den Piraten nicht gut an.',
  'game.negotiation.medicineLie':
    'Die Piraten haben gemerkt, dass du keine Medikamente an Bord hast. Die Lüge ist aufgeflogen.',
  'game.negotiation.medicineSympathy':
    'Die Piraten hatten Mitgefühl mit deinem medizinischen Auftrag und haben dich ziehen lassen.',
  'game.negotiation.medicineThenDemand':
    'Die Piraten haben die Medikamente gesehen, wollten aber trotzdem ihren Tribut. {demand}',
  'game.negotiation.medicineDemand':
    'Die Piraten haben die Medikamente gesehen, wollten aber trotzdem ihren Tribut.',
  'game.negotiation.tributePaid':
    'Du hast den Piraten ihren Tribut gezahlt und bist sicher weitergeflogen.',
  'game.negotiation.creditDemand':
    'Mit deiner Fracht können die Piraten nichts anfangen. Sie haben stattdessen {amount} verlangt.',
  'game.negotiation.passengerSeized':
    'Du konntest nicht zahlen. {name} wurde von den Piraten entführt.',
  'game.negotiation.shipDamaged':
    'Du konntest nicht zahlen. Vor dem Abflug haben die Piraten noch dein Schiff beschädigt: {system, select, hull {Hülle} engine {Triebwerk} lifeSupport {Lebenserhaltung} other {{system}}}.',
};
export default DE;
