import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { InspectionPanel } from '@features/danger/InspectionPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderAtSol(cargo, hiddenCargo = [], credits = 100000) {
  const game = createRealGame();
  game.state.player.currentSystem = 0;
  game.state.player.credits = credits;
  game.state.ship.cargo = cargo;
  game.state.ship.hiddenCargo = hiddenCargo;
  render(
    <InspectionPanel
      inspection={{ securityLevel: 'standard' }}
      onChoice={() => {}}
    />,
    { wrapper: createWrapper(game) }
  );
  return game;
}

describe('InspectionPanel wording', () => {
  afterEach(() => {
    cleanup();
  });

  it('separates each fine from the reputation change after it', () => {
    renderAtSol(
      [{ good: 'parts', qty: 5, buyPrice: 10 }],
      [{ good: 'grain', qty: 5, buyPrice: 10 }]
    );

    const fineLines = screen.getAllByText(/fine,/);
    expect(fineLines).toHaveLength(2);
    for (const line of fineLines) {
      expect(line.textContent).toMatch(/fine, [-+]\d/);
    }
  });

  it('names each restricted good once however many stacks it fills', () => {
    renderAtSol([
      { good: 'parts', qty: 5, buyPrice: 10 },
      { good: 'parts', qty: 3, buyPrice: 12 },
    ]);

    expect(
      screen.getByText('Restricted Goods Detected:').nextSibling.textContent
    ).toBe('Parts');
  });

  it('says "1 unit" for a single unit in the manifest', () => {
    renderAtSol([{ good: 'grain', qty: 1, buyPrice: 10 }]);

    expect(screen.getByText('1 unit')).toBeInTheDocument();
  });

  it('counts restricted units, not stacks', () => {
    renderAtSol([
      { good: 'parts', qty: 5, buyPrice: 10 },
      { good: 'parts', qty: 3, buyPrice: 12 },
    ]);

    expect(screen.getByText('Restricted Items:').nextSibling.textContent).toBe(
      '8'
    );
  });

  // A fine the player can't cover goes onto the debt, as the outcome shows
  it('says how much of a fine goes onto the debt', () => {
    renderAtSol([{ good: 'parts', qty: 5, buyPrice: 10 }], [], 4000);

    expect(
      screen.getByText('Restricted Goods:').nextSibling.textContent
    ).toMatch(/^₡10,000 fine \(₡6,000 added to debt\), /);
  });

  it('says how much of a failed bribe goes onto the debt', () => {
    // 20,000 credits for the failed bribe plus 10,000 for the restricted goods
    renderAtSol([{ good: 'parts', qty: 5, buyPrice: 10 }], [], 26000);

    const bribe = within(
      screen.getByRole('button', { name: /Attempt Bribery/ })
    );
    expect(bribe.getByText('Failure:').nextSibling.textContent).toMatch(
      /\(₡4,000 added to debt\)/
    );
  });

  it('says how much found hidden cargo adds to the debt', () => {
    // The 20,000-credit hidden-cargo fine comes on top of the 10,000 one
    renderAtSol(
      [{ good: 'parts', qty: 5, buyPrice: 10 }],
      [{ good: 'grain', qty: 5, buyPrice: 10 }],
      25000
    );

    expect(
      screen.getByText('If Hidden Cargo Found:').nextSibling.textContent
    ).toMatch(/^₡20,000 fine \(₡5,000 added to debt\), /);
  });
});
