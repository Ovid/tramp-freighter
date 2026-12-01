import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const noop = () => {};

const srcs = (container) =>
  [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));

describe('ship part icons', () => {
  afterEach(cleanup);

  it('shows an icon for each quirk in Ship Status', () => {
    const game = createRealGame();
    game.state.ship.quirks = ['lucky_ship', 'hot_thruster'];

    const { container } = render(<ShipStatusPanel onClose={noop} />, {
      wrapper: createWrapper(game),
    });

    expect(srcs(container)).toEqual(
      expect.arrayContaining([
        '/portraits/icon/quirk_lucky_ship.webp',
        '/portraits/icon/quirk_hot_thruster.webp',
      ])
    );
  });

  it('shows an icon for each upgrade in Ship Status', () => {
    const game = createRealGame();
    game.state.ship.upgrades = ['medical_bay', 'range_extender'];

    const { container } = render(<ShipStatusPanel onClose={noop} />, {
      wrapper: createWrapper(game),
    });

    expect(srcs(container)).toEqual(
      expect.arrayContaining([
        '/portraits/icon/upgrade_medical_bay.webp',
        '/portraits/icon/upgrade_range_extender.webp',
      ])
    );
  });

  it('shows an icon on each Upgrades card, available and installed', () => {
    const game = createRealGame();
    game.state.ship.upgrades = ['range_extender'];

    render(<UpgradesPanel onClose={noop} />, {
      wrapper: createWrapper(game),
    });

    expect(srcs(document.getElementById('available-upgrades-list'))).toContain(
      '/portraits/icon/upgrade_extended_tank.webp'
    );
    expect(srcs(document.getElementById('installed-upgrades-list'))).toContain(
      '/portraits/icon/upgrade_range_extender.webp'
    );
  });
});
