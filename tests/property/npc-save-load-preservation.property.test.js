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

  const arbNPCState = () =>
    fc.record({
      rep: fc.integer({ min: -100, max: 100 }),
      lastInteraction: fc.nat({ max: 1000 }),
      flags: fc.array(fc.string({ minLength: 1, maxLength: 20 }), {
        maxLength: 10,
      }),
      interactions: fc.nat({ max: 100 }),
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

        for (const [npcId, expectedState] of Object.entries(npcStates)) {
          const actualState = newGameCoordinator.state.npcs[npcId];
          expect(actualState).toBeDefined();
          expect(actualState.rep).toBe(expectedState.rep);
          expect(actualState.lastInteraction).toBe(
            expectedState.lastInteraction
          );
          expect(actualState.flags).toEqual(expectedState.flags);
          expect(actualState.interactions).toBe(expectedState.interactions);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle empty NPC state preservation', () => {
    fc.assert(
      fc.property(fc.constant({}), (emptyNPCStates) => {
        game.state.npcs = emptyNPCStates;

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

        expect(newGameCoordinator.state.npcs).toEqual({});
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve NPC state with complex flag arrays', () => {
    fc.assert(
      fc.property(
        fc.record({
          testNpc: fc.record({
            rep: fc.integer({ min: -100, max: 100 }),
            lastInteraction: fc.nat({ max: 1000 }),
            flags: fc.array(
              fc.oneof(
                fc.constant('backstory_1'),
                fc.constant('met_before'),
                fc.constant('helped_player'),
                fc.string({ minLength: 5, maxLength: 15 })
              ),
              { minLength: 0, maxLength: 8 }
            ),
            interactions: fc.nat({ max: 50 }),
          }),
        }),
        (npcStates) => {
          game.state.npcs = npcStates;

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

          const testNpcState = newGameCoordinator.state.npcs.testNpc;
          expect(Array.isArray(testNpcState.flags)).toBe(true);
          expect(testNpcState.flags).toEqual(npcStates.testNpc.flags);
        }
      ),
      { numRuns: 100 }
    );
  });
});
