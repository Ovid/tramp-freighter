import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { EVENT_NAMES } from '@game/event-names.js';

// The low-fuel narrative a rescue's time cost can set off must not be drawn
// over the open Encounter Outcome panel.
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
