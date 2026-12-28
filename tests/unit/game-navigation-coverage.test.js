import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NavigationSystem } from '../../src/game/game-navigation.js';

describe('NavigationSystem coverage', () => {
  let nav;
  const starData = [
    { id: 0, name: 'Sol', x: 0, y: 0, z: 0 },
    { id: 1, name: 'Alpha Centauri', x: 43, y: 0, z: 0 },
    { id: 2, name: 'Barnard', x: 0, y: 50, z: 0 },
  ];
  const wormholeData = [
    [0, 1],
    [1, 2],
  ];

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    nav = new NavigationSystem(starData, wormholeData);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('validateJump', () => {
    it('returns invalid for unconnected systems', () => {
      const result = nav.validateJump(0, 2, 100);
      expect(result.valid).toBe(false);
      expect(result.code).toBe('no_connection');
    });

    it('returns invalid for unknown system IDs', () => {
      // A lane to a system with no star data
      const navMissing = new NavigationSystem(
        [{ id: 0, name: 'Sol', x: 0, y: 0, z: 0 }],
        [[0, 999]]
      );
      const result = navMissing.validateJump(0, 999, 100);
      expect(result.valid).toBe(false);
      expect(result.code).toBe('invalid_system');
      expect(result.reason).toBe('Invalid system ID');
    });

    it('returns invalid for insufficient fuel', () => {
      const result = nav.validateJump(0, 1, 0);
      expect(result.valid).toBe(false);
      expect(result.code).toBe('insufficient_fuel');
      expect(result.fuelCost).toBeGreaterThan(0);
    });

    it('returns valid for sufficient fuel and connected systems', () => {
      const result = nav.validateJump(0, 1, 100);
      expect(result.valid).toBe(true);
      expect(result.reason).toBeNull();
      expect(result.fuelCost).toBeGreaterThan(0);
      expect(result.distance).toBeGreaterThan(0);
      expect(result.jumpTime).toBeGreaterThan(0);
    });
  });

  describe('applyJumpDegradation', () => {
    it('returns the worn condition and leaves the ship it was given unchanged', () => {
      const ship = { hull: 80, engine: 80, lifeSupport: 80 };

      const worn = NavigationSystem.applyJumpDegradation(ship, 2);

      expect(ship).toEqual({ hull: 80, engine: 80, lifeSupport: 80 });
      expect(worn.hull).toBeLessThan(80);
      expect(worn.engine).toBeLessThan(80);
      expect(worn.lifeSupport).toBeLessThan(80);
    });

    it('wears a system that starts at 20% or less three times as fast', () => {
      const ship = { hull: 20, engine: 20, lifeSupport: 20 };
      expect(NavigationSystem.applyJumpDegradation(ship, 2)).toEqual({
        hull: 14,
        engine: 17,
        lifeSupport: 17,
      });
    });

    it('judges each system by its condition as the jump starts', () => {
      const ship = { hull: 21, engine: 20, lifeSupport: 100 };
      expect(NavigationSystem.applyJumpDegradation(ship, 2)).toEqual({
        hull: 19,
        engine: 17,
        lifeSupport: 99,
      });
    });
  });

  describe('getConnectedSystems', () => {
    it('returns connected systems using fallback path', () => {
      const connected = nav.getConnectedSystems(0);
      expect(connected).toContain(1);
      expect(connected).not.toContain(2);
    });

    it('returns empty array for isolated system', () => {
      const connected = nav.getConnectedSystems(999);
      expect(connected).toEqual([]);
    });
  });

  describe('areSystemsConnected', () => {
    it('returns true for directly connected systems', () => {
      expect(nav.areSystemsConnected(0, 1)).toBe(true);
      expect(nav.areSystemsConnected(1, 0)).toBe(true);
    });

    it('returns false for non-connected systems', () => {
      expect(nav.areSystemsConnected(0, 2)).toBe(false);
    });
  });
});
