import {
  COMMODITY_TYPES,
  MISSION_CARGO_TYPES,
  MISSION_CONFIG,
  NAVIGATION_CONFIG,
  PASSENGER_CONFIG,
} from './constants.js';
import { WORMHOLE_DATA } from './data/wormhole-data.js';
import { TradingSystem } from './game-trading.js';
import {
  calculateBaseJumpTime,
  calculateDistanceBetween,
} from './utils/navigation-formulas.js';
import { pickRandomFrom, seededFallback } from './utils/seeded-random.js';
import {
  getConnectedSystems as getCachedConnectedSystems,
  getReachableSystems as getCachedReachableSystems,
} from './utils/wormhole-graph.js';

function pickWeightedDestination(reachable, rng) {
  const weights = reachable.map((r) => 1 / (r.hopCount * r.hopCount));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  let roll = rng() * totalWeight;
  let chosen = reachable[0];
  for (let i = 0; i < reachable.length; i++) {
    roll -= weights[i];
    if (roll <= 0) {
      chosen = reachable[i];
      break;
    }
  }
  return chosen;
}

function getConnectedSystemsDirect(systemId, wormholeData) {
  const connected = [];
  for (const [a, b] of wormholeData) {
    if (a === systemId) connected.push(b);
    if (b === systemId) connected.push(a);
  }
  return connected;
}

/**
 * Get all systems reachable from systemId within maxHops jumps.
 * Delegates to the pre-computed cache when using production wormhole data;
 * falls back to BFS for test data.
 *
 * @param {number} systemId - Origin system ID
 * @param {Array} wormholeData - Wormhole connection pairs
 * @param {number} maxHops - Maximum number of jumps
 * @param {Array} starData - Star data array (needed for travel time calculation in fallback BFS)
 * @returns {{ systemId: number, hopCount: number, travelDays: number }[]}
 */
export function getReachableSystems(
  systemId,
  wormholeData,
  maxHops,
  starData = []
) {
  if (wormholeData === WORMHOLE_DATA) {
    return getCachedReachableSystems(systemId, maxHops);
  }

  // Fallback BFS for non-production data (tests)
  const starById = new Map(starData.map((s) => [s.id, s]));
  const visited = new Set([systemId]);
  const result = [];
  // Track cumulative travel days per frontier node
  let frontier = [{ id: systemId, days: 0 }];

  for (let hop = 1; hop <= maxHops; hop++) {
    const nextFrontier = [];
    for (const current of frontier) {
      const currentStar = starById.get(current.id);
      for (const neighbor of getConnectedSystemsDirect(
        current.id,
        wormholeData
      )) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          const neighborStar = starById.get(neighbor);
          let hopDays = NAVIGATION_CONFIG.MIN_JUMP_DAYS;
          if (currentStar && neighborStar) {
            hopDays = calculateBaseJumpTime(
              calculateDistanceBetween(currentStar, neighborStar)
            );
          }
          const totalDays = current.days + hopDays;
          result.push({
            systemId: neighbor,
            hopCount: hop,
            travelDays: totalDays,
          });
          nextFrontier.push({ id: neighbor, days: totalDays });
        }
      }
    }
    frontier = nextFrontier;
  }

  return result;
}

/**
 * Picks a job's destination, nearer systems more often, and its deadline.
 * Returns null when nothing is in range.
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
    deadline: chosen.travelDays + MISSION_CONFIG.DEADLINE_BUFFER_DAYS,
  };
}

/**
 * Reward multiplier for a route run recently: each run in the window takes
 * a cut, down to a floor, so farming one route pays less.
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
  const { toSystem, hopCount, destStar, deadline } = route;

  // Determine legal vs illegal based on origin zone
  const illegalChance =
    MISSION_CONFIG.CARGO_RUN_ZONE_ILLEGAL_CHANCE[dangerZone] ||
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

  // Risk-scaled reward
  const baseFee = isIllegal
    ? MISSION_CONFIG.CARGO_RUN_ILLEGAL_BASE_FEE
    : MISSION_CONFIG.CARGO_RUN_BASE_FEE;

  const hopMultiplier = MISSION_CONFIG.HOP_MULTIPLIERS[hopCount] || 1.0;

  const destDangerZone = destinationDangerZoneFn
    ? destinationDangerZoneFn(toSystem)
    : dangerZone;
  const dangerMultiplier =
    MISSION_CONFIG.DANGER_MULTIPLIERS[destDangerZone] || 1.0;

  const saturationMultiplier = routeSaturation(
    completionHistory,
    fromSystem,
    toSystem,
    currentDay
  );

  const reward = Math.ceil(
    baseFee * hopMultiplier * dangerMultiplier * saturationMultiplier
  );

  // Build faction rewards
  const faction = { traders: 2 };
  if (isIllegal) {
    faction.outlaws = 3;
  }

  const failureFaction = { traders: -2 };
  if (isIllegal) {
    failureFaction.outlaws = -2;
  }

  const cargoLabel = good
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    id: `cargo_run_${currentDay}_${Math.floor(rng() * MISSION_CONFIG.ID_SUFFIX_RANGE)}`,
    type: 'delivery',
    title: `Cargo Run: ${cargoLabel} to ${destStar ? destStar.name : `System ${toSystem}`}`,
    description: isIllegal
      ? 'Discreet delivery. No questions asked.'
      : 'Standard delivery contract.',
    giver: 'station_master',
    giverSystem: fromSystem,
    hopCount,
    requirements: {
      destination: toSystem,
      deadline,
    },
    destination: {
      systemId: toSystem,
      name: destStar ? destStar.name : `System ${toSystem}`,
    },
    missionCargo: {
      good,
      quantity: qty,
      isIllegal,
    },
    rewards: { credits: reward, faction },
    penalties: { failure: { faction: failureFaction } },
    saturated: saturationMultiplier < 1.0,
  };
}

function generatePersonName(rng) {
  const first = pickRandomFrom(PASSENGER_CONFIG.FIRST_NAMES, rng);
  const last = pickRandomFrom(PASSENGER_CONFIG.LAST_NAMES, rng);
  return `${first} ${last}`;
}

export function generatePassengerMission(
  fromSystem,
  starData,
  wormholeData,
  rng = seededFallback('passenger-mission'),
  completionHistory = [],
  currentDay = 0
) {
  const route = pickMissionRoute(fromSystem, starData, wormholeData, rng);
  if (!route) return null;
  const { toSystem, hopCount, destStar, deadline } = route;

  const typeNames = Object.keys(PASSENGER_CONFIG.TYPES);
  const typeName = pickRandomFrom(typeNames, rng);
  const typeConfig = PASSENGER_CONFIG.TYPES[typeName];

  const name = generatePersonName(rng);
  const dialogue = pickRandomFrom(typeConfig.dialogue, rng);

  const saturationMultiplier = routeSaturation(
    completionHistory,
    fromSystem,
    toSystem,
    currentDay
  );

  // Use base prices without active events/market conditions so passenger
  // payments reflect typical route profitability, not transient market swings
  const fromStar = starData.find((s) => s.id === fromSystem);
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
    ...COMMODITY_TYPES.map((good) => destPrices[good] - originPrices[good])
  );
  const hopMultiplier = MISSION_CONFIG.HOP_MULTIPLIERS[hopCount] || 1.0;
  const reward = Math.ceil(
    (MISSION_CONFIG.PASSENGER_BASE_FEE +
      bestMargin * typeConfig.cargoSpace * MISSION_CONFIG.PASSENGER_PREMIUM) *
      hopMultiplier *
      saturationMultiplier
  );

  return {
    id: `passenger_${currentDay}_${Math.floor(rng() * MISSION_CONFIG.ID_SUFFIX_RANGE)}`,
    type: 'passenger',
    title: `Passenger: ${name} to ${destStar ? destStar.name : `System ${toSystem}`}`,
    description: `Transport ${name} to ${destStar ? destStar.name : `System ${toSystem}`}.`,
    giver: 'passenger',
    giverSystem: fromSystem,
    hopCount,
    requirements: {
      destination: toSystem,
      deadline,
      cargoSpace: typeConfig.cargoSpace,
    },
    destination: {
      systemId: toSystem,
      name: destStar ? destStar.name : `System ${toSystem}`,
    },
    rewards: { credits: reward, faction: { civilians: 5 } },
    penalties: { failure: { faction: { civilians: -3 } } },
    saturated: saturationMultiplier < 1.0,
    passenger: {
      name,
      type: typeName,
      satisfaction: PASSENGER_CONFIG.INITIAL_SATISFACTION,
      satisfactionWeights: { ...typeConfig.satisfactionWeights },
      dialogue,
    },
  };
}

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
  const connectionCount =
    wormholeData === WORMHOLE_DATA
      ? getCachedConnectedSystems(systemId).length
      : getConnectedSystemsDirect(systemId, wormholeData).length;
  const boardSize = Math.min(
    Math.max(connectionCount + 1, MISSION_CONFIG.MIN_BOARD_SIZE),
    MISSION_CONFIG.BOARD_SIZE
  );

  const priorityConfig = MISSION_CONFIG.PRIORITY_MISSION;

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
          currentDay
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
