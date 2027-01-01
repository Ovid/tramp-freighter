import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';

describe('Navigation UX Integration (React)', () => {
  let game;
  let navSystem;

  beforeEach(() => {
    localStorage.clear();

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    navSystem = game.navigationSystem;

    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should complete full navigation workflow from current system', async () => {
    game.initNewGame();

    const currentSystemId = game.getPlayer().currentSystem;
    const currentStar = STAR_DATA.find((s) => s.id === currentSystemId);
    expect(currentStar).toBeDefined();

    const connectedIds = navSystem.getConnectedSystems(currentSystemId);
    expect(connectedIds.length).toBeGreaterThan(0);

    const connectedSystems = connectedIds.map((id) => {
      const targetStar = STAR_DATA.find((s) => s.id === id);
      const distance = navSystem.calculateDistanceBetween(
        currentStar,
        targetStar
      );
      const engineCondition = game.getState().ship.engine;
      const quirks = game.getState().ship.quirks || [];
      const fuelCost = navSystem.calculateFuelCostWithCondition(
        distance,
        engineCondition,
        game.applyQuirkModifiers.bind(game),
        quirks
      );
      const jumpTime = navSystem.calculateJumpTimeWithCondition(
        distance,
        engineCondition
      );

      return {
        id,
        name: starName(targetStar.id),
        distance,
        fuelCost,
        jumpTime,
      };
    });

    expect(connectedSystems.length).toBe(connectedIds.length);

    const targetSystem = connectedSystems[0];
    const targetSystemId = targetSystem.id;

    const initialFuel = game.getShip().fuel;
    const engineCondition = game.getShip().engine;
    const quirks = game.getShip().quirks || [];
    const validation = navSystem.validateJump(
      currentSystemId,
      targetSystemId,
      initialFuel,
      engineCondition,
      game.applyQuirkModifiers.bind(game),
      quirks
    );

    expect(validation.valid).toBe(true);
    expect(validation.distance).toBeGreaterThan(0);
    expect(validation.fuelCost).toBeGreaterThan(0);
    expect(validation.jumpTime).toBeGreaterThan(0);

    const initialDays = game.getPlayer().daysElapsed;
    const result = await game.executeJump(targetSystemId);

    expect(result.success).toBe(true);
    expect(result.reason).toBeUndefined();

    const newLocation = game.getPlayer().currentSystem;
    const newFuel = game.getShip().fuel;
    const newDays = game.getPlayer().daysElapsed;

    expect(newLocation).toBe(targetSystemId);
    expect(newFuel).toBe(initialFuel - validation.fuelCost);
    expect(newDays).toBe(initialDays + validation.jumpTime);
  });

  it('should prevent jump when insufficient fuel', async () => {
    game.initNewGame();

    const currentSystemId = game.getPlayer().currentSystem;
    const connectedIds = navSystem.getConnectedSystems(currentSystemId);

    game.updateFuel(5);
    const lowFuel = game.getShip().fuel;

    let unreachableSystem = null;
    for (const id of connectedIds) {
      const currentStar = STAR_DATA.find((s) => s.id === currentSystemId);
      const targetStar = STAR_DATA.find((s) => s.id === id);
      const distance = navSystem.calculateDistanceBetween(
        currentStar,
        targetStar
      );
      const engineCondition = game.getState().ship.engine;
      const quirks = game.getState().ship.quirks || [];
      const fuelCost = navSystem.calculateFuelCostWithCondition(
        distance,
        engineCondition,
        game.applyQuirkModifiers.bind(game),
        quirks
      );

      if (fuelCost > lowFuel) {
        unreachableSystem = id;
        break;
      }
    }

    if (unreachableSystem) {
      const validation = navSystem.validateJump(
        currentSystemId,
        unreachableSystem,
        lowFuel
      );

      expect(validation.valid).toBe(false);
      expect(validation.reason).toContain('Insufficient fuel');

      const result = await game.executeJump(unreachableSystem);
      expect(result.success).toBe(false);

      expect(game.getPlayer().currentSystem).toBe(currentSystemId);
    }
  });

  it('should show all reachable systems with sufficient fuel', () => {
    game.initNewGame();

    const currentSystemId = game.getPlayer().currentSystem;
    const currentStar = STAR_DATA.find((s) => s.id === currentSystemId);
    const currentFuel = game.getShip().fuel;
    const connectedIds = navSystem.getConnectedSystems(currentSystemId);

    const reachableSystems = [];
    const unreachableSystems = [];

    connectedIds.forEach((id) => {
      const targetStar = STAR_DATA.find((s) => s.id === id);
      const distance = navSystem.calculateDistanceBetween(
        currentStar,
        targetStar
      );
      const engineCondition = game.getState().ship.engine;
      const quirks = game.getState().ship.quirks || [];
      const fuelCost = navSystem.calculateFuelCostWithCondition(
        distance,
        engineCondition,
        game.applyQuirkModifiers.bind(game),
        quirks
      );

      if (currentFuel >= fuelCost) {
        reachableSystems.push(id);
      } else {
        unreachableSystems.push(id);
      }
    });

    expect(reachableSystems.length).toBeGreaterThan(0);

    reachableSystems.forEach((id) => {
      const validation = navSystem.validateJump(
        currentSystemId,
        id,
        currentFuel
      );
      expect(validation.valid).toBe(true);
    });

    unreachableSystems.forEach((id) => {
      const validation = navSystem.validateJump(
        currentSystemId,
        id,
        currentFuel
      );
      expect(validation.valid).toBe(false);
    });
  });

  it('should validate jump information before execution', () => {
    game.initNewGame();

    const currentSystemId = game.getPlayer().currentSystem;
    const connectedIds = navSystem.getConnectedSystems(currentSystemId);
    const targetSystemId = connectedIds[0];

    const currentFuel = game.getShip().fuel;
    const engineCondition = game.getShip().engine;
    const quirks = game.getShip().quirks || [];

    const validation = navSystem.validateJump(
      currentSystemId,
      targetSystemId,
      currentFuel,
      engineCondition,
      game.applyQuirkModifiers.bind(game),
      quirks
    );

    expect(validation).toHaveProperty('valid');
    expect(validation).toHaveProperty('distance');
    expect(validation).toHaveProperty('fuelCost');
    expect(validation).toHaveProperty('jumpTime');

    expect(validation.valid).toBe(true);
    expect(validation.distance).toBeGreaterThan(0);
    expect(validation.fuelCost).toBeGreaterThan(0);
    expect(validation.fuelCost).toBeLessThanOrEqual(currentFuel);
    expect(validation.jumpTime).toBeGreaterThan(0);
  });

  it('should handle wormhole connection validation', () => {
    game.initNewGame();

    const currentSystemId = game.getPlayer().currentSystem;
    const connectedIds = navSystem.getConnectedSystems(currentSystemId);

    let unconnectedSystemId = null;
    for (let i = 0; i < STAR_DATA.length; i++) {
      if (i !== currentSystemId && !connectedIds.includes(i)) {
        unconnectedSystemId = i;
        break;
      }
    }

    if (unconnectedSystemId !== null) {
      const currentFuel = game.getShip().fuel;

      const validation = navSystem.validateJump(
        currentSystemId,
        unconnectedSystemId,
        currentFuel
      );

      expect(validation.valid).toBe(false);
      expect(validation.reason).toContain('No wormhole connection');
    }
  });
});
