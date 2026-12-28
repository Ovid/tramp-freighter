import { describe, expect, it } from 'vitest';
import { BANDS, checkBands } from '../balance/bands.js';
import { formatTable, summarize } from '../balance/report.js';

/** @typedef {import('../balance/harness.js').CareerResult} CareerResult */

/**
 * @param {string} bot
 * @param {number} i
 * @param {Partial<CareerResult>} [overrides]
 * @returns {CareerResult}
 */
function career(bot, i, overrides = {}) {
  return {
    seed: `s${i}`,
    bot,
    payoffDay: null,
    victoryDay: null,
    startNetWorth: -95000,
    netWorth: { 60: -90000, 150: -80000, 300: -60000 },
    debt: { 60: 100000, 150: 100000, 300: 100000 },
    stall: null,
    coleDraws: 0,
    shipLosses: 0,
    lastDay: 300,
    log: [],
    ...overrides,
  };
}

/**
 * Ten careers per bot, every one meeting its band
 *
 * @returns {CareerResult[]}
 */
function passing() {
  return Array.from({ length: 10 }, (_, i) => [
    career('mixed', i, { payoffDay: BANDS.mixed.payoffMedian[0] + 10 + i }),
    career('courier', i),
    career('trader', i, {
      payoffDay: BANDS.trader.payoffMedian[0] + 5 + i,
    }),
    career('chaser', i, { payoffDay: BANDS.chaser.payoffMedian[0] + 5 + i }),
    career('rescued', i, { payoffDay: BANDS.rescued.by - i }),
  ]).flat();
}

describe('balance report', () => {
  it('summarizes payoff days among payers, and the payoff rate', () => {
    const results = [
      career('mixed', 0, { payoffDay: 100 }),
      career('mixed', 1, { payoffDay: 140 }),
      career('mixed', 2, { payoffDay: 120 }),
      career('mixed', 3),
    ];

    const mixed = summarize(results).mixed;

    expect(mixed?.runs).toBe(4);
    expect(mixed?.payoff.median).toBe(120);
    expect(mixed?.payoff.p10).toBe(100);
    expect(mixed?.payoff.p90).toBe(140);
    expect(mixed?.payoffRate).toBe(0.75);
  });

  it('counts stalls and Cole draws, and names the stalled seeds', () => {
    const results = [
      career('trader', 0, { stall: { day: 90, reason: 'idle' }, coleDraws: 3 }),
      career('trader', 1, { coleDraws: 1 }),
      career('trader', 2, { coleDraws: 2 }),
    ];

    const trader = summarize(results).trader;

    expect(trader?.stalls).toEqual(['s0']);
    expect(trader?.coleDraws).toEqual({ total: 6, median: 2 });
  });

  it('names the seeds outside p10–p90 as outliers', () => {
    const results = Array.from({ length: 11 }, (_, i) =>
      career('courier', i, {
        netWorth: { 60: 0, 150: i * 1000, 300: 0 },
      })
    );

    expect(summarize(results).courier?.outliers).toEqual(['s0', 's10']);
  });

  it('formats a table with a row per bot', () => {
    const table = formatTable(summarize(passing()));

    expect(table).toMatch(/mixed/);
    expect(table).toMatch(/courier/);
    expect(table).toMatch(/trader/);
  });

  it('passes careers that meet every band', () => {
    expect(checkBands(summarize(passing()), BANDS)).toEqual([]);
  });

  it('fails a mixed bot that pays off too late', () => {
    const results = passing().map((r) =>
      r.bot === 'mixed'
        ? { ...r, payoffDay: BANDS.mixed.payoffMedian[1] + 20 }
        : r
    );

    expect(checkBands(summarize(results), BANDS)).toEqual([
      expect.stringMatching(/^mixed: median payoff/),
    ]);
  });

  it.each(/** @type {const} */ (['mixed', 'trader', 'chaser']))(
    'fails a %s that pays off too early',
    (bot) => {
      const early = BANDS[bot].payoffMedian[0] - 1;
      const results = passing().map((r) =>
        r.bot === bot ? { ...r, payoffDay: early } : r
      );

      expect(checkBands(summarize(results), BANDS)).toEqual([
        expect.stringMatching(new RegExp(`^${bot}: median payoff ${early}`)),
      ]);
    }
  );

  it('fails a courier that gets rich', () => {
    const results = passing().map((r) =>
      r.bot === 'courier'
        ? { ...r, payoffDay: 120, debt: { 60: 50000, 150: 0, 300: 0 } }
        : r
    );

    expect(checkBands(summarize(results), BANDS)).toEqual([
      expect.stringMatching(/^courier: debt at 150/),
      expect.stringMatching(/^courier: paid off by 150/),
    ]);
  });

  it('fails a trader whose net worth falls by day 60', () => {
    const results = passing().map((r) =>
      r.bot === 'trader' ? { ...r, netWorth: { ...r.netWorth, 60: -99000 } } : r
    );

    expect(checkBands(summarize(results), BANDS)).toEqual([
      expect.stringMatching(/^trader: net worth at 60/),
    ]);
  });

  it('fails any bot that stalls too often', () => {
    const results = passing().map((r) =>
      r.bot === 'courier' && r.seed < 's5'
        ? { ...r, stall: /** @type {const} */ ({ day: 50, reason: 'idle' }) }
        : r
    );

    expect(checkBands(summarize(results), BANDS)).toContainEqual(
      expect.stringMatching(/^courier: stall rate/)
    );
  });

  it('fails a bot that loses too many ships', () => {
    // One career in ten: a second loss in the same career doesn't count again
    const results = passing().map((r) =>
      r.bot === 'trader' && r.seed === 's1' ? { ...r, shipLosses: 2 } : r
    );

    expect(summarize(results).trader?.lossRate).toBe(0.1);
    expect(checkBands(summarize(results), BANDS)).toEqual([
      expect.stringMatching(/^trader: ship loss rate 0.1/),
    ]);
  });

  it('fails when too few rescued careers pay Cole off in time', () => {
    const late = passing().map((r) =>
      r.bot === 'rescued' && r.seed < 's3'
        ? { ...r, payoffDay: BANDS.rescued.by + 1 }
        : r
    );

    expect(checkBands(summarize(late), BANDS)).toEqual([
      expect.stringMatching(/^rescued: 0.7 paid off by 500/),
    ]);
  });
});
