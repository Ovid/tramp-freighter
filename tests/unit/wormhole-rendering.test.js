import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as THREE from 'three';
import { VISUAL_CONFIG } from '../../src/game/constants.js';
import {
  createWormholeLines,
  determineConnectionColor,
  updateConnectionColors,
  clearWormholeConnections,
} from '../../src/game/engine/wormholes';

// Stands in for GameCoordinator: only what updateConnectionColors reads.
// getCurrentSystem returns the star record, not its id, as the real one does.
function mockGame(currentSystem, fuel, fuelCost = 20) {
  const game = {
    currentSystem,
    getCurrentSystem: () => ({ id: game.currentSystem }),
    getShip: () => ({ fuel }),
    previewJump: () => ({ fuelCost, valid: true }),
  };
  return game;
}

describe('Wormhole Rendering', () => {
  let scene;
  let starObjects;
  let connections;
  let consoleLogSpy;
  let consoleWarnSpy;

  beforeEach(() => {
    // Clear wormhole connections before each test
    clearWormholeConnections();

    // Mock console methods to suppress output
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    scene = new THREE.Scene();

    // Create mock star objects
    starObjects = [
      {
        data: { id: 0, x: 0, y: 0, z: 0, name: 'Sol', r: 1 },
        position: { x: 0, y: 0, z: 0 },
      },
      {
        data: { id: 1, x: 10, y: 0, z: 0, name: 'Alpha Centauri', r: 1 },
        position: { x: 100, y: 0, z: 0 },
      },
      {
        data: { id: 2, x: 0, y: 10, z: 0, name: 'Barnard', r: 1 },
        position: { x: 0, y: 100, z: 0 },
      },
    ];

    connections = [
      [0, 1],
      [0, 2],
    ];
  });

  afterEach(() => {
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
  });

  describe('createWormholeLines', () => {
    it('should create line segments for each connection', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);

      expect(wormholes).toHaveLength(2);
      expect(scene.children.length).toBeGreaterThan(0);
    });

    it('a new star map replaces the previous one instead of adding to it', () => {
      createWormholeLines(scene, connections, starObjects);
      const wormholes = createWormholeLines(scene, connections, starObjects);

      expect(wormholes).toHaveLength(2);
    });

    it('should store the system ids and line for each connection', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);

      wormholes.forEach((conn) => {
        expect(conn).toHaveProperty('systemId1');
        expect(conn).toHaveProperty('systemId2');
        expect(conn).toHaveProperty('line');
      });
    });

    it('should skip connections with non-existent star IDs', () => {
      const invalidConnections = [
        [0, 1],
        [0, 999], // Invalid ID
      ];

      const wormholes = createWormholeLines(
        scene,
        invalidConnections,
        starObjects
      );

      expect(wormholes).toHaveLength(1);
    });

    it('should skip connections with unreachable stars', () => {
      const unreachableStars = [
        ...starObjects,
        {
          data: { id: 3, x: 20, y: 0, z: 0, name: 'Unreachable', r: 0 },
          position: { x: 200, y: 0, z: 0 },
        },
      ];

      const connectionsWithUnreachable = [
        [0, 1],
        [0, 3], // Unreachable
      ];

      const wormholes = createWormholeLines(
        scene,
        connectionsWithUnreachable,
        unreachableStars
      );

      expect(wormholes).toHaveLength(1);
    });

    it('should create LineSegments with correct geometry', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);

      wormholes.forEach((conn) => {
        expect(conn.line).toBeInstanceOf(THREE.LineSegments);
        expect(conn.line.geometry).toBeInstanceOf(THREE.BufferGeometry);
        expect(conn.line.material).toBeInstanceOf(THREE.LineBasicMaterial);
      });
    });
  });

  describe('determineConnectionColor', () => {
    it('should return "insufficient" when fuel is less than cost', () => {
      const result = determineConnectionColor(30, 50);
      expect(result).toBe('insufficient');
    });

    it('should return "warning" when remaining fuel is 20% or less', () => {
      const result = determineConnectionColor(65, 50);
      expect(result).toBe('warning');
    });

    it('should return "sufficient" when remaining fuel is above 20%', () => {
      const result = determineConnectionColor(80, 50);
      expect(result).toBe('sufficient');
    });

    it('should return "warning" when remaining fuel is below 10%', () => {
      expect(determineConnectionColor(55, 50)).toBe('warning');
      expect(determineConnectionColor(50, 50)).toBe('warning');
    });
  });

  describe('updateConnectionColors', () => {
    it('should update connection colors based on current fuel', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);

      const mockGameCoordinator = mockGame(0, 50);

      updateConnectionColors(mockGameCoordinator);

      // Verify that materials were updated (colors should be set)
      wormholes.forEach((conn) => {
        expect(conn.line.material.color).toBeDefined();
        expect(conn.line.material.opacity).toBeDefined();
      });
    });

    it('should set default color for connections not from current system', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);

      const mockGameCoordinator = mockGame(5, 50);

      updateConnectionColors(mockGameCoordinator);

      // All connections should have default color
      wormholes.forEach((conn) => {
        expect(conn.line.material.opacity).toBeLessThan(1);
      });
    });

    it('colours from the real jump cost, not the base formula', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);
      // A degraded engine makes the 0→1 hop cost more than the base formula
      const realCosts = { 1: 60, 2: 5 };
      const game = mockGame(0, 50);
      game.previewJump = (id) => ({ fuelCost: realCosts[id], valid: true });

      updateConnectionColors(game);

      const toOne = wormholes.find((c) => c.systemId2 === 1);
      const toTwo = wormholes.find((c) => c.systemId2 === 2);
      expect(toOne.line.material.color.getHex()).toBe(
        VISUAL_CONFIG.connectionColors.insufficient
      );
      expect(toTwo.line.material.color.getHex()).toBe(
        VISUAL_CONFIG.connectionColors.sufficient
      );
    });

    it('draws a jump the game refuses red, even with fuel to spare', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);
      const game = mockGame(0, 100);
      game.previewJump = () => ({
        fuelCost: 5,
        valid: false,
        code: 'critical_damage',
      });

      updateConnectionColors(game);

      const active = wormholes.filter(
        (c) => c.systemId1 === 0 || c.systemId2 === 0
      );
      expect(active.length).toBeGreaterThan(0);
      active.forEach((conn) => {
        expect(conn.line.material.color.getHex()).toBe(
          VISUAL_CONFIG.connectionColors.insufficient
        );
      });
    });

    // Nothing recolours the lanes when the encounter closes, so a red drawn
    // now would outlast it
    it('colours by fuel while an encounter blocks the jump', () => {
      const wormholes = createWormholeLines(scene, connections, starObjects);
      const game = mockGame(0, 100);
      game.previewJump = () => ({
        fuelCost: 5,
        valid: false,
        code: 'encounter_open',
      });

      updateConnectionColors(game);

      const active = wormholes.filter(
        (c) => c.systemId1 === 0 || c.systemId2 === 0
      );
      expect(active.length).toBeGreaterThan(0);
      active.forEach((conn) => {
        expect(conn.line.material.color.getHex()).toBe(
          VISUAL_CONFIG.connectionColors.sufficient
        );
      });
    });

    it('should handle missing game gracefully', () => {
      createWormholeLines(scene, connections, starObjects);

      expect(() => {
        updateConnectionColors(null);
      }).not.toThrow();

      expect(() => {
        updateConnectionColors({});
      }).not.toThrow();
    });
  });
});
