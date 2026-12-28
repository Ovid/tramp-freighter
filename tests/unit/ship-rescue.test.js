import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { REPAIR_CONFIG, SHIP_LOSS_CONFIG } from '@game/constants/ship.js';
import { generateCargoRun } from '@game/mission-generator.js';
import { checkSave, findStructureProblem } from '@game/state/save-structure.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';

import { acceptJob, coleFavorMission, createRealGame } from '../test-utils.js';

const LOST = { system: 'hull', cause: 'jump' };
const LENDER = 'chen_barnards';

const stack = (good, qty) => ({
  good,
  qty,
  buyPrice: 10,
  buySystem: 0,
  buyDate: 0,
});

describe('a ship lost in normal mode', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'rescue' });
    game.updateCargo([]);
    game.updateCredits(50000);
    game.undock();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const lose = (step = game.shipLossManager.beginStep()) =>
    game.shipLossManager.loseShip(LOST, step);

  it('records what failed, where, and when', () => {
    game.state.player.daysElapsed = 12;

    lose();

    expect(game.state.world.shipLoss).toMatchObject({
      mode: 'normal',
      system: 'hull',
      cause: 'jump',
      systemId: 0,
      day: 12,
    });
  });

  it('trades at the prices of the day it ends, as Market Data shows', () => {
    game.updateActiveEvents([
      {
        id: 'over_before_the_tow',
        type: 'mining_strike',
        systemId: 0,
        startDay: 0,
        endDay: 5,
        modifiers: { ore: 1.5 },
      },
    ]);
    game.navigationManager.updateLocation(0);
    const onArrival = { ...game.getCurrentSystemPrices() };

    lose();
    game.acknowledgeShipLoss();
    expect(game.dock().success).toBe(true);

    expect(game.getCurrentSystemPrices()).not.toEqual(onArrival);
    expect(game.getCurrentSystemPrices()).toEqual(
      game.getPriceKnowledge()[0].prices
    );
  });

  it('takes the cargo aboard, hidden or not, and leaves what an NPC stores', () => {
    game.updateCargo([stack('grain', 5), stack('ore', 2), stack('grain', 1)]);
    game.shipManager.updateHiddenCargo([stack('medicine', 3)]);
    game.npcManager.ensureNPCState(LENDER).storedCargo = [stack('ore', 4)];

    const { rescue } = lose();

    expect(game.state.ship.cargo).toEqual([]);
    expect(game.state.ship.hiddenCargo).toEqual([]);
    expect(game.state.npcs[LENDER].storedCargo).toEqual([stack('ore', 4)]);
    expect(rescue.cargo).toEqual([
      { good: 'grain', qty: 6 },
      { good: 'ore', qty: 2 },
      { good: 'medicine', qty: 3 },
    ]);
  });

  it('lists cargo the boarders took first', () => {
    game.updateCargo([stack('grain', 5)]);
    const step = game.shipLossManager.beginStep();
    game.updateCargo([]);

    expect(lose(step).rescue.cargo).toEqual([{ good: 'grain', qty: 5 }]);
  });

  it('fails every job with its penalties and no contract fee', () => {
    game.state.player.docked = true;
    const run = generateCargoRun(0, STAR_DATA, WORMHOLE_DATA);
    expect(acceptJob(game, { ...run, id: 'run_a' }).success).toBe(true);
    acceptJob(game, coleFavorMission(game, 'cole_courier'));
    game.state.player.daysElapsed = 0;
    expect(game.state.missions.active).toHaveLength(2);
    const coleRep = game.npcManager.getNPCRep(COLE_DEBT_CONFIG.COLE_NPC_ID);

    const { rescue } = lose();

    expect(game.state.missions.active).toEqual([]);
    expect(game.npcManager.getNPCRep(COLE_DEBT_CONFIG.COLE_NPC_ID)).toBe(
      coleRep + COLE_DEBT_CONFIG.REP_FAVOR_FAIL
    );
    expect(game.state.player.credits).toBe(50000);
    expect(rescue.failedJobs).toHaveLength(2);
    // Its job is listed, so its cargo isn't
    expect(rescue.cargo).toEqual([]);
  });

  it('says what an encounter took before the ship was lost', () => {
    game.setDebt(100000);
    const step = game.shipLossManager.beginStep();
    game.updateCredits(1000);
    game.updateDebt(114000);

    const { rescue } = game.shipLossManager.loseShip(
      { system: 'hull', cause: 'flee_customs' },
      step
    );

    expect(rescue).toMatchObject({ credits: 49000, fine: 14000, interest: 0 });
    expect(100000 + rescue.fine + rescue.tow + rescue.stake).toBe(rescue.debt);
  });

  it('counts the interest and the check-in of the jump that lost the ship', () => {
    game.setDebt(100000);
    game.state.player.finance.nextCheckpoint = 30;
    game.state.player.daysElapsed = 27;
    const step = game.shipLossManager.beginStep();
    game._updateTimeWithChecksHeld(31);
    const interest = game.state.player.debt - 100000;
    // Then none falls due while the crew tows the ship
    game.state.player.finance.nextCheckpoint = 200;
    expect(interest).toBeGreaterThan(0);

    const { rescue } = lose(step);

    expect(rescue).toMatchObject({ missedCheckIn: true, credits: 0, fine: 0 });
    expect(rescue.interest).toBeGreaterThanOrEqual(interest);
    expect(100000 + rescue.interest + rescue.tow + rescue.stake).toBe(
      rescue.debt
    );
  });

  it('takes over the notices queued since the step began, and no older ones', () => {
    const run = generateCargoRun(0, STAR_DATA, WORMHOLE_DATA);
    const notice = (id) => ({ ...run, id, bannedFrom: null });
    const { missions } = game.state;
    missions.pendingFailureNotices.push(notice('older'));
    const step = game.shipLossManager.beginStep();
    missions.pendingFailureNotices.push(notice('newer'));

    const { rescue } = lose(step);

    expect(rescue.failedJobs.map((job) => job.id)).toEqual(['newer']);
    expect(missions.pendingFailureNotices.map((n) => n.id)).toEqual(['older']);
  });

  it('passes 21 days without opening a story event or an encounter', () => {
    const { rescue } = lose();

    expect(rescue.days).toBe(21);
    expect(game.state.player.daysElapsed).toBe(21);
    expect(game.state.world.narrativeEvents.pending).toEqual([]);
    expect(game.getOpenEncounter()).toBeNull();
  });

  it('adds the tow to the debt and heat, with no other effect of a loan', () => {
    const { finance } = game.state.player;
    finance.heat = 10;
    finance.nextCheckpoint = 40;
    const debt = game.state.player.debt;

    const { rescue } = lose();

    expect(game.state.player.debt).toBe(debt + SHIP_LOSS_CONFIG.TOW_COST);
    expect(rescue).toMatchObject({
      tow: SHIP_LOSS_CONFIG.TOW_COST,
      stake: 0,
      debt: game.state.player.debt,
      interest: 0,
      heatBefore: 10,
      heatAfter: 18,
    });
    expect(finance.heat).toBe(18);
    expect(finance.nextCheckpoint).toBe(40);
    expect(finance.lastBorrowDay).toBeNull();
    expect(game.state.player.credits).toBe(50000);
  });

  it('charges the tow to a captain who owed nothing', () => {
    game.debtManager.updateDebt(0);

    lose();

    expect(game.state.player.debt).toBe(SHIP_LOSS_CONFIG.TOW_COST);
    expect(game.state.player.finance.heat).toBe(
      COLE_DEBT_CONFIG.HEAT_BORROW_BASE
    );
    expect(game.state.player.finance.lastBorrowDay).toBeNull();
  });

  it('lends a poor captain enough to start again, with no more heat', () => {
    game.updateCredits(1500);
    game.debtManager.updateDebt(0);

    const { rescue } = lose();

    expect(game.state.player.credits).toBe(SHIP_LOSS_CONFIG.STAKE);
    expect(rescue.stake).toBe(8500);
    expect(game.state.player.debt).toBe(SHIP_LOSS_CONFIG.TOW_COST + 8500);
    expect(game.state.player.finance.heat).toBe(
      COLE_DEBT_CONFIG.HEAT_BORROW_BASE
    );
  });

  it('charges interest that falls due, before the tow is added', () => {
    game.state.player.finance.lastInterestDay = -15;
    game.debtManager.updateDebt(10000);

    const { rescue } = lose();

    expect(rescue.interest).toBe(300);
    expect(game.state.player.debt).toBe(10300 + SHIP_LOSS_CONFIG.TOW_COST);
  });

  it('reports nothing that did not happen', () => {
    expect(lose().rescue).toMatchObject({
      missedCheckIn: false,
      favorLapsed: false,
      favorOffered: false,
      defaultedLoans: [],
    });
  });

  it('reports a check-in missed, a favor that lapsed, and one offered', () => {
    const { finance } = game.state.player;
    const mission = coleFavorMission(game, 'cole_courier');
    game.state.player.daysElapsed = 0;
    finance.pendingFavor = { mission, mandatory: false };
    finance.heat = 60;
    finance.nextCheckpoint = 10;

    expect(lose().rescue).toMatchObject({
      missedCheckIn: true,
      favorLapsed: true,
      favorOffered: true,
    });
  });

  it('does not count a check-in that was paid for as missed', () => {
    const { finance } = game.state.player;
    finance.nextCheckpoint = 10;
    finance.totalRepaid = 1000;

    expect(lose().rescue.missedCheckIn).toBe(false);
  });

  it('names each loan that defaulted', () => {
    Object.assign(game.npcManager.ensureNPCState(LENDER), {
      loanAmount: 5000,
      loanDay: -15,
    });

    expect(lose().rescue.defaultedLoans).toEqual([LENDER]);
  });

  it('raises failing systems to 30% and changes nothing else about the ship', () => {
    game.updateShipCondition(0, 29, 80);
    const { fuel, upgrades, quirks } = structuredClone(game.state.ship);

    const { rescue } = lose();

    expect(game.state.ship).toMatchObject({
      hull: 30,
      engine: 30,
      lifeSupport: 80,
      fuel,
      upgrades,
      quirks,
    });
    expect(rescue.raised).toEqual(['hull', 'engine']);
  });

  it('closes the open encounter', () => {
    game.startEncounter({
      type: 'pirate',
      encounter: { id: 'p', type: 'pirate', systemId: 0, threatLevel: 'weak' },
    });

    lose();

    expect(game.getOpenEncounter()).toBeNull();
  });

  it('announces the loss', () => {
    const announced = vi.fn();
    game.subscribe('shipLossChanged', announced);

    const loss = lose();

    expect(announced).toHaveBeenLastCalledWith(loss);
  });

  it('costs more than the repairs it replaces', () => {
    const fullRepair =
      REPAIR_CONFIG.SYSTEMS.length * 100 * REPAIR_CONFIG.COST_PER_PERCENT;
    expect(SHIP_LOSS_CONFIG.TOW_COST).toBeGreaterThan(fullRepair);
  });

  it('is cleared once acknowledged, and only then', () => {
    expect(game.shipLossManager.acknowledge()).toEqual({ success: false });
    lose();
    expect(game.shipLossManager.acknowledge()).toEqual({ success: true });
    expect(game.state.world.shipLoss).toBeNull();
  });
});

describe('a ship lost in hard mode', () => {
  it('records the loss, changes nothing else, and cannot be acknowledged', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'death' });
    game.chooseGameMode('hard');
    game.updateCargo([stack('grain', 5)]);
    acceptJob(game, {
      ...generateCargoRun(0, STAR_DATA, WORMHOLE_DATA),
      id: 'run',
    });
    const before = structuredClone(game.state);

    const loss = game.shipLossManager.loseShip(
      LOST,
      game.shipLossManager.beginStep()
    );

    expect(loss).toMatchObject({ mode: 'hard', rescue: null });
    before.world.shipLoss = game.state.world.shipLoss;
    expect(game.state).toEqual(before);
    expect(game.shipLossManager.acknowledge()).toEqual({ success: false });
    expect(game.state.world.shipLoss).not.toBeNull();
    vi.restoreAllMocks();
  });
});

describe('a saved ship loss', () => {
  let saved;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    localStorage.clear();
    const game = createRealGame({ seed: 'saved loss' });
    game.updateCargo([stack('grain', 5)]);
    acceptJob(game, {
      ...generateCargoRun(0, STAR_DATA, WORMHOLE_DATA),
      id: 'run',
    });
    game.shipLossManager.loseShip(LOST, game.shipLossManager.beginStep());
    game.saveGame();
    saved = structuredClone(game.state);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('is still there after a reload', () => {
    const game = createRealGame();
    expect(game.loadGame()).not.toBeNull();
    expect(game.state.world.shipLoss).toEqual(saved.world.shipLoss);
  });

  // Saves from older builds can hold a package without its job
  it('is still there when it took a package that belonged to no job', () => {
    const game = createRealGame({ seed: 'stray package' });
    game.updateCargo([stack('sealed_package', 1)]);
    game.shipLossManager.loseShip(LOST, game.shipLossManager.beginStep());
    game.saveGame();

    const reloaded = createRealGame();
    expect(reloaded.loadGame()).not.toBeNull();
    expect(reloaded.state.world.shipLoss.rescue.cargo).toEqual([
      { good: 'sealed_package', qty: 1 },
    ]);
  });

  it.each([
    ['mode', 'easy'],
    ['system', 'galley'],
    ['cause', 'boredom'],
    ['day', 'soon'],
    ['systemId', null],
    ['rescue', null],
  ])('is refused with a bad %s', (field, value) => {
    saved.world.shipLoss[field] = value;
    expect(findStructureProblem(saved)).toBe('world.shipLoss is malformed');
  });

  it.each([
    ['cargo', undefined],
    ['cargo', [{ good: 'unobtainium', qty: 1 }]],
    ['failedJobs', undefined],
    ['failedJobs', [{}]],
    ['credits', undefined],
    ['fine', undefined],
    ['defaultedLoans', undefined],
    ['defaultedLoans', ['nobody']],
    ['raised', undefined],
    ['raised', ['galley']],
    ['tow', '20000'],
    ['stake', undefined],
    ['missedCheckIn', undefined],
  ])('is refused with a rescue whose %s is %j', (field, value) => {
    saved.world.shipLoss.rescue[field] = value;
    expect(findStructureProblem(saved)).toBe('world.shipLoss is malformed');
  });

  it('is refused with a job banned from something that is no system', () => {
    const { rescue } = saved.world.shipLoss;
    rescue.failedJobs = [
      { ...generateCargoRun(0, STAR_DATA, WORMHOLE_DATA), id: 'run' },
    ];
    for (const allowed of [null, undefined, 0]) {
      rescue.failedJobs[0].bannedFrom = allowed;
      expect(checkSave(saved, STAR_DATA)).toMatchObject({ valid: true });
    }
    for (const bad of [99999, 'x', {}]) {
      rescue.failedJobs[0].bannedFrom = bad;
      expect(checkSave(saved, STAR_DATA)).toMatchObject({ valid: false });
    }
  });

  it('is refused at a system the map does not have', () => {
    saved.world.shipLoss.systemId = 99999;
    expect(checkSave(saved, STAR_DATA)).toMatchObject({ valid: false });
  });

  it('is none in a save from before ships could be lost', () => {
    delete saved.world.shipLoss;
    localStorage.setItem('trampFreighterSave', JSON.stringify(saved));
    const game = createRealGame();
    expect(game.loadGame()).not.toBeNull();
    expect(game.state.world.shipLoss).toBeNull();
  });
});
