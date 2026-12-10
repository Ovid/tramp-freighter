import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

// Quest docking and jump logic run as bus subscribers. A fault in one must
// not stop the rest of the dock or jump: the bus contains it.
const SOL = 0;
const NEIGHBOUR = WORMHOLE_DATA.find(([a, b]) => a === SOL || b === SOL).find(
  (id) => id !== SOL
);

describe('quest subscriber faults', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    game = createRealGame({ navigation: true });
    game.state.ship.fuel = 100;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a throwing quest dock handler does not stop the dock', () => {
    vi.spyOn(game.questManager, 'onDock').mockImplementation(() => {
      throw new Error('boom');
    });
    const completeDock = vi.spyOn(game.encounterTriggerManager, 'completeDock');

    const result = game.dock();

    expect(result.success).toBe(true);
    expect(completeDock).toHaveBeenCalledWith(SOL);
    expect(game.state.world.narrativeEvents.dockedSystems).toContain(SOL);
    expect(console.error).toHaveBeenCalled();
  });

  it('a throwing quest jump handler does not stop the jump', async () => {
    vi.spyOn(game.questManager, 'onJump').mockImplementation(() => {
      throw new Error('boom');
    });

    const result = await game.executeJump(NEIGHBOUR);

    expect(result.success).toBe(true);
    expect(game.state.player.currentSystem).toBe(NEIGHBOUR);
    expect(console.error).toHaveBeenCalled();
  });
});
