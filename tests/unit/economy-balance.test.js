import { describe, expect, it } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { sweep } from '../balance/sweep.js';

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
