/** @fileoverview English messages for the repair panel. Keys are permanent. */

export default {
  'repair.system.hull': 'Hull',
  'repair.system.engine': 'Engine',
  'repair.system.lifeSupport': 'Life Support',
  'repair.panel.close': 'Close repair panel',
  'repair.panel.title': 'Repairs - {system}',
  'repair.panel.errorTitle': 'Repairs - Error',
  'repair.panel.loadError':
    'System data error: Unable to load repair panel. Please restart the game.',
  'repair.panel.back': 'Back to Station',
  'repair.panel.repairFailed': 'Repair failed: {reason}',
  'repair.panel.freeRepairCompleted': 'Free repair completed: {message}',
  'repair.panel.freeRepairFailed': 'Free repair failed: {reason}',
  'repair.panel.patchApplied':
    'Emergency patch applied to {system}. +{days, plural, one {# day} other {# days}}.',
  'repair.panel.patchFailed': 'Emergency patch failed: {reason}',
  'repair.panel.cannibalized': 'Cannibalized systems to patch {system}.',
  'repair.panel.cannibalizeFailed': 'Cannibalization failed: {reason}',
  'repair.panel.shipCondition': 'Ship Condition',
  'repair.panel.hullIntegrity': 'Hull Integrity',
  'repair.panel.conditionLabel': '{label}:',
  'repair.panel.fullyRepaired': 'Fully repaired',
  'repair.panel.repairFull': 'Full ({cost})',
  'repair.panel.repairAmount': '+{amount}% ({cost})',
  'repair.panel.repairOptions': 'Repair Options',
  'repair.panel.repairAll': 'Repair All to Full ({cost})',
  'repair.panel.emergencyPatch': 'Emergency Patch',
  'repair.panel.emergencyWarning':
    'Jury-rig repairs to minimum flight condition. Takes {days, plural, one {# day} other {# days}} per system.{passengers, select, yes { Your passengers will be upset by the delay (lower fare).} other {}}',
  'repair.panel.patchButton':
    'Emergency Patch {system} (+{days, plural, one {# day} other {# days}})',
  'repair.panel.cannibalizeHeading': 'Cannibalize Systems',
  'repair.panel.cannibalizeWarning':
    'Sacrifice parts from other systems. 50% waste penalty (1.5x cost).',
  'repair.panel.cannibalizeTarget': 'Repair {system} ({current}% → {target}%)',
  'repair.panel.cannibalizeNeed': 'Need {required}% from donors:',
  'repair.panel.donor': '{system} ({condition}%, max {max}%)',
  'repair.panel.donorLabel': 'Cannibalize {system}',
  'repair.panel.cannibalizeButton': 'Cannibalize ({allocated}/{required}%)',
  'repair.panel.npcDiscountHeading': 'NPC Discount Applied',
  'repair.panel.npcDiscount':
    '{npc} is providing a {percent} discount on repair services.',
  'repair.panel.discountIncluded':
    'All repair prices shown above include this discount.',
  'repair.panel.freeRepair': 'Free Repair',
  'repair.panel.tier.family': 'Family Tier: ',
  'repair.panel.tier.trusted': 'Trusted Tier: ',
  'repair.panel.tierLimit': 'Up to {percent}% hull damage repair',
  'repair.panel.tierLimitPerVisit':
    'Up to {percent}% hull damage repair (once per visit)',
  'repair.panel.oncePerVisit': 'Once per visit limitation',
  'repair.panel.willRepair': 'Will repair: {percent} hull damage',
  'repair.panel.noDamage': 'No hull damage to repair',
  'repair.panel.getFreeRepair': 'Get Free Repair',
  'repair.panel.requirementsHeading': 'Free Repair Requirements',
  'repair.panel.requirementsNotMet': 'Requirements not met',
  'repair.panel.tierRequirements': 'Tier Requirements:',
  'repair.panel.noNpcs': 'No NPCs available at this station for free repairs.',
};
