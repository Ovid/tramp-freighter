/**
 * Feature: dialogue-trees-refactor, Property 3: Validation Function Consistency
 * Validates: Requirements 2.2, 2.3, 2.4, 2.5, 5.4
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  validateRequiredConstants,
  validateDialogueTree,
  validateDialogueNode,
  validateDialogueChoice,
} from '../../src/game/data/dialogue/validation.js';
import { ALL_DIALOGUE_TREES } from '../../src/game/data/dialogue-trees.js';

describe('Dialogue Validation Consistency Properties', () => {
  it('should validate all existing dialogue trees without throwing errors', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(ALL_DIALOGUE_TREES)),
        (npcId) => {
          const dialogueTree = ALL_DIALOGUE_TREES[npcId];

          expect(() => validateDialogueTree(dialogueTree)).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should consistently reject invalid dialogue trees', () => {
    const arbInvalidTree = fc.oneof(
      fc.constant(null),
      fc.constant(undefined),
      fc.constant('not an object'),
      fc.constant(42),
      fc.constant({}), // missing greeting
      fc.constant({ notGreeting: {} })
    );

    fc.assert(
      fc.property(arbInvalidTree, (invalidTree) => {
        let thrownError;
        expect(() => {
          try {
            validateDialogueTree(invalidTree);
          } catch (e) {
            thrownError = e;
            throw e;
          }
        }).toThrow(/Dialogue tree must/);
        expect(thrownError).toBeInstanceOf(Error);
        expect(thrownError.message.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });

  it('should consistently reject invalid dialogue nodes', () => {
    const arbInvalidNode = fc.oneof(
      fc.constant(null),
      fc.constant(undefined),
      fc.constant('not an object'),
      fc.constant({}), // missing textKey and choices
      fc.constant({ textKey: 'common.ok' }), // missing choices
      fc.constant({ choices: [] }), // missing text
      fc.constant({ text: 'plain', choices: [] }), // text outside the catalogs
      fc.constant({ textKey: 'common.ok', choices: 'not array' })
    );

    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        arbInvalidNode,
        (nodeId, invalidNode) => {
          let thrownError;
          expect(() => {
            try {
              validateDialogueNode(nodeId, invalidNode);
            } catch (e) {
              thrownError = e;
              throw e;
            }
          }).toThrow(/Dialogue node/);
          expect(thrownError).toBeInstanceOf(Error);
          expect(thrownError.message.length).toBeGreaterThan(0);
          expect(thrownError.message).toContain(nodeId);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should consistently reject invalid dialogue choices', () => {
    const arbInvalidChoice = fc.oneof(
      fc.constant(null),
      fc.constant(undefined),
      fc.constant('not an object'),
      fc.constant({}), // missing textKey
      fc.constant({ text: 'plain', next: null }), // text outside the catalogs
      fc.constant({ textKey: 'common.ok', next: 42 }),
      fc.constant({ textKey: 'common.ok', next: null, repGain: 'not number' }),
      fc.constant({
        textKey: 'common.ok',
        next: null,
        condition: 'not function',
      }),
      fc.constant({ textKey: 'common.ok', next: null, action: 'not function' })
    );

    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 10 }),
        arbInvalidChoice,
        (nodeId, choiceIndex, invalidChoice) => {
          let thrownError;
          expect(() => {
            try {
              validateDialogueChoice(nodeId, choiceIndex, invalidChoice);
            } catch (e) {
              thrownError = e;
              throw e;
            }
          }).toThrow(/Choice/);
          expect(thrownError).toBeInstanceOf(Error);
          expect(thrownError.message.length).toBeGreaterThan(0);
          expect(thrownError.message).toContain(nodeId);
          expect(thrownError.message).toContain(choiceIndex.toString());
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should accept valid dialogue choices with all optional properties', () => {
    const arbValidChoice = fc.record({
      textKey: fc.constantFrom('common.ok', 'common.cancel'),
      next: fc.oneof(
        fc.constant(null),
        fc.string({ minLength: 1, maxLength: 20 })
      ),
      repGain: fc.option(fc.integer({ min: -10, max: 10 }), { nil: undefined }),
      condition: fc.option(
        fc.constant(() => true),
        { nil: undefined }
      ),
      action: fc.option(
        fc.constant(() => {}),
        { nil: undefined }
      ),
    });

    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }),
        fc.integer({ min: 0, max: 10 }),
        arbValidChoice,
        (nodeId, choiceIndex, validChoice) => {
          expect(() =>
            validateDialogueChoice(nodeId, choiceIndex, validChoice)
          ).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should validate required constants without throwing errors', () => {
    fc.assert(
      fc.property(fc.constant(true), () => {
        expect(() => validateRequiredConstants()).not.toThrow();
      }),
      { numRuns: 100 }
    );
  });
});
