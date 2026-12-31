import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { createRealGame, showNarrative } from '../test-utils.js';

describe('stories over several steps', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rests a repeatable story whose choice leads to another step', () => {
    const game = createRealGame({ seed: 'q0' });
    const today = 20;
    game.state.player.daysElapsed = today;
    const salvage = showNarrative(game, game.getEventById('jump_salvage'));
    game.resolveNarrativeChoice(salvage, salvage.content.choices[0]);
    const result = game.getCurrentNarrative();
    expect(result.id).toBe('jump_salvage_result');
    game.resolveNarrativeChoice(result, result.content.choices[0]);

    // The story is certain to pass its roll, so only its rest can stop it
    const offeredAfter = (days) => {
      game.state.player.daysElapsed = today + days;
      return game.eventEngineManager.checkEvents(
        'jump',
        { system: SOL_SYSTEM_ID, chances: { salvage_chance: 1 } },
        () => 0
      )?.id;
    };

    for (const days of [0, 1, 2, 3, 4]) {
      expect(offeredAfter(days), `${days} days later`).not.toBe('jump_salvage');
    }
    expect(offeredAfter(5)).toBe('jump_salvage');
  });

  it('shows a waiting story with the figures from when it fired', () => {
    const game = createRealGame({ seed: 'q0' });
    const first = showNarrative(game, game.getEventById('dock_sol_first'));
    game.state.ship.fuel = 11;
    showNarrative(game, {
      id: 'fuel_report',
      type: 'dock',
      category: 'narrative',
      trigger: { system: null, condition: null, chance: 1 },
      once: false,
      cooldown: 0,
      priority: 1,
      content: { text: [], choices: [] },
      generateContent: (state) => ({ text: [`Fuel ${state.ship.fuel}`] }),
    });

    game.state.ship.fuel = 99;
    game.resolveNarrativeChoice(first, first.content.choices[0]);

    expect(game.getCurrentNarrative().id).toBe('fuel_report');
    expect(game.getCurrentNarrative().content.text).toEqual(['Fuel 11']);
  });

  // Today's behavior, not the wanted one: the roadmap's findings log has it as
  // "An unanswered story doesn't stop a jump"
  it('lets the ship jump with a story unanswered', async () => {
    const game = createRealGame({ seed: 'q0' });
    game.undock();
    game.dock();
    expect(game.getCurrentNarrative().id).toBe('dock_sol_first');
    const [target] = game.navigationSystem.getConnectedSystems(SOL_SYSTEM_ID);

    const jump = await game.executeJump(target);

    expect(jump.success).toBe(true);
    expect(game.getState().player.currentSystem).toBe(target);
    expect(game.getCurrentNarrative().id).toBe('dock_sol_first');
  });
});
