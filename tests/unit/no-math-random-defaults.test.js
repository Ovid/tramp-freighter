import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  generateCargoRun,
  generatePassengerMission,
  generateMissionBoard,
} from '@game/mission-generator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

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
    const mathRandom = vi.spyOn(Math, 'random');
    expect(run()).toEqual(run());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('ShipManager.assignShipQuirks', () => {
    const game = createRealGame({ navigation: true, seed: 'quirk-seed' });
    const mathRandom = vi.spyOn(Math, 'random');
    expect(game.assignShipQuirks()).toEqual(game.assignShipQuirks());
    expect(mathRandom).not.toHaveBeenCalled();
  });

  it('EventEngineManager.checkEvents', () => {
    const game = createRealGame({ navigation: true, seed: 'event-seed' });
    const mathRandom = vi.spyOn(Math, 'random');
    game.eventEngineManager.checkEvents('dock', { system: SOL });
    expect(mathRandom).not.toHaveBeenCalled();
  });
});
