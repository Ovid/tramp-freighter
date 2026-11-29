import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The panel holds no purchase rule of its own: Purchase follows the game's
// check, and a confirmed purchase the game still refuses says why
describe('UpgradesPanel follows the game check', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('turns Purchase off, with the reason, when the game check refuses it', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    game.state.player.currentSystem = 0;
    vi.spyOn(game, 'validateUpgradePurchase').mockReturnValue({
      valid: false,
      reason: 'Refused by the game',
    });

    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const buttons = screen.getAllByRole('button', { name: 'Purchase' });
    buttons.forEach((button) => expect(button).toBeDisabled());
    expect(screen.getAllByText('Refused by the game')).toHaveLength(
      buttons.length
    );
  });

  it('shows the game reason in the confirmation dialog', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    game.state.player.currentSystem = 0;
    vi.spyOn(game, 'purchaseUpgrade').mockReturnValue({
      success: false,
      reason: 'Refused by the game',
    });

    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Purchase' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Purchase' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('Refused by the game');
  });
});
