import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The panel gates Purchase on its own copy of the rule, so the game can
// still refuse a confirmed purchase; the dialog must say why
describe('UpgradesPanel refused purchase', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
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
