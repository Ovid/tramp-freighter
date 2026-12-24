/**
 * @fileoverview Danger rules: encounter odds, threat levels, combat,
 * negotiation, inspection, failures, distress calls, karma and factions.
 */

/**
 * Danger System Configuration
 *
 * Configuration for the danger system including zone classifications,
 * encounter probabilities, and faction/karma modifiers.
 *
 * Danger zones classify star systems based on pirate activity and law enforcement:
 * - Safe: Core systems with strong law enforcement presence
 * - Contested: Systems with mixed control and moderate risk
 * - Dangerous: Frontier systems with high pirate activity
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
      pirateChance: 0.05, // 5% base pirate encounter rate in safe systems
      inspectionChance: 0.1, // 10% base inspection rate in safe systems
      systems: [0, 1, 4], // Sol, Alpha Centauri, Barnard's Star
    },
    contested: {
      pirateChance: 0.2, // 20% base pirate encounter rate in contested systems
      inspectionChance: 0.15, // 15% base inspection rate in contested systems
      // Unlisted systems within the dangerous threshold are contested anyway;
      // listing these keeps them contested if that threshold ever moves
      systems: [7, 13], // Sirius, Epsilon Eridani
    },
    dangerous: {
      pirateChance: 0.35, // 35% base pirate encounter rate in dangerous systems
      inspectionChance: 0.05, // 5% base inspection rate in dangerous systems
      distanceThreshold: 15, // Light years from Sol - systems beyond this are dangerous
    },
  },

  // Cargo value modifiers for pirate encounter probability
  CARGO_VALUE_MODIFIERS: {
    LOW_VALUE_THRESHOLD: 15000, // Credits threshold for low-value cargo modifier (30+ units of expensive goods)
    LOW_VALUE_MULTIPLIER: 1.2, // 1.2x pirate chance when cargo value >= 15,000 credits
    HIGH_VALUE_THRESHOLD: 20000, // Credits threshold for high-value cargo modifier (40+ units of expensive goods)
    HIGH_VALUE_MULTIPLIER: 1.5, // 1.5x pirate chance when cargo value >= 20,000 credits (replaces the 1.2x, doesn't stack)
  },

  // Illegal mission cargo modifier for pirate encounter probability
  ILLEGAL_CARGO_PIRATE_MULTIPLIER: 1.3,

  // Engine condition modifier for pirate encounter probability
  ENGINE_CONDITION_MODIFIER: {
    POOR_CONDITION_THRESHOLD: 50, // Engine percentage below which modifier applies
    POOR_CONDITION_MULTIPLIER: 1.1, // 1.1x pirate chance when engine < 50%
  },

  // Core systems inspection multiplier
  CORE_SYSTEMS_INSPECTION_MULTIPLIER: 2.0, // 2x inspection rate in core systems (Sol, Alpha Centauri)

  // Restricted goods inspection modifier
  RESTRICTED_GOODS_INSPECTION_INCREASE: 0.1, // +10% inspection chance per restricted good in cargo

  // Faction reputation modifiers for encounter probabilities
  // Formula: modifier = 1 + (reputation / 100) * SCALE
  // At +100 rep: modifier = 1 + SCALE, At -100 rep: modifier = 1 - SCALE
  FACTION_REPUTATION_SCALES: {
    // High outlaw reputation reduces pirate encounters (they recognize you as one of them)
    OUTLAW_PIRATE_REDUCTION_SCALE: -0.3, // +100 outlaw = 0.7x pirate chance, -100 = 1.3x
    // High authority reputation reduces inspection chance (they trust you)
    AUTHORITY_INSPECTION_REDUCTION_SCALE: -0.4, // +100 authority = 0.6x inspection, -100 = 1.4x
    // High authority reputation reduces pirate encounters (patrols look out for you)
    AUTHORITY_PIRATE_REDUCTION_SCALE: -0.2, // +100 authority = 0.8x pirate chance, -100 = 1.2x
  },
};

/**
 * Thresholds for determineThreatLevel() — pirate encounter threat classification.
 */
export const THREAT_LEVEL_CONFIG = {
  // The same numbers, not copies: a hold that draws more pirates draws a
  // Strong crew, and one that draws the most a Dangerous one
  CARGO_VALUE_DANGEROUS:
    DANGER_CONFIG.CARGO_VALUE_MODIFIERS.HIGH_VALUE_THRESHOLD,
  CARGO_VALUE_STRONG: DANGER_CONFIG.CARGO_VALUE_MODIFIERS.LOW_VALUE_THRESHOLD,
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

/**
 * Thresholds for determineInspectionSeverity() — customs inspection classification.
 */
export const INSPECTION_SEVERITY_CONFIG = {
  AUTHORITY_REP_THOROUGH: -25,
};

/**
 * Combat Resolution Configuration
 *
 * Configuration for combat choices, success rates, and outcomes.
 * All modifier values are centralized here for consistency and tuning.
 */
export const COMBAT_CONFIG = {
  // Evasive maneuvers - attempt to flee using engine power
  EVASIVE: {
    BASE_CHANCE: 0.7,
    SUCCESS_FUEL_COST: 15,
    SUCCESS_ENGINE_COST: 5,
    FAILURE_HULL_DAMAGE: 20,
  },

  // Return fire - engage in combat
  RETURN_FIRE: {
    BASE_CHANCE: 0.45,
    SUCCESS_HULL_DAMAGE: 10,
    SUCCESS_OUTLAW_REP: 5,
    FAILURE_HULL_DAMAGE: 30,
    FAILURE_CREDITS_LOSS: 5000,
  },

  // Dump cargo - guaranteed escape but lose cargo
  DUMP_CARGO: {
    CARGO_LOSS_PERCENT: 50,
    FUEL_COST: 10,
  },

  // Distress call - call for patrol assistance
  DISTRESS_CALL: {
    BASE_CHANCE: 0.3,
    SUCCESS_REP_GAIN: 5,
    FAILURE_HULL_DAMAGE: 25,
  },

  // Engine condition threshold for combat penalties (different from SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.THRESHOLD which is for fuel/time)
  ENGINE_PENALTY_THRESHOLD: 50,
  ENGINE_PENALTY_VALUE: -0.1, // -10% evasive chance when engine below threshold
  // Modifiers smaller than this are applied but not listed in the odds breakdown
  MIN_DISPLAYED_MODIFIER: 0.001,

  // Quirk and upgrade modifiers for combat resolution
};

/**
 * Negotiation Configuration
 *
 * Configuration for dialogue-based pirate encounter resolution.
 * All success rates and outcome values are centralized for game balance tuning.
 */
export const NEGOTIATION_CONFIG = {
  // Counter-proposal - attempt to negotiate lower payment
  COUNTER_PROPOSAL: {
    BASE_CHANCE: 0.6, // 60% base success chance
    SUCCESS_CARGO_PERCENT: 10, // Cargo percentage paid on success
  },

  // Medicine claim - claim to carry medicine for sympathy
  MEDICINE_CLAIM: {
    SYMPATHY_CHANCE: 0.4, // 40% chance pirates show sympathy
    LIE_STRENGTH_INCREASE: 0.2, // Enemy strength increase when caught lying about medicine (+20%)
  },
};

/**
 * Inspection Configuration
 *
 * Configuration for customs inspection encounters and outcomes.
 * All fine amounts, success rates, and penalties are centralized for balance tuning.
 */
export const INSPECTION_CONFIG = {
  // Minimum security level for each name shown in the inspection panel
  SECURITY_LEVEL_THRESHOLDS: {
    MAXIMUM: 2.0,
    HIGH: 1.5,
    STANDARD: 1.0,
    MINIMAL: 0.5,
  },
  // Cooperate - comply with inspection
  COOPERATE: {
    RESTRICTED_FINE: 10000,
    HIDDEN_FINE: 20000,
    AUTHORITY_REP_GAIN: 5,
  },

  // Bribery - attempt to bribe inspector
  BRIBE: {
    COST: 5000,
    BASE_CHANCE: 0.6,
    FAILURE_ADDITIONAL_FINE: 15000,
    AUTHORITY_REP_PENALTY: -10,
  },

  // Flee - attempt to escape inspection
  FLEE: {
    BASE_CHANCE: 0.6,
    FAILURE_FINE: 15000, // On top of the fines of the inspection that follows
    AUTHORITY_REP_PENALTY: -15,
    FUEL_COST: 5, // Emergency burn fuel cost
    HULL_COST: 5, // Hull stress from hard maneuver
  },

  // Hidden cargo discovery
  HIDDEN_CARGO_DISCOVERY_CHANCE: 0.1,

  // Security level multipliers for hidden cargo discovery
  // Higher security = higher chance to find hidden compartments
  SECURITY_LEVEL_MULTIPLIERS: {
    core: 2.0,
    safe: 1.5,
    contested: 1.0,
    dangerous: 0.5,
  },

  // Reputation penalties for violations
  REPUTATION_PENALTIES: {
    RESTRICTED_GOODS: -10,
    HIDDEN_CARGO: -20,
    SMUGGLING_OUTLAW_BONUS: 5,
  },
};

/**
 * Mechanical Failure Configuration
 *
 * Configuration for ship system failures based on condition levels.
 * All thresholds, chances, and costs are centralized for balance tuning.
 */
export const FAILURE_CONFIG = {
  // Damage amounts for failures
  DAMAGE_AMOUNTS: {
    TOTAL_CARGO_LOSS_PERCENT: 100, // Percentage representing complete cargo loss
  },

  // Hull breach - occurs when hull condition is low
  HULL_BREACH: {
    CONDITION_THRESHOLD: 50,
    CHANCE: 0.1,
    HULL_DAMAGE: 5,
  },

  // Engine failure - occurs when engine condition is very low
  ENGINE_FAILURE: {
    CONDITION_THRESHOLD: 30,
    CHANCE: 0.15,
    // Emergency restart option
    EMERGENCY_RESTART: {
      CHANCE: 0.5,
      ENGINE_COST: 10,
    },
    // Call for help option
    CALL_FOR_HELP: {
      CREDITS_COST: 10000,
      DAYS_DELAY: 2,
    },
    // Jury-rig repair option
    JURY_RIG: {
      CHANCE: 0.75,
      ENGINE_COST: 5,
    },
  },

  // Life support emergency - occurs when life support is very low
  LIFE_SUPPORT: {
    CONDITION_THRESHOLD: 30,
    CHANCE: 0.05,
    EMERGENCY_COST: 5, // Life support condition lost during emergency
  },
};

/**
 * Distress Call Configuration
 *
 * Configuration for distress call encounters and moral choices.
 * All costs, rewards, and karma/reputation changes are centralized for balance tuning.
 */
export const DISTRESS_CONFIG = {
  // Base chance to encounter a distress call during jump
  CHANCE: 0.1, // 10% chance per jump to encounter distress call

  // Severity level colors for UI display
  SEVERITY_COLORS: {
    routine: 'var(--color-success)', // Green - standard maintenance call
    moderate: '#ffaa00', // Orange - genuine emergency
    urgent: '#ff6b6b', // Red - life-threatening situation
    critical: '#ff0000', // Bright red - immediate danger
    unknown: '#ffffff', // White - unknown severity
  },

  // Respond - help the distressed vessel
  RESPOND: {
    DAYS_COST: 2, // Days delay for responding to distress call
    FUEL_COST: 15, // Fuel consumed when responding
    LIFE_SUPPORT_COST: 5, // Life support condition cost when responding
    CREDITS_REWARD: 1500, // Credits reward for responding to distress call
    REP_REWARD: 10, // Civilian reputation reward for helping
    KARMA_REWARD: 1, // Karma reward for helping civilians
  },

  // Ignore - pass by without helping
  IGNORE: {
    KARMA_PENALTY: -1, // Karma penalty for ignoring distress call
  },

  // Loot - take advantage of the distressed vessel
  LOOT: {
    DAYS_COST: 1, // Days delay for looting distressed vessel
    KARMA_PENALTY: -3, // Karma penalty for looting distressed vessel
    REP_PENALTY: -15, // Civilian reputation penalty for looting
    OUTLAW_REP_GAIN: 5, // Outlaw reputation for piracy behavior
    SALVAGE_PARTS_QTY: 2, // Units of salvaged parts awarded for looting
  },
};

/**
 * Karma System Configuration
 *
 * Configuration for the moral alignment tracking system.
 * Karma affects random event outcomes and NPC first impressions.
 * All bounds and scaling factors are centralized for balance tuning.
 */
export const KARMA_CONFIG = {
  // Karma value bounds
  MIN: -100, // Minimum karma value (maximum evil)
  MAX: 100, // Maximum karma value (maximum good)
  INITIAL: 0, // Starting karma for new games (morally neutral)

  // Karma affects lucky_ship quirk effectiveness
  // Effective chance = BASE + (karma * SCALE)
  // At karma 100: 5% + (100 * 0.001) = 15%
  // At karma -100: 5% + (-100 * 0.001) = -5% (clamped to 0)
  LUCKY_SHIP_KARMA_SCALE: 0.001,

  // Karma as hidden modifier on success rates
  // Applied to combat, negotiation, and other chance-based outcomes
  // At karma 100: +5% success rate
  // At karma -100: -5% success rate
  SUCCESS_RATE_SCALE: 0.0005,

  // Karma thresholds for dialogue conditions (faction-karma-conditions.js)
  THRESHOLDS: {
    VERY_GOOD: 50,
    GOOD: 25,
    BAD: -25,
    VERY_BAD: -50,
  },
};

/**
 * Faction Reputation Configuration
 *
 * Configuration for faction standing with different groups.
 * Faction reputation affects encounter probabilities and NPC attitudes.
 * All bounds and faction lists are centralized for consistency.
 */
export const FACTION_CONFIG = {
  // Reputation value bounds (same as karma system)
  MIN: -100, // Minimum faction reputation (maximum hostility)
  MAX: 100, // Maximum faction reputation (maximum trust)
  INITIAL: 0, // Starting reputation for new games (neutral standing)

  // List of all factions in the game
  FACTIONS: /** @type {import('@game/state/game-state').Faction[]} */ ([
    'authorities',
    'traders',
    'outlaws',
    'civilians',
  ]),

  // Reputation thresholds for dialogue conditions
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
 * Pirate Credit Demand Configuration
 *
 * When their share of a ship's trade cargo comes to less than one unit,
 * pirates demand flat credits instead of a percentage of cargo. If the player can't pay, pirates may
 * kidnap a passenger (weighted by passenger value) or damage the ship.
 */
export const PIRATE_CREDIT_DEMAND_CONFIG = {
  MIN_CREDIT_DEMAND: 1500,
  MAX_CREDIT_DEMAND: 2500,
  CARGO_DEMAND_PERCENT: 20, // Percentage of cargo demanded in pirate encounters
  COUNTER_PROPOSAL_DISCOUNT: 0.5, // Fraction of MIN_CREDIT_DEMAND offered on successful counter-proposal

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
