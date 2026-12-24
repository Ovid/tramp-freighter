/**
 * @fileoverview English messages for trading, ship, repair, and navigation
 * results. Keys are permanent.
 */

export default {
  'game.trade.invalidQuantity': 'Quantity must be a positive whole number',
  'game.trade.noMarketPrice': 'This good has no market price',
  'game.trade.insufficientCredits': 'Insufficient credits',
  'game.trade.noCargoSpace': 'Not enough cargo space',
  'game.trade.invalidStack': 'Invalid cargo stack',
  'game.trade.jobCargo': 'Job cargo cannot be sold',
  'game.trade.notEnoughInStack': 'Not enough quantity in stack',
  'game.trade.noFence': 'No fence here will buy this',
  'game.ship.refuel.notPositive': 'Refuel amount must be positive',
  'game.ship.refuel.beyondCapacity': 'Cannot refuel beyond {max} fuel capacity',
  'game.ship.refuel.insufficientCredits': 'Insufficient credits for refuel',
  'game.ship.repair.invalidSystem': 'Invalid system type',
  'game.ship.repair.notPositive': 'Repair amount must be positive',
  'game.ship.repair.atMax': 'System already at maximum condition',
  'game.ship.repair.insufficientCredits': 'Insufficient credits for repair',
  'game.ship.repair.exceedsMax': 'Repair would exceed maximum condition',
  'game.ship.repair.allAtMax': 'All systems already at maximum condition',
  'game.ship.repair.insufficientCreditsAll':
    'Insufficient credits for full repair',
  'game.ship.repair.notCritical':
    '{system, select, hull {Hull} engine {Engine} other {Life Support}} is not critically damaged',
  'game.ship.repair.canAffordStandard': 'You can afford standard repair',
  'game.ship.repair.donateOnce': 'Each system can donate only once',
  'game.ship.repair.invalidDonor': 'Invalid donor system type',
  'game.ship.repair.donateToItself':
    '{system, select, hull {Hull} engine {Engine} other {Life Support}} cannot donate to itself',
  'game.ship.repair.donationNotPositive': 'Donation amount must be positive',
  'game.ship.repair.donorCritical':
    '{system, select, hull {Hull} engine {Engine} other {Life Support}} is critically damaged and cannot donate',
  'game.ship.repair.donorBelowMin':
    '{system, select, hull {Hull} engine {Engine} other {Life Support}} would fall below minimum safe condition',
  'game.ship.repair.donationShort':
    'Total donated ({donated}) is insufficient — need at least {required}',
  'game.ship.repair.requiresTrusted':
    'Requires Trusted relationship (currently {tier})',
  'game.ship.repair.freeUsed': 'Free repair already used once per visit',
  'game.ship.repair.invalidHullPercent': 'Invalid hull damage percentage',
  'game.ship.repair.noHullDamage': 'No hull damage to repair',
  'game.ship.repair.freeRepaired': 'Repaired {percent}% hull damage',
  'game.ship.quirk.unknown': 'Unknown quirk',
  'game.ship.quirk.alreadyInstalled': 'Quirk already installed',
  'game.ship.quirk.notInstalled': 'Quirk not installed',
  'game.ship.upgrade.unknown': 'Unknown upgrade',
  'game.ship.upgrade.alreadyInstalled': 'Upgrade already installed',
  'game.ship.upgrade.notInstalled': 'Upgrade not installed',
  'game.ship.upgrade.installed': 'Already installed',
  'game.ship.warning.hull': 'Risk of cargo loss during jumps',
  'game.ship.warning.engine':
    'Jump failure risk - immediate repairs recommended',
  'game.ship.warning.lifeSupport':
    'Critical condition - urgent repairs required',
  'game.ship.cargo.notEnoughInCargo': 'Not enough quantity in cargo',
  'game.ship.cargo.noHiddenSpace': 'Not enough hidden cargo space',
  'game.ship.cargo.notEnoughInHidden': 'Not enough quantity in hidden cargo',
  'game.ship.cargo.noRegularSpace': 'Not enough regular cargo space',
  'game.ship.cargo.abandonMission': 'Abandon the mission instead',
  'game.ship.cargo.notEnoughGood': 'Not enough {good}.',
  'game.nav.alreadyJumping': 'Already jumping',
  'game.unexpectedError':
    'Something went wrong. If the game misbehaves, reload the page.',
  'game.nav.encounterBeforeJump': 'Finish the encounter before jumping',
  'game.nav.encounterBeforeDock': 'Finish the encounter before docking',
  'game.nav.notDocked': 'Dock at a station first',
  'game.nav.noStation': 'There is no station here',
  'game.nav.noConnection':
    'No wormhole connection to this system. Jump to a connected system first.',
  'game.nav.invalidSystem': 'Invalid system ID',
  'game.nav.insufficientFuel':
    'Insufficient fuel for this jump. Refuel at a station.',
  'game.nav.criticalSystem':
    '{system, select, hull {Hull} engine {Engine} other {Life Support}} ({value}%)',
  'game.nav.criticalDamage':
    '{systems} critically damaged. Repairs required before departure.',
  'game.nav.starKind':
    '{kind, select, mainSequence {main-sequence star} redDwarf {red dwarf} whiteDwarf {white dwarf} brownDwarf {brown dwarf} other {star}}',
  'game.ship.failure.notAChoice': '"{choice}" is not a choice here',
  'game.ship.failure.luckDidNotUndo': 'Luck did not undo this failure',
  'game.ship.failure.callForHelpCredits': 'Not enough credits to call for help',
  'game.ship.failure.hullBreach':
    'Hull breach detected! Emergency bulkheads sealed, but the hold vented to space.',
  'game.ship.failure.restartSuccess':
    'Emergency restart successful! Engine is running again, but condition has deteriorated.',
  'game.ship.failure.restartFailed':
    'Emergency restart failed. Engine condition worsened and you remain stranded.',
  'game.ship.failure.callForHelp':
    'Rescue tug arrived and repaired your engine. Service fee charged and time lost.',
  'game.ship.failure.juryRigSuccess':
    'Jury-rig repair successful! Makeshift fix got the engine running again.',
  'game.ship.failure.juryRigFailed':
    'Jury-rig repair failed. Engine condition worsened and you remain stranded.',
  'game.ship.failure.lifeSupport':
    'Life support emergency! Backup systems engaged, but overall condition has deteriorated.',
  'game.ship.effect.fuelConsumption':
    'Fuel consumption: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hullDegradation':
    'Hull degradation: {value, number, ::sign-except-zero}%',
  'game.ship.effect.lifeSupportDrain':
    'Life support drain: {value, number, ::sign-except-zero}%',
  'game.ship.effect.npcRepGain':
    'Reputation gains: {value, number, ::sign-except-zero}%',
  'game.ship.effect.fuelCapacity':
    'Fuel capacity: {value, number, ::sign-except-zero}',
  'game.ship.effect.cargoCapacity':
    'Cargo capacity: {value, number, ::sign-except-zero}',
  'game.ship.effect.hiddenCargoCapacity':
    'Hidden cargo capacity: {value, number, ::sign-except-zero}',
  'game.ship.effect.eventVisibility':
    'See economic events in connected systems',
  'game.ship.effect.evasiveChance':
    'Chance to outrun pirates or customs: {value, number, ::sign-except-zero}%',
  'game.ship.effect.distressChance':
    'Distress call chance: {value, number, ::sign-except-zero}%',
  'game.ship.effect.combatHullDamage':
    'Combat hull damage: {value, number, ::sign-except-zero}%',
  'game.ship.effect.luckyNegate':
    'Chance to undo a failed combat roll or mechanical failure: {value, number, ::sign-except-zero}%, shifted by karma',
  'game.ship.effect.pirateEncounterChance':
    'Pirate encounter chance: {value, number, ::sign-except-zero}%',
  'game.ship.effect.salvageChance':
    'Salvage find chance: {value, number, ::sign-except-zero}%',
  'game.ship.effect.hiddenCargoDiscovery':
    'Hidden cargo discovery chance: {value, number, ::sign-except-zero}%',
  'game.ship.effect.dumpCargoFuel':
    'Dump Cargo fuel cost: {value, number, ::sign-except-zero}',
  'game.ship.failedJob.withCosts': '{title} ({costs})',
  'game.ship.failedJob.factionRep':
    '{change, number, ::sign-except-zero} {faction, select, authorities {Authorities} traders {Traders} outlaws {Outlaws} civilians {Civilians} other {{faction}}} reputation',
  'game.ship.failedJob.coleRep':
    '{change, number, ::sign-except-zero} Cole reputation',
  'game.ship.failedJob.heat': '{change, number, ::sign-except-zero} heat',
  'game.ship.eventTimeLeft':
    '{days, plural, =0 {Final day} one {# day remaining} other {# days remaining}}',
  'game.ship.date': '{year}-{month}-{day}',
};
