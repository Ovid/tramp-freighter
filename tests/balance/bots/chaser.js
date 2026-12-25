/**
 * The event chaser: the trader, except that it also reads Market Data for the
 * spikes market events make at stations it has visited, as a player does, and
 * will risk customs to sell into one. Comparing the two shows how much of a
 * career's speed comes from events.
 *
 * It looks one jump ahead, so it misses a spike two jumps away that a player
 * would fetch cargo for: read its results as a floor, not a ceiling.
 */
import { sellAll } from '../planning.js';
import { payCole, POLICY } from '../policy.js';
import { pickDestination, tradeAtStation, trader, upgrade } from './trader.js';

// Enough to trade as the trader does and still risk customs for a spike
const RESERVE = POLICY.TRADING_CAPITAL + POLICY.SMUGGLING_RESERVE;

/** @type {import('../harness.js').Bot} */
export const chaser = {
  ...trader,
  name: 'chaser',
  readsEvents: true,
  stationBusiness(game, ctx) {
    sellAll(game, ctx.log);
    upgrade(game, RESERVE, ctx.log);
    payCole(game, RESERVE, ctx.log);
    tradeAtStation(game, ctx, pickDestination);
  },
};
