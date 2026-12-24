import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { COLE_FAVOR_MISSIONS } from '@game/data/cole-missions.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { MISSION_CONFIG, PASSENGER_CONFIG } from '@game/constants/missions.js';

function addPassenger(game, type, satisfaction = 50) {
  game.state.missions.active.push({
    id: `p_${type}`,
    type: 'passenger',
    requirements: { destination: 1, deadline: 999 },
    passenger: {
      type,
      satisfaction,
      satisfactionWeights: {
        ...PASSENGER_CONFIG.TYPES[type].satisfactionWeights,
      },
    },
  });
}

describe('GameCoordinator.applyEncounterOutcome', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('passenger satisfaction', () => {
    it('a day cost drops passenger satisfaction', () => {
      addPassenger(game, 'refugee');
      game.applyEncounterOutcome({ costs: { days: 2 } });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(34);
    });

    it('a cost without days leaves satisfaction alone', () => {
      addPassenger(game, 'refugee');
      game.applyEncounterOutcome({ costs: { credits: 5 } });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(50);
    });

    it('a combat-marked outcome frightens passengers with a safety weight', () => {
      addPassenger(game, 'family');
      game.applyEncounterOutcome({ costs: { hull: 10 }, combat: true });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(44);
    });

    it('hull damage without the combat marker leaves satisfaction alone', () => {
      addPassenger(game, 'family');
      game.applyEncounterOutcome({ costs: { hull: 10 } });
      expect(game.state.missions.active[0].passenger.satisfaction).toBe(50);
    });
  });

  it('applies costs and rewards and returns salvage messages', () => {
    game.updateCredits(100);

    const result = game.applyEncounterOutcome({
      costs: { credits: 30 },
      rewards: { credits: 5 },
    });

    expect(game.state.player.credits).toBe(75);
    expect(result).toEqual({
      salvageMessages: [],
      creditsPaid: 30,
      fineAddedToDebt: 0,
      failedJobs: [],
      cargoUnitsLost: 0,
      resourcesTaken: { fuel: 0, hull: 0, engine: 0, lifeSupport: 0 },
      favorRefusal: null,
      karmaApplied: 0,
      factionRepApplied: {},
    });
  });

  it('returns the karma and reputation it actually changed, short of the bounds', () => {
    game.state.player.karma = 98;
    game.state.player.factions.authorities = -95;

    const result = game.applyEncounterOutcome({
      rewards: { karma: 5, factionRep: { authorities: -10, civilians: 3 } },
    });

    expect(result.karmaApplied).toBe(2);
    expect(result.factionRepApplied).toEqual({ authorities: -5, civilians: 3 });
  });

  it('reports the karma and faction standing a kidnapping cost, the failed job included', () => {
    addPassenger(game, 'wealthy');
    game.state.missions.active[0].penalties = {
      failure: { faction: { civilians: -3 } },
    };
    const { karma, factions } = structuredClone(game.state.player);

    const result = game.applyEncounterOutcome({
      costs: { kidnappedPassengerId: 'p_wealthy' },
    });

    expect(result.karmaApplied).toBe(-2);
    expect(result.factionRepApplied).toEqual({ civilians: -11 });
    expect(game.state.player.karma).toBe(karma - 2);
    expect(game.state.player.factions.civilians).toBe(factions.civilians - 11);
  });

  it("reports what a kidnapped Cole passenger's job cost in his reputation and heat", () => {
    const template = COLE_FAVOR_MISSIONS.find((m) => m.passenger);
    game.state.player.debt = 10000;
    game.state.player.finance.heat = 0;
    game.state.missions.active.push({
      ...template,
      id: 'cole_job',
      templateId: template.id,
      requirements: { destination: 1, deadline: 999 },
      mandatory: true,
    });

    const { failedJobs } = game.applyEncounterOutcome({
      costs: { kidnappedPassengerId: 'cole_job' },
    });

    expect(failedJobs).toEqual([
      expect.objectContaining({
        templateId: template.id,
        kidnapped: true,
        factionRep: {},
        cole: {
          rep: COLE_DEBT_CONFIG.REP_FAVOR_FAIL,
          heat: COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY,
        },
      }),
    ]);
    expect(game.state.player.finance.heat).toBe(
      COLE_DEBT_CONFIG.HEAT_FAIL_MANDATORY
    );
  });

  it('reports a kidnapped Cole passenger when the same outcome takes the cargo', () => {
    const template = COLE_FAVOR_MISSIONS.find((m) => m.passenger);
    game.state.missions.active.push({
      ...template,
      id: 'cole_job',
      templateId: template.id,
      requirements: { destination: 1, deadline: 999 },
    });

    const { failedJobs } = game.applyEncounterOutcome({
      costs: { cargoLoss: true, kidnappedPassengerId: 'cole_job' },
    });

    expect(failedJobs).toEqual([
      expect.objectContaining({ templateId: template.id, kidnapped: true }),
    ]);
  });

  it('salvage merged into a stack replaces it instead of mutating the stack in the hold', () => {
    game.updateCargo([
      {
        good: 'tritium',
        qty: 5,
        buyPrice: 50,
        buySystem: 0,
        buyDate: 0,
      },
    ]);
    const stackBefore = game.state.ship.cargo[0];

    game.applyEncounterOutcome({
      rewards: { cargo: [{ good: 'tritium', qty: 3, buyPrice: 50 }] },
    });

    expect(stackBefore.qty).toBe(5);
    expect(game.state.ship.cargo[0].qty).toBe(8);
  });

  it('salvage does not merge into a stack bought in another system', () => {
    // ADR 0005: the buy system drives import bonuses, so it must stay true
    game.state.player.currentSystem = 1;
    game.updateCargo([
      {
        good: 'tritium',
        qty: 5,
        buyPrice: 50,
        buySystem: 0,
        buyDate: 0,
      },
    ]);

    game.applyEncounterOutcome({
      rewards: { cargo: [{ good: 'tritium', qty: 3, buyPrice: 50 }] },
    });

    expect(game.state.ship.cargo).toEqual([
      expect.objectContaining({ qty: 5, buySystem: 0 }),
      expect.objectContaining({ qty: 3, buySystem: 1 }),
    ]);
  });

  it('salvage stores plain stacks, not read-only views, for the stacks it leaves alone', () => {
    game.updateCargo([
      {
        good: 'grain',
        qty: 5,
        buyPrice: 10,
        buySystem: 0,
        buyDate: 0,
      },
    ]);

    game.applyEncounterOutcome({
      rewards: { cargo: [{ good: 'tritium', qty: 3, buyPrice: 50 }] },
    });

    expect(() => {
      game.state.ship.cargo[0].qty = 4;
    }).not.toThrow();
    expect(game.state.ship.cargo[0].qty).toBe(4);
  });

  it('salvage leaves room for passengers aboard', () => {
    const capacity = game.state.ship.cargoCapacity;
    game.updateCargo([]);
    game.state.missions.active.push({
      id: 'vip_ride',
      type: 'passenger',
      requirements: { cargoSpace: 5 },
    });

    const result = game.applyEncounterOutcome({
      rewards: { cargo: [{ good: 'tritium', qty: capacity, buyPrice: 50 }] },
    });

    expect(game.getCargoRemaining()).toBe(0);
    expect(result.salvageMessages).toEqual([
      `Could only fit ${capacity - 5} of ${capacity} units.`,
    ]);
  });

  it('salvage is added after the time cost, so cargo of a delivery that expires that tick stays gone', () => {
    const day = game.state.player.daysElapsed;
    game.state.missions.active.push({
      id: 'expiring_run',
      title: 'Expiring run',
      missionCargo: { good: 'medicine', qty: 4 },
      deadlineDay: day + 1,
    });
    game.updateCargo([
      {
        good: 'medicine',
        qty: 4,
        buyPrice: 0,
        buySystem: 0,
        buyDate: day,
        missionId: 'expiring_run',
      },
    ]);

    game.applyEncounterOutcome({
      costs: { days: 2 },
      rewards: { cargo: [{ good: 'ore', qty: 2, buyPrice: 10 }] },
    });

    const cargo = game.state.ship.cargo;
    expect(cargo.map((c) => c.good)).toEqual(['ore']);
    expect(game.state.missions.failed).toContain('expiring_run');
  });

  it('fails a kidnapped passenger job even when it cannot be abandoned', () => {
    game.state.missions.active.push({
      id: 'cole_passenger_1',
      type: 'passenger',
      source: 'cole',
      abandonable: false,
      requirements: { destination: 1, deadline: 14 },
      passenger: {
        name: 'Mr. Lisle',
        type: 'business',
        satisfaction: 50,
        satisfactionWeights: {},
      },
    });

    const coleRep = game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep;

    game.applyEncounterOutcome({
      costs: { kidnappedPassengerId: 'cole_passenger_1' },
    });

    expect(game.state.missions.active.map((m) => m.id)).not.toContain(
      'cole_passenger_1'
    );
    expect(game.state.missions.failed).toContain('cole_passenger_1');
    expect(game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep).toBe(
      coleRep + COLE_DEBT_CONFIG.REP_FAVOR_FAIL
    );
  });

  it('coleFavor accept starts the pending job and loads its package', () => {
    const finance = game.debtManager.getFinance();
    const courier = COLE_FAVOR_MISSIONS.find((t) => t.id === 'cole_courier');
    const mission = {
      ...game.debtManager.generateFavorMission(),
      templateId: courier.id,
      type: courier.type,
      missionCargo: courier.missionCargo,
    };
    finance.pendingFavor = { mission, mandatory: false };

    game.applyEncounterOutcome({ rewards: { coleFavor: 'accept' } });

    expect(game.state.missions.active.map((m) => m.id)).toContain(mission.id);
    expect(game.state.ship.cargo).toContainEqual(
      expect.objectContaining({
        good: 'sealed_package',
        qty: 1,
        missionId: mission.id,
      })
    );
  });

  it('coleFavor accept that is refused reports why and keeps the favor pending', () => {
    const finance = game.debtManager.getFinance();
    const mission = game.debtManager.generateFavorMission();
    finance.pendingFavor = { mission, mandatory: true };
    for (let i = 0; i < MISSION_CONFIG.MAX_ACTIVE; i++) {
      game.state.missions.active.push({ id: `filler_${i}` });
    }

    const result = game.applyEncounterOutcome({
      rewards: { coleFavor: 'accept' },
    });

    expect(result.favorRefusal).toBe(
      'You have the maximum number of active jobs.'
    );
    expect(finance.pendingFavor).not.toBeNull();
  });

  it('coleFavor decline raises heat and drops the pending job', () => {
    const finance = game.debtManager.getFinance();
    const mission = game.debtManager.generateFavorMission();
    finance.pendingFavor = { mission, mandatory: false };
    const heat = finance.heat;
    const coleRep = game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep;

    game.applyEncounterOutcome({ rewards: { coleFavor: 'decline' } });

    expect(finance.heat).toBe(heat + COLE_DEBT_CONFIG.HEAT_DECLINE_FAVOR);
    expect(game.getNPCState(COLE_DEBT_CONFIG.COLE_NPC_ID).rep).toBe(
      coleRep + COLE_DEBT_CONFIG.REP_DECLINE_FAVOR
    );
    expect(finance.pendingFavor).toBeNull();
  });

  describe('a bad outcome throws before it changes anything', () => {
    function expectUnchanged(outcome) {
      const before = JSON.stringify(game.state);
      expect(() => game.applyEncounterOutcome(outcome)).toThrow();
      expect(JSON.stringify(game.state)).toBe(before);
    }

    it('an unknown faction', () => {
      expectUnchanged({
        costs: { hull: 10 },
        rewards: { credits: 50, factionRep: { guild: 5 } },
      });
    });

    it('a fuel minimum above the tank', () => {
      game.state.ship.fuel = 10;
      expectUnchanged({
        costs: { hull: 10 },
        rewards: { credits: 50, fuelMinimum: game.getFuelCapacity() + 1 },
      });
    });

    it('taking a Cole favor that has no deadline', () => {
      const mission = game.debtManager.generateFavorMission();
      delete mission.requirements.deadline;
      game.debtManager.getFinance().pendingFavor = {
        mission,
        mandatory: false,
      };
      expectUnchanged({
        costs: { hull: 10 },
        rewards: { credits: 50, coleFavor: 'accept' },
      });
    });

    // The days pass before the favor is answered, and a checkpoint in them
    // can replace the favor the check looked at
    it('answering a Cole favor after a days cost', () => {
      game.debtManager.getFinance().pendingFavor = {
        mission: game.debtManager.generateFavorMission(),
        mandatory: false,
      };
      expectUnchanged({
        costs: { days: 3 },
        rewards: { coleFavor: 'accept' },
      });
    });
  });
});
