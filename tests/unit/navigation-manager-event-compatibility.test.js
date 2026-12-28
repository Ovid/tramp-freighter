import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NavigationManager } from '../../src/game/state/managers/navigation.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { liveFields } from '../../src/game/state/live-fields.js';

function makeCapabilities(mockState, overrides = {}) {
  const emittedEvents = overrides.emittedEvents || [];
  return {
    // As the game wires it, so the manager's writes land in mockState
    getOwnState: () =>
      liveFields(() => mockState, {
        currentSystem: 'player.currentSystem',
        visitedSystems: 'world.visitedSystems',
        pendingArrival: 'player.pendingArrival',
        docked: 'player.docked',
      }),
    setCurrentSystemPrices: (prices) => {
      mockState.world.currentSystemPrices = prices;
    },
    getDaysElapsed: () => mockState.player.daysElapsed,
    getActiveEvents: () => mockState.world.activeEvents,
    getMarketConditions: () => mockState.world.marketConditions,
    updateStats: (key, delta) => {
      if (mockState.stats)
        mockState.stats[key] = (mockState.stats[key] || 0) + delta;
    },
    markDocked: vi.fn(),
    completeDock: vi.fn(),
    hasOpenEncounter: () => false,
    isShipLost: () => false,
    getPriceKnowledge: () => mockState.world.priceKnowledge || {},
    updatePriceKnowledge: vi.fn(),
    checkAchievements: vi.fn(),
    markDirty: vi.fn(),
    emit: vi.fn((eventType, data) => {
      emittedEvents.push({ eventType, data });
    }),
    starData: STAR_DATA,
    ...overrides,
  };
}

describe('NavigationManager Event Compatibility', () => {
  let navigationManager;
  let mockState;
  let emittedEvents;

  beforeEach(() => {
    mockState = {
      player: {
        currentSystem: 0,
        daysElapsed: 10,
        pendingArrival: false,
        docked: false,
      },
      world: {
        visitedSystems: [0],
        activeEvents: [],
        marketConditions: {},
        currentSystemPrices: {},
      },
    };

    emittedEvents = [];

    const capabilities = makeCapabilities(mockState, { emittedEvents });
    navigationManager = new NavigationManager(capabilities);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('locationChanged event compatibility', () => {
    it('should emit locationChanged with system ID only (not an object)', () => {
      navigationManager.updateLocation(1);

      const locationChangedEvents = emittedEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      expect(locationChangedEvents).toHaveLength(1);

      const eventData = locationChangedEvents[0].data;

      // Subscribers use the payload as the system id itself
      expect(typeof eventData).toBe('number');
      expect(eventData).toBe(1);

      expect(eventData).not.toBeInstanceOf(Object);
      expect(eventData).not.toHaveProperty('systemId');
      expect(eventData).not.toHaveProperty('systemName');
      expect(eventData).not.toHaveProperty('isFirstVisit');
    });

    it('should maintain backward compatibility across multiple location changes', () => {
      navigationManager.updateLocation(1);
      navigationManager.updateLocation(4);
      navigationManager.updateLocation(7);

      const locationChangedEvents = emittedEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      expect(locationChangedEvents).toHaveLength(3);

      locationChangedEvents.forEach((event, index) => {
        const expectedSystemId = [1, 4, 7][index];

        expect(typeof event.data).toBe('number');
        expect(event.data).toBe(expectedSystemId);

        expect(event.data).not.toBeInstanceOf(Object);
        expect(event.data).not.toHaveProperty('systemId');
      });
    });

    it('should emit system ID even for first-time visits', () => {
      mockState.world.visitedSystems = [0];

      navigationManager.updateLocation(5);

      const locationChangedEvents = emittedEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      expect(locationChangedEvents).toHaveLength(1);
      expect(typeof locationChangedEvents[0].data).toBe('number');
      expect(locationChangedEvents[0].data).toBe(5);
    });
  });

  describe('dock/undock event compatibility', () => {
    it('should emit docked event with system ID in object format', () => {
      navigationManager.dock();

      const dockedEvents = emittedEvents.filter(
        (event) => event.eventType === 'docked'
      );

      expect(dockedEvents).toHaveLength(1);
      expect(dockedEvents[0].data).toEqual({ systemId: 0 });
    });

    it('should emit undocked event with system ID in object format', () => {
      navigationManager.undock();

      const undockedEvents = emittedEvents.filter(
        (event) => event.eventType === 'undocked'
      );

      expect(undockedEvents).toHaveLength(1);
      expect(undockedEvents[0].data).toEqual({ systemId: 0 });
    });
  });

  describe('regression prevention', () => {
    it('should never emit locationChanged as an object with systemId property', () => {
      navigationManager.updateLocation(3);

      const locationChangedEvents = emittedEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      expect(locationChangedEvents).toHaveLength(1);
      const eventData = locationChangedEvents[0].data;

      expect(eventData).not.toEqual(
        expect.objectContaining({
          systemId: expect.any(Number),
          systemName: expect.any(String),
          isFirstVisit: expect.any(Boolean),
        })
      );

      expect(eventData).toBe(3);
    });

    it('should maintain compatibility with existing component expectations', () => {
      navigationManager.updateLocation(2);

      const locationChangedEvents = emittedEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      const currentSystemId = locationChangedEvents[0].data;

      expect(typeof currentSystemId).toBe('number');
      expect(currentSystemId).toBeGreaterThanOrEqual(0);

      const system = STAR_DATA.find((s) => s.id === currentSystemId);
      expect(system).toBeDefined();
      expect(system.id).toBe(2);
    });

    it('should fail if locationChanged emits the problematic object structure', () => {
      const problematicEvents = [];

      const problematicCapabilities = makeCapabilities(mockState, {
        emittedEvents: problematicEvents,
        emit: vi.fn((eventType, data) => {
          if (eventType === 'locationChanged') {
            const problematicData = {
              systemId: data,
              systemName: 'Test System',
              isFirstVisit: true,
            };
            problematicEvents.push({ eventType, data: problematicData });
          } else {
            problematicEvents.push({ eventType, data });
          }
        }),
      });

      const problematicManager = new NavigationManager(problematicCapabilities);

      problematicManager.updateLocation(4);

      const locationChangedEvents = problematicEvents.filter(
        (event) => event.eventType === 'locationChanged'
      );

      expect(locationChangedEvents).toHaveLength(1);
      const eventData = locationChangedEvents[0].data;

      expect(typeof eventData).toBe('object');
      expect(eventData).toHaveProperty('systemId');

      // Used as an id, the object finds no star
      const systemLookupResult = STAR_DATA.find((s) => s.id === eventData);
      expect(systemLookupResult).toBeUndefined();

      expect(eventData.toString()).toBe('[object Object]');
    });
  });
});
