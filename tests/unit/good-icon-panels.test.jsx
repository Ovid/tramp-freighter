import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const srcs = (root) =>
  [...root.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('good icons in panels', () => {
  afterEach(cleanup);

  it('Trade shows an icon for each market good and cargo stack', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.upgrades.push('smuggler_panels');
    game.state.ship.cargo = [{ good: 'grain', qty: 2, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [{ good: 'ore', qty: 1, buyPrice: 10 }];

    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

    expect(srcs(document.getElementById('market-goods'))).toContain(
      '/portraits/icon/commodity_tritium.webp'
    );
    expect(srcs(document.body)).toEqual(
      expect.arrayContaining([
        '/portraits/icon/commodity_grain.webp',
        '/portraits/icon/commodity_ore.webp',
      ])
    );
  });
});
