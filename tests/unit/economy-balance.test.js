import { describe, expect, it } from 'vitest';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { DANGER_CONFIG } from '@game/constants/danger.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';
import { sweep, worstCaseMargin } from '../balance/sweep.js';

// Tuned values are in docs/balance-log.md
/** Tuned at 0.32, about 20% below; above this, noise drowns the spread */
const DRIFT_SHARE_MAX = 0.4;
/** Tuned at +7.5 a day: one job alone covers fuel and docking, not interest.
 * Mission net is a small difference of large sums, so these limits are
 * measured in markup: the floor fails below about 0.68 (tuned 0.7)... */
const MISSION_FLOOR = 0;
/** ...and the ceiling above about 0.77, just past 0.75, which the log
 * records as still meeting the courier's day-150 debt band (it was +126 a
 * day before the retune) */
const MISSION_CEILING = 30;

describe('economy balance', () => {
  const result = sweep(createRealGame());

  it('trade pays at 5,000 credits', () => {
    expect(result.tradeMedian5k).toBeGreaterThan(0);
  });

  it('one mission earns less than trading at 20,000 credits', () => {
    expect(result.missionMedian).toBeLessThan(result.tradeMedian20k);
  });

  it('one mission keeps you afloat, not rich', () => {
    expect(result.missionMedian).toBeGreaterThan(MISSION_FLOOR);
    expect(result.missionMedian).toBeLessThan(MISSION_CEILING);
  });

  it('price drift stays below the spread', () => {
    expect(result.driftShare).toBeLessThan(DRIFT_SHARE_MAX);
  });
});

/** Measured maximum with regions in: Sol to Barnard's Star electronics, +101
 * a unit guaranteed. Raising it is Ovid's decision (ADR 0020). */
const STARTING_ROUTE_MARGIN_CAP = 101;

describe('starting routes', () => {
  const safe = DANGER_CONFIG.ZONES.safe.systems;
  const jumps = WORMHOLE_DATA.flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ]).filter(([a, b]) => safe.includes(a) && safe.includes(b));

  it('never guarantee more than STARTING_ROUTE_MARGIN_CAP', () => {
    for (const [from, to] of jumps) {
      for (const good of COMMODITY_TYPES) {
        const m = worstCaseMargin(from, to, good);
        expect(m).toBeLessThanOrEqual(STARTING_ROUTE_MARGIN_CAP);
      }
    }
  });

  it('measures the Alpha Centauri to Sol grain margin as 18', () => {
    expect(worstCaseMargin(1, 0, 'grain')).toBe(18);
  });
});
