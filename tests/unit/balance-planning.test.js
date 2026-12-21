import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';
import { createPriceMemory, steadyPrices } from '../balance/price-memory.js';
import { bestTrade, nextHop, tripCost } from '../balance/planning.js';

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

  it('takes a market event out of the prices it remembers', () => {
    const event = { modifiers: { ore: 1.5 } };

    expect(steadyPrices({ ore: 150, grain: 100 }, event)).toEqual({
      ore: 100,
      grain: 100,
    });
    expect(steadyPrices({ ore: 150 }, null)).toEqual({ ore: 150 });
  });

  it('bestTrade nets out the lien', () => {
    const game = createRealGame();
    const here = game.getCurrentSystemPrices().grain ?? 0;
    const memory = createPriceMemory();

    // 4% above here: the 5% lien takes more than the spread
    memory.record(1, 0, { grain: Math.round(here / 0.96) });
    expect(bestTrade(game, memory, 1, 5000, 10)).toBeNull();

    memory.record(1, 0, { grain: Math.round(here / 0.8) });
    expect(bestTrade(game, memory, 1, 5000, 10)?.good).toBe('grain');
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
