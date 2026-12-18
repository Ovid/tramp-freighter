import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame, showNarrative } from '../test-utils.js';
import { t } from '@i18n/index.js';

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

    const result = game.resolveNarrativeChoice(
      showNarrative(game, event),
      choice
    );

    expect(result).toEqual({
      salvageMessages: [],
      favorRefusal: null,
      nextEvent: null,
    });
    expect(game.getState().player.credits).toBe(credits + 50);
    expect(game.getNarrativeFlags().took_it).toBe(true);
  });

  it('marks the event fired and starts its cooldown from today', () => {
    const choice = { text: 'Go', next: null };
    const event = narrativeEvent(choice, { cooldown: 5 });
    const today = game.getState().player.daysElapsed;

    game.resolveNarrativeChoice(showNarrative(game, event), choice);

    const narrative = game.getState().world.narrativeEvents;
    expect(narrative.fired).toContain('test_narrative');
    expect(narrative.cooldowns.test_narrative).toBe(today + 5);
  });

  it('starts no cooldown for an event without one', () => {
    const choice = { text: 'Go', next: null };
    const event = narrativeEvent(choice, { cooldown: 0 });

    game.resolveNarrativeChoice(showNarrative(game, event), choice);

    const narrative = game.getState().world.narrativeEvents;
    expect(narrative.fired).toContain('test_narrative');
    expect(narrative.cooldowns).not.toHaveProperty('test_narrative');
  });

  it('leaves credits alone when the choice has empty effects', () => {
    const credits = game.getState().player.credits;
    const choice = { text: 'Go', effects: { costs: {}, rewards: {} } };

    game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(game.getState().player.credits).toBe(credits);
  });

  it('applies a cost', () => {
    const credits = game.getState().player.credits;
    const choice = {
      text: 'Pay',
      effects: { costs: { credits: 30 }, rewards: {} },
    };

    game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(game.getState().player.credits).toBe(credits - 30);
  });

  it('returns the salvage notes from a reward that does not fit', () => {
    const room = game.getCargoRemaining();
    const choice = {
      text: 'Salvage',
      effects: {
        costs: {},
        rewards: { cargo: [{ good: 'grain', qty: room + 5, buyPrice: 0 }] },
      },
    };

    const { salvageMessages } = game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(salvageMessages).toEqual([
      t('game.outcome.partialFit', { fitted: room, total: room + 5 }),
    ]);
  });

  it('returns why a favor reward was refused', () => {
    const choice = {
      text: 'Take the favor',
      effects: { costs: {}, rewards: { coleFavor: 'accept' } },
    };

    const { favorRefusal } = game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(favorRefusal).toBe(t('game.debt.noFavorPending'));
  });

  it('returns the authored narrative event a choice names', () => {
    const choice = { text: 'Go on', next: 'dock_sol_first' };

    const { nextEvent } = game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(nextEvent?.id).toBe('dock_sol_first');
  });

  it('returns an inline next step without looking it up', () => {
    const step = narrativeEvent({ text: 'End' }, { id: 'inline_step' });
    const choice = { text: 'Go on', next: 'dock_sol_first', nextEvent: step };

    const { nextEvent } = game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(nextEvent).toBe(step);
  });

  it('returns no next step when the named event does not exist', () => {
    const choice = { text: 'Go on', next: 'no_such_event' };

    const { nextEvent } = game.resolveNarrativeChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(nextEvent).toBeNull();
  });

  it('refuses a choice the player was not shown, and changes nothing', () => {
    const credits = game.getState().player.credits;
    const choice = {
      text: 'Take it',
      effects: { costs: {}, rewards: { credits: 50 } },
    };
    const offstage = narrativeEvent(choice);
    const shown = showNarrative(game, narrativeEvent({ text: 'Leave' }));

    expect(() => game.resolveNarrativeChoice(offstage, choice)).toThrow(
      'Narrative choice for test_narrative, which is not showing'
    );
    expect(() => game.resolveNarrativeChoice(shown, choice)).toThrow(
      'Narrative choice for test_narrative, which is not showing'
    );
    expect(game.getState().player.credits).toBe(credits);
    expect(game.getState().world.narrativeEvents.fired).not.toContain(
      'test_narrative'
    );
  });

  it('changes nothing when the choice chains to a non-narrative event', () => {
    const credits = game.getState().player.credits;
    const choice = {
      text: 'Look',
      next: 'danger_pirate',
      flags: ['looked'],
      effects: { costs: { credits: 10 }, rewards: {} },
    };

    expect(() =>
      game.resolveNarrativeChoice(
        showNarrative(game, narrativeEvent(choice)),
        choice
      )
    ).toThrow(
      'Narrative chain to danger_pirate, which is not a narrative event'
    );

    const narrative = game.getState().world.narrativeEvents;
    expect(game.getState().player.credits).toBe(credits);
    expect(game.getNarrativeFlags()).not.toHaveProperty('looked');
    expect(narrative.fired).not.toContain('test_narrative');
  });
});

describe('EventEngineManager.resolveChoice', () => {
  it('resolves a narrative choice on its own, so the coordinator only delegates', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createTestGame();
    const credits = game.getState().player.credits;
    const choice = {
      text: 'Take it',
      effects: { costs: {}, rewards: { credits: 50 } },
      flags: ['took_it'],
    };

    const result = game.eventEngineManager.resolveChoice(
      showNarrative(game, narrativeEvent(choice)),
      choice
    );

    expect(result).toEqual({
      salvageMessages: [],
      favorRefusal: null,
      nextEvent: null,
    });
    expect(game.getState().player.credits).toBe(credits + 50);
    expect(game.getNarrativeFlags().took_it).toBe(true);
    expect(game.getState().world.narrativeEvents.fired).toContain(
      'test_narrative'
    );
    vi.restoreAllMocks();
  });
});
