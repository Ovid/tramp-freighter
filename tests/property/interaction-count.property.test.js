/**
 * Feature: npc-foundation, Property 8: Interaction Count Monotonicity
 * Validates: Requirements 5.3
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Interaction Count Properties', () => {
  it('should increment interaction count by exactly one for each reputation modification', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 1, max: 10 }),
        (npcId, numModifications) => {
          const initialCount = 0;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = 0;
          npcState.interactions = initialCount;

          for (let i = 0; i < numModifications; i++) {
            game.modifyRep(npcId, 1, 'test');
          }

          const finalCount = game.state.npcs[npcId].interactions;
          expect(finalCount).toBe(initialCount + numModifications);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should increment interaction count for both positive and negative reputation changes', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.array(fc.integer({ min: -10, max: 10 }), {
          minLength: 1,
          maxLength: 5,
        }),
        (npcId, reputationChanges) => {
          const initialCount = 0;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = 0;
          npcState.interactions = initialCount;

          for (const change of reputationChanges) {
            game.modifyRep(npcId, change, 'test');
          }

          const finalCount = game.state.npcs[npcId].interactions;
          expect(finalCount).toBe(initialCount + reputationChanges.length);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain separate interaction counts for different NPCs', () => {
    const game = createRealGame();

    const npc1Id = ALL_NPCS[0].id;
    const npc2Id = ALL_NPCS[1].id;

    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        fc.integer({ min: 1, max: 5 }),
        (npc1Mods, npc2Mods) => {
          const npc1State = game.npcManager.ensureNPCState(npc1Id);
          npc1State.rep = 0;
          npc1State.lastInteraction = 0;
          npc1State.interactions = 0;

          const npc2State = game.npcManager.ensureNPCState(npc2Id);
          npc2State.rep = 0;
          npc2State.lastInteraction = 0;
          npc2State.interactions = 0;

          for (let i = 0; i < npc1Mods; i++) {
            game.modifyRep(npc1Id, 1, 'test');
          }

          for (let i = 0; i < npc2Mods; i++) {
            game.modifyRep(npc2Id, 1, 'test');
          }

          const npc1Count = game.state.npcs[npc1Id].interactions;
          const npc2Count = game.state.npcs[npc2Id].interactions;

          expect(npc1Count).toBe(npc1Mods);
          expect(npc2Count).toBe(npc2Mods);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should never decrease interaction count', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 0, max: 10 }),
        fc.array(fc.integer({ min: -20, max: 20 }), {
          minLength: 1,
          maxLength: 10,
        }),
        (npcId, initialCount, reputationChanges) => {
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = 0;
          npcState.interactions = initialCount;

          let previousCount = initialCount;

          for (const change of reputationChanges) {
            game.modifyRep(npcId, change, 'test');
            const currentCount = game.state.npcs[npcId].interactions;

            expect(currentCount).toBeGreaterThanOrEqual(previousCount);
            expect(currentCount).toBe(previousCount + 1);

            previousCount = currentCount;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
