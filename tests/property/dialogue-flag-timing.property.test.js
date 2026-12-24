/**
 * Feature: npc-foundation, Property 13: Flag Setting Before Navigation
 * Validates: Requirements 10.3
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { showDialogue, selectChoice } from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Dialogue Flag Setting Timing Properties', () => {
  it('should set story flags before displaying dialogue node content', () => {
    const game = createRealGame();

    const arbNPCId = fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

    const arbReputation = fc.integer({ min: -100, max: 100 });

    fc.assert(
      fc.property(arbNPCId, arbReputation, (npcId, reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;

        const dialogueTree = ALL_DIALOGUE_TREES[npcId];
        if (!dialogueTree) {
          return true;
        }

        const nodesWithFlags = Object.entries(dialogueTree).filter(
          ([, node]) => node.flags && node.flags.length > 0
        );

        if (nodesWithFlags.length === 0) {
          return true;
        }

        for (const [nodeId, node] of nodesWithFlags) {
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.flags = [];

          const dialogueResult = showDialogue(npcId, nodeId, game);

          const currentFlags = game.npcManager.ensureNPCState(npcId).flags;

          for (const expectedFlag of node.flags) {
            expect(currentFlags).toContain(expectedFlag);
          }

          expect(dialogueResult).toBeDefined();
          expect(typeof dialogueResult.text).toBe('string');
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should set flags when navigating to nodes through choice selection', () => {
    const game = createRealGame();

    // Wei Chen's backstory nodes set flags
    const npcId = 'chen_barnards';

    fc.assert(
      fc.property(fc.integer({ min: 30, max: 100 }), (reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;
        npcState.flags = [];

        const initialDialogue = showDialogue(npcId, 'greeting', game);

        const backstoryChoice = initialDialogue.choices.find((choice) =>
          choice.text.includes('Tell me about yourself')
        );

        if (!backstoryChoice) {
          return true;
        }

        const backstoryDialogue = selectChoice(
          npcId,
          backstoryChoice.index,
          game
        ).display;

        expect(backstoryDialogue).toBeDefined();

        const currentFlags = game.npcManager.ensureNPCState(npcId).flags;
        expect(currentFlags).toContain('chen_backstory_1');

        const continueChoice = backstoryDialogue.choices.find(
          (choice) => choice.next === 'backstory_2'
        );

        if (continueChoice) {
          const backstory2Dialogue = selectChoice(
            npcId,
            continueChoice.index,
            game
          ).display;

          if (backstory2Dialogue) {
            const updatedFlags = game.npcManager.ensureNPCState(npcId).flags;
            expect(updatedFlags).toContain('chen_backstory_2');
          }
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should not duplicate flags when the same node is visited multiple times', () => {
    const game = createRealGame();

    const npcId = 'chen_barnards';

    fc.assert(
      fc.property(fc.integer({ min: 30, max: 100 }), (reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;
        npcState.flags = [];

        for (let i = 0; i < 3; i++) {
          showDialogue(npcId, 'backstory', game);

          const currentFlags = game.npcManager.ensureNPCState(npcId).flags;
          const flagCount = currentFlags.filter(
            (flag) => flag === 'chen_backstory_1'
          ).length;

          expect(flagCount).toBe(1);
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve existing flags when setting new ones', () => {
    const game = createRealGame();

    const npcId = 'chen_barnards';

    fc.assert(
      fc.property(fc.integer({ min: 30, max: 100 }), (reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;
        npcState.flags = ['existing_flag_1', 'existing_flag_2'];

        showDialogue(npcId, 'backstory', game);

        const currentFlags = game.npcManager.ensureNPCState(npcId).flags;

        expect(currentFlags).toContain('existing_flag_1');
        expect(currentFlags).toContain('existing_flag_2');
        expect(currentFlags).toContain('chen_backstory_1');

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
