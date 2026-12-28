/**
 * Plays one seeded career on the real starmap with a bot, through the
 * GameCoordinator only, and reports how it went.
 */
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { createRealGame } from '../test-utils.js';
import {
  canJump,
  netWorth,
  POLICY,
  resolveOpenEvents,
  survive,
} from './policy.js';
import { createPriceMemory, steadyPrices, withSpikes } from './price-memory.js';

/** @typedef {import('./policy.js').Game} Game */
/** @typedef {import('./policy.js').Ctx} Ctx */
/**
 * @typedef {object} Bot
 * @property {string} name
 * @property {(game: Game, ctx: Ctx) => void} stationBusiness - Called only
 *   while docked
 * @property {(game: Game, ctx: Ctx) => number} chooseDestination - A system id;
 *   if the ship can't jump there, the harness takes the cheapest jump instead
 * @property {boolean} [readsEvents] - Its memory shows event prices at visited
 *   stations (withSpikes)
 */
/** @typedef {60|150|300} SampleDay */
/**
 * @typedef {object} CareerResult
 * @property {string} seed
 * @property {string} bot
 * @property {number|null} payoffDay - First day the debt was 0
 * @property {number|null} victoryDay - First day of debt 0 and the victory credits
 * @property {number} startNetWorth - Before the first day's business
 * @property {Record<SampleDay, number|null>} netWorth - At the first dock on or
 *   after each day; null if the career ended before one
 * @property {Record<SampleDay, number|null>} debt - Sampled with netWorth
 * @property {{ day: number, reason: 'stranded'|'idle' }|null} stall
 * @property {number} coleDraws
 * @property {number} shipLosses - Without the one rescueOnDay forces
 * @property {number} lastDay
 * @property {string[]} log
 */

/** Shown as 1%, and gone after the shortest jump */
const WRECKED_HULL = 0.6;

/** @type {SampleDay[]} */
const SAMPLE_DAYS = [60, 150, 300];

/**
 * @param {Game} game
 * @returns {number|null} The cheapest neighbour in reach, null when none is
 */
function cheapestJump(game) {
  const reachable = game
    .getConnectedSystems(game.getCurrentSystem().id)
    .filter((to) => canJump(game, to))
    .map((to) => ({ to, preview: game.previewJump(to) }))
    .sort((a, b) => a.preview.fuelCost - b.preview.fuelCost || a.to - b.to);
  return reachable[0]?.to ?? null;
}

/**
 * Plays until victory, a stall, or the first arrival on or after `maxDays`.
 * Throws if the game refuses a jump its preview allowed.
 *
 * @param {{ seed: string, bot: Bot, maxDays?: number, rescueOnDay?: number }} options -
 *   `rescueOnDay` wrecks the ship on the first jump on or after that day, to
 *   show what a rescue does to a career
 * @returns {Promise<CareerResult>}
 */
export async function runCareer({
  seed,
  bot,
  maxDays = 300,
  rescueOnDay = Infinity,
}) {
  const game = createRealGame({ seed });
  game.setJumpAnimator(async () => {});
  /** @type {string[]} */
  const log = [];
  const memory = createPriceMemory();
  /** @type {Ctx} */
  const ctx = {
    memory: bot.readsEvents ? withSpikes(game, memory) : memory,
    log: (entry) => log.push(`d${game.getDaysElapsed()} ${entry}`),
    coleDraws: 0,
  };
  /** @type {CareerResult} */
  const result = {
    seed,
    bot: bot.name,
    payoffDay: null,
    victoryDay: null,
    startNetWorth: netWorth(game),
    netWorth: { 60: null, 150: null, 300: null },
    debt: { 60: null, 150: null, 300: null },
    stall: null,
    coleDraws: 0,
    shipLosses: 0,
    lastDay: 0,
    log,
  };
  let earned = game.getStatsSnapshot().creditsEarned;
  let lastProgressDay = 0;
  let rescueDue = rescueOnDay;
  /** @param {'stranded'|'idle'} reason */
  const stall = (reason) => {
    result.stall = { day: game.getDaysElapsed(), reason };
    const { hull, engine, lifeSupport, fuel } = game.getShip();
    ctx.log(
      `stall: ${reason} at ${game.getCurrentSystem().id}, credits ${game.getPlayer().credits}, ` +
        `fuel ${fuel}, hull ${hull}, engine ${engine}, life support ${lifeSupport}`
    );
  };

  // The event behind the prices fixed on arrival, or after a rescue. Resolving
  // an encounter can pass days, and by the time the ship docks another event
  // may be on.
  let pricedUnder = game.getActiveEventForSystem(game.getCurrentSystem().id);
  resolveOpenEvents(game, ctx.log);
  for (;;) {
    const day = game.getDaysElapsed();
    if (game.isDocked()) {
      const here = game.getCurrentSystem().id;
      memory.record(
        here,
        day,
        steadyPrices(
          game.getCurrentSystemPrices(),
          pricedUnder,
          // Not ctx.memory, which may show an event price as the one before it
          memory.get(here)?.prices
        )
      );
      for (const sample of SAMPLE_DAYS) {
        if (day >= sample && result.netWorth[sample] === null) {
          result.netWorth[sample] = netWorth(game);
          result.debt[sample] = game.getDebtInfo().debt;
        }
      }
      bot.stationBusiness(game, ctx);
      resolveOpenEvents(game, ctx.log);
    }

    const { debt } = game.getDebtInfo();
    if (debt === 0 && result.payoffDay === null) result.payoffDay = day;
    if (
      (debt === 0 &&
        game.getPlayer().credits >= ENDGAME_CONFIG.VICTORY_CREDITS) ||
      game.getState().meta.victory
    ) {
      result.victoryDay = day;
      break;
    }
    if (day >= maxDays) break;

    const nowEarned = game.getStatsSnapshot().creditsEarned;
    if (nowEarned > earned) {
      earned = nowEarned;
      lastProgressDay = day;
    } else if (day - lastProgressDay >= POLICY.IDLE_STALL_DAYS) {
      stall('idle');
      break;
    }
    if (survive(game, ctx) === 'stranded') {
      stall('stranded');
      break;
    }

    const wanted = bot.chooseDestination(game, ctx);
    const to = canJump(game, wanted) ? wanted : cheapestJump(game);
    if (to !== wanted) ctx.log(`cannot jump to ${wanted}; taking ${to}`);
    if (to === null) {
      stall('stranded');
      break;
    }
    if (game.isDocked()) game.undock();
    const wrecked = day >= rescueDue;
    if (wrecked) {
      rescueDue = Infinity;
      // The band asks whether a career recovers, so an earlier payoff is no answer
      result.payoffDay = null;
      const { engine, lifeSupport } = game.getShip();
      game.updateShipCondition(WRECKED_HULL, engine, lifeSupport);
    }
    const jump = await game.executeJump(to);
    if (!jump.success) throw new Error(`Jump to ${to} refused: ${jump.reason}`);
    pricedUnder = game.getActiveEventForSystem(to);
    resolveOpenEvents(game, ctx.log);
    if (game.getShipLoss()) {
      pricedUnder = game.getActiveEventForSystem(to);
      if (!wrecked) result.shipLosses++;
      game.acknowledgeShipLoss();
      ctx.log(wrecked ? 'wrecked on purpose' : 'lost the ship');
    }
    game.dock();
    resolveOpenEvents(game, ctx.log);
  }
  result.coleDraws = ctx.coleDraws;
  result.lastDay = game.getDaysElapsed();
  return result;
}
