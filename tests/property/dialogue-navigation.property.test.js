/**
 * Feature: npc-foundation, Property 11: Dialogue Navigation
 * Validates: Requirements 2.4, 10.4
 */

import { describe, it, expect } from 'vitest';
import { npcName, npcRole, npcStation } from '../../src/game/utils/npc-text.js';
import fc from 'fast-check';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Navigation Properties', () => {
  it('should advance to the next node specified by a choice when that choice is selected', () => {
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

        if (availableChoices.length === 0) {
          return true;
        }

        // Each choice needs a fresh dialogue state
        for (const choice of availableChoices) {
          showDialogue(npcId, 'greeting', game);

          if (choice.next) {
            const nextDialogue = selectChoice(
              npcId,
              choice.index,
              game
            ).display;

            expect(nextDialogue).toBeDefined();

            const expectedNode = dialogueTree[choice.next];
            expect(expectedNode).toBeDefined();

            expect(typeof nextDialogue.text).toBe('string');
            expect(nextDialogue.text.length).toBeGreaterThan(0);

            expect(Array.isArray(nextDialogue.choices)).toBe(true);
          } else {
            const result = selectChoice(npcId, choice.index, game);
            expect(result.display).toBeNull();
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should end dialogue when a choice with no next node is selected', () => {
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

        const endingChoices = availableChoices.filter(
          (choice) => choice.next === null
        );

        if (endingChoices.length === 0) {
          return true;
        }

        for (const choice of endingChoices) {
          const result = selectChoice(npcId, choice.index, game);
          expect(result.display).toBeNull();
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should maintain dialogue state consistency across navigation', () => {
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

        expect(initialDialogue.npcId).toBe(npcId);

        const npcData = ALL_NPCS.find((npc) => npc.id === npcId);
        expect(npcData).toBeDefined();

        expect(initialDialogue.npcName).toBe(npcName(npcData.id));
        expect(initialDialogue.npcRole).toBe(npcRole(npcData.id));
        expect(initialDialogue.npcStation).toBe(npcStation(npcData.id));

        const expectedTier = game.getRepTier(reputation);
        expect(initialDialogue.reputationTier.name).toBe(expectedTier.name);
      }),
      { numRuns: 100 }
    );
  });
});
