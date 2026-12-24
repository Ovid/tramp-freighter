/**
 * Feature: npc-foundation, Property 15: Timestamp Update on Reputation Change
 * Validates: Requirements 3.5
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { createRealGame } from '../test-utils.js';

describe('Timestamp Update Properties', () => {
  it('should update lastInteraction timestamp to current game day when reputation changes', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: -10, max: 10 }),
        (npcId, currentDay, reputationChange) => {
          game.state.player.daysElapsed = currentDay;

          const oldTimestamp = currentDay - 10;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = oldTimestamp;

          game.modifyRep(npcId, reputationChange, 'test');

          const updatedTimestamp = game.state.npcs[npcId].lastInteraction;
          expect(updatedTimestamp).toBe(currentDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update timestamp for both positive and negative reputation changes', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 10, max: 100 }),
        fc.integer({ min: -20, max: -1 }),
        (npcId, currentDay, reputationChange) => {
          game.state.player.daysElapsed = currentDay;

          const oldTimestamp = currentDay - 5;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = oldTimestamp;

          game.modifyRep(npcId, reputationChange, 'test');

          const updatedTimestamp = game.state.npcs[npcId].lastInteraction;
          expect(updatedTimestamp).toBe(currentDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update timestamp for multiple interactions on the same day', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 20, max: 100 }),
        fc.array(fc.integer({ min: -5, max: 5 }), {
          minLength: 2,
          maxLength: 5,
        }),
        (npcId, currentDay, reputationChanges) => {
          game.state.player.daysElapsed = currentDay;

          const oldTimestamp = currentDay - 15;
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = oldTimestamp;

          for (const change of reputationChanges) {
            game.modifyRep(npcId, change, 'test');

            const currentTimestamp = game.state.npcs[npcId].lastInteraction;
            expect(currentTimestamp).toBe(currentDay);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update timestamp when game day advances between interactions', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: 10, max: 50 }),
        fc.integer({ min: 1, max: 10 }),
        (npcId, startDay, daysAdvance) => {
          game.state.player.daysElapsed = startDay;

          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = 0;
          npcState.lastInteraction = startDay - 5;

          game.modifyRep(npcId, 1, 'test');
          const firstTimestamp = game.state.npcs[npcId].lastInteraction;

          const newDay = startDay + daysAdvance;
          game.state.player.daysElapsed = newDay;

          game.modifyRep(npcId, 1, 'test');
          const secondTimestamp = game.state.npcs[npcId].lastInteraction;

          expect(firstTimestamp).toBe(startDay);
          expect(secondTimestamp).toBe(newDay);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should maintain separate timestamps for different NPCs', () => {
    const game = createRealGame();

    const npc1Id = ALL_NPCS[0].id;
    const npc2Id = ALL_NPCS[1].id;

    fc.assert(
      fc.property(
        fc.integer({ min: 20, max: 100 }),
        fc.integer({ min: 1, max: 10 }),
        (day1, dayAdvance) => {
          const day2 = day1 + dayAdvance;

          const npc1State = game.npcManager.ensureNPCState(npc1Id);
          npc1State.rep = 0;
          npc1State.lastInteraction = day1 - 10;

          const npc2State = game.npcManager.ensureNPCState(npc2Id);
          npc2State.rep = 0;
          npc2State.lastInteraction = day2 - 10;

          game.state.player.daysElapsed = day1;
          game.modifyRep(npc1Id, 1, 'test');

          game.state.player.daysElapsed = day2;
          game.modifyRep(npc2Id, 1, 'test');

          const npc1Timestamp = game.state.npcs[npc1Id].lastInteraction;
          const npc2Timestamp = game.state.npcs[npc2Id].lastInteraction;

          expect(npc1Timestamp).toBe(day1);
          expect(npc2Timestamp).toBe(day2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
