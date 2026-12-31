import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NegotiationManager } from '@game/state/managers/negotiation.js';

const HANDLED_COST_FIELDS = [
  'fuel',
  'hull',
  'engine',
  'lifeSupport',
  'credits',
  'cargoLoss',
  'cargoPercent',
  'includeJobCargo',
  'days',
  'passengerSatisfaction',
  'kidnappedPassengerId',
  'restrictedGoodsConfiscated',
  'hiddenCargoConfiscated',
  'survivable',
];

describe('Negotiation outcome schema', () => {
  let manager;
  let cargo;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    cargo = [];
    manager = new NegotiationManager({
      getShipCargo: () => cargo,
      getCredits: () => 500,
      getDaysElapsed: () => 10,
      getGameSeed: () => '',
      getCurrentSystem: () => 0,
      getActiveMissions: () => [],
      getKarma: () => 0,
      incrementDangerFlag: vi.fn(),
      emit: vi.fn(),
      markDirty: vi.fn(),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('counter-proposal failure should not return unhandled cost fields', () => {
    const encounter = { strength: 0.5 };
    const gameState = {
      player: { karma: 0, credits: 500 },
      ship: { cargo: [] },
    };

    const result = manager.resolveCounterProposal(encounter, gameState, 0.99);

    expect(result.success).toBe(false);
    Object.keys(result.costs).forEach((key) => {
      expect(HANDLED_COST_FIELDS).toContain(key);
    });
  });

  it('medicine claim lie should not return unhandled cost fields', () => {
    const encounter = { strength: 0.5 };
    const gameState = {
      player: { karma: 0, credits: 500 },
      ship: { cargo: [] },
    };

    const result = manager.resolveMedicineClaim(encounter, gameState, 0.99);

    expect(result.success).toBe(false);
    Object.keys(result.costs).forEach((key) => {
      expect(HANDLED_COST_FIELDS).toContain(key);
    });
  });

  // Enough medicine for the pirates to take a share, then too little, when a
  // player who can't pay loses a ship system instead
  it.each([
    [10, 'cargoPercent'],
    [1, 'survivable'],
  ])(
    'a failed claim with %i medicine should not return unhandled cost fields',
    (qty, field) => {
      cargo = [{ good: 'medicine', qty, buyPrice: 10 }];
      const gameState = { player: { karma: 0, credits: 500 }, ship: { cargo } };

      const result = manager.resolveMedicineClaim({}, gameState, 0.99);

      expect(result.success).toBe(false);
      expect(result.costs).toHaveProperty(field);
      Object.keys(result.costs).forEach((key) => {
        expect(HANDLED_COST_FIELDS).toContain(key);
      });
    }
  );
});
