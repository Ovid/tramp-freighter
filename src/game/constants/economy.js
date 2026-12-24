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
 * List of all tradeable commodity types
 *
 * Centralized list ensures consistency across trading, UI, and testing.
 * Order matters for display purposes (basic goods → advanced goods).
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
 * Base commodity prices in credits (before spectral modifiers)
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
 * Intelligence Broker Configuration
 *
 * The information broker sells market intelligence based on how recently
 * the player visited a system. Pricing reflects information freshness.
 * The broker's data is not always accurate - prices may be manipulated
 * to show false profit opportunities, reflecting the unreliable nature
 * of black market intelligence.
 */
export const INTELLIGENCE_CONFIG = {
  PRICES: {
    RECENT_VISIT: 500, // System visited within RECENT_THRESHOLD days
    NEVER_VISITED: 1000, // System never visited
    STALE_VISIT: 750, // System visited more than RECENT_THRESHOLD days ago
    RUMOR: 250, // Market rumor/hint
  },
  RECENT_THRESHOLD: 30, // Days before price knowledge is considered stale
  MARKET_HINT_CHANCE: 0.5, // Chance a rumor hints at a reachable market event
  // Sort order for intel options; lower is shown first
  PRIORITY: { NEVER_VISITED: 0, STALE: 1, RECENT: 2, CURRENT: 3 },
  MAX_AGE: 100, // Days before purchased intelligence is automatically deleted
  STALENESS_THRESHOLDS: {
    RECENT: 10, // Days old before staleness indicator appears
    STALE: 30, // Days old before data is considered very stale
  },
  RELIABILITY: {
    MANIPULATION_CHANCE: 0.1, // Probability that a commodity price will be manipulated
    MIN_MANIPULATION_MULTIPLIER: 0.7, // Lower multiplier = appears cheaper to buy
    MAX_MANIPULATION_MULTIPLIER: 0.85, // Upper multiplier for manipulated prices
  },
  SOURCES: {
    ORBIT: 'orbit',
    VISITED: 'visited',
    INTELLIGENCE_BROKER: 'intelligence_broker',
  },
};

/**
 * Fuel Pricing Configuration
 *
 * Pricing tiers reflect supply chain logistics:
 * - Core systems (Sol, Alpha Centauri): Abundant fuel infrastructure
 * - Inner systems (<4.5 LY, non-core): Close to Sol infrastructure
 * - Mid-range systems (4.5-10 LY): Moderate supply chains
 * - Outer systems (≥10 LY): Remote, expensive logistics
 */
export const FUEL_PRICING_CONFIG = {
  CORE_SYSTEMS: {
    IDS: [SOL_SYSTEM_ID, ALPHA_CENTAURI_SYSTEM_ID],
    PRICE_PER_UNIT: 20,
  },
  INNER_SYSTEMS: {
    DISTANCE_THRESHOLD: 4.5, // Systems < 4.5 LY (excluding core)
    PRICE_PER_UNIT: 30,
  },
  MID_RANGE_SYSTEMS: {
    DISTANCE_THRESHOLD: 10.0, // Systems >= 4.5 and < 10 LY
    PRICE_PER_UNIT: 30,
  },
  OUTER_SYSTEMS: {
    PRICE_PER_UNIT: 50,
  },
};

/**
 * Deterministic Economy Configuration
 *
 * Centralized configuration for the deterministic economy system.
 * Prices are determined by three factors:
 * 1. Technology Level Gradient: Static price differentials based on distance from Sol
 * 2. Temporal Drift: Smooth sine-wave price oscillations over time
 * 3. Local Market Saturation: Player-driven supply/demand impacts that decay over time
 *
 * This replaces the random price fluctuation model with a predictable, simulation-based economy.
 */
export const ECONOMY_CONFIG = {
  // Far wider than float error on any credit amount, far narrower than 1 credit
  CREDIT_ROUNDING_EPSILON: 1e-6,

  MAX_COORD_DISTANCE: 21, // Calibrated for Sol Sector map (<21 LY radius)

  MAX_TECH_LEVEL: 10.0, // Sol and core systems
  MIN_TECH_LEVEL: 1.0, // Frontier systems at 21+ LY

  // Each region sells one good cheap and buys one dear (see REGION_TRADE)
  REGION_CHEAP_FACTOR: 0.85,
  REGION_DEAR_FACTOR: 1.15,

  MARKET_CAPACITY: 200, // Units traded before extreme price impact

  DAILY_RECOVERY_FACTOR: 0.95, // Market conditions decay 5% per day

  TEMPORAL_WAVE_PERIOD: 30, // Price oscillation cycle in days
  TEMPORAL_AMPLITUDE: 0.15, // ±15% price variation (0.85 to 1.15 multiplier)
  TEMPORAL_PHASE_OFFSET: 0.15, // System ID phase offset for temporal waves

  TECH_LEVEL_MIDPOINT: 5.0, // Neutral point where tech modifiers equal 1.0
  TECH_MODIFIER_INTENSITY: 0.16, // Controls tech level price impact strength

  LOCAL_MODIFIER_MIN: 0.25, // Prevents prices below 25% of baseline
  LOCAL_MODIFIER_MAX: 2.0, // Prevents prices above 200% of baseline

  MARKET_CONDITION_PRUNE_THRESHOLD: 1.0, // Remove insignificant market impacts

  EVENT_PREMIUM: 1.1, // Multiplier above galaxy max normal price for event pricing

  // Technology biases: negative = cheaper at low-tech, positive = cheaper at high-tech
  // Creates intuitive trade routes (buy grain/ore at frontier, electronics/medicine at core)
  TECH_BIASES: {
    grain: -0.6, // Agricultural product
    ore: -0.8, // Raw material
    tritium: -0.3, // Fuel
    parts: 0.5, // Manufactured goods
    medicine: 0.7, // Advanced medical supplies
    electronics: 1.0, // High-tech goods
  },
};

// Charged once per arrival, by the system's danger zone. Safe stations are
// busiest and charge most; frontier docks take what they can get.
export const DOCKING_CONFIG = {
  FEES: { safe: 250, contested: 150, dangerous: 50 },
};

/**
 * Restricted Goods Configuration
 *
 * Goods that are controlled in certain zones and core systems. They sell at
 * market price anywhere. Where restricted, customs inspections can fine the
 * player and confiscate them, and a fence pays a markup for them (see
 * BLACK_MARKET_CONFIG).
 */
export const RESTRICTED_GOODS_CONFIG = {
  // Zone-based restrictions using existing commodities
  ZONE_RESTRICTIONS: {
    safe: ['electronics'], // High-tech goods restricted in core systems (military tech concerns)
    contested: ['medicine'], // Medical supplies restricted in contested zones (hoarding prevention)
    dangerous: ['tritium'], // Fuel restricted in dangerous zones (pirate supply concerns)
  },

  // Core systems (Sol, Alpha Centauri) have additional restrictions
  CORE_SYSTEM_RESTRICTED: ['parts'], // Manufactured parts restricted to protect local industry
};

/**
 * Black-market fence: sells goods restricted at the current station for more
 * than market price. Outlaw standing sets the markup, and every sale costs
 * authority standing, so leaning outlaw pays but wears down the standing that
 * keeps customs and pirates away.
 */
export const BLACK_MARKET_CONFIG = {
  FENCE_MIN_MULTIPLIER: 1.2, // Markup just above neutral outlaw standing
  FENCE_MAX_MULTIPLIER: 2.0, // Markup at +100 outlaw standing
  FENCE_UNITS_PER_AUTHORITY_POINT: 5, // Units fenced per point of authority lost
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
