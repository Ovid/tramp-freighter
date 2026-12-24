import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: danger-system, Property 15: State Persistence Round-Trip
 * Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5
 */
describe('Danger System State Persistence', () => {
  let game;

  beforeEach(() => {
    const mockStorage = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => mockStorage[key] || null),
      setItem: vi.fn((key, value) => {
        mockStorage[key] = value;
      }),
      removeItem: vi.fn((key) => {
        delete mockStorage[key];
      }),
      clear: vi.fn(() => {
        Object.keys(mockStorage).forEach((key) => delete mockStorage[key]);
      }),
    });

    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should preserve karma through save/load round-trip', () => {
    fc.assert(
      fc.property(fc.integer({ min: -100, max: 100 }), (karmaValue) => {
        game.state.player.karma = karmaValue;

        const saveResult = game.saveGame();
        expect(saveResult).toBe(true);

        const loadResult = game.loadGame();
        expect(loadResult).not.toBeNull();

        const loadedKarma = game.state.player.karma;
        expect(loadedKarma).toBe(karmaValue);
      }),
      { numRuns: 100 }
    );
  });

  it('should preserve faction reputation through save/load round-trip', () => {
    fc.assert(
      fc.property(
        fc.record({
          authorities: fc.integer({ min: -100, max: 100 }),
          traders: fc.integer({ min: -100, max: 100 }),
          outlaws: fc.integer({ min: -100, max: 100 }),
          civilians: fc.integer({ min: -100, max: 100 }),
        }),
        (factionReps) => {
          game.state.player.factions = { ...factionReps };

          const saveResult = game.saveGame();
          expect(saveResult).toBe(true);

          const loadResult = game.loadGame();
          expect(loadResult).not.toBeNull();

          const loadedFactions = game.state.player.factions;
          expect(loadedFactions.authorities).toBe(factionReps.authorities);
          expect(loadedFactions.traders).toBe(factionReps.traders);
          expect(loadedFactions.outlaws).toBe(factionReps.outlaws);
          expect(loadedFactions.civilians).toBe(factionReps.civilians);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve hidden cargo through save/load round-trip', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            good: fc.constantFrom(
              'grain',
              'medicine',
              'electronics',
              'parts',
              'tritium'
            ),
            qty: fc.integer({ min: 1, max: 10 }),
            buyPrice: fc.integer({ min: 100, max: 1000 }),
            buySystem: fc.integer({ min: 0, max: 20 }),
            buyDate: fc.integer({ min: 0, max: 100 }),
          }),
          { maxLength: 5 }
        ),
        (hiddenCargoItems) => {
          game.state.ship.hiddenCargo = [...hiddenCargoItems];

          const saveResult = game.saveGame();
          expect(saveResult).toBe(true);

          const loadResult = game.loadGame();
          expect(loadResult).not.toBeNull();

          const loadedHiddenCargo = game.state.ship.hiddenCargo;
          expect(loadedHiddenCargo).toEqual(hiddenCargoItems);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve danger flags through save/load round-trip', () => {
    fc.assert(
      fc.property(
        fc.record({
          piratesFought: fc.integer({ min: 0, max: 50 }),
          piratesNegotiated: fc.integer({ min: 0, max: 50 }),
          civiliansSaved: fc.integer({ min: 0, max: 50 }),
          civiliansLooted: fc.integer({ min: 0, max: 50 }),
          inspectionsPassed: fc.integer({ min: 0, max: 50 }),
          inspectionsBribed: fc.integer({ min: 0, max: 50 }),
          inspectionsFled: fc.integer({ min: 0, max: 50 }),
        }),
        (dangerFlags) => {
          if (!game.state.world.dangerFlags) {
            game.state.world.dangerFlags = {};
          }

          game.state.world.dangerFlags = { ...dangerFlags };

          const saveResult = game.saveGame();
          expect(saveResult).toBe(true);

          const loadResult = game.loadGame();
          expect(loadResult).not.toBeNull();

          const loadedDangerFlags = game.state.world.dangerFlags;
          expect(loadedDangerFlags).toEqual(dangerFlags);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve all danger system state together through save/load round-trip', () => {
    fc.assert(
      fc.property(
        fc.record({
          karma: fc.integer({ min: -100, max: 100 }),
          factions: fc.record({
            authorities: fc.integer({ min: -100, max: 100 }),
            traders: fc.integer({ min: -100, max: 100 }),
            outlaws: fc.integer({ min: -100, max: 100 }),
            civilians: fc.integer({ min: -100, max: 100 }),
          }),
          hiddenCargo: fc.array(
            fc.record({
              good: fc.constantFrom(
                'grain',
                'medicine',
                'electronics',
                'parts',
                'tritium'
              ),
              qty: fc.integer({ min: 1, max: 10 }),
              buyPrice: fc.integer({ min: 100, max: 1000 }),
              buySystem: fc.integer({ min: 0, max: 20 }),
              buyDate: fc.integer({ min: 0, max: 100 }),
            }),
            { maxLength: 3 }
          ),
          dangerFlags: fc.record({
            piratesFought: fc.integer({ min: 0, max: 50 }),
            piratesNegotiated: fc.integer({ min: 0, max: 50 }),
            civiliansSaved: fc.integer({ min: 0, max: 50 }),
            civiliansLooted: fc.integer({ min: 0, max: 50 }),
            inspectionsPassed: fc.integer({ min: 0, max: 50 }),
            inspectionsBribed: fc.integer({ min: 0, max: 50 }),
            inspectionsFled: fc.integer({ min: 0, max: 50 }),
          }),
        }),
        (dangerState) => {
          game.state.player.karma = dangerState.karma;
          game.state.player.factions = {
            ...dangerState.factions,
          };
          game.state.ship.hiddenCargo = [...dangerState.hiddenCargo];

          if (!game.state.world.dangerFlags) {
            game.state.world.dangerFlags = {};
          }
          game.state.world.dangerFlags = {
            ...dangerState.dangerFlags,
          };

          const saveResult = game.saveGame();
          expect(saveResult).toBe(true);

          const loadResult = game.loadGame();
          expect(loadResult).not.toBeNull();

          const loadedState = game.state;
          expect(loadedState.player.karma).toBe(dangerState.karma);
          expect(loadedState.player.factions).toEqual(dangerState.factions);
          expect(loadedState.ship.hiddenCargo).toEqual(dangerState.hiddenCargo);
          expect(loadedState.world.dangerFlags).toEqual(
            dangerState.dangerFlags
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
