/**
 * @fileoverview English messages for encounter results, failed saves, and Father
 * Okonkwo's gifts. Keys are permanent.
 */

export default {
  'game.combat.nothingToJettison': 'Nothing in the hold to jettison',
  'game.combat.modifier.poorEngine': 'Poor Engine Condition',
  'game.combat.modifier.goodKarma': 'Good Karma',
  'game.combat.modifier.badKarma': 'Bad Karma',
  'game.combat.modifier.crew':
    '{tier, select, weak {Weak Crew} moderate {Moderate Crew} strong {Strong Crew} other {Dangerous Crew}}',
  'game.combat.modifier.source':
    '{name} {kind, select, quirk {Quirk} other {Upgrade}}',
  'game.combat.evasive.success':
    'Successfully evaded the pirates using evasive maneuvers.',
  'game.combat.evasive.lucky':
    'Lucky ship systems helped evade the pirates at the last moment.',
  'game.combat.evasive.failure':
    'Evasive maneuvers failed. Pirates scored hits on your hull.',
  'game.combat.returnFire.success':
    'You drove off the pirates, but not before taking some hits. Your hull shows fresh scoring.',
  'game.combat.returnFire.lucky':
    'Lucky ship systems turned the tide of battle in your favor.',
  'game.combat.returnFire.failure':
    'Return fire failed. Pirates boarded and stripped the hold.',
  'game.combat.dumpCargo':
    'Dumped cargo to distract pirates and escaped safely.',
  'game.combat.distressCall.success':
    'Patrol responded to distress call and drove off the pirates.',
  'game.combat.distressCall.lucky':
    'Lucky ship systems boosted the distress signal at the last moment.',
  'game.combat.distressCall.failure':
    'No patrol response. Pirates attacked while you waited.',

  'game.danger.noEncounter': 'No encounter is open',
  'game.danger.notAChoice': '"{choice}" is not a choice here',
  'game.danger.doneTalking': "They're done talking.",

  'game.inspection.bribeUnaffordable': 'Not enough credits for the bribe',
  'game.inspection.cooperate':
    "{finding, select, hidden {They found the hidden compartment. This is going to be expensive.} restricted {The inspector's expression hardens. Restricted goods. There will be a fine.} other {Inspection complete. Everything checks out. The inspector nods approvingly.}}",
  'game.inspection.bribeAccepted':
    'The inspector pockets your credits and waves you through. You doubt this stays off the books.',
  'game.inspection.bribeRefused':
    "The inspector refuses your credits, fines you for the attempt, and orders a full inspection. {finding, select, hidden {They found the hidden compartment. This is going to be expensive.} restricted {The inspector's expression hardens. Restricted goods. There will be a fine.} other {It turns up nothing else.}}",
  'game.inspection.flee':
    'You punch the throttle and break away. The emergency burn costs fuel and rattles the hull.',
  'game.inspection.fleeCaught':
    "You punch the throttle, but the patrol cutter matches your burn. You are fined for resisting, and the inspector orders a full inspection. {finding, select, hidden {They found the hidden compartment. This is going to be expensive.} restricted {The inspector's expression hardens. Restricted goods. There will be a fine.} other {It turns up nothing else.}}",

  'game.distress.noFuel': 'Not enough fuel to respond',
  'game.distress.noLifeSupport': 'Not enough life support to respond',
  'game.distress.respond':
    'You helped the distressed vessel repair their engines. They were grateful and offered payment for your assistance.',
  'game.distress.ignore':
    'You ignored the distress call and continued on your way. The decision weighs on your conscience.',
  'game.distress.loot':
    'You stripped the distressed vessel for parts. The crew will remember your betrayal.',

  'game.outcome.holdFull': 'Your hold is full — nothing salvaged.',
  'game.outcome.partialFit':
    'Could only fit {fitted, number} of {total, number} {total, plural, one {unit} other {units}}.',

  'game.save.suspended':
    'The save was changed in another tab, so this tab has stopped saving. Reload to continue here.',
  'game.save.failed': 'Save failed — game progress may be lost',

  'game.config.okonkwo.gave.0':
    'They call it hoarding. I call it mercy. Carry it to someone who needs it, and keep it out of the inspectors’ sight.',
  'game.config.okonkwo.gave.1':
    'Take this. The sick do not ask which zone they were born in.',
  'game.config.okonkwo.gave.2':
    'A little medicine for the road. Go with God, and go carefully.',
  'game.config.okonkwo.gaveExtra.0':
    'More than usual today. The Lord provides, and so, it seems, do the donors.',
  'game.config.okonkwo.gaveExtra.1':
    'Take what we can spare. Someone out there needs it more than our shelves do.',
  'game.config.okonkwo.noRoom.0':
    'I had medicine for you, but your hold is full. Next time, make a little room for mercy.',
  'game.config.okonkwo.noRoom.1':
    'No space? Then the supplies stay here, where they will do good all the same.',
};
