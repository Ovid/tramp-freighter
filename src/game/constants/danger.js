/**
 * @fileoverview Danger rules: encounter odds, threat levels, combat,
 * negotiation, inspection, failures, distress calls, karma, and factions.
 */

/** The choices each pirate phase accepts; anything else is refused */
export const PIRATE_PHASE_CHOICES = Object.freeze({
  initial: Object.freeze(['fight', 'negotiate', 'surrender', 'flee']),
  combat: Object.freeze([
    'evasive',
    'return_fire',
    'dump_cargo',
    'distress_call',
    'flee',
  ]),
  negotiation: Object.freeze([
    'counter_proposal',
    'medicine_claim',
    'accept_demand',
    'flee',
  ]),
});

export const DANGER_CONFIG = {
  // Minimum encounter probability for each warning-dialog risk label
  RISK_LEVEL_THRESHOLDS: { HIGH: 0.3, MODERATE: 0.15, LOW: 0.05 },
  ZONES: {
    safe: {
      pirateChance: 0.05,
      inspectionChance: 0.1,
      systems: [0, 1, 4], // Sol, Alpha Centauri, Barnard's Star
    },
    contested: {
      pirateChance: 0.2,
      inspectionChance: 0.15,
      // Unlisted systems within the dangerous threshold are contested anyway;
      // listing these keeps them contested if that threshold ever moves
      systems: [7, 13], // Sirius, Epsilon Eridani
    },
    dangerous: {
      pirateChance: 0.35,
      inspectionChance: 0.05,
      distanceThreshold: 15, // Light years from Sol; a system beyond it is dangerous
    },
  },

  // Thresholds are credits. The high multiplier replaces the low one; they
  // don't stack.
  CARGO_VALUE_MODIFIERS: {
    LOW_VALUE_THRESHOLD: 15000,
    LOW_VALUE_MULTIPLIER: 1.2,
    HIGH_VALUE_THRESHOLD: 20000,
    HIGH_VALUE_MULTIPLIER: 1.5,
  },

  ILLEGAL_CARGO_PIRATE_MULTIPLIER: 1.3,

  ENGINE_CONDITION_MODIFIER: {
    POOR_CONDITION_THRESHOLD: 50, // Engine percentage; the multiplier applies below it
    POOR_CONDITION_MULTIPLIER: 1.1,
  },

  // On top of the zone's inspectionChance
  CORE_SYSTEMS_INSPECTION_MULTIPLIER: 2.0,

  // The inspection chance grows by this share of itself for each different
  // restricted good aboard, however many stacks it fills
  RESTRICTED_GOODS_INSPECTION_INCREASE: 0.1,

  // Each chance is multiplied by 1 + (reputation / 100) * scale
  FACTION_REPUTATION_SCALES: {
    // Pirates recognize one of their own
    OUTLAW_PIRATE_REDUCTION_SCALE: -0.3,
    // Customs trust a captain in good standing
    AUTHORITY_INSPECTION_REDUCTION_SCALE: -0.4,
    // Patrols look out for a captain in good standing
    AUTHORITY_PIRATE_REDUCTION_SCALE: -0.2,
  },
};

export const THREAT_LEVEL_CONFIG = {
  // The same numbers, not copies: a hold that draws more pirates draws a
  // Strong crew, and one that draws the most a Dangerous one
  CARGO_VALUE_DANGEROUS:
    DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD,
  CARGO_VALUE_STRONG: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
  // A hold worth less draws a Weak crew, unless the hull is below HULL_CRITICAL
  CARGO_VALUE_WEAK: 4000,
  HULL_CRITICAL: 30,
};

/**
 * Threat tier a pirate encounter moves to when negotiation escalates to
 * combat. An encounter with no tier is treated as THREAT_ESCALATION_DEFAULT.
 */
export const THREAT_ESCALATION = Object.freeze({
  weak: 'moderate',
  moderate: 'strong',
  strong: 'dangerous',
  dangerous: 'dangerous',
});

export const THREAT_ESCALATION_DEFAULT = 'moderate';

/**
 * How much stronger than a moderate crew each tier fights: subtracted from
 * every combat option's chance.
 */
export const THREAT_STRENGTH = Object.freeze({
  weak: -0.1,
  moderate: 0,
  strong: 0.1,
  dangerous: 0.2,
});

export const INSPECTION_SEVERITY_CONFIG = {
  AUTHORITY_REP_THOROUGH: -25,
};

export const COMBAT_CONFIG = {
  EVASIVE: {
    BASE_CHANCE: 0.7,
    SUCCESS_FUEL_COST: 15,
    SUCCESS_ENGINE_COST: 5,
    FAILURE_HULL_DAMAGE: 20,
  },

  RETURN_FIRE: {
    BASE_CHANCE: 0.45,
    SUCCESS_HULL_DAMAGE: 10, // To the player's own ship
    SUCCESS_OUTLAW_REP: 5,
    FAILURE_HULL_DAMAGE: 30,
    FAILURE_CREDITS_LOSS: 5000,
  },

  // Always escapes, so it has no BASE_CHANCE
  DUMP_CARGO: {
    CARGO_LOSS_PERCENT: 50,
    FUEL_COST: 10,
  },

  DISTRESS_CALL: {
    BASE_CHANCE: 0.3,
    SUCCESS_REP_GAIN: 5, // Authority standing
    FAILURE_HULL_DAMAGE: 25,
  },

  // Not SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.THRESHOLD, which is for fuel
  // and time
  ENGINE_PENALTY_THRESHOLD: 50,
  ENGINE_PENALTY_VALUE: -0.1, // Added to the chance of outrunning pirates or customs
  // A karma modifier no larger than this is applied but not listed in the odds
  // breakdown
  MIN_DISPLAYED_MODIFIER: 0.001,
};

export const NEGOTIATION_CONFIG = {
  COUNTER_PROPOSAL: {
    BASE_CHANCE: 0.6,
    SUCCESS_CARGO_PERCENT: 10, // Share of the cargo paid
  },

  MEDICINE_CLAIM: {
    SYMPATHY_CHANCE: 0.4,
    // Nothing reads this
    LIE_STRENGTH_INCREASE: 0.2,
  },
};

export const INSPECTION_CONFIG = {
  // Minimum security level for each name shown in the inspection panel
  SECURITY_LEVEL_THRESHOLDS: {
    MAXIMUM: 2.0,
    HIGH: 1.5,
    STANDARD: 1.0,
    MINIMAL: 0.5,
  },
  COOPERATE: {
    RESTRICTED_FINE: 10000,
    HIDDEN_FINE: 20000,
    AUTHORITY_REP_GAIN: 5,
  },

  BRIBE: {
    COST: 5000,
    BASE_CHANCE: 0.6,
    FAILURE_ADDITIONAL_FINE: 15000,
    AUTHORITY_REP_PENALTY: -10,
  },

  FLEE: {
    BASE_CHANCE: 0.6,
    FAILURE_FINE: 15000, // On top of the fines of the inspection that follows
    AUTHORITY_REP_PENALTY: -15,
    FUEL_COST: 5,
    HULL_COST: 5,
  },

  HIDDEN_CARGO_DISCOVERY_CHANCE: 0.1,

  // Applied to HIDDEN_CARGO_DISCOVERY_CHANCE. A core system takes `core`, not
  // its zone's.
  SECURITY_LEVEL_MULTIPLIERS: {
    core: 2.0,
    safe: 1.5,
    contested: 1.0,
    dangerous: 0.5,
  },

  REPUTATION_PENALTIES: {
    RESTRICTED_GOODS: -10,
    HIDDEN_CARGO: -20,
    SMUGGLING_OUTLAW_BONUS: 5,
  },
};

// Each jump makes one roll and checks it against the failures in this order,
// skipping a system at or above its CONDITION_THRESHOLD. One that isn't skipped
// therefore hides any later failure with an equal or lower CHANCE.
export const FAILURE_CONFIG = {
  DAMAGE_AMOUNTS: {
    TOTAL_CARGO_LOSS_PERCENT: 100, // A hull breach or a failed Return Fire empties the hold
  },

  HULL_BREACH: {
    CONDITION_THRESHOLD: 50,
    CHANCE: 0.1,
    HULL_DAMAGE: 5,
  },

  ENGINE_FAILURE: {
    CONDITION_THRESHOLD: 30,
    CHANCE: 0.15,
    // An ENGINE_COST is condition lost, whether or not the attempt works
    EMERGENCY_RESTART: {
      CHANCE: 0.5,
      ENGINE_COST: 10,
    },
    CALL_FOR_HELP: {
      CREDITS_COST: 10000,
      DAYS_DELAY: 2,
    },
    JURY_RIG: {
      CHANCE: 0.75,
      ENGINE_COST: 5,
    },
  },

  LIFE_SUPPORT: {
    CONDITION_THRESHOLD: 30,
    CHANCE: 0.05,
    EMERGENCY_COST: 5, // Life support condition lost
  },
};

export const DISTRESS_CONFIG = {
  CHANCE: 0.1, // Per jump

  SEVERITY_COLORS: {
    routine: 'var(--color-success)',
    moderate: '#ffaa00',
    urgent: '#ff6b6b',
    critical: '#ff0000',
    unknown: '#ffffff',
  },

  RESPOND: {
    DAYS_COST: 2,
    FUEL_COST: 15,
    LIFE_SUPPORT_COST: 5,
    CREDITS_REWARD: 1500,
    REP_REWARD: 10, // Civilian standing
    KARMA_REWARD: 1,
  },

  IGNORE: {
    KARMA_PENALTY: -1,
  },

  LOOT: {
    DAYS_COST: 1,
    KARMA_PENALTY: -3,
    REP_PENALTY: -15, // Civilian standing
    OUTLAW_REP_GAIN: 5,
    SALVAGE_PARTS_QTY: 2,
  },
};

export const KARMA_CONFIG = {
  MIN: -100,
  MAX: 100,
  INITIAL: 0,

  // Added to the luckyNegate chance per point of karma; the sum stays within
  // 0 to 1
  LUCKY_SHIP_KARMA_SCALE: 0.001,

  // Added per point of karma to the odds of combat and negotiation choices
  SUCCESS_RATE_SCALE: 0.0005,

  // For dialogue conditions (faction-karma-conditions.js)
  THRESHOLDS: {
    VERY_GOOD: 50,
    GOOD: 25,
    BAD: -25,
    VERY_BAD: -50,
  },
};

export const FACTION_CONFIG = {
  MIN: -100,
  MAX: 100,
  INITIAL: 0,

  FACTIONS: /** @type {import('@game/state/game-state').Faction[]} */ ([
    'authorities',
    'traders',
    'outlaws',
    'civilians',
  ]),

  // For dialogue conditions (faction-karma-conditions.js)
  REPUTATION_THRESHOLDS: {
    VERY_HIGH: 75,
    HIGH: 50,
    MODERATE: 25,
    LOW: -25,
    VERY_LOW: -50,
    EXTREME_LOW: -75,
  },
};

/**
 * When their share of a ship's trade cargo comes to less than one unit,
 * pirates demand flat credits instead. If the player can't pay, they may
 * kidnap a passenger, with the chance KIDNAP_WEIGHTS gives the passenger's
 * type, or else damage the ship.
 */
export const PIRATE_CREDIT_DEMAND_CONFIG = {
  MIN_CREDIT_DEMAND: 1500,
  MAX_CREDIT_DEMAND: 2500,
  CARGO_DEMAND_PERCENT: 20,
  COUNTER_PROPOSAL_DISCOUNT: 0.5, // Share of MIN_CREDIT_DEMAND paid after a won counter-proposal

  KIDNAP_WEIGHTS: {
    wealthy: 0.8,
    business: 0.6,
    scientist: 0.5,
    family: 0.3,
    refugee: 0.15,
  },

  NO_PAYMENT_SHIP_DAMAGE: {
    MIN_PERCENT: 15,
    MAX_PERCENT: 25,
  },

  KIDNAP_FACTION_PENALTY: { civilians: -8 },
  KIDNAP_KARMA_PENALTY: -2,
};
