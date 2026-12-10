import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';

// The game resolves a narrative choice in one call, so the panel only shows
// what came back.
function narrativeEvent(choice, overrides = {}) {
  return {
    id: 'test_narrative',
    category: 'narrative',
    type: 'dock',
    trigger: { system: null, condition: null, chance: 1 },
    once: false,
    priority: 1,
    cooldown: 5,
    content: { text: ['A stranger waves you over.'], choices: [choice] },
    ...overrides,
  };
}

describe('resolveNarrativeChoice', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies the choice and reports no chain when there is none', () => {
    const credits = game.getState().player.credits;
    const choice = {
      text: 'Take it',
      effects: { costs: {}, rewards: { credits: 50 } },
      flags: ['took_it'],
      next: null,
    };
    const event = narrativeEvent(choice);

    const result = game.resolveNarrativeChoice(event, choice);

    expect(result).toEqual({
      salvageMessages: [],
      favorRefusal: null,
      nextEvent: null,
    });
    expect(game.getState().player.credits).toBe(credits + 50);
    expect(game.getNarrativeFlags().took_it).toBe(true);
  });
});
