/**
 * @fileoverview English messages for the app shell, hooks, narrative, and
 * dialogue chrome. Keys are permanent.
 */

export default {
  'app.gameTitle': 'Tramp Freighter Blues',
  'app.pageTitle': '{view} - Tramp Freighter Blues',
  'app.loading': 'Loading game...',
  'app.skipToMain': 'Skip to main content',
  'app.hudLabel': 'Game HUD',
  'app.devAdminLabel': 'Developer admin panel',
  'app.otherTab.title': 'Game open in another tab',
  'app.otherTab.reload': 'Reload',
  'app.boot.title': 'Failed to Load Game',
  'app.boot.message':
    'The game hit an error while starting. Retrying may help; if it keeps happening, please report the error below.',
  'app.boot.errorLabel': 'Error: ',
  'app.boot.retry': 'Retry',
  'app.scanner.collected':
    'Scanner: Exotic matter detected. Sample collected. [{count}/{total}]',
  'app.scanner.alreadyScanned': 'Scanner: Already scanned this station.',
  'app.scanner.notFound': 'Scanner: No exotic matter here.',
  'app.passengerMood.delay': 'Your passengers are unhappy about the delay.',
  'app.passengerMood.combat': 'The fighting frightened your passengers.',
  'app.passengerMood.lowLifeSupport':
    'Your passengers are uncomfortable. Life support is low.',
  'app.passengerMood.happier': 'Your passengers are happier.',
  'app.passengerMood.lessHappy': 'Your passengers are less happy.',
  'app.narrative.label': 'Narrative event',
  'app.narrative.fuelCost': '{fuel} fuel',
  'app.narrative.costJoin': '{first} · {next}',
  'app.dialogue.failed':
    'Something went wrong with this conversation, so it has been closed.',
  'app.dialogue.pickerFailed': 'Something went wrong. Please try again.',
  'app.dialogue.close': 'Close dialogue',
  'app.dialogue.trust': 'Trust: {rep} / {max}',
  'app.dialogue.questStage':
    '{state, select, ready { (Ready!)} tier { ({tier})} other { (Next: {stage} at {threshold})}}',
  'app.dialogue.questProgress': 'Quest progress',
  'app.dialogue.yourResponse': 'Your Response:',
  'app.dialogue.storeCargo': 'Store cargo with {npc}',
  'app.dialogue.retrieveCargo': 'Retrieve cargo from {npc}',
  'app.encounterOrchestration.failed':
    'Something went wrong with this encounter, so it has been dismissed.',
  'app.encounterOutcome.noChangeInOdds': 'combat, no change in odds',
  'app.encounterOutcome.crewEscalates':
    'crew escalates to {tier, select, weak {Weak} moderate {Moderate} strong {Strong} other {Dangerous}} (−{percent}% combat odds)',
  'app.encounterOutcome.restrictedConfiscated':
    'Restricted goods confiscated by customs',
  'app.encounterOutcome.hiddenConfiscated':
    'Hidden cargo discovered and confiscated',
  'app.encounterOutcome.jobFailed': 'Job failed, its cargo gone — {job}',
  'app.encounterOutcome.jobKidnapped':
    'Job failed, its passenger taken — {job}',
};
