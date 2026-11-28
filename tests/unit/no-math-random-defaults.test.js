import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  generateCargoRun,
  generatePassengerMission,
  generateMissionBoard,
} from '@game/mission-generator.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

const SOL = 0;

describe('rng defaults never use Math.random', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['generateCargoRun', () => generateCargoRun(SOL, STAR_DATA, WORMHOLE_DATA)],
    [
      'generatePassengerMission',
      () => generatePassengerMission(SOL, STAR_DATA, WORMHOLE_DATA),
    ],
    [
      'generateMissionBoard',
      () => generateMissionBoard(SOL, STAR_DATA, WORMHOLE_DATA),
    ],
  ])('%s gives the same output twice and never calls Math.random', (_, run) => {
    // Mission IDs still embed the wall clock; pin it so only rng is compared.
    vi.spyOn(Date, 'now').mockReturnValue(0);
    const mathRandom = vi.spyOn(Math, 'random');
    expect(run()).toEqual(run());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('ShipManager.assignShipQuirks', () => {
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('quirk-seed');
    const mathRandom = vi.spyOn(Math, 'random');
    expect(game.assignShipQuirks()).toEqual(game.assignShipQuirks());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('EventEngineManager.checkEvents', () => {
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame('event-seed');
    const mathRandom = vi.spyOn(Math, 'random');
    game.eventEngineManager.checkEvents('dock', { system: SOL });
    expect(mathRandom).not.toHaveBeenCalled();
  });
});
