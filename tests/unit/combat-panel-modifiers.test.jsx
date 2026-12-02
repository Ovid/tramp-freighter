import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';
import { SHIP_CONFIG } from '@game/constants.js';
import { formatShipEffects } from '@game/utils/ship-effects.js';

import { createRealGame } from '../test-utils.js';

const COMBAT_KEYS = [
  'evasiveChance',
  'distressChance',
  'combatHullDamage',
  'luckyNegate',
];

function renderPanel(quirks, upgrades) {
  const game = createRealGame();
  game.state.ship.quirks = quirks;
  game.state.ship.upgrades = upgrades;
  render(
    <GameProvider game={game}>
      <CombatPanel
        combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
        onChoice={vi.fn()}
        onClose={vi.fn()}
      />
    </GameProvider>
  );
}

describe('CombatPanel combat modifiers', () => {
  afterEach(cleanup);

  it('lists each item with combat effects by name, with its catalogue lines', () => {
    renderPanel(['lucky_ship', 'fuel_sipper'], ['reinforced_hull']);
    for (const def of [
      SHIP_CONFIG.QUIRKS.lucky_ship,
      SHIP_CONFIG.UPGRADES.reinforced_hull,
    ]) {
      expect(screen.getByText(def.name)).toBeInTheDocument();
      expect(
        screen.getByText(formatShipEffects(def.effects, COMBAT_KEYS).join(', '))
      ).toBeInTheDocument();
    }
    // No combat effect, so not a combat modifier
    expect(
      screen.queryByText(SHIP_CONFIG.QUIRKS.fuel_sipper.name)
    ).not.toBeInTheDocument();
  });

  it('hides the section when nothing installed affects combat', () => {
    renderPanel(['fuel_sipper'], []);
    expect(screen.queryByText('Combat Modifiers')).not.toBeInTheDocument();
  });
});
