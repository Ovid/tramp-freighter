import { describe, it, expect, vi } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { createTestGame } from '../test-utils.js';

/**
 * Feature: open encounter, DangerManager ownership
 */
const PIRATE = {
  type: 'pirate',
  encounter: {
    id: 'p1',
    type: 'pirate',
    systemId: 0,
    threatLevel: 'moderate',
  },
};

describe('DangerManager open encounter', () => {
  it('openEncounter records the encounter in the initial phase, marks dirty and emits', () => {
    const game = createTestGame();
    const markDirty = vi.spyOn(game, 'markDirty');
    const changed = vi.fn();
    game.subscribe(EVENT_NAMES.ENCOUNTER_CHANGED, changed);

    game.dangerManager.openEncounter(PIRATE);

    const expected = { encounter: PIRATE, phase: 'initial', escalated: false };
    expect(game.getState().world.openEncounter).toEqual(expected);
    expect(markDirty).toHaveBeenCalled();
    expect(changed).toHaveBeenLastCalledWith(expected);
  });

  it('refuses to open a second encounter', () => {
    const game = createTestGame();
    game.dangerManager.openEncounter(PIRATE);
    expect(() => game.dangerManager.openEncounter(PIRATE)).toThrow(
      /already open/
    );
  });

  it('closeEncounter clears it and emits null', () => {
    const game = createTestGame();
    const changed = vi.fn();
    game.subscribe(EVENT_NAMES.ENCOUNTER_CHANGED, changed);
    game.dangerManager.openEncounter(PIRATE);
    game.dangerManager.closeEncounter();
    expect(game.getState().world.openEncounter).toBeNull();
    expect(changed).toHaveBeenLastCalledWith(null);
  });

  it('escalateOpenEncounter raises the threat, marks it escalated and returns to initial', () => {
    const game = createTestGame();
    game.dangerManager.openEncounter(PIRATE);
    game.dangerManager.setEncounterPhase('negotiation');
    game.dangerManager.escalateOpenEncounter();
    const open = game.getState().world.openEncounter;
    expect(open.phase).toBe('initial');
    expect(open.escalated).toBe(true);
    expect(open.encounter.encounter.threatLevel).toBe('strong');
  });

  it('startEncounter opens the encounter, then announces it', () => {
    const game = createTestGame();
    const triggered = vi.fn(() => {
      // Listeners see it already open, so a reload at that moment restores it
      expect(game.getOpenEncounter()).not.toBeNull();
    });
    game.subscribe(EVENT_NAMES.ENCOUNTER_TRIGGERED, triggered);
    game.startEncounter(PIRATE);
    expect(triggered).toHaveBeenCalledWith(PIRATE);
  });

  it('abandonEncounter closes it', () => {
    const game = createTestGame();
    game.startEncounter(PIRATE);
    game.abandonEncounter();
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('a danger event from the trigger opens the encounter', () => {
    const game = createTestGame();
    vi.spyOn(game.encounterTriggerManager, 'generateEncounter').mockReturnValue(
      PIRATE
    );
    game.encounterTriggerManager.dispatch(
      { id: 'danger_test', category: 'danger' },
      { system: 0 }
    );
    expect(game.getOpenEncounter()?.encounter).toEqual(PIRATE);
  });
});
