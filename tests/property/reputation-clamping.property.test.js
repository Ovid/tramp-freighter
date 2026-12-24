/**
 * Feature: npc-foundation, Property 5: Reputation Clamping Invariant
 * Validates: Requirements 3.4
 */

import { describe, it } from 'vitest';
import fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

describe('Reputation Clamping Properties', () => {
  it('should clamp final reputation to [-100, 100] range for extreme reputation changes', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: -500, max: 500 }),
        (initialRep, changeAmount) => {
          const npcId = 'chen_barnards';
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep;

          game.modifyRep(npcId, changeAmount, 'test');

          const finalRep = game.state.npcs[npcId].rep;
          return finalRep >= -100 && finalRep <= 100;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve reputation values that are already within bounds', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: -50, max: 50 }),
        (initialRep, changeAmount) => {
          // A clamped result isn't the sum this test checks
          const expectedResult = initialRep + changeAmount;
          if (expectedResult < -100 || expectedResult > 100) {
            return true;
          }

          const npcId = 'chen_barnards';
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep;

          game.modifyRep(npcId, changeAmount, 'test');

          const finalRep = game.state.npcs[npcId].rep;

          // Trust and the smooth_talker quirk scale gains only
          if (changeAmount > 0) {
            const hasSmooth = game.state.ship.quirks.includes('smooth_talker');
            const expectedChange =
              changeAmount * 0.3 * (hasSmooth ? 1.05 : 1.0);
            const expectedFinal = initialRep + expectedChange;

            return finalRep === Math.round(expectedFinal);
          } else {
            return finalRep === initialRep + changeAmount;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
