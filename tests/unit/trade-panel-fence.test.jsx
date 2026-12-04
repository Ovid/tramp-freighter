import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';

import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { formatCredits } from '@game/utils/string-utils.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;

const renderAtSol = (outlaws) => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
  const game = createRealGame({ seed: 'fence-panel' });
  game.state.player.debt = 0;
  game.state.player.factions.outlaws = outlaws;
  game.updateLocation(SOL);
  game.updateCargo([
    {
      good: 'electronics',
      qty: 10,
      buyPrice: 10,
      buySystem: LUYTENS_STAR,
      buyDate: 0,
    },
  ]);
  render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });
  return game;
};

describe('TradePanel fence buttons', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('names the price and the authority cost of fencing the whole stack', () => {
    const game = renderAtSol(50);
    const quote = game.getFenceQuote(0, 10);
    const total = formatCredits(10 * quote.pricePerUnit);

    const button = screen.getByRole('button', { name: /^Fence All/ });

    expect(button.textContent).toContain(total);
    expect(button.textContent).toContain(`−${quote.authorityCost} Authorities`);
    expect(button.getAttribute('aria-label')).toBe(
      `Fence All (10) to a fence for ${total}, losing ${quote.authorityCost} authority standing`
    );
  });

  it('appears and disappears as outlaw standing crosses 0, without reopening the panel', () => {
    const game = renderAtSol(0);
    expect(screen.queryByRole('button', { name: /^Fence/ })).toBeNull();

    act(() => game.modifyFactionRep('outlaws', 10, 'test'));

    expect(screen.getAllByRole('button', { name: /^Fence/ })).toHaveLength(2);

    act(() => game.modifyFactionRep('outlaws', -10, 'test'));

    expect(screen.queryByRole('button', { name: /^Fence/ })).toBeNull();
  });

  it('offers a 5-unit fence that costs one authority point', () => {
    renderAtSol(50);
    expect(
      screen
        .getByRole('button', { name: /^Fence 5 / })
        .getAttribute('aria-label')
    ).toMatch(/losing 1 authority standing$/);
  });

  it('leaves out the authority cost when standing is already at -100', () => {
    const game = renderAtSol(50);
    act(() => game.modifyFactionRep('authorities', -200, 'test'));

    const button = screen.getByRole('button', { name: /^Fence All/ });

    expect(button.textContent).not.toContain('Authorities');
    expect(button.getAttribute('aria-label')).not.toContain('losing');
  });

  it('reports the authority loss after a fence sale', () => {
    const game = renderAtSol(50);
    const { authorityCost } = game.getFenceQuote(0, 10);

    fireEvent.click(screen.getByRole('button', { name: /^Fence All/ }));

    expect(screen.getByRole('status').textContent).toContain(
      `−${authorityCost} Authorities`
    );
  });

  it('leaves the authority loss out of the receipt when nothing was lost', () => {
    const game = renderAtSol(50);
    act(() => game.modifyFactionRep('authorities', -200, 'test'));

    fireEvent.click(screen.getByRole('button', { name: /^Fence All/ }));

    expect(screen.getByRole('status').textContent).not.toContain('Authorities');
  });

  it("says Cole's cut does not reduce the debt, like a normal sale", () => {
    const game = renderAtSol(50);
    game.state.player.debt = 10000;

    fireEvent.click(screen.getByRole('button', { name: /^Fence All/ }));

    expect(screen.getByRole('status').textContent).toMatch(
      /Cole's cut: .* \(does not reduce your debt\)$/
    );
  });
});
