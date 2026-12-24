/**
 * The skilled mixed operator: trades like the trader, takes the jobs going
 * where that trade goes when they pay more than the hold space they take,
 * and fills the rest of the hold with trade.
 */
import { doMissions } from './courier.js';
import {
  budget,
  pickDestination as pickTrade,
  plannedDestination,
  tradeAtStation,
  upgrade,
} from './trader.js';
import {
  bestTrade,
  bestUnitProfit,
  hasStation,
  hops,
  jobNet,
  jobSpace,
  nextHop,
  sellAll,
  travelDays,
  tripCost,
} from '../planning.js';
import { payCole, POLICY } from '../policy.js';

/** @typedef {import('../policy.js').Game} Game */
/** @typedef {import('../policy.js').Ctx} Ctx */

/**
 * The neighbour worth most per day: job pay brought a hop closer plus the
 * best known trade, net of the trip. A job short of spare days comes first.
 * When no neighbour nets a profit, heads for the job due soonest or, with no
 * job, picks as the trader does.
 *
 * @param {Game} game
 * @param {Ctx} ctx
 * @returns {number}
 */
function pickDestination(game, ctx) {
  const here = game.getCurrentSystem().id;
  const today = game.getDaysElapsed();
  const jobs = game.getActiveMissions();
  const due = [...jobs].sort(
    (a, b) => (a.deadlineDay ?? Infinity) - (b.deadlineDay ?? Infinity)
  )[0];
  if (due) {
    const to = due.requirements.destination;
    const slack = (due.deadlineDay ?? Infinity) - today - travelDays(here, to);
    if (slack < POLICY.DEADLINE_SLACK_DAYS) return nextHop(game, to);
  }

  // A job's pay is shared over its jumps, so one step closer earns a share
  /** @type {Map<number, number>} */
  const jobPay = new Map();
  for (const job of jobs) {
    const to = job.requirements.destination;
    const hop = nextHop(game, to);
    const share = jobNet(game, job) / hops(here, to);
    jobPay.set(hop, (jobPay.get(hop) ?? 0) + share);
  }
  const space = game.getCargoRemaining();
  const best = game
    .getConnectedSystems(here)
    .filter((to) => hasStation(to) || jobPay.has(to))
    .map((to) => {
      const trade = bestTrade(game, ctx.memory, to, budget(game), space);
      const net =
        (jobPay.get(to) ?? 0) + (trade?.profit ?? 0) - tripCost(game, to);
      return { to, perDay: net / game.previewJump(to).jumpTime };
    })
    .filter(({ perDay }) => perDay > 0)
    .sort((a, b) => b.perDay - a.perDay || a.to - b.to)[0];
  if (best) return best.to;
  return due
    ? nextHop(game, due.requirements.destination)
    : pickTrade(game, ctx);
}

/** @type {import('../harness.js').Bot} */
export const mixed = {
  name: 'mixed',
  stationBusiness(game, ctx) {
    sellAll(game, ctx.log);
    // A job rides along on the trip trade would make anyway: one that sends
    // the ship elsewhere costs its trip, and jobs pay little over that
    const heading = pickTrade(game, ctx);
    doMissions(
      game,
      (job) =>
        job.requirements.destination === heading &&
        jobNet(game, job) >=
          jobSpace(job) * bestUnitProfit(game, ctx.memory, heading),
      ctx.log
    );
    upgrade(game, POLICY.TRADING_CAPITAL, ctx.log);
    payCole(game, POLICY.TRADING_CAPITAL, ctx.log);
    tradeAtStation(game, ctx, pickDestination);
  },
  chooseDestination(game, ctx) {
    return plannedDestination(game, ctx, pickDestination);
  },
};
