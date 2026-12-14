import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { addStateDefaults } from '@game/state/state-validators.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { createRealGame } from '../test-utils.js';

describe('pendingArrival', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    // A seed whose first jump opens no encounter, which would block docking
    game = createRealGame({ navigation: true, seed: 'b' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('is false on a new game', () => {
    expect(game.getPlayer().pendingArrival).toBe(false);
  });

  it('is set by a completed jump', async () => {
    const dest = game.navigationSystem.getConnectedSystems(0)[0];
    await game.executeJump(dest);
    expect(game.getPlayer().pendingArrival).toBe(true);
  });

  it('is cleared by the first dock and a redock is not an arrival', async () => {
    const dest = game.navigationSystem.getConnectedSystems(0)[0];
    await game.executeJump(dest);

    expect(game.dock().arrival).not.toBeNull();
    expect(game.getPlayer().pendingArrival).toBe(false);
    game.undock();
    expect(game.dock().arrival).toBeNull();
  });

  it('defaults to false when an old save lacks it', () => {
    const state = structuredClone(game.state);
    delete state.player.pendingArrival;
    expect(addStateDefaults(state, STAR_DATA).player.pendingArrival).toBe(
      false
    );
  });
});
