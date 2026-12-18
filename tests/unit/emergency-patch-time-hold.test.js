import { describe, it, expect, vi, afterEach } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createRealGame } from '../test-utils.js';

// The patch's days pass while the Repair panel is open, so a time narrative
// waits for the next tick, as it does for an outcome's day cost.
describe('Emergency patch and time narratives', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function brokeGameWithCriticalHull() {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'patch-time-hold' });
    game.state.player.credits = 0;
    game.state.ship.hull = 5;
    game.eventEngineManager.clearEvents();
    game.eventEngineManager.registerEvent({
      id: 'test_time',
      type: 'time',
      category: 'narrative',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 1,
      content: { text: ['Time passes'] },
    });
    const fired = [];
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, (event) =>
      fired.push(event?.id)
    );
    return { game, fired };
  }

  it('holds a time narrative back while the patch is applied', () => {
    const { game, fired } = brokeGameWithCriticalHull();

    expect(game.applyEmergencyPatch('hull').success).toBe(true);

    expect(fired).toEqual([]);
  });

  it('lets the next passage of time run the held-back check', () => {
    const { game, fired } = brokeGameWithCriticalHull();
    game.applyEmergencyPatch('hull');

    game.updateTime(game.getDaysElapsed() + 1);

    expect(fired).toEqual(['test_time']);
  });
});
