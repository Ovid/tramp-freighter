/**
 * The targets `make balance` checks. They are harness constants, not game
 * constants. The trader's and chaser's payoff medians are the pace Ovid chose;
 * the mixed bot's is fitted to the one measured in docs/balance-log.md.
 */
import { NEW_GAME_DEFAULTS } from '@game/constants/game.js';
import { percentile } from './report.js';

/** @typedef {import('./report.js').Summary} Summary */

export const SEEDS = Array.from({ length: 30 }, (_, i) => `balance-${i}`);

export const BANDS = {
  mixed: {
    payoffMedian: /** @type {[number, number]} */ ([145, 175]),
    minRate: 0.8,
    /** The rate is checked this long after the band's upper end */
    rateGraceDays: 50,
  },
  courier: {
    /** Either way from the starting debt, as a share of it */
    debtAt150Within: 0.15,
    minNoStallRate: 0.9,
    maxPaidBy150Rate: 0.1,
  },
  trader: {
    netWorth60AboveStart: true,
    payoffMedian: /** @type {[number, number]} */ ([160, 180]),
  },
  chaser: { payoffMedian: /** @type {[number, number]} */ ([130, 150]) },
  /** The mixed bot, its ship wrecked on the first jump on or after `day` */
  rescued: { day: 100, by: 500, minRate: 0.8 },
  /** A rate has to stay below `maxLossRate`, not reach it */
  all: { maxStallRate: 0.1, maxLossRate: 0.05 },
};

/**
 * Median payoff day over every career, counting one that never paid off as
 * never, so a few early payers can't pass a band alone
 *
 * @param {(number|null)[]} days
 */
function medianPayoff(days) {
  return percentile(
    days.map((d) => d ?? Infinity),
    0.5
  );
}

/**
 * @param {(number|null)[]} days
 * @param {number} by
 */
function rateBy(days, by) {
  return days.filter((d) => d !== null && d <= by).length / days.length;
}

/**
 * @param {Summary} summary
 * @param {typeof BANDS} bands
 * @returns {string[]} The bands missed; empty when all pass
 */
export function checkBands(summary, bands) {
  /** @type {string[]} */
  const missed = [];
  const { mixed, courier, trader, rescued } = summary;

  for (const bot of /** @type {const} */ (['mixed', 'trader', 'chaser'])) {
    const s = summary[bot];
    if (!s) continue;
    const [from, to] = bands[bot].payoffMedian;
    const median = medianPayoff(s.payoffDays) ?? Infinity;
    if (median < from || median > to) {
      missed.push(`${bot}: median payoff ${median}, want ${from}–${to}`);
    }
  }

  if (mixed) {
    const by = bands.mixed.payoffMedian[1] + bands.mixed.rateGraceDays;
    const rate = rateBy(mixed.payoffDays, by);
    if (rate < bands.mixed.minRate) {
      missed.push(
        `mixed: ${rate} paid off by ${by}, want ${bands.mixed.minRate}`
      );
    }
  }

  if (rescued) {
    const { by, minRate } = bands.rescued;
    const rate = rateBy(rescued.payoffDays, by);
    if (rate < minRate) {
      missed.push(`rescued: ${rate} paid off by ${by}, want ${minRate}`);
    }
  }

  if (courier) {
    const start = NEW_GAME_DEFAULTS.STARTING_DEBT;
    const debt = courier.debt[150].median;
    if (
      debt === null ||
      Math.abs(debt - start) > start * bands.courier.debtAt150Within
    ) {
      missed.push(
        `courier: debt at 150 ${debt}, want ${start} ± ${bands.courier.debtAt150Within * 100}%`
      );
    }
    const paidBy150 = rateBy(courier.payoffDays, 150);
    if (paidBy150 > bands.courier.maxPaidBy150Rate) {
      missed.push(
        `courier: paid off by 150 ${paidBy150}, want at most ${bands.courier.maxPaidBy150Rate}`
      );
    }
    const noStall = 1 - courier.stalls.length / courier.runs;
    if (noStall < bands.courier.minNoStallRate) {
      missed.push(
        `courier: no-stall rate ${noStall}, want ${bands.courier.minNoStallRate}`
      );
    }
  }

  if (trader) {
    const start = percentile(trader.startNetWorth, 0.5) ?? 0;
    const at60 = trader.netWorth[60].median;
    if (bands.trader.netWorth60AboveStart && (at60 === null || at60 <= start)) {
      missed.push(`trader: net worth at 60 ${at60}, want above ${start}`);
    }
  }

  for (const [bot, s] of Object.entries(summary)) {
    const rate = s.stalls.length / s.runs;
    if (rate > bands.all.maxStallRate) {
      missed.push(
        `${bot}: stall rate ${rate}, want at most ${bands.all.maxStallRate}`
      );
    }
    if (s.lossRate >= bands.all.maxLossRate) {
      missed.push(
        `${bot}: ship loss rate ${s.lossRate}, want below ${bands.all.maxLossRate}`
      );
    }
  }
  return missed;
}
