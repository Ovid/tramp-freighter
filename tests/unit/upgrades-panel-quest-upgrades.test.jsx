import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Tanaka's Range Extender is a quest upgrade, kept out of the shop's list.
// Ship Status showed it, but Upgrades -> Installed Upgrades dropped it.
describe('UpgradesPanel installed list', () => {
  afterEach(cleanup);

  it('shows quest upgrades, without a shop price', () => {
    const game = createRealGame();
    game.state.ship.upgrades = ['range_extender'];

    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const installed = document.getElementById('installed-upgrades-list');
    expect(within(installed).getByText('Range Extender')).toBeTruthy();
    expect(installed.textContent).not.toMatch(/₡/);
    expect(screen.queryByText('No upgrades installed')).toBeNull();
  });
});
