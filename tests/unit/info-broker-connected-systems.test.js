'use strict';

import { describe, it, expect } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';

describe('Information Broker - Connected Systems Filter', () => {
  it('should only list systems connected to current system', () => {
    const starData = [
      { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
      { id: 1, name: 'Alpha Centauri', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
      { id: 2, name: 'Barnard', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
      { id: 3, name: 'Wolf 359', x: 0, y: 0, z: 10, type: 'M6V', st: 0 },
    ];

    const wormholeData = [
      [0, 1], // Sol <-> Alpha Centauri
      [0, 2], // Sol <-> Barnard
    ];
    const game = new GameCoordinator(starData, wormholeData);
    game.initNewGame();

    const available = game.listAvailableIntelligence();

    expect(available.length).toBe(2);

    // Ids, not names: the listing names systems from the star catalog,
    // which this test's made-up star data doesn't match
    const systemIds = available.map((opt) => opt.systemId);
    expect(systemIds).toContain(1);
    expect(systemIds).toContain(2);
    expect(systemIds).not.toContain(3);
    expect(systemIds).not.toContain(0);
  });

  it('should update available systems when player moves to different system', () => {
    const starData = [
      { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
      { id: 1, name: 'Alpha Centauri', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
      { id: 2, name: 'Barnard', x: 0, y: 10, z: 0, type: 'M4V', st: 0 },
      { id: 3, name: 'Wolf 359', x: 0, y: 0, z: 10, type: 'M6V', st: 0 },
    ];

    const wormholeData = [
      [0, 1], // Sol <-> Alpha Centauri
      [0, 2], // Sol <-> Barnard
      [1, 3], // Alpha Centauri <-> Wolf 359
    ];
    const game = new GameCoordinator(starData, wormholeData);
    game.initNewGame();

    let available = game.listAvailableIntelligence();
    expect(available.length).toBe(2);
    let systemIds = available.map((opt) => opt.systemId);
    expect(systemIds).toContain(1);
    expect(systemIds).toContain(2);

    game.updateLocation(1);

    available = game.listAvailableIntelligence();
    expect(available.length).toBe(2);
    systemIds = available.map((opt) => opt.systemId);
    expect(systemIds).toContain(0);
    expect(systemIds).toContain(3);
    expect(systemIds).not.toContain(2); // Not connected to Alpha Centauri
  });

  it('should return empty list if current system has no connections', () => {
    const starData = [
      { id: 0, name: 'Sol', x: 0, y: 0, z: 0, type: 'G2V', st: 1 },
      { id: 1, name: 'Alpha Centauri', x: 10, y: 0, z: 0, type: 'G2V', st: 1 },
    ];

    const wormholeData = [];
    const game = new GameCoordinator(starData, wormholeData);
    game.initNewGame();

    const available = game.listAvailableIntelligence();
    expect(available.length).toBe(0);
  });
});
