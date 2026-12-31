/**
 * Feature: npc-foundation, Property 14: Dynamic Dialogue Text Generation
 * Validates: Requirements 2.6, 9.3
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { showDialogue } from '../../src/game/game-dialogue.js';
import { ALL_NPCS } from '../../src/game/data/npc-data.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';
import { createRealGame } from '../test-utils.js';

describe('Dynamic Dialogue Text Generation Properties', () => {
  it('should generate different text for different reputation tiers when text is a function', () => {
    const game = createRealGame();

    // Skip post-credits NPCs whose text varies by interactions, not reputation
    const npcsWithRepDialogue = ALL_NPCS.filter(
      (npc) => !npc.revealFlag || npc.revealFlag !== 'post_credits'
    );
    const arbNPCId = fc.constantFrom(
      ...npcsWithRepDialogue.map((npc) => npc.id)
    );

    fc.assert(
      fc.property(arbNPCId, (npcId) => {
        const dialogueTree = ALL_DIALOGUE_TREES[npcId];
        if (!dialogueTree) {
          return true;
        }

        const nodesWithFunctionText = Object.entries(dialogueTree).filter(
          ([, node]) => typeof node.text === 'function'
        );

        if (nodesWithFunctionText.length === 0) {
          return true;
        }

        // Some nodes vary on context (e.g., systemsVisited) rather than
        // reputation, so one node that varies is enough
        let anyNodeVariesByRep = false;

        for (const [nodeId] of nodesWithFunctionText) {
          const testReputations = [
            -75, // Hostile
            -25, // Cold
            0, // Neutral
            20, // Warm
            45, // Friendly
            75, // Trusted
            95, // Family
          ];

          const generatedTexts = new Set();

          for (const reputation of testReputations) {
            const npcState = game.npcManager.ensureNPCState(npcId);
            npcState.rep = reputation;

            generatedTexts.add(showDialogue(npcId, nodeId, game).text);
          }

          if (generatedTexts.size >= 2) {
            anyNodeVariesByRep = true;
          }
        }

        expect(anyNodeVariesByRep).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should generate consistent text for the same reputation value', () => {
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

        const nodesWithFunctionText = Object.entries(dialogueTree).filter(
          ([, node]) => typeof node.text === 'function'
        );

        if (nodesWithFunctionText.length === 0) {
          return true;
        }

        for (const [nodeId] of nodesWithFunctionText) {
          const firstResult = showDialogue(npcId, nodeId, game);
          const secondResult = showDialogue(npcId, nodeId, game);

          expect(firstResult.text).toBe(secondResult.text);
        }

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should never leave an NPC without a line, whatever their reputation', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.constantFrom(...ALL_NPCS.map((npc) => npc.id)),
        fc.integer({ min: -100, max: 100 }),
        (npcId, reputation) => {
          game.setNpcRep(npcId, reputation);

          for (const nodeId of Object.keys(ALL_DIALOGUE_TREES[npcId])) {
            const { text } = showDialogue(npcId, nodeId, game);

            expect(typeof text).toBe('string');
            expect(text.trim(), `${npcId} ${nodeId}`).not.toBe('');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should handle reputation boundary conditions correctly in function-based text', () => {
    const game = createRealGame();

    // NPCs whose greeting text depends on reputation
    const npcIds = ['chen_barnards', 'cole_sol', 'okonkwo_ross154'];

    fc.assert(
      fc.property(fc.constantFrom(...npcIds), (npcId) => {
        // Both sides of every tier boundary, and the reputation limits
        const boundaryReputations = [
          -100, -50, -49, -10, -9, 9, 10, 29, 30, 59, 60, 89, 90, 100,
        ];

        const dialogueTree = ALL_DIALOGUE_TREES[npcId];
        if (!dialogueTree || !dialogueTree.greeting) {
          return true;
        }

        for (const reputation of boundaryReputations) {
          const npcState = game.npcManager.ensureNPCState(npcId);
          npcState.rep = reputation;

          const dialogueResult = showDialogue(npcId, 'greeting', game);

          expect(typeof dialogueResult.text).toBe('string');
          expect(dialogueResult.text.length).toBeGreaterThan(0);

          const expectedTier = game.getRepTier(reputation);
          expect(dialogueResult.reputationTier.id).toBe(expectedTier.id);
        }
      }),
      { numRuns: 100 }
    );
  });
});
