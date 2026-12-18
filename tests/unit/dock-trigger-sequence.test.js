import { describe, it, expect, vi, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createRealGame } from '../test-utils.js';

// Like a jump, a dock runs its narrative check from the dock action itself,
// after DOCKED listeners have run, rather than as one more DOCKED listener.
describe('Dock narrative check', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function gameWithDockNarrative() {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'dock-sequence' });
    game.eventEngineManager.clearEvents();
    game.eventEngineManager.registerEvent({
      id: 'test_dock',
      type: 'dock',
      category: 'narrative',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 1,
      content: { text: ['Docked'] },
    });
    const fired = [];
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, (event) =>
      fired.push(event?.id)
    );
    return { game, fired };
  }

  it('runs when the ship docks', () => {
    const { game, fired } = gameWithDockNarrative();

    game.dock();

    expect(fired).toEqual(['test_dock']);
  });

  it('does not run for a DOCKED announcement on its own', () => {
    const { game, fired } = gameWithDockNarrative();

    game.emit(EVENT_NAMES.DOCKED, { systemId: game.getCurrentSystem().id });

    expect(fired).toEqual([]);
  });

  it('cannot fail the dock or stop the system being recorded', () => {
    const { game } = gameWithDockNarrative();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(game.eventEngineManager, 'checkEvents').mockImplementation(() => {
      throw new Error('broken event');
    });
    const systemId = game.getCurrentSystem().id;

    expect(game.dock().success).toBe(true);
    expect(game.state.world.narrativeEvents.dockedSystems).toContain(systemId);
  });
});
