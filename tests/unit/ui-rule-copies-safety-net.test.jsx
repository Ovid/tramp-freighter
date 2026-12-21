import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { PirateEncounterPanel } from '@features/danger/PirateEncounterPanel.jsx';
import { DistressCallPanel } from '@features/danger/DistressCallPanel.jsx';
import { DISTRESS_CONFIG } from '@game/constants/danger.js';
import { t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';
import { createWrapper } from '../react-test-utils.jsx';

// What the encounter panels show for rules the managers also check. These
// pin the display, whichever side ends up computing it.

describe('encounter panels show the rules the game applies', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function renderPirate(cargo) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.state.ship.cargo = cargo;
    render(
      <PirateEncounterPanel
        encounter={{ id: 'p', type: 'pirate', systemId: 0 }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
  }

  it('the pirate panel gives medicine odds when medicine is aboard', () => {
    renderPirate([{ good: 'medicine', qty: 5, buyPrice: 30 }]);
    expect(
      screen.getByText(t('danger.pirate.medicineChanceLabel'))
    ).toBeInTheDocument();
  });

  it('the pirate panel gives no medicine odds without medicine', () => {
    renderPirate([{ good: 'grain', qty: 5, buyPrice: 10 }]);
    expect(
      screen.queryByText(t('danger.pirate.medicineChanceLabel'))
    ).not.toBeInTheDocument();
  });

  function renderDistressWithFuel(fuel) {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.state.ship.fuel = fuel;
    render(
      <DistressCallPanel
        distressCall={{ description: 'Help!', type: 'civilian_distress' }}
        onChoice={() => {}}
      />,
      { wrapper: createWrapper(game) }
    );
  }

  it('the distress panel calls exactly the rescue fuel enough', () => {
    renderDistressWithFuel(DISTRESS_CONFIG.RESPOND.FUEL_COST);
    expect(
      screen.getByText(t('danger.distress.fuelEnough'))
    ).toBeInTheDocument();
  });

  it('the distress panel calls one unit under the rescue fuel short', () => {
    renderDistressWithFuel(DISTRESS_CONFIG.RESPOND.FUEL_COST - 1);
    expect(
      screen.getByText(t('danger.distress.fuelShort'))
    ).toBeInTheDocument();
  });
});
