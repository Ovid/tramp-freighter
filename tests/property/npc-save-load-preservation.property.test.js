import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fc from 'fast-check';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: npc-foundation, Property 3: Save/Load NPC State Preservation
 * Validates: Requirements 1.3, 5.5, 8.2, 8.4
 */

describe('NPC Save/Load Preservation Property Tests', () => {
  let game;
  let originalLocalStorage;

  beforeEach(() => {
    originalLocalStorage = global.localStorage;
    global.localStorage = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };

    game = createRealGame();
  });

  afterEach(() => {
    global.localStorage = originalLocalStorage;
  });

  const arbDayOrNever = () => fc.option(fc.nat({ max: 1000 }));

  const arbNPCState = () =>
    fc.record({
      rep: fc.integer({ min: -100, max: 100 }),
      lastInteraction: fc.nat({ max: 1000 }),
      flags: fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
        maxLength: 10,
      }),
      interactions: fc.nat({ max: 100 }),
      lastTipDay: arbDayOrNever(),
      lastFavorDay: arbDayOrNever(),
      loanAmount: fc.option(fc.integer({ min: 1, max: 5000 })),
      loanDay: arbDayOrNever(),
      storedCargo: fc.array(
        fc.record({
          good: fc.constantFrom('grain', 'ore', 'tritium'),
          qty: fc.integer({ min: 1, max: 50 }),
          buyPrice: fc.integer({ min: 1, max: 1000 }),
          buySystem: fc.integer({ min: 0, max: 10 }),
          buyDate: fc.nat({ max: 1000 }),
        }),
        { maxLength: 3 }
      ),
      lastFreeRepairDay: arbDayOrNever(),
      repGainsClaimed: fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
        maxLength: 5,
      }),
    });

  const arbNPCStates = () =>
    fc.dictionary(fc.string({ minLength: 1, maxLength: 20 }), arbNPCState(), {
      maxKeys: 5,
    });

  it('should preserve NPC state through save/load cycle', () => {
    fc.assert(
      fc.property(arbNPCStates(), (npcStates) => {
        game.state.npcs = npcStates;

        // The shared mock stores nothing, and this test loads what it saved
        let storedData = null;
        global.localStorage = {
          getItem: () => storedData,
          setItem: (key, value) => {
            storedData = value;
          },
          removeItem: () => {
            storedData = null;
          },
        };

        const saveResult = game.saveGame();
        expect(saveResult).toBe(true);

        const newGameCoordinator = new GameCoordinator(
          STAR_DATA,
          WORMHOLE_DATA
        );
        const loadedState = newGameCoordinator.loadGame();

        expect(loadedState).not.toBeNull();

        expect(newGameCoordinator.state.npcs).toEqual(npcStates);
      }),
      { numRuns: 100 }
    );
  });
});
