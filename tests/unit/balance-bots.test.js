import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MISSION_CARGO_TYPES } from '@game/constants/missions.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';
import { runCareer } from '../balance/harness.js';
import {
  bestUnitProfit,
  hasStation,
  jobNet,
  jobSpace,
  sellAll,
  travelDays,
  tripCost,
} from '../balance/planning.js';
import { chaser } from '../balance/bots/chaser.js';
import { mixed } from '../balance/bots/mixed.js';
import { POLICY } from '../balance/policy.js';
import { createPriceMemory } from '../balance/price-memory.js';
import {
  pickDestination as tradeHeading,
  trader,
} from '../balance/bots/trader.js';
import {
  courier,
  onOneRoute,
  rankJobs,
  stacksWith,
} from '../balance/bots/courier.js';

/** @typedef {import('../balance/harness.js').Bot} Bot */

// Sirius's station neighbours: Sol has the lowest id, Luyten's Star the
// cheapest trip
const LOWEST_ID_NOT_CHEAPEST = 7;

/**
 * Wraps a bot so a test can look at the game after each station visit
 *
 * @param {Bot} bot
 * @param {(game: import('../balance/policy.js').Game, before: Set<string>) => void} check
 *   before: ids of the jobs active before the visit
 * @returns {Bot}
 */
function watch(bot, check) {
  return {
    ...bot,
    stationBusiness(game, ctx) {
      const before = new Set(game.getActiveMissions().map((m) => m.id));
      bot.stationBusiness(game, ctx);
      check(game, before);
    },
  };
}

describe('balance bots', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('courier', () => {
    it('accepts only legal, feasible jobs', async () => {
      let accepted = 0;
      const bot = watch(courier, (game, before) => {
        const here = game.getCurrentSystem().id;
        for (const job of game.getActiveMissions()) {
          if (before.has(job.id)) continue;
          accepted++;
          const good = job.missionCargo?.good;
          expect(
            job.type === 'passenger' ||
              (good !== undefined &&
                /** @type {readonly string[]} */ (
                  MISSION_CARGO_TYPES.legal
                ).includes(good))
          ).toBe(true);
          expect(
            travelDays(here, job.requirements.destination)
          ).toBeLessThanOrEqual(job.requirements.deadline ?? Infinity);
        }
      });

      await runCareer({ seed: 'courier-1', bot, maxDays: 60 });

      expect(accepted).toBeGreaterThan(0);
    });

    it('takes only jobs that share one route', async () => {
      let checked = 0;
      const bot = watch(courier, (game, before) => {
        const active = game.getActiveMissions();
        for (const job of active) {
          if (before.has(job.id)) continue;
          for (const other of active) {
            if (other.id === job.id) continue;
            checked++;
            expect(onOneRoute(game, job, other)).toBe(true);
          }
        }
      });

      await runCareer({ seed: 'courier-1', bot, maxDays: 90 });

      expect(checked).toBeGreaterThan(0);
    });

    it('carries only job cargo and buys no upgrades', async () => {
      // A new ship starts with grain aboard; the courier sells it and buys none
      const bot = watch(courier, (game) => {
        expect(game.getShip().cargo.filter((s) => !s.missionId)).toEqual([]);
        expect(game.getShip().upgrades).toEqual([]);
      });

      await runCareer({ seed: 'courier-1', bot, maxDays: 60 });
    });

    it('prefers a job that stacks with one already taken', () => {
      // Seeds are searched so the test finds a board with a stacking job
      // that does not also pay the most
      for (let i = 0; i < 200; i++) {
        const game = createRealGame({ seed: `stack-${i}` });
        const board = [...game.refreshMissionBoard()];
        const taken = board.find((job) => job.type !== 'passenger');
        if (!taken || !game.acceptMission(taken.id).success) continue;
        const rest = board.filter((job) => job.id !== taken.id);
        const stacking = rest.filter((job) => stacksWith(game, job));
        const richest = Math.max(...rest.map((j) => j.rewards.credits ?? 0));
        if (
          stacking.length === 0 ||
          stacking.some((j) => (j.rewards.credits ?? 0) === richest)
        ) {
          continue;
        }

        expect(stacking.map((j) => j.id)).toContain(
          rankJobs(game, rest)[0]?.id
        );
        return;
      }
      throw new Error('No seed gave a board to test stacking on');
    });

    it('stays away from a board it has seen banned', () => {
      const game = createRealGame({ seed: 'courier-ban' });
      const ctx = { log: () => {}, coleDraws: 0, memory: createPriceMemory() };
      const home = game.getCurrentSystem().id;
      // A neighbour that would send the jobless courier straight back home
      const back = game.getConnectedSystems(home).find((id) => {
        game.updateLocation(id);
        const stations = game.getConnectedSystems(id).filter(hasStation);
        const to = courier.chooseDestination(game, ctx);
        game.updateLocation(home);
        return to === home && stations.length > 1;
      });
      if (back === undefined) throw new Error('No neighbour to test from');
      const job = game.refreshMissionBoard()[0];
      if (!job || !game.acceptMission(job.id).success) {
        throw new Error('No job to fail');
      }
      game.abandonMission(job.id);
      courier.stationBusiness(game, ctx);

      game.updateLocation(back);

      expect(courier.chooseDestination(game, ctx)).not.toBe(home);
    });
  });

  describe('trader', () => {
    /** @param {import('../balance/policy.js').Game} game */
    function freshCtx(game) {
      const memory = createPriceMemory();
      const here = game.getCurrentSystem().id;
      memory.record(here, game.getDaysElapsed(), game.getCurrentSystemPrices());
      return { log: () => {}, coleDraws: 0, memory };
    }

    it('never accepts a mission', async () => {
      const bot = watch(trader, (game) => {
        expect(game.getActiveMissions()).toEqual([]);
      });

      await runCareer({ seed: 'trader-1', bot, maxDays: 60 });
    });

    it('explores the cheapest unseen station when nothing known profits', () => {
      const game = createRealGame({ seed: 'trader-1' });
      game.updateLocation(LOWEST_ID_NOT_CHEAPEST);
      const ctx = freshCtx(game);

      trader.stationBusiness(game, ctx);
      const to = trader.chooseDestination(game, ctx);

      const costs = game
        .getConnectedSystems(game.getCurrentSystem().id)
        .filter((id) => hasStation(id) && !ctx.memory.get(id))
        .map((id) => tripCost(game, id));
      expect(new Set(costs).size).toBeGreaterThan(1);
      expect(tripCost(game, to)).toBe(Math.min(...costs));
    });

    it('buys upgrades only above its trading capital', () => {
      const game = createRealGame({ seed: 'trader-1' });
      const ctx = freshCtx(game);
      const { cost } = game.getUpgradeDefinition('expanded_hold');
      // Sells the grain a new ship carries, which would add to the credits
      trader.stationBusiness(game, ctx);

      game.setCredits(POLICY.TRADING_CAPITAL + cost - 1);
      trader.stationBusiness(game, ctx);
      expect(game.getShip().upgrades).toEqual([]);

      game.setCredits(POLICY.TRADING_CAPITAL + cost);
      trader.stationBusiness(game, ctx);
      expect(game.getShip().upgrades).toEqual(['expanded_hold']);
    });
  });

  describe('chaser', () => {
    /**
     * Counts the cargoes a bot buys for a good and place an event has spiked
     *
     * @param {Bot} bot
     */
    async function spikeCargoes(bot) {
      let count = 0;
      /** @type {Bot} */
      const watched = {
        ...bot,
        stationBusiness(game, ctx) {
          bot.stationBusiness(game, ctx);
          const event = game.getActiveEventForSystem(
            bot.chooseDestination(game, ctx)
          );
          const [stack] = game.getShip().cargo;
          if (stack && (event?.modifiers[stack.good] ?? 1) !== 1) count++;
        },
      };
      await runCareer({ seed: 'chaser-1', bot: watched, maxDays: 150 });
      return count;
    }

    it('carries more cargoes to event spikes than the trader', async () => {
      expect(await spikeCargoes(chaser)).toBeGreaterThan(
        await spikeCargoes(trader)
      );
    });

    it('keeps the smuggling reserve on top of its trading capital when paying Cole', () => {
      const game = createRealGame({ seed: 'chaser-1' });
      const keep = POLICY.TRADING_CAPITAL + POLICY.SMUGGLING_RESERVE;
      const ctx = { log: () => {}, coleDraws: 0, memory: createPriceMemory() };
      // Past the early-repayment window, where bots pay only a token
      game.updateTime(COLE_DEBT_CONFIG.EARLY_REPAYMENT_WINDOW_DAYS + 1);
      sellAll(game, ctx.log);
      game.setCredits(keep + 1000);
      const { debt } = game.getDebtInfo();

      chaser.stationBusiness(game, ctx);

      expect(debt - game.getDebtInfo().debt).toBe(1000);
    });
  });

  describe('mixed', () => {
    it('takes a mission only on its trading trip, for more than the displaced trade', async () => {
      let accepted = 0;
      /** @type {Bot} */
      const bot = {
        ...mixed,
        stationBusiness(game, ctx) {
          const before = new Set(game.getActiveMissions().map((m) => m.id));
          // The bot sells first; selling here too leaves it nothing to sell
          sellAll(game, ctx.log);
          const heading = tradeHeading(game, ctx);
          // Read before business: the bot weighs the trade from here
          const perUnit = (/** @type {number} */ to) =>
            bestUnitProfit(game, ctx.memory, to);
          const board = game.refreshMissionBoard();
          const worth = new Map(
            board.map((job) => [
              job.id,
              jobSpace(job) * perUnit(job.requirements.destination),
            ])
          );
          const pay = new Map(board.map((job) => [job.id, jobNet(game, job)]));
          mixed.stationBusiness(game, ctx);
          for (const job of game.getActiveMissions()) {
            if (before.has(job.id)) continue;
            accepted++;
            expect(job.requirements.destination).toBe(heading);
            expect(pay.get(job.id)).toBeGreaterThanOrEqual(
              worth.get(job.id) ?? Infinity
            );
          }
        },
      };

      await runCareer({ seed: 'mixed-1', bot, maxDays: 90 });

      expect(accepted).toBeGreaterThan(0);
    });
  });
});
