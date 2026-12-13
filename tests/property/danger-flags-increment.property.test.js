import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

/**
 * Property: each danger resolution increments its dangerFlags counter
 *
 * Validates: docs/plans/2026-02-18-danger-gaps-design.md#4-dangerflags-wire-up-gap-5
 */
describe('Danger Flags Increment Properties', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });

    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const encounter = {
    id: 'test',
    type: 'pirate',
    threatLevel: 'moderate',
    demandPercent: 20,
  };

  it('should increment piratesFought for any combat resolution', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'evasive',
          'return_fire',
          'dump_cargo',
          'distress_call'
        ),
        (choice) => {
          game.initNewGame();
          const before = game.state.world.dangerFlags.piratesFought;

          game.combatManager.resolveCombatChoice(encounter, choice);

          const after = game.state.world.dangerFlags.piratesFought;
          return after === before + 1;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should increment piratesNegotiated for any negotiation resolution', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('counter_proposal', 'accept_demand'),
        (choice) => {
          game.initNewGame();
          const before = game.state.world.dangerFlags.piratesNegotiated;

          game.negotiationManager.resolveNegotiation(encounter, choice);

          const after = game.state.world.dangerFlags.piratesNegotiated;
          return after === before + 1;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should increment civiliansSaved on distress respond', () => {
    const before = game.state.world.dangerFlags.civiliansSaved;

    game.distressManager.resolveDistressCallEncounter({}, 'respond');

    const after = game.state.world.dangerFlags.civiliansSaved;
    expect(after).toBe(before + 1);
  });

  it('should increment civiliansLooted on distress loot', () => {
    const before = game.state.world.dangerFlags.civiliansLooted;

    game.distressManager.resolveDistressCallEncounter({}, 'loot');

    const after = game.state.world.dangerFlags.civiliansLooted;
    expect(after).toBe(before + 1);
  });

  it('should increment inspectionsBribed on bribe attempt', () => {
    const before = game.state.world.dangerFlags.inspectionsBribed;

    game.inspectionManager.resolveInspection('bribe');

    const after = game.state.world.dangerFlags.inspectionsBribed;
    expect(after).toBe(before + 1);
  });

  it('should increment inspectionsFled on flee inspection', () => {
    const before = game.state.world.dangerFlags.inspectionsFled;

    game.inspectionManager.resolveInspection('flee');

    const after = game.state.world.dangerFlags.inspectionsFled;
    expect(after).toBe(before + 1);
  });

  it('should increment inspectionsPassed on clean cooperate', () => {
    const state = game.state;
    state.ship.cargo = [];
    state.ship.hiddenCargo = [];

    const before = state.world.dangerFlags.inspectionsPassed;

    game.inspectionManager.resolveInspection('cooperate');

    const after = game.state.world.dangerFlags.inspectionsPassed;
    expect(after).toBe(before + 1);
  });
});
