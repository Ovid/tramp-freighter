/**
 * @fileoverview English messages for missions, quests, NPCs, debt, and
 * negotiation. Keys are permanent: tests use them.
 */

export default {
  'game.mission.maxActiveWithTanaka':
    "You have the maximum number of active jobs (Yuki Tanaka's research counts as one).",
  'game.mission.maxActive': 'You have the maximum number of active jobs.',
  'game.mission.alreadyActive': 'You already have this job active.',
  'game.mission.notOnBoard': 'That job is no longer on the board.',
  'game.mission.noRoomForPassenger':
    'Not enough cargo space for this passenger: need {need}, {available} available.',
  'game.mission.noRoomForCargo':
    'Not enough cargo space for job cargo: need {need}, {available} available.',
  'game.mission.notAtPassengerDestination':
    'You are not at the passenger destination.',
  'game.mission.unknownType': 'Unknown job type.',
  'game.mission.notAtDestination': 'You are not at the job destination.',
  'game.mission.cargoMissing': 'Job cargo is no longer in your hold.',
  'game.mission.notEnoughCargo':
    'Not enough {good, select, grain {grain} ore {ore} tritium {tritium} parts {parts} medicine {medicine} electronics {electronics} other {{good}}} in cargo.',
  'game.mission.notFound': 'Job not found in active jobs.',
  'game.mission.notAbandonable': 'This job cannot be abandoned.',
  'game.mission.cole.cole_courier.offer':
    '"A small package{captainForm, select, masculine {, sir} feminine {, madam} other {}}. It goes where I say, it arrives sealed, and you never wonder what\'s in it."',
  'game.mission.cole.cole_passenger.offer':
    '"A friend of mine needs a ride{captainForm, select, masculine {, sir} feminine {, madam} other {}}. He likes quiet, and so do I."',
  'game.mission.cole.cole_intimidation.offer':
    '"Nothing to carry{captainForm, select, masculine {, sir} feminine {, madam} other {}}. Just dock where I tell you. They\'ll know who sent you."',
  'game.mission.cole.accept': 'Take the job.',
  'game.mission.cole.decline': 'Not this time.',
  'game.mission.cole.declineCost': '+{heat} heat · Cole rep −{rep}',
  'game.mission.cole.destination':
    'Destination: {system}. {days, plural, one {# day} other {# days}}.',
  'game.mission.cole.mandatory': '"This isn\'t a request."',
  'game.quest.notFound': 'Quest not found',
  'game.quest.alreadyComplete': 'Quest already complete',
  'game.quest.cannotAdvance': "{quest} can't advance from stage {stage} yet",
  'game.quest.invalidStage': 'Invalid stage',
  'game.quest.rewardsClaimed': 'Rewards already claimed',
  'game.quest.objectivesIncomplete': 'Objectives not complete',
  'game.quest.notEligible': 'Not eligible',
  'game.quest.tanaka.title': 'Tanaka: {stage}',
  'game.quest.tanaka.pavonisRun': 'Pavonis Run',
  'game.quest.tanaka.stageUnknown': 'Unknown',
  'game.quest.tanaka.talkTo': 'Talk to Tanaka at {system}',
  'game.quest.tanaka.returnTo': 'Return to Tanaka at {system}',
  'game.quest.tanaka.jumps': '{done}/{needed} jumps',
  'game.quest.tanaka.samples': '{done}/{needed} samples',
  'game.quest.tanaka.deliverTo': 'Deliver to {system}',
  'game.quest.tanaka.repairEngine': 'Repair engine to {value, number}%',
  'game.quest.tanaka.repairHull': 'Repair hull to {value, number}%',
  'game.quest.tanaka.payDebt': "Pay off Cole's debt",
  'game.quest.tanaka.earn': 'Earn {amount}',
  'game.quest.tanaka.raiseTrust': "Raise Tanaka's trust to {value}",
  'game.debt.aboveMaxDraw': 'Amount exceeds maximum draw',
  'game.debt.belowMinDraw': 'Amount below minimum draw',
  'game.debt.invalidDraw': 'Invalid draw amount',
  'game.debt.noDebt': 'No outstanding debt',
  'game.debt.invalidPayment': 'Invalid payment amount',
  'game.debt.insufficientCredits': 'Insufficient credits',
  'game.debt.cannotAffordFee':
    'Not enough credits for this payment and its fee',
  'game.debt.noFavorPending': 'No favor pending.',
  'game.debt.favorAtDestination':
    "Cole's job can't start at its own destination.",
  'game.broker.systemNotFound': 'System not found',
  'game.broker.pricesCurrent': 'Prices for this system are already current',
  'game.broker.cannotAffordRumor': 'Insufficient credits for rumor',
  'game.broker.cannotAffordIntelligence':
    'Insufficient credits for intelligence',
  'game.broker.rumor.tanaka':
    "There's an engineer at {system} — Tanaka. Works on drive tech that could push ships beyond the known lanes. Doesn't talk to just anyone, though.",
  'game.broker.rumor.event':
    'I heard {system} is experiencing {event, select, mining_strike {labor troubles} medical_emergency {a health crisis} festival {celebrations} other {unusual market conditions}}. Might be worth checking out.',
  'game.broker.rumor.price':
    'Word on the street is that you can buy {good, select, grain {grain} ore {ore} tritium {tritium} parts {parts} medicine {medicine} electronics {electronics} other {{good}}} cheap at {system} right now.',
  'game.broker.rumor.generic':
    'The markets are always changing. Keep your eyes open for opportunities.',
  'game.npc.tier.hostile': 'Hostile',
  'game.npc.tier.cold': 'Cold',
  'game.npc.tier.neutral': 'Neutral',
  'game.npc.tier.warm': 'Warm',
  'game.npc.tier.friendly': 'Friendly',
  'game.npc.tier.trusted': 'Trusted',
  'game.npc.tier.family': 'Family',
  'game.npc.requiresWarm': 'Requires Warm relationship (currently {tier})',
  'game.npc.requiresFriendly':
    'Requires Friendly relationship (currently {tier})',
  'game.npc.requiresTrusted':
    'Requires Trusted relationship (currently {tier})',
  'game.npc.noTips': 'NPC has no tips available',
  'game.npc.tipCooldown': 'Tip cooldown active ({days} days remaining)',
  'game.npc.notHere': '{name} is not here',
  'game.npc.notMet': 'NPC not met',
  'game.npc.storageFull': 'Storage full',
  'game.npc.unknownFavor': 'Unknown favor type: {favor}',
  'game.npc.favorCooldown': 'Favor used recently (wait {days} days)',
  'game.npc.loanOutstanding': 'Outstanding loan must be repaid first',
  'game.npc.loanReceived': 'Received {amount} emergency loan',
  'game.npc.noLoan': 'No outstanding loan',
  'game.npc.insufficientCredits': 'Insufficient credits',
  'game.npc.loanRepaid': 'Repaid {amount} loan',
  'game.npc.nothingSelected': 'Nothing selected',
  'game.npc.invalidStack': 'Invalid cargo stack',
  'game.npc.stackTwice': 'Cargo stack selected twice',
  'game.npc.badQuantity': 'Quantity must be a positive whole number',
  'game.npc.jobCargo': 'Job cargo cannot be stored',
  'game.npc.notEnoughInStack': 'Not enough quantity in stack',
  'game.npc.storageLeft':
    'Only {count, plural, one {# unit} other {# units}} of storage left',
  'game.npc.stored':
    'Stored {count, plural, one {# unit} other {# units}} with {name}',
  'game.npc.noCargoSpace': 'Not enough cargo space',
  'game.npc.retrieved':
    'Retrieved {count, plural, one {# unit} other {# units}} from {name}',
  'game.negotiation.counterCargo':
    'Successfully negotiated a reduced payment with the pirates.',
  'game.negotiation.counterCredits':
    'Talked the pirates down to {amount} in credits.',
  'game.negotiation.counterFailed':
    "The pirates don't take kindly to your offer.",
  'game.negotiation.medicineLie':
    'Pirates discovered you have no medicine. They see through the lie.',
  'game.negotiation.medicineSympathy':
    'Pirates showed sympathy for your medical mission and let you pass.',
  'game.negotiation.medicineThenDemand':
    'Pirates acknowledged your medicine but still demanded payment. {demand}',
  'game.negotiation.medicineDemand':
    'Pirates acknowledged your medicine but still demanded payment.',
  'game.negotiation.tributePaid':
    'Paid the pirates their demanded tribute and continued safely.',
  'game.negotiation.creditDemand':
    'The pirates have no use for your cargo. They demanded {amount} in credits instead.',
  'game.negotiation.passengerSeized':
    "You couldn't pay. The pirates seized your passenger, {name}.",
  'game.negotiation.shipDamaged':
    "You couldn't pay. Pirates damaged your {system, select, hull {hull} engine {engine} lifeSupport {life support} other {{system}}} before leaving.",
};
