import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  render,
  screen,
  cleanup,
  fireEvent,
  act,
} from '@testing-library/react';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { refusal } from '@game/utils/refusal.js';
import { setLocale, translatorFor } from '@i18n/index.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// A refusal the panel keeps on screen is drawn from its key, so it follows a
// language switch instead of staying in the language it arrived in.

const KEY = 'game.trade.insufficientCredits';

describe('a refusal kept on screen', () => {
  afterEach(() => {
    act(() => setLocale('en'));
    cleanup();
    vi.restoreAllMocks();
  });

  it('redraws in the new language after a switch', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.player.credits = 10000;
    vi.spyOn(game, 'buyGood').mockReturnValue({
      success: false,
      ...refusal(KEY),
    });

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Buy 1' })[0]);
    expect(screen.getByText(translatorFor('en')(KEY))).toBeInTheDocument();

    act(() => setLocale('fr'));

    expect(screen.getByText(translatorFor('fr')(KEY))).toBeInTheDocument();
  });
});
