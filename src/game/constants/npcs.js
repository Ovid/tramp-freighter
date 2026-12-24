/**
 * @fileoverview NPC rules: reputation bounds and tiers, personalities,
 * starting reputation, NPC benefits, and Cole's debt.
 */

export const COLE_DEBT_CONFIG = {
  // _LOW to _CRITICAL are the heat tiers, which the HEAT_TIER_*_MAX values bound
  INTEREST_RATE: 0.03, // A new finance record's rate, which also prices jobs
  INTEREST_RATE_LOW: 0.03,
  INTEREST_RATE_MEDIUM: 0.04,
  INTEREST_RATE_HIGH: 0.05,
  INTEREST_RATE_CRITICAL: 0.05,
  INTEREST_PERIOD_DAYS: 30,

  // Share of the player's earnings withheld
  LIEN_RATE_LOW: 0.05,
  LIEN_RATE_MEDIUM: 0.1,
  LIEN_RATE_HIGH: 0.15,
  LIEN_RATE_CRITICAL: 0.2,

  HEAT_MIN: 0,
  HEAT_MAX: 100,
  HEAT_TIER_LOW_MAX: 20,
  HEAT_TIER_MEDIUM_MAX: 45,
  HEAT_TIER_HIGH_MAX: 70,

  // A loan adds the base, plus PER_STEP for each full STEP credits
  HEAT_BORROW_BASE: 8,
  HEAT_BORROW_STEP: 5000,
  HEAT_BORROW_PER_STEP: 2,
  HEAT_MISSED_CHECKPOINT: 10,
  HEAT_CREDITS_PER_POINT: 2500, // Rounded down per payment, so a small one cools none
  HEAT_NATURAL_DECAY: -1, // Per interest period with no borrowing
  HEAT_DECLINE_FAVOR: 5,
  HEAT_FAIL_MANDATORY: 15,

  // Days
  CHECKPOINT_INTERVAL_LOW: 30,
  CHECKPOINT_INTERVAL_MEDIUM: 21,
  CHECKPOINT_INTERVAL_HIGH: 14,
  CHECKPOINT_INTERVAL_CRITICAL: 7,

  MIN_DRAW: 1000,
  // One loan can be up to NET_WORTH_DRAW_PERCENT, a share of net worth from 0
  // to 1, or DEFAULT_DRAW credits if that is more
  DEFAULT_DRAW: 2000,
  NET_WORTH_DRAW_PERCENT: 0.08,
  DRAW_TIERS: [1000, 2500, 5000],
  // A loan leaves at most this long until the next checkpoint
  BORROW_CHECKPOINT_ACCELERATION_DAYS: 7,

  PAYMENT_TIERS: [1000, 5000, 10000],

  // REP_* are changes to Cole's reputation with the player
  COLE_NPC_ID: 'cole_sol',
  REP_PER_CREDIT_DIVISOR: 5000, // Credits repaid, in total, per point gained
  REP_MISSED_CHECKPOINT: -3,
  REP_FAVOR_FAIL: -5,
  REP_DECLINE_FAVOR: -2,
  REP_DEBT_CLEARED_BONUS: 15,

  STARTING_LIEN_RATE: 0.05, // Job pay is raised to cover this lien
  STARTING_HEAT: 0,
  STARTING_CHECKPOINT_DAY: 30,

  EARLY_REPAYMENT_FEE_RATE: 0.1,
  EARLY_REPAYMENT_WINDOW_DAYS: 20, // From the latest loan
};

export const REPUTATION_BOUNDS = {
  MIN: -100,
  MAX: 100,
  HOSTILE_MAX: -50,
  COLD_MIN: -49,
  COLD_MAX: -10,
  NEUTRAL_MIN: -9,
  // Steps within the neutral tier, for Tanaka's lines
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
 * Trait levels that several NPCs share, each from 0 to 1. Trust scales how fast
 * an NPC's reputation rises; nothing reads the other traits.
 */
export const NPC_PERSONALITY_VALUES = {
  TRUST_VERY_LOW: 0.1,
  TRUST_LOW: 0.3,
  TRUST_HIGH: 0.7,

  GREED_NONE: 0.0,
  GREED_LOW: 0.2,
  GREED_VERY_HIGH: 0.9,

  LOYALTY_LOW: 0.3,
  LOYALTY_HIGH: 0.8,
  LOYALTY_VERY_HIGH: 0.9,

  MORALITY_LOW: 0.2,
  MORALITY_MODERATE: 0.6,
  MORALITY_VERY_HIGH: 0.9,
};

export const NPC_INITIAL_REPUTATION = {
  COLD: -20,
  NEUTRAL: 0,
  WARM: 10,
};

export const NPC_BENEFITS_CONFIG = {
  // Per NPC
  TIP_COOLDOWN_DAYS: 7,
  FAVOR_COOLDOWN_DAYS: 30,

  EMERGENCY_LOAN_AMOUNT: 5000,
  LOAN_REPAYMENT_DEADLINE: 30, // Days
  LOAN_REMINDER_DAYS: 5, // Days left when the reminder turns urgent
  // A default drops the NPC one tier. Hostile has none lower, so there it
  // costs the product of these two in reputation.
  LOAN_DEFAULT_TIER_PENALTY: 1,
  LOAN_DEFAULT_HOSTILE_MULTIPLIER: 20,
  LOAN_ACCEPTANCE_REP_BONUS: 5,

  CARGO_STORAGE_LIMIT: 10, // Units per NPC

  // Share taken off the price of the NPC's discountService
  TIER_DISCOUNTS: {
    hostile: 0,
    cold: 0,
    neutral: 0,
    warm: 0.05,
    friendly: 0.1,
    trusted: 0.15,
    family: 0.2,
  },

  // Hull percentage
  FREE_REPAIR_LIMITS: {
    trusted: 10,
    family: 25,
  },
};

// Free medicine on arrival at Ross 154. A tier lists its larger gifts and
// their chances, any other roll giving 1 unit; an unlisted tier gets none.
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
