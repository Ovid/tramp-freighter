/**
 * Property-based tests for reputation clamping invariant
 *
 * Feature: npc-foundation, Property 5: Reputation clamping invariant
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
        fc.integer({ min: -100, max: 100 }), // Valid initial reputation
        fc.integer({ min: -500, max: 500 }), // Extreme reputation change amount
        (initialRep, changeAmount) => {
          // Set up NPC state using proper GameCoordinator method
          const npcId = 'chen_barnards';
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep; // Set initial reputation directly on existing state

          // Apply reputation change
          game.modifyRep(npcId, changeAmount, 'test');

          // Check that final reputation is within bounds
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
        fc.integer({ min: -100, max: 100 }), // Valid initial reputation
        fc.integer({ min: -50, max: 50 }), // Small change that won't exceed bounds
        (initialRep, changeAmount) => {
          // Only test cases where the result would be within bounds
          const expectedResult = initialRep + changeAmount;
          if (expectedResult < -100 || expectedResult > 100) {
            return true; // Skip this test case
          }

          // Set up NPC state using proper GameCoordinator method
          const npcId = 'chen_barnards';
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep; // Set initial reputation directly on existing state

          // Apply reputation change
          game.modifyRep(npcId, changeAmount, 'test');

          // Check that reputation changed by expected amount (accounting for trust modifier)
          const finalRep = game.state.npcs[npcId].rep;

          // For positive changes, trust modifier (0.3) and smooth_talker quirk may apply
          // For negative changes, no modifiers apply
          if (changeAmount > 0) {
            // Trust modifier applies: 0.3 * changeAmount
            // Smooth_talker quirk may apply: 1.05 multiplier
            const hasSmooth = game.state.ship.quirks.includes('smooth_talker');
            const expectedChange =
              changeAmount * 0.3 * (hasSmooth ? 1.05 : 1.0);
            const expectedFinal = initialRep + expectedChange;

            // Expected value should be rounded
            return finalRep === Math.round(expectedFinal);
          } else {
            // Negative changes have no modifiers
            return finalRep === initialRep + changeAmount;
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
