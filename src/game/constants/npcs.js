/**
 * @fileoverview NPC rules: reputation bounds and tiers, personalities,
 * starting reputation, NPC benefits and Cole's debt.
 */

/**
 * Cole debt system configuration
 * All numeric values for the loan shark mechanics
 */
export const COLE_DEBT_CONFIG = {
  // Interest rates by heat tier
  INTEREST_RATE: 0.03, // The rate a new finance record starts with
  INTEREST_RATE_LOW: 0.03, // 0-20 heat: 3% (grace period)
  INTEREST_RATE_MEDIUM: 0.04, // 21-45 heat: 4%
  INTEREST_RATE_HIGH: 0.05, // 46-70 heat: 5%
  INTEREST_RATE_CRITICAL: 0.05, // 71-100 heat: 5% (cap)
  INTEREST_PERIOD_DAYS: 30, // Days between interest applications

  // Lien rates by heat tier
  LIEN_RATE_LOW: 0.05, // 0-20 heat: 5% withholding
  LIEN_RATE_MEDIUM: 0.1, // 21-45 heat: 10%
  LIEN_RATE_HIGH: 0.15, // 46-70 heat: 15%
  LIEN_RATE_CRITICAL: 0.2, // 71-100 heat: 20% (cap)

  // Heat thresholds
  HEAT_MIN: 0,
  HEAT_MAX: 100,
  HEAT_TIER_LOW_MAX: 20,
  HEAT_TIER_MEDIUM_MAX: 45,
  HEAT_TIER_HIGH_MAX: 70,

  // Heat changes
  HEAT_BORROW_BASE: 8,
  HEAT_BORROW_STEP: 5000,
  HEAT_BORROW_PER_STEP: 2,
  HEAT_MISSED_CHECKPOINT: 10,
  HEAT_CREDITS_PER_POINT: 2500, // Each ₡2,500 repaid cools 1 heat; tiny payments cool none
  HEAT_NATURAL_DECAY: -1,
  HEAT_DECLINE_FAVOR: 5,
  HEAT_FAIL_MANDATORY: 15,

  // Checkpoint intervals (days) by heat tier
  CHECKPOINT_INTERVAL_LOW: 30,
  CHECKPOINT_INTERVAL_MEDIUM: 21,
  CHECKPOINT_INTERVAL_HIGH: 14,
  CHECKPOINT_INTERVAL_CRITICAL: 7,

  // Borrowing
  MIN_DRAW: 1000,
  DEFAULT_DRAW: 2000,
  NET_WORTH_DRAW_PERCENT: 0.08,
  DRAW_TIERS: [1000, 2500, 5000],
  BORROW_CHECKPOINT_ACCELERATION_DAYS: 7,

  // Payment UI
  PAYMENT_TIERS: [1000, 5000, 10000],

  // Cole NPC reputation from debt interactions
  COLE_NPC_ID: 'cole_sol',
  REP_PER_CREDIT_DIVISOR: 5000,
  REP_MISSED_CHECKPOINT: -3,
  REP_FAVOR_FAIL: -5,
  REP_DECLINE_FAVOR: -2,
  REP_DEBT_CLEARED_BONUS: 15,

  // Starting values
  STARTING_LIEN_RATE: 0.05,
  STARTING_HEAT: 0,
  STARTING_CHECKPOINT_DAY: 30,

  EARLY_REPAYMENT_FEE_RATE: 0.1,
  EARLY_REPAYMENT_WINDOW_DAYS: 20,
};

/**
 * NPC Reputation System Configuration
 *
 * Reputation tiers classify the relationship between player and NPCs.
 * Each tier has a name and numeric range (-100 to 100).
 */

// Reputation boundary constants
export const REPUTATION_BOUNDS = {
  MIN: -100,
  MAX: 100,
  HOSTILE_MAX: -50,
  COLD_MIN: -49,
  COLD_MAX: -10,
  NEUTRAL_MIN: -9,
  NEUTRAL_MID: 4,
  NEUTRAL_HIGH: 7,
  NEUTRAL_MAX: 9,
  WARM_MIN: 10,
  WARM_MAX: 29,
  FRIENDLY_MIN: 30,
  FRIENDLY_MAX: 59,
  TRUSTED_MIN: 60,
  TRUSTED_MAX: 89,
  FAMILY_MIN: 90,
};

export const REPUTATION_TIERS = {
  hostile: {
    min: REPUTATION_BOUNDS.MIN,
    max: REPUTATION_BOUNDS.HOSTILE_MAX,
    id: 'hostile',
  },
  cold: {
    min: REPUTATION_BOUNDS.COLD_MIN,
    max: REPUTATION_BOUNDS.COLD_MAX,
    id: 'cold',
  },
  neutral: {
    min: REPUTATION_BOUNDS.NEUTRAL_MIN,
    max: REPUTATION_BOUNDS.NEUTRAL_MAX,
    id: 'neutral',
  },
  warm: {
    min: REPUTATION_BOUNDS.WARM_MIN,
    max: REPUTATION_BOUNDS.WARM_MAX,
    id: 'warm',
  },
  friendly: {
    min: REPUTATION_BOUNDS.FRIENDLY_MIN,
    max: REPUTATION_BOUNDS.FRIENDLY_MAX,
    id: 'friendly',
  },
  trusted: {
    min: REPUTATION_BOUNDS.TRUSTED_MIN,
    max: REPUTATION_BOUNDS.TRUSTED_MAX,
    id: 'trusted',
  },
  family: {
    min: REPUTATION_BOUNDS.FAMILY_MIN,
    max: REPUTATION_BOUNDS.MAX,
    id: 'family',
  },
};

/**
 * NPC Data Validation Configuration
 *
 * Required fields and properties for NPC definitions to ensure data integrity.
 */
export const NPC_VALIDATION = {
  REQUIRED_FIELDS: [
    'id',
    'system',
    'personality',
    'speechStyle',
    'initialRep',
    'discountService',
  ],
  REQUIRED_PERSONALITY_TRAITS: ['trust', 'greed', 'loyalty', 'morality'],
  REQUIRED_SPEECH_PROPERTIES: ['greeting', 'vocabulary', 'quirk'],
};

/**
 * NPC Personality Trait Values
 *
 * Standardized personality trait values for NPCs to ensure consistency
 * and prevent magic numbers in NPC definitions.
 */
export const NPC_PERSONALITY_VALUES = {
  // Trust levels (how easily they trust others)
  TRUST_VERY_LOW: 0.1, // Marcus Cole - trusts no one
  TRUST_LOW: 0.3, // Wei Chen - cautious after being burned
  TRUST_HIGH: 0.7, // Father Okonkwo - trusts by default

  // Greed levels (motivation by material gain)
  GREED_NONE: 0.0, // Father Okonkwo - not motivated by material gain
  GREED_LOW: 0.2, // Wei Chen - not motivated by money
  GREED_VERY_HIGH: 0.9, // Marcus Cole - highly motivated by profit

  // Loyalty levels (commitment to relationships/causes)
  LOYALTY_LOW: 0.3, // Marcus Cole - loyalty is transactional
  LOYALTY_HIGH: 0.8, // Wei Chen - deeply loyal once trust is earned
  LOYALTY_VERY_HIGH: 0.9, // Father Okonkwo - deeply committed

  // Morality levels (ethical standards)
  MORALITY_LOW: 0.2, // Marcus Cole - flexible ethics when profit involved
  MORALITY_MODERATE: 0.6, // Wei Chen - generally ethical but pragmatic
  MORALITY_VERY_HIGH: 0.9, // Father Okonkwo - strong moral compass
};

/**
 * NPC Initial Reputation Values
 *
 * Starting reputation values for NPCs to establish initial relationships.
 */
export const NPC_INITIAL_REPUTATION = {
  COLD: -20, // Marcus Cole - starts cold due to player debt
  NEUTRAL: 0, // Wei Chen - neutral starting relationship
  WARM: 10, // Father Okonkwo - starts warm and welcoming
};

/**
 * NPC Benefits System Configuration
 *
 * Configuration for tier-based benefits including trading tips, special favors,
 * service discounts, and free repairs. These benefits reward players for building
 * relationships with NPCs across the sector.
 */
export const NPC_BENEFITS_CONFIG = {
  // Cooldown periods for NPC benefits
  TIP_COOLDOWN_DAYS: 7, // Days between tips from same NPC
  FAVOR_COOLDOWN_DAYS: 30, // Days between favors from same NPC

  // Emergency loan configuration
  EMERGENCY_LOAN_AMOUNT: 5000, // Credits for emergency loan
  LOAN_REPAYMENT_DEADLINE: 30, // Days to repay loan
  LOAN_REMINDER_DAYS: 5, // Days remaining to trigger urgent loan reminder
  LOAN_DEFAULT_TIER_PENALTY: 1, // Tiers lost on loan default
  LOAN_DEFAULT_HOSTILE_MULTIPLIER: 20, // Extra penalty multiplier when already at Hostile tier
  LOAN_ACCEPTANCE_REP_BONUS: 5, // Rep gained for accepting loan

  // Cargo storage configuration
  CARGO_STORAGE_LIMIT: 10, // Max cargo units stored per NPC

  // Tier discount percentages (applied to service costs)
  TIER_DISCOUNTS: {
    hostile: 0, // No discount
    cold: 0, // No discount
    neutral: 0, // No discount
    warm: 0.05, // 5% discount
    friendly: 0.1, // 10% discount
    trusted: 0.15, // 15% discount
    family: 0.2, // 20% discount
  },

  // Free repair limits (hull percentage that can be repaired for free)
  FREE_REPAIR_LIMITS: {
    trusted: 10, // Up to 10% hull damage
    family: 25, // Up to 25% hull damage
  },
};

// Free medicine on arrival at Ross 154. Below Friendly there is no entry,
// and so no gift. Each tier lists its larger gifts and their chances; any
// other roll gives 1 unit.
export const OKONKWO_GIFT_CONFIG = {
  EXTRA_ODDS: {
    friendly: [],
    trusted: [{ qty: 2, chance: 0.25 }],
    family: [
      { qty: 3, chance: 0.25 },
      { qty: 2, chance: 0.25 },
    ],
  },
  // Message keys: the lines are spoken in the player's language
  /** @type {Record<'GAVE' | 'GAVE_EXTRA' | 'NO_ROOM', import('@i18n/index.js').MessageKey[]>} */
  LINES: {
    GAVE: [
      'game.config.okonkwo.gave.0',
      'game.config.okonkwo.gave.1',
      'game.config.okonkwo.gave.2',
    ],
    GAVE_EXTRA: [
      'game.config.okonkwo.gaveExtra.0',
      'game.config.okonkwo.gaveExtra.1',
    ],
    NO_ROOM: ['game.config.okonkwo.noRoom.0', 'game.config.okonkwo.noRoom.1'],
  },
};
