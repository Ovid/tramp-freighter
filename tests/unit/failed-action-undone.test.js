import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createRealGame, showNarrative } from '../test-utils.js';

describe('an action that throws partway leaves the game as it was', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'undo' });
  });

  afterEach(() => vi.restoreAllMocks());

  // Runs among the daily jobs, after the day and the costs are written
  const breakDailyJobs = () =>
    vi.spyOn(game.debtManager, 'processTick').mockImplementation(() => {
      throw new Error('daily job failed');
    });

  it('a jump', async () => {
    const before = structuredClone(game.state);
    const fuels = [];
    game.subscribe(EVENT_NAMES.FUEL_CHANGED, (fuel) => fuels.push(fuel));
    breakDailyJobs();
    const [target] = game.getConnectedSystems(before.player.currentSystem);

    await expect(game.executeJump(target)).rejects.toThrow('daily job failed');

    expect(game.state).toEqual(before);
    // The UI heard the fuel go, so it must hear it come back
    expect(fuels.length).toBeGreaterThan(1);
    expect(fuels.at(-1)).toBe(before.ship.fuel);
  });

  const expectUndone = (act) => {
    const before = structuredClone(game.state);
    breakDailyJobs();
    expect(act).toThrow('daily job failed');
    expect(game.state).toEqual(before);
  };

  it('an emergency patch', () => {
    game.state.ship.engine = 5;
    // Patches are only for players who can't pay for a repair
    game.state.player.credits = 0;
    expectUndone(() => game.applyEmergencyPatch('engine'));
  });

  it('an encounter choice, except that the encounter closes', () => {
    const before = structuredClone(game.state);
    game.dangerManager.openEncounter({
      type: 'distress_call',
      encounter: { id: 'd1', type: 'civilian_distress', options: ['respond'] },
    });
    breakDailyJobs();

    expect(() => game.chooseEncounterOption('respond')).toThrow(
      'daily job failed'
    );

    // Left open, it would come back broken on every reload
    expect(game.state).toEqual(before);
    expect(game.getOpenEncounter()).toBeNull();
  });

  const story = (id, content) => ({
    id,
    type: 'dock',
    category: 'narrative',
    once: false,
    cooldown: 0,
    priority: 1,
    trigger: { system: null, condition: null, chance: 1 },
    ...content,
  });
  const wait = { text: 'Wait', effects: { costs: { days: 2 } }, next: null };

  it('a story choice, except that the story closes', () => {
    const before = structuredClone(game.state);
    const step = showNarrative(
      game,
      story('test_narrative', { content: { text: ['Test'], choices: [wait] } })
    );
    breakDailyJobs();

    expect(() => game.resolveNarrativeChoice(step, wait)).toThrow(
      'daily job failed'
    );

    // Left open, it would throw again on every try and after every reload
    expect(game.state).toEqual(before);
    expect(game.getCurrentNarrative()).toBeNull();
  });

  it('a story choice in a chained step, which closes the whole story', () => {
    const next = story('second_step', {
      content: { text: ['Then'], choices: [wait] },
    });
    const goOn = { text: 'Go on', flags: ['went_on'], nextEvent: next };
    const step = showNarrative(
      game,
      story('test_narrative', { content: { text: ['Test'], choices: [goOn] } })
    );
    const { nextEvent } = game.resolveNarrativeChoice(step, goOn);
    breakDailyJobs();

    expect(() => game.resolveNarrativeChoice(nextEvent, wait)).toThrow(
      'daily job failed'
    );

    expect(game.getCurrentNarrative()).toBeNull();
    const { pending, fired, flags } = game.state.world.narrativeEvents;
    expect(pending).toEqual([]);
    // The step before it had already been taken
    expect(fired).toContain('test_narrative');
    expect(flags.went_on).toBe(true);
  });

  describe('a story whose choice threw', () => {
    // Ahead of every authored story, so nothing else decides which shows
    const FIRST = 9999;
    let failing;

    beforeEach(() => {
      game.registerEvents([
        story('broken', {
          priority: FIRST,
          content: { text: ['Test'], choices: [wait] },
        }),
        story('behind_it', {
          priority: FIRST - 1,
          content: { text: ['Next'], choices: [wait] },
        }),
      ]);
      failing = breakDailyJobs();
      game.dock();
      const step = game.getCurrentNarrative();
      expect(step.id).toBe('broken');
      expect(() =>
        game.resolveNarrativeChoice(step, step.content.choices[0])
      ).toThrow('daily job failed');
    });

    it('gives way to the next story at the next dock', () => {
      game.undock();
      game.dock();

      expect(game.getCurrentNarrative()?.id).toBe('behind_it');
    });

    it('is offered again once a game is loaded', () => {
      failing.mockRestore();
      const { broken } = Object.fromEntries(
        game.eventEngineManager.events.map((event) => [event.id, event])
      );
      expect(game.restoreState(structuredClone(game.state)).success).toBe(true);
      // Loading registers only the authored stories
      game.registerEvents([broken]);

      game.dock();

      expect(game.getCurrentNarrative()?.id).toBe('broken');
    });
  });

  it('a story whose second step threw is not offered again', () => {
    const first = 'opens_broken';
    game.registerEvents([
      story(first, {
        priority: 9999,
        content: { text: ['Test'], choices: [{ text: 'Go', next: 'broken' }] },
      }),
      story('broken', {
        type: 'chain',
        content: { text: ['Then'], choices: [wait] },
      }),
    ]);
    game.dock();
    const step = game.getCurrentNarrative();
    expect(step.id).toBe(first);
    const { nextEvent } = game.resolveNarrativeChoice(
      step,
      step.content.choices[0]
    );
    breakDailyJobs();
    expect(() => game.resolveNarrativeChoice(nextEvent, wait)).toThrow(
      'daily job failed'
    );

    game.undock();
    game.dock();

    expect(game.getCurrentNarrative()?.id).not.toBe(first);
  });

  it('the debt-free story is not shown again at a second payoff', () => {
    game.emit(EVENT_NAMES.DEBT_CLEARED);
    const step = game.getCurrentNarrative();
    expect(step.id).toBe('cond_debt_free');
    vi.spyOn(game.outcomeManager, 'apply').mockImplementation(() => {
      throw new Error('outcome failed');
    });
    expect(() =>
      game.resolveNarrativeChoice(step, step.content.choices[0])
    ).toThrow('outcome failed');

    game.emit(EVENT_NAMES.DEBT_CLEARED);

    expect(game.getCurrentNarrative()).toBeNull();
  });

  it('a choice from a story no longer showing, which leaves the one that is', () => {
    const offstage = story('offstage', {
      content: { text: ['Gone'], choices: [wait] },
    });
    const step = showNarrative(
      game,
      story('test_narrative', { content: { text: ['Test'], choices: [wait] } })
    );

    expect(() => game.resolveNarrativeChoice(offstage, wait)).toThrow(
      'which is not showing'
    );

    expect(game.getCurrentNarrative()).toBe(step);
  });

  it('a story choice, whose queue moves on past a story that cannot be built', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const step = showNarrative(
      game,
      story('test_narrative', { content: { text: ['Test'], choices: [wait] } })
    );
    const broken = story('broken', {
      content: { text: [], choices: [] },
      generateContent: () => {
        throw new Error('no content');
      },
    });
    game.registerEvents([broken]);
    // As a loaded save would hold it: queued, and not built yet
    game.state.world.narrativeEvents.pending.push('broken', 'dock_sol_first');
    breakDailyJobs();

    expect(() => game.resolveNarrativeChoice(step, wait)).toThrow(
      'daily job failed'
    );

    expect(game.getCurrentNarrative()?.id).toBe('dock_sol_first');
  });
});
