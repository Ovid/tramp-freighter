/**
 * Loading a save emits karmaChanged and factionRepChanged, so danger panel
 * components get correct values after a mid-session load.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

describe('Save/Load Danger Events', () => {
  let manager;
  let emitSpy;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    manager = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    emitSpy = vi.spyOn(manager, 'emit');
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should emit karmaChanged with saved karma value after load', () => {
    manager.initNewGame();
    manager.state.player.karma = 42;

    manager.saveGame();

    emitSpy.mockClear();

    const loaded = manager.loadGame();
    expect(loaded).not.toBeNull();

    const karmaEmit = emitSpy.mock.calls.find(
      ([event]) => event === 'karmaChanged'
    );
    expect(karmaEmit).toBeDefined();
    expect(karmaEmit[1]).toBe(42);
  });

  it('should emit factionRepChanged with saved faction values after load', () => {
    manager.initNewGame();
    manager.state.player.factions = {
      authorities: 10,
      traders: -5,
      outlaws: 20,
      civilians: 15,
    };

    manager.saveGame();

    emitSpy.mockClear();

    const loaded = manager.loadGame();
    expect(loaded).not.toBeNull();

    const factionEmit = emitSpy.mock.calls.find(
      ([event]) => event === 'factionRepChanged'
    );
    expect(factionEmit).toBeDefined();
    expect(factionEmit[1]).toEqual({
      authorities: 10,
      traders: -5,
      outlaws: 20,
      civilians: 15,
    });
  });

  it('should emit karmaChanged with 0 when karma is missing from save', () => {
    manager.initNewGame();
    manager.saveGame();

    const savedData = JSON.parse(localStorage.getItem('trampFreighterSave'));
    delete savedData.player.karma;
    localStorage.setItem('trampFreighterSave', JSON.stringify(savedData));

    emitSpy.mockClear();

    const loaded = manager.loadGame();
    expect(loaded).not.toBeNull();

    const karmaEmit = emitSpy.mock.calls.find(
      ([event]) => event === 'karmaChanged'
    );
    expect(karmaEmit).toBeDefined();
    expect(karmaEmit[1]).toBe(0);
  });

  it('should emit factionRepChanged with the default factions when they are missing from the save', () => {
    manager.initNewGame();
    manager.saveGame();

    const savedData = JSON.parse(localStorage.getItem('trampFreighterSave'));
    delete savedData.player.factions;
    localStorage.setItem('trampFreighterSave', JSON.stringify(savedData));

    emitSpy.mockClear();

    const loaded = manager.loadGame();
    expect(loaded).not.toBeNull();

    const factionEmit = emitSpy.mock.calls.find(
      ([event]) => event === 'factionRepChanged'
    );
    expect(factionEmit).toBeDefined();
    expect(factionEmit[1]).toEqual({
      authorities: 0,
      traders: 0,
      outlaws: 0,
      civilians: 0,
    });
  });
});
