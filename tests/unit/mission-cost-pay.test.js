import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MISSION_CARGO_TYPES,
  MISSION_CONFIG,
} from '@game/constants/missions.js';
import { NAVIGATION_CONFIG } from '@game/constants/navigation.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import {
  generateCargoRun,
  getReachableSystems,
  routeCostFloor,
} from '@game/mission-generator.js';
import { seededFallback } from '@game/utils/seeded-random.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const KEEP = 1 - COLE_DEBT_CONFIG.STARTING_LIEN_RATE;
/** @type {readonly string[]} */
const ILLEGAL = MISSION_CARGO_TYPES.illegal;

/**
 * Cargo runs from Sol to safe systems with no route history, over many
 * seeds, each with its route's hop count and cost floor
 *
 * @param {number} count
 */
function runsFromSol(count) {
  const reach = getReachableSystems(SOL, WORMHOLE_DATA, 3, STAR_DATA);
  return Array.from({ length: count }, (_, i) => {
    const run = generateCargoRun(
      SOL,
      STAR_DATA,
      WORMHOLE_DATA,
      'safe',
      seededFallback(`pay-${i}`),
      () => 'safe'
    );
    if (!run) throw new Error('No run from Sol');
    const to = run.requirements.destination;
    const route = reach.find((r) => r.systemId === to);
    if (!route) throw new Error(`No route to ${to}`);
    const floor = routeCostFloor(
      SOL,
      to,
      route.travelDays,
      'safe',
      STAR_DATA,
      WORMHOLE_DATA
    );
    return { run, hops: route.hopCount, floor };
  });
}

describe('cost-based mission pay', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('refuses to price a route that does not exist', () => {
    // Two stars with no wormhole between them: pricing no fuel would hide it
    expect(() => routeCostFloor(SOL, 1, 1, 'safe', STAR_DATA, [])).toThrow(
      /No route/
    );
  });

  // By hand, on stars placed 5 and 8 light-years from Sol. A jump burns 10 fuel
  // and 2 more a light-year, at 30 credits a unit out there; the starting debt
  // costs 100 credits a day.
  it('prices a route as its fuel, docking, and interest', () => {
    const { LY_PER_UNIT } = NAVIGATION_CONFIG;
    const stars = [0, 5, 8].map((lightYears, i) => ({
      id: i === 0 ? SOL : 100 + i,
      x: lightYears / LY_PER_UNIT,
      y: 0,
      z: 0,
    }));
    const lanes = [
      [SOL, 101],
      [101, 102],
    ];

    // 20 fuel for 600, 150 docking, 500 interest
    expect(routeCostFloor(SOL, 101, 5, 'contested', stars, lanes)).toBeCloseTo(
      1250
    );
    // 20 + 16 fuel for 1,080, 50 docking, 700 interest
    expect(routeCostFloor(SOL, 102, 7, 'dangerous', stars, lanes)).toBeCloseTo(
      1830
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('one legal one-jump run pays its route cost, grossed up for the lien', () => {
    const legal = runsFromSol(50).filter(
      ({ run, hops }) =>
        hops === 1 && !ILLEGAL.includes(run.missionCargo?.good ?? '')
    );
    expect(legal.length).toBeGreaterThan(0);

    for (const { run, floor } of legal) {
      expect(run.rewards.credits).toBe(
        Math.ceil((floor * MISSION_CONFIG.CARGO_RUN_MARKUP) / KEEP)
      );
    }
  });

  it('illegal runs pay the illegal multiplier', () => {
    const illegal = runsFromSol(80).filter(({ run }) =>
      ILLEGAL.includes(run.missionCargo?.good ?? '')
    );
    expect(illegal.length).toBeGreaterThan(0);

    for (const { run, floor } of illegal) {
      expect(run.rewards.credits).toBe(
        Math.ceil(
          (floor *
            MISSION_CONFIG.CARGO_RUN_MARKUP *
            MISSION_CONFIG.CARGO_RUN_ILLEGAL_MULTIPLIER) /
            KEEP
        )
      );
    }
  });

  it('longer routes pay more', () => {
    const reach = getReachableSystems(SOL, WORMHOLE_DATA, 3, STAR_DATA);
    const floorOf = (/** @type {number} */ to) => {
      const route = reach.find((r) => r.systemId === to);
      if (!route) throw new Error(`No route to ${to}`);
      return routeCostFloor(
        SOL,
        to,
        route.travelDays,
        'safe',
        STAR_DATA,
        WORMHOLE_DATA
      );
    };
    const byHops = [1, 2, 3].map((hops) => {
      const floors = reach
        .filter((r) => r.hopCount === hops)
        .map((r) => floorOf(r.systemId));
      return floors.reduce((a, b) => a + b, 0) / floors.length;
    });

    expect(byHops[1]).toBeGreaterThan(byHops[0] ?? Infinity);
    expect(byHops[2]).toBeGreaterThan(byHops[1] ?? Infinity);
  });

  it("pay does not depend on the player's ship or live debt", () => {
    const plain = createRealGame({ seed: 'pay-ship' });
    const worn = createRealGame({ seed: 'pay-ship' });
    worn.updateShipCondition(40, 30, 50);
    worn.setDebt(20000);

    const rewards = (/** @type {typeof plain} */ game) =>
      game.refreshMissionBoard().map((job) => job.rewards.credits);

    expect(rewards(worn)).toEqual(rewards(plain));
  });

  it('a board generated before the change keeps its stored reward on load', () => {
    const played = createRealGame({ seed: 'pay-save' });
    played.refreshMissionBoard();
    const raw = JSON.parse(JSON.stringify(played.getState()));
    raw.missions.board[0].rewards.credits = 2625;

    const loaded = createRealGame({ seed: 'pay-save' });
    loaded.restoreState(raw);

    expect(loaded.refreshMissionBoard()[0]?.rewards.credits).toBe(2625);
  });
});
