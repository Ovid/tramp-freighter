/**
 * @fileoverview Generates the job board's cargo runs and passenger jobs, and
 * their pay. MissionManager runs a job once it is accepted.
 */

import { COMMODITY_TYPES, DOCKING_CONFIG } from './constants/economy.js';
import { NEW_GAME_DEFAULTS } from './constants/game.js';
import {
  MISSION_CARGO_TYPES,
  MISSION_CONFIG,
  PASSENGER_CONFIG,
} from './constants/missions.js';
import { COLE_DEBT_CONFIG } from './constants/npcs.js';
import { TradingSystem } from './game-trading.js';
import {
  calculateBaseFuelCost,
  calculateDistanceBetween,
  getFuelPricePerUnit,
} from './utils/navigation-formulas.js';
import { pickRandomFrom, seededFallback } from './utils/seeded-random.js';
import { getWormholeGraph } from './utils/wormhole-graph.js';

/** @typedef {{ systemId: number, hopCount: number, travelDays: number }} ReachableSystem */
/** @typedef {import('@game/state/game-state').MissionState['completionHistory']} CompletionHistory */
/** Generated jobs always carry a credit reward */
/** @typedef {{ rewards: { credits: number } }} PaidReward */

// Lookups by a zone name the caller passes: a miss is undefined.
/** @type {Record<string, number|undefined>} */
const ILLEGAL_CHANCE_BY_ZONE = MISSION_CONFIG.CARGO_RUN_ZONE_ILLEGAL_CHANCE;
/** @type {Record<string, number|undefined>} */
const DANGER_MULTIPLIER_BY_ZONE = MISSION_CONFIG.DANGER_MULTIPLIERS;

/**
 * @param {ReachableSystem[]} reachable - Non-empty
 * @param {() => number} rng
 * @returns {ReachableSystem}
 */
function pickWeightedDestination(reachable, rng) {
  const [first] = reachable;
  if (!first) throw new Error('No reachable destination to pick from');
  /** @param {ReachableSystem} r */
  const weight = (r) => 1 / (r.hopCount * r.hopCount);
  const totalWeight = reachable.reduce((sum, r) => sum + weight(r), 0);
  let roll = rng() * totalWeight;
  let chosen = first;
  for (const r of reachable) {
    roll -= weight(r);
    if (roll <= 0) {
      chosen = r;
      break;
    }
  }
  return chosen;
}

/**
 * Get all systems reachable from systemId within maxHops jumps.
 *
 * @param {number} systemId - Origin system ID
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData - Wormhole connection pairs
 * @param {number} maxHops - Maximum number of jumps
 * @param {import('@game/state/game-state').StarSystem[]} starData - Star data, for travel times
 * @returns {ReachableSystem[]} Sorted by hop count, then system ID
 * @internal
 */
export function getReachableSystems(systemId, wormholeData, maxHops, starData) {
  return getWormholeGraph(starData, wormholeData).getReachableSystems(
    systemId,
    maxHops
  );
}

/**
 * Picks a job's destination, nearer systems more often, and its deadline.
 * Returns null when nothing is in range.
 *
 * @param {number} fromSystem
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @param {() => number} rng
 */
function pickMissionRoute(fromSystem, starData, wormholeData, rng) {
  const reachable = getReachableSystems(
    fromSystem,
    wormholeData,
    MISSION_CONFIG.MAX_MISSION_HOPS,
    starData
  );
  if (reachable.length === 0) return null;

  const chosen = pickWeightedDestination(reachable, rng);
  return {
    toSystem: chosen.systemId,
    hopCount: chosen.hopCount,
    destStar: starData.find((s) => s.id === chosen.systemId),
    travelDays: chosen.travelDays,
    deadline: chosen.travelDays + MISSION_CONFIG.DEADLINE_BUFFER_DAYS,
  };
}

/**
 * What a job's route costs a captain, before any markup: base fuel for each
 * jump at the destination's fuel price, docking at the destination, and
 * interest on the starting debt while in transit. Fixed by the route alone,
 * so pay doesn't follow the player's ship or how much they owe.
 *
 * @param {number} fromSystem
 * @param {number} toSystem
 * @param {number} travelDays
 * @param {string} destZone - Danger zone of the destination
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @returns {number} Credits, unrounded
 * @internal
 */
export function routeCostFloor(
  fromSystem,
  toSystem,
  travelDays,
  destZone,
  starData,
  wormholeData
) {
  const path = getWormholeGraph(starData, wormholeData).getShortestPath(
    fromSystem,
    toSystem
  )?.path;
  if (!path) throw new Error(`No route from ${fromSystem} to ${toSystem}`);
  /** @param {number} id */
  const star = (id) => {
    const found = starData.find((s) => s.id === id);
    if (!found) throw new Error(`No star system with id ${id}`);
    return found;
  };
  let fuel = 0;
  for (let i = 1; i < path.length; i++) {
    const from = star(/** @type {number} */ (path[i - 1]));
    const to = star(/** @type {number} */ (path[i]));
    fuel += calculateBaseFuelCost(calculateDistanceBetween(from, to));
  }
  /** @type {Record<string, number|undefined>} */
  const fees = DOCKING_CONFIG.FEES;
  const docking = fees[destZone] ?? DOCKING_CONFIG.FEES.safe;
  const interest =
    (travelDays *
      NEW_GAME_DEFAULTS.STARTING_DEBT *
      COLE_DEBT_CONFIG.INTEREST_RATE) /
    COLE_DEBT_CONFIG.INTEREST_PERIOD_DAYS;
  return fuel * getFuelPricePerUnit(toSystem, starData) + docking + interest;
}

/** Pay is grossed up so Cole's lien leaves the job its share of route cost */
const AFTER_LIEN = 1 - COLE_DEBT_CONFIG.STARTING_LIEN_RATE;

/**
 * Reward multiplier for a route run recently: each run in the window takes
 * a cut, down to a floor, so farming one route pays less.
 *
 * @param {CompletionHistory} completionHistory
 * @param {number} fromSystem
 * @param {number} toSystem
 * @param {number} currentDay
 * @returns {number}
 */
function routeSaturation(completionHistory, fromSystem, toSystem, currentDay) {
  const windowStart = currentDay - MISSION_CONFIG.SATURATION_WINDOW_DAYS;
  const recentCompletions = completionHistory.filter(
    (entry) =>
      entry.to === toSystem &&
      entry.from === fromSystem &&
      entry.day > windowStart
  ).length;
  return Math.max(
    MISSION_CONFIG.SATURATION_FLOOR,
    1.0 - recentCompletions * MISSION_CONFIG.SATURATION_PENALTY_PER_RUN
  );
}

/**
 * @param {number} fromSystem
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @param {string} [dangerZone]
 * @param {() => number} [rng]
 * @param {((systemId: number) => string)|null} [destinationDangerZoneFn]
 * @param {CompletionHistory} [completionHistory]
 * @param {number} [currentDay]
 * @returns {(import('@game/state/game-state').Mission & PaidReward)|null}
 * @internal
 */
export function generateCargoRun(
  fromSystem,
  starData,
  wormholeData,
  dangerZone = 'safe',
  rng = seededFallback('cargo-run'),
  destinationDangerZoneFn = /** @type {((systemId: number) => string)|null} */ (
    null
  ),
  completionHistory = [],
  currentDay = 0
) {
  const route = pickMissionRoute(fromSystem, starData, wormholeData, rng);
  if (!route) return null;
  const { toSystem, hopCount, deadline, travelDays } = route;

  // Determine legal vs illegal based on origin zone
  const illegalChance =
    ILLEGAL_CHANCE_BY_ZONE[dangerZone] ||
    MISSION_CONFIG.CARGO_RUN_ZONE_ILLEGAL_CHANCE.safe;
  const isIllegal = rng() < illegalChance;

  const cargoPool = isIllegal
    ? MISSION_CARGO_TYPES.illegal
    : MISSION_CARGO_TYPES.legal;
  const good = pickRandomFrom(cargoPool, rng);

  const qtyRange = isIllegal
    ? MISSION_CONFIG.CARGO_RUN_ILLEGAL_QUANTITY
    : MISSION_CONFIG.CARGO_RUN_LEGAL_QUANTITY;
  const qty =
    qtyRange.MIN + Math.floor(rng() * (qtyRange.MAX - qtyRange.MIN + 1));

  const destDangerZone = destinationDangerZoneFn
    ? destinationDangerZoneFn(toSystem)
    : dangerZone;
  const dangerMultiplier = DANGER_MULTIPLIER_BY_ZONE[destDangerZone] || 1.0;

  const saturationMultiplier = routeSaturation(
    completionHistory,
    fromSystem,
    toSystem,
    currentDay
  );

  const floor = routeCostFloor(
    fromSystem,
    toSystem,
    travelDays,
    destDangerZone,
    starData,
    wormholeData
  );
  const reward = Math.ceil(
    (floor *
      MISSION_CONFIG.CARGO_RUN_MARKUP *
      dangerMultiplier *
      saturationMultiplier *
      (isIllegal ? MISSION_CONFIG.CARGO_RUN_ILLEGAL_MULTIPLIER : 1)) /
      AFTER_LIEN
  );

  // Build faction rewards
  /** @type {Record<string, number>} */
  const faction = { traders: 2 };
  if (isIllegal) {
    faction.outlaws = 3;
  }

  /** @type {Record<string, number>} */
  const failureFaction = { traders: -2 };
  if (isIllegal) {
    failureFaction.outlaws = -2;
  }

  return {
    id: `cargo_run_${currentDay}_${Math.floor(rng() * MISSION_CONFIG.ID_SUFFIX_RANGE)}`,
    type: 'delivery',
    giver: 'station_master',
    giverSystem: fromSystem,
    hopCount,
    requirements: {
      destination: toSystem,
      deadline,
    },
    destination: { systemId: toSystem },
    missionCargo: {
      good,
      quantity: qty,
    },
    rewards: { credits: reward, faction },
    penalties: { failure: { faction: failureFaction } },
    saturated: saturationMultiplier < 1.0,
  };
}

/**
 * @param {() => number} rng
 * @returns {string}
 */
function generatePersonName(rng) {
  const first = pickRandomFrom(PASSENGER_CONFIG.FIRST_NAMES, rng);
  const last = pickRandomFrom(PASSENGER_CONFIG.LAST_NAMES, rng);
  return `${first} ${last}`;
}

/**
 * @param {number} fromSystem
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @param {() => number} [rng]
 * @param {CompletionHistory} [completionHistory]
 * @param {number} [currentDay]
 * @param {((systemId: number) => string)|null} [destinationDangerZoneFn]
 *   Prices docking at the destination; without it, a safe system's fee
 * @returns {(import('@game/state/game-state').PassengerMission & PaidReward)|null}
 * @internal
 */
export function generatePassengerMission(
  fromSystem,
  starData,
  wormholeData,
  rng = seededFallback('passenger-mission'),
  completionHistory = [],
  currentDay = 0,
  destinationDangerZoneFn = /** @type {((systemId: number) => string)|null} */ (
    null
  )
) {
  const route = pickMissionRoute(fromSystem, starData, wormholeData, rng);
  if (!route) return null;
  const { toSystem, hopCount, destStar, deadline, travelDays } = route;

  const typeNames = /** @type {(keyof typeof PASSENGER_CONFIG.TYPES)[]} */ (
    Object.keys(PASSENGER_CONFIG.TYPES)
  );
  const typeName = pickRandomFrom(typeNames, rng);
  const typeConfig = PASSENGER_CONFIG.TYPES[typeName];

  const name = generatePersonName(rng);
  // Same draw as picking from the lines, so a seed's board is unchanged
  const line = pickRandomFrom([...Array(typeConfig.lineCount).keys()], rng);

  const saturationMultiplier = routeSaturation(
    completionHistory,
    fromSystem,
    toSystem,
    currentDay
  );

  // Use base prices without active events/market conditions so passenger
  // payments reflect typical route profitability, not transient market swings
  const fromStar = starData.find((s) => s.id === fromSystem);
  if (!fromStar) {
    throw new Error(`No star system with id ${fromSystem}`);
  }
  if (!destStar) {
    throw new Error(`No star system with id ${toSystem}`);
  }
  const originPrices = TradingSystem.calculateSystemPrices(
    fromStar,
    currentDay,
    [],
    {}
  );
  const destPrices = TradingSystem.calculateSystemPrices(
    destStar,
    currentDay,
    [],
    {}
  );
  const bestMargin = Math.max(
    MISSION_CONFIG.PASSENGER_MARGIN_FLOOR,
    // calculateSystemPrices prices every commodity
    ...COMMODITY_TYPES.map(
      (good) =>
        /** @type {number} */ (destPrices[good]) -
        /** @type {number} */ (originPrices[good])
    )
  );
  const floor = routeCostFloor(
    fromSystem,
    toSystem,
    travelDays,
    destinationDangerZoneFn ? destinationDangerZoneFn(toSystem) : 'safe',
    starData,
    wormholeData
  );
  // The fare covers the route; the margin term is the passenger's premium
  const reward = Math.ceil(
    ((floor * MISSION_CONFIG.PASSENGER_MARKUP) / AFTER_LIEN +
      bestMargin * typeConfig.cargoSpace * MISSION_CONFIG.PASSENGER_PREMIUM) *
      saturationMultiplier
  );

  return {
    id: `passenger_${currentDay}_${Math.floor(rng() * MISSION_CONFIG.ID_SUFFIX_RANGE)}`,
    type: 'passenger',
    giver: 'passenger',
    giverSystem: fromSystem,
    hopCount,
    requirements: {
      destination: toSystem,
      deadline,
      cargoSpace: typeConfig.cargoSpace,
    },
    destination: { systemId: toSystem },
    rewards: { credits: reward, faction: { civilians: 5 } },
    penalties: { failure: { faction: { civilians: -3 } } },
    saturated: saturationMultiplier < 1.0,
    passenger: {
      name,
      type: typeName,
      satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      satisfactionWeights: { ...typeConfig.satisfactionWeights },
      line,
    },
  };
}

/**
 * @param {number} systemId
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @param {import('@game/state/game-state').Wormhole[]} wormholeData
 * @param {string} [dangerZone]
 * @param {() => number} [rng]
 * @param {((systemId: number) => string)|null} [destinationDangerZoneFn]
 * @param {CompletionHistory} [completionHistory]
 * @param {number} [currentDay]
 * @param {{civilians?: number, traders?: number}|null} [factionReps]
 * @returns {import('@game/state/game-state').Mission[]}
 */
export function generateMissionBoard(
  systemId,
  starData,
  wormholeData,
  dangerZone = 'safe',
  rng = seededFallback('mission-board'),
  destinationDangerZoneFn = /** @type {((systemId: number) => string)|null} */ (
    null
  ),
  completionHistory = [],
  currentDay = 0,
  factionReps = /** @type {{civilians?: number, traders?: number}|null} */ (
    null
  )
) {
  const connectionCount = getWormholeGraph(
    starData,
    wormholeData
  ).getConnectedSystems(systemId).length;
  const boardSize = Math.min(
    Math.max(connectionCount + 1, MISSION_CONFIG.MIN_BOARD_SIZE),
    MISSION_CONFIG.BOARD_SIZE
  );

  const priorityConfig = MISSION_CONFIG.PRIORITY_MISSION;

  /** @type {(import('@game/state/game-state').Mission & PaidReward)[]} */
  const board = [];
  for (let i = 0; i < boardSize; i++) {
    const isPassenger = rng() < MISSION_CONFIG.PASSENGER_BOARD_CHANCE;
    const mission = isPassenger
      ? generatePassengerMission(
          systemId,
          starData,
          wormholeData,
          rng,
          completionHistory,
          currentDay,
          destinationDangerZoneFn
        )
      : generateCargoRun(
          systemId,
          starData,
          wormholeData,
          dangerZone,
          rng,
          destinationDangerZoneFn,
          completionHistory,
          currentDay
        );
    if (!mission) continue;

    // Check if mission qualifies for priority tier
    if (factionReps && rng() < priorityConfig.BOARD_CHANCE) {
      const isEligible = isPassenger
        ? (factionReps.civilians || 0) >= priorityConfig.CIVILIAN_REP_THRESHOLD
        : (factionReps.traders || 0) >= priorityConfig.TRADER_REP_THRESHOLD;

      if (isEligible) {
        mission.rewards.credits = Math.ceil(
          mission.rewards.credits * priorityConfig.REWARD_MULTIPLIER
        );
        mission.priority = true;
      }
    }

    board.push(mission);
  }
  return board;
}
