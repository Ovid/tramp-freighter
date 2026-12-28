/**
 * @fileoverview The names of the events the game emits, so that emitters and
 * listeners can't disagree on one.
 */

export const EVENT_NAMES = Object.freeze({
  CAPTAIN_NAME_CHANGED: 'captainNameChanged',
  CREDITS_CHANGED: 'creditsChanged',
  DEBT_CHANGED: 'debtChanged',
  DEBT_CLEARED: 'debtCleared',
  FINANCE_CHANGED: 'financeChanged',

  FUEL_CHANGED: 'fuelChanged',
  SHIP_CONDITION_CHANGED: 'shipConditionChanged',
  SHIP_NAME_CHANGED: 'shipNameChanged',
  CONDITION_WARNING: 'conditionWarning',
  SHIP_LOSS_CHANGED: 'shipLossChanged',

  CARGO_CHANGED: 'cargoChanged',
  CARGO_CAPACITY_CHANGED: 'cargoCapacityChanged',
  FUEL_CAPACITY_CHANGED: 'fuelCapacityChanged',
  HIDDEN_CARGO_CHANGED: 'hiddenCargoChanged',

  LOCATION_CHANGED: 'locationChanged',
  // DOCKED fires only when the player docks; DOCKED_CHANGED carries the state, so
  // a load emits it too
  DOCKED: 'docked',
  UNDOCKED: 'undocked',
  DOCKED_CHANGED: 'dockedChanged',
  JUMP_COMPLETED: 'jumpCompleted',

  TIME_CHANGED: 'timeChanged',
  ACTIVE_EVENTS_CHANGED: 'activeEventsChanged',

  PRICE_KNOWLEDGE_CHANGED: 'priceKnowledgeChanged',
  GOOD_BOUGHT: 'goodBought',
  GOOD_SOLD: 'goodSold',

  UPGRADES_CHANGED: 'upgradesChanged',
  QUIRKS_CHANGED: 'quirksChanged',

  DIALOGUE_CHANGED: 'dialogueChanged',
  NPCS_CHANGED: 'npcsChanged',

  FACTION_REP_CHANGED: 'factionRepChanged',
  KARMA_CHANGED: 'karmaChanged',

  MISSIONS_CHANGED: 'missionsChanged',
  PASSENGER_SATISFACTION_CHANGED: 'passengerSatisfactionChanged',
  QUEST_CHANGED: 'questChanged',
  EXOTIC_MATTER_COLLECTED: 'exoticMatterCollected',
  EXOTIC_MATTER_ALREADY_SAMPLED: 'exoticMatterAlreadySampled',
  EXOTIC_MATTER_NOT_FOUND: 'exoticMatterNotFound',

  ENCOUNTER_TRIGGERED: 'encounterTriggered',
  ENCOUNTER_CHANGED: 'encounterChanged',
  NARRATIVE_EVENT_TRIGGERED: 'narrativeEventTriggered',

  JUMP_ANIMATION_NEAR_END: 'jumpAnimationNearEnd',
  // Whether a jump is in progress; not saved, so not a state event
  JUMPING_CHANGED: 'jumpingChanged',

  PAVONIS_RUN_TRIGGERED: 'pavonisRunTriggered',
  EPILOGUE_PREVIEW_TRIGGERED: 'epiloguePreviewTriggered',

  ACHIEVEMENT_UNLOCKED: 'achievementUnlocked',
  ACHIEVEMENTS_CHANGED: 'achievementsChanged',

  PREFERENCES_CHANGED: 'preferencesChanged',

  SAVE_FAILED: 'saveFailed',
  SAVES_SUSPENDED: 'savesSuspended',
  UNEXPECTED_ERROR: 'unexpectedError',
  LOAD_FAILED: 'loadFailed',
});
