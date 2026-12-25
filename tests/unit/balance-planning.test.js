import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import {
  createPriceMemory,
  steadyPrices,
  withSpikes,
} from '../balance/price-memory.js';
import { EconomicEventsSystem } from '@game/game-events.js';
import { TradingSystem } from '@game/game-trading.js';
import { bestTrade, jobNet, nextHop, tripCost } from '../balance/planning.js';
import { INSPECTION_CONFIG } from '@game/constants/danger.js';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { POLICY } from '../balance/policy.js';

const SOL = 0;

/**
 * @param {import('@game/state/game-coordinator.js').GameCoordinator} game
 * @param {number} to
 */
async function jumpAndDock(game, to) {
  game.undock();
  const jump = await game.executeJump(to);
  if (!jump.success) throw new Error(`jump to ${to}: ${jump.reason}`);
  game.dock();
}

describe('balance planning', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("memory keeps the price seen at dock, not today's", async () => {
    const game = createRealGame();
    game.setJumpAnimator(async () => {});
    const memory = createPriceMemory();
    const day = game.getDaysElapsed();
    const seen = { ...game.getCurrentSystemPrices() };
    memory.record(SOL, day, game.getCurrentSystemPrices());

    await jumpAndDock(game, 1);
    await jumpAndDock(game, SOL);

    expect(game.getPriceKnowledge()[SOL]?.prices).not.toEqual(seen);
    expect(memory.get(SOL)).toEqual({ day, prices: seen });
    expect(memory.visited()).toEqual([SOL]);
  });

  it('keeps the pre-event price of an evented good, or forgets it', () => {
    // The game prices an evented good at its galaxy-wide event price, so
    // the local steady price can't be backed out of it
    const event = { modifiers: { ore: 1.5 } };
    const eventOre = TradingSystem.getEventPrice('ore');

    expect(
      steadyPrices({ ore: eventOre, grain: 100 }, event, { ore: 40, grain: 90 })
    ).toEqual({ ore: 40, grain: 100 });
    expect(steadyPrices({ ore: eventOre, grain: 100 }, event)).toEqual({
      grain: 100,
    });
    expect(steadyPrices({ ore: 150 }, null)).toEqual({ ore: 150 });
  });

  describe('with a festival at a visited neighbour', () => {
    const ALPHA = 1;

    /**
     * Docked at Sol, having seen Alpha Centauri at `steady` prices
     *
     * @param {Record<string, number>} steady
     */
    async function duringFestival(steady) {
      const game = createRealGame({ seed: 'festival' });
      game.setJumpAnimator(async () => {});
      await jumpAndDock(game, ALPHA);
      await jumpAndDock(game, SOL);
      const today = game.getDaysElapsed();
      game.updateActiveEvents([
        EconomicEventsSystem.createEvent('festival', ALPHA, today, 'festival'),
      ]);
      game.recalculatePricesForKnownSystems();
      const memory = createPriceMemory();
      memory.record(ALPHA, 0, steady);
      return { game, memory };
    }

    it('withSpikes shows the event price of its goods, and no other live price', async () => {
      const { game, memory } = await duringFestival({
        electronics: 300,
        ore: 7,
      });

      const seen = withSpikes(game, memory).get(ALPHA);

      expect(seen?.prices.electronics).toBe(
        TradingSystem.getEventPrice('electronics')
      );
      expect(seen?.prices.ore).toBe(7);
      expect(seen?.spikes).toEqual(['electronics', 'grain']);
    });

    it('bestTrade carries a restricted good to a spike, less the customs risk', async () => {
      const { game, memory } = await duringFestival({});
      const price = game.getCurrentSystemPrices().electronics ?? 0;
      const spike = TradingSystem.getEventPrice('electronics');
      const { lienRate } = game.getDebtInfo();
      const cargo = [{ good: 'electronics', qty: 10, buyPrice: price }];
      const caught = game.calculateInspectionChance(ALPHA, {
        ...game.getState(),
        ship: { ...game.getState().ship, cargo },
      });
      const sale = (spike - price) * (1 - lienRate) * 10;
      const loss = price * 10 + INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE;

      const trade = bestTrade(
        game,
        withSpikes(game, memory),
        ALPHA,
        price * 10 + POLICY.SMUGGLING_RESERVE,
        10
      );

      expect(trade).toEqual({
        good: 'electronics',
        qty: 10,
        profit: Math.floor(sale * (1 - caught) - loss * caught),
      });
    });

    it('bestTrade leaves a restricted good alone when a fine would ruin it', async () => {
      const { game, memory } = await duringFestival({});

      const trade = bestTrade(
        game,
        withSpikes(game, memory),
        ALPHA,
        POLICY.SMUGGLING_RESERVE,
        10
      );

      expect(trade?.good).not.toBe('electronics');
    });
  });

  it('jobNet is job pay after the lien, a passenger on time and neutral', () => {
    const game = createRealGame();
    const [job] = game.refreshMissionBoard();
    if (!job) throw new Error('empty board');
    const keep = 1 - game.getDebtInfo().lienRate;
    const { NEUTRAL, ON_TIME_BONUS } = PASSENGER_CONFIG.PAYMENT_MULTIPLIERS;
    const onTime = NEUTRAL + ON_TIME_BONUS;

    expect(
      jobNet(game, { ...job, type: 'cargo', rewards: { credits: 1000 } })
    ).toBe(1000 * keep);
    expect(
      jobNet(game, { ...job, type: 'passenger', rewards: { credits: 1000 } })
    ).toBe(Math.round(1000 * onTime) * keep);
  });

  it('bestTrade nets the lien out of the margin', () => {
    const game = createRealGame();
    const here = game.getCurrentSystemPrices().grain ?? 0;
    const { lienRate } = game.getDebtInfo();
    const memory = createPriceMemory();

    memory.record(1, 0, { grain: here + 10 });

    expect(bestTrade(game, memory, 1, 100000, 10)?.profit).toBe(
      Math.floor(10 * 10 * (1 - lienRate))
    );
  });

  it('bestTrade respects budget and space', () => {
    const game = createRealGame();
    const here = game.getCurrentSystemPrices().grain ?? 0;
    const memory = createPriceMemory();
    memory.record(1, 0, { grain: here * 2 });

    expect(bestTrade(game, memory, 1, here * 3 + 1, 10)?.qty).toBe(3);
    expect(bestTrade(game, memory, 1, 100000, 4)?.qty).toBe(4);
    expect(bestTrade(game, memory, 1, here - 1, 10)).toBeNull();
  });

  it('bestTrade knows nothing of a system it never saw', () => {
    const game = createRealGame();

    expect(bestTrade(game, createPriceMemory(), 1, 5000, 10)).toBeNull();
  });

  it('tripCost matches what the jump and dock actually charge', async () => {
    const game = createRealGame();
    game.setJumpAnimator(async () => {});
    await jumpAndDock(game, 1);
    const cost = tripCost(game, SOL);
    const before = game.getPlayer().credits;

    // Buys here the fuel the jump burns, then pays Sol's docking fee
    game.refuel(game.previewJump(SOL).fuelCost);
    await jumpAndDock(game, SOL);

    expect(cost).toBeGreaterThan(0);
    expect(before - game.getPlayer().credits).toBe(cost);
  });

  it('nextHop is the first step of the shortest path', () => {
    const game = createRealGame();
    const far = 4;

    const hop = nextHop(game, far);

    expect(game.getConnectedSystems(SOL)).toContain(hop);
  });
});
