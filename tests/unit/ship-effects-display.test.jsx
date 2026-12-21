import { cleanup, render, screen, within } from '@testing-library/react';
import { upgradeText } from '@game/utils/display-names.js';
import { afterEach, describe, expect, it } from 'vitest';

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';

import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('quirk and upgrade effects come from the catalogue', () => {
  afterEach(cleanup);

  it('Ship Status lists every effect line of each quirk and upgrade', () => {
    const game = createRealGame();
    game.state.ship.quirks = ['hot_thruster'];
    game.state.ship.upgrades = ['expanded_hold'];
    render(<ShipStatusPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    for (const line of [
      ...formatShipEffects(SHIP_CONFIG.QUIRKS.hot_thruster.effects),
      ...formatShipEffects(SHIP_CONFIG.UPGRADES.expanded_hold.effects),
    ]) {
      expect(screen.getByText(line)).toBeInTheDocument();
    }
  });

  it('Upgrades panel shows Extended Tank capacity as an amount', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    const card = screen
      .getByText(upgradeText('extended_tank').name)
      .closest('.upgrade-card');
    expect(within(card).getByText('Fuel capacity: +50')).toBeInTheDocument();
  });
});
