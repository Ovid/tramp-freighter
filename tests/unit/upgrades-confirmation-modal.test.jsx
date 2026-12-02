import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The confirmation once rendered inline at the bottom of the scrolling panel,
// unstyled and out of sight, so Purchase looked like it did nothing
describe('UpgradesPanel purchase confirmation', () => {
  afterEach(cleanup);

  it('opens in the shared modal overlay, outside the panel', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    game.state.player.currentSystem = 0;

    const { container } = render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Purchase' })[0]);

    const dialog = screen.getByRole('dialog');
    expect(dialog.closest('.modal-overlay')).not.toBeNull();
    expect(container.contains(dialog)).toBe(false);
  });
});
