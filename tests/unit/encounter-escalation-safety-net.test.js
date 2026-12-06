import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

/**
 * Pins the threat escalation applied when a pirate negotiation escalates to
 * combat: the encounter the panels see afterwards carries the next threat
 * tier, whichever layer applies it.
 *
 * Feature: danger-system, negotiation escalation
 */

const ESCALATION = [
  ['weak', 'moderate'],
  ['moderate', 'strong'],
  ['strong', 'dangerous'],
  ['dangerous', 'dangerous'],
  [undefined, 'strong'],
];

describe('Encounter escalation safety net', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    game = createRealGame();
    vi.spyOn(game.negotiationManager, 'resolveNegotiation').mockReturnValue({
      escalate: true,
      success: false,
      description: 'The pirates are angered by your counter-proposal!',
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  for (const [from, to] of ESCALATION) {
    it(`escalating a ${from ?? 'tierless'} pirate encounter makes it ${to}`, () => {
      game.startEncounter({
        type: 'pirate',
        encounter: {
          id: 'pirate_test',
          type: 'pirate',
          systemId: 0,
          ...(from ? { threatLevel: from } : {}),
        },
      });

      game.chooseEncounterOption('negotiate');
      expect(game.chooseEncounterOption('counter_proposal')).toMatchObject({
        kind: 'escalated',
      });

      expect(game.getOpenEncounter().encounter.encounter.threatLevel).toBe(to);
    });
  }
});
