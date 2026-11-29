import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  generateCargoRun,
  generatePassengerMission,
} from '@game/mission-generator.js';
import { SeededRandom } from '@game/utils/seeded-random.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

const SOL = 0;
const HOUR_MS = 60 * 60 * 1000;

function twiceAcrossAnHour(make) {
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  const first = make();
  vi.setSystemTime(new Date(Date.now() + HOUR_MS));
  return [first, make()];
}

describe('IDs do not depend on the wall clock', () => {
  let game;

  beforeEach(() => {
    vi.useFakeTimers();
    game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('id-seed');
  });

  afterEach(() => vi.useRealTimers());

  it('cargo run', () => {
    const [a, b] = twiceAcrossAnHour(() => {
      const r = new SeededRandom('cargo');
      return generateCargoRun(
        SOL,
        STAR_DATA,
        WORMHOLE_DATA,
        'safe',
        () => r.next(),
        null,
        [],
        5
      ).id;
    });
    expect(a).toBe(b);
    expect(a).toMatch(/^cargo_run_5_\d+$/);
  });

  it('passenger mission', () => {
    const [a, b] = twiceAcrossAnHour(() => {
      const r = new SeededRandom('passenger');
      return generatePassengerMission(
        SOL,
        STAR_DATA,
        WORMHOLE_DATA,
        () => r.next(),
        [],
        5
      ).id;
    });
    expect(a).toBe(b);
    expect(a).toMatch(/^passenger_5_\d+$/);
  });

  it.each(['pirate', 'inspection'])('%s encounter', (generator) => {
    const [a, b] = twiceAcrossAnHour(
      () =>
        game.encounterTriggerManager.generateEncounter(
          { encounter: { generator } },
          { system: SOL }
        ).encounter.id
    );
    expect(a).toBe(b);
  });

  it('mechanical failure encounter', () => {
    const [a, b] = twiceAcrossAnHour(
      () =>
        game.encounterTriggerManager.generateEncounter(
          { encounter: { generator: 'mechanical_failure' } },
          {
            system: SOL,
            mechanicalResult: { type: 'engine', severity: 'minor' },
          }
        ).encounter.id
    );
    expect(a).toBe(b);
  });

  it('distress call', () => {
    let day = 0;
    while (day < 500) {
      game.state.player.daysElapsed = day;
      if (game.distressManager.checkDistressCall()) break;
      day++;
    }
    const [a, b] = twiceAcrossAnHour(
      () => game.distressManager.checkDistressCall().id
    );
    expect(a).toBe(b);
  });

  it('Cole favor mission', () => {
    const [a, b] = twiceAcrossAnHour(
      () => game.debtManager.generateFavorMission().id
    );
    expect(a).toBe(b);
  });
});
