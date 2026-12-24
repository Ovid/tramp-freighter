/**
 * Feature: npc-foundation, Property 7: Smooth Talker Quirk Bonus
 * Validates: Requirements 3.3
 */

import { describe, it } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Smooth Talker Quirk Properties', () => {
  it('should apply 1.05 multiplier to positive reputation gains when smooth_talker quirk is present', () => {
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

          if (!game.state.ship.quirks.includes('smooth_talker')) {
            game.state.ship.quirks.push('smooth_talker');
          }

          game.modifyRep(npcId, reputationGain, 'test');

          const expectedGain = reputationGain * trustValue * 1.05;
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

  it('should not apply smooth_talker bonus to negative reputation changes', () => {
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

          if (!game.state.ship.quirks.includes('smooth_talker')) {
            game.state.ship.quirks.push('smooth_talker');
          }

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

  it('should provide larger reputation gains with smooth_talker than without', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 10, max: 50 }),
        (npcId, reputationGain) => {
          const game1 = createRealGame();
          game1.state.npcs[npcId] = {
            rep: 0,
            lastInteraction: 0,
            flags: [],
            interactions: 0,
          };
          game1.state.ship.quirks = game1.state.ship.quirks.filter(
            (quirk) => quirk !== 'smooth_talker'
          );
          game1.modifyRep(npcId, reputationGain, 'test');
          const repWithoutQuirk = game1.state.npcs[npcId].rep;

          const game2 = createRealGame();
          game2.state.npcs[npcId] = {
            rep: 0,
            lastInteraction: 0,
            flags: [],
            interactions: 0,
          };
          if (!game2.state.ship.quirks.includes('smooth_talker')) {
            game2.state.ship.quirks.push('smooth_talker');
          }
          game2.modifyRep(npcId, reputationGain, 'test');
          const repWithQuirk = game2.state.npcs[npcId].rep;

          // Rounding or the cap can hide the bonus, so equal is allowed
          return repWithQuirk >= repWithoutQuirk;
        }
      ),
      { numRuns: 100 }
    );
  });
});
