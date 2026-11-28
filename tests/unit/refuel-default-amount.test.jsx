import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { RefuelPanel } from '@features/refuel/RefuelPanel.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { TRADE_CONFIG } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';

function openWith({ fuel, credits }) {
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  game.initNewGame();
  game.state.player.currentSystem = 0;
  game.state.ship.fuel = fuel;
  game.state.player.credits = credits;
  const { container } = render(<RefuelPanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  });
  return Number(container.querySelector('#refuel-amount').value);
}

describe('RefuelPanel default amount', () => {
  afterEach(cleanup);

  it('opens at the quick-buy amount when the tank and wallet allow it', () => {
    expect(openWith({ fuel: 20, credits: 10000 })).toBe(
      TRADE_CONFIG.QUICK_BUY_QUANTITY
    );
  });

  it('opens at the most the player can refuel when that is less', () => {
    const almostFull = 100 - TRADE_CONFIG.QUICK_BUY_QUANTITY + 1;
    expect(openWith({ fuel: almostFull, credits: 10000 })).toBe(
      100 - almostFull
    );
  });

  it('opens at zero when the player can refuel nothing', () => {
    expect(openWith({ fuel: 20, credits: 0 })).toBe(0);
  });
});
