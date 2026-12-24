/**
 * @fileoverview Event names for the Bridge Pattern event system. Used by
 * EventSystemManager, all managers with emit() calls, and React hooks
 * (useGameEvent).
 *
 * Keys are UPPER_SNAKE_CASE, values are the camelCase strings
 * that flow through the event system.
 */

export const EVENT_NAMES = Object.freeze({
  // Player resources
  CREDITS_CHANGED: 'creditsChanged',
  DEBT_CHANGED: 'debtChanged',
  DEBT_CLEARED: 'debtCleared',
  FINANCE_CHANGED: 'financeChanged',

  // Ship systems
  FUEL_CHANGED: 'fuelChanged',
  SHIP_CONDITION_CHANGED: 'shipConditionChanged',
  SHIP_NAME_CHANGED: 'shipNameChanged',
  CONDITION_WARNING: 'conditionWarning',

  // Cargo & inventory
  CARGO_CHANGED: 'cargoChanged',
  CARGO_CAPACITY_CHANGED: 'cargoCapacityChanged',
  FUEL_CAPACITY_CHANGED: 'fuelCapacityChanged',
  HIDDEN_CARGO_CHANGED: 'hiddenCargoChanged',

  // Navigation & location
  LOCATION_CHANGED: 'locationChanged',
  DOCKED: 'docked',
  UNDOCKED: 'undocked',
  DOCKED_CHANGED: 'dockedChanged',
  JUMP_COMPLETED: 'jumpCompleted',

  // Time & events
  TIME_CHANGED: 'timeChanged',
  ACTIVE_EVENTS_CHANGED: 'activeEventsChanged',

  // Economy & trading
  PRICE_KNOWLEDGE_CHANGED: 'priceKnowledgeChanged',
  GOOD_BOUGHT: 'goodBought',
  GOOD_SOLD: 'goodSold',

  // Upgrades & quirks
  UPGRADES_CHANGED: 'upgradesChanged',
  QUIRKS_CHANGED: 'quirksChanged',

  // Dialogue & NPCs
  DIALOGUE_CHANGED: 'dialogueChanged',
  NPCS_CHANGED: 'npcsChanged',

  // Factions & karma
  FACTION_REP_CHANGED: 'factionRepChanged',
  KARMA_CHANGED: 'karmaChanged',

  // Missions & quests
  MISSIONS_CHANGED: 'missionsChanged',
  PASSENGER_SATISFACTION_CHANGED: 'passengerSatisfactionChanged',
  QUEST_CHANGED: 'questChanged',
  EXOTIC_MATTER_COLLECTED: 'exoticMatterCollected',
  EXOTIC_MATTER_ALREADY_SAMPLED: 'exoticMatterAlreadySampled',
  EXOTIC_MATTER_NOT_FOUND: 'exoticMatterNotFound',

  // Encounters & narrative
  ENCOUNTER_TRIGGERED: 'encounterTriggered',
  ENCOUNTER_CHANGED: 'encounterChanged',
  NARRATIVE_EVENT_TRIGGERED: 'narrativeEventTriggered',

  // Animation coordination
  JUMP_ANIMATION_NEAR_END: 'jumpAnimationNearEnd',
  // Whether a jump is in progress; not saved, so not a state event
  JUMPING_CHANGED: 'jumpingChanged',

  // Special
  PAVONIS_RUN_TRIGGERED: 'pavonisRunTriggered',
  EPILOGUE_PREVIEW_TRIGGERED: 'epiloguePreviewTriggered',

  // Achievements
  ACHIEVEMENT_UNLOCKED: 'achievementUnlocked',
  ACHIEVEMENTS_CHANGED: 'achievementsChanged',

  // Preferences
  PREFERENCES_CHANGED: 'preferencesChanged',

  // Errors
  SAVE_FAILED: 'saveFailed',
  SAVES_SUSPENDED: 'savesSuspended',
  UNEXPECTED_ERROR: 'unexpectedError',
  LOAD_FAILED: 'loadFailed',
});
