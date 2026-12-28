import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENDGAME_CONFIG } from '@game/constants/narrative.js';
import { createRealGame, showNarrative } from '../test-utils.js';
import { runCareer } from '../balance/harness.js';
import { createPriceMemory, steadyPrices } from '../balance/price-memory.js';
import {
  canJump,
  payCole,
  POLICY,
  resolveOpenEvents,
  survive,
} from '../balance/policy.js';

/** Does no business and always takes the lowest-id neighbour */
const wanderer = {
  name: 'wanderer',
  stationBusiness() {},
  /** @param {import('@game/state/game-coordinator.js').GameCoordinator} game */
  chooseDestination(game) {
    return Math.min(...game.getConnectedSystems(game.getCurrentSystem().id));
  },
};

describe('balance harness', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('runs a seeded career to its day limit', async () => {
    const result = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });

    expect(result.bot).toBe('wanderer');
    expect(result.seed).toBe('b1');
    // A new captain: 5,000 credits and the hold's grain, against Cole's debt
    expect(result.startNetWorth).toBeGreaterThan(-95000);
    expect(result.startNetWorth).toBeLessThan(-90000);
    expect(result.lastDay >= 30 || result.stall !== null).toBe(true);
  });

  it('remembers the prices at every station it docks at', async () => {
    /** @type {number[]} */
    const docked = [];
    /** @type {Map<number, Record<string, number>>} */
    const before = new Map();
    const recorder = {
      ...wanderer,
      /** @type {typeof wanderer.stationBusiness} */
      stationBusiness(game, ctx) {
        const id = game.getCurrentSystem().id;
        docked.push(id);
        expect(ctx.memory.get(id)).toEqual({
          day: game.getDaysElapsed(),
          prices: steadyPrices(
            game.getCurrentSystemPrices(),
            game.getActiveEventForSystem(id),
            before.get(id)
          ),
        });
        before.set(id, ctx.memory.get(id)?.prices ?? {});
      },
    };

    await runCareer({ seed: 'b1', bot: recorder, maxDays: 30 });

    expect(docked.length).toBeGreaterThan(1);
  });

  // An encounter on arrival can pass days after the prices are fixed
  it('pairs arrival prices with the event that set them', async () => {
    /** @type {Record<string, number>|undefined} */
    let seen;
    /** @type {Record<string, number>|undefined} */
    let remembered;
    let destination = -1;
    const latecomer = {
      ...wanderer,
      /** @type {typeof wanderer.chooseDestination} */
      chooseDestination(game) {
        if (destination !== -1) return wanderer.chooseDestination(game);
        destination = wanderer.chooseDestination(game);
        const dock = game.dock.bind(game);
        vi.spyOn(game, 'dock').mockImplementationOnce(() => {
          const day = game.getDaysElapsed();
          game.updateActiveEvents([
            {
              id: 'late_strike',
              type: 'mining_strike',
              systemId: destination,
              startDay: day,
              endDay: day + 100,
              modifiers: { ore: 1.5 },
            },
          ]);
          return dock();
        });
        return destination;
      },
      /** @type {typeof wanderer.stationBusiness} */
      stationBusiness(game, ctx) {
        const here = game.getCurrentSystem().id;
        if (here !== destination || seen) return;
        seen = { ...game.getCurrentSystemPrices() };
        remembered = ctx.memory.get(here)?.prices;
      },
    };

    await runCareer({ seed: 'b1', bot: latecomer, maxDays: 10 });

    expect(seen).toBeDefined();
    expect(remembered).toEqual(seen);
  });

  // A rescue passes 21 days and fixes the prices again
  it('pairs prices fixed after a rescue with the event of that day', async () => {
    /** @type {Record<string, number>|undefined} */
    let seen;
    /** @type {Record<string, number>|undefined} */
    let remembered;
    let destination = -1;
    const unlucky = {
      ...wanderer,
      /** @type {typeof wanderer.chooseDestination} */
      chooseDestination(game) {
        if (destination !== -1) return wanderer.chooseDestination(game);
        destination = wanderer.chooseDestination(game);
        const jump = game.executeJump.bind(game);
        vi.spyOn(game, 'executeJump').mockImplementationOnce(async (to) => {
          const day = game.getDaysElapsed();
          game.updateActiveEvents([
            {
              id: 'brief_strike',
              type: 'mining_strike',
              systemId: to,
              startDay: day,
              endDay: day + 15,
              modifiers: { ore: 1.5 },
            },
          ]);
          const result = await jump(to);
          game.updateShipCondition(0.6, 100, 100);
          game.startEncounter({
            type: 'inspection',
            encounter: {
              type: 'inspection',
              systemId: to,
              severity: 'routine',
            },
          });
          const choose = game.chooseEncounterOption.bind(game);
          vi.spyOn(game, 'chooseEncounterOption').mockImplementationOnce(() =>
            choose('flee')
          );
          return result;
        });
        return destination;
      },
      /** @type {typeof wanderer.stationBusiness} */
      stationBusiness(game, ctx) {
        const here = game.getCurrentSystem().id;
        if (here !== destination || seen) return;
        expect(game.getActiveEventForSystem(here)).toBeNull();
        seen = { ...game.getCurrentSystemPrices() };
        remembered = ctx.memory.get(here)?.prices;
      },
    };

    const { shipLosses } = await runCareer({
      seed: 'b1',
      bot: unlucky,
      maxDays: 40,
    });

    expect(shipLosses).toBe(1);
    expect(seen).toBeDefined();
    expect(remembered).toEqual(seen);
  });

  it('is deterministic per seed', async () => {
    const a = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });
    const b = await runCareer({ seed: 'b1', bot: wanderer, maxDays: 30 });

    expect(a).toEqual(b);
  });

  it.each(['surrender', 'fight', 'negotiate', 'flee'])(
    'closes a multi-phase pirate encounter when the pirate choice is %s',
    (choice) => {
      const game = createRealGame({ seed: 'b1' });
      game.undock();
      game.startEncounter(game.buildEncounter('pirate'));
      const original = POLICY.PIRATE_CHOICE;
      POLICY.PIRATE_CHOICE = choice;
      try {
        resolveOpenEvents(game, () => {});
      } finally {
        POLICY.PIRATE_CHOICE = original;
      }

      expect(game.getOpenEncounter()).toBeNull();
    }
  );

  it.each(['inspection', 'distress_call'])('closes a %s', (generator) => {
    const game = createRealGame({ seed: 'b1' });
    game.undock();
    game.startEncounter(game.buildEncounter(generator));

    resolveOpenEvents(game, () => {});

    expect(game.getOpenEncounter()).toBeNull();
  });

  it('repairs the worst system first when a full repair is out of reach', () => {
    const game = createRealGame({ seed: 'b1' });
    game.updateShipCondition(30, 30, 10);
    const credits = game.getPlayer().credits;
    expect(game.getRepairAllCost()).toBeGreaterThan(credits);

    survive(game, { log: () => {}, coleDraws: 0, memory: createPriceMemory() });

    expect(game.getShip().lifeSupport).toBeGreaterThan(30);
    expect(game.getPlayer().credits).toBeLessThan(credits);
  });

  it('repairs a worn system only back to its repair target', () => {
    const game = createRealGame({ seed: 'b1' });
    game.updateShipCondition(50, 100, 100);

    survive(game, { log: () => {}, coleDraws: 0, memory: createPriceMemory() });

    expect(game.getShip().hull).toBe(POLICY.REPAIR_TO);
  });

  it('mends a critical system before buying fuel', () => {
    const game = createRealGame({ seed: 'b1' });
    game.updateShipCondition(100, 100, 15);
    game.setFuel(0);
    // 500 lifts life support clear of critical; 500 buys the cheapest jump
    game.setCredits(1000);
    const ctx = { log: () => {}, coleDraws: 0, memory: createPriceMemory() };

    expect(survive(game, ctx)).toBe('ok');

    expect(game.getShip().lifeSupport).toBeGreaterThan(20);
    expect(ctx.coleDraws).toBe(0);
  });

  it('pays Cole nothing that upkeep needs', () => {
    const game = createRealGame({ seed: 'b1' });
    game.updateShipCondition(30, 30, 30);
    const debt = game.getDebtInfo().debt;
    const worn = 30;
    game.setCredits(
      3 * game.getRepairCost('hull', POLICY.REPAIR_TO - worn, worn)
    );

    payCole(game, 0, () => {});

    expect(game.getDebtInfo().debt).toBe(debt);
  });

  it('pays Cole a token from trading money once per checkpoint', () => {
    const game = createRealGame({ seed: 'b1' });
    const debt = game.getDebtInfo().debt;

    payCole(game, POLICY.TRADING_CAPITAL, () => {});
    payCole(game, POLICY.TRADING_CAPITAL, () => {});

    expect(game.getDebtInfo().paidSinceCheckpoint).toBe(true);
    expect(game.getDebtInfo().debt).toBe(debt - POLICY.CHECKPOINT_TOKEN);
  });

  it('leaves the courier a cushion that keeps it from borrowing', () => {
    const game = createRealGame({ seed: 'b1' });
    game.setCredits(15000);

    payCole(game, POLICY.COURIER_RESERVE, () => {});

    expect(game.getPlayer().credits).toBeGreaterThanOrEqual(10000);
  });

  it('logs a payment to Cole the game refuses', () => {
    const game = createRealGame({ seed: 'b1' });
    game.undock();
    /** @type {string[]} */
    const log = [];

    payCole(game, 0, (entry) => log.push(entry));

    expect(log).toEqual([expect.stringMatching(/^refused Cole payment/)]);
  });

  it('pays Cole only the token while an early-repayment fee applies', () => {
    const game = createRealGame({ seed: 'b1' });
    game.borrowFromCole(1000);
    game.setCredits(50000);
    const debt = game.getDebtInfo().debt;

    payCole(game, 0, () => {});

    expect(game.getDebtInfo().debt).toBe(debt - POLICY.CHECKPOINT_TOKEN);
  });

  it('drains a narrative chain', () => {
    const game = createRealGame({ seed: 'b1' });
    const last = { text: 'Done', next: null };
    const step = {
      id: 'balance_chain_2',
      content: { text: ['Second'], choices: [last] },
    };
    showNarrative(game, {
      id: 'balance_chain',
      category: 'narrative',
      type: 'dock',
      trigger: { system: null, condition: null, chance: 1 },
      once: false,
      priority: 1,
      content: {
        text: ['First'],
        choices: [{ text: 'Go on', nextEvent: step }],
      },
    });

    resolveOpenEvents(game, () => {});

    expect(game.getCurrentNarrative()).toBeNull();
  });

  it('stops on victory', async () => {
    let paid = false;
    /** @type {typeof wanderer} */
    const retiree = {
      ...wanderer,
      name: 'retiree',
      stationBusiness(game) {
        if (paid) return;
        paid = true;
        const { debt } = game.getDebtInfo();
        game.setCredits(ENDGAME_CONFIG.VICTORY_CREDITS + debt);
        game.makeDebtPayment(debt);
      },
    };

    const result = await runCareer({ seed: 'b1', bot: retiree, maxDays: 60 });

    expect(result.victoryDay).toBe(0);
    expect(result.payoffDay).toBe(0);
  });

  it('counts a lost ship, takes the rescue, and docks', async () => {
    let doomed = false;
    let docks = 0;
    /** @type {typeof wanderer} */
    const reckless = {
      ...wanderer,
      stationBusiness(game) {
        docks++;
        if (doomed) return;
        doomed = true;
        // One route's forecast must pass for the harness to allow the jump, so
        // the hull goes once it is chosen
        const jump = game.executeJump.bind(game);
        vi.spyOn(game, 'executeJump').mockImplementationOnce((to) => {
          game.updateShipCondition(0.6, 100, 100);
          return jump(to);
        });
      },
    };

    const result = await runCareer({ seed: 'b1', bot: reckless, maxDays: 30 });

    expect(result.shipLosses).toBe(1);
    expect(result.lastDay).toBeGreaterThanOrEqual(21);
    expect(docks).toBeGreaterThan(1);
  });

  it('rescues a career once, on the day asked, without counting it', async () => {
    /** @type {number[]} */
    const debts = [];
    /** @type {typeof wanderer} */
    const debtor = {
      ...wanderer,
      stationBusiness(game) {
        debts.push(game.getDebtInfo().debt);
      },
    };

    const result = await runCareer({
      seed: 'b1',
      bot: debtor,
      maxDays: 60,
      rescueOnDay: 10,
    });

    const jumps = debts.slice(1).map((debt, i) => debt - (debts[i] ?? 0));
    expect(jumps.filter((rise) => rise >= 20000)).toHaveLength(1);
    expect(result.shipLosses).toBe(0);
  });

  it('does not count a payoff from before the wreck as a recovery', async () => {
    let paid = false;
    /** @type {typeof wanderer} */
    const earlyPayer = {
      ...wanderer,
      stationBusiness(game) {
        if (paid) return;
        paid = true;
        const { debt } = game.getDebtInfo();
        game.setCredits(debt + 5000);
        game.makeDebtPayment(debt);
        expect(game.getDebtInfo().debt).toBe(0);
      },
    };

    const result = await runCareer({
      seed: 'b1',
      bot: earlyPayer,
      maxDays: 60,
      rescueOnDay: 10,
    });

    expect(result.payoffDay).toBeNull();
  });

  it('never takes a jump the ship would not survive', () => {
    const game = createRealGame({ seed: 'b1' });
    game.undock();
    const ctx = { log: () => {}, coleDraws: 0, memory: createPriceMemory() };
    expect(survive(game, ctx)).toBe('ok');
    const [to] = game.getConnectedSystems(game.getCurrentSystem().id);
    expect(canJump(game, to)).toBe(true);

    game.updateShipCondition(0.6, 100, 100);

    expect(game.previewJump(to).valid).toBe(true);
    expect(canJump(game, to)).toBe(false);
    expect(survive(game, ctx)).toBe('stranded');
  });

  it('never touches game.state', () => {
    const dir = join(import.meta.dirname, '..', 'balance');
    /** @param {string} d @returns {string[]} */
    const files = (d) =>
      readdirSync(d).flatMap((f) =>
        statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]
      );
    for (const file of files(dir)) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/\bgame\.state\b/);
    }
  });
});
