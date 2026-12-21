import { describe, it, expect, afterEach } from 'vitest';
import { upgradeText } from '@game/utils/display-names.js';
import { render, screen, cleanup, within } from '@testing-library/react';
import { UpgradesPanel } from '@features/upgrades/UpgradesPanel.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { SHIP_EFFECTS } from '@game/utils/ship-effects.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Hull upgrades and quirks change combat hull damage; the panels that
// describe them read the numbers from ship effects so the text can't drift
const hullLine = (def) =>
  SHIP_EFFECTS.combatHullDamage.label(def.effects.combatHullDamage);

describe('combat hull damage effects are shown from ship effects', () => {
  afterEach(cleanup);

  it('Upgrades panel lists Reinforced Hull combat hull damage', () => {
    const game = createRealGame();
    game.state.player.currentSystem = 0;

    render(<UpgradesPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const card = screen
      .getByText(upgradeText('reinforced_hull').name)
      .closest('.upgrade-card');
    expect(
      within(card).getByText(hullLine(SHIP_CONFIG.UPGRADES.reinforced_hull))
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
      screen.getByText(hullLine(SHIP_CONFIG.QUIRKS.leaky_seals))
    ).toBeInTheDocument();
    expect(
      screen.getByText(hullLine(SHIP_CONFIG.UPGRADES.reinforced_hull))
    ).toBeInTheDocument();
  });
});
