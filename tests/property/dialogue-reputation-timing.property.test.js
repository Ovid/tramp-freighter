/**
 * Feature: npc-foundation, Property 12: Reputation Update Before Navigation
 * Validates: Requirements 10.2
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

// Every reply that changes reputation and does nothing else before moving on
const PAYING_REPLIES = Object.entries(ALL_DIALOGUE_TREES).flatMap(
  ([npcId, tree]) =>
    Object.entries(tree).flatMap(([nodeId, node]) =>
      node.choices.flatMap(({ repGain, next, action, picker }, index) =>
        repGain && next && !action && !picker
          ? [{ npcId, nodeId, index, repGain, next }]
          : []
      )
    )
);

describe('Dialogue Reputation Update Timing Properties', () => {
  it('should apply reputation changes before advancing to the next dialogue node', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...PAYING_REPLIES),
        fc.integer({ min: -100, max: 100 }),
        ({ npcId, nodeId, index, repGain, next }, reputation) => {
          const talk = () => {
            const game = createRealGame();
            game.setNpcRep(npcId, reputation);
            showDialogue(npcId, nodeId, game);
            return game;
          };
          const finalRep = Math.max(-100, Math.min(100, reputation + repGain));

          const game = talk();
          const { display } = selectChoice(npcId, index, game);
          expect(game.getNPCState(npcId).rep).toBe(finalRep);

          // The same conversation, with the reputation settled before the reply
          const settled = talk();
          settled.setNpcRep(npcId, finalRep);
          // Having spoken before changes what a stranger is told
          settled.recordNPCInteraction(npcId);
          const expected = showDialogue(npcId, next, settled);
          expect(display.reputationTier).toEqual(expected.reputationTier);
          expect(display.choices).toEqual(expected.choices);
          expect(display.text).toBe(expected.text);
        }
      ),
      { numRuns: 300 }
    );
  });

  it('should update reputation before evaluating choice conditions in the next node', () => {
    // This reply pays 3, and Tanaka talks about herself from Trusted (60)
    const reply = PAYING_REPLIES.find(
      ({ npcId, nodeId, repGain }) =>
        npcId === 'tanaka_barnards' && nodeId === 'why_pavonis' && repGain === 3
    );

    fc.assert(
      fc.property(fc.integer({ min: 50, max: 65 }), (reputation) => {
        const game = createRealGame();
        game.setNpcRep(reply.npcId, reputation);
        showDialogue(reply.npcId, reply.nodeId, game);

        const { display } = selectChoice(reply.npcId, reply.index, game);

        const offered = display.choices.some(
          ({ next }) => next === 'backstory'
        );
        expect(offered).toBe(reputation + 3 >= 60);
      }),
      { numRuns: 100 }
    );
  });
});
