/**
 * What a bot weighs before it moves: the cost of a trip and the best trade
 * it knows of, from its own price memory.
 */
import { INSPECTION_CONFIG } from '@game/constants/danger.js';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { calculateDockingFee } from '@game/state/managers/navigation.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import { getWormholeGraph } from '@game/utils/wormhole-graph.js';
import { done, POLICY } from './policy.js';

/** @typedef {import('./policy.js').Game} Game */
/** @typedef {import('./price-memory.js').PriceMemory} PriceMemory */
/**
 * `profit` is after Cole's lien, but before the cost of the trip. For a good
 * restricted at the destination it is the average over being caught or not.
 * @typedef {{ good: string, qty: number, profit: number }} Trade
 */
/** @typedef {import('@game/state/game-state').Mission} Mission */

/**
 * Fuel bought here for the jump to `toSystem`, plus docking there
 *
 * @param {Game} game
 * @param {number} toSystem
 * @returns {number} Credits
 */
export function tripCost(game, toSystem) {
  const fuel =
    game.previewJump(toSystem).fuelCost *
    game.getFuelPrice(game.getCurrentSystem().id);
  return Math.ceil(fuel) + calculateDockingFee(game.getDangerZone(toSystem), 0);
}

/**
 * What a job pays once Cole's lien is out, the same footing as a trade's
 * profit. A passenger is taken as delivered on time at the satisfaction
 * they board with, neutral, since the bot can't foresee the trip.
 *
 * @param {Game} game
 * @param {Mission} job
 * @returns {number} Credits
 */
export function jobNet(game, job) {
  const { NEUTRAL, ON_TIME_BONUS } = PASSENGER_CONFIG.PAYMENT_MULTIPLIERS;
  const base = job.rewards.credits ?? 0;
  const pay =
    job.type === 'passenger'
      ? Math.round(base * (NEUTRAL + ON_TIME_BONUS))
      : base;
  return pay * (1 - game.getDebtInfo().lienRate);
}

/**
 * Per-unit profit of each good carried from here to `toSystem`, at the
 * price last seen there, after Cole's lien on the margin. Goods restricted
 * there are skipped, since an inspection would take them, unless an event has
 * spiked their price: only that pays for the risk.
 *
 * @param {Game} game
 * @param {PriceMemory} memory
 * @param {number} toSystem
 * @returns {{ good: string, price: number, perUnit: number, restricted: boolean }[]}
 *   Empty for a system never seen
 */
function unitProfits(game, memory, toSystem) {
  const { prices: there, spikes } = memory.get(toSystem) ?? {};
  if (!there) return [];
  const keep = 1 - game.getDebtInfo().lienRate;
  const zone = game.getDangerZone(toSystem);
  return Object.entries(game.getCurrentSystemPrices()).flatMap(
    ([good, price]) => {
      const sell = there[good];
      if (sell === undefined || !(price > 0)) return [];
      const restricted = isRestrictedGood(good, zone, toSystem);
      if (restricted && !spikes?.includes(good)) return [];
      const margin = sell - price;
      const perUnit = margin > 0 ? margin * keep : margin;
      return [{ good, price, perUnit, restricted }];
    }
  );
}

/**
 * What a cargo restricted at `toSystem` makes on average: its profit, or, when
 * customs inspect the ship, the loss of the cargo and a fine
 *
 * @param {Game} game
 * @param {number} toSystem
 * @param {import('@game/state/game-state').CargoStack} stack
 * @param {number} profit - If it gets through
 */
function smugglingProfit(game, toSystem, stack, profit) {
  const state = game.getState();
  const caught = game.calculateInspectionChance(toSystem, {
    ...state,
    ship: { ...state.ship, cargo: [...state.ship.cargo, stack] },
  });
  const loss =
    stack.qty * stack.buyPrice + INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE;
  return profit * (1 - caught) - loss * caught;
}

/**
 * The most profitable cargo to carry from here to `toSystem`. One customs may
 * seize is bought only with what POLICY.SMUGGLING_RESERVE leaves.
 *
 * @param {Game} game
 * @param {PriceMemory} memory
 * @param {number} toSystem
 * @param {number} budget - Credits to spend
 * @param {number} space - Free cargo units
 * @returns {Trade|null} null when nothing known makes a profit
 */
export function bestTrade(game, memory, toSystem, budget, space) {
  /** @type {Trade|null} */
  let best = null;
  for (const { good, price, perUnit, restricted } of unitProfits(
    game,
    memory,
    toSystem
  )) {
    const spend = restricted ? budget - POLICY.SMUGGLING_RESERVE : budget;
    const qty = Math.min(Math.floor(spend / price), space);
    const stack = { good, qty, buyPrice: price };
    const profit = Math.floor(
      restricted
        ? smugglingProfit(game, toSystem, stack, perUnit * qty)
        : perUnit * qty
    );
    if (qty > 0 && profit > 0 && profit > (best?.profit ?? 0)) {
      best = { good, qty, profit };
    }
  }
  return best;
}

/**
 * The best known profit per cargo unit from here to `toSystem`, 0 if none
 *
 * @param {Game} game
 * @param {PriceMemory} memory
 * @param {number} toSystem
 */
export function bestUnitProfit(game, memory, toSystem) {
  return Math.max(
    0,
    ...unitProfits(game, memory, toSystem).map(({ perUnit }) => perUnit)
  );
}

/**
 * Cargo units a job takes: its freight, or its passengers' berths
 *
 * @param {import('@game/state/game-state').Mission} job
 */
export function jobSpace(job) {
  return job.missionCargo?.quantity ?? job.requirements.cargoSpace ?? 0;
}

/**
 * Throws if there is no route, or the ship is already at `toSystem`.
 *
 * @param {Game} game
 * @param {number} toSystem
 * @returns {number} The neighbour on the shortest route to `toSystem`
 */
export function nextHop(game, toSystem) {
  const route = getWormholeGraph(STAR_DATA, WORMHOLE_DATA).getShortestPath(
    game.getCurrentSystem().id,
    toSystem
  );
  const hop = route?.path[1];
  if (hop === undefined) throw new Error(`No route to ${toSystem}`);
  return hop;
}

/**
 * Base travel time along the shortest route, as the mission board reckons it
 *
 * @param {number} fromSystem
 * @param {number} toSystem
 * @returns {number} Days; Infinity when there is no route
 */
export function travelDays(fromSystem, toSystem) {
  if (fromSystem === toSystem) return 0;
  const route = getWormholeGraph(STAR_DATA, WORMHOLE_DATA)
    .getReachableSystems(fromSystem, Infinity)
    .find(({ systemId }) => systemId === toSystem);
  return route?.travelDays ?? Infinity;
}

/**
 * @param {number} systemId
 * @returns {boolean} Whether the system has a station to dock at
 */
export function hasStation(systemId) {
  return (STAR_DATA.find((s) => s.id === systemId)?.st ?? 0) > 0;
}

/**
 * Sells everything aboard that is not job cargo
 *
 * @param {Game} game
 * @param {import('./policy.js').Log} log
 */
export function sellAll(game, log) {
  // From the end, so a sale that empties a stack doesn't shift the rest
  const cargo = game.getShip().cargo;
  for (let i = cargo.length - 1; i >= 0; i--) {
    const stack = cargo[i];
    if (stack && !stack.missionId) {
      done(log, `sell ${stack.qty} ${stack.good}`, game.sellGood(i, stack.qty));
    }
  }
}

/**
 * @param {number} fromSystem
 * @param {number} toSystem
 * @returns {number} Jumps on the shortest route; Infinity without one
 */
export function hops(fromSystem, toSystem) {
  return (
    getWormholeGraph(STAR_DATA, WORMHOLE_DATA).getShortestPath(
      fromSystem,
      toSystem
    )?.hops ?? Infinity
  );
}
