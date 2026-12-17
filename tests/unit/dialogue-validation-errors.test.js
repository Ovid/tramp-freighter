import { describe, it, expect } from 'vitest';
import {
  validateRequiredConstants,
  validateDialogueTree,
  validateDialogueNode,
  validateDialogueChoice,
} from '../../src/game/data/dialogue/validation.js';

describe('validateRequiredConstants error paths', () => {
  it('does not throw with valid constants (smoke test)', () => {
    expect(() => validateRequiredConstants()).not.toThrow();
  });
});

describe('validateDialogueChoice error paths', () => {
  it('throws for null choice', () => {
    expect(() => validateDialogueChoice('node1', 0, null)).toThrow(
      'must be an object'
    );
  });

  it('throws for choice with missing text', () => {
    expect(() => validateDialogueChoice('node1', 0, { next: null })).toThrow(
      'must have a textKey'
    );
  });

  // Text outside the catalogs would stay English in every language
  it('throws for choice with plain text', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, { text: 'Hello', next: null })
    ).toThrow('must have a textKey');
  });

  it('throws for choice with non-string, non-null next', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, { textKey: 'common.ok', next: 123 })
    ).toThrow('next must be string or null');
  });

  it('throws for choice with non-number repGain', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, {
        textKey: 'common.ok',
        next: null,
        repGain: 'five',
      })
    ).toThrow('repGain must be number');
  });

  it('throws for choice with non-function condition', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, {
        textKey: 'common.ok',
        next: null,
        condition: 'not_a_function',
      })
    ).toThrow('condition must be function');
  });

  it('throws for choice with non-function action', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, {
        textKey: 'common.ok',
        next: null,
        action: 'not_a_function',
      })
    ).toThrow('action must be function');
  });

  it('accepts valid choice with all optional fields', () => {
    expect(() =>
      validateDialogueChoice('node1', 0, {
        textKey: 'common.ok',
        next: 'node2',
        repGain: 5,
        condition: () => true,
        action: () => {},
      })
    ).not.toThrow();
  });
});

describe('validateDialogueNode error paths', () => {
  it('throws for null node', () => {
    expect(() => validateDialogueNode('test', null)).toThrow(
      'must be an object'
    );
  });

  it('throws for node with missing text', () => {
    expect(() => validateDialogueNode('test', { choices: [] })).toThrow(
      'must have a textKey or a text function'
    );
  });

  it('throws for node with plain text', () => {
    expect(() =>
      validateDialogueNode('test', { text: 'Hello', choices: [] })
    ).toThrow('must have a textKey or a text function');
  });

  it('throws for node with missing choices', () => {
    expect(() =>
      validateDialogueNode('test', { textKey: 'common.ok' })
    ).toThrow('must have choices array');
  });

  it('accepts node with function text', () => {
    expect(() =>
      validateDialogueNode('test', { text: () => 'Hello', choices: [] })
    ).not.toThrow();
  });

  it('accepts a node with a message key instead of text', () => {
    expect(() =>
      validateDialogueNode('test', { textKey: 'common.ok', choices: [] })
    ).not.toThrow();
  });
});

describe('validateDialogueTree error paths', () => {
  it('throws for null tree', () => {
    expect(() => validateDialogueTree(null)).toThrow('must be an object');
  });

  it('throws for tree missing greeting node', () => {
    expect(() =>
      validateDialogueTree({ other: { textKey: 'common.ok', choices: [] } })
    ).toThrow('must have a greeting node');
  });

  it('accepts valid tree with greeting', () => {
    expect(() =>
      validateDialogueTree({
        greeting: {
          textKey: 'common.ok',
          choices: [{ textKey: 'common.ok', next: null }],
        },
      })
    ).not.toThrow();
  });
});
