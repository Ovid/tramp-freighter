/**
 * The trader: no missions. Buys where its price memory says a neighbour pays
 * more, and explores when it knows of nothing worth carrying.
 */
import { bestTrade, hasStation, sellAll, tripCost } from '../planning.js';
import { done, payCole, POLICY, upkeep } from '../policy.js';

/** @typedef {import('../policy.js').Game} Game */
/** @typedef {import('../policy.js').Ctx} Ctx */

/**
 * The destination chosen while docked, by career, so the jump goes where the
 * cargo was bought for
 *
 * @type {WeakMap<Ctx, { from: number, to: number }>}
 */
const plans = new WeakMap();

/**
 * Credits free for cargo once this station's upkeep is set aside
 *
 * @param {Game} game
 */
export function budget(game) {
  return Math.max(0, game.getPlayer().credits - upkeep(game));
}

/**
 * The neighbour with the best known trade, net of the trip, per day. Without
 * one, the station not yet seen that is cheapest to reach; then the one
 * seen longest ago; then, with no station next door, the lowest id.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @returns {number}
 */
export function pickDestination(game, ctx) {
  const here = game.getCurrentSystem().id;
  const neighbours = game.getConnectedSystems(here);
  const stations = neighbours.filter(hasStation).sort((a, b) => a - b);
  const space = game.getCargoRemaining();
  const scored = stations
    .map((to) => {
      const profit =
        bestTrade(game, ctx.memory, to, budget(game), space)?.profit ?? 0;
      const net = profit - tripCost(game, to);
      return { to, perDay: net / game.previewJump(to).jumpTime };
    })
    .filter(({ perDay }) => perDay > 0)
    .sort((a, b) => b.perDay - a.perDay || a.to - b.to);
  const best = scored[0]?.to;
  if (best !== undefined) return best;

  // Cheapest first: by lowest id, long, dear jumps break the ship
  const unseen = stations
    .filter((to) => !ctx.memory.get(to))
    .sort((a, b) => tripCost(game, a) - tripCost(game, b) || a - b)[0];
  if (unseen !== undefined) return unseen;
  const stale = [...stations].sort(
    (a, b) =>
      (ctx.memory.get(a)?.day ?? 0) - (ctx.memory.get(b)?.day ?? 0) || a - b
  )[0];
  const fallback = stale ?? Math.min(...neighbours);
  return fallback;
}

/** @typedef {(game: Game, ctx: Ctx) => number} Pick */

/**
 * Plans the next jump with `pick`, for plannedDestination to return, and buys
 * the best known cargo for it. Buys nothing when no cargo is known to profit.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @param {Pick} pick
 */
export function tradeAtStation(game, ctx, pick) {
  const to = pick(game, ctx);
  plans.set(ctx, { from: game.getCurrentSystem().id, to });
  const trade = bestTrade(
    game,
    ctx.memory,
    to,
    budget(game),
    game.getCargoRemaining()
  );
  if (!trade) return;
  const what = `buy ${trade.qty} ${trade.good}`;
  if (!done(ctx.log, what, game.buyGood(trade.good, trade.qty))) return;
  ctx.log(
    `bought ${trade.qty} ${trade.good} for ${to}, expecting ${trade.profit}`
  );
}

/**
 * Where the cargo bought here was bought for; `pick` again when the ship
 * did no business here (no station)
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @param {Pick} pick
 */
export function plannedDestination(game, ctx, pick) {
  const plan = plans.get(ctx);
  return plan?.from === game.getCurrentSystem().id ? plan.to : pick(game, ctx);
}

/**
 * Buys the missing upgrades in POLICY.UPGRADES, in order, stopping at the
 * first that the game refuses or that would leave less than `capital`.
 *
 * @param {Game} game
 * @param {number} capital
 * @param {import('../policy.js').Log} log
 */
export function upgrade(game, capital, log) {
  for (const id of POLICY.UPGRADES) {
    if (game.getShip().upgrades.includes(id)) continue;
    const { cost } = game.getUpgradeDefinition(id);
    if (game.getPlayer().credits - cost < capital) return;
    if (!done(log, `upgrade ${id}`, game.purchaseUpgrade(id))) return;
  }
}

/** @type {import('../harness.js').Bot} */
export const trader = {
  name: 'trader',
  stationBusiness(game, ctx) {
    sellAll(game, ctx.log);
    upgrade(game, POLICY.TRADING_CAPITAL, ctx.log);
    payCole(game, POLICY.TRADING_CAPITAL, ctx.log);
    tradeAtStation(game, ctx, pickDestination);
  },
  chooseDestination(game, ctx) {
    return plannedDestination(game, ctx, pickDestination);
  },
};
