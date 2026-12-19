import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { CombatPanel } from '@features/danger/CombatPanel.jsx';

import { createRealGame } from '../test-utils.js';

describe('CombatPanel cost previews', () => {
  afterEach(cleanup);

  it('previews each choice at its full cost when the ship can cover it', () => {
    const game = createRealGame();
    // A new game rolls random quirks, which change the damage
    game.state.ship.quirks = [];
    game.state.ship.upgrades = [];
    game.updateCredits(100000);
    game.updateCargo([{ good: 'grain', qty: 10, buyPrice: 10 }]);

    const { container } = render(
      <GameProvider game={game}>
        <CombatPanel
          combat={{ id: 'pirate_test', type: 'pirate', systemId: 0 }}
          onChoice={vi.fn()}
        />
      </GameProvider>
    );
    const lines = Array.from(
      container.querySelectorAll('[class*="outcome"] > span:last-child')
    ).map((el) => el.textContent);

    expect(lines).toEqual([
      'Escape combat, -15 fuel, -5% engine condition',
      'Take hull damage (-20%)',
      'Drive off enemy, -10% hull, +5 outlaw reputation',
      "Heavy damage (-30% hull), lose the hold's cargo and ₡5,000",
      'Escape combat, lose 50% of cargo, no hull damage',
      'Rescue arrives, escape combat, +5 authority reputation',
      'No response, take hull damage (-25%)',
    ]);
  });
});
