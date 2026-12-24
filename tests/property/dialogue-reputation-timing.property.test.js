/**
 * Feature: npc-foundation, Property 12: Reputation Update Before Navigation
 * Validates: Requirements 10.2
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Reputation Update Timing Properties', () => {
  it('should apply reputation changes before advancing to the next dialogue node', () => {
    const game = createRealGame();

    const arbNPCId = fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

    const arbReputation = fc.integer({ min: -100, max: 100 });

    fc.assert(
      fc.property(arbNPCId, arbReputation, (npcId, reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;

        const dialogueTree = ALL_DIALOGUE_TREES[npcId];
        if (!dialogueTree || !dialogueTree.greeting) {
          return true;
        }

        const initialDialogue = showDialogue(npcId, 'greeting', game);
        const availableChoices = initialDialogue.choices;

        const choicesWithRepGain = availableChoices.filter(
          (choice) => choice.repGain && choice.repGain !== 0 && choice.next
        );

        if (choicesWithRepGain.length === 0) {
          return true;
        }

        for (const choice of choicesWithRepGain) {
          // Each choice needs a fresh dialogue state
          showDialogue(npcId, 'greeting', game);

          const initialRep = game.npcManager.ensureNPCState(npcId).rep;

          const nextDialogue = selectChoice(npcId, choice.index, game).display;

          expect(nextDialogue).toBeDefined();

          const finalRep = game.npcManager.ensureNPCState(npcId).rep;

          // Dialogue repGain uses modifyRepRaw (no trust modifier or quirk bonus)
          const expectedChange = choice.repGain;

          const expectedFinalRep = Math.max(
            -100,
            Math.min(100, Math.round(initialRep + expectedChange))
          );

          expect(finalRep).toBe(expectedFinalRep);

          const nextNodeId = choice.next;
          const nextNode = dialogueTree[nextNodeId];

          if (nextNode && typeof nextNode.text === 'function') {
            const expectedText = nextNode.text(finalRep);

            expect(nextDialogue.text).toBe(expectedText);
          }

          const expectedTier = game.getRepTier(finalRep);
          expect(nextDialogue.reputationTier.name).toBe(expectedTier.name);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should update reputation before evaluating choice conditions in the next node', () => {
    const game = createRealGame();

    // Wei Chen has a reputation-gated choice
    const npcId = 'chen_barnards';

    fc.assert(
      fc.property(fc.integer({ min: 25, max: 29 }), (initialRep) => {
        // Just short of the backstory threshold
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = initialRep;

        const initialDialogue = showDialogue(npcId, 'greeting', game);

        const choicesWithRepGain = initialDialogue.choices.filter(
          (choice) => choice.repGain && choice.repGain > 0 && choice.next
        );

        if (choicesWithRepGain.length === 0) {
          return true;
        }

        const choice = choicesWithRepGain[0];
        const nextDialogue = selectChoice(npcId, choice.index, game).display;

        expect(nextDialogue).toBeDefined();

        const finalRep = game.npcManager.ensureNPCState(npcId).rep;

        if (finalRep >= 30) {
          const greetingDialogue = showDialogue(npcId, 'greeting', game);
          const backstoryChoice = greetingDialogue.choices.find((c) =>
            c.text.includes('Tell me about yourself')
          );

          expect(backstoryChoice).toBeDefined();
        }
      }),
      { numRuns: 100 }
    );
  });
});
