/** @fileoverview German messages for trading, ship, repair, and navigation results. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'game.trade.invalidQuantity': 'Die Menge muss eine positive ganze Zahl sein',
  'game.trade.noMarketPrice': 'Für diese Ware gibt es keinen Marktpreis',
  'game.trade.insufficientCredits': 'Nicht genug Credits',
  'game.trade.noCargoSpace': 'Nicht genug Platz im Frachtraum',
  'game.trade.invalidStack': 'Ungültiger Frachtposten',
  'game.trade.jobCargo': 'Auftragsfracht lässt sich nicht verkaufen',
  'game.trade.notEnoughInStack': 'So viel enthält dieser Frachtposten nicht',
  'game.trade.noFence': 'Kein Hehler hier kauft das',
  'game.ship.refuel.notPositive': 'Die Tankmenge muss größer als null sein',
  'game.ship.refuel.beyondCapacity':
    'In den Tank passen höchstens {max} Treibstoff',
  'game.ship.refuel.insufficientCredits': 'Nicht genug Credits zum Tanken',
  'game.ship.repair.invalidSystem': 'Ungültiges Schiffssystem',
  'game.ship.repair.notPositive': 'Die Reparatur muss größer als null sein',
  'game.ship.repair.atMax': 'Dieses System ist bereits in Bestzustand',
  'game.ship.repair.insufficientCredits':
    'Nicht genug Credits für die Reparatur',
  'game.ship.repair.exceedsMax': 'Mehr als Bestzustand geht nicht',
  'game.ship.repair.allAtMax': 'Alle Systeme sind bereits in Bestzustand',
  'game.ship.repair.insufficientCreditsAll':
    'Nicht genug Credits, um alles zu reparieren',
  'game.ship.repair.notCritical':
    'Nicht kritisch beschädigt: {system, select, hull {Hülle} engine {Triebwerk} other {Lebenserhaltung}}',
  'game.ship.repair.canAffordStandard':
    'Du kannst dir eine normale Reparatur leisten',
  'game.ship.repair.donateOnce':
    'Jedes System lässt sich nur einmal ausschlachten',
  'game.ship.repair.invalidDonor':
    'Dieses System lässt sich nicht ausschlachten',
  'game.ship.repair.donateToItself':
    '{system, select, hull {Die Hülle} engine {Das Triebwerk} other {Die Lebenserhaltung}} kann sich nicht selbst mit Teilen versorgen',
  'game.ship.repair.donationNotPositive':
    'Die Teilemenge muss größer als null sein',
  'game.ship.repair.donorCritical':
    '{system, select, hull {Die Hülle} engine {Das Triebwerk} other {Die Lebenserhaltung}} ist kritisch beschädigt und lässt sich nicht ausschlachten',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {Die Hülle} engine {Das Triebwerk} other {Die Lebenserhaltung}} wäre danach nicht mehr sicher',
  'game.ship.repair.donationShort':
    'Zu wenig Teile ({donated}) – mindestens {required} nötig',
  'game.ship.repair.requiresTrusted':
    'Erst ab Stufe „Vertraut“ (derzeit {tier})',
  'game.ship.repair.freeUsed':
    'Die kostenlose Reparatur gibt es nur einmal pro Besuch',
  'game.ship.repair.invalidHullPercent':
    'Ungültiger Wert für den Hüllenschaden',
  'game.ship.repair.noHullDamage': 'Die Hülle ist unbeschädigt',
  'game.ship.repair.freeRepaired': '{percent}\u00a0% Hüllenschaden repariert',
  'game.ship.quirk.unknown': 'Unbekannte Macke',
  'game.ship.quirk.alreadyInstalled': 'Diese Macke hat das Schiff bereits',
  'game.ship.quirk.notInstalled': 'Diese Macke hat das Schiff nicht',
  'game.ship.upgrade.unknown': 'Unbekanntes Upgrade',
  'game.ship.upgrade.alreadyInstalled': 'Upgrade bereits eingebaut',
  'game.ship.upgrade.notInstalled': 'Upgrade nicht eingebaut',
  'game.ship.upgrade.installed': 'Bereits eingebaut',
  'game.ship.warning.hull': 'Bei Sprüngen kann Fracht verloren gehen',
  'game.ship.warning.engine': 'Sprünge können scheitern – sofort reparieren',
  'game.ship.warning.lifeSupport': 'Kritischer Zustand – dringend reparieren',
  'game.ship.cargo.notEnoughInCargo': 'So viel ist nicht an Bord',
  'game.ship.cargo.noHiddenSpace': 'Nicht genug Platz im Geheimfach',
  'game.ship.cargo.notEnoughInHidden': 'So viel ist nicht im Geheimfach',
  'game.ship.cargo.noRegularSpace': 'Nicht genug Platz im Frachtraum',
  'game.ship.cargo.abandonMission': 'Brich stattdessen den Auftrag ab',
  'game.nav.alreadyJumping': 'Der Sprung läuft bereits',
  'game.unexpectedError':
    'Etwas ist schiefgegangen. Wenn das Spiel spinnt, lade die Seite neu.',
  'game.nav.encounterBeforeJump':
    'Bring erst die Begegnung zu Ende, bevor du springst',
  'game.nav.encounterBeforeDock':
    'Bring erst die Begegnung zu Ende, bevor du andockst',
  'game.nav.notDocked': 'Dock zuerst an einer Station an',
  'game.nav.noStation': 'Hier gibt es keine Station',
  'game.nav.noConnection':
    'Keine Wurmlochverbindung zu diesem System. Spring zuerst in ein verbundenes System.',
  'game.nav.invalidSystem': 'Ungültige System-ID',
  'game.nav.insufficientFuel':
    'Nicht genug Treibstoff für diesen Sprung. Tank an einer Station auf.',
  'game.nav.criticalSystem':
    '{system, select, hull {Hülle} engine {Triebwerk} other {Lebenserhaltung}} ({value}\u00a0%)',
  'game.nav.criticalDamage':
    'Kritisch beschädigt: {systems}. Vor dem Abflug ist eine Reparatur nötig.',
  'game.nav.starKind':
    '{kind, select, mainSequence {Hauptreihenstern} redDwarf {Roter Zwerg} whiteDwarf {Weißer Zwerg} brownDwarf {Brauner Zwerg} other {Stern}}',
  'game.ship.failure.notAChoice': '„{choice}“ steht hier nicht zur Wahl',
  'game.ship.failure.luckDidNotUndo':
    'Das Glück hat diese Panne nicht verhindert',
  'game.ship.failure.callForHelpCredits':
    'Nicht genug Credits, um Hilfe zu rufen',
  'game.ship.failure.hullBreach':
    'Hüllenbruch! Die Notschotts sind dicht, aber was im Frachtraum war, wurde ins All gesogen.',
  'game.ship.failure.restartSuccess':
    'Notstart geglückt! Das Triebwerk läuft wieder, ist aber in schlechterem Zustand.',
  'game.ship.failure.restartFailed':
    'Notstart gescheitert. Das Triebwerk ist in schlechterem Zustand, und du sitzt weiter fest.',
  'game.ship.failure.callForHelp':
    'Ein Bergungsschlepper hat dein Triebwerk repariert. Das hat Geld und Zeit gekostet.',
  'game.ship.failure.juryRigSuccess':
    'Behelfsreparatur geglückt! Das Triebwerk läuft wieder, irgendwie.',
  'game.ship.failure.juryRigFailed':
    'Behelfsreparatur gescheitert. Das Triebwerk ist in schlechterem Zustand, und du sitzt weiter fest.',
  'game.ship.failure.lifeSupport':
    'Ausfall der Lebenserhaltung! Die Reservesysteme laufen, aber der Zustand hat sich verschlechtert.',
  'game.ship.effect.fuelConsumption':
    'Treibstoffverbrauch: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.hullDegradation':
    'Verschleiß der Hülle: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.lifeSupportDrain':
    'Verschleiß der Lebenserhaltung: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.npcRepGain':
    'Rufgewinn: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.fuelCapacity':
    'Tankgröße: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Frachtraum: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Geheimfach: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'Zeigt Wirtschaftsereignisse in verbundenen Systemen',
  'game.ship.effect.evasiveChance':
    'Chance, Piraten oder Zoll zu entkommen: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.distressChance':
    'Erfolgschance beim Notruf: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.combatHullDamage':
    'Hüllenschaden im Kampf: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.luckyNegate':
    'Chance, einen Fehlschlag im Kampf oder eine Panne abzuwenden: {value, number, ::sign-except-zero}\u00a0%, je nach Karma',
  'game.ship.effect.pirateEncounterChance':
    'Risiko, auf Piraten zu treffen: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.salvageChance':
    'Chance auf Bergungsgut: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.hiddenCargoDiscovery':
    'Risiko, dass das Geheimfach auffliegt: {value, number, ::sign-except-zero}\u00a0%',
  'game.ship.effect.dumpCargoFuel':
    'Treibstoffverbrauch beim Abwerfen von Fracht: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} Ruf bei {faction, select, authorities {den Behörden} traders {den Händlern} outlaws {den Gesetzlosen} civilians {den Zivilisten} other {{faction}}}',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} Ruf bei Cole',
  'game.ship.failedJob.heat':
    '{change, number, ::sign-except-zero} Coles Interesse',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Letzter Tag} one {noch # Tag} other {noch # Tage}}',
  'game.ship.date': '{day}.{month}.{year}',
};
export default DE;
