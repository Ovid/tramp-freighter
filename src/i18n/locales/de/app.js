/** @fileoverview German messages for the app shell, hooks, narrative, and dialogue chrome. */

/** @type {Partial<Record<import('../en/index.js').MessageKey, string>>} */
const DE = {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} – Tramp Freighter Blues',
  'app.loading': 'Spiel wird geladen\u00a0…',
  'app.skipToMain': 'Zum Hauptinhalt springen',
  'app.hudLabel': 'Spielanzeige',
  'app.devAdminLabel': 'Entwicklerkonsole',
  'app.otherTab.title': 'Das Spiel ist in einem anderen Tab geöffnet',
  'app.otherTab.reload': 'Neu laden',
  'app.boot.title': 'Das Spiel konnte nicht geladen werden',
  'app.boot.message':
    'Beim Start ist ein Fehler aufgetreten. Versuch es noch einmal. Passiert es wieder, melde bitte den Fehler unten.',
  'app.boot.errorLabel': 'Fehler: ',
  'app.boot.retry': 'Erneut versuchen',
  'app.scanner.collected':
    'Scanner: Exotische Materie entdeckt. Probe entnommen. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Scanner: Diese Station ist bereits gescannt.',
  'app.scanner.notFound': 'Scanner: Hier gibt es keine exotische Materie.',
  'app.passengerMood.delay':
    'Deine Passagiere ärgern sich über die Verspätung.',
  'app.passengerMood.combat': 'Der Kampf hat deine Passagiere erschreckt.',
  'app.passengerMood.lowLifeSupport':
    'Deine Passagiere fühlen sich unwohl. Die Lebenserhaltung ist schwach.',
  'app.passengerMood.happier': 'Deine Passagiere sind zufriedener.',
  'app.passengerMood.lessHappy': 'Deine Passagiere sind weniger zufrieden.',
  'app.narrative.label': 'Ereignis',
  'app.narrative.fuelCost': '{fuel} Treibstoff',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed':
    'Bei diesem Gespräch ist etwas schiefgegangen, daher wurde es beendet.',
  'app.dialogue.pickerFailed':
    'Etwas ist schiefgegangen. Bitte versuch es noch einmal.',
  'app.dialogue.close': 'Gespräch schließen',
  'app.dialogue.trust': 'Vertrauen: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (Bereit!)} tier { ({tier})} other { (Als Nächstes: {stage} ab {threshold})}}',
  'app.dialogue.questProgress': 'Fortschritt',
  'app.dialogue.yourResponse': 'Deine Antwort:',
  'app.dialogue.storeCargo': 'Fracht bei {npc} einlagern',
  'app.dialogue.retrieveCargo': 'Fracht bei {npc} abholen',
  'app.encounterOrchestration.failed':
    'Bei dieser Begegnung ist etwas schiefgegangen, daher wurde sie beendet.',
  'app.encounterOutcome.noChangeInOdds': 'Kampf, Chancen unverändert',
  'app.encounterOutcome.crewEscalates':
    'Piraten werden stärker: {tier, select, weak {Schwach} moderate {Mittel} strong {Stark} other {Gefährlich}} (−{percent}\u00a0% Erfolgschance im Kampf)',
  'app.encounterOutcome.restrictedConfiscated':
    'Der Zoll hat regulierte Waren beschlagnahmt',
  'app.encounterOutcome.hiddenConfiscated':
    'Versteckte Fracht entdeckt und beschlagnahmt',
  'app.encounterOutcome.jobFailed':
    'Auftrag gescheitert, Fracht verloren – {job}',
  'app.encounterOutcome.jobKidnapped':
    'Auftrag gescheitert, Passagier entführt – {job}',
};
export default DE;
