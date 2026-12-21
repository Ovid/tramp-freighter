/**
 * The trader: no missions. Buys where its price memory says a neighbour pays
 * more, and explores when it knows of nothing worth carrying.
 */
import { bestTrade, hasStation, sellAll, tripCost } from '../planning.js';
import { payCole, POLICY, upkeep } from '../policy.js';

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
function budget(game) {
  return Math.max(0, game.getPlayer().credits - upkeep(game));
}

/**
 * The neighbour with the best known trade, net of the trip, per day. Without
 * one, the lowest-id station not yet seen; then the one seen longest ago.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @returns {number}
 */
function pickDestination(game, ctx) {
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

  const unseen = stations.find((to) => !ctx.memory.get(to));
  if (unseen !== undefined) return unseen;
  const stale = [...stations].sort(
    (a, b) =>
      (ctx.memory.get(a)?.day ?? 0) - (ctx.memory.get(b)?.day ?? 0) || a - b
  )[0];
  const fallback = stale ?? Math.min(...neighbours);
  return fallback;
}

/**
 * Plans the next jump and buys the best known cargo for it
 *
 * @param {Game} game
 * @param {Ctx} ctx
 */
function tradeAtStation(game, ctx) {
  const to = pickDestination(game, ctx);
  plans.set(ctx, { from: game.getCurrentSystem().id, to });
  const trade = bestTrade(
    game,
    ctx.memory,
    to,
    budget(game),
    game.getCargoRemaining()
  );
  if (!trade) return;
  game.buyGood(trade.good, trade.qty);
  ctx.log(
    `bought ${trade.qty} ${trade.good} for ${to}, expecting ${trade.profit}`
  );
}

/**
 * Buys the next upgrade in POLICY.UPGRADES while it leaves `capital`
 *
 * @param {Game} game
 * @param {number} capital
 */
function upgrade(game, capital) {
  for (const id of POLICY.UPGRADES) {
    if (game.getShip().upgrades.includes(id)) continue;
    const { cost } = game.getUpgradeDefinition(id);
    if (game.getPlayer().credits - cost < capital) return;
    game.purchaseUpgrade(id);
  }
}

/** @type {import('../harness.js').Bot} */
export const trader = {
  name: 'trader',
  stationBusiness(game, ctx) {
    sellAll(game);
    upgrade(game, POLICY.TRADING_CAPITAL);
    payCole(game, POLICY.TRADING_CAPITAL);
    tradeAtStation(game, ctx);
  },
  chooseDestination(game, ctx) {
    const plan = plans.get(ctx);
    return plan?.from === game.getCurrentSystem().id
      ? plan.to
      : pickDestination(game, ctx);
  },
};
