import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { COMBAT_CONFIG, SHIP_CONFIG } from '@game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Hull upgrades and quirks change combat hull damage; the panels that
// describe them read the numbers from COMBAT_CONFIG so the text can't drift
const pct = (fraction) => Math.round(fraction * 100);
const { reinforced_hull, leaky_seals } = COMBAT_CONFIG.MODIFIERS;

describe('combat hull damage effects are shown from COMBAT_CONFIG', () => {
  afterEach(cleanup);

  it('Upgrades panel lists Reinforced Hull combat hull damage', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;

    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const card = screen
      .getByText(SHIP_CONFIG.UPGRADES.reinforced_hull.name)
      .closest('.upgrade-card');
    expect(
      within(card).getByText(
        `Combat hull damage: -${pct(reinforced_hull.damageReduction)}%`
      )
    ).toBeInTheDocument();
  });

  it('Ship Status lists combat hull damage for quirks and upgrades', () => {
    const game = createRealGame();
    game.state.ship.quirks = ['leaky_seals'];
    game.state.ship.upgrades = ['reinforced_hull'];

    render(<ShipStatusPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      screen.getByText(
        `Combat hull damage: +${pct(leaky_seals.damageIncrease)}%`
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        `Combat hull damage: -${pct(reinforced_hull.damageReduction)}%`
      )
    ).toBeInTheDocument();
  });
});
