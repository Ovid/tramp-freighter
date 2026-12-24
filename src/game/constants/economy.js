/**
 * @fileoverview Economy rules: goods and their prices, market drift,
 * intelligence, fuel and docking prices, and the restricted-goods and
 * black-market rules.
 */

import {
  ALPHA_CENTAURI_SYSTEM_ID,
  SOL_SYSTEM_ID,
} from '@game/constants/game.js';

/**
 * In the order the player sees them: basic goods first, advanced goods last.
 */
export const COMMODITY_TYPES = /** @type {const} */ ([
  'grain',
  'ore',
  'tritium',
  'parts',
  'medicine',
  'electronics',
]);

/**
 * Credits per unit, before any market modifier.
 */
export const BASE_PRICES = {
  grain: 100,
  ore: 150,
  tritium: 500,
  parts: 300,
  medicine: 400,
  electronics: 350,
};

/**
 * The information broker's rules. The broker charges by how long ago the player
 * last docked at a system or bought intelligence on it, and sometimes sells
 * false prices that promise a profit (RELIABILITY).
 */
export const INTELLIGENCE_CONFIG = {
  PRICES: {
    RECENT_VISIT: 500,
    NEVER_VISITED: 1000,
    STALE_VISIT: 750,
    RUMOR: 250,
  },
  RECENT_THRESHOLD: 30, // Days since that, up to which RECENT_VISIT is charged
  MARKET_HINT_CHANCE: 0.5, // Chance a rumor hints at a reachable market event
  // Sort order for intel options; lower is shown first
  PRIORITY: { NEVER_VISITED: 0, STALE: 1, RECENT: 2, CURRENT: 3 },
  MAX_AGE: 100, // Days before price knowledge is deleted, unless seen from orbit
  STALENESS_THRESHOLDS: {
    RECENT: 10, // Days old before staleness indicator appears
    STALE: 30, // Days old before data is considered very stale
  },
  RELIABILITY: {
    MANIPULATION_CHANCE: 0.1, // Rolled for each commodity
    // Below 1, so a false price looks cheap to buy
    MIN_MANIPULATION_MULTIPLIER: 0.7,
    MAX_MANIPULATION_MULTIPLIER: 0.85,
  },
  SOURCES: {
    ORBIT: 'orbit',
    VISITED: 'visited',
    INTELLIGENCE_BROKER: 'intelligence_broker',
  },
};

/**
 * Fuel costs more the farther its supply chain reaches from Sol. A
 * DISTANCE_THRESHOLD is where a tier ends, in light years; a system exactly
 * there is in the next tier. A core system is priced by its id, not its
 * distance.
 */
export const FUEL_PRICING_CONFIG = {
  CORE_SYSTEMS: {
    IDS: [SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID],
    PRICE_PER_UNIT: 20,
  },
  INNER_SYSTEMS: {
    DISTANCE_THRESHOLD: 4.5,
    PRICE_PER_UNIT: 30,
  },
  MID_RANGE_SYSTEMS: {
    DISTANCE_THRESHOLD: 10.0,
    PRICE_PER_UNIT: 30,
  },
  OUTER_SYSTEMS: {
    PRICE_PER_UNIT: 50,
  },
};

/**
 * Prices involve no randomness. They follow a system's distance from Sol
 * (TECH_*), its region's cheap and dear goods, a sine wave over time
 * (TEMPORAL_*), any event there, and what the player has bought and sold there,
 * which fades day by day (LOCAL_*).
 */
export const ECONOMY_CONFIG = {
  // Far wider than float error on any credit amount, far narrower than 1 credit
  CREDIT_ROUNDING_EPSILON: 1e-6,

  MAX_COORD_DISTANCE: 21, // Light years; just past the farthest star

  MAX_TECH_LEVEL: 10.0, // At Sol
  MIN_TECH_LEVEL: 1.0, // From MAX_COORD_DISTANCE out

  // Each region sells one good cheap and buys one dear (see REGION_TRADE)
  REGION_CHEAP_FACTOR: 0.85,
  REGION_DEAR_FACTOR: 1.15,

  // Units sold that would bring a price to zero, but for LOCAL_MODIFIER_MIN
  MARKET_CAPACITY: 200,

  // Share of a market's surplus or shortage left after a day
  DAILY_RECOVERY_FACTOR: 0.95,

  TEMPORAL_WAVE_PERIOD: 30, // Days
  TEMPORAL_AMPLITUDE: 0.15, // Share of the price, up or down
  TEMPORAL_PHASE_OFFSET: 0.15, // Radians per system id, so systems peak on different days

  TECH_LEVEL_MIDPOINT: 5.0, // Where the tech modifier is 1
  TECH_MODIFIER_INTENSITY: 0.16,

  LOCAL_MODIFIER_MIN: 0.25,
  LOCAL_MODIFIER_MAX: 2.0,

  // Units; a smaller surplus or shortage is forgotten
  MARKET_CONDITION_PRUNE_THRESHOLD: 1.0,

  EVENT_PREMIUM: 1.1, // Times the galaxy's highest normal price

  // Negative is cheaper at low tech, positive cheaper at high tech, so grain
  // and ore are bought at the frontier, and electronics and medicine at the
  // core
  TECH_BIASES: {
    grain: -0.6,
    ore: -0.8,
    tritium: -0.3,
    parts: 0.5,
    medicine: 0.7,
    electronics: 1.0,
  },
};

// Charged once per arrival, by the system's danger zone. Safe stations are
// busiest and charge most; frontier docks take what they can get.
export const DOCKING_CONFIG = {
  FEES: { safe: 250, contested: 150, dangerous: 50 },
};

/**
 * Restricted goods still sell at market price anywhere. Where restricted,
 * customs can fine the player and confiscate them, and a fence pays a markup
 * for them (BLACK_MARKET_CONFIG).
 */
export const RESTRICTED_GOODS_CONFIG = {
  ZONE_RESTRICTIONS: {
    safe: ['electronics'], // Military technology
    contested: ['medicine'], // To prevent hoarding
    dangerous: ['tritium'], // To starve pirates of fuel
  },

  // On top of the zone's, to protect local industry
  CORE_SYSTEM_RESTRICTED: ['parts'],
};

/**
 * Black-market fence: sells goods restricted at the current station for more
 * than market price. Outlaw standing sets the markup, and every sale costs
 * authority standing, so leaning outlaw pays but wears down the standing that
 * keeps customs and pirates away.
 */
export const BLACK_MARKET_CONFIG = {
  FENCE_MIN_MULTIPLIER: 1.2, // Just above neutral outlaw standing; no fence deals below
  FENCE_MAX_MULTIPLIER: 2.0, // At the highest outlaw standing
  FENCE_UNITS_PER_AUTHORITY_POINT: 5, // Rounded up per sale
};

/**
 * Each region's cheap and dear good. Keyed by region id string so this
 * constants module need not import the region data.
 *
 * @type {Readonly<Record<import('@game/state/game-state').RegionId, { cheap: (typeof COMMODITY_TYPES)[number], dear: (typeof COMMODITY_TYPES)[number] }>>}
 */
export const REGION_TRADE = Object.freeze({
  sol_sphere: { cheap: 'medicine', dear: 'grain' },
  centauri_cluster: { cheap: 'grain', dear: 'electronics' },
  sirius_compact: { cheap: 'electronics', dear: 'medicine' },
  eridani_federation: { cheap: 'ore', dear: 'tritium' },
  outer_reach: { cheap: 'tritium', dear: 'parts' },
});
