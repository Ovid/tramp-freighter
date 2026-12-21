import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const QTY = 5;
const MARGIN = 10;

describe("Cole's lien on trade sales", () => {
  let game;
  let price;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'lien' });
    game.updateLocation(SOL);
    price = game.getCurrentSystemPrices().grain;
  });

  afterEach(() => vi.restoreAllMocks());

  /** @param {number} buyPrice */
  function sellGrainBoughtAt(buyPrice) {
    game.updateCargo([{ good: 'grain', qty: QTY, buyPrice, buySystem: SOL }]);
    return game.sellGood(0, QTY);
  }

  it('takes its rate of the profit, not of the revenue', () => {
    const { lienRate } = game.getDebtInfo();

    const sale = sellGrainBoughtAt(price - MARGIN);

    expect(sale.withheld).toBe(Math.ceil(QTY * MARGIN * lienRate));
  });

  it('takes nothing from a sale at a loss', () => {
    const credits = game.getPlayer().credits;

    const sale = sellGrainBoughtAt(price + MARGIN);

    expect(sale.withheld).toBe(0);
    expect(game.getPlayer().credits).toBe(credits + QTY * price);
  });
});
