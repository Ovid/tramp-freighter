/**
 * Feature: npc-foundation, Property 9: Story Flag Idempotence
 * Validates: Requirements 5.4
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { showDialogue } from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Story Flag Idempotence Properties', () => {
  it('should contain each flag exactly once regardless of how many times the same node is visited', () => {
    const game = createRealGame();

    const arbNPCId = fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

    const arbVisitCount = fc.integer({ min: 1, max: 10 });

    fc.assert(
      fc.property(arbNPCId, arbVisitCount, (npcId, visitCount) => {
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

          for (let i = 0; i < visitCount; i++) {
            showDialogue(npcId, nodeId, game);
          }

          const currentFlags = game.npcManager.ensureNPCState(npcId).flags;

          for (const expectedFlag of node.flags) {
            const flagCount = currentFlags.filter(
              (flag) => flag === expectedFlag
            ).length;

            expect(flagCount).toBe(1);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should not add duplicate flags when flags already exist in NPC state', () => {
    const game = createRealGame();

    const arbNPCId = fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

    fc.assert(
      fc.property(arbNPCId, (npcId) => {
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
          npcState.flags = [...node.flags];

          const initialFlagCount = npcState.flags.length;

          showDialogue(npcId, nodeId, game);

          const finalFlagCount =
            game.npcManager.ensureNPCState(npcId).flags.length;

          expect(finalFlagCount).toBe(initialFlagCount);

          const currentFlags = game.npcManager.ensureNPCState(npcId).flags;
          for (const expectedFlag of node.flags) {
            const flagCount = currentFlags.filter(
              (flag) => flag === expectedFlag
            ).length;

            expect(flagCount).toBe(1);
          }
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve order of existing flags when adding new ones', () => {
    const game = createRealGame();

    const arbNPCId = fc.constantFrom(...ALL_NPCS.map((npc) => npc.id));

    fc.assert(
      fc.property(arbNPCId, (npcId) => {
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

        const npcState = game.npcManager.ensureNPCState(npcId);
        const existingFlags = [
          'pre_existing_1',
          'pre_existing_2',
          'pre_existing_3',
        ];
        npcState.flags = [...existingFlags];

        const [nodeId] = nodesWithFlags[0];

        showDialogue(npcId, nodeId, game);

        const currentFlags = game.npcManager.ensureNPCState(npcId).flags;

        for (let i = 0; i < existingFlags.length; i++) {
          expect(currentFlags[i]).toBe(existingFlags[i]);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should handle mixed scenarios with some flags existing and some new', () => {
    const game = createRealGame();

    // Wei Chen has several nodes that set flags
    const npcId = 'chen_barnards';

    fc.assert(
      fc.property(fc.integer({ min: 30, max: 100 }), (reputation) => {
        const npcState = game.npcManager.ensureNPCState(npcId);
        npcState.rep = reputation;

        npcState.flags = [
          'existing_flag',
          'chen_backstory_1',
          'another_existing',
        ];

        showDialogue(npcId, 'backstory', game);

        const currentFlags = game.npcManager.ensureNPCState(npcId).flags;
        const backstoryFlagCount = currentFlags.filter(
          (flag) => flag === 'chen_backstory_1'
        ).length;

        expect(backstoryFlagCount).toBe(1);

        expect(currentFlags).toContain('existing_flag');
        expect(currentFlags).toContain('another_existing');

        showDialogue(npcId, 'backstory_2', game);

        const finalFlags = game.npcManager.ensureNPCState(npcId).flags;

        expect(finalFlags).toContain('chen_backstory_2');

        const backstory1Count = finalFlags.filter(
          (flag) => flag === 'chen_backstory_1'
        ).length;
        const backstory2Count = finalFlags.filter(
          (flag) => flag === 'chen_backstory_2'
        ).length;

        expect(backstory1Count).toBe(1);
        expect(backstory2Count).toBe(1);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
