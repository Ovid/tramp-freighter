/**
 * The static measurement of the economy: every station-to-station wormhole
 * jump over one price cycle, with no market events and no saturation. It
 * reads only the game's pricing and mission-pay functions, so the static
 * tests in `make all` catch a change that unbalances them.
 */
import { COMMODITY_TYPES, ECONOMY_CONFIG } from '@game/constants/economy.js';
import {
  MISSION_CARGO_TYPES,
  MISSION_CONFIG,
} from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { TradingSystem } from '@game/game-trading.js';
import {
  generateCargoRun,
  getReachableSystems,
} from '@game/mission-generator.js';
import { calculateDockingFee } from '@game/state/managers/navigation.js';
import {
  calculateBaseFuelCost,
  calculateBaseJumpTime,
  calculateDistanceBetween,
  getFuelPricePerUnit,
} from '@game/utils/navigation-formulas.js';
import { hasStation } from './planning.js';

/** @typedef {import('./policy.js').Game} Game */
/** @typedef {{ from: number, to: number, jumpDays: number, fuelUnits: number }} Jump */
/** @typedef {{ credits: number, hold: number }} Purse */

const KEEP = 1 - COLE_DEBT_CONFIG.STARTING_LIEN_RATE;
const CYCLE_DAYS = ECONOMY_CONFIG.TEMPORAL_WAVE_PERIOD;
const SMALL_PURSE = 5000;
const LARGE_PURSE = 20000;

/** @param {number} id */
function star(id) {
  const found = STAR_DATA.find((s) => s.id === id);
  if (!found) throw new Error(`No star system with id ${id}`);
  return found;
}

/** @type {Map<string, Record<string, number>>} */
const priceCache = new Map();

/**
 * Prices with no market events and no saturation
 *
 * @param {number} systemId
 * @param {number} day
 */
function prices(systemId, day) {
  const key = `${systemId}:${day}`;
  let found = priceCache.get(key);
  if (!found) {
    found = TradingSystem.calculateSystemPrices(star(systemId), day, [], {});
    priceCache.set(key, found);
  }
  return found;
}

/**
 * Guaranteed per-unit profit of buying `good` at `from` and selling at `to`.
 * A station's prices are set only on arrival and after a rescue, and days pass
 * without a jump only through encounters, the emergency patch, and a rescue, so
 * the real sale day is arrival + jump days + any such delays. Treating the buy and sell days as
 * independent across the cycle gives a conservative lower bound on the
 * guaranteed margin.
 *
 * @param {number} from
 * @param {number} to
 * @param {string} good
 * @returns {number}
 */
export function worstCaseMargin(from, to, good) {
  const days = Array.from({ length: CYCLE_DAYS }, (_, d) => d);
  const at = (/** @type {number} */ id, /** @type {number} */ d) =>
    prices(id, d)[good] ?? NaN;
  return (
    Math.min(...days.map((d) => at(to, d))) -
    Math.max(...days.map((d) => at(from, d)))
  );
}

/** @param {number[]} values */
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const hi = sorted[mid] ?? NaN;
  return sorted.length % 2 ? hi : ((sorted[mid - 1] ?? NaN) + hi) / 2;
}

/**
 * Every wormhole between two stations, both directions
 *
 * @param {Game} _game - Unused; the map is the game's static data
 * @returns {Jump[]}
 */
function neighbourJumps(_game) {
  return WORMHOLE_DATA.flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ])
    .filter(([from, to]) => hasStation(from) && hasStation(to))
    .map(([from, to]) => {
      const distance = calculateDistanceBetween(star(from), star(to));
      return {
        from,
        to,
        jumpDays: calculateBaseJumpTime(distance),
        fuelUnits: calculateBaseFuelCost(distance),
      };
    });
}

/**
 * Fuel bought at the origin plus docking at the destination
 *
 * @param {Game} game
 * @param {Jump} jump
 */
function tripCost(game, jump) {
  const fuel = jump.fuelUnits * getFuelPricePerUnit(jump.from, STAR_DATA);
  return fuel + calculateDockingFee(game.getDangerZone(jump.to), 0);
}

/**
 * The widest buy-here, sell-there price gap on this jump today
 *
 * @param {Jump} jump
 * @param {number} day
 */
function bestSpread(jump, day) {
  const here = prices(jump.from, day);
  const there = prices(jump.to, day);
  return Math.max(
    ...COMMODITY_TYPES.map((good) => (there[good] ?? 0) - (here[good] ?? 0))
  );
}

/**
 * Credits per day from the best cargo for this jump, sold at the same day's
 * destination price after Cole's lien on the margin, less fuel and docking.
 * Nothing that profits means an empty hold: the trip cost alone.
 *
 * @param {Game} game
 * @param {Jump} jump
 * @param {number} day
 * @param {Purse} purse
 */
function tradeNetPerDay(game, jump, day, { credits, hold }) {
  const here = prices(jump.from, day);
  const there = prices(jump.to, day);
  let profit = 0;
  for (const good of COMMODITY_TYPES) {
    const buy = here[good] ?? 0;
    const sell = there[good] ?? 0;
    if (!(buy > 0)) continue;
    const qty = Math.min(Math.floor(credits / buy), hold);
    profit = Math.max(profit, qty * (sell - buy) * KEEP);
  }
  return (profit - tripCost(game, jump)) / jump.jumpDays;
}

/**
 * The real generator's legal cargo run on this jump. Its rng is scripted:
 * the first draw lands on this destination, the second on legal cargo.
 *
 * @param {Game} game
 * @param {Jump} jump
 */
function oneJumpRun(game, jump) {
  const reachable = getReachableSystems(
    jump.from,
    WORMHOLE_DATA,
    MISSION_CONFIG.MAX_MISSION_HOPS,
    STAR_DATA
  );
  /** @param {{ hopCount: number }} r */
  const weight = (r) => 1 / (r.hopCount * r.hopCount);
  const total = reachable.reduce((sum, r) => sum + weight(r), 0);
  let before = 0;
  for (const r of reachable) {
    if (r.systemId === jump.to) break;
    before += weight(r);
  }
  const target = reachable.find((r) => r.systemId === jump.to);
  if (!target) throw new Error(`${jump.to} is not next to ${jump.from}`);
  const draws = [(before + weight(target) / 2) / total, 1 - Number.EPSILON];
  const run = generateCargoRun(
    jump.from,
    STAR_DATA,
    WORMHOLE_DATA,
    game.getDangerZone(jump.from),
    () => draws.shift() ?? 0,
    (id) => game.getDangerZone(id)
  );
  const legal = /** @type {readonly string[]} */ (MISSION_CARGO_TYPES.legal);
  if (
    run?.requirements.destination !== jump.to ||
    !legal.includes(run.missionCargo?.good ?? '')
  ) {
    throw new Error('generateCargoRun no longer draws in the scripted order');
  }
  return run;
}

/**
 * Credits per day from one legal cargo run on this jump, after the lien,
 * fuel and docking
 *
 * @param {Game} game
 * @param {Jump} jump
 */
function missionNetPerDay(game, jump) {
  const reward = oneJumpRun(game, jump).rewards.credits;
  return (reward * KEEP - tripCost(game, jump)) / jump.jumpDays;
}

/**
 * How far destination prices move during the jump, as a share of the best
 * spread: noise against signal. Every good's move counts, since a captain
 * plans on prices seen before setting out.
 *
 * @param {Game} game
 */
function driftShare(game) {
  const moves = [];
  const spreads = [];
  for (const jump of neighbourJumps(game)) {
    for (let day = 0; day < CYCLE_DAYS; day++) {
      const before = prices(jump.to, day);
      const after = prices(jump.to, day + jump.jumpDays);
      for (const good of COMMODITY_TYPES) {
        moves.push(Math.abs((after[good] ?? 0) - (before[good] ?? 0)));
      }
      spreads.push(bestSpread(jump, day));
    }
  }
  return median(moves) / median(spreads);
}

/**
 * Returns median credits per day: for trading, of the best neighbour from each
 * station each day, with a small and a large purse; for missions, of one cargo
 * run on every jump. `driftShare` is a ratio, not credits.
 *
 * @param {Game} game
 * @param {{ hold?: number }} [opts] - Cargo hold; the game's ship by default
 */
export function sweep(game, { hold = game.getShip().cargoCapacity } = {}) {
  const jumps = neighbourJumps(game);
  const origins = Map.groupBy(jumps, (jump) => jump.from);
  /** @param {number} credits */
  const tradeMedian = (credits) =>
    median(
      [...origins.values()].flatMap((from) =>
        Array.from({ length: CYCLE_DAYS }, (_, day) =>
          Math.max(
            ...from.map((jump) =>
              tradeNetPerDay(game, jump, day, { credits, hold })
            )
          )
        )
      )
    );
  return {
    tradeMedian5k: tradeMedian(SMALL_PURSE),
    tradeMedian20k: tradeMedian(LARGE_PURSE),
    missionMedian: median(jumps.map((jump) => missionNetPerDay(game, jump))),
    driftShare: driftShare(game),
  };
}
