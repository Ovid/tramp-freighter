/**
 * Narrative rules: narrative event timing, event conditions,
 * achievements and the endgame.
 */

export const ENDGAME_CONFIG = {
  VICTORY_CREDITS: 150000,
  TANAKA_SYSTEM: 4, // Barnard's Star
  TANAKA_UNLOCK_SYSTEMS_VISITED: 10,
  STAGE_1_REP: 10,
  STAGE_1_ENGINE: 80,
  STAGE_1_JUMPS: 3,
  STAGE_1_REWARD_CREDITS: 10000,
  STAGE_1_REWARD_REP: 15,
  STAGE_2_REP: 30,
  STAGE_2_EXOTIC_NEEDED: 5,
  STAGE_2_EXOTIC_DISTANCE: 15,
  STAGE_2_EXOTIC_CHANCE: 0.6,
  STAGE_2_EXOTIC_MISS_BONUS: 0.2, // Each miss adds this to the next scan: 60% → 80% → 100%
  STAGE_2_REWARD_CREDITS: 30000,
  STAGE_2_REWARD_REP: 15,
  STAGE_3_REP: 50,
  STAGE_3_HULL: 70,
  STAGE_3_ENGINE: 80,
  STAGE_3_REWARD_CREDITS: 20000,
  STAGE_3_REWARD_REP: 20,
  PERSONAL_REQUEST_STAGE: 4,
  STAGE_4_REP: 70,
  STAGE_4_REWARD_REP: 20,
  STAGE_4_DELIVERY_SYSTEM: 13,
  STAGE_5_REP: 90,
  STAGE_5_HULL: 80,
  STAGE_5_ENGINE: 90,
  VICTORY_STAGE: 6,
  DELTA_PAVONIS_ID: 115,
  BARNARDS_ENGINEER_RUMOR_SYSTEMS: 5,
  BEYOND_LANES_RUMOR_SYSTEMS: 3,
  INFO_BROKER_TANAKA_CHANCE: 0.3,
};

/**
 * Narrative Event System Configuration
 */
export const NARRATIVE_EVENT_CONFIG = {
  // Per-jump chance of the salvage narrative before ship effects
  JUMP_SALVAGE_BASE_CHANCE: 0.05,

  // Danger encounter priorities (higher = checked first)
  DANGER_PRIORITY_PIRATE: 100,
  DANGER_PRIORITY_INSPECTION: 80,
  DANGER_PRIORITY_MECHANICAL: 60,
  DANGER_PRIORITY_DISTRESS: 40,

  // Narrative event priority range
  // A Cole favor may get only two or three docks before its checkpoint, and
  // only one dock narrative shows per dock, so it must not tie with anything
  NARRATIVE_PRIORITY_COLE_FAVOR: 30,
  NARRATIVE_PRIORITY_CRITICAL: 25,
  NARRATIVE_PRIORITY_HIGH: 20,
  NARRATIVE_PRIORITY_DEFAULT: 10,
  NARRATIVE_PRIORITY_LOW: 5,

  RUMOR_MAX_HOPS: 3,

  // time_news_broadcast: snippets per broadcast before the signal drops out.
  NEWS_BROADCAST_LENGTH: 3,

  // dock_cheap_fuel: the mechanic tops the tank up to this much fuel at a
  // fraction of the local station price.
  CHEAP_FUEL_FILL_TO: 30,
  CHEAP_FUEL_PRICE_MULTIPLIER: 0.5,

  // dock_region_sol_sphere: a bribe to skip the paperwork. Enough to sting a
  // starting captain, too little to strand one; an unaffordable bribe takes
  // what the player has, as any cost does.
  REGION_EVENT_BRIBE: 150,
};

/**
 * Condition types for the event engine's enum+params system.
 * Each key maps to a condition evaluator function.
 */
// Const, so a switch on a condition's type narrows to its parameters
export const CONDITION_TYPES = /** @type {const} */ ({
  FIRST_VISIT: 'first_visit',
  FIRST_DOCK: 'first_dock',
  IN_REGION: 'in_region',
  DEBT_ABOVE: 'debt_above',
  DEBT_BELOW: 'debt_below',
  KARMA_ABOVE: 'karma_above',
  KARMA_BELOW: 'karma_below',
  FUEL_BELOW: 'fuel_below',
  HULL_BELOW: 'hull_below',
  DAYS_PAST: 'days_past',
  HAS_VISITED: 'has_visited',
  HAS_CARGO: 'has_cargo',
  FLAG_SET: 'flag_set',
  FLAG_NOT_SET: 'flag_not_set',
  HAS_PASSENGER: 'has_passenger',
  HAS_WEALTHY_PASSENGER: 'has_wealthy_passenger',
  HAS_FAMILY_PASSENGER: 'has_family_passenger',
  NPC_REP_ABOVE: 'npc_rep_above',
  SYSTEMS_VISITED_COUNT: 'systems_visited_count',
  HAS_UPGRADE: 'has_upgrade',
  QUEST_STAGE: 'quest_stage',
  DEBT_ZERO: 'debt_zero',
  CREDITS_ABOVE: 'credits_above',
  HULL_ABOVE: 'hull_above',
  ENGINE_ABOVE: 'engine_above',
  COLE_FAVOR_OFFERABLE: 'cole_favor_offerable',
});

/**
 * Achievements System Configuration
 *
 * Defines achievement tier thresholds, karma/faction labels, and toast timing.
 * All numeric thresholds are centralized here — never hard-code in other files.
 */
export const ACHIEVEMENTS_CONFIG = {
  THRESHOLDS: {
    // Exploration: systems visited (max reachable = 47 via wormholes + 1 Delta Pavonis quest)
    EXPLORATION_TIER_1: 5,
    EXPLORATION_TIER_2: 15,
    EXPLORATION_TIER_3: 30,
    EXPLORATION_TIER_4: 48,

    // Trading: credits earned lifetime
    TRADING_TIER_1: 50000,
    TRADING_TIER_2: 250000,
    TRADING_TIER_3: 1000000,
    TRADING_TIER_4: 5000000,

    // Social: count of NPCs at Trusted tier or above
    SOCIAL_TIER_1: 1,
    SOCIAL_TIER_2: 3,
    SOCIAL_TIER_3: 5,
    SOCIAL_TIER_4: 8,

    // Survival: jumps completed
    SURVIVAL_TIER_1: 10,
    SURVIVAL_TIER_2: 50,
    SURVIVAL_TIER_3: 150,
    SURVIVAL_TIER_4: 300,

    // Danger: total danger encounters resolved (sum of all dangerFlags)
    DANGER_TIER_1: 3,
    DANGER_TIER_2: 10,
    DANGER_TIER_3: 25,
    DANGER_TIER_4: 50,

    // Moral: karma thresholds (absolute value — works for both good and evil)
    MORAL_TIER_1: 15,
    MORAL_TIER_2: 35,
    MORAL_TIER_3: 60,
    MORAL_TIER_4: 85,
  },

  // Karma label ids, each an achievements.karma.* message (evaluated top-to-bottom, first match wins)
  KARMA_LABELS: [
    { min: 75, label: 'saint' },
    { min: 50, label: 'virtuous' },
    { min: 25, label: 'decent' },
    { min: -24, label: 'neutral' },
    { min: -49, label: 'shady' },
    { min: -74, label: 'ruthless' },
    { min: -100, label: 'villain' },
  ],

  // Faction standing label ids, each an achievements.factionStanding.*
  // message (evaluated top-to-bottom, first match wins)
  FACTION_LABELS: [
    { min: 75, label: 'allied' },
    { min: 50, label: 'respected' },
    { min: 25, label: 'favorable' },
    { min: -24, label: 'neutral' },
    { min: -49, label: 'suspicious' },
    { min: -74, label: 'hostile' },
    { min: -100, label: 'enemy' },
  ],
};
