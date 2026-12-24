import { describe, it, expect } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('Property 0: New Game Initialization', () => {
  it('should initialize with correct default values', () => {
    const manager = createTestGame();
    const state = manager.getState();

    expect(state.player.credits).toBe(5000);
    expect(state.player.debt).toBe(100000);
    expect(state.player.currentSystem).toBe(0);
    expect(state.player.daysElapsed).toBe(0);

    expect(state.ship.name).toBe('Serendipity');
    expect(state.ship.fuel).toBe(100);
    expect(state.ship.cargoCapacity).toBe(50);

    expect(state.ship.cargo).toHaveLength(1);
    expect(state.ship.cargo[0].good).toBe('grain');
    expect(state.ship.cargo[0].qty).toBe(20);

    // The price follows the trading formula, so only its sign and type are pinned
    expect(state.ship.cargo[0].buyPrice).toBeGreaterThan(0);
    expect(state.ship.cargo[0].buyPrice).toBeTypeOf('number');

    expect(state.world.visitedSystems).toEqual([0]);

    expect(state.meta.version).toBe('7.0.0');
    expect(state.meta.timestamp).toBeTypeOf('number');
    expect(state.meta.timestamp).toBeGreaterThan(0);
  });

  it('should produce consistent state across multiple initializations', () => {
    const states = [];

    for (let i = 0; i < 5; i++) {
      const manager = createTestGame();
      const state = manager.getState();
      states.push(state);
    }

    for (let i = 1; i < states.length; i++) {
      expect(states[i].player.credits).toBe(states[0].player.credits);
      expect(states[i].player.debt).toBe(states[0].player.debt);
      expect(states[i].player.currentSystem).toBe(
        states[0].player.currentSystem
      );
      expect(states[i].player.daysElapsed).toBe(states[0].player.daysElapsed);

      expect(states[i].ship.name).toBe(states[0].ship.name);
      expect(states[i].ship.fuel).toBe(states[0].ship.fuel);
      expect(states[i].ship.cargoCapacity).toBe(states[0].ship.cargoCapacity);

      expect(states[i].ship.cargo[0].good).toBe(states[0].ship.cargo[0].good);
      expect(states[i].ship.cargo[0].qty).toBe(states[0].ship.cargo[0].qty);
      expect(states[i].ship.cargo[0].buyPrice).toBe(
        states[0].ship.cargo[0].buyPrice
      );

      expect(states[i].world.visitedSystems).toEqual(
        states[0].world.visitedSystems
      );
      expect(states[i].meta.version).toBe(states[0].meta.version);
    }
  });

  it('should initialize with cargo that does not exceed capacity', () => {
    const manager = createTestGame();
    const state = manager.getState();

    const totalCargo = state.ship.cargo.reduce(
      (sum, stack) => sum + stack.qty,
      0
    );

    expect(totalCargo).toBeLessThanOrEqual(state.ship.cargoCapacity);
    expect(totalCargo).toBe(20);
  });
});
