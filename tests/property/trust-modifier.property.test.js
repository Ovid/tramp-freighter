/**
 * Feature: npc-foundation, Property 6: Trust Modifier Application
 * Validates: Requirements 3.2
 */

import { describe, it } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Trust Modifier Properties', () => {
  it('should apply trust modifier to positive reputation gains', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 1, max: 50 }),
        (npcId, reputationGain) => {
          const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
          const trustValue = npcData.personality.trust;

          const initialRep = 0;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep;
          npcState.lastInteraction = 0;

          // Remove smooth_talker quirk to isolate trust modifier effect
          game.state.ship.quirks = game.state.ship.quirks.filter(
            (quirk) => quirk !== 'smooth_talker'
          );

          game.modifyRep(npcId, reputationGain, 'test');

          const expectedGain = reputationGain * trustValue;
          const expectedFinalRep = initialRep + expectedGain;
          const actualFinalRep = game.state.npcs[npcId].rep;

          const clampedExpected = Math.max(
            -100,
            Math.min(100, Math.round(expectedFinalRep))
          );
          return actualFinalRep === clampedExpected;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should not apply trust modifier to negative reputation changes', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: -50, max: -1 }),
        (npcId, reputationChange) => {
          const initialRep = 0;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = initialRep;
          npcState.lastInteraction = 0;

          game.modifyRep(npcId, reputationChange, 'test');

          const expectedFinalRep = initialRep + reputationChange;
          const actualFinalRep = game.state.npcs[npcId].rep;

          const clampedExpected = Math.max(
            -100,
            Math.min(100, expectedFinalRep)
          );
          return actualFinalRep === clampedExpected;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply different trust modifiers for different NPCs', () => {
    const game = createRealGame();

    const weiChenId = 'chen_barnards';
    const marcusColeId = 'cole_sol';

    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 50 }), // enough for the two gains to round apart
        (reputationGain) => {
          const initialRep = 0;
          const weiChenState = game.npcManager.ensureNPCState(weiChenId);
          weiChenState.rep = initialRep;
          weiChenState.lastInteraction = 0;

          const marcusState = game.npcManager.ensureNPCState(marcusColeId);
          marcusState.rep = initialRep;
          marcusState.lastInteraction = 0;

          game.state.ship.quirks = game.state.ship.quirks.filter(
            (quirk) => quirk !== 'smooth_talker'
          );

          game.modifyRep(weiChenId, reputationGain, 'test');
          game.modifyRep(marcusColeId, reputationGain, 'test');

          const weiChenFinalRep = game.state.npcs[weiChenId].rep;
          const marcusFinalRep = game.state.npcs[marcusColeId].rep;

          return weiChenFinalRep > marcusFinalRep;
        }
      ),
      { numRuns: 100 }
    );
  });
});
