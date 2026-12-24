import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const ALPHA_CENTAURI = 1;

/**
 * Docks at `system`, resolves whatever narrative shows, choosing `pick`, and
 * undocks. Returns the narrative's id, or undefined when none showed.
 */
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

  it.each([
    ['filling in the forms', 0, 1],
    ['jumping the queue', 1, -1],
  ])('makes %s at Sol a free karma choice', (_label, pick, karmaChange) => {
    const game = createRealGame({ seed: 'region-events' });
    dockAt(game, SOL);
    const { credits, karma } = game.state.player;

    expect(dockAt(game, SOL, pick)).toBe('dock_region_sol_sphere');

    expect(game.state.player.karma).toBe(karma + karmaChange);
    expect(game.state.player.credits).toBe(credits);
  });
});
