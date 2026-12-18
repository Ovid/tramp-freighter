import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { EVENT_NAMES } from '@game/event-names.js';

// A rescue's "+2 days" ticked the clock while the Encounter Outcome panel
// was open, and the low-fuel narrative it set off was drawn over the panel.
describe('encounter outcome time cost', () => {
  let game;
  let narratives;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
    game.updateFuel(3);
    narratives = [];
    game.subscribe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED, (e) =>
      narratives.push(e?.id)
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('a plain day tick shows the low-fuel warning', () => {
    game.updateTime(game.state.player.daysElapsed + 2);
    expect(narratives).toContain('cond_low_fuel');
  });

  it('an outcome day cost does not open a narrative over the encounter', () => {
    game.applyEncounterOutcome({ costs: { days: 2 } });
    expect(narratives).toEqual([]);
  });
});
