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

/**
 * Worst-case per-unit margin of each good on each ordered jump between
 * safe-zone stations (0 Sol, 1 Alpha Centauri, 4 Barnard's Star), as
 * "from->to good". These lock today's worst case per starting route: a change
 * to any entry means a price change reached a starting route. Changing an
 * entry is Ovid's decision (ADR 0020). Sol to Barnard's and Sol to Alpha
 * Centauri electronics and medicine were already guaranteed before regions;
 * regions changed ten entries (before f3d69cd5 → after):
 * 0->1 medicine 20→50, 0->1 electronics 69→92, 0->4 medicine 45→38,
 * 1->0 grain −23→18 (the only loss turned guaranteed), 0->1 grain −60→−102,
 * 0->4 grain −65→−75, 4->0 grain −16→−18, 1->0 medicine −150→−173,
 * 1->0 electronics −142→−172, 4->0 medicine −184→−157.
 * Ore, tritium and parts are unchanged; 0->4 electronics +101 is pre-existing.
 * Medicine is not restricted in the safe zone (only electronics is).
 */
const STARTING_ROUTE_MARGINS = {
  '0->1 grain': -102,
  '0->1 ore': -105,
  '0->1 tritium': -223,
  '0->1 parts': -15,
  '0->1 medicine': 50,
  '0->1 electronics': 92,
  '1->0 grain': 18,
  '1->0 ore': -32,
  '1->0 tritium': -133,
  '1->0 parts': -106,
  '1->0 medicine': -173,
  '1->0 electronics': -172,
  '0->4 grain': -75,
  '0->4 ore': -115,
  '0->4 tritium': -237,
  '0->4 parts': -2,
  '0->4 medicine': 38,
  '0->4 electronics': 101,
  '4->0 grain': -18,
  '4->0 ore': -17,
  '4->0 tritium': -114,
  '4->0 parts': -124,
  '4->0 medicine': -157,
  '4->0 electronics': -185,
};

describe('starting routes', () => {
  const safe = DANGER_CONFIG.ZONES.safe.systems;
  const jumps = WORMHOLE_DATA.flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ]).filter(([a, b]) => safe.includes(a) && safe.includes(b));

  it('keep the worst-case margin of every good on every jump', () => {
    const measured = Object.fromEntries(
      jumps.flatMap(([from, to]) =>
        COMMODITY_TYPES.map((good) => [
          `${from}->${to} ${good}`,
          worstCaseMargin(from, to, good),
        ])
      )
    );
    expect(measured).toEqual(STARTING_ROUTE_MARGINS);
  });
});
