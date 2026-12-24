/**
 * Feature: npc-foundation, Property 10: Dialogue Choice Filtering
 * Validates: Requirements 9.1, 9.2, 10.6
 */

import { describe, it, expect, vi } from 'vitest';
import fc from 'fast-check';
import {
  showDialogue,
  buildDialogueContext,
} from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Choice Filtering Properties', () => {
  it('should show only choices whose condition functions return true for the given reputation', () => {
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

        const context = buildDialogueContext(game, npcId);

        const dialogueResult = showDialogue(npcId, 'greeting', game);
        const availableChoices = dialogueResult.choices;

        const originalChoices = dialogueTree.greeting.choices;
        for (let i = 0; i < originalChoices.length; i++) {
          const originalChoice = originalChoices[i];
          const isAvailable = availableChoices.some(
            (choice) => choice.index === i
          );

          if (originalChoice.condition) {
            let conditionResult;
            try {
              conditionResult = originalChoice.condition(reputation, context);
            } catch {
              // showDialogue hides a choice whose condition throws
              conditionResult = false;
            }

            expect(isAvailable).toBe(conditionResult);
          } else {
            expect(isAvailable).toBe(true);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should hide choices when condition functions throw exceptions', () => {
    const game = createRealGame();

    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const mockNPCId = 'chen_barnards';
    const originalTree = ALL_DIALOGUE_TREES[mockNPCId];

    const originalGreeting = originalTree.greeting;
    const modifiedGreeting = {
      ...originalGreeting,
      choices: [
        ...originalGreeting.choices,
        {
          textKey: 'common.ok',
          next: null,
          condition: () => {
            throw new Error('Test condition error');
          },
        },
      ],
    };

    originalTree.greeting = modifiedGreeting;

    try {
      fc.assert(
        fc.property(fc.integer({ min: -100, max: 100 }), (reputation) => {
          const npcState = game.npcManager.ensureNPCState(mockNPCId);
          npcState.rep = reputation;

          const dialogueResult = showDialogue(mockNPCId, 'greeting', game);
          const availableChoices = dialogueResult.choices;

          const throwingChoiceIndex = modifiedGreeting.choices.length - 1;
          const throwingChoiceAvailable = availableChoices.some(
            (choice) => choice.index === throwingChoiceIndex
          );

          expect(throwingChoiceAvailable).toBe(false);
        }),
        { numRuns: 100 }
      );

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(consoleErrorSpy.mock.calls[0][0]).toContain(
        'Error in condition function'
      );
    } finally {
      originalTree.greeting = originalGreeting;
      consoleErrorSpy.mockRestore();
    }
  });

  it('should include all choices without condition functions in available choices', () => {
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

        const dialogueResult = showDialogue(npcId, 'greeting', game);
        const availableChoices = dialogueResult.choices;

        const originalChoices = dialogueTree.greeting.choices;
        for (let i = 0; i < originalChoices.length; i++) {
          const originalChoice = originalChoices[i];

          if (!originalChoice.condition) {
            const isAvailable = availableChoices.some(
              (choice) => choice.index === i
            );
            expect(isAvailable).toBe(true);
          }
        }
      }),
      { numRuns: 100 }
    );
  });
});
