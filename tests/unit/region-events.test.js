import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { NARRATIVE_EVENT_CONFIG } from '../../src/game/constants/narrative.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;

/** Docks at `system` and resolves whatever narrative shows, choosing `pick`. */
function dockAt(game, system, pick = 0) {
  game.state.player.currentSystem = system;
  game.dock();
  const shown = game.getCurrentNarrative();
  if (shown) {
    game.resolveNarrativeChoice(shown, shown.content.choices[pick]);
  }
  game.undock();
  return shown?.id;
}

describe('region first-dock events', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fires once on the first dock in a region', () => {
    const game = createRealGame({ seed: 'region-events' });

    expect(dockAt(game, ALPHA_CENTAURI)).toBe('dock_region_centauri_cluster');
    expect(dockAt(game, ALPHA_CENTAURI)).not.toBe(
      'dock_region_centauri_cluster'
    );
  });

  it('lets the Sol story event win, then fires the region event', () => {
    const game = createRealGame({ seed: 'region-events' });

    expect(dockAt(game, SOL)).toBe('dock_sol_first');
    expect(dockAt(game, SOL)).toBe('dock_region_sol_sphere');
  });

  it('takes only what the player has when the bribe is unaffordable', () => {
    const game = createRealGame({ seed: 'region-events' });
    dockAt(game, SOL);
    game.state.player.credits = NARRATIVE_EVENT_CONFIG.REGION_EVENT_BRIBE - 1;
    game.state.player.currentSystem = SOL;
    game.dock();
    const shown = game.getCurrentNarrative();
    expect(shown?.id).toBe('dock_region_sol_sphere');

    game.resolveNarrativeChoice(shown, shown.content.choices[1]);

    expect(game.state.player.credits).toBe(0);
  });
});
