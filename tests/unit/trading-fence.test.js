import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BLACK_MARKET_CONFIG } from '@game/constants/economy.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { fenceMultiplier } from '@game/utils/black-market.js';
import { floorCredits } from '@game/utils/credits.js';
import { createRealGame } from '../test-utils.js';

const SOL = 0; // safe core system: electronics restricted
const LUYTENS_STAR = 34; // contested: electronics legal

describe('Fence quotes and sales', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'fence' });
    game.state.player.debt = 0; // no withholding unless a test wants it
    game.state.player.factions.outlaws = 50;
    game.state.player.factions.authorities = 0;
    game.updateLocation(SOL);
    game.updateCargo([
      { good: 'electronics', qty: 12, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
  });

  afterEach(() => vi.restoreAllMocks());

  it('quotes the sale price times the markup, and the authority cost', () => {
    const expected = floorCredits(
      game.tradingManager.getSalePrice(0) * fenceMultiplier(50)
    );
    expect(game.getFenceQuote(0, 12)).toEqual({
      pricePerUnit: expected,
      authorityCost: Math.ceil(
        12 / BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT
      ),
    });
  });

  it('has no quote where the good is not restricted', () => {
    game.updateCargo([
      { good: 'grain', qty: 5, buyPrice: 10, buySystem: LUYTENS_STAR },
    ]);
    expect(game.getFenceQuote(0, 5)).toBeNull();
  });

  it('has no quote at 0 outlaw standing or below', () => {
    game.state.player.factions.outlaws = 0;
    expect(game.getFenceQuote(0, 1)).toBeNull();
  });

  it('has no quote for a stack bought at this station', () => {
    // Prices are locked for the visit, so buy-here-fence-here would be free money
    game.updateCargo([
      { good: 'electronics', qty: 5, buyPrice: 10, buySystem: SOL },
    ]);
    expect(game.getFenceQuote(0, 5)).toBeNull();
  });

  it('has no quote for mission cargo', () => {
    game.updateCargo([
      {
        good: 'electronics',
        qty: 5,
        buyPrice: 0,
        buySystem: LUYTENS_STAR,
        missionId: 'm1',
      },
    ]);
    expect(game.getFenceQuote(0, 5)).toBeNull();
  });

  it('fenceGood pays the quote and lowers authority standing by its cost', () => {
    const quote = game.getFenceQuote(0, 12);
    const credits = game.getPlayer().credits;
    const earned = game.state.stats.creditsEarned;

    const result = game.fenceGood(0, 12);

    expect(result).toMatchObject({
      success: true,
      totalRevenue: 12 * quote.pricePerUnit,
      authorityCost: quote.authorityCost,
    });
    expect(game.getPlayer().credits).toBe(credits + 12 * quote.pricePerUnit);
    expect(game.state.player.factions.authorities).toBe(-quote.authorityCost);
    expect(game.state.ship.cargo).toHaveLength(0);
    // Fencing must not raise outlaw standing, or a better price buys more
    // fencing, which buys a better price
    expect(game.state.player.factions.outlaws).toBe(50);
    expect(game.state.stats.creditsEarned).toBe(
      earned + 12 * quote.pricePerUnit
    );
  });

  it('quotes only the authority standing left above the floor', () => {
    // 12 units would cost 3 points, but standing can only fall 1 more
    game.state.player.factions.authorities = FACTION_CONFIG.MIN + 1;
    expect(game.getFenceQuote(0, 12).authorityCost).toBe(1);

    const result = game.fenceGood(0, 12);

    expect(result.authorityCost).toBe(1);
    expect(game.state.player.factions.authorities).toBe(FACTION_CONFIG.MIN);
  });

  it('fenceGood applies Cole withholding like a normal sale', () => {
    game.state.player.debt = 10000;
    const quote = game.getFenceQuote(0, 12);
    // The lien is charged on the profit over the stack's buy price of 10
    const { withheld } = game.calculateTradeWithholding(
      12 * (quote.pricePerUnit - 10)
    );
    expect(withheld).toBeGreaterThan(0);

    const result = game.fenceGood(0, 12);

    expect(result).toMatchObject({ success: true, withheld });
  });

  it('fenceGood rejects an invalid quantity and changes nothing', () => {
    const credits = game.getPlayer().credits;
    expect(game.fenceGood(0, 13)).toEqual({
      success: false,
      reason: 'Not enough quantity in stack',
      reasonKey: 'game.trade.notEnoughInStack',
      reasonParams: {},
    });
    expect(game.getPlayer().credits).toBe(credits);
    expect(game.state.player.factions.authorities).toBe(0);
  });

  it('fenceGood refuses without a quote and changes nothing', () => {
    game.state.player.factions.outlaws = 0;
    expect(game.fenceGood(0, 1)).toMatchObject({
      success: false,
    });
    expect(game.state.ship.cargo[0].qty).toBe(12);
    expect(game.state.player.factions.authorities).toBe(0);
  });
});
