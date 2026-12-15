import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { SAVE_KEY } from '../../src/game/save-format.js';
import { createRealGame } from '../test-utils.js';

/**
 * Pins what reaches the save after each path that writes the narrative-event
 * slice, and the order of docking work, from the game's side.
 *
 * Feature: event-engine, save-load
 */

// Far enough from Sol for the Stage 2 exotic-matter scan
const FAR_SYSTEM = 99;

function savedNarrativeEvents(game) {
  game.saveLoadManager.flushSave();
  return JSON.parse(localStorage.getItem(SAVE_KEY)).world.narrativeEvents;
}

describe('Narrative-event writes and dock order', () => {
  beforeEach(() => {
    const store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key),
      clear: () => store.clear(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('saves the docked system after a dock', () => {
    const game = createRealGame({ seed: 'narrative-writes' });
    game.state.player.currentSystem = FAR_SYSTEM;

    expect(game.dock().success).toBe(true);

    expect(savedNarrativeEvents(game).dockedSystems).toContain(FAR_SYSTEM);
  });

  it("saves Cole's first-payment hint flag after the first debt payment", () => {
    const game = createRealGame({ seed: 'narrative-writes' });
    game.state.player.credits = 100000;

    expect(game.makeDebtPayment(500).success).toBe(true);

    expect(savedNarrativeEvents(game).flags.cole_first_payment_hint).toBe(true);
  });

  it('runs the quest scan on dock before dock narrative events fire', () => {
    const game = createRealGame({ seed: 'narrative-writes' });
    game.questManager.getQuestState('tanaka').stage = 2;
    game.state.player.currentSystem = FAR_SYSTEM;
    game.eventEngineManager.clearEvents();
    game.eventEngineManager.registerEvent({
      id: 'test_dock_narrative',
      type: 'dock',
      category: 'narrative',
      trigger: { system: null, condition: null, chance: 1.0 },
      once: false,
      cooldown: 0,
      priority: 1,
      content: { speaker: 'chen_barnards', text: ['static'] },
    });
    const order = [];
    for (const name of [
      EVENT_NAMES.EXOTIC_MATTER_COLLECTED,
      EVENT_NAMES.EXOTIC_MATTER_NOT_FOUND,
      EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED,
    ]) {
      game.subscribe(name, () => order.push(name));
    }

    game.dock();

    expect(order).toHaveLength(2);
    expect(order[1]).toBe(EVENT_NAMES.NARRATIVE_EVENT_TRIGGERED);
  });
});
