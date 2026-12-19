import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { missionText } from '@game/mission-text.js';
import { createRealGame } from '../test-utils.js';
import { transformOutcomeForDisplay } from '@hooks/encounter-outcome-display.js';

vi.mock('../../src/game/utils/dev-logger.js', () => ({
  devLog: (...args) => console.log(...args),
  devWarn: (...args) => console.warn(...args),
}));

describe('applyEncounterOutcome', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    gsm = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reports no cargo lost when the hold was already empty', () => {
    gsm.updateCargo([]);
    const outcome = {
      success: false,
      description: 'Hull breach.',
      descriptionKey: 'game.ship.failure.hullBreach',
      descriptionParams: {},
      costs: { cargoLoss: true },
    };

    const applied = gsm.applyEncounterOutcome(outcome);
    const display = transformOutcomeForDisplay(
      outcome,
      'mechanical_failure',
      'patch',
      applied
    );

    expect(display.resourceChanges.cargo).toBeUndefined();
  });

  describe('cargo percent loss', () => {
    it('reduces each stack by floor of percentage', () => {
      gsm.updateCargo([
        { good: 'ore', qty: 10, buyPrice: 50 },
        { good: 'tritium', qty: 7, buyPrice: 100 },
      ]);

      gsm.applyEncounterOutcome({
        costs: { cargoPercent: 50 },
      });

      const cargo = gsm.state.ship.cargo;
      // 10 - floor(10 * 0.5) = 5
      expect(cargo.find((c) => c.good === 'ore').qty).toBe(5);
      // 7 - floor(7 * 0.5) = 4
      expect(cargo.find((c) => c.good === 'tritium').qty).toBe(4);
    });

    it('preserves canonical cargo schema fields', () => {
      gsm.updateCargo([{ good: 'ore', qty: 10, buyPrice: 50 }]);

      gsm.applyEncounterOutcome({
        costs: { cargoPercent: 30 },
      });

      const stack = gsm.state.ship.cargo[0];
      expect(stack).toHaveProperty('good');
      expect(stack).toHaveProperty('qty');
      expect(stack).toHaveProperty('buyPrice');
      expect(stack.good).toBe('ore');
      expect(stack.buyPrice).toBe(50);
    });

    it('removes stacks reduced to zero', () => {
      gsm.updateCargo([
        { good: 'ore', qty: 1, buyPrice: 50 },
        { good: 'tritium', qty: 10, buyPrice: 100 },
      ]);

      gsm.applyEncounterOutcome({
        costs: { cargoPercent: 100 },
      });

      const cargo = gsm.state.ship.cargo;
      expect(cargo).toHaveLength(0);
    });
  });

  describe('job cargo and percentage loss', () => {
    const jobStack = {
      good: 'prohibited_tech',
      qty: 7,
      buyPrice: 0,
      missionId: 'job_1',
    };

    it('spares job stacks and takes its share of trade stacks', () => {
      gsm.updateCargo([
        { good: 'ore', qty: 10, buyPrice: 50 },
        { ...jobStack },
      ]);

      gsm.applyEncounterOutcome({ costs: { cargoPercent: 20 } });

      const cargo = gsm.state.ship.cargo;
      expect(cargo.find((c) => c.good === 'ore').qty).toBe(8);
      expect(cargo.find((c) => c.missionId === 'job_1').qty).toBe(7);
    });

    it('takes its share of job stacks when the cost opts in', () => {
      gsm.updateCargo([{ ...jobStack }]);

      gsm.applyEncounterOutcome({
        costs: { cargoPercent: 50, includeJobCargo: true },
      });

      expect(gsm.state.ship.cargo[0].qty).toBe(4);
    });
  });

  describe('full cargo loss', () => {
    it('clears all cargo when cargoLoss is true', () => {
      gsm.updateCargo([
        { good: 'ore', qty: 10, buyPrice: 50 },
        { good: 'tritium', qty: 5, buyPrice: 100 },
      ]);

      gsm.applyEncounterOutcome({
        costs: { cargoLoss: true },
      });

      expect(gsm.state.ship.cargo).toEqual([]);
    });
  });

  describe('cargo rewards', () => {
    it('stacks reward with existing cargo of same good and buyPrice', () => {
      gsm.updateCargo([
        {
          good: 'ore',
          qty: 5,
          buyPrice: 50,
          buySystem: gsm.state.player.currentSystem,
        },
      ]);

      gsm.applyEncounterOutcome({
        rewards: {
          cargo: [{ good: 'ore', qty: 3, buyPrice: 50 }],
        },
      });

      const cargo = gsm.state.ship.cargo;
      expect(cargo).toHaveLength(1);
      expect(cargo[0].qty).toBe(8);
    });

    it('creates new stack when good or buyPrice differs', () => {
      gsm.updateCargo([{ good: 'ore', qty: 5, buyPrice: 50 }]);

      gsm.applyEncounterOutcome({
        rewards: {
          cargo: [{ good: 'medicine', qty: 2, buyPrice: 80 }],
        },
      });

      const cargo = gsm.state.ship.cargo;
      expect(cargo).toHaveLength(2);
      expect(cargo[1].good).toBe('medicine');
      expect(cargo[1].qty).toBe(2);
      expect(cargo[1].buyPrice).toBe(80);
    });

    it('marks reward cargo as salvaged, bought at the current system', () => {
      gsm.updateCargo([]);

      gsm.applyEncounterOutcome({
        rewards: {
          cargo: [{ good: 'parts', qty: 2, buyPrice: 0 }],
        },
      });

      const cargo = gsm.state.ship.cargo;
      expect(cargo).toHaveLength(1);
      expect(cargo[0].salvaged).toBe(true);
      expect(cargo[0].buySystem).toBe(gsm.state.player.currentSystem);
    });
  });

  describe('ship condition costs', () => {
    it('applies hull damage clamped to zero', () => {
      const before = gsm.state.ship.hull;

      gsm.applyEncounterOutcome({
        costs: { hull: 15 },
      });

      expect(gsm.state.ship.hull).toBe(Math.max(0, before - 15));
    });

    it('applies engine damage clamped to zero', () => {
      const before = gsm.state.ship.engine;

      gsm.applyEncounterOutcome({
        costs: { engine: 20 },
      });

      expect(gsm.state.ship.engine).toBe(Math.max(0, before - 20));
    });

    it('applies life support damage clamped to zero', () => {
      const before = gsm.state.ship.lifeSupport;

      gsm.applyEncounterOutcome({
        costs: { lifeSupport: 10 },
      });

      expect(gsm.state.ship.lifeSupport).toBe(Math.max(0, before - 10));
    });
  });

  describe('fuel costs', () => {
    it('reduces fuel clamped to zero', () => {
      const before = gsm.state.ship.fuel;

      gsm.applyEncounterOutcome({
        costs: { fuel: 25 },
      });

      expect(gsm.state.ship.fuel).toBe(Math.max(0, before - 25));
    });
  });

  describe('credit costs and rewards', () => {
    it('subtracts non-fine credit costs clamped to zero without debt', () => {
      const state = gsm.state;
      state.player.credits = 30;
      state.player.debt = 5000;

      gsm.applyEncounterOutcome({
        costs: { credits: 200 },
      });

      expect(gsm.state.player.credits).toBe(0);
      expect(gsm.state.player.debt).toBe(5000);
    });

    it('rolls unpaid fine remainder into debt when credits insufficient', () => {
      const state = gsm.state;
      state.player.credits = 10;
      state.player.debt = 5000;

      gsm.applyEncounterOutcome({
        costs: { credits: 1000, isFine: true },
      });

      expect(gsm.state.player.credits).toBe(0);
      expect(gsm.state.player.debt).toBe(5990);
    });

    it('reports the jobs that failed because their cargo was taken', () => {
      gsm.state.missions.active = [
        {
          id: 'cargo_run_1',
          type: 'delivery',
          missionCargo: { good: 'prohibited_tech', quantity: 5 },
          requirements: { destination: 15, deadline: 10 },
          penalties: { failure: {} },
        },
      ];
      gsm.updateCargo([
        {
          good: 'prohibited_tech',
          qty: 5,
          buyPrice: 0,
          missionId: 'cargo_run_1',
        },
      ]);

      const result = gsm.applyEncounterOutcome({
        costs: { restrictedGoodsConfiscated: true },
      });

      expect(result.failedJobs.map((job) => missionText(job).title)).toEqual([
        'Cargo Run: Prohibited Tech to Ross 128',
      ]);
    });

    it('reports the reputation each failed job actually cost', () => {
      // Traders stop at -100, so a -2 penalty from -99 costs only 1
      gsm.state.player.factions.traders = -99;
      gsm.state.missions.active = [
        {
          id: 'cargo_run_1',
          type: 'delivery',
          missionCargo: { good: 'prohibited_tech', quantity: 5 },
          requirements: { destination: 0, deadline: 10 },
          penalties: { failure: { faction: { traders: -2 } } },
        },
      ];
      gsm.updateCargo([
        {
          good: 'prohibited_tech',
          qty: 5,
          buyPrice: 0,
          missionId: 'cargo_run_1',
        },
      ]);

      const result = gsm.applyEncounterOutcome({
        costs: { restrictedGoodsConfiscated: true },
      });

      expect(result.failedJobs).toEqual([
        {
          type: 'delivery',
          missionCargo: { good: 'prohibited_tech', quantity: 5 },
          requirements: { destination: 0, deadline: 10 },
          factionRep: { traders: -1 },
        },
      ]);
    });

    it('reports the part of a fine that went onto the debt', () => {
      gsm.state.player.credits = 355;

      const result = gsm.applyEncounterOutcome({
        costs: { credits: 1000, isFine: true },
      });

      expect(result.fineAddedToDebt).toBe(645);
    });

    // A non-fine credit cost the player can't cover takes only what they
    // have, so the outcome screen must report that, not the full cost.
    it('reports the credits actually paid for an unaffordable cost', () => {
      gsm.state.player.credits = 40;

      const result = gsm.applyEncounterOutcome({ costs: { credits: 75 } });

      expect(result.creditsPaid).toBe(40);
    });

    it('does not increase debt when credits fully cover the fine', () => {
      const state = gsm.state;
      state.player.credits = 2000;
      state.player.debt = 5000;

      gsm.applyEncounterOutcome({
        costs: { credits: 500, isFine: true },
      });

      expect(gsm.state.player.credits).toBe(1500);
      expect(gsm.state.player.debt).toBe(5000);
    });

    it('adds credit rewards', () => {
      const before = gsm.state.player.credits;

      gsm.applyEncounterOutcome({
        rewards: { credits: 150 },
      });

      expect(gsm.state.player.credits).toBe(before + 150);
    });
  });

  describe('time costs', () => {
    it('advances days elapsed', () => {
      const before = gsm.state.player.daysElapsed;

      gsm.applyEncounterOutcome({
        costs: { days: 3 },
      });

      expect(gsm.state.player.daysElapsed).toBe(before + 3);
    });
  });

  describe('fuelMinimum reward', () => {
    it('sets fuel to minimum when current fuel is below', () => {
      gsm.updateFuel(15);
      gsm.applyEncounterOutcome({
        rewards: { fuelMinimum: 30 },
      });
      expect(gsm.state.ship.fuel).toBe(30);
    });

    it('does not reduce fuel when current fuel is above minimum', () => {
      gsm.updateFuel(50);
      gsm.applyEncounterOutcome({
        rewards: { fuelMinimum: 30 },
      });
      expect(gsm.state.ship.fuel).toBe(50);
    });

    it('handles fuelMinimum at exactly current fuel', () => {
      gsm.updateFuel(30);
      gsm.applyEncounterOutcome({
        rewards: { fuelMinimum: 30 },
      });
      expect(gsm.state.ship.fuel).toBe(30);
    });
  });

  describe('hidden cargo confiscation', () => {
    it('clears hidden cargo when hiddenCargoConfiscated is true', () => {
      const state = gsm.state;
      state.ship.hiddenCargo = [{ good: 'grain', qty: 3, buyPrice: 10 }];

      gsm.applyEncounterOutcome({
        costs: { hiddenCargoConfiscated: true },
      });

      expect(gsm.state.ship.hiddenCargo).toEqual([]);
    });

    it('emits hiddenCargoChanged event when hidden cargo is confiscated', () => {
      const state = gsm.state;
      state.ship.hiddenCargo = [{ good: 'grain', qty: 3, buyPrice: 10 }];

      const listener = vi.fn();
      gsm.subscribe('hiddenCargoChanged', listener);

      gsm.applyEncounterOutcome({
        costs: { hiddenCargoConfiscated: true },
      });

      expect(listener).toHaveBeenCalledWith([]);
    });

    it('does not clear hidden cargo when flag is absent', () => {
      const state = gsm.state;
      state.ship.hiddenCargo = [{ good: 'grain', qty: 3, buyPrice: 10 }];

      gsm.applyEncounterOutcome({
        costs: { credits: 100 },
      });

      expect(gsm.state.ship.hiddenCargo).toEqual([
        { good: 'grain', qty: 3, buyPrice: 10 },
      ]);
    });
  });

  describe('karma and faction reputation', () => {
    it('modifies karma', () => {
      const before = gsm.state.player.karma || 0;

      gsm.applyEncounterOutcome({
        rewards: { karma: -5 },
      });

      expect(gsm.state.player.karma).toBe(before - 5);
    });

    it('modifies faction reputation', () => {
      gsm.applyEncounterOutcome({
        rewards: {
          factionRep: { authorities: 10, outlaws: -5 },
        },
      });

      const factions = gsm.state.player.factions;
      expect(factions.authorities).toBe(10);
      expect(factions.outlaws).toBe(-5);
    });
  });
});

describe('updateCargo validation', () => {
  let gsm;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    gsm = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('refuses a stack the save could not load, naming what is wrong', () => {
    const before = gsm.state.ship.cargo;

    expect(() =>
      gsm.updateCargo([{ type: 'grain', quantity: 5, purchasePrice: 50 }])
    ).toThrow('cargo[0].good is missing');
    expect(gsm.state.ship.cargo).toBe(before);
  });

  it('refuses a hidden stack the save could not load', () => {
    expect(() =>
      gsm.updateHiddenCargo([{ good: 'not_a_good', qty: 1, buyPrice: 5 }])
    ).toThrow('hiddenCargo[0].good not_a_good is not a known good');
  });

  it('stores well-formed cargo items', () => {
    gsm.updateCargo([{ good: 'grain', qty: 5, buyPrice: 50 }]);

    expect(gsm.state.ship.cargo).toEqual([
      { good: 'grain', qty: 5, buyPrice: 50 },
    ]);
  });
});
