import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

// What a manager reads through getOwnState is the game state as it is at the
// time of the read: its objects are the saved ones, so a nested write lands
// in the save, and its values follow every change made since.

/** Each manager's own fields, by the state path each one comes from */
const OWN_FIELDS = {
  stateManager: { stats: 'stats' },
  tradingManager: {
    priceKnowledge: 'world.priceKnowledge',
    marketConditions: 'world.marketConditions',
    currentSystemPrices: 'world.currentSystemPrices',
  },
  shipManager: { '': 'ship' },
  npcManager: { '': 'npcs' },
  navigationManager: {
    currentSystem: 'player.currentSystem',
    visitedSystems: 'world.visitedSystems',
    pendingArrival: 'player.pendingArrival',
    docked: 'player.docked',
  },
  dialogueManager: { '': 'dialogue' },
  eventsManager: { activeEvents: 'world.activeEvents' },
  timeManager: { daysElapsed: 'player.daysElapsed' },
  dangerManager: {
    factions: 'player.factions',
    dangerFlags: 'world.dangerFlags',
  },
  missionManager: { '': 'missions' },
  eventEngineManager: { '': 'world.narrativeEvents' },
  questManager: { '': 'quests' },
  debtManager: { debt: 'player.debt', finance: 'player.finance' },
  achievementsManager: { '': 'achievements' },
};

function at(root, path) {
  return path.split('.').reduce((obj, key) => obj[key], root);
}

/** Changes every plain value a manager owns, so a stale copy shows */
function changePlainValues(state) {
  state.player.currentSystem = 1;
  state.player.pendingArrival = !state.player.pendingArrival;
  state.player.daysElapsed += 17;
  state.player.debt += 123;
}

describe('getOwnState', () => {
  it.each(Object.entries(OWN_FIELDS))(
    '%s reads the live state',
    (managerName, fields) => {
      const game = createRealGame();
      const manager = game[managerName];
      changePlainValues(game.state);

      const own = manager.capabilities.getOwnState();

      Object.entries(fields).forEach(([key, path]) => {
        const read = key === '' ? own : own[key];
        expect(read, `${managerName}.${key || '(slice)'}`).toBe(
          at(game.state, path)
        );
      });
    }
  );
});
