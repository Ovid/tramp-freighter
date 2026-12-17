import { act, cleanup, render, screen } from '@testing-library/react';
import { starName } from '@game/utils/display-names.js';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { GameProvider } from '@context/GameContext.jsx';
import { StarmapProvider } from '@context/StarmapContext.jsx';
import { STAR_DATA } from '@game/data/star-data.js';
import { calculateDistanceFromSol } from '@game/utils/navigation-formulas.js';
import { setLocale } from '@i18n/index.js';

import { LocationDisplay } from '@features/hud/LocationDisplay.jsx';
import { SystemPanel } from '@features/navigation/SystemPanel.jsx';
import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { StationMenu } from '@features/station/StationMenu.jsx';

import { createWrapper, noopStarmap } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// French writes a decimal comma and puts a space before % and the unit
const barnards = STAR_DATA.find((s) => starName(s.id) === "Barnard's Star");
const frenchDistance = new Intl.NumberFormat('fr', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
}).format(calculateDistanceFromSol(barnards));

describe('decimals in French', () => {
  let game;

  beforeEach(() => {
    game = createRealGame({ navigation: true });
    act(() => game.updateLocation(barnards.id));
    setLocale('fr');
  });

  afterEach(cleanup);

  it('has a decimal comma to check', () => {
    expect(frenchDistance).toMatch(/^\d+,\d$/);
  });

  it('HUD distance', () => {
    render(
      <GameProvider game={game}>
        <LocationDisplay />
      </GameProvider>
    );
    expect(document.getElementById('hud-distance').textContent).toBe(
      `${frenchDistance}\u00a0al`
    );
  });

  it('station distance', () => {
    render(<StationMenu onOpenPanel={() => {}} onUndock={() => {}} />, {
      wrapper: createWrapper(game),
    });
    // getByText turns the no-break space into a plain one
    expect(screen.getByText(`${frenchDistance} al`)).toBeInTheDocument();
  });

  it('system panel distance from Sol', () => {
    const { container } = render(
      <GameProvider game={game}>
        <StarmapProvider value={noopStarmap}>
          <SystemPanel
            viewingSystemId={barnards.id}
            onClose={() => {}}
            onJumpStart={() => {}}
            onJumpComplete={() => {}}
          />
        </StarmapProvider>
      </GameProvider>
    );
    expect(container.textContent).toContain(`${frenchDistance}\u00a0al`);
  });

  it('ship condition percent', () => {
    render(<ShipStatusPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getAllByText('100 %').length).toBeGreaterThan(0);
  });
});
