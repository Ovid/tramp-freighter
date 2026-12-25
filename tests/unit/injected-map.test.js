import { describe, expect, it } from 'vitest';

import { NARRATIVE_EVENTS } from '@game/data/narrative-events.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { EconomicEventsSystem } from '@game/game-events.js';
import { rumorText } from '@game/game-information-broker.js';
import { starName } from '@game/utils/display-names.js';

import { GameCoordinator } from '@game/state/game-coordinator.js';

import {
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA,
  createTestGame,
} from '../test-utils.js';

/**
 * A game reads lanes only from the map it was built with, never from the
 * built-in one.
 */

// Every system the test map links to Sol: 0-1, 0-4, 0-7, 1-13, 4-5
const LINKED_TO_SOL = [1, 4, 5, 7, 13];
// Not reachable from Sol on the built-in map
const LANE_ONLY_HERE = 99;
// Reachable from Sol on the built-in map
const WOLF_359 = 5;

/** The test map plus a lane from Sol to LANE_ONLY_HERE */
function gameWithExtraLane() {
  const game = new GameCoordinator(TEST_STAR_DATA, [
    ...TEST_WORMHOLE_DATA,
    [0, LANE_ONLY_HERE],
  ]);
  game.initNewGame();
  game.state.player.currentSystem = 0;
  return game;
}

describe('a game built on a test map', () => {
  it("picks Cole's favor destinations from that map", () => {
    const game = createTestGame();
    game.state.player.currentSystem = 0;
    const destinations = game.debtManager.favorDestinations(Infinity);
    expect([...destinations].sort((a, b) => a - b)).toEqual(LINKED_TO_SOL);
  });

  it('tips dock rumors about systems that map reaches', () => {
    const game = gameWithExtraLane();
    game.state.world.activeEvents = [
      {
        type: 'mining_strike',
        systemId: LANE_ONLY_HERE,
        modifiers: { ore: 1.5 },
      },
    ];
    const rumor = NARRATIVE_EVENTS.find((e) => e.id === 'dock_generic_rumor');

    const { content } = game.eventEngineManager.buildStep(rumor);

    expect(content.text.join(' ')).not.toContain('Markets are shifting');
  });

  it("jumps along that map's lanes", () => {
    const game = gameWithExtraLane();
    expect(game.getConnectedSystems(0)).toContain(LANE_ONLY_HERE);
  });

  it('starts economic events only where that map has lanes', () => {
    const stars = STAR_DATA.filter((s) => s.id === WOLF_359);
    const started = [];
    for (let day = 0; day < 300; day++) {
      const state = {
        player: { daysElapsed: day },
        world: { activeEvents: [] },
      };
      started.push(
        ...EconomicEventsSystem.updateEvents(state, stars, [], 'seed')
      );
    }
    expect(started).toEqual([]);
  });

  it('names only systems that map links in Info Broker rumors', () => {
    const game = new GameCoordinator(
      TEST_STAR_DATA,
      TEST_WORMHOLE_DATA.filter((lane) => !lane.includes(WOLF_359))
    );
    game.initNewGame();
    game.state.player.currentSystem = 0;
    const isolated = ` ${starName(WOLF_359)} `;
    const mentions = [];
    for (let day = 0; day < 200; day++) {
      game.state.player.daysElapsed = day;
      const rumor = rumorText(game.infoBrokerManager.generateRumor());
      if (rumor.includes(isolated)) mentions.push(day);
    }
    expect(mentions).toEqual([]);
  });
});
