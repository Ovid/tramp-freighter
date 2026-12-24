import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';

const SHIP_CONDITION_BOUNDS = SHIP_CONFIG.CONDITION_BOUNDS;

describe('Save/Load Migration System', () => {
  let manager;

  beforeEach(() => {
    localStorage.clear();
    manager = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should migrate v1.0.0 save to v2.0.0 with Phase 2 defaults', () => {
    const v1State = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        cargoCapacity: 50,
        cargo: [
          { good: 'grain', qty: 10, purchasePrice: 10 },
          { good: 'ore', qty: 5, purchasePrice: 20 },
        ],
      },
      world: {
        visitedSystems: [0, 1, 4],
      },
      meta: {
        version: '1.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem('trampFreighterSave', JSON.stringify(v1State));

    const loadedState = manager.loadGame();

    expect(loadedState).not.toBeNull();
    expect(loadedState.meta.version).toBe(SAVE_FORMAT_VERSION);

    expect(loadedState.ship.hull).toBe(SHIP_CONDITION_BOUNDS.MAX);
    expect(loadedState.ship.engine).toBe(SHIP_CONDITION_BOUNDS.MAX);
    expect(loadedState.ship.lifeSupport).toBe(SHIP_CONDITION_BOUNDS.MAX);

    expect(loadedState.ship.cargo).toHaveLength(2);
    loadedState.ship.cargo.forEach((stack) => {
      expect(stack.buySystem).toBeDefined();
      expect(typeof stack.buySystem).toBe('number');
      expect(stack.buyDate).toBeDefined();
      expect(typeof stack.buyDate).toBe('number');
    });

    expect(loadedState.world.priceKnowledge).toBeDefined();
    expect(typeof loadedState.world.priceKnowledge).toBe('object');

    expect(loadedState.world.activeEvents).toBeDefined();
    expect(Array.isArray(loadedState.world.activeEvents)).toBe(true);

    expect(loadedState.player.credits).toBe(10000);
    expect(loadedState.player.debt).toBe(50000);
    expect(loadedState.player.currentSystem).toBe(0);
    expect(loadedState.player.daysElapsed).toBe(10);
    expect(loadedState.ship.name).toBe('Serendipity');
    expect(loadedState.ship.fuel).toBe(75);
    expect(loadedState.ship.cargoCapacity).toBe(50);
    expect(loadedState.world.visitedSystems).toEqual([0, 1, 4]);
  });

  it('should load v2.0.0 save without migration', () => {
    const v2State = {
      player: {
        credits: 2000,
        debt: 8000,
        currentSystem: 1,
        daysElapsed: 25,
      },
      ship: {
        name: 'Serendipity',
        fuel: 60,
        hull: 85,
        engine: 90,
        lifeSupport: 95,
        cargoCapacity: 50,
        cargo: [
          {
            good: 'grain',
            qty: 15,
            purchasePrice: 12,
            purchaseSystem: 0,
            purchaseDay: 20,
          },
        ],
      },
      world: {
        visitedSystems: [0, 1, 4, 5],
        priceKnowledge: {
          0: {
            lastVisit: 5,
            prices: {
              grain: 10,
              ore: 25,
              tritium: 50,
              parts: 30,
              medicine: 40,
              electronics: 35,
            },
          },
        },
        activeEvents: [
          {
            id: 'test_event_1',
            type: 'mining_strike',
            systemId: 4,
            startDay: 20,
            endDay: 25,
            modifiers: { ore: 1.5, tritium: 1.3 },
          },
        ],
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem('trampFreighterSave', JSON.stringify(v2State));

    const loadedState = manager.loadGame();

    expect(loadedState).not.toBeNull();
    expect(loadedState.meta.version).toBe(SAVE_FORMAT_VERSION);

    expect(loadedState.ship.hull).toBe(85);
    expect(loadedState.ship.engine).toBe(90);
    expect(loadedState.ship.lifeSupport).toBe(95);

    expect(loadedState.ship.cargo[0].buySystem).toBe(0);
    expect(loadedState.ship.cargo[0].buyDate).toBe(20);

    expect(loadedState.world.priceKnowledge[0]).toBeDefined();
    expect(loadedState.world.priceKnowledge[0].lastVisit).toBe(5);

    expect(loadedState.world.activeEvents).toHaveLength(1);
    expect(loadedState.world.activeEvents[0].id).toBe('test_event_1');

    expect(loadedState.player.credits).toBe(20000);
    expect(loadedState.player.debt).toBe(80000);
  });

  it('should add defaults for missing Phase 2 data in v2.0.0 save', () => {
    const partialV2State = {
      player: {
        credits: 1500,
        debt: 6000,
        currentSystem: 0,
        daysElapsed: 15,
      },
      ship: {
        name: 'Serendipity',
        fuel: 80,
        hull: 70,
        cargoCapacity: 50,
        cargo: [
          {
            good: 'grain',
            qty: 10,
            purchasePrice: 10,
            purchaseSystem: 0,
          },
        ],
      },
      world: {
        visitedSystems: [0, 1],
        activeEvents: [],
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem('trampFreighterSave', JSON.stringify(partialV2State));

    const loadedState = manager.loadGame();

    expect(loadedState).not.toBeNull();

    expect(loadedState.ship.hull).toBe(70);
    expect(loadedState.ship.engine).toBe(SHIP_CONDITION_BOUNDS.MAX);
    expect(loadedState.ship.lifeSupport).toBe(SHIP_CONDITION_BOUNDS.MAX);

    expect(loadedState.ship.cargo[0].buySystem).toBe(0);
    expect(loadedState.ship.cargo[0].buyDate).toBe(0);

    expect(loadedState.world.priceKnowledge).toBeDefined();
    expect(typeof loadedState.world.priceKnowledge).toBe('object');

    expect(Array.isArray(loadedState.world.activeEvents)).toBe(true);
  });

  it('should reject save with corrupted Phase 2 data', () => {
    // A rejected save is logged in every build
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const corruptedState = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        hull: 'invalid',
        engine: 90,
        lifeSupport: 95,
        cargoCapacity: 50,
        cargo: [
          {
            good: 'grain',
            qty: 10,
            purchasePrice: 10,
            purchaseSystem: 0,
            purchaseDay: 5,
          },
        ],
      },
      world: {
        visitedSystems: [0, 1],
        priceKnowledge: {
          0: {
            lastVisit: 5,
            prices: {
              grain: 10,
            },
          },
        },
        activeEvents: [],
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem('trampFreighterSave', JSON.stringify(corruptedState));

    const loadedState = manager.loadGame();

    expect(loadedState).toBeNull();
  });

  it('should reject save with corrupted cargo metadata', () => {
    // A rejected save is logged in every build
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const corruptedCargoState = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        hull: 100,
        engine: 100,
        lifeSupport: 100,
        cargoCapacity: 50,
        cargo: [
          {
            good: 'grain',
            qty: 10,
            purchasePrice: 10,
            purchaseSystem: 'invalid',
            purchaseDay: 5,
          },
        ],
      },
      world: {
        visitedSystems: [0, 1],
        priceKnowledge: {},
        activeEvents: [],
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem(
      'trampFreighterSave',
      JSON.stringify(corruptedCargoState)
    );

    const loadedState = manager.loadGame();

    expect(loadedState).toBeNull();
  });

  it('should reject save with corrupted price knowledge', () => {
    // A rejected save is logged in every build
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const corruptedPriceKnowledgeState = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        hull: 100,
        engine: 100,
        lifeSupport: 100,
        cargoCapacity: 50,
        cargo: [],
      },
      world: {
        visitedSystems: [0, 1],
        priceKnowledge: {
          0: {
            lastVisit: 'invalid',
            prices: {
              grain: 10,
            },
          },
        },
        activeEvents: [],
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem(
      'trampFreighterSave',
      JSON.stringify(corruptedPriceKnowledgeState)
    );

    const loadedState = manager.loadGame();

    expect(loadedState).toBeNull();
  });

  it('should reject save with corrupted active events', () => {
    // A rejected save is logged in every build
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const corruptedEventsState = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        hull: 100,
        engine: 100,
        lifeSupport: 100,
        cargoCapacity: 50,
        cargo: [],
      },
      world: {
        visitedSystems: [0, 1],
        priceKnowledge: {},
        activeEvents: 'invalid',
      },
      meta: {
        version: '2.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem(
      'trampFreighterSave',
      JSON.stringify(corruptedEventsState)
    );

    const loadedState = manager.loadGame();

    expect(loadedState).toBeNull();
  });

  it('should migrate v1.0.0 save with empty cargo', () => {
    const v1StateEmptyCargo = {
      player: {
        credits: 500,
        debt: 10000,
        currentSystem: 0,
        daysElapsed: 0,
      },
      ship: {
        name: 'Serendipity',
        fuel: 100,
        cargoCapacity: 50,
        cargo: [],
      },
      world: {
        visitedSystems: [0],
      },
      meta: {
        version: '1.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem(
      'trampFreighterSave',
      JSON.stringify(v1StateEmptyCargo)
    );

    const loadedState = manager.loadGame();

    expect(loadedState).not.toBeNull();
    expect(loadedState.meta.version).toBe(SAVE_FORMAT_VERSION);
    expect(loadedState.ship.cargo).toEqual([]);
    expect(loadedState.ship.hull).toBe(SHIP_CONDITION_BOUNDS.MAX);
    expect(loadedState.world.priceKnowledge).toBeDefined();
    expect(loadedState.world.activeEvents).toEqual([]);
  });

  it('should preserve cargo stack order during migration', () => {
    const v1StateMultiCargo = {
      player: {
        credits: 1000,
        debt: 5000,
        currentSystem: 0,
        daysElapsed: 10,
      },
      ship: {
        name: 'Serendipity',
        fuel: 75,
        cargoCapacity: 50,
        cargo: [
          { good: 'grain', qty: 10, purchasePrice: 10 },
          { good: 'ore', qty: 5, purchasePrice: 20 },
          { good: 'tritium', qty: 3, purchasePrice: 50 },
        ],
      },
      world: {
        visitedSystems: [0, 1],
      },
      meta: {
        version: '1.0.0',
        timestamp: Date.now(),
      },
    };

    localStorage.setItem(
      'trampFreighterSave',
      JSON.stringify(v1StateMultiCargo)
    );

    const loadedState = manager.loadGame();

    expect(loadedState).not.toBeNull();
    expect(loadedState.ship.cargo).toHaveLength(3);
    expect(loadedState.ship.cargo[0].good).toBe('grain');
    expect(loadedState.ship.cargo[1].good).toBe('ore');
    expect(loadedState.ship.cargo[2].good).toBe('tritium');

    loadedState.ship.cargo.forEach((stack) => {
      expect(stack.buySystem).toBeDefined();
      expect(stack.buyDate).toBeDefined();
    });
  });
});
