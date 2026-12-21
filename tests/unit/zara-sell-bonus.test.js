import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;
const bonus = NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly;

describe("Zara's import bonus", () => {
  let game;
  let price;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'zara' });
    game.state.player.debt = 0; // no withholding
    game.npcManager.ensureNPCState('osman_luyten').rep = 30; // Friendly
    game.updateLocation(LUYTENS_STAR);
    price = game.getCurrentSystemPrices().tritium;
    // Cheap goods round the bonus away, so this test needs a dear one
    expect(Math.floor(price * (1 + bonus))).toBeGreaterThan(price);
    game.updateCargo([
      { good: 'tritium', qty: 5, buyPrice: 1, buySystem: SOL },
      { good: 'tritium', qty: 5, buyPrice: 2, buySystem: LUYTENS_STAR },
      { good: 'tritium', qty: 5, buyPrice: 3, buySystem: SOL, missionId: 'm1' },
      { good: 'tritium', qty: 5, buyPrice: 4 },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('pays more for goods bought elsewhere', () => {
    expect(game.tradingManager.getSalePrice(0)).toBe(
      Math.floor(price * (1 + bonus))
    );
  });

  it.each([
    [1, 'bought here'],
    [2, 'mission cargo'],
    [3, 'no buySystem'],
  ])('gives no bonus to stack %i (%s)', (index) => {
    expect(game.tradingManager.getSalePrice(index)).toBe(price);
  });

  it('gives no bonus away from Luyten’s Star', () => {
    game.updateLocation(SOL);
    expect(game.tradingManager.getSalePrice(3)).toBe(
      game.getCurrentSystemPrices().tritium
    );
    game.updateCargo([
      { good: 'tritium', qty: 1, buyPrice: 1, buySystem: LUYTENS_STAR },
    ]);
    expect(game.tradingManager.getSalePrice(0)).toBe(
      game.getCurrentSystemPrices().tritium
    );
  });

  it('sellGood pays exactly getSalePrice', () => {
    const quoted = game.tradingManager.getSalePrice(0);
    const before = game.getPlayer().credits;

    const result = game.sellGood(0, 2);

    expect(result.totalRevenue).toBe(2 * quoted);
    expect(game.getPlayer().credits).toBe(before + 2 * quoted);
  });

  it('a purchase here never joins an imported stack, so it earns no bonus', () => {
    game.updateCargo([
      { good: 'tritium', qty: 5, buyPrice: price, buySystem: SOL },
    ]);

    game.buyGood('tritium', 3);

    const stacks = game.getShip().cargo;
    expect(stacks).toHaveLength(2);
    expect(stacks[1]).toMatchObject({ qty: 3, buySystem: LUYTENS_STAR });
    expect(game.tradingManager.getSalePrice(1)).toBe(price);
  });

  it('a stack bought here stays separate after a trip through the hidden hold', () => {
    game.state.ship.upgrades = ['smuggler_panels'];
    game.updateCargo([
      { good: 'tritium', qty: 5, buyPrice: price, buySystem: SOL },
      { good: 'tritium', qty: 3, buyPrice: price, buySystem: LUYTENS_STAR },
    ]);

    game.moveToHiddenCargo(1, 3);
    game.moveToRegularCargo(0, 3);

    expect(game.getShip().cargo).toHaveLength(2);
    expect(game.tradingManager.getSalePrice(1)).toBe(price);
  });
});
