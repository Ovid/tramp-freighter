/**
 * @fileoverview Mission rules: mission and passenger tuning, mission and story
 * cargo, and Tanaka's supply quest.
 */

export const MISSION_CONFIG = {
  MAX_ACTIVE: 3,
  // The most jobs on a board, which otherwise has one more than the system has
  // wormholes
  BOARD_SIZE: 6,
  DEADLINE_BUFFER_DAYS: 3,
  // Nothing reads this
  REWARD_MARKUP: 0.3,
  // Job pay is this share of the route's cost (fuel, docking, interest on
  // the starting debt while in transit), grossed up for Cole's lien. Tuned so
  // one job alone covers its fuel and docking but not the interest, and
  // stacked jobs on one route cover the interest too (docs/balance-log.md)
  CARGO_RUN_MARKUP: 0.7,
  CARGO_RUN_ILLEGAL_MULTIPLIER: 1.6,
  PASSENGER_MARKUP: 0.7,
  CARGO_RUN_LEGAL_QUANTITY: { MIN: 5, MAX: 15 },
  CARGO_RUN_ILLEGAL_QUANTITY: { MIN: 5, MAX: 10 },
  // By the zone the job starts in
  CARGO_RUN_ZONE_ILLEGAL_CHANCE: {
    safe: 0.15,
    contested: 0.5,
    dangerous: 0.75,
  },
  // By the destination's zone, for cargo jobs only
  DANGER_MULTIPLIERS: { safe: 1.0, contested: 1.05, dangerous: 1.3 },
  MAX_MISSION_HOPS: 3,
  MIN_BOARD_SIZE: 1,
  SATURATION_WINDOW_DAYS: 30,
  SATURATION_PENALTY_PER_RUN: 0.25,
  SATURATION_FLOOR: 0.25,
  SATURATION_MAX_HISTORY: 50,
  // A failed job keeps the giving station's board closed this long. A jump
  // takes several days on average, so a shorter ban would rarely be met.
  BOARD_BAN_DAYS: 30,
  // Share of a job's listed pay charged for abandoning it or missing its deadline
  ABANDON_FEE_RATE: 0.1,
  // A fare adds, for each unit of space the passenger takes, the route's best
  // trade margin (at least PASSENGER_MARGIN_FLOOR credits) times this
  PASSENGER_PREMIUM: 1.25,
  PASSENGER_MARGIN_FLOOR: 50,
  FEASIBILITY_WARNING_THRESHOLD: 0.7,
  PASSENGER_BOARD_CHANCE: 0.3,
  // Mission IDs end in a seeded number below this, so same-day missions differ
  ID_SUFFIX_RANGE: 10000,
  // Trader standing counts for cargo jobs, civilian standing for passengers
  PRIORITY_MISSION: {
    TRADER_REP_THRESHOLD: 30,
    CIVILIAN_REP_THRESHOLD: 30,
    REWARD_MULTIPLIER: 1.2,
    BOARD_CHANCE: 0.3,
  },
};

export const TANAKA_SUPPLY_CONFIG = {
  QUANTITY: 5,
  REP_GAIN: 3,
  COOLDOWN_DAYS: 7,
  GOODS: ['electronics', 'medicine'],
};

export const MISSION_CARGO_TYPES = /** @type {const} */ ({
  legal: ['registered_freight', 'diplomatic_pouches', 'scientific_samples'],
  illegal: ['unmarked_crates', 'prohibited_tech', 'black_market_goods'],
});

// Goods that only a story job carries: Cole's courier favor
export const STORY_CARGO_TYPES = /** @type {const} */ (['sealed_package']);

const FIRST_NAMES = [
  'ava',
  'ben',
  'clara',
  'dmitri',
  'elena',
  'felix',
  'grace',
  'hassan',
  'iris',
  'jun',
  'kira',
  'leo',
  'maya',
  'niko',
  'petra',
  'quinn',
  'rosa',
  'soren',
  'tara',
  'uri',
];

// jun and quinn suit anyone, so they are in both lists
const WOMENS_FIRST_NAMES = [
  'ava',
  'clara',
  'elena',
  'grace',
  'iris',
  'jun',
  'kira',
  'maya',
  'petra',
  'quinn',
  'rosa',
  'tara',
];
const MENS_FIRST_NAMES = [
  'ben',
  'dmitri',
  'felix',
  'hassan',
  'jun',
  'leo',
  'niko',
  'quinn',
  'soren',
  'uri',
];

export const PASSENGER_CONFIG = {
  SATISFACTION_BOUNDS: { MIN: 0, MAX: 100 },
  INITIAL_SATISFACTION: 50,
  // A wealthy tip is this share of the fare at 100% satisfaction, scaled down
  // linearly with satisfaction.
  WEALTHY_TIP_FARE_SHARE: 0.5,
  // Chance per dock of a wealthy tip at 100% satisfaction, likewise scaled.
  WEALTHY_TIP_MAX_CHANCE: 0.5,

  // Nothing reads urgency. lineCount is how many passenger.<type>.line.<n>
  // messages each catalog holds. firstNames suit the type's one portrait, which
  // some translations also follow in calling the passenger she or he.
  TYPES: {
    refugee: {
      firstNames: WOMENS_FIRST_NAMES,
      urgency: 'high',
      cargoSpace: 1,
      lineCount: 2,
      satisfactionWeights: { speed: 0.8, comfort: 0.2 },
    },
    business: {
      firstNames: MENS_FIRST_NAMES,
      urgency: 'medium',
      cargoSpace: 2,
      lineCount: 2,
      satisfactionWeights: { speed: 0.6, comfort: 0.4 },
    },
    wealthy: {
      firstNames: WOMENS_FIRST_NAMES,
      urgency: 'low',
      cargoSpace: 3,
      lineCount: 2,
      satisfactionWeights: { speed: 0.3, comfort: 0.7 },
    },
    scientist: {
      firstNames: MENS_FIRST_NAMES,
      urgency: 'medium',
      cargoSpace: 2,
      lineCount: 2,
      satisfactionWeights: { speed: 0.5, comfort: 0.3, safety: 0.2 },
    },
    family: {
      firstNames: FIRST_NAMES,
      urgency: 'low',
      cargoSpace: 3,
      lineCount: 2,
      satisfactionWeights: { speed: 0.4, comfort: 0.4, safety: 0.2 },
    },
  },

  SATISFACTION_THRESHOLDS: {
    VERY_SATISFIED: 80,
    SATISFIED: 60,
    NEUTRAL: 40,
    DISSATISFIED: 20,
  },

  PAYMENT_MULTIPLIERS: {
    VERY_SATISFIED: 1.3,
    SATISFIED: 1.15,
    NEUTRAL: 1.0,
    DISSATISFIED: 0.7,
    VERY_DISSATISFIED: 0.5,
    ON_TIME_BONUS: 0.1, // Added to the tier's multiplier
  },

  // Points lost, scaled by the passenger's weight for speed (DELAY), safety
  // (COMBAT), or comfort (LOW_LIFE_SUPPORT); a type with no such weight loses none
  SATISFACTION_IMPACTS: {
    DELAY: 20,
    COMBAT: 30,
    LOW_LIFE_SUPPORT: 10,
    LIFE_SUPPORT_THRESHOLD: 50, // Percentage; LOW_LIFE_SUPPORT applies below it
  },

  // Ids: each catalog spells them as passenger.lastName.<id>, and FIRST_NAMES as
  // passenger.firstName.<id>. Adding, removing, or moving one in any name list
  // changes the passengers a seed gives.
  FIRST_NAMES,

  LAST_NAMES: [
    'chen',
    'okafor',
    'singh',
    'petrov',
    'tanaka',
    'garcia',
    'bauer',
    'kim',
    'ali',
    'larsson',
    'costa',
    'nguyen',
    'frost',
    'amir',
    'volkov',
    'reyes',
    'osei',
    'dubois',
    'holm',
    'sharma',
  ],

  // First and last names from languages that put the surname first. A name made
  // of two of these takes passenger.fullName.eastAsian; any other, even a mix
  // such as Ava Tanaka, takes passenger.fullName.
  EAST_ASIAN_NAMES: ['jun', 'chen', 'tanaka', 'kim', 'nguyen'],
};
